const assert=require("node:assert/strict");
(async()=>{const {extendRingData}=await import("../www/app/calc/rings.mjs");
function extendRing(view,epoch,delta=null){
 const v=view.v.slice(),speed=(view.speed||[]).slice(),raw=(view.raw||[]).slice();
 for(const e of ringMinorEntries())if(e.j>=6){const q=Number.isFinite(epoch)?skyPoint(epoch,e.j+11):null;const x=q&&Number.isFinite(q[0])&&(delta===null||Number.isFinite(delta))?(delta===null?q[0]:((q[0]+delta)%360+360)%360):null;v[e.i]=x;speed[e.i]=x===null||delta!==null?null:q[1];raw[e.i]=x===null?null:[x,speed[e.i]];}
 return {...view,v,speed,raw};
}
let n=0; const entries=[{j:0,i:11},{j:6,i:31},{j:7,i:32},{j:8,i:33}]; const ringMinorEntries=()=>entries; const skyPoint=(t,j)=>j===18?null:[t+j*10,-1]; for(const epoch of [null,NaN,0,100,-100,360])for(const delta of [null,NaN,0,20,-400,720])for(const view of [{v:[1]},{v:[1],speed:[2],raw:[[1,2]]}]){assert.deepEqual(extendRingData(view,epoch,delta,entries,skyPoint),extendRing(view,epoch,delta));n++;} console.log("R210 PASS",n);})().catch(e=>{console.error(e);process.exitCode=1});
