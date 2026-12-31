import assert from 'node:assert/strict'
import {Worker} from 'node:worker_threads'
const url=new URL('../www/pro-transit-worker.mjs',import.meta.url)
const plan={charts:[{id:'A',natal:2451545,p:{lat:38.4,lon:27.1}}],chartTypes:['natal','solar-arc'],moverIds:['planet:1'],targetIds:['planet:0','planet:2','planet:3'],aspectIds:['conjunction','trine','square'],from:2460000,to:2460030}
function run(resume,stop){return new Promise((resolve,reject)=>{
 const w=new Worker(new URL('data:text/javascript,'+encodeURIComponent(`import {parentPort as p} from 'node:worker_threads';globalThis.self={postMessage:m=>p.postMessage(m),close:()=>p.close()};await import('${url}');p.on('message',data=>self.onmessage({data}));`)))
 const rows=[]
 w.on('exit',()=>reject(Error('Worker exited before completion')));w.on('error',reject);w.on('message',m=>{if(m.error)reject(Error(m.error));if(m.batch)rows.push(...m.batch);if(m.complete||m.batch&&m.pair===stop){w.terminate();resolve(rows)}})
 w.postMessage({plan,resume})
})}
const full=await run(0),first=await run(0,2),second=await run(2)
assert.deepEqual([...first,...second],full)
assert.ok(first.length>0&&second.length>0);console.log('Transit resume PASS',full.length,first.length,second.length)

// Mercury crosses its 1 January 2023 longitude in both directions.
// Place the retrograde hit exactly at a 30-day worker boundary.
const boundary=2459945.5
Object.assign(plan,{charts:[{...plan.charts[0],natal:boundary}],chartTypes:['natal'],
 moverIds:['planet:2'],targetIds:['planet:2'],aspectIds:['conjunction'],
 orbs:{conjunction:12},from:boundary-30,to:boundary+39})
const split=await run(0)
assert.deepEqual(split.map(e=>[e.motion,e.exactIndex,e.exactCount,e.repeated]),[
 ['Direkt',1,3,true],['Retrograd',2,3,true],['Direkt',3,3,true]])
assert.equal(split[1].exactTime,boundary)
assert.equal(split[0].orbEntry,split[1].orbEntry)
assert.equal(split[0].orbExit,split[1].orbExit)
assert.ok(split[2].orbEntry>split[1].orbExit)
// Move the worker boundary off the exact hit without clipping any pass.
plan.from+=1
const shifted=await run(0)
assert.equal(shifted.length,split.length)
for(const [i,row] of shifted.entries()){
 for(const field of ['orbEntry','exactTime','orbExit'])
  assert.ok(Math.abs(row[field]-split[i][field])*86400<1,field)
 assert.equal(row.motion,split[i].motion)
}
console.log('Mercury chunk boundary PASS')
