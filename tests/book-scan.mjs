import assert from 'node:assert/strict'
import {openMultiTransit} from '../src/api/pro-transit.mjs'
import {scanBook,gap,scanDials} from '../src/api/book-scan.mjs'
import {note,overview} from '../src/web/book-notes.mjs'
const api=await openMultiTransit()
try{
 const chart={name:'Einstein',natal:2407422.951388889,p:{lat:48.4,lon:10}}
 const plan={charts:[chart],from:2422268.5,to:2422269.5,minute:720,orb:30,mode:'all'}
 const selected=scanDials(api,{...plan,personalDials:[360,180,90,45,22.5,11.25]})
 assert.deepEqual(selected.map(g=>g.dial),[360,180,90,45,22.5,11.25])
 for(const g of selected){
  assert.equal(g.counts.tests,2079)
  assert.ok(g.rows.every(r=>r.position<g.dial&&r.target<g.dial&&r.diff<=30))
 }
 assert.deepEqual(scanDials(api,{...plan,personalDials:[45,180]}).map(g=>g.dial),[45,180])
 const [x]=scanBook(api,plan)
 assert.deepEqual(x.counts,{samples:1,tests:2079,hits:22,duplicates:2,personal:14,both:0,neither:0})
 assert.equal(x.rows.map(r=>r.code).join(' '),'TMXK PSKF DROZ TRML TRLE PRMU TMOW TSOZ DMMP PRXF PMJP PMKO TRJC TRSH DMSL PMAB DMBW TRBF PSSM TRZW')
 assert.equal(x.rows.filter(r=>note(r.code).includes('İnceleme notu')).length,14)
 const {dates}=overview(x.rows)
 assert.equal(dates.get(2422269).size,8)
 const sample=x.rows[0]
 const groups=overview([0,1,3].map(i=>({...sample,t:sample.t+i,diff:4-i})))
 assert.equal(groups.runs.length,2)
 assert.equal(groups.runs[0].best.diff,3)
 const [y]=scanBook(api,{...plan,mode:'ab',from:plan.from-309,to:plan.from+56})
 assert.equal(y.counts.samples,365)
 assert.equal(y.counts.neither,360)
 assert.equal(y.counts.both,0)
 assert.deepEqual(y.rows.map(r=>[r.code,new Date((r.t-2440587.5)*86400000).toISOString().slice(5,10)]),[['TRCO','01-05'],['TRCO','06-12'],['TMRF','07-09'],['TMRF','07-29'],['TMRF','09-29']])
 assert.throws(()=>scanBook(api,{...plan,to:2422269}))
 assert.throws(()=>scanBook(api,{...plan,charts:[{...chart,birthStatus:'belirsiz'}]}))
 assert.ok(Math.abs(gap(89.9,0.1)-12)<1e-8)
 console.log('Einstein 1919 OK')
}finally{api.close()}
{
 const {midpoint,gap:distance,scanDials}=await import('../src/api/book-scan.mjs')
 assert.equal(midpoint(350,10,360),0)
 assert.equal(midpoint(180,200,180),10)
 assert.equal(distance(355,5,360),600)
 assert.equal(distance(22,0,22.5),30)
 assert.throws(()=>scanDials(null,{personalDials:[]}))
}
