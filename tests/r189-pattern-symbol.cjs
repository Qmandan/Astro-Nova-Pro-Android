const a=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)},configurable:true});
const r=await import('../src/api/render-engine.mjs');const c=r.renderEngine;
const round=x=>JSON.parse(JSON.stringify(x));let n=0;
const base=Array(31).fill(0);for(let i=0;i<12;i++)base[17+i]=i*30;
const p={x:20,i:0,track:0},q={x:140,i:1,track:0};
const patterns=[{key:'a',label:'A',points:[p,q],edges:[{a:p,b:q,angle:120,orb:0}]},{key:'b',label:'B',points:[p,q],edges:[{a:p,b:q,angle:72,orb:1}]}];
const shapes=[{key:'s',label:'S',points:[p,q],handles:[p],groups:[{start:20,span:120}]}];
for(const count of [1,2,3,4])for(const selected of [[],[0],[1],[1,0]])for(const ss of [[],shapes]){
const state={main:count===1,layers:Array.from({length:count},()=>({v:base}))};
a.deepEqual(r.renderPreparedPatterns(round({state,patterns,selected,shapes:ss})),c.renderPatternOverlay(state,selected.map(i=>patterns[i]),ss,patterns));n++;
}
const points=[{x:20,name:'Ceres',tag:'C',key:'minor:Ceres',color:'#123456'}],signs=Array(12).fill('S');
for(const id of [1,2,2060,999999,'aries'])for(const tags of [true,false]){
const input={points,asc:0,base,view:{tags},signs,symbolIds:{'minor:Ceres':id}};
const result=r.renderPreparedNatal(round(input));
a.equal(result.svg.includes('data:image/png;base64,'),tags&&id!==999999);n++;
}
a.throws(()=>r.renderPreparedPatterns({state:{layers:[{}]},patterns:[],selected:[0]}));a.throws(()=>r.renderPreparedNatal({callback:()=>0}));
console.log('R189 PASS: '+n+' cases (32 pattern parity, 10 symbol visibility), 2 invalid inputs');
})().catch(e=>{console.error(e);process.exitCode=1});
