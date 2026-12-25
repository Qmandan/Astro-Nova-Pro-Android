const assert=require("node:assert/strict");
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

(async()=>{const m=await import('../src/api/star-validation.mjs'),s=await import('../src/api/swiss-provider.mjs'),w=await import('../www/app/calc/index.mjs');for(const k of ['r33StarCatalog','r33StarIdentity','r33CheckedStar']){assert.equal(s[k],m[k]);assert.equal(w[k],(await import('../www/api/star-validation.mjs'))[k]);}const txt='Sirius,alCMa\nSirius,alCMa\nOther,x\nOther,y';assert.deepEqual(m.r33StarCatalog(txt),r33StarCatalog(txt));let n=0;for(const name of ['Sirius','Other','missing'])for(const j of [0,2451545,NaN])for(const e of [0,1,2])for(const c of [0,2048,65536,7])for(const ok of [true,false])for(const warning of ['', 'fallback']){const id=r33StarIdentity(r33StarCatalog(txt),name);const read=(x,j,flags)=>({flags,star_name:'Sirius,alCMa',data:[100,20,1,0,0,0],warning});assert.deepEqual(m.r33CheckedStar(read,()=>ok,id,name,j,e,c),r33CheckedStar(read,()=>ok,id,name,j,e,c));n++;}console.log('R264 PASS',n);})().catch(e=>{console.error(e);process.exit(1)});
