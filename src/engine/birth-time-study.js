function rectEventAxes(c,axes){return c==='career'?[30]:c==='personal'?[29]:axes;}
function rectMidpoints(values, offset=5){const out=[];for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++){if(!Number.isFinite(values[i])||!Number.isFinite(values[j]))continue;const d=((values[j]-values[i]+540)%360)-180;out.push({v:((values[i]+d/2)%360+360)%360,pair:[i+offset,j+offset]});}return out;}
function rectPictureContact(natal, transit, h, axes, aries=0) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=x=>((x%360)+360)%360;
  const gap=(a,b)=>Math.abs(((a-b+11.25)%22.5+22.5)%22.5-11.25);
  let best={gap:Infinity,m:7,i:0,a:0,ax:null,v:NaN,label:"—"};
  const both=axes.includes(29)&&axes.includes(30);
  const targets=axes.map(ax=>({v:h[ax-29],ax,label:ax===29?"ASC":ax===30?"MC":"Vertex"})).filter(t=>valid(t.v));
  if(both) targets.push(...[[0,"Güneş"],[1,"Ay"],[10,"Kuzey Düğümü"]].map(([i,label])=>({v:natal[i],ax:null,label})).filter(t=>valid(t.v)),...(valid(aries)?[{v:aries,ax:null,label:"Koç noktası"}]:[]));
  const check=(v,t,label)=>{if(!valid(v)||!valid(t.v))return;const g=gap(v,t.v);if(g<best.gap)best={gap:g,m:7,i:0,a:Math.round(Math.abs(((v-t.v+540)%360)-180)/22.5)*22.5,ax:t.ax,v:norm(v),label:label+" ↔ "+t.label};};
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++)for(let k=0;k<10;k++)if(k!==i&&k!==j&&[transit[i],transit[j],transit[k]].every(valid))for(const t of targets)check(norm(transit[i]+transit[j]-transit[k]),t,`T${i}+T${j}−T${k}`);
  // A midpoint-to-midpoint model is independent of a specific horizon/meridian.
  // Only include it in the general ASC+MC model, and never label it an ASC contact.
  if(both){
    const np=rectMidpoints(natal.slice(0,10),0),tp=rectMidpoints(transit.slice(0,10),0);
    for(const a of tp)for(const b of np)check(a.v,{v:b.v,ax:null,label:"N"+b.pair.join("/")},"T"+a.pair.join("/"));
  }
  return best;
}
function rectChanceControl(arr,ev) {
  if(arr.length<2||new Set(ev.map(e=>e.j)).size<3)return null;
  const total=ev.reduce((s,e)=>s+e.w,0), n=arr.length;
  if(!(total>0))return null;
  const ordered=arr.slice().sort((a,b)=>a.n-b.n), index=new Map(ev.map((e,i)=>[e,i]));
  const matrix=ordered.map(r=>{const row=new Float64Array(ev.length);for(const d of r.details){const i=index.get(d.e);if(i!==undefined)row[i]+=d.score;}return row;});
  let seed=582026;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const observed=ordered.reduce((m,r)=>Math.max(m,r.score),-Infinity)*100/total;
  let exceed=0,max=-Infinity;const trials=24;
  for(let k=0;k<trials;k++){const shifts=ev.map(()=>Math.floor(random()*n));let peak=-Infinity;
    for(let i=0;i<n;i++){let sum=0;for(let j=0;j<ev.length;j++)sum+=matrix[(i+shifts[j])%n][j];peak=Math.max(peak,sum);}
    peak=100*peak/total;max=Math.max(max,peak);if(peak>=observed-1e-9)exceed++;
  }return {trials,exceed,max,observed};
}
function rectReliability(arr,ev) {
  const unique=new Set(ev.map(e=>e.j)).size;
  const best=Math.max(...arr.map(r=>r.pct));
  const near=arr.filter(r=>best-r.pct<=1);
  const spans=ev.map(e=>{let lo=Infinity,hi=-Infinity;for(const r of arr){const v=100*r.details.reduce((s,d)=>s+(d.e===e?d.score:0),0)/e.w;lo=Math.min(lo,v);hi=Math.max(hi,v);}return {event:e,span:hi-lo};});
  return {unique,near:near.length,range:Math.max(...near.map(r=>r.n))-Math.min(...near.map(r=>r.n)),spans,held:unique>=3?rectCrossValidate(arr,ev):[]};
}
function rectCrossValidate(arr, ev) {
  if(ev.length < 3) return [];
  return ev.map((event,k)=>{
    const scores=r=>r.details.reduce((s,d)=>s+(d.e===event?d.score:0),0);
    const train=r=>r.score-scores(r);
    const best=arr.reduce((a,b)=>train(b)>train(a)+1e-10 || (Math.abs(train(b)-train(a))<=1e-10 && Math.abs(b.n)<Math.abs(a.n))?b:a);
    const ties=arr.filter(r=>Math.abs(train(r)-train(best))<=1e-10).length;
    return {event,k,n:best.n,j:best.j,train:100*train(best)/ev.reduce((s,e)=>s+(e===event?0:e.w),0),held:100*scores(best)/event.w,ties};
  });
}
function rectBodyValid(i) {return Number.isInteger(i)&&(i>=0&&i<=9||i>=40&&i<=47||[29,30,60,61,62].includes(i));}
function rectFixedRule(v) {
  if(!v.ruleMethod || v.ruleMethod==='global') return null;
  const m=Number(v.ruleMethod), i=Number(v.ruleBody), ax=Number(v.ruleAxis), a=Number(v.ruleAngle), other=v.ruleOther==='none'||v.ruleOther==null?null:Number(v.ruleOther);
  if(![0,1,2].includes(m)||!rectBodyValid(i)||![29,30].includes(ax)||![0,22.5,45,60,90,120,135,180].includes(a)||(other!==null&&(!rectBodyValid(other)||other===i && (v.ruleLayerA||'default')===(v.ruleLayerB||'default')))) throw Error('Geçersiz olay modeli.');
  const kind=v.ruleKind||'mid', third=Number(v.ruleThird), fourth=Number(v.ruleFourth);
  if(!['mid','triple','quad'].includes(kind)||kind!=='mid'&&(other===null||!rectBodyValid(third)||kind==='quad'&&(!rectBodyValid(fourth))))throw Error('Geçersiz gezegen modeli.');
  const layers=['A','B','C','D'].map(k=>v['ruleLayer'+k]||'default');
  if(layers.some(x=>!['default','natal','transit','solar','progressed'].includes(x)))throw Error('Geçersiz faktör katmanı.');
  const factors=kind==='quad'?[i,other,third,fourth]:kind==='triple'?[i,other,third]:[i,other];
  factors.forEach((k,n)=>{const mode=layers[n]==='default'?m:({natal:3,transit:0,solar:1,progressed:2})[layers[n]];if([29,30].includes(k)&&![1,3].includes(mode))throw Error("ASC/MC için Natal veya Solar Arc seçin.");if(k===60&&mode!==3)throw Error("Koç noktası için Natal seçin.");});
  return {m,i,ax,a,other,kind,third,fourth,layers};
}
function rectFixedContact(rule,j,t,h,read) {
  const {m,i,ax,a,other}=rule, pr=j+(t-j)/365.2422;
  const wrap=x=>((x%360)+360)%360, delta=(x,y)=>wrap(x-y+180)-180;
  const layers=rule.layers||[];
  let shift;
  const value=(k,index)=>{const layer=layers[index]||'default', mode=layer==='default'?m:({natal:3,transit:0,solar:1,progressed:2})[layer];
    if(mode===1&&shift===undefined){const u=read(pr,0),v=read(j,0);if(!Number.isFinite(u)||!Number.isFinite(v))throw Error("Güneş efemerisi eksik.");shift=delta(u,v);}
    const x=k===29||k===30?h[k-29]:read(mode===0?t:mode===2?pr:j,k), off=mode===1?shift:0;
    if(!Number.isFinite(x)||!Number.isFinite(off))throw Error("Efemeris verisi eksik.");return wrap(x+off);};
  let v=value(i,0); if(other!==null)v=wrap(v+delta(value(other,1),v)/2);
  if(rule.kind==='triple')v=wrap(value(i,0)+value(other,1)-value(rule.third,2));
  if(rule.kind==='quad')v=wrap(value(i,0)+value(other,1)-value(rule.third,2)-value(rule.fourth,3));
  const target=rule.kind==='quad'?0:h[ax-29];
  if(!Number.isFinite(target)||target<0||target>=360)throw Error('Hedef eksen hesaplanamadı.');
  const signed=delta(v,target), gap=Math.abs(Math.abs(signed)-a);
  if(!Number.isFinite(gap))throw Error('Model hesaplanamadı.');
  return {m,i,ax,a,v,gap,signed,pair:other===null?null:[i,other]};
}
function rectCachedRead(read,limit=4096) {
  const cache=new Map();
  return (j,i)=>{const key=j+":"+i;if(cache.has(key))return cache.get(key);const v=read(j,i);if(cache.size>=limit)cache.clear();cache.set(key,v);return v;};
}

function validRectEvents(events){
  if(!Array.isArray(events)||!events.length)return false;
  return Array.from(events).every(e=>{
    if(!e||!Number.isFinite(e.j)||!Number.isFinite(e.w)||e.w<=0||e.w>3||e.eligible===false||
       (e.precision!=null&&e.precision!=='day')||(e.clock!==undefined&&!e.clock)||
       !['general','personal','career',undefined].includes(e.category))return false;
    if(e.rule==null)return true;
    const r=e.rule;
    if((r.kind==='triple'||r.kind==='quad')&&!rectBodyValid(r.third))return false;
    if(r.kind==='quad'&&!rectBodyValid(r.fourth))return false;
    if(![0,1,2].includes(r.m)||!rectBodyValid(r.i)||![29,30].includes(r.ax)||
       !Number.isFinite(r.a)||(r.other!==null&&!rectBodyValid(r.other))||
       (r.layers!=null&&(!Array.isArray(r.layers)||r.layers.length>4)))return false;
    try{
      rectFixedRule({ruleMethod:String(r.m),ruleBody:r.i,ruleAxis:r.ax,ruleAngle:r.a,ruleOther:r.other,
        ruleKind:r.kind,ruleThird:r.third,ruleFourth:r.fourth,
        ...Object.fromEntries((r.layers||[]).map((x,i)=>['ruleLayer'+'ABCD'[i],x]))});
      return true;
    }catch{return false;}
  });
}
function* rectStudySteps(input,service){
  const {J,engine,lat,lon,z,h,node,events:ev,orb,widthMinutes,stepSeconds:step,
         angleRule=0,axisRule=0,method=0}=input;
  const settings={lat,lon,z,h,node},width=widthMinutes*60;
  const read=rectCachedRead((j,i)=>service.point(j,i,engine,settings)?.[0]);
  const modelRead=rectModelReader(service,engine,settings,read);
  if(input.preview){
    const {start,end,rule}=input.preview;
    const axes=service.axes(J,engine,settings);
    if(!axes)throw Error("Eksenler hesaplanamadı.");
    return yield* rectPreviewSteps(J,start,end,rule,axes,modelRead);
  }
  const angles=[[0,90,180],[0,60,90,120,180],[0,45,90,135,180]][angleRule];
  const axes=[[29,30],[29],[30],[29,30,32],[32]][axisRule];
  const total=ev.reduce((s,e)=>s+e.w,0);
  const methods=method===5?[0,1,2,4]:method===3?[0,1,2]:[method];
  const times=ev.map(e=>range(5,5).map(i=>read(e.j,i))),arr=[];
  let skipped=0;
  for(let n2=-width;n2<=width;n2+=step){
    if(((n2+width)/step)%8===0)yield Math.floor(100*(n2+width)/(2*width));
    const j=J+n2/86400;
    if(ev.some(e=>j>e.j)){skipped++;continue;}
    const h2=service.axes(j,engine,settings);
    if(!h2){skipped++;continue;}
      let natal = (methods.includes(1)||methods.includes(6)||methods.includes(7)) ? range(methods.includes(7)?11:10).map((i2) => read(j, i2)) : null;
      const details = ev.flatMap((e3, k) => {
        let best = { gap: Infinity }, methodRows = [], pr = j + (e3.j - j) / 365.2422;
        if(e3.rule){const r=rectFixedContact(e3.rule,j,e3.j,h2,modelRead);return [{...r,e:e3,score:e3.w*(orb===0?+(r.gap===0):Math.max(0,1-r.gap/orb))}];}
        for (let m of methods) {
          const eventAxes = rectEventAxes(e3.category, axes);
          if(m===7){const r=rectPictureContact(natal,range(10).map(i=>read(e3.j,i)),h2,eventAxes,service.aries(j,engine,settings));methodRows.push({...r,score:e3.w/methods.length*(orb===0?+(r.gap===0):Math.max(0,1-r.gap/orb)),e:e3});continue;}
          const arc6=m===6?diff(read(pr,0),natal[0]):0;
          const pairs = m === 4 ? rectMidpoints(times[k]) : m === 6 ? rectMidpoints(natal,0).map(x=>({...x,v:mod(x.v+arc6)})) : null;
          best = { gap: Infinity, m, i: 0, a: 0, ax: eventAxes[0], v: NaN };
          let shift = m === 1 ? diff(read(pr, 0), natal[0]) : 0;
          let values = (m === 4 || m === 6) ? pairs.map(x=>x.v) : m === 0 ? times[k] : m === 1 ? natal.map((x) => uValid(x)&&Number.isFinite(shift)?mod2(x + shift):null) : range(10).map((i2) => read(pr, i2));
          for (let [i2, v] of values.entries())
            for (let ax of eventAxes) {
              if (!Number.isFinite(v)) continue;
              let sep = Math.abs(diff(v, h2[ax - 29]));
              for (let a2 of (m === 6 ? [0,22.5,45,67.5,90,112.5,135,157.5,180] : m === 4 ? [0,45,90,135,180] : angles)) {
                let gap = Math.abs(sep - a2);
                if (gap < best.gap)
                  best = { gap, m, i: i2 + (m === 0 ? 5 : 0), a: a2, ax, v, pair: pairs?.[i2]?.pair??null };
              }
            }
          const contribution = e3.w / methods.length * (orb === 0 ? +(best.gap === 0) : Math.max(0, 1 - best.gap / orb));
          methodRows.push({...best, score: contribution, e: e3});
        }
        return methodRows;
      });

    if(details.some(d=>!Number.isFinite(d.gap)||!Number.isFinite(d.score))){skipped++;continue;}
    const score=details.reduce((s,d)=>s+d.score,0);
    arr.push({j,n:n2,h:h2,details,score,pct:100*score/total});
  }
  if(!arr.length)throw Error("Bu aralıkta geçerli aday hesaplanamadı.");
  const ranked=arr.slice().sort((a,b)=>b.score-a.score||Math.abs(a.n)-Math.abs(b.n));
  const reliability=rectReliability(arr,ev),chance=rectChanceControl(arr,ev);
  return {candidates:arr,ranking:ranked.map(r=>r.n),methods,reliability,chance,skipped};
}
function finishStudySteps(iterator){
  let step=iterator.next();
  while(!step.done)step=iterator.next();
  return step.value;
}
function sensitivityStudy(input,service){
  const {J,engine,widthMinutes,stepMinutes,body,birthTimeStatus}=input;
  const count=Math.floor(widthMinutes/stepMinutes);
  const positions=j=>service.chart(j,engine,input).map(p=>p?.[0]??null);
  const center=positions(J);
  const base=chartDisplayTimeFilter(center,birthTimeStatus);
  return range(2*count+1).map(k=>{
    const offset=(k-count)*stepMinutes,j=J+offset/1440,v=offset===0?center:positions(j);
    const changes=v[17]==null||base[17]==null?null:range(11).flatMap(i=>{
      const from=houseIndex(base[i],base),to=houseIndex(v[i],v);
      return from===to?[]:[{i,from,to}];
    });
    const delta=i=>v[i]==null||base[i]==null?null:diff(v[i],base[i]);
    return {offset,j,asc:v[29],mc:v[30],house:houseIndex(v[body],v),ascDiff:delta(29),mcDiff:delta(30),changes};
  });
}

function rectModelReader(service,engine,settings,read){
  return rectCachedRead((j,i)=>{
    if(i===60)return service.aries(j,engine,settings);
    if(i===61||i===62){
      const x=service.point(j,10,engine,{...settings,node:'Gerçek'})?.[0];
      if(!uValid(x))throw Error('Ay düğümü hesaplanamadı.');
      return (x+(i===62?180:0))%360;
    }
    return i>=40?service.hypothetical(j,i-40,engine,settings)?.[0]:read(j,i);
  });
}
function* rectPreviewSteps(j,start,end,rule,h,read){
  if(start<j||end<start||end-start>366.01)throw Error('Aralık doğumdan sonra ve en fazla 366 gün olmalı.');
  const count=Math.max(1,Math.ceil((end-start)*96));let best=null;const contacts=[],turns=[],points=[];
  const at=t=>({...rectFixedContact(rule,j,t,h,read),t});
  const add=r=>{if(!contacts.some(x=>Math.abs(x.t-r.t)*86400<0.2))contacts.push(r);};
  const delta=(a,b)=>((a-b+540)%360)-180;
  for(let k=0;k<=count;k++){if(k%64===0)yield (40*k/count);points.push(at(start+(end-start)*k/count));}
  // Detect sampled extrema of unwrapped angular motion, then refine locally.
  for(let k=1;k<points.length-1;k++){if(k%64===1)yield (40+30*k/points.length);const a=points[k-1],b=points[k],c=points[k+1],d1=delta(b.signed,a.signed),d2=delta(c.signed,b.signed);if(d1*d2>0 || (d1===0&&d2===0))continue;
    let l=a.t,u=c.t;const sign=Math.sign(d1||-d2),f=t=>sign*delta(at(t).signed,b.signed);
    for(let n=0;n<60&&(u-l)*86400>0.05;n++){const x=l+(u-l)/3,y=u-(u-l)/3;if(f(x)<f(y))l=x;else u=y;}
    turns.push(at((l+u)/2));}
  const nodes=points.concat(turns).sort((a,b)=>a.t-b.t);
  for(let k=0;k<nodes.length;k++){if(k%64===0)yield (70+30*k/nodes.length);const r=nodes[k];if(!best||r.gap<best.gap)best=r;if(r.gap<1e-8 && !(k&&nodes[k-1].gap<1e-8))add(r);if(!k)continue;
    for(const target of new Set([rule.a,-rule.a])){const f=x=>delta(x.signed,target);let l=nodes[k-1],u=r,fl=f(l),fu=f(u);if(fl*fu<0&&Math.abs(fl-fu)<180){for(let n=0;n<50&&(u.t-l.t)*86400>0.1;n++){const mid=at((l.t+u.t)/2),fm=f(mid);if(fl*fm<=0)u=mid;else{l=mid;fl=fm;}}const hit=at((l.t+u.t)/2); if(hit.gap<0.0001){add(hit);if(hit.gap<best.gap)best=hit;}}}}
  yield (100);contacts.sort((a,b)=>a.t-b.t);return {...best,samples:count+1,contacts,turns};
}
