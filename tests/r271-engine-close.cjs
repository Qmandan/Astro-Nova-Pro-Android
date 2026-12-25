const assert=require('node:assert/strict');
(async()=>{const {createEngineLifecycle}=await import('../src/api/civil-engine.mjs');
for(let i=0;i<30;i++){
 let closed=0; const provider={init:async()=>new Proxy({swe_calc_ut:(j,id,f)=>[1,0,0,2,0,0,f],swe_close:()=>closed++,swe_deltat_ex:()=>69/86400},{get:(o,k)=>k==='then'?undefined:o[k]??(()=>{})})};
 const a=createEngineLifecycle(provider,null),b=createEngineLifecycle(provider,null);
 const p=a.start();assert.throws(()=>a.close(),/başlatılıyor/);await p;await b.start();a.close();a.close();assert.equal(closed,1);assert.equal(a.status().backend,null);assert.equal(a.status().state,'closed');await assert.rejects(a.start(),/kapatıldı/);assert.equal(b.status().state,'ready');b.close();assert.equal(closed,2);
 const bad=createEngineLifecycle({init:async()=>({swe_calc_ut:()=>[],swe_close:()=>closed++})},null);await assert.rejects(bad.start());assert.equal(closed,3);assert.equal(bad.status().state,'failed');
}console.log('R271 PASS 30');})().catch(e=>{console.error(e);process.exitCode=1});
