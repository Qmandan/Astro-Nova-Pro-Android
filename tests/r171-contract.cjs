const a=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)}});
const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
const t={J:2451545,T:2451545+3650,birthDate:'01.01.2000',asc:12,sect:1,lots:[10,40,70],kind:1,picks:[1,2]};
const r=e.studyExecute({module:43,input:t});a.equal(r.success,true,JSON.stringify(r.errors));a.deepEqual(r.data,e.studyCalculate(43,t));a.ok(r.data.profections&&r.data.firdaria&&r.data.releasing);a.equal(e.studyExecute({module:43,input:{...t,T:0}}).success,false);
const d={ja:2451545,jb:2451555,a:20,b:30,c:40,d:50,model:0,uncertain:true,engine:1,z:'Tropikal',node:'Gerçek',h:'Placidus'};
const pos=Array.from({length:31},(_,i)=>i*10);let calls=0;
const service={chart(j,engine,settings){calls++;a.equal(j,2451550);a.equal(engine,1);a.equal(settings.lat,30);a.equal(settings.lon,40);return pos.map(x=>[x,0]);}};
const v=e.studyExecute({module:51,input:d},service);a.equal(v.success,true,JSON.stringify(v.errors));a.deepEqual(v.data,e.studyCalculate(51,{...d,coords:()=>pos}));a.equal(calls,1);a.equal(v.data.positions[29],null);a.equal(e.studyExecute({module:51,input:d}).success,false);a.equal(e.studyExecute({module:51,input:{...d,coords:()=>pos}},service).success,false);
console.log('R171 PASS',e.studyContractIds().length);
})().catch(e=>{console.error(e);process.exitCode=1});
