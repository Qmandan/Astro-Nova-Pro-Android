import assert from 'node:assert/strict'
import lessons from '../src/web/pro-lessons.mjs'
import {openScan,bodies,dials,targetScopes} from '../src/api/pro-scan.mjs'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {spawnSync} from 'node:child_process'
const groups=JSON.parse(runInNewContext(readFileSync('src/web/catalog.js','utf8')+'\nJSON.stringify(groups)'))
assert.equal(groups.filter(g=>g[0]==='Toplu Tarama').length,1)
assert.equal(groups.find(g=>g[0]==='Toplu Tarama')[2][0][1],'Toplu Tarama')
assert.ok(groups.find(g=>g[0]==='Uranyen')[2].every(row=>row[1]!=='Toplu Tarama'))
const design=readFileSync('src/web/design.js','utf8')
const selectScreen=design.match(/function selectScreen\(n\)\{[^\n]+\}/)[0]
let opened=[]
runInNewContext(selectScreen+"\nselectScreen('Toplu Tarama')",{safe:fn=>fn(),openModule:n=>opened.push(n)})
assert.deepEqual(opened,['Toplu Tarama'])
assert.match(design,/if\(title==='Toplu Tarama'\)return safe\(\(\)=>\{/)
assert.ok(!design.includes('140 ders · Toplu tarama'))
for(const folder of ['www','native-www']){
 assert.match(readFileSync(folder+'/index.html','utf8'),/data-screen="Toplu Tarama"/)
 assert.match(readFileSync(folder+'/pro-view.mjs','utf8'),/<h2 id="proTitle">Toplu Tarama<\/h2>/)
 assert.match(readFileSync(folder+'/pro-view.mjs','utf8'),/scanChartSearch/)
 assert.match(readFileSync(folder+'/pro-view.mjs','utf8'),/scanSummaryText/)
}
console.log('Toplu Tarama: bağımsız ana menü, harita seçimi ve hazırlık ekranı doğrulandı')
assert.equal(lessons.length,140)
assert.ok(lessons.every(row=>row.length===7&&row.every(x=>x.trim().length)))
assert.equal(bodies.length,110)
assert.equal(new Set(bodies.map(x=>x.id)).size,110)
assert.equal(bodies.filter(x=>x.kind==='planet').length,10)
assert.equal(bodies.filter(x=>x.kind==='node').length,4)
assert.equal(bodies.filter(x=>x.kind==='hypothetical').length,8)
assert.equal(bodies.filter(x=>x.mpc).length,88)
assert.deepEqual(dials,[360,180,90,45,22.5,11.25])
assert.deepEqual(targetScopes,[2,10,14,22,110])
for(const file of ['pro-lessons.mjs','pro-worker.mjs','pro-view.mjs','pro-storage.mjs','pro-report.mjs','pro-book.mjs','pro-transit-ui.mjs','pro-transit-worker.mjs','education/Einstein-140-Ders.pdf','api/pro-scan.mjs','api/pro-scan-profile.mjs','api/multi-transit.mjs','api/pro-transit.mjs','api/event-search-core.mjs']){
 assert.ok(readFileSync('www/sw.js','utf8').includes(file))
 assert.ok(readFileSync('www/'+file).equals(readFileSync('native-www/'+file)))
}
assert.match(readFileSync('www/pro-view.mjs','utf8'),/from '\.\/api\/pro-scan-profile\.mjs'/)
assert.match(readFileSync('www/pro-view.mjs','utf8'),/mountMultiTransitPanel/)
assert.match(readFileSync('www/pro-transit-ui.mjs','utf8'),/Gelişmiş Çoklu Harita ve Transit Analizi/)
assert.match(readFileSync('www/pro-transit-worker.mjs','utf8'),/scanAspectPassesBatch/)
assert.match(readFileSync('www/api/multi-transit.mjs','utf8'),/transitAspects/)
assert.match(readFileSync('www/api/pro-transit.mjs','utf8'),/buildContexts/)
for(const file of ['src/web/pro-transit-ui.mjs','src/web/pro-transit-worker.mjs','src/web/pro-view.mjs','src/api/multi-transit.mjs','src/api/pro-transit.mjs']){
 const check=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
 assert.equal(check.status,0,'Syntax check '+file+'\\n'+check.stderr);
}
import {createEngineLifecycle} from '../src/api/civil-engine.mjs'
import {swissProvider} from '../src/api/swiss-provider.mjs'
const life=createEngineLifecycle(swissProvider)
const backend=await life.start()
const mainAsteroidProbe=[17,18,19,20,15,16].map(id=>({id,name:backend.swe_get_planet_name(id),vector:backend.swe_calc_ut(2451815,id,258)}))
assert.ok(mainAsteroidProbe.every(x=>x.name&&x.vector?.length>=4&&Number.isFinite(x.vector[0])&&Number.isFinite(x.vector[3])&&(x.vector[6]&7)===2&&(x.vector[6]&256)))
console.log('Ceres, Pallas, Juno, Vesta, Chiron ve Pholus efemeris PASS')
life.close()
const api=await openScan()
try{
 const options={method:'Transit',targetCount:2,selectedDials:dials}
 assert.throws(()=>api.scan(bodies[0].id,2451545,2451545,2451912,options))
 const first=api.scan(bodies[0].id,2451545,2451545,2451546,{...options,targetIds:['planet:0','planet:1']})
 const customTarget=api.scan(bodies[0].id,2451545,2451545,2451546,{...options,targetIds:['asteroid:1']})
 assert.ok(customTarget.every(e=>e.targetId==='asteroid:1'))
 assert.ok(first.some(e=>e.target==='Güneş'&&e.dials.length===6))
 assert.ok(first.every(e=>e.bodyId===bodies[0].id&&e.method==='Transit'))
 for(const n of targetScopes){
  const hits=api.scan(bodies[1].id,2451545,2451545,2451546,{...options,targetCount:n,selectedDials:[360]})
  assert.ok(hits.every(e=>bodies.slice(0,n).some(b=>b.id===e.targetId)))
 }
 assert.throws(()=>api.scan('unknown-body',2451545,2451545,2451546,options))
 assert.throws(()=>api.scan(bodies[0].id,2451545,2451545,2451546,{...options,targetCount:3}))
 assert.throws(()=>api.scan(bodies[0].id,2451545,2451545,2451546,{...options,selectedDials:[]}))
 assert.throws(()=>api.scan(bodies[0].id,2451545,2451545,2451546,{...options,method:'unknown'}))
 for(const method of ['Transit','Solar Arc','Sekonder progresyon']){
  const hits=api.scan(bodies[0].id,2451545,2451545,2451546,{method,targetCount:2,targetIds:['planet:0'],selectedDials:[360]})
  assert.ok(hits.every(e=>e.method===method))
 }
 for(const body of bodies){
  const hits=api.scan(body.id,2451545,2451815,2451816,{method:'Transit',targetCount:2,selectedDials:[360]})
  assert.ok(hits.every(e=>e.bodyId===body.id))
 }
 console.log('110 hareketli gösterge · 4 düğüm seçeneği · 3 tarama modülü · 6 kadran doğrulandı')
}finally{api.close()}

await import('fake-indexeddb/auto')
const {readCheckpoint,writeCheckpoint,clearCheckpoint}=await import('../src/web/pro-storage.mjs')
const checkpoint={natal:2451545,from:2451545,days:1,targetCount:107,done:5,events:[{t:2451545,targetId:'planet:sun'}]}
const pendingWrite=writeCheckpoint(checkpoint)
assert.deepEqual(await readCheckpoint(),checkpoint)
await pendingWrite
await clearCheckpoint()
assert.equal(await readCheckpoint(),undefined)
console.log('IndexedDB tarama kaydı PASS')

const {makeScanPDF}=await import('../src/web/pro-report.mjs')
const pdf=makeScanPDF({charts:[{name:'Harita A'}],methods:['Transit'],from:2451545,to:2451546,targetCount:2,done:3,total:3,dials:[360,90],rows:[{t:2451545,chartName:'Harita A',method:'Transit',name:'Güneş',target:'Ay',direction:'Direkt',dials:[360,90]}]})
assert.ok(Buffer.from(pdf).toString().startsWith('%PDF-1.4'))
assert.ok(Buffer.from(pdf).toString().endsWith('%%EOF\n'))

const {lessonPages,bookPath}=await import('../src/web/pro-book.mjs')
assert.equal(lessonPages.length,140)
assert.ok(lessonPages.every((n,i)=>Number.isInteger(n)&&n>0&&n<=1106&&(!i||n>lessonPages[i-1])))
assert.equal(lessonPages[0],25);assert.equal(lessonPages[139],1103)
assert.ok(readFileSync('www/'+bookPath).subarray(0,5).equals(Buffer.from('%PDF-')))
console.log('1106 sayfalık tam eğitim kitabı, 140 ders ve çoklu harita PDF raporu PASS')
