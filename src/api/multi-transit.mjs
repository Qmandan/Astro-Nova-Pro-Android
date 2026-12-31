import {crossings} from './event-search-core.mjs';

export const transitAspects=Object.freeze([
 Object.freeze({id:'conjunction',name:'Kavuşum',angle:0}),
 Object.freeze({id:'opposition',name:'Karşıt',angle:180}),
 Object.freeze({id:'square',name:'Kare',angle:90}),
 Object.freeze({id:'trine',name:'Üçgen',angle:120}),
 Object.freeze({id:'sextile',name:'Altmışlık',angle:60}),
 Object.freeze({id:'quincunx',name:'Quincunx',angle:150}),
 Object.freeze({id:'semisquare',name:'Yarı kare',angle:45}),
 Object.freeze({id:'sesquiquadrate',name:'Sesquiquadrate',angle:135}),
 Object.freeze({id:'semisextile',name:'Yarı altmışlık',angle:30})
]);
export const transitChartTypes=Object.freeze([
 Object.freeze({id:'natal',name:'Natal'}),
 Object.freeze({id:'solar-return',name:'Solar Return'}),
 Object.freeze({id:'lunar-return',name:'Lunar Return'}),
 Object.freeze({id:'solar-arc',name:'Solar Arc'}),
 Object.freeze({id:'profection',name:'30° Yıllık Yöneltme'})
]);

const norm=x=>((x%360)+360)%360;
const wrap=x=>{const n=norm(x);return n>=180?n-360:n;};
const uniqueAngles=values=>[...new Set(values.map(norm))];

export function aspectError(relative,angle){
 if(!Number.isFinite(relative)||!Number.isFinite(angle)||angle<0||angle>180)return Infinity;
 return Math.abs(Math.abs(wrap(relative))-angle);
}

function aspectTargets(angle,orb){
 const exact=angle===0?[0]:angle===180?[180]:[angle,360-angle];
 if(orb===0)return {exact:uniqueAngles(exact),boundaries:[]};
 const boundaries=[];
 for(const sign of angle===0||angle===180?[1]:[1,-1]){
  boundaries.push(sign*(angle-orb),sign*(angle+orb));
 }
 return {exact:uniqueAngles(exact),boundaries:uniqueAngles(boundaries)};
}

// At an exact crossing report the incoming phase. Sampling a fixed minute
// earlier can cross a nearby station or leave the chart's validity period.
function incomingPhase(mover,target){
 return Math.abs(mover[1]-target[1])<1e-9?'Durağan':'Yaklaşan';
}

export function orbState(readMover,readTarget,time,angle){
 const mover=readMover(time),target=readTarget(time);
 const relative=wrap(mover[0]-target[0]),relativeSpeed=mover[1]-target[1];
 const slope=(Math.abs(relative)-angle)*Math.sign(relative)*relativeSpeed;
 return {sampleTime:time,relativeSpeed,
  phase:Math.abs(relativeSpeed)<1e-9?'Durağan':slope<0?'Yaklaşan':slope>0?'Uzaklaşan':'Kesin',
  motion:mover[1]<-1e-7?'Retrograd':mover[1]>1e-7?'Direkt':'Durağan'};
}

// One sample per active UTC day. Partial days use only the in-orb interval.
export function dailyOrbStates(pass,readMover,readTarget,angle){
 const states=[];
 for(let day=Math.floor(pass.orbEntry+.5)-.5;day<pass.orbExit;day++){
  const mid=(Math.max(day,pass.orbEntry)+Math.min(day+1,pass.orbExit))/2;
  states.push(orbState(readMover,readTarget,mid,angle));
 }
 return states;
}

export function scanAspectPasses({readMover,readTarget,from,to,angle,orb=1,step=0.25}){
 if(typeof readMover!=='function'||typeof readTarget!=='function')throw new TypeError('Transit ve hedef konum okuyucuları gerekli.');
 if(![from,to,angle,orb,step].every(Number.isFinite)||!(from<to)||angle<0||angle>180||orb<0||orb>15||step<=0)
  throw new RangeError('Tarih, açı, orb veya örnekleme adımı geçersiz.');
 return scanAspectPassesBatch({readMover,readTarget,from,to,step,aspects:[{id:'single',angle,orb}]})[0].passes;
}

export function buildTransitComparison(events,selectedDay=null,columnKey=e=>e.chartKey||e.chartName,filtered=false){
 const groups=new Map();
 const visible=filtered||selectedDay===null?events||[]:periodContacts(events||[],selectedDay,selectedDay+1);
 for(const event of visible){
  const day=selectedDay??Math.floor((event.exactTime??event.orbEntry)+0.5)-0.5;
  const key=[day,event.moverId].join('|');
  if(!groups.has(key))groups.set(key,{day,moverId:event.moverId,moverName:event.moverName,charts:{},chartLabels:{}});
  const group=groups.get(key),chartKey=columnKey(event);
  group.chartLabels[chartKey]=event.chartName||chartKey;
  if(!group.charts[chartKey])group.charts[chartKey]=[];
  group.charts[chartKey].push({exactIndex:event.exactIndex,exactCount:event.exactCount,targetName:event.targetName,aspectName:event.aspectName,angle:event.angle,orbEntry:event.orbEntry,orbExit:event.orbExit,exactTime:event.exactTime??null});
 }
 for(const group of groups.values())for(const items of Object.values(group.charts))
  items.sort((a,b)=>(a.exactTime??a.orbEntry)-(b.exactTime??b.orbEntry));
 return [...groups.values()].sort((a,b)=>a.day-b.day||a.moverName.localeCompare(b.moverName,'tr'));
}

export function validateMultiTransitPlan(plan,{moverIds,targetIds}={}){
 if(!plan||typeof plan!=='object'||Array.isArray(plan))throw Error('Transit planı bulunamadı.');
 if(!Array.isArray(plan.charts)||plan.charts.length<1||plan.charts.length>3)throw Error('Bir, iki veya üç kayıtlı harita seçin.');
 const chartKeys=new Set();
 for(const chart of plan.charts){
  if(!chart||typeof chart.id!=='string'||!chart.id||chartKeys.has(chart.id)||!Number.isFinite(chart.natal)||!chart.p||typeof chart.p!=='object')
   throw Error('Harita kaydı eksik veya yinelenmiş.');
  chartKeys.add(chart.id);
 }
 if(!Array.isArray(plan.chartTypes)||!plan.chartTypes.length||plan.chartTypes.some(id=>!transitChartTypes.some(x=>x.id===id))||new Set(plan.chartTypes).size!==plan.chartTypes.length)
  throw Error('En az bir geçerli hedef harita türü seçin.');
 if(![plan.from,plan.to].every(Number.isFinite)||plan.to<=plan.from)throw Error('Başlangıç ve bitiş tarihlerini kontrol edin.');
 const check=(values,allowed,label)=>{
  if(!Array.isArray(values)||!values.length||values.some(x=>typeof x!=='string'||(allowed&&!allowed.has(x)))||new Set(values).size!==values.length)
   throw Error(label+' seçimi geçersiz.');
 };
 check(plan.moverIds,moverIds,'Transit yapan gösterge');
 check(plan.targetIds,targetIds,'Transit alan hedef');
 const aspects=new Set(transitAspects.map(x=>x.id));
 check(plan.aspectIds,aspects,'Transit açı');
 if(plan.orbs!==undefined&&(!plan.orbs||typeof plan.orbs!=='object'||Array.isArray(plan.orbs)))throw Error('Orb tablosu geçersiz.');
 for(const id of plan.aspectIds){
  const value=plan.orbs?.[id]??1;
  if(!Number.isFinite(value)||value<0||value>15)throw Error('Orb değeri 0–15° arasında olmalı: '+id);
 }
 if(plan.moverOrbs!==undefined){
  if(!plan.moverOrbs||typeof plan.moverOrbs!=='object'||Array.isArray(plan.moverOrbs))throw Error('Gezegen özel orb ayarı geçersiz.');
  for(const [mover,values] of Object.entries(plan.moverOrbs)){
   if(!moverIds?.has(mover)||!values||typeof values!=='object'||Array.isArray(values))throw Error('Gezegen özel orb göstergesi geçersiz.');
   for(const [aspect,value] of Object.entries(values))if(!aspects.has(aspect)||!Number.isFinite(value)||value<0||value>15)throw Error('Gezegen özel orb değeri geçersiz.');
  }
 }
 return plan;
}

export function multiTransitTaskCount(contextCount,plan){
 if(!Number.isSafeInteger(contextCount)||contextCount<1)throw Error('Hedef harita bağlamı bulunamadı.');
 const count=contextCount*plan.moverIds.length*plan.targetIds.length;
 if(!Number.isSafeInteger(count)||count>250000)throw Error('Tarama iş yükü 250.000 adımı aşıyor. Filtreleri daraltın veya tarih aralığını bölün.');
 return count;
}

export function scanAspectPassesBatch({readMover,readTarget,from,to,aspects,step=0.25}){
 if(typeof readMover!=='function'||typeof readTarget!=='function'||!Array.isArray(aspects)||!aspects.length)
  throw new TypeError('Transit, hedef ve açı okuyucuları gerekli.');
 if(![from,to,step].every(Number.isFinite)||!(from<to)||step<=0)throw new RangeError('Transit tarih aralığı geçersiz.');
 const configs=aspects.map(item=>{
  if(!item||typeof item.id!=='string'||!Number.isFinite(item.angle)||item.angle<0||item.angle>180||
     !Number.isFinite(item.orb)||item.orb<0||item.orb>15)throw new RangeError('Açı veya orb ayarı geçersiz.');
  return {...item,...aspectTargets(item.angle,item.orb)};
 });
 const roles=new Map();
 const add=(angle,id,kind)=>{
  const key=norm(angle);
  if(!roles.has(key))roles.set(key,{exact:new Set(),boundary:new Set()});
  roles.get(key)[kind].add(id);
 };
 for(const c of configs){for(const x of c.exact)add(x,c.id,'exact');for(const x of c.boundaries)add(x,c.id,'boundary');}
 const sample=t=>{
  const a=readMover(t),b=readTarget(t);
  if(!a||!b||!Number.isFinite(a[0])||!Number.isFinite(a[1])||!Number.isFinite(b[0])||!Number.isFinite(b[1]))return null;
  return [wrap(a[0]-b[0]),a[1]-b[1]];
 };
 const hits=crossings(sample,[...roles.keys()],from,to,step);
 return configs.map(config=>{
  const exactHits=hits.filter(h=>roles.get(norm(h.angle))?.exact.has(config.id)).map(h=>h.t);
  if(config.orb===0){
   const passes=exactHits.map((t,index)=>{
    const mover=readMover(t),target=readTarget(t);
    return {orbEntry:t,orbExit:t,exactTimes:[t],exactIndex:index+1,exactCount:exactHits.length,repeated:exactHits.length>1,angle:config.angle,orb:config.orb,
     phase:incomingPhase(mover,target),
     motion:mover[1]<-1e-7?'Retrograd':mover[1]>1e-7?'Direkt':'Durağan',
     relativeSpeed:mover[1]-target[1],completenessCertified:hits.completenessCertified};
   });
   return {aspectId:config.id,passes};
  }
  const edges=hits.filter(h=>roles.get(norm(h.angle))?.boundary.has(config.id)).map(h=>h.t);
  const cuts=[from,...edges.filter(t=>t>from&&t<to),to].sort((a,b)=>a-b);
  const uniqueCuts=cuts.filter((t,i)=>!i||Math.abs(t-cuts[i-1])>1e-10),passes=[];
  for(let i=0;i<uniqueCuts.length-1;i++){
   const a=uniqueCuts[i],b=uniqueCuts[i+1];if(!(b>a))continue;
   const v=sample(a+(b-a)/2);if(!v)throw Error('Orb aralığı sırasında efemeris verisi eksik.');
   if(aspectError(v[0],config.angle)>config.orb+1e-8)continue;
   const previous=passes.at(-1);
   if(previous&&Math.abs(previous.orbExit-a)<1e-9)previous.orbExit=b;
   else passes.push({orbEntry:a,orbExit:b,exactTimes:[],angle:config.angle,orb:config.orb});
  }
  for(const pass of passes){
   pass.exactTimes=exactHits.filter(t=>t>=pass.orbEntry-1e-9&&t<=pass.orbExit+1e-9);
   pass.exactDetails=pass.exactTimes.map((t,index)=>{
    const mover=readMover(t),target=readTarget(t);
    return {time:t,index:index+1,phase:incomingPhase(mover,target),
     motion:mover[1]<-1e-7?'Retrograd':mover[1]>1e-7?'Direkt':'Durağan',
     relativeSpeed:mover[1]-target[1]};
   });
   const probe=pass.exactTimes[0]??(pass.orbEntry+pass.orbExit)/2,mover=readMover(probe);
   pass.motion=mover[1]<-1e-7?'Retrograd':mover[1]>1e-7?'Direkt':'Durağan';
   pass.phase=pass.exactDetails[0]?.phase??'Orb içinde · kesin temas yok';
   pass.repeated=pass.exactTimes.length>1;pass.completenessCertified=hits.completenessCertified;
   pass.startsAtRangeStart=Math.abs(pass.orbEntry-from)<1e-9;
   pass.endsAtRangeEnd=Math.abs(pass.orbExit-to)<1e-9;
  }
  return {aspectId:config.id,passes};
 });
}


// Each sweep belongs to one birth record and one moving body.
// A repeated exact hit inside one uninterrupted orb contributes one interval.
export function simultaneousWindows(rows){
 const buckets=new Map(),windows=[]
 for(const r of rows){
  if(!(r.orbExit>r.orbEntry))continue
  const key=JSON.stringify([r.chartId,r.moverId])
  if(!buckets.has(key))buckets.set(key,new Map())
  const id=JSON.stringify([r.chartType,r.targetId,r.aspectId,r.orbEntry,r.orbExit])
  buckets.get(key).set(id,r)
 }
 for(const unique of buckets.values()){
  const edges=[]
  for(const r of unique.values())edges.push([r.orbEntry,true,r],[r.orbExit,false,r])
  edges.sort((a,b)=>a[0]-b[0])
  const current=new Set()
  let prev
  for(const [time,enter,r] of edges){
   if(time>prev&&current.size>1){
    const charts={}
    for(const item of current){
     const id=JSON.stringify([item.chartId,item.chartType])
     ;(charts[id]??=[]).push(item)
    }
    if(Object.keys(charts).length>1)windows.push({from:prev,to:time,moverName:r.moverName,charts})
   }
   if(enter)current.add(r)
   else current.delete(r)
   prev=time
  }
 }
 return windows.sort((a,b)=>a.from-b.from||a.to-b.to)
}


// Return charts and annual directions each have their own validity period.
const passKey=e=>seriesKey(e)+'|'+e.orbEntry+'|'+e.orbExit;
const seriesKey=e=>JSON.stringify([e.chartId,e.chartType,e.chartKey,e.contextFrom,e.moverId,e.targetId,e.aspectId]);

export function numberExactContacts(rows){
 const groups=new Map();
 for(const e of rows){
  if(e.exactTime==null)continue;
  const key=seriesKey(e);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(e);
 }
 for(const group of groups.values()){
  group.sort((a,b)=>a.exactTime-b.exactTime);
  group.forEach((e,i)=>{
   e.exactIndex=i+1;
   e.exactCount=group.length;
   e.repeated=group.length>1;
  });
 }
}

// A single active orb can contain several separate exact contacts.
export function* calendarPasses(rows){
 const seen=new Set();
 for(const e of rows){
  const key=passKey(e);
  if(seen.has(key))continue;
  seen.add(key);
  yield e;
 }
}

// Keep every exact hit inside [from,to), otherwise show one active interval.
// Never change the underlying rows used by the full report.
export function periodContacts(rows,from,to){
 const hits=[],active=new Map(),confirmed=new Set();
 for(const e of rows){
  if(e.orbEntry>=to || (e.orbEntry===e.orbExit?e.orbEntry<from:e.orbExit<=from))continue;
  const key=passKey(e);
  if(e.exactTime!=null&&e.exactTime>=from&&e.exactTime<to){
   hits.push(e);
   confirmed.add(key);
  }else if(!active.has(key))active.set(key,e);
 }
 for(const [key,e] of active){
  if(confirmed.has(key))continue;
  const start=Math.max(from,e.orbEntry),end=Math.min(to,e.orbExit);
  const midpoint=(start+end)/2;
  const index=Math.floor(midpoint+.5)-Math.floor(e.orbEntry+.5);
  const state=e.dailyStates?.[index];
  const sample=state&&state.sampleTime>=start&&state.sampleTime<end?state:
   {phase:'Orb içinde',motion:'—',relativeSpeed:null,sampleTime:null};
  hits.push({...e,...sample,displayTime:sample.sampleTime??start,exactTime:null,
   exactCount:0,exactIndex:0,repeated:false});
 }
 return hits;
}
