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
