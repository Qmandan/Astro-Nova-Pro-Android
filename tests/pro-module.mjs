import assert from 'node:assert/strict'
import lessons from '../src/web/pro-lessons.mjs'
import {openScan,bodies,dials,targetScopes} from '../src/api/pro-scan.mjs'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const groups=JSON.parse(runInNewContext(readFileSync('src/web/catalog.js','utf8')+'\nJSON.stringify(groups)'))
assert.equal(groups.filter(g=>g[0]==='Toplu Tarama').length,1)
assert.equal(groups.find(g=>g[0]==='Toplu Tarama')[2][0][1],'Toplu Tarama')
assert.ok(groups.find(g=>g[0]==='Uranyen')[2].every(row=>row[1]!=='Toplu Tarama'))
const design=readFileSync('src/web/design.js','utf8')
const selectScreen=design.match(/function selectScreen\(n\)\{[^\n]+\}/)[0]
let opened=[]
runInNewContext(selectScreen+"\nselectScreen('Toplu Tarama')",{safe:fn=>fn(),openModule:n=>opened.push(n)})
assert.deepEqual(opened,['Toplu Tarama'])
assert.match(design,/if\(title==='Toplu Tarama'\)return import\('\.\/pro-view\.mjs'\)/)
assert.ok(!design.includes('140 ders · Toplu tarama'))
for(const folder of ['www','native-www']){
 assert.match(readFileSync(folder+'/index.html','utf8'),/data-screen="Toplu Tarama"/)
 assert.match(readFileSync(folder+'/pro-view.mjs','utf8'),/<h2 id="proTitle">Toplu Tarama<\/h2>/)
}
console.log('Toplu Tarama: bağımsız ana menü, mobil kısayol ve modül bağlantısı doğrulandı')
assert.equal(lessons.length,140)
assert.ok(lessons.every(row=>row.length===7&&row.every(x=>x.trim().length)))
assert.equal(new Set(bodies.map(x=>x.id)).size,107)
assert.equal(bodies.filter(x=>x.mpc).length,88)
assert.deepEqual(dials,[360,180,90,45,22.5,11.25])
for(const file of ['pro-lessons.mjs','pro-worker.mjs','pro-view.mjs','pro-storage.mjs','pro-report.mjs','pro-book.mjs','education/Einstein-140-Ders.pdf','api/pro-scan.mjs']){
 assert.ok(readFileSync('www/sw.js','utf8').includes(file))
 assert.ok(readFileSync('www/'+file).equals(readFileSync('native-www/'+file)))
}
const api=await openScan()
try{
 assert.throws(()=>api.scan(0,2451545,2451545,2451912))
 const first=api.scan(0,2451545,2451545,2451546,true)
 assert.ok(first.some(e=>e.target==='Güneş'&&e.dials.length===6))
 assert.deepEqual(targetScopes,[2,11,19,107])
 for(const n of targetScopes){
  const hits=api.scan(1,2451545,2451545,2451546,true,n)
  assert.equal(new Set(hits.map(e=>e.targetId)).size,n)
 }
 assert.throws(()=>api.scan(107,2451545,2451545,2451546))
 assert.throws(()=>api.scan(0,2451545,2451545,2451546,false,3))
 for(let i=0;i<bodies.length;i++)api.scan(i,2451545,2451815,2451816,true)
 let extended=0;for(let i=0;i<bodies.length;i++)extended+=api.scan(i,2451545,2451545,2451546,true,107).length
 assert.equal(extended,474)
 console.log('107 hareketli × 107 natal · 642 kadran karşılaştırması · 474 temas')
 console.log('140 ders, 107 gösterge, 6 kadran, 1 günlük karşılaştırma')
}finally{api.close()}

await import('fake-indexeddb/auto')
const {readCheckpoint,writeCheckpoint,clearCheckpoint}=await import('../src/web/pro-storage.mjs')
const checkpoint={natal:2451545,from:2451545,days:1,targetCount:107,done:5,events:[{t:2451545,targetId:'planet:sun'}]}
const pendingWrite=writeCheckpoint(checkpoint)
assert.deepEqual(await readCheckpoint(),checkpoint)
await pendingWrite
await clearCheckpoint()
assert.equal(await readCheckpoint(),undefined)
console.log('Genişletilmiş natal hedefler ve IndexedDB tarama kaydı PASS')

const {makeScanPDF}=await import('../src/web/pro-report.mjs')
const pdf=makeScanPDF({natal:2451545,from:2451545,days:1,done:3,rows:[{t:2451545,name:'Güneş',target:'Ay',direction:'Direkt',dials:[360,90]}]})
assert.ok(Buffer.from(pdf).toString().startsWith('%PDF-1.4'))
assert.ok(Buffer.from(pdf).toString().endsWith('%%EOF\n'))

const {lessonPages,bookPath}=await import('../src/web/pro-book.mjs')
assert.equal(lessonPages.length,140)
assert.ok(lessonPages.every((n,i)=>Number.isInteger(n)&&n>0&&n<=1106&&(!i||n>lessonPages[i-1])))
assert.equal(lessonPages[0],25);assert.equal(lessonPages[139],1103)
assert.ok(readFileSync('www/'+bookPath).subarray(0,5).equals(Buffer.from('%PDF-')))
console.log('1106 sayfalık tam eğitim kitabı, 140 doğrulanmış sayfa bağlantısı ve çevrimdışı kaynak PASS')
