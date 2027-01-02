export function groupTimelinePasses(rows){
 const groups=new Map();
 for(const row of rows){
  const key=JSON.stringify([row.chartId,row.chartKey,row.chartType,row.contextFrom,row.contextTo,row.moverId,row.targetId,row.aspectId,row.orb,row.passIndex,row.orbEntry,row.orbExit,row.orb===0?row.exactTime:null]);
  let group=groups.get(key);
  if(!group){group={row,contacts:[]};groups.set(key,group);}
  if(row.exactTime!=null&&!group.contacts.some(c=>c.exactTime===row.exactTime&&c.exactIndex===row.exactIndex))group.contacts.push(row);
 }
 for(const group of groups.values())group.contacts.sort((a,b)=>a.exactTime-b.exactTime||a.exactIndex-b.exactIndex);
 return [...groups.values()];
}

