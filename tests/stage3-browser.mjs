import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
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
 await page.route('**/pro-transit-worker.mjs',route=>route.fulfill({contentType:'text/javascript',body:`self.onmessage=()=>{const p={done:1,total:2,doneDays:30,totalDays:60,sessionDays:30,elapsedMs:10000,chartName:'Test',moverName:'Moon',targetName:'Sun',aspectName:'1 açı'};self.postMessage({progress:p});setTimeout(()=>self.postMessage({progress:{...p,done:2,doneDays:60,sessionDays:60,elapsedMs:20000}}),1500);setTimeout(()=>self.postMessage({complete:true,total:2}),3000);}`}));
 const transit=page.locator('#multiTransitPanel'),bar=transit.locator('progress'),status=transit.locator('[role=status]');
 await transit.getByRole('button',{name:'Transit analizini başlat',exact:true}).click();
 try{await page.waitForFunction(()=>document.querySelector('#multiTransitPanel [role=status]').textContent.includes('%50'));}catch(e){console.error('Transit status:',await status.textContent(),'Page errors:',errors);throw e;}
 assert.match(await status.textContent(),/Tahmini kalan 0 sa 0 dk 10 sn/);
 assert.equal(await bar.evaluate(e=>e.value/e.max),.5);
 await page.waitForFunction(()=>document.querySelector('#multiTransitPanel [role=status]').textContent.includes('Sonuçlar hazırlanıyor'));
 assert.equal(await bar.evaluate(e=>e.value/e.max),.99);
 await page.waitForFunction(()=>document.querySelector('#multiTransitPanel [role=status]').textContent.includes('Transit analizi tamamlandı'));
 assert.equal(await bar.evaluate(e=>e.value/e.max),1);
 console.log('Transit progress and ETA browser PASS');
 assert.deepEqual(errors,[]);
 console.log('Browser tab and preference retention passed');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
