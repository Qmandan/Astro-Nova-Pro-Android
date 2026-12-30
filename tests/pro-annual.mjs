import {openScan,bodies,dials} from '../src/api/pro-scan.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const flags=process.argv.slice(2)
const independent=flags.includes('--independent')
const range=flags.filter(x=>x!=='--independent')
const start=Number(range[0]??0),end=Number(range[1]??110)
assert.ok(Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&end<=110&&start<end)
const reference=readFileSync(new URL('./pro-annual-reference.tsv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split('\t'))
assert.equal(reference.length,110)
assert.equal(new Set(bodies.map(b=>b.id)).size,110)
const api=await openScan()
let total=0
try{
 for(let i=start;i<end;i++){
  const events=api.scan(bodies[i].id,2451545,2451545,2451910)
  if(independent)for(const d of dials){
   const single=api.scan(bodies[i].id,2451545,2451545,2451910,{selectedDials:[d]})
   const signature=e=>[e.targetId,e.t,e.direction]
   assert.deepEqual(single.map(signature),events.filter(e=>e.dials.includes(d)).map(signature))
  }
  const counts=[i,bodies[i].id,events.length,...dials.map(d=>events.filter(e=>e.dials.includes(d)).length)]
  assert.deepEqual(counts.map(String),reference[i], 'Yıllık referans farkı: '+bodies[i].id)
  total+=events.length
  console.log(counts.join('\t'), '·', (i-start+1)+'/'+(end-start), 'PASS')
 }
 if(start===0&&end===110)assert.equal(total,2615)
 console.log('Yıllık referans karşılaştırması:',end-start,'gösterge,',total,'temas')
}finally{api.close()}

