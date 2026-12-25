const a=require('node:assert/strict');
(async()=>{
 for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)}});
 const {createStudyRuntime}=await import('../src/api/study-runtime.mjs');
 const x=await createStudyRuntime(),y=await createStudyRuntime();
 const req={module:57,input:{T:2451545,i:0,engine:0,lon:27,lat:38,kind:1}};
 a.equal(x.status(),'ready');a.equal(y.status(),'ready');
 const baseline=y.execute(req);a.equal(baseline.success,true);a.deepEqual(x.execute(req),baseline);
 const execute=x.execute,steps=x.steps,iterator=steps(req);
 x.close();x.close();a.equal(x.status(),'closed');
 a.throws(()=>execute(req),/kapatıldı/);a.throws(()=>steps(req),/kapatıldı/);a.throws(()=>iterator.next(),/kapatıldı/);
 a.deepEqual(y.execute(req),baseline);a.deepEqual(y.steps(req).next(),{done:true,value:baseline});
 y.close();a.equal(y.status(),'closed');
 await a.rejects(()=>createStudyRuntime({kernelBuffer:new ArrayBuffer(1)}));
 const z=await createStudyRuntime();a.deepEqual(z.execute(req),baseline);z.close();
 console.log('R274 study runtime close PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
