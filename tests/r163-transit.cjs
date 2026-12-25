const a=require('node:assert/strict');
(async()=>{
 for(const k of ['document','window','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)}});
 const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
 const {createStudyRuntime}=await import('../src/api/study-runtime.mjs');
 const {swissProvider}=await import('../src/api/swiss-provider.mjs');
 const {initializeCivilEngine}=await import('../src/api/civil-engine.mjs');
 const sw=await initializeCivilEngine(swissProvider),runtime=await createStudyRuntime();
 a.ok(new Set(e.studyCalculationIds()).size>=59);
 a.ok(new Set(runtime.ids()).size>=32);
 const start=2451545,base={start,days:1,engine:0,node:'Gerçek',z:'Tropikal',mover:1};
 const natal=Array.from({length:31},(_,i)=>i>=17?(i-17)*30%360:i*15);
 const known={...base,birthTimeStatus:'Biliniyor',natal};
 let checked=0,max=0;
 for(const module of [19,20]){
   const request={module,input:module===19?base:known},before=JSON.stringify(request);
   const r=runtime.execute(request);
   a.equal(JSON.stringify(request),before);
   a.deepEqual(r.errors,[]);a.deepEqual(r.warnings,[]);
   a.deepEqual(r,JSON.parse(JSON.stringify(r)));
   const events=r.data.events;
   a.ok(events.some(h=>h.type==='contact'));
   let last=start;
   for(const h of events){
     a.ok(h.t>=last&&h.t<start+1);last=h.t;
     if(h.type!=='contact')continue;
     const x=sw.swe_calc_ut(h.t,h.body,258)[0];
     const y=module===19?sw.swe_calc_ut(h.t,h.target,258)[0]:natal[h.target];
     const residual=Math.abs((x-y-h.angle+540)%360-180);
     a.ok(residual<1e-6);a.equal(h.longitude,x);
     checked++;max=Math.max(max,residual);
   }
 }
 const mock={point(t,i){return [(29+i*30+2*(t-start))%360,2]}};
 const call=(input)=>e.studyExecute({module:20,input},mock);
 const houses=call({...known,targetHouses:true});
 a.deepEqual(houses.errors,[]);a.deepEqual(houses.warnings,[]);
 a.equal(houses.data.events.filter(h=>h.type==='house').length,10);
 a.equal(houses.data.events.filter(h=>h.type==='sign').length,10);
 a.ok(houses.data.events.every(h=>h.t===start+0.5));
 const missing=call({...known,targetHouses:true,birthTimeStatus:'Bilinmiyor'});
 a.equal(missing.warnings.filter(w=>w.code==='HOUSE_MISSING').length,1);
 a.equal(missing.warnings.filter(w=>w.code==='TARGET_MISSING').length,12);
 a.ok(missing.data.events.every(h=>h.type==='sign'));
 const blocked=call({...known,mover:10,engine:1});
 a.ok(blocked.warnings.some(w=>w.code==='NODE_BLOCKED'));
 a.ok(!blocked.data.events.some(h=>h.type==='contact'));
 for(const patch of [{days:0},{mover:12},{natal:[]},{stepHours:0},{aspectSet:3}]){
   a.equal(call({...known,...patch}).errors[0].code,'INVALID_FIELD');
 }
 a.equal(e.studyExecute({module:19,input:base}).errors[0].code,'EPHEMERIS_REQUIRED');
 console.log('R163 PASS',checked,'contacts, max residual (degrees)',max);
})().catch(err=>{console.error(err);process.exitCode=1});
