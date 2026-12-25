// Canonical star identity and validation; no DOM or backend state.
function r33StarKey(name){return String(name).replace(/\s/g,"").toLowerCase();}
function r33StarCatalog(txt){
 const map=new Map();
 for(const line of txt.split("\n")){
  if(!/^[A-Za-z][^,]*,/.test(line))continue;
  const [n,b]=line.split(",").map(v=>v.trim());if(!n||!b)continue;
  const k=r33StarKey(n),set=map.get(k)||new Set();set.add(b);map.set(k,set);
 }
 return map;
}
function r33StarIdentity(catalog,name){
 const ids=catalog.get(r33StarKey(name));return ids?.size===1?[...ids][0]:null;
}
function r33CheckedStar(read,preflight,identity,name,J,engine,coord=0){
 if(![0,1].includes(engine)||![0,2048,65536].includes(coord)||!Number.isFinite(J)||!identity)return null;
 const f=engine?4:2;
 try{
   if(!preflight(J,engine))return null;
   // Bayer exact match, avoids ambiguous traditional name / partial prefix.
   const r=read(","+identity,J,f|coord);
   if(!r||!Number.isInteger(r.flags)||(r.flags&7)!==f||(r.flags&(2048|65536))!==coord||r.warning||r.star_name?.split(",").at(-1)?.trim()!==identity)return null;
   const d=r.data;
   if(!Array.isArray(d)||d.length!==6||!d.every(Number.isFinite)||d[0]<0||d[0]>=360||Math.abs(d[1])>90||d[2]<=0)return null;
   return {name,canonical:r.star_name,identity,longitude:d[0],latitude:d[1],distance:d[2],eq:coord===2048?[d[0],d[1],d[2]]:null,flags:r.flags};
 }catch{return null;}
}
export {r33StarKey,r33StarCatalog,r33StarIdentity,r33CheckedStar};
