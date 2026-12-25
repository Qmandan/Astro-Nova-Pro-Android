const a=require('node:assert/strict');
const fixtures=require('./fixtures/r167-catalog.json');
// Synthetic two-segment SPK type 2. Tests the adapter, not astronomical accuracy.
function sampleKernel(){
 const b=Buffer.alloc(4096);
 b.write('DAF/SPK ');b.write('LTL-IEEE',88);
 b.writeInt32LE(2,8);b.writeInt32LE(6,12);b.writeInt32LE(2,76);
 b.writeDoubleLE(2,1040);
 [399,10].forEach((id,k)=>{
   const off=1048+k*40,first=385+9*k;
   b.writeDoubleLE(-1000,off);b.writeDoubleLE(1000,off+8);
   [id,0,1,2,first,first+8].forEach((n,i)=>b.writeInt32LE(n,off+16+4*i));
   [0,1000,1+k,0,0,-1000,2000,5,1].forEach((n,i)=>b.writeDoubleLE(n,(first-1+i)*8));
 });
 return b.buffer;
}
(async()=>{
 delete globalThis.navigator;
 for(const key of ['document','window','localStorage','HTMLElement'])Object.defineProperty(globalThis,key,{get(){throw Error(key)}});
 const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
 const {createStudyRuntime}=await import('../src/api/study-runtime.mjs');
 const r=await createStudyRuntime();
 a.equal(new Set(e.studyCalculationIds()).size,71);
 a.equal(new Set(r.ids()).size,71);
 const run=(module,input,api=r)=>{
   const before=JSON.stringify(input),result=api.execute({module,input});
   a.deepEqual(result.errors,[]);a.equal(JSON.stringify(input),before);
   a.deepEqual(result,JSON.parse(JSON.stringify(result)));
   return result.data;
 };
 const base={J:2451545,engine:0,node:'Gerçek',lat:51.48,lon:0,birthTimeStatus:'Biliniyor'};
 let count=0;
 for(const {engine,options,rows,missing} of fixtures.primary){
   const result=run(71,{...base,...options,engine});
   a.deepEqual(result.rows,rows);a.deepEqual(result.missing,missing);count+=rows.length;
 }
 const comparison=run(71,{...base,candidateJ:base.J});
 a.ok(comparison.comparison.length>0&&comparison.comparison.every(v=>v.days===0));
 a.equal(r.execute({module:71,input:{...base,birthTimeStatus:'Yaklaşık'}}).errors[0].code,'TIME_UNCERTAIN');
 for(const {input,data} of fixtures.minor){
   const result=run(40,input);
   a.deepEqual(result.rows.map(v=>[v.birth,v.transit].map(p=>p?[p.longitude,p.speed,p.house]:null)),data);
 }
 const {input}=fixtures.minor[0];
 a.deepEqual(run(40,{...input,selected:[]}).rows,[]);
 a.equal(r.execute({module:40,input:{...input,selected:[8]}}).success,false);
 const fake={chart:()=>Array(31).fill([0,1]),point:t=>[10,2451565-t]};
 const station=e.studyExecute({module:40,input:{...input,selected:[0],stations:true}},fake);
 a.equal(station.data.rows[0].events[0].t,2451565);
 const cases=fixtures.minor.map(({input},i)=>({name:'Deneme '+i,p:{...input,engine:i?'Moshier':'Swiss Eph.',date:'01.01.2000',time:'12:00',zone:'+00:00',place:'Test'}}));
 const found=run(68,{cases,findPlanet:11});
 a.deepEqual(found.map(x=>x.longitude),fixtures.minor.map(x=>x.data[0][0][0]));
 a.equal(run(68,{cases,findName:'deneme 1'})[0].index,1);
 a.equal(run(68,{cases:[{...cases[0],p:{...cases[0].p,birthTimeStatus:'Bilinmiyor'}}]})[0].house,null);
 const req={J:2451545,tolerance:1};
 a.equal(r.execute({module:70,input:req}).errors[0].code,'KERNEL_REQUIRED');
 const withKernel=await createStudyRuntime({kernelBuffer:sampleKernel()});
 const k=run(70,req,withKernel);
 a.equal(k.missing,9);a.equal(k.above,1);a.equal(k.rows[0].a,0);
 a.equal(run(70,{...req,tolerance:1e6},withKernel).above,0);
 console.log('R167 PASS',count,'directions');
})().catch(e=>{console.error(e);process.exitCode=1})
