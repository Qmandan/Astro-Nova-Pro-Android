import assert from 'node:assert/strict';
import {transitReport,chartColumns} from '../src/web/transit-report.mjs';
import {transitChartTypes,transitAspects} from '../src/api/multi-transit.mjs';
import {saveReport} from '../src/web/pro-report.mjs';
const plan={charts:[{id:'1',name:'İzmir',natal:2451545}],chartTypes:transitChartTypes.map(x=>x.id),from:2460000,to:2460001,
 moverIds:['planet:1'],targetIds:['axis:mc'],aspectIds:transitAspects.map(x=>x.id),orbs:Object.fromEntries(transitAspects.map(a=>[a.id,1]))};
assert.equal(chartColumns(plan).length,5);
const bytes=transitReport(plan,[],new Date('2026-12-30T00:00:00Z'));
const pdf=Buffer.from(bytes).toString();
assert.ok(pdf.startsWith('%PDF-1.4'));
for(const label of ['2026-12-30','Natal','Solar Return','Lunar Return','Solar Arc','2023-02-24'])
 assert.ok(pdf.includes(Buffer.from(label).toString('hex').toUpperCase()),label);
assert.equal(typeof saveReport,'function');
const both=transitReport(plan,[],new Date('2026-12-30T00:00:00Z'),{
 config:{...plan,methods:['Transit','Solar Arc']},events:[],done:1,total:1
});
for(const method of ['Transit','Solar Arc']){
 const title='Kadran taraması / '+method;
 const encoded=Buffer.from(title.replace('ı','ý'),'latin1').toString('hex').toUpperCase();
 assert.ok(Buffer.from(both).toString().includes(encoded));
}
const extra={config:plan,lines:['PERSONAL_TEST']}
const hasExtra=cfg=>Buffer.from(transitReport(plan,[],new Date(),null,{...extra,config:cfg})).toString().includes(Buffer.from('PERSONAL_TEST').toString('hex').toUpperCase())
assert.ok(hasExtra(plan))
assert.ok(!hasExtra({...plan,to:plan.to+1}))
assert.ok(!hasExtra({...plan,charts:[{...plan.charts[0],p:{lat:40,lon:27}}]}))
assert.ok(!hasExtra({...plan,charts:[{...plan.charts[0],id:'other'}]}))

assert.equal(transitChartTypes.find(x=>x.id==='profection').name,'30° Yıllık Yöneltme');
