function prenatalLunarPhase(J,targets,read,scan){
  if(!Number.isFinite(J)||!Array.isArray(targets)||!targets.length||!targets.every(t=>[0,90,180,270].includes(t))||typeof read!=="function")return null;
  try{
    const cache=new Map();
    const sample=t=>{
      if(!cache.has(t)){
        const sun=read(t,0),moon=read(t,1);
        if(!uValid(sun)||!uValid(moon))throw Error("Eksik Güneş/Ay efemerisi");
        cache.set(t,{sun,moon});
      }
      return cache.get(t);
    };
    const hits=[];
    for(const phase of targets){
      const f=t=>{const {sun,moon}=sample(t);return diff(moon-sun,phase);};
      for(const t of scan(f,J-33,J,.25)){
        if(t<J&&Math.abs(f(t))<=1e-5)hits.push({t,phase,...sample(t)});
      }
    }
    return hits.sort((a,b)=>b.t-a.t)[0]??null;
  }catch{return null;}
}



// A syzygy and its selected individual new/full phase are the same physical point.
function syzygyPhaseAlias(keys,event){
  if(!keys.has("preSyzygy")||!event)return null;
  const k=event.phase===0?"pre0":event.phase===180?"pre2":null;
  return k&&keys.has(k)?k:null;
}

function lotDisplayIndices(length,kind="standard"){
  const canonical=[0,1,2,4,5,6,7].filter(i=>i<length);
  const personal=Array.from({length:Math.max(0,length-8)},(_,i)=>8+i);
  return kind==="personal"?personal:canonical;
}
function lotSolarArcRows(lots,labels,indices,arcValue,renderName,renderPosition,renderContacts){
  return indices.map(i=>{
    if(!uValid(lots[i])||!Number.isFinite(arcValue))return [renderName(labels[i]),"Eksik","—"];
    const value=((lots[i]+arcValue)%360+360)%360;
    return [renderName(labels[i]),renderPosition(value),renderContacts(value)];
  });
}
function appendStandardLots(N,X,F){
  const day=F===1,known=F===0||F===1;
  const combine=(a,b,c)=>(((a+b-c)%360)+360)%360;
  // Stable indices 31–38: 34 is retained only for legacy formula references.
  const entries=[
    ["Şans",29,day?1:0,day?0:1],
    ["Ruh",29,day?0:1,day?1:0],
    ["Eros",29,day?3:32,day?32:3],
    ["Evlilik • Venüs / Satürn",29,3,6],
    ["Cesaret",29,day?31:4,day?4:31],
    ["Zafer",29,day?5:32,day?32:5],
    ["Nemesis",29,day?31:6,day?6:31],
    ["Zorunluluk",29,day?31:2,day?2:31]
  ];
  for(const [idx,[n,i,j,k]] of entries.entries()){
    N.push(n);
    X.push((known||idx===3)&&[i,j,k].every(q=>uValid(X[q]))?combine(X[i],X[j],X[k]):null);
  }
}
