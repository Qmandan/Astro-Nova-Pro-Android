const a=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)}});
const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
const positions=[0,120,240,30,60,90,150,180,210,270];
const planetNames=['Güneş','Ay','Merkür','Venüs','Mars','Jüpiter','Satürn'],signNames=Array.from({length:12},(_,i)=>String(i));
const yoga={positions:positions.slice(0,7),asc:0,speeds:[1,12,null,1,1,1,1],planetNames,signNames};
const patterns={positions,points:positions.slice(0,3).map((x,i)=>({x,i,track:0})),orbs:3};
for(const [module,input,legacy] of [[31,yoga,{...yoga,labels:{name:i=>planetNames[i],signs:signNames}}],[60,patterns,patterns]]){
const before=JSON.stringify(input),r=e.studyExecute({module,input});a.equal(r.success,true,JSON.stringify(r.errors));a.deepEqual(r.data,e.studyCalculate(module,legacy));a.deepEqual(JSON.parse(JSON.stringify(r.data)),JSON.parse(JSON.stringify(e.studyCalculate(module,legacy))));a.equal(JSON.stringify(input),before);a.equal(e.studyExecute({module,input:{...input,unknown:1}}).success,false);
}
a.equal(e.studyExecute({module:60,input:{...patterns,points:[patterns.points[0],patterns.points[0]]}}).success,false);
a.equal(e.studyExecute({module:31,input:{...yoga,planetNames:[]}}).success,false);
a.ok(e.studyExecute({module:60,input:patterns}).data.patterns.length);
console.log('R170 PASS',e.studyContractIds().length);
})().catch(e=>{console.error(e);process.exitCode=1});
