import {Worker} from 'node:worker_threads'
import assert from 'node:assert/strict'
import {bodies} from '../src/api/pro-scan-profile.mjs'
import {buildScanTasks} from '../src/api/pro-scan-profile.mjs'
const url=new URL('../www/pro-worker.mjs',import.meta.url).href
const plan={charts:[{id:'test-chart',name:'Test haritası',natal:2451545}],methods:['Transit'],bodyIds:bodies.slice(0,3).map(b=>b.id),targetIds:['planet:0'],dials:[360,90],from:2451545,to:2451546,targetCount:2}
const total=buildScanTasks(plan).length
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
    if(msg.complete){assert.equal(done,total);return finish()}
    if(Number.isInteger(msg.index)){assert.equal(msg.index,done);active=msg.index;assert.equal(msg.chartName,'Test haritası');assert.equal(msg.method,'Transit');return}
    assert.equal(active,done);assert.equal(msg.done,done+1);assert.equal(msg.total,total)
    assert.equal(msg.name,bodies[done].name)
    assert.ok(msg.events.every(e=>e.targetId==='planet:0'))
    events.push(...msg.events.map(e=>({...e,moverName:msg.name})));done=msg.done
    if(done===pauseAt)finish()
   }catch(e){finish(e)}
  })
  w.postMessage({plan,start})
 })
}
const first=await run(0,2),resumed=await run(first.done),full=await run(0)
assert.equal(first.done,2)
assert.equal(resumed.done,total);assert.equal(full.done,total)
assert.deepEqual([...first.events,...resumed.events],full.events)
console.log('Worker seçim planı, sıralı ilerleme ve duraklat/devam PASS; adım:',total,'temas:',full.events.length)
