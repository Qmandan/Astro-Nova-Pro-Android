const assert=require('node:assert/strict');
(async()=>{const {createEngineLifecycle}=await import('../src/api/civil-engine.mjs');let count=0;
for(let i=0;i<30;i++){
 let calls=0,fail=true;const raw=new Proxy({swe_deltat_ex:()=>69/86400,swe_calc_ut:(j,id,f)=>[1,0,0,2,0,0,f],swe_version:()=>String(i)},{get:(o,k)=>k==="then"?undefined:o[k]??(()=>{})});
 const provider={init:async()=>{calls++;if(fail)throw Error('failure');return raw;}};
 const a=createEngineLifecycle(provider,null),b=createEngineLifecycle(provider,null);
 assert.equal(a.status().state,'idle');const p=a.start();assert.equal(a.status().state,'starting');assert.equal(p,a.start());await assert.rejects(p,/failure/);assert.equal(a.status().state,'failed');assert.equal(a.status().backend,null);assert.equal(calls,1);
 fail=false;const q=a.start();assert.equal(q,a.start());const x=await q;assert.equal(a.status().state,'ready');assert.equal(a.status().error,null);assert.equal(await a.start(),x);assert.equal(calls,2);assert.equal(b.status().state,'idle');assert.notEqual(await b.start(),x);assert.equal(calls,3);count++;
}console.log('R270 PASS',count);})().catch(e=>{console.error(e);process.exitCode=1});
