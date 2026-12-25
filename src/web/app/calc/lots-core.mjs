import {diff} from './angular-format.mjs';
import {scan} from './chart-study.mjs';
import {uValid} from './midpoints.mjs';

function prenatalLunarPhase(J,targets,read){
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

export {prenatalLunarPhase, syzygyPhaseAlias, lotDisplayIndices, lotSolarArcRows};
