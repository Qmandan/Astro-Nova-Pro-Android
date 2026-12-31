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
for(const label of ['2026-12-30','Natal','Solar Return','Lunar Return','Solar Arc','Yöneltme','Profection','2023-02-24'])
 assert.ok(pdf.includes(Buffer.from(label,"latin1").toString('hex').toUpperCase()),label);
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

{
 const {periodContacts}=await import('../src/api/multi-transit.mjs');
 const midnight=Date.UTC(2027,0,1)/86400000+2440587.5;
 const scope={...plan,chartTypes:['natal'],from:midnight-1,to:midnight+2};
 const events=[midnight-1/86400,midnight+1].map((exactTime,i)=>({
  chartId:'1',chartType:'natal',chartName:'İzmir · Natal',moverName:'Ay',targetName:'MC',
  aspectName:'Kare',angle:90,orb:1,orbEntry:scope.from,orbExit:scope.to,
  exactTime,exactIndex:i+1,exactCount:2,motion:'Direkt',phase:'Yaklaşan'
 }));
 const now=new Date('2027-01-03T00:00:00Z');
 const report=()=>Buffer.from(transitReport(scope,events,now));
 const before=report();
 assert.equal(periodContacts(events,midnight,midnight+1)[0].exactTime,null);
 assert.deepEqual(report(),before);
 for(const value of ['2026-12-31','23:59:59','2027-01-02','00:00:00','1/2','2/2'])
  assert.ok(before.toString().includes(Buffer.from(value).toString('hex').toUpperCase()),value);
}

{
 const row={chartId:'1',chartType:'natal',chartName:'İzmir · Natal',moverName:'Ay',targetName:'MC',
  aspectName:'Kare',angle:90,orb:1,orbEntry:2460000,orbExit:2460000.25,exactTime:null,
  sampleTime:2460000.125,phase:'Uzaklaşan',motion:'Retrograd'};
 const doc=Buffer.from(transitReport(plan,[row])).toString();
 assert.ok(doc.includes(Buffer.from('15:00:00').toString('hex').toUpperCase()));
}

{
 const {layout}=await import('../src/web/report-layout.mjs');
 const markers=Array.from({length:150},(_,i)=>'contact-'+String(i).padStart(3,'0'));
 const pages=layout(['2026-12-31','UTC'],[
  {title:'Uzun karşılaştırma',names:['Transit','Hedef'],widths:[100,429]},
  {cells:['Ay',markers.join('\n')]},
  {cells:['Güneş','last-row']}
 ],s=>s);
 assert.equal(pages.length,3);
 const seen=[];
 for(const page of pages){
  assert.ok(page.includes('<Hedef>'));
  for(const match of page.matchAll(/ (\d+) Td <(contact-\d+|last-row)>/g)){
   assert.ok(Number(match[1])>=52);
   seen.push(match[2]);
  }
 }
 assert.deepEqual(seen,[...markers,'last-row']);
}

{
 const scope={...plan,charts:[{id:'a',name:'Ada'},{id:'b',name:'Bora'}]};
 const row={chartId:'a',chartType:'natal',moverId:'planet:1',moverName:'Ay',targetName:'Mars',
  aspectName:'Kare',angle:90,orb:0,phase:'Yaklaşan',motion:'Direkt'};
 const at=(r,t)=>({...r,orbEntry:t,orbExit:t,exactTime:t});
 const rows=[at({...row,exactIndex:1,exactCount:2},2460000),at({...row,exactIndex:2,exactCount:2},2460000.125),
  at({...row,chartType:'solar-return',targetName:'Venüs'},2460000.25),
  at({...row,chartId:'b',targetName:'Satürn'},2460000.375)];
 const text=Array.from(Buffer.from(transitReport(scope,rows)).toString().matchAll(/<([A-F0-9]+)> Tj/g),m=>Buffer.from(m[1],'hex').toString('latin1'));
 const headers=text.reduce((out,s,i)=>s==='Gün (UTC)'?[...out,i]:out,[]);
 assert.equal(headers.length,2);
 const first=text.slice(headers[0],headers[1]);
 assert.deepEqual(first.slice(0,7),['Gün (UTC)','Transit','Natal','Solar Return','Lunar Return','Solar Arc','30° / yýl']);
 assert.equal(first.filter(x=>x==='2023-02-24').length,1);
 assert.ok(first.join(' ').includes('15:00:00 (2/2)'));
 assert.ok(first.includes('Venüs · 90°'));
 assert.ok(!first.includes('Satürn · 90°'));
 assert.ok(text.slice(headers[1]).includes('Satürn · 90°'));
}
