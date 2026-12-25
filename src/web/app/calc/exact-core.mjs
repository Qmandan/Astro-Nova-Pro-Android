import {readHypotheticalMotion} from './ephemeris-core.mjs';
import {crossings as searchCrossings} from './event-search.mjs';
import {solarArcSigned} from './comparison-engine.mjs';
import {uNorm, uValid, uGap, uAxisTargets} from './midpoints.mjs';
import {uranianAsteroidSelection} from './uranian-renderer.mjs';

function uranianScanConfig(cfg,T){
  const offset=Number(cfg.uxOffset??0),days=Number(cfg.uxDays??7);
  if(!Number.isFinite(T)||!Number.isInteger(offset)||Math.abs(offset)>36500||!Number.isInteger(days)||days<1||days>366) throw Error('Tarama: başlangıç farkı ±36500 gün, süre 1–366 gün olmalı.');
  const ids=Array.from({length:11},(_,i)=>i).filter(i=>cfg['uxP'+i]!==0);
  return {from:T+offset,to:T+offset+days,ids};
}
function uranianScanBodies(ids,settings,labels,baseIds,custom){
  const out=ids.map(i=>({i,n:labels[i],asteroid:false})),seen=new Set();
  for(const k of uranianAsteroidSelection(settings,Math.max(0,labels.length-11))){
    const i=k+11,id=baseIds[k]??custom[k-baseIds.length]?.id;
    if(!Number.isInteger(id)||seen.has(id))continue;
    seen.add(id);out.push({i,n:'Asteroid '+id+' · '+labels[i],asteroid:true});
  }
  if(settings.uh!==false) ["Cupido","Hades","Zeus","Kronos","Apollon","Admetos","Vulkanus","Poseidon"].forEach((n,i)=>out.push({i,n:"Uranyen · "+n,hypothetical:true}));
  return out;
}
function uranianSolarMover(natal, sun, J, readSun) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  return t=>{
    if(!valid(natal)||!valid(sun)||!Number.isFinite(J)||!Number.isFinite(t))return null;
    const v=readSun(J+(t-J)/365.2422);
    if(!v||!valid(v[0])||!Number.isFinite(v[1]))return null;
    return [uNorm(natal+solarArcSigned(sun,v[0])),v[1]/365.2422];
  };
}
function uranianProgressMover(J, readPoint) {
  return t=>{
    if(!Number.isFinite(J)||!Number.isFinite(t))return null;
    const v=readPoint(J+(t-J)/365.2422);
    if(!v||!Number.isFinite(v[0])||v[0]<0||v[0]>=360||!Number.isFinite(v[1]))return null;
    return [v[0],v[1]/365.2422];
  };
}
function uranianCombinedRows(groups){
  return groups.flatMap(g=>g.events.map(e=>({...e,method:g.method}))).sort((a,b)=>a.t-b.t);
}
function uranianContactPhase(gap,speed,d){
  if(!Number.isFinite(gap)||!Number.isFinite(speed))return 'Belirsiz';
  if(Math.abs(gap)<=1e-8)return 'Kesin';
  if(Math.abs(Math.abs(gap)-d/2)<=1e-8)return 'Belirsiz';
  if(Math.abs(speed)<=1e-7)return 'Durağan';
  return gap*speed<0?'Yaklaşan':'Uzaklaşan';
}

export {uranianScanConfig, uranianScanBodies, uranianSolarMover, uranianProgressMover, uranianCombinedRows, uranianContactPhase};

export function resolveUranianExactContacts(rows, movers, d, from, to, step, crossings = searchCrossings) {
  if(![22.5,45,90,360].includes(d)||!Number.isFinite(from)||!Number.isFinite(to)||!(to>from)||!Number.isFinite(step)||step<=0) throw Error('Geçersiz tarama');
  
  const targets=new Map(), events=[], missing=[];
  for(const r of rows) {
    if(!uValid(r.mid)){missing.push({name:r.n,error:'Geçersiz natal orta nokta'});continue;}
    for(const a of uAxisTargets(r.mid,d)){if(!targets.has(a))targets.set(a,new Set());targets.get(a).add(r.n);}
  }
  const samples=Math.ceil((to-from)/Math.min(step/64,1/64))+1;
  const work=samples*targets.size*movers.length;
  if(samples*movers.length>500000||work>250000000)
    return {events:[],missing:[{name:'Tarama',error:'İş yükü sınırı: süreyi kısaltın, odağı/orbu veya hareketli gösterge seçimini azaltın. Kısmi sonuç üretilmedi.'}]};
  for(const mover of movers){
    if(!targets.size)break;
    try{
      const found=crossings(mover.read,[...targets.keys()],from,to,step);
      const staged=[];
      for(const hit of found){
        const v=mover.read(hit.t);
        if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1]))throw Error('Kesin temas konumu veya hızı eksik');
        if(Math.abs(uGap(v[0],hit.angle,360))>1e-6)throw Error('Kesin temas kalıntısı 0,000001° sınırını aştı');
        const speed=v[1], direction=Math.abs(speed)<=1e-7?'Durağan':speed>0?'Direkt':'Retrograd';
        for(const n of targets.get(hit.angle)) staged.push({t:hit.t,angle:hit.angle,mover:mover.n,target:n,speed,direction});
      }
      events.push(...staged);
    }catch(e){missing.push({name:mover.n,error:String(e.message||e)});}
  }
  return {events:events.sort((a,b)=>a.t-b.t),missing};
}

export function resolveUranianScanPoint(j,b,engine,sid,calc,precisionSkyPoint,precisionPoint){
  if(b.hypothetical){
    return readHypotheticalMotion(calc,j,b.i,engine,sid);
  }
  return b.asteroid?precisionSkyPoint(j,b.i,engine):precisionPoint(j,b.i,engine);
}

export function prepareUranianPhases(rows,d,orb,T,J,bodies,readBody,readSun){
  const out=[],missing=[];
  const sun=readSun(J)?.[0];
  for(const b of bodies){
    const read=j=>readBody(j,b);
    const natal=read(J)?.[0];
    for(const [method,v] of [['Transit',read(T)],['Solar Arc',uranianSolarMover(natal,sun,J,readSun)(T)],['Sekonder progresyon',uranianProgressMover(J,read)(T)]]){
      if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1])){missing.push(method+' / '+b.n);continue;}
      for(const r of rows){const g=uGap(v[0],r.mid,d);if(Math.abs(g)<=orb+1e-10)out.push({method,n:b.n,target:r.n,g,speed:v[1],phase:uranianContactPhase(g,v[1],d)});}
    }
  }
  out.sort((a,b)=>Math.abs(a.g)-Math.abs(b.g));
  return {out,missing};
}
