const a=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)}});
const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
const A=Array.from({length:31},(_,i)=>i>=17&&i<29?(i-17)*30:i*7%360),B=A.map(x=>(x+15)%360);
for(const [module,input] of [[26,{A,B,limit:5}],[52,{positions:A,J:2451545,T:2451546,ageH:0,harmOrigin:0,status:'Biliniyor',factor:9}]]){
const before=JSON.stringify(input),r=e.studyExecute({module,input});a.equal(r.success,true,JSON.stringify(r.errors));a.deepEqual(r,JSON.parse(JSON.stringify(r)));a.equal(JSON.stringify(input),before);
const legacy=e.studyCalculate(module,module===26?{...input,home:(x,b)=>e.houseIndex(x,b)??'—'}:input);a.deepEqual(r.data,legacy);
a.equal(e.studyExecute({module,input:{...input,unknown:1}}).success,false);
}
a.equal(e.studyExecute({module:52,input:{positions:A,J:0,T:1,ageH:0,harmOrigin:0,status:'Biliniyor'}}).success,false);
console.log('R169 PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
