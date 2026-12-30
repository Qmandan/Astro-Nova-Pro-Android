import {Worker} from 'node:worker_threads'
import assert from 'node:assert/strict'
import {bodies} from '../src/api/pro-scan.mjs'
const url=new URL('../www/pro-worker.mjs',import.meta.url).href
// Use the built worker module, bridging its standard messaging contract to Node.
const harness=`import {parentPort} from 'node:worker_threads';globalThis.onmessage=null;globalThis.postMessage=msg=>parentPort.postMessage(msg);await import(${JSON.stringify(url)});parentPort.on('message',data=>globalThis.onmessage({data}));`
function run(start,pauseAt){
 return new Promise((resolve,reject)=>{
  const w=new Worker(new URL('data:text/javascript,'+encodeURIComponent(harness)),{type:'module'})
  let done=start,active=-1,finished=false;const events=[]
  const timer=setTimeout(()=>finish(Error('Worker test timeout')),120000)
  function finish(error){if(finished)return;finished=true;clearTimeout(timer);w.terminate().then(()=>error?reject(error):resolve({done,events}),reject)}
  w.on('error',finish)
  w.on('exit',code=>{if(!finished)finish(Error('Worker exited '+code))})
  w.on('message',msg=>{
   if(finished)return
   try{
    if(msg.error)throw Error(msg.error)
    if(msg.complete){assert.equal(done,bodies.length);return finish()}
    if(Number.isInteger(msg.index)){assert.equal(msg.index,done);active=msg.index;assert.equal(msg.name,bodies[active].name);return}
    assert.equal(active,done);assert.equal(msg.done,done+1);assert.equal(msg.name,bodies[done].name)
    events.push(...msg.events.map(e=>({...e,moverName:msg.name})));done=msg.done
    if(done===pauseAt)finish()
   }catch(e){finish(e)}
  })
  w.postMessage({natal:2451545,from:2451545,to:2451546,start,targetCount:11})
 })
}
const first=await run(0,3),resumed=await run(first.done),full=await run(0)
assert.equal(first.done,3)
assert.equal(resumed.done,107);assert.equal(full.done,107)
assert.deepEqual([...first.events,...resumed.events],full.events)
console.log('Worker 107 gösterge sırası, ilerleme ve 3/107 noktasından devam PASS; temas:',full.events.length)
