// Bracketed, finite root; never report a fabricated event from missing ephemeris.
function root(fn, l2, h2) {
  if(!Number.isFinite(l2)||!Number.isFinite(h2)||!(l2<h2))throw Error("Geçersiz kök aralığı.");
  const read=x=>{const v=fn(x);if(!Number.isFinite(v))throw Error("Kök taramasında konum veya hız eksik.");return v;};
  let a=read(l2),b=read(h2);
  if(a===0)return l2;if(b===0)return h2;
  if(Math.sign(a)===Math.sign(b))throw Error("Kök aralığında işaret değişimi yok.");
  for(let i=0;i<48&&h2-l2>1e-9;i++){
    const m=l2+(h2-l2)/2;
    if(m===l2||m===h2)break;
    const v=read(m);if(v===0)return m;
    if(Math.sign(v)===Math.sign(a)){l2=m;a=v;}else{h2=m;b=v;}
  }
  const t=Math.abs(a)<=Math.abs(b)?l2:h2;
  if(Math.abs(read(t))>1e-5)throw Error("Kök sürekli değil veya toleransa yakınsamadı.");
  return t;
}
function scan(fn,l2,h2,step=0.25){
  if(![l2,h2,step].every(Number.isFinite)||!(l2<h2)||!(step>0))throw Error("Geçersiz tarama aralığı.");
  const read=x=>{const v=fn(x);if(!Number.isFinite(v))throw Error("Tarama sırasında efemeris verisi eksik.");return v;};
  const out=[];let u=read(l2),flat=false;
  const add=t=>{if(t<h2&&(!out.length||t-out.at(-1)>1e-7))out.push(t);};
  for(let x=l2;x<h2;){
    const y=Math.min(h2,x+step);if(!(y>x))throw Error("Zaman adımı sayısal çözünürlükten küçük.");
    const v=read(y);
    if(u===0&&!flat)add(x);
    if(u!==0&&v!==0&&Math.sign(u)!==Math.sign(v)&&Math.abs(u-v)<180)add(root(read,x,y));
    flat=u===0&&v===0;x=y;u=v;
  }
  return out;
}

function studyDateValid(value){
  if(typeof value!=='string'||!/^\d{2}\.\d{2}\.\d{4}$/.test(value))return false;
  const [day,month,year]=value.split('.').map(Number);
  const d=new Date(Date.UTC(year,month-1,day));
  return d.getUTCFullYear()===year&&d.getUTCMonth()===month-1&&d.getUTCDate()===day;
}

// Each request owns its cache. Duplicate panes share the work, not persistent state.
function chartStudy(id,input,service){
  const {J,T,engine,h,z,node,lat,lon,birthTimeStatus:status}=input;
  const settings={h,z,node,lat,lon},cache=new Map();
  function positions(j){
    if(!cache.has(j)){
      const raw=service.chart(j,engine,settings);
      if(!Array.isArray(raw)||raw.length!==31)throw Error('Geçersiz harita sonucu');
      cache.set(j,raw.map(p=>uValid(p?.[0])?p[0]:null));
    }
    return cache.get(j);
  }
  const natal=chartDisplayTimeFilter(positions(J),status);
  const progress=secondaryProgressDate(J,T);
  function returned(body){
    if(natal[body]==null)throw Error('Natal dönüş konumu eksik');
    const jan=y=>Date.UTC(y,0,1)/86400000+2440587.5;
    const read=(j,i)=>service.point(j,i,engine,settings)?.[0];
    const result=solarLunarReturn(body,T,input.year,input.birthDate,natal,jan,read,scan);
    return {...result,positions:positions(result.j)};
  }
  if(id===21||id===23)return returned(id===21?0:1);
  if(id===24||id===25){
    const plan=progressionDatePlan(id,J,progress,{ageMode:input.age!==undefined,age:String(input.age),minorMonth:input.minorMonth});
    return {...plan,positions:positions(plan.j)};
  }
  if(id===61){
    const j=T+input.frame*[1/1440,1/24,1,7][input.step];
    const year=new Date(Math.round((j-2440587.5)*86400)*1000).getUTCFullYear();
    if(!Number.isFinite(year)||year<1801||year>2398)throw Error('Tarih aralık dışında');
    const moving=positions(j);
    const rows=range(11).map(i=>{
      const x=moving[i],aspects=catalogAspectRows(x,natal,input.orb);
      return {index:i,longitude:x,house:houseIndex(x,natal),aspects};
    });
    return {j,natal,positions:moving,rows};
  }
  const layers=new Map();
  function layer(kind){
    if(layers.has(kind))return layers.get(kind);
    let data;
    switch(kind){
      case 0:data={j:J,positions:natal};break;
      case 1:data={j:T,positions:positions(T)};break;
      case 2:data={j:progress,positions:positions(progress)};break;
      case 3:{
        const arc=solarArcSigned(natal[0],positions(progress)[0]);
        if(!Number.isFinite(arc))throw Error('Güneş yayı hesaplanamadı.');
        data={arc,positions:solarArcShift(natal,arc)};break;
      }
      case 4:
        if(natal[10]===null)throw Error('Drakonik harita için düğüm konumu eksik.');
        data={positions:solarArcShift(natal,-natal[10])};break;
      case 5:case 6:data=returned(kind-5);break;
      default:throw Error('Geçersiz harita türü');
    }
    layers.set(kind,{kind,...data});
    return layers.get(kind);
  }
  const views=(id===37?[0,1,2,3,5,6,4]:input.panes).map(layer);
  const rows=range(31).map(index=>({index,values:views.map(v=>v.positions[index])}));
  return {views,rows};
}
