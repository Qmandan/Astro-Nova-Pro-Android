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
export function contactWindows(rows,{mode='same-mover'}={}){
 if(!['same-mover','different-movers','same-target','same-target-across-charts'].includes(mode))throw new RangeError('Geçersiz analiz modu.');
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
    if(mode==='same-mover'?chartCount>1:mode==='same-target-across-charts'?chartCount>1:moverCount>1)windows.push({from:previous,to:time,passes});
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
