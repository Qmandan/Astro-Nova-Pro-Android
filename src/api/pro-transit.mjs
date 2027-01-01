import {birthDateOf} from './birth-date.mjs'
import {createEngineLifecycle} from './civil-engine.mjs';
import {swissProvider} from './swiss-provider.mjs';
import {createEphemerisService} from './ephemeris-core.mjs';
import {chartEngine} from './chart-engine.mjs';
import {uncertainBirthTime,bodies,transitMovers,transitMoverExtras,transitTargetExtras} from './pro-scan-profile.mjs';
import {crossings} from './event-search-core.mjs';
export {transitMovers,transitMoverExtras,transitTargetExtras};

const norm=x=>((x%360)+360)%360;
const jdDate=jd=>new Date((jd-2440587.5)*86400000).toISOString().slice(0,10);

export function settingsOf(profile={}){
 const z=profile.z||profile.zodiac||'Tropikal';
 const node=profile.node||profile.nodeMode||'Gerçek';
 const h=profile.h||profile.houseSystem||'Placidus';
 const lat=String(profile.lat??"").trim()===""?NaN:Number(profile.lat),lon=String(profile.lon??"").trim()===""?NaN:Number(profile.lon);
 return {z,node,h,lat:Number.isFinite(lat)?lat:null,lon:Number.isFinite(lon)?lon:null};
}

export async function openMultiTransit({measure=false,cachePolicy='numeric'}={}){
 const life=createEngineLifecycle(swissProvider);
 const backend=await life.start();
 const service=createEphemerisService(backend,{z:'Tropikal'});
 const cache=new Map();
 const buckets=new Map();let numericEntries=0;
 const bodyIndex=new Map(bodies.map(body=>[body.id,body]));
 const metrics={hits:0,misses:0,clears:0,evictions:0,peakEntries:0};
 const settingsKey=s=>[s.z,s.node,s.h,s.lat,s.lon].join('|');
 function readPoint(id,jd,profile={}){
  if(!Number.isFinite(jd))throw Error('Transit tarihi geçersiz.');
  const settings=settingsOf(profile),prefix=id+'|'+settingsKey(settings);
  const numeric=cachePolicy==='numeric';
  let bucket=numeric?buckets.get(prefix):null;
  const key=numeric?jd:id+'|'+jd+'|'+settingsKey(settings);
  const cached=numeric?bucket?.get(key):cache.get(key);
  if(cached!==undefined){if(measure)metrics.hits++;return cached;}
  if(measure)metrics.misses++;
  if((id.startsWith('house:')||id.startsWith('axis:')||id==='point:vertex')&&
    (settings.lat===null||settings.lon===null||Math.abs(settings.lat)>=90||Math.abs(settings.lon)>180))
   throw Error('Evler, akslar ve Vertex için geçerli konum gerekli.');
  let value=null;
  const body=bodyIndex.get(id);
  if(body?.kind==='planet')value=service.point(jd,body.index,0,settings);
  else if(body?.kind==='node'){
   value=service.point(jd,10,0,{...settings,node:body.mode});
   if(value&&body.side==='south')value=[norm(value[0]+180),value[1]];
  }else if(body?.kind==='hypothetical')value=service.hypothetical(jd,body.index,0,settings);
  else if(body?.kind==='asteroid'){
   const special=body.mpc<=4?10+body.mpc:body.mpc===2060?15:body.mpc===5145?16:null;
   value=Number.isInteger(special)?service.point(jd,special,0,settings):service.minor(jd,body.mpc,settings);
  }else if(id==='point:chiron')value=service.point(jd,15,0,settings);
  else if(id==='point:lilith:mean')value=service.apogee(jd,'mean',0,settings);
  else if(id==='point:lilith:osculating')value=service.apogee(jd,'osculating',0,settings);
  else if(id==='point:vertex'){
   const axes=service.axes(jd,0,settings),before=service.axes(jd-1/1440,0,settings),after=service.axes(jd+1/1440,0,settings);
   if(axes&&before&&after)value=[axes[3],((after[3]-before[3]+540)%360-180)/(2/1440)];
  }else if(id==='axis:vertex'){
   const axes=service.axes(jd,0,settings);
   value=axes?[axes[3],0]:null;
  }
  else if(['axis:asc','axis:dsc','axis:mc','axis:ic'].includes(id)){
   const axes=service.axes(jd,0,settings);
   const index=id==='axis:asc'||id==='axis:dsc'?0:1,opposite=id==='axis:dsc'||id==='axis:ic';
   value=axes?[norm(axes[index]+(opposite?180:0)),0]:null;
  }else if(/^house:(?:[1-9]|1[0-2])$/.test(id)){
   const vector=service.chart(jd,0,settings),index=16+Number(id.slice(6));
   value=vector?.[index]??null;
  }
  if(!value||!Number.isFinite(value[0])||!Number.isFinite(value[1]))throw Error('Efemeris veya harita konumu eksik · '+id);
  const result=[value[0],value[1]];
  if(numeric){
   if(numericEntries>=100000){buckets.clear();numericEntries=0;bucket=null;if(measure)metrics.clears++;}
   if(!bucket){bucket=new Map();buckets.set(prefix,bucket);}
   bucket.set(jd,result);numericEntries++;
   if(measure)metrics.peakEntries=Math.max(metrics.peakEntries,numericEntries);
   return result;
  }
  if(cachePolicy==='fifo'&&cache.size>=100000){
   let removed=0;for(const old of cache.keys()){cache.delete(old);if(++removed===25000)break;}
   if(measure)metrics.evictions+=removed;
  }
  cache.set(key,result);
  if(measure)metrics.peakEntries=Math.max(metrics.peakEntries,cache.size);
  if(cachePolicy==='clear'&&cache.size>100000){cache.clear();if(measure)metrics.clears++;}
  return result;
 }
 function fixedTargets(jd,profile,offset=null){
  const positions=new Map();
  return id=>{
   if(!positions.has(id)){const v=readPoint(id,jd,profile);positions.set(id,offset===null?v[0]:norm(v[0]+offset));}
   return [positions.get(id),0];
  };
 }
 function buildContexts(chart,type,from,to,targetIds,returnLocations={}){
  if(!chart||!Number.isFinite(chart.natal)||!chart.p)throw Error('Harita doğum verisi eksik: '+(chart?.name||chart?.id||'Harita'));
  if(![from,to].every(Number.isFinite)||!(from<to))throw Error('Transit tarih aralığı geçersiz.');
  const profile=chart.p,natal=chart.natal,baseName=(chart.name||chart.id)+(uncertainBirthTime(chart)?' · Yaklaşık doğum saati':'');
  const uncertainTime=uncertainBirthTime(chart);
  if(uncertainTime&&['solar-return','lunar-return','solar-arc'].includes(type))throw Error(baseName+' · '+type+' için doğum saatinin doğrulanması gerekiyor.');
  const angleTargets=targetIds.some(id=>id.startsWith('house:')||id.startsWith('axis:')||id==='point:vertex');
  if(uncertainTime&&angleTargets&&['natal','solar-arc','profection'].includes(type))throw Error(baseName+' · Natal tabanlı ev, aks ve Vertex hedefleri için doğum saatinin doğrulanması gerekiyor.');
  if(type==='natal')return [{key:chart.id+':natal',chartId:chart.id,chartName:baseName+' · Natal',chartType:type,from,to,readTarget:fixedTargets(natal,profile)}];
  if(type==='solar-arc'){
   const natalSun=readPoint('planet:0',natal,profile);
   const readers=new Map();
   for(const id of targetIds){
    const base=readPoint(id,natal,profile);
    readers.set(id,chartEngine.uranianSolarMover(base[0],natalSun[0],natal,t=>readPoint('planet:0',t,profile)));
   }
   return [{key:chart.id+':solar-arc',chartId:chart.id,chartName:baseName+' · Solar Arc',chartType:type,from,to,readTarget:(id,t)=>{
    const reader=readers.get(id),value=reader?.(t);
    if(!value)throw Error('Solar Arc hedef konumu eksik: '+id);
    return value;
   }}];
  }
  if(type==='profection'){
   const birthDate=birthDateOf(profile);
   const needsNatalAngles=targetIds.some(id=>id.startsWith('house:')||id.startsWith('axis:')||id==='point:vertex');
   const asc=needsNatalAngles?readPoint('axis:asc',natal,profile)[0]:0;
   if(!birthDate)throw Error(baseName+' için doğum tarihi eksik veya geçersiz. Kişiler menüsünde gün, ay ve yılı kontrol edin.');
   if(from<natal)throw Error(baseName+' için 30° yıllık yöneltme doğumdan önce hesaplanamaz.');
   const contexts=[];
   let cursor=from,guard=0;
   while(cursor<to&&guard++<701){
    const prof=chartEngine.tlProfections(natal,cursor,birthDate,asc);
    if(!prof||!Number.isFinite(prof.end)||prof.end<=cursor)throw Error('30° yıllık yöneltme dönemi hesaplanamadı.');
    const start=Math.max(from,prof.start),end=Math.min(to,prof.end),offset=prof.age*30;
    if(end>start)contexts.push({key:chart.id+':profection:'+prof.age,chartId:chart.id,
     chartName:baseName+' · 30° Yıllık Yöneltme · Yaş '+prof.age,chartType:type,age:prof.age,from:start,to:end,
     readTarget:fixedTargets(natal,profile,offset)});
    cursor=prof.end;
   }
   if(cursor<to)throw Error('30° yıllık yöneltme tarih aralığı tamamlanamadı.');
   return contexts;
  }
  if(type==='solar-return'||type==='lunar-return'){
   const location=returnLocations[chart.id]?.[type]||returnLocations[type];
   const returnProfile=location?{...profile,...location}:profile;
   if(location&&(!Number.isFinite(location.lat)||!Number.isFinite(location.lon)||Math.abs(location.lat)>=90||Math.abs(location.lon)>180))throw Error('Dönüş haritası konumu geçersiz.');
   const bodyId=type==='solar-return'?'planet:0':'planet:1';
   const natalBody=readPoint(bodyId,natal,profile);
   const period=type==='solar-return'?365.2422:27.321661;
   const radius=type==='solar-return'?8:4;
   const first=Math.floor((from-natal)/period)-2,last=Math.ceil((to-natal)/period)+2,roots=[];
   if(last-first>5000)throw Error('Dönüş haritası aralığı çok büyük; daha kısa bir aralık seçin.');
   for(let cycle=first;cycle<=last;cycle++){
    const approx=natal+cycle*period;
    const hits=crossings(t=>readPoint(bodyId,t,profile),[natalBody[0]],approx-radius,approx+radius,.25);
    if(!hits.length)throw Error((type==='solar-return'?'Solar':'Lunar')+' Return kesin zamanı bulunamadı · çevrim '+cycle);
    const hit=hits.reduce((best,x)=>Math.abs(x.t-approx)<Math.abs(best.t-approx)?x:best);
    roots.push(hit.t);
   }
   const times=[...new Set(roots.sort((a,b)=>a-b).map(x=>x.toFixed(9)))].map(Number);
   const contexts=[];
   for(let i=0;i<times.length-1;i++){
    const start=times[i],end=times[i+1];
    if(end<=from||start>=to)continue;
    const root=start;
    contexts.push({key:chart.id+':'+type+':'+root.toFixed(6),chartId:chart.id,
     chartName:baseName+' · '+(type==='solar-return'?'Solar Return':'Lunar Return')+' · '+jdDate(root)+(location?' · '+(location.name||location.lat+'°, '+location.lon+'°'):' · Doğum konumu'),
     chartType:type,returnJD:root,from:Math.max(from,start),to:Math.min(to,end),
     readTarget:fixedTargets(root,returnProfile)});
   }
   if(!contexts.length)throw Error('Seçilen tarih aralığı için dönüş haritası üretilemedi.');
   return contexts;
  }
  throw Error('Desteklenmeyen harita türü: '+type);
 }
 function close(){life.close();}
 return Object.freeze({readPoint,buildContexts,close,metrics:()=>({...metrics,entries:cachePolicy==='numeric'?numericEntries:cache.size})});
}

