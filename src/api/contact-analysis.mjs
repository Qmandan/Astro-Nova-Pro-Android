// Analyze existing transit results without recomputing ephemerides.
// Intervals are half-open [entry, exit); instantaneous contacts are handled separately.
export function collectContactPasses(rows){
 const passes=new Map();
 for(const row of rows){
  const {orbEntry,orbExit,exactTime}=row;
  if(!Number.isFinite(orbEntry)||!Number.isFinite(orbExit)||orbExit<orbEntry)throw new RangeError('Geçersiz orb aralığı.');
  if(exactTime!=null&&(!Number.isFinite(exactTime)||exactTime<orbEntry-1e-9||exactTime>orbExit+1e-9))throw new RangeError('Geçersiz kesin temas.');
  const key=JSON.stringify([row.chartId,row.chartType,row.chartKey,row.contextFrom,row.contextTo,row.moverId,row.targetId,row.aspectId,row.orb,row.passIndex,orbEntry,orbExit]);
  if(!passes.has(key))passes.set(key,{key,row,contacts:new Map()});
  if(exactTime!=null)passes.get(key).contacts.set(exactTime,row);
 }
 return [...passes.values()].map(p=>({...p,contacts:[...p.contacts.values()].sort((a,b)=>a.exactTime-b.exactTime)}));
}
export function contactWindows(rows,{mode='same-mover',minCharts=1}={}){
 if(!['same-mover','different-movers','same-target','same-target-across-charts'].includes(mode))throw new RangeError('Geçersiz analiz modu.');
 if(!Number.isInteger(minCharts)||minCharts<1||minCharts>5)throw new RangeError('Geçersiz harita sayısı.');
 const buckets=new Map(),windows=[];
 for(const p of collectContactPasses(rows)){
  const r=p.row;
  if(r.orbExit===r.orbEntry)continue;
  const key=JSON.stringify(mode==='same-mover'?[r.chartId,r.moverId]:mode==='same-target'?[r.chartId,r.chartType,r.chartKey,r.contextFrom,r.contextTo,r.targetId]:mode==='same-target-across-charts'?[r.chartId,r.targetId]:[r.chartId]);
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push([r.orbEntry,1,p],[r.orbExit,-1,p]);
 }
 for(const edges of buckets.values()){
  edges.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const active=new Map();let previous=edges[0][0],i=0;
  while(i<edges.length){
   const time=edges[i][0];
   if(time>previous&&active.size>1){
    const passes=[...active.values()];
    const chartCount=new Set(passes.map(p=>p.row.chartType)).size;
    const moverCount=new Set(passes.map(p=>p.row.moverId)).size;
    if(chartCount>=minCharts&&(mode==='same-mover'?chartCount>1:mode==='same-target-across-charts'?chartCount>1:moverCount>1))windows.push({from:previous,to:time,passes,chartCount,moverCount});
   }
   while(i<edges.length&&edges[i][0]===time){
    const [,kind,p]=edges[i++];
    if(kind===1)active.set(p.key,p);else active.delete(p.key);
   }
   previous=time;
  }
 }
 return windows.sort((a,b)=>a.from-b.from||a.to-b.to);
}

// Pairwise exact proximity, not transitive clusters. Tolerance is in seconds.
export function exactContactPairs(rows,{toleranceSeconds=0}={}){
 if(!Number.isFinite(toleranceSeconds)||toleranceSeconds<0)throw new RangeError('Geçersiz zaman toleransı.');
 const buckets=new Map(),pairs=[];
 for(const p of collectContactPasses(rows)){
  const id=p.row.chartId;
  if(!buckets.has(id))buckets.set(id,[]);
  for(const row of p.contacts)buckets.get(id).push({row,passKey:p.key});
 }
 for(const contacts of buckets.values()){
  contacts.sort((a,b)=>a.row.exactTime-b.row.exactTime);
  for(let i=0;i<contacts.length;i++){
   const a=contacts[i];
   for(let j=i+1;j<contacts.length;j++){
    const b=contacts[j],seconds=(b.row.exactTime-a.row.exactTime)*86400;
    if(seconds>toleranceSeconds)break;
    if(a.passKey===b.passKey)continue;
    pairs.push({from:a.row.exactTime,to:b.row.exactTime,differenceSeconds:seconds,contacts:[a.row,b.row]});
   }
  }
 }
 return pairs.sort((a,b)=>a.from-b.from||a.to-b.to);
}


// Kadran sonuçları kesin noktalardır, orb aralığı değildir. Aynı fiziksel
// temasın birden fazla kadranda görünmesi bağımsız kanıt sayılmaz.
const dialDegrees=[360,180,90,45,22.5,11.25];
const dialTechniques={'Transit':'transit:natal','Solar Arc':'direction:solar-arc','Sekonder progresyon':'direction:secondary'};
export function dialContactEvidence(plan,job){
 if(!job?.config||!Array.isArray(job.events)||!Array.isArray(job.config.dials)||!Array.isArray(job.config.methods)||job.config.from!==plan.from||job.config.to!==plan.to||
    JSON.stringify(job.config.charts)!==JSON.stringify(plan.charts)||job.done!==job.total||!(job.total>0))
  return {ready:false,events:[],skipped:0};
 const selected=new Set(job.config.dials),methods=new Set(job.config.methods),events=new Map();
 let skipped=0;
 for(const e of job.events){
  // Eski kayıtlar yalnızca isim içerir: ancak tekil bir eşleşme güvenlidir.
  const candidates=plan.charts.filter(c=>e.chartId!=null?c.id===e.chartId:c.name===e.chartName);
  const hits=dialDegrees.filter(d=>selected.has(d)&&Array.isArray(e.dials)&&e.dials.includes(d));
  if(candidates.length!==1||!methods.has(e.method)||!dialTechniques[e.method]||!e.bodyId||!e.targetId||!Number.isFinite(e.t)||e.t<plan.from||e.t>=plan.to||!hits.length){skipped++;continue;}
  const c=candidates[0],key=JSON.stringify([c.id,e.method,e.bodyId,e.targetId,e.t]);
  if(events.has(key)){
   const item=events.get(key);item.dials=dialDegrees.filter(d=>item.dials.includes(d)||hits.includes(d));continue;
  }
  events.set(key,{chartId:c.id,chartName:c.name,technique:dialTechniques[e.method],label:'Kadran / '+e.method,moverId:e.bodyId,targetId:e.targetId,moverName:e.bodyName,targetName:e.target,t:e.t,dials:hits});
 }
 return {ready:true,events:[...events.values()],skipped};
}

export function techniqueContactPairs(plan,rows,job,{mode='common-theme',toleranceSeconds=0}={}){
 if(!['common-theme','dial-exact'].includes(mode)||!Number.isFinite(toleranceSeconds)||toleranceSeconds<0)throw new RangeError('Geçersiz teknik analiz seçimi.');
 const dial=dialContactEvidence(plan,job);
 const evidence=[...dial.events];
 if(mode==='common-theme'){
  for(const p of collectContactPasses(rows))for(const r of p.contacts)
   evidence.push({chartId:r.chartId,chartName:r.chartName,technique:'transit:'+r.chartType,label:'Transit / '+r.chartType,moverId:r.moverId,targetId:r.targetId,moverName:r.moverName,targetName:r.targetName,t:r.exactTime,aspect:r.aspectName,angle:r.angle});
 }
 // Same technique and exact instant may be reported by both scanners.
 // Retain both labels on a single evidence item instead of duplicating pairs.
 const identity=e=>JSON.stringify([e.chartId,e.technique,e.moverId,e.targetId,e.t]);
 const compare=(a,b)=>identity(a)<identity(b)?-1:identity(a)>identity(b)?1:0;
 const distinct=new Map();
 for(const e of evidence){
  const key=identity(e),prior=distinct.get(key);
  if(!prior)distinct.set(key,{...e});
  else if(e.aspect)Object.assign(prior,{aspect:e.aspect,angle:e.angle});
 }
 const buckets=new Map();
 for(const e of distinct.values()){
  const key=JSON.stringify(mode==='common-theme'?[e.chartId,e.moverId,e.targetId]:[e.chartId]);
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(e);
 }
 const pairs=[];
 for(const list of buckets.values()){
  list.sort((a,b)=>a.t-b.t||compare(a,b));
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
   const a=list[i],b=list[j],differenceSeconds=(b.t-a.t)*86400;
   if(differenceSeconds>toleranceSeconds+(toleranceSeconds>0?0.00005:0))break;
   if(mode==='common-theme'&&a.technique===b.technique)continue;
   pairs.push({from:a.t,to:b.t,differenceSeconds,contacts:[a,b]});
  }
 }
 return {...dial,pairs:pairs.sort((a,b)=>a.from-b.from||a.to-b.to||compare(a.contacts[0],b.contacts[0])||compare(a.contacts[1],b.contacts[1]))};
}

export const techniqueContactMode=mode=>mode==='common-theme'||mode==='dial-exact';
export const techniqueContactTitle=mode=>mode==='common-theme'?'Teknikler arası ortak gösterge çifti':'Kadran kesin temas yakınlığı';
export function techniqueEvidenceText(e,stamp){
 const types={'natal':'Natal','solar-return':'Solar Return','lunar-return':'Lunar Return','solar-arc':'Solar Arc','profection':'30° Yıllık Yöneltme'};
 const label=e.dials?e.label:'Transit / '+(types[e.technique.slice(8)]??e.technique.slice(8));
 return [e.chartName,label,e.moverName+' → '+e.targetName,[e.dials?.map(d=>d+'°').join(' / '),e.aspect?e.aspect+' '+e.angle+'°':null].filter(Boolean).join(' · '),stamp(e.t)].filter(Boolean).join(' · ');
}
export function techniqueContactNotice(result){
 return (!result.ready?'Aynı kişi ve döneme ait tamamlanmış kadran taraması yok; kadran verileri dahil edilmedi.':'Kadran taraması dahil edildi.')+(result.skipped?' Kimliği veya verisi doğrulanamayan '+result.skipped+' kadran kaydı hariç tutuldu.':'');
}

export const techniqueContactExplanation=mode=>mode==='common-theme'?'Aynı kişinin aynı hareketli gösterge ve hedef çiftinin farklı tekniklerdeki kesin temasları karşılaştırılır. Astrolojik yorum üretilmez.':'Aynı kişinin farklı kesin kadran temasları karşılaştırılır. Bir temasın birden fazla kadranda görünmesi tek kayıt sayılır.';
