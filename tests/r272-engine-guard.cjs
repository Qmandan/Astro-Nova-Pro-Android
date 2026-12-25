const assert=require('node:assert/strict');
(async()=>{const {createEngineLifecycle}=await import('../src/api/civil-engine.mjs');
for(let i=0;i<30;i++){
 let closed=0,calls=0;const provider={init:async()=>new Proxy({swe_calc_ut:(j,id,f)=>[1,0,0,2,0,0,f],swe_close:()=>closed++,swe_version:()=>++calls,swe_deltat_ex:()=>69/86400},{get:(o,k)=>k==='then'?undefined:o[k]??(()=>{})})};
 const a=createEngineLifecycle(provider,null),b=createEngineLifecycle(provider,null);const x=await a.start(),y=await b.start();const saved=x.swe_version;assert.equal(saved(),1);assert.equal(await a.start(),x);x.close();assert.equal(closed,1);assert.throws(saved,/kapatıldı/);assert.throws(()=>x.swe_calc_ut(2451545,0,258),/kapatıldı/);assert.equal(y.swe_version(),2);a.close();assert.equal(closed,1);b.close();assert.equal(closed,2);assert.throws(()=>y.swe_version(),/kapatıldı/);
}console.log('R272 PASS 30');})().catch(e=>{console.error(e);process.exitCode=1});
