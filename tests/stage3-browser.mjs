import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
function textRuns(bytes){
 const pdf=Buffer.from(bytes).toString(),objects=new Map([...pdf.matchAll(/^(\d+) 0 obj\n([\s\S]*?)\nendobj$/gm)].map(m=>[m[1],m[2]]));
 const fonts=[...pdf.matchAll(/\/F([12]) (\d+) 0 R/g)].slice(0,2);
 const maps=Object.fromEntries(fonts.map(m=>{const id=objects.get(m[2]).match(/\/ToUnicode (\d+) 0 R/)[1],map=new Map();for(const block of objects.get(id).matchAll(/beginbfchar\n([\s\S]*?)\nendbfchar/g))for(const pair of block[1].matchAll(/<([A-F0-9]+)> <([A-F0-9]+)>/g))map.set(pair[1],String.fromCharCode(...pair[2].match(/.{4}/g).map(x=>parseInt(x,16))));return [m[1],map]}));
 return [...pdf.matchAll(/BT \/F([12]) [^\n]*?<([A-F0-9]+)> Tj/g)].map(m=>m[2].match(/.{4}/g).map(x=>maps[m[1]].get(x)).join(''));
}
const root=resolve('www');
const server=createServer(async(req,res)=>{
 try{
 const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!p.startsWith(root+'/'))throw Error('invalid path');
 const data=await readFile(p);
 res.setHeader('Content-Type',extname(p)==='.mjs'||extname(p)==='.js'?'text/javascript':extname(p)==='.html'?'text/html':'application/octet-stream');
 res.end(data);
 }catch{res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 await page.evaluate(async()=>{const {show}=await import('/pro-view.mjs');await show(2451545,2461041,'',[{id:'active',name:'Test',natal:2451545,p:{}}]);});
 const visible=async id=>assert.equal(await page.locator(id).isVisible(),true,id);
 const hidden=async id=>assert.equal(await page.locator(id).isVisible(),false,id);
 await visible('#multiTransitPanel');await hidden('#personalMidpointPanel');await hidden('#dialTitle');
 await page.locator('#dialTab').click();await visible('#dialTitle');await hidden('#multiTransitPanel');await hidden('#personalMidpointPanel');
 await page.locator('#personalTab').click();await visible('#personalMidpointPanel');await hidden('#dialTitle');await hidden('#multiTransitPanel');
 await visible('#sharedCharts');await visible('#sharedDates');
 assert.equal(await page.evaluate(()=>Boolean(document.querySelector('#sharedDates').compareDocumentPosition(document.querySelector('#techniqueTabs')) & Node.DOCUMENT_POSITION_FOLLOWING)),true);
 const panel=page.locator('#personalMidpointPanel');
 await panel.locator('summary').first().click();
 await panel.locator('input[type=time]').fill('09:30');
 await page.locator('#fullTab').click();await page.locator('#personalTab').click();
 assert.equal(await panel.locator('input[type=time]').inputValue(),'09:30');
 await page.locator('#dialTab').click();
 const from=page.locator('#from'),to=page.locator('#to');
 await from.fill('2026-12-01T00:00');
 await to.fill('2026-12-02T00:00');
 await page.locator('#saveProfile').click();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('anova.scan.profile.v2')));
 assert.ok(saved,'Profile must be saved');
 await from.fill('2026-12-01T06:00');
 await page.locator('#loadProfile').click();
 assert.equal((await from.inputValue()).slice(0,16),'2026-12-01T00:00');
 assert.equal((await to.inputValue()).slice(0,16),'2026-12-02T00:00');
 assert.equal(await page.locator('#pdf').isDisabled(),true);
 console.log('Profile date restoration and empty-result PDF guard passed');
 // Simulate a completed worker response to isolate UI invalidation from ephemeris performance.
 await page.route('**/pro-worker.mjs',route=>route.fulfill({contentType:'text/javascript',body:'self.onmessage=()=>self.postMessage({complete:true,total:1})'}));
 await page.locator('#start').click();
 await page.waitForFunction(()=>!document.querySelector('#pdf').disabled && document.querySelector('#start').textContent==='Tamamlandı');
 assert.equal(await page.locator('#print').isDisabled(),false);
 await from.fill('2026-12-01T03:00');
 assert.equal(await page.locator('#pdf').isDisabled(),true);
 assert.equal(await page.locator('#print').isDisabled(),true);
 assert.equal(await page.locator('#count').textContent(),'');
 console.log('Completed worker state invalidated after shared date change');
 await page.locator('#fullTab').click();
 await page.evaluate(()=>{const panel=document.querySelector('#multiTransitPanel');for(const attr of ['mt-mover','mt-target','mt-aspect']){const inputs=[...panel.querySelectorAll('[data-'+attr+']')];inputs.forEach((input,i)=>input.checked=i===0);}const chart=document.querySelector('[data-chart]');if(chart)chart.checked=true;});
 page.on('dialog',d=>d.accept());
 await page.evaluate(()=>{const RealWorker=window.Worker;window.Worker=class extends RealWorker{constructor(url,options){if(!String(url).endsWith('/pro-transit-worker.mjs'))return super(url,options);super(URL.createObjectURL(new Blob(['self.onmessage=()=>{}'],{type:'text/javascript'})));window.testTransitWorker=this;} };});
 const transit=page.locator('#multiTransitPanel'),bar=transit.locator('progress'),status=transit.locator('[role=status]');
 await transit.getByRole('button',{name:'Transit analizini başlat',exact:true}).click();
 await page.waitForFunction(()=>!!window.testTransitWorker);
 const send=async data=>page.evaluate(data=>window.testTransitWorker.dispatchEvent(new MessageEvent('message',{data})),data);
 const progress={done:1,total:2,doneDays:30,totalDays:60,sessionDays:30,elapsedMs:10000,chartName:'Test',moverName:'Moon',targetName:'Sun',aspectName:'1 açı'};
 await send({progress:{...progress,done:1,total:3120,doneDays:30,totalDays:93600,sessionDays:30,elapsedMs:10000}});
 await page.waitForFunction(()=>document.querySelector('#multiTransitPanel [role=status]').textContent.includes('Kalan süre hesaplanıyor'));
 assert.doesNotMatch(await status.textContent(),/Tahmini kalan/i);
 await send({progress});
 try{await page.waitForFunction(()=>document.querySelector('#multiTransitPanel [role=status]').textContent.includes('%50'));}catch(e){console.error('Transit status:',await status.textContent(),'Page errors:',errors);throw e;}
 assert.match(await status.textContent(),/Yaklaşık tahmini kalan 0 sa 0 dk 10 sn/);
 assert.equal(await bar.evaluate(e=>e.value/e.max),.5);
 await send({progress:{...progress,done:2,doneDays:60,sessionDays:60,elapsedMs:20000}});
 await page.waitForFunction(()=>document.querySelector('#multiTransitPanel [role=status]').textContent.includes('Sonuçlar hazırlanıyor'));
 assert.equal(await bar.evaluate(e=>e.value/e.max),.99);
 const jd=Date.parse('2026-12-01T03:00:00Z')/86400000+2440587.5;
 const row={chartId:'active',chartKey:'test',chartName:'Test',chartType:'natal',moverId:'planet:0',moverName:'Güneş',targetId:'planet:1',targetName:'Ay',aspectId:'conjunction',aspectName:'Kavuşum',angle:0,orb:1,orbEntry:jd,orbExit:jd+.8,contextFrom:jd,contextTo:jd+.875,rangeFrom:jd,rangeTo:jd+.875,passIndex:1,exactTime:jd+.3,exactIndex:1,exactCount:2,motion:'Direkt',phase:'Yaklaşan',repeated:true};
 await send({batch:[row,{...row,exactTime:jd+.5,exactIndex:2,motion:'Retrograd'}],pair:1,done:1,total:2});
 await send({complete:true,total:2});
 await page.waitForFunction(()=>document.querySelector('#multiTransitPanel [role=status]').textContent.includes('Transit analizi tamamlandı · %100'));
 assert.equal(await bar.evaluate(e=>e.value/e.max),1);
 await transit.getByLabel('Transit görünümü').selectOption('timeline');
 const timeline=transit.getByRole('region',{name:'Görsel zaman çizelgesi'});
 await timeline.waitFor({state:'visible'});
 assert.equal(await timeline.getByRole('button',{name:/Kesin temas/}).count(),2);
 await timeline.getByRole('button',{name:/Kesin temas/}).first().click();
 assert.match(await timeline.locator('[aria-live=polite]').textContent(),/1\/2/);
 await timeline.getByRole('button',{name:'Yakınlaştır +'}).click();
 await timeline.getByRole('button',{name:'Tüm dönem'}).click();
 assert.equal(await timeline.getByRole('button',{name:/Kesin temas/}).count(),2);
 await transit.getByLabel('Transit görünümü').selectOption('list');
 assert.equal(await timeline.isVisible(),false);
 await transit.getByLabel('Transit görünümü').selectOption('contacts');
 const contacts=transit.getByRole('region',{name:'Eş zamanlı temas analizi'});
 await contacts.waitFor({state:'visible'});
 await contacts.getByLabel('Temas analiz türü').selectOption('exact');
 await contacts.getByLabel('Kesin temas zaman toleransı').selectOption('60');
 assert.match(await contacts.locator('[aria-live=polite]').textContent(),/bulunamadı/);
 await contacts.getByLabel('Temas analiz türü').selectOption('different-movers');
 assert.match(await contacts.locator('[aria-live=polite]').textContent(),/bulunamadı/);
 await transit.getByLabel('Transit görünümü').selectOption('list');
 assert.equal(await contacts.isVisible(),false);
 // Perform a completed dial scan on the same scope with two independent
 // methods. A mock worker isolates the result integration from astronomy.
 await page.unroute('**/pro-worker.mjs');
 await page.evaluate(()=>{
  const PreviousWorker=window.Worker;
  window.Worker=class extends PreviousWorker{
   constructor(url,options){
    if(!String(url).endsWith('/pro-worker.mjs'))return super(url,options);
    super(URL.createObjectURL(new Blob(['self.onmessage=()=>{}'],{type:'text/javascript'})));
    window.testDialWorker=this;
   }
   postMessage(data,...args){
    if(this===window.testDialWorker){window.testDialPlan=data.plan;return;}
    return super.postMessage(data,...args);
   }
  };
 });
 await page.locator('#dialTab').click();
 await page.evaluate(()=>{
  for(const x of document.querySelectorAll('[data-method]'))x.checked=['Transit','Solar Arc'].includes(x.value);
  for(const x of document.querySelectorAll('[data-body]'))x.checked=x.value==='planet:0';
  for(const x of document.querySelectorAll('[data-dial]'))x.checked=true;
 });
 await page.locator('#start').click();
 await page.waitForFunction(()=>!!window.testDialPlan);
 const dialPlan=await page.evaluate(()=>window.testDialPlan);
 assert.deepEqual(dialPlan.methods,['Transit','Solar Arc']);
 assert.equal(dialPlan.charts.length,1);
 assert.deepEqual(dialPlan.bodyIds,['planet:0']);
 assert.equal(dialPlan.dials.length,6);
 await page.evaluate(()=>{
  const plan=window.testDialPlan,t=plan.from+.3,total=plan.methods.length;
  const send=data=>window.testDialWorker.dispatchEvent(new MessageEvent('message',{data}));
  plan.methods.forEach((method,i)=>send({done:i+1,total,chartName:plan.charts[0].name,method,name:'Güneş',events:[{t,bodyId:'planet:0',bodyName:'Güneş',targetId:'planet:1',target:'Ay',direction:'Direkt',dials:plan.dials}]}));
  send({complete:true,total});
 });
 await page.waitForFunction(()=>document.querySelector('#start').textContent==='Tamamlandı');
 assert.match(await page.locator('#count').textContent(),/2 temas/);
 await page.locator('#fullTab').click();
 await transit.getByLabel('Transit görünümü').selectOption('contacts');
 await contacts.getByLabel('Temas analiz türü').selectOption('dial-exact');
 await contacts.getByLabel('Kesin temas zaman toleransı').selectOption('0');
 assert.match(await contacts.locator('[aria-live=polite]').textContent(),/Kadran taraması dahil edildi/);
 assert.equal(await contacts.locator('article').count(),1,await contacts.locator('[aria-live=polite]').textContent());
 assert.match(await contacts.locator('article').textContent(),/360°.*180°.*90°.*45°.*22.5°.*11.25°/);
 await contacts.getByLabel('Temas analiz türü').selectOption('common-theme');
 assert.equal(await contacts.locator('article').count(),1,await contacts.locator('[aria-live=polite]').textContent());
 assert.match(await contacts.locator('article').textContent(),/Solar Arc/);
 // Download the selected report from the real UI, rather than testing only the data builder.
 async function downloadPDF(button,expectedName){
  await transit.getByRole('button',{name:button,exact:true}).click();
  const preview=transit.locator('dialog').last();
  await preview.waitFor({state:'visible'});
  const downloadPromise=page.waitForEvent('download');
  await preview.getByRole('button',{name:'Bu PDF’yi kaydet',exact:true}).click();
  const download=await downloadPromise;
  assert.match(download.suggestedFilename(),expectedName);
  const content=textRuns(await readFile(await download.path())).join(' ');
  await preview.getByRole('button',{name:'Kapat',exact:true}).click();
  return content;
 }
 for(const [mode,title] of [['common-theme','Teknikler arası ortak gösterge çifti'],['dial-exact','Kadran kesin temas yakınlığı']]){
  await contacts.getByLabel('Temas analiz türü').selectOption(mode);
  assert.equal(await contacts.locator('article').count(),1);
  const content=await downloadPDF('Seçili temas PDF önizle',new RegExp('^Temas-Analizi-'+mode+'-'));
  assert.ok(content.includes(title));
  assert.ok(content.includes('1 kesin temas çifti · UTC'));
  assert.ok(content.includes('Zaman toleransı: 0 saniye'));
  assert.ok(content.includes('11.25°'));
  for(const forbidden of ['Kadran taraması /','Kişisel analiz','Görsel zaman çizelgesi','Tarama ayarları','Kronolojik karşılaştırma'])assert.ok(!content.includes(forbidden),forbidden);
 }
 const all=await downloadPDF('Tüm rapor PDF önizle',/^Transit-Analizi-/);
 assert.ok(all.includes('Görsel zaman çizelgesi'));
 assert.ok(all.includes('Kadran taraması / Transit'));
 await contacts.getByLabel('Temas analiz türü').selectOption('same-mover');
 assert.equal(await contacts.getByLabel('Minimum ortak harita sayısı').inputValue(),'2');
 const empty=await downloadPDF('Seçili temas PDF önizle',/^Temas-Analizi-same-mover-/);
 assert.ok(empty.includes('Minimum harita sayısı: 2'));
 assert.ok(empty.includes('bulunamadı'));
 assert.ok(!empty.includes('Görsel zaman çizelgesi'));
 await transit.getByLabel('Transit görünümü').selectOption('list');
 console.log('Selected contact PDF downloads and explicit full PDF PASS');
 console.log('Six-dial and common-technique browser PASS');
 console.log('Contact analysis browser PASS');
 console.log('Timeline browser PASS');
 console.log('Transit progress and ETA browser PASS');
 assert.deepEqual(errors,[]);
 console.log('Browser tab and preference retention passed');
 // Stage 7: use the production midpoint worker (no mock for this worker).
 await page.locator('#personalTab').click();
 if(!await panel.evaluate(e=>e.open))await panel.locator('summary').first().click();
 await panel.getByLabel('Yöntem').selectOption('exact');
 assert.equal(await panel.locator('input[type=time]').isVisible(),false);
 await panel.getByRole('button',{name:'Tümünü seç',exact:true}).click();
 const targetsPicker=panel.locator('summary').filter({hasText:'Natal orta nokta bileşenleri'}).locator('..');
 await targetsPicker.locator('summary').click();
 await targetsPicker.getByRole('button',{name:'Tümünü işaretle',exact:true}).click();
 assert.equal(await targetsPicker.locator('input:checked').count(),22);
 await targetsPicker.getByRole('button',{name:'Seçimi kaldır',exact:true}).click();
 assert.equal(await targetsPicker.locator('input:checked').count(),0);
 for(const id of ['planet:0','planet:1','planet:2','planet:3'])await targetsPicker.locator('input[value="'+id+'"]').check();
 const picturePicker=panel.locator('summary').filter({hasText:'Gezegen resmi türleri'}).locator('..');
 await picturePicker.locator('summary').click();
 await picturePicker.locator('input[value="midpoint"]').uncheck();
 await picturePicker.locator('input[value="sum-difference"]').check();
 await picturePicker.locator('input[value="midpoint-equality"]').check();
 await panel.getByRole('button',{name:'Kişisel analizi başlat',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#personalMidpointPanel [role=status]').textContent.includes('Kesin orta nokta taraması tamamlandı'),{},{timeout:120000});
 assert.match(await panel.locator('[data-results] h4').first().textContent(),/[1-9][0-9]* kesin temas/);
 await panel.getByRole('button',{name:'Kesin temas PDF önizle',exact:true}).click();
 const exactPreview=panel.locator('dialog').last();
 await exactPreview.waitFor({state:'visible'});
 const exactDownload=page.waitForEvent('download');
 await exactPreview.getByRole('button',{name:'Bu PDF’yi kaydet',exact:true}).click();
 const exactFile=await exactDownload;
 assert.match(exactFile.suggestedFilename(),/^Kesin-Orta-Nokta-/);
 const exactText=textRuns(await readFile(await exactFile.path())).join(' ');
 assert.ok(exactText.includes('Kesin orta nokta / gezegen resmi'));
 assert.ok(exactText.includes('11.25°'));
 assert.ok(exactText.includes('Natal'));
 assert.ok(exactText.includes('Toplam-fark'));
 assert.ok(exactText.includes('İki orta nokta'));
 assert.ok(!exactText.includes('Çift fark'));
 assert.ok(!exactText.includes('M = A/B · Orta nokta'));
 assert.ok(!exactText.includes('Görsel zaman çizelgesi'));
 await exactPreview.getByRole('button',{name:'Kapat',exact:true}).click();
 assert.deepEqual(errors,[]);
 console.log('Stage 7 exact midpoint browser and PDF download PASS');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

