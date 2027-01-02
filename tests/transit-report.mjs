import assert from 'node:assert/strict';
import {transitReport,chartColumns} from '../src/web/transit-report.mjs';
import {transitChartTypes,transitAspects} from '../src/api/multi-transit.mjs';
import {saveReport} from '../src/web/pro-report.mjs';
import {execFileSync} from 'node:child_process';
import {makeTextPDF} from '../src/web/pro-report.mjs';
const extract=bytes=>execFileSync('pdftotext',['-layout','-','-'],{input:Buffer.from(bytes),maxBuffer:16*1024*1024}).toString();
function textRuns(bytes){
 const pdf=Buffer.from(bytes).toString(),objects=new Map([...pdf.matchAll(/^(\d+) 0 obj\n([\s\S]*?)\nendobj$/gm)].map(m=>[m[1],m[2]]));
 const fonts=[...pdf.matchAll(/\/F([12]) (\d+) 0 R/g)].slice(0,2);
 const maps=Object.fromEntries(fonts.map(m=>{const id=objects.get(m[2]).match(/\/ToUnicode (\d+) 0 R/)[1],map=new Map();for(const block of objects.get(id).matchAll(/beginbfchar\n([\s\S]*?)\nendbfchar/g))for(const pair of block[1].matchAll(/<([A-F0-9]+)> <([A-F0-9]+)>/g))map.set(pair[1],String.fromCharCode(...pair[2].match(/.{4}/g).map(x=>parseInt(x,16))));return [m[1],map]}));
 return [...pdf.matchAll(/BT \/F([12]) [^\n]*?<([A-F0-9]+)> Tj/g)].map(m=>m[2].match(/.{4}/g).map(x=>maps[m[1]].get(x)).join(''));
}
const unicode=makeTextPDF(['2027-01-01','UTC'],[{title:'İĞŞÇÖÜ ığşçöü'},'İĞŞÇÖÜ ığşçöü → – −']);
const extracted=process.env.PDF_POPPLER==='1'?extract(unicode):textRuns(unicode).join(' ');
assert.ok(extracted.includes('İĞŞÇÖÜ ığşçöü'));
assert.ok(extracted.replace(/\s+/g,' ').includes('-> – -'),JSON.stringify(extracted));
assert.equal((Buffer.from(unicode).toString().match(/\/FontFile2 /g)||[]).length,2);

const plan={charts:[{id:'1',name:'İzmir',natal:2451545}],chartTypes:transitChartTypes.map(x=>x.id),from:2460000,to:2460001,
 moverIds:['planet:1'],targetIds:['axis:mc'],aspectIds:transitAspects.map(x=>x.id),orbs:Object.fromEntries(transitAspects.map(a=>[a.id,1]))};
assert.equal(chartColumns(plan).length,5);
const bytes=transitReport(plan,[],new Date('2026-12-30T00:00:00Z'));
const pdf=Buffer.from(bytes).toString();
assert.ok(pdf.startsWith('%PDF-1.4'));
for(const label of ['2026-12-30','Natal','Solar Return','Lunar Return','Solar Arc','Yöneltme','Profection','2023-02-24'])
 assert.ok(textRuns(bytes).join(" ").includes(label),label);
assert.equal(typeof saveReport,'function');
const both=transitReport(plan,[],new Date('2026-12-30T00:00:00Z'),{
 config:{...plan,methods:['Transit','Solar Arc']},events:[],done:1,total:1
});
for(const method of ['Transit','Solar Arc']){
 const title='Kadran taraması / '+method;
 const encoded=Buffer.from(title.replace('ı','ý'),'latin1').toString('hex').toUpperCase();
 assert.ok(textRuns(both).join(' ').includes(title));
}
const extra={config:plan,lines:['PERSONAL_TEST']}
const hasExtra=cfg=>textRuns(transitReport(plan,[],new Date(),null,{...extra,config:cfg})).join(' ').includes('PERSONAL_TEST')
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
  assert.ok(textRuns(before).join(' ').includes(value),value);
}

{
 const row={chartId:'1',chartType:'natal',chartName:'İzmir · Natal',moverName:'Ay',targetName:'MC',
  aspectName:'Kare',angle:90,orb:1,orbEntry:2460000,orbExit:2460000.25,exactTime:null,
  sampleTime:2460000.125,phase:'Uzaklaşan',motion:'Retrograd'};
 const doc=textRuns(transitReport(plan,[row])).join(' ');
 assert.ok(doc.includes('15:00:00'));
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
 const text=textRuns(transitReport(scope,rows));
 const headers=text.reduce((out,s,i)=>s==='Gün (UTC)'?[...out,i]:out,[]);
 assert.equal(headers.length,2);
 const first=text.slice(headers[0],headers[1]);
 assert.deepEqual(first.slice(0,7),['Gün (UTC)','Transit','Natal','Solar Return','Lunar Return','Solar Arc','30° / yıl']);
 assert.equal(first.filter(x=>x==='2023-02-24').length,1);
 assert.ok(first.join(' ').includes('15:00:00 (2/2)'));
 assert.ok(first.includes('Venüs · 90°'));
 assert.ok(!first.includes('Satürn · 90°'));
 assert.ok(text.slice(headers[1]).includes('Satürn · 90°'));
}

{
 const {layout}=await import('../src/web/report-layout.mjs');
 const {pdfFonts}=await import('../src/web/pdf-font.mjs');
 const fonts=pdfFonts(),measure=(s,size,bold)=>fonts[bold?1:0].measure(s,size);
 const long='İstanbul '.repeat(30)+'SON';
 const pages=layout(['2027-01-01',long],[{title:'Test',names:['Çok uzun başlık','Hedef'],widths:[60,469]},{cells:['WWWWWWWWWWWWWWWW',long],highlight:0}],s=>s,measure);
 for(const p of pages)for(const m of p.matchAll(/BT \/F([12]) ([\d.]+) Tf [\d. ]+ rg (\d+) (\d+) Td <([^>]+)> Tj/g)){
  const [,f,size,x,y,s]=m;assert.ok(Number(x)+measure(s,Number(size),f==='2')<=563.01,s);
 }
 assert.ok(pages.join(' ').includes('SON'));
}

{
 const {transitReportData}=await import('../src/web/transit-report.mjs');
 const scope={...plan,chartTypes:['natal'],from:2460000,to:2460002};
 const base={chartId:'1',chartType:'natal',chartName:'İzmir · Natal',moverName:'Ay',targetName:'MC',aspectName:'Kare',angle:90,orb:1,orbEntry:2460000,orbExit:2460001,phase:'Yaklaşan',motion:'Retrograd'};
 const rows=[{...base,exactTime:2460000.25,exactIndex:1,exactCount:2},{...base,exactTime:2460000.75,exactIndex:2,exactCount:2},{...base,exactTime:null,sampleTime:2460000.5,motion:'Direkt'}];
 const [,lines]=transitReportData(scope,rows,new Date('2027-01-01'),null,null,[]);
 assert.deepEqual(lines.find(x=>x.metrics).metrics,[['Transit kaydı',3],['Kesinleşme',2],['Harita',1],['Ortak aralık',0]]);
 const distribution=lines.findIndex(x=>x.title==='Haritalara göre dağılım');
 assert.deepEqual(lines[distribution+1].cells,['İzmir · Natal',3,2,2,'% 100,0']);
 const detail=lines.findIndex(x=>x.title==='İzmir · Natal'&&x.names?.includes('Kesin saat'));
 assert.ok(detail>=0);
 const contacts=lines.slice(detail+1,detail+4).map(x=>x.cells);
 assert.equal(contacts.length,3);
 assert.deepEqual(contacts.map(c=>c[4]),['Yok','2023-02-24 18:00:00\n1/2','2023-02-25 06:00:00\n2/2']);
 assert.throws(()=>transitReportData(scope,[{...base,chartId:'wrong'}],new Date(),null,null,[]),/haritalara/);
 assert.throws(()=>transitReportData(scope,[{...base,exactTime:scope.to}],new Date(),null,null,[]),/temas zamanı/);
 assert.throws(()=>transitReportData(scope,[{...base,orbExit:NaN}],new Date(),null,null,[]),/temas zamanı/);
}

{
 const {transitReportData}=await import('../src/web/transit-report.mjs');
 const {simultaneousWindows}=await import('../src/api/multi-transit.mjs');
 const scope={...plan,chartTypes:['natal','solar-return'],moverOrbs:{'planet:1':{[plan.aspectIds[0]]:0.25}}};
 const base={chartId:'1',chartType:'natal',chartName:'Natal',moverId:'planet:1',moverName:'Ay',targetId:'axis:mc',targetName:'MC',aspectId:plan.aspectIds[0],aspectName:'Kavuşum',angle:0,orb:0.25,orbEntry:scope.from,orbExit:scope.from+0.75,exactTime:null,phase:'Yaklaşan',motion:'Direkt'};
 const rows=[base,{...base,chartType:'solar-return',chartName:'Solar Return',orbEntry:scope.from+0.25,orbExit:scope.to}];
 const windows=simultaneousWindows(rows);
 assert.equal(windows.length,1);
 assert.equal(windows[0].from,scope.from+0.25);
 assert.equal(windows[0].to,scope.from+0.75);
 const event={chartName:'İzmir',method:'Transit',t:scope.from+0.5,bodyName:'Mars',target:'Venüs',direction:'Direkt',dials:[90,45]};
 const job={config:{...scope,methods:['Transit'],dials:[90,45]},events:[event],done:1,total:1};
 const [,lines]=transitReportData(scope,rows,new Date(),job,null,windows);
 assert.equal(lines.find(x=>x.metrics).metrics[3][1],1);
 const i=lines.findIndex(x=>x.title==='Eş zamanlı orb aralıkları');
 assert.deepEqual(lines[i+1].cells,['2023-02-24 18:00:00','2023-02-25 06:00:00','Ay','Natal / MC Kavuşum\nSolar Return / MC Kavuşum']);
 assert.ok(lines.some(x=>typeof x==='string'&&x.includes('özel orb 0.25°')));
 assert.ok(lines.some(x=>x.title==='Kadran taraması / Transit / 1 temas'));
 assert.ok(lines.some(x=>typeof x==='string'&&x.includes('Mars > Venüs')&&x.includes('90° / 45°')));
 const [,partial]=transitReportData(scope,rows,new Date(),{...job,done:0},null,windows);
 assert.ok(!partial.some(x=>x.title?.startsWith('Kadran taraması')));
}

{
 const {previewReport}=await import('../src/web/pro-report.mjs');
 const old=globalThis.document,revoked=[];const revoke=URL.revokeObjectURL;
 const element=()=>({style:{},children:[],append(...x){this.children.push(...x)},addEventListener(k,fn){this[k+'Handler']=fn},showModal(){this.open=true},close(){this.closeHandler()},remove(){this.removed=true}});
 globalThis.document={createElement:element};URL.revokeObjectURL=u=>{revoked.push(u);revoke(u)};
 try{const parent=element(),d=previewReport(new Uint8Array([1,2,3]),'test.pdf',parent);assert.ok(d.open);assert.equal(d.children[1].title,'PDF önizleme');assert.equal(d.children[1].src,undefined);d.children[4].onclick();assert.ok(d.removed);assert.deepEqual(revoked,[]);}finally{globalThis.document=old;URL.revokeObjectURL=revoke}
}

{
 const {transitReportData}=await import('../src/web/transit-report.mjs');
 const {contactWindows,exactContactPairs}=await import('../src/api/contact-analysis.mjs');
 const scope={...plan,chartTypes:['natal','solar-return']};
 const a={chartId:'1',chartType:'natal',chartName:'İzmir',moverId:'planet:1',moverName:'Ay',targetId:'axis:mc',targetName:'MC',aspectId:'square',aspectName:'Kare',angle:90,orb:1,orbEntry:scope.from,orbExit:scope.to,exactTime:scope.from+.5,exactIndex:1,exactCount:1,phase:'Yaklaşan',motion:'Direkt'};
 const rows=[a,{...a,chartType:'solar-return',moverId:'planet:0',moverName:'Güneş'}];
 const now=new Date('2027-01-02'),before=JSON.stringify(rows);
 for(const mode of ['different-movers','exact']){
  const options={mode,minCharts:1,toleranceSeconds:0};
  const groups=mode==='exact'?exactContactPairs(rows,options):contactWindows(rows,options);
  assert.equal(groups.length,1);
  const [,lines]=transitReportData(scope,rows,now,null,null,[],options);
  const i=lines.findIndex(x=>x.title==='Eş zamanlı temas analizi');
  assert.ok(i>=0);
  assert.equal(lines[i+2],mode==='exact'?'1 kesin temas çifti · UTC':'1 ortak orb aralığı · UTC');
  assert.equal(lines[i+3].title,'Temas ayrıntıları');
  assert.ok(lines[i+4].cells[2].includes('Ay'));
  assert.ok(lines[i+5].cells[2].includes('Güneş'));
  const bytes=transitReport(scope,rows,now,null,null,options);
  assert.ok(textRuns(bytes).join(' ').includes('Eş zamanlı temas analizi'));
 }
 assert.equal(JSON.stringify(rows),before);
 console.log('Contact analysis PDF PASS');
}


{
 const {transitReportData}=await import('../src/web/transit-report.mjs');
 const {techniqueContactPairs,techniqueEvidenceText}=await import('../src/api/contact-analysis.mjs');
 const scope={...plan,chartTypes:['natal','solar-return']},t=scope.from+.5;
 const a={chartId:'1',chartType:'natal',chartName:'İzmir',moverId:'planet:1',moverName:'Ay',targetId:'planet:0',targetName:'Güneş',aspectId:'conjunction',aspectName:'Kavuşum',angle:0,orb:1,orbEntry:scope.from,orbExit:scope.to,exactTime:t,exactIndex:1,exactCount:1,phase:'Yaklaşan',motion:'Direkt'};
 const rows=[a,{...a,chartType:'solar-return'}],dials=[360,180,90,45,22.5,11.25],methods=['Transit','Solar Arc','Sekonder progresyon'];
 const event={chartId:'1',chartName:'İzmir',method:'Transit',t,bodyId:'planet:1',bodyName:'Ay',targetId:'planet:0',target:'Güneş',direction:'Direkt',dials};
 const job={config:{...scope,methods,dials},done:3,total:3,events:methods.map(method=>({...event,method}))};
 const now=new Date('2027-01-02');
 for(const mode of ['dial-exact','common-theme']){
  const options={mode,toleranceSeconds:0},result=techniqueContactPairs(scope,rows,job,options);
  assert.equal(result.pairs.length,mode==='dial-exact'?3:6);
  const [,lines]=transitReportData(scope,rows,now,job,null,[],options);
  const i=lines.findIndex(x=>x.title==='Eş zamanlı temas analizi');
  assert.equal(lines[i+2],result.pairs.length+' kesin temas çifti · UTC');
  assert.equal(lines[i+3],'Kadran taraması dahil edildi.');
  const reportRows=lines.slice(i+6,i+6+result.pairs.length*2);
  const {utcStamp}=await import('../src/web/pro-report.mjs');
  assert.deepEqual(reportRows.map(r=>r.cells),result.pairs.flatMap(g=>g.contacts.map(e=>[utcStamp(g.from),utcStamp(g.to),techniqueEvidenceText(e,utcStamp)+' / Fark: 0.000 sn'])));
  const bytes=transitReport(scope,rows,now,job,null,options);
  const content=textRuns(bytes).join(' ');
  assert.ok(content.includes('Eş zamanlı temas analizi'));
  assert.ok(content.includes('Sekonder progresyon'));
  assert.ok(content.includes('11.25°'));
 }
 const [,partial]=transitReportData(scope,rows,now,{...job,done:1},null,[],{mode:'dial-exact',toleranceSeconds:0});
 assert.ok(partial.some(x=>typeof x==='string'&&x.includes('kadran verileri dahil edilmedi')));
 console.log('Six-dial and common-technique PDF parity PASS');
}

{
 const {transitContactReport,transitContactReportData,transitReportData,contactRowLabel}=await import('../src/web/transit-report.mjs');
 const scope={...plan,chartTypes:['natal','solar-return']},t=scope.from+.5,now=new Date('2027-01-02');
 const a={chartId:'1',chartType:'natal',chartName:'İzmir · Natal',moverId:'planet:1',moverName:'Ay',targetId:'planet:0',targetName:'Güneş',aspectId:'conjunction',aspectName:'Kavuşum',angle:0,orb:1,orbEntry:scope.from,orbExit:scope.to,exactTime:t,exactIndex:1,exactCount:1,phase:'Yaklaşan',motion:'Direkt'};
 const rows=[a,{...a,chartType:'solar-return',chartName:'İzmir · Solar Return · 2027-01-01'}, {...a,moverId:'planet:2',moverName:'Merkür',exactTime:t+30/86400}];
 const dials=[360,180,90,45,22.5,11.25],methods=['Transit','Solar Arc'];
 const job={config:{...scope,methods,dials},done:2,total:2,events:methods.map(method=>({chartId:'1',chartName:'İzmir',method,t,bodyId:'planet:1',bodyName:'Ay',targetId:'planet:0',target:'Güneş',direction:'Direkt',dials}))};
 const personal={config:scope,lines:['PERSONAL_TEST']};
 const before=JSON.stringify({rows,job});
 assert.equal(contactRowLabel(a),'İzmir · Natal · Ay · Kavuşum · Güneş');
 assert.equal(contactRowLabel(rows[1]),'İzmir · Solar Return · 2027-01-01 · Ay · Kavuşum · Güneş');
 for(const mode of ['same-mover','different-movers','same-target','same-target-across-charts','exact','dial-exact','common-theme']){
  const options={mode,minCharts:1,toleranceSeconds:60};
  const [,selected]=transitContactReportData(scope,rows,now,job,options);
  const [,full]=transitReportData(scope,rows,now,job,personal,[],options);
  const start=full.findIndex(x=>x.title==='Eş zamanlı temas analizi');
  const end=full.findIndex(x=>x.title?.startsWith('Kadran taraması /'));
  assert.deepEqual(selected,[{...full[start],newPage:false},...full.slice(start+1,end)]);
  const content=textRuns(transitContactReport(scope,rows,now,job,options)).join(' ');
  assert.ok(content.includes('Eş zamanlı temas analizi'));
  assert.ok(content.includes(selected[2]));
  for(const forbidden of ['Dönem özeti','Günlük kesinleşmeler','Haritalara göre dağılım','Tarama ayarları','Kronolojik karşılaştırma','Eş zamanlı orb aralıkları','Kadran taraması /','Kişisel analiz','PERSONAL_TEST','Görsel zaman çizelgesi'])assert.ok(!content.includes(forbidden),mode+' · '+forbidden);
  if(['same-mover','same-target-across-charts'].includes(mode))assert.ok(content.includes('Minimum harita sayısı: 2'));
 }
 const [,empty]=transitContactReportData(scope,[],now,null,{mode:'dial-exact',toleranceSeconds:0});
 assert.ok(empty.some(x=>typeof x==='string'&&x.includes('bulunamadı')));
 assert.equal(JSON.stringify({rows,job}),before);
 const fullContent=textRuns(transitReport(scope,rows,now,job,personal,{mode:'common-theme',toleranceSeconds:60})).join(' ');
 for(const expected of ['Kadran taraması /','PERSONAL_TEST','Görsel zaman çizelgesi'])assert.ok(fullContent.includes(expected),expected);
 console.log('Selected-only contact PDF: seven modes, no unrelated sections, full-report compatibility PASS');
}
