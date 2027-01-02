import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {openMultiTransit} from '../src/api/pro-transit.mjs';
import {chartEngine} from '../src/api/chart-engine.mjs';
import {midpointAxisTargets,scanExactMidpoints} from '../src/api/midpoint-picture-scan.mjs';
import {exactMidpointReportLines} from '../src/web/book-panel.mjs';
import {makeTextPDF,utcStamp} from '../src/web/pro-report.mjs';

const chart={id:'real-midpoint',name:'Doğrulama haritası',natal:2451545,p:{date:'01.01.2000',time:'12:00:00',zone:'+00:00',lat:'38.4',lon:'27.1',place:'İzmir'}};
const plan={charts:[chart],from:2460000,to:2460031,mode:'exact',personalDials:[360,180,90,45,22.5,11.25],exactMoverIds:['planet:0','planet:1','planet:2'],exactTargetIds:['planet:0','planet:1','planet:2','planet:3'],exactMethods:['T','P','D']};
const api=await openMultiTransit();
try{
 const progress=[];
 const [direct]=scanExactMidpoints(api,plan,chartEngine,p=>progress.push(p));
 assert.ok(direct.rows.length>20);
 assert.equal(progress.at(-1).done,progress.at(-1).total);
 assert.equal(direct.pairCount,6);
 assert.equal(direct.duplicateSunExcluded,true);
 assert.ok(!direct.rows.some(r=>r.method==='D'&&r.moverId==='planet:0'));
 const read=(id,t)=>api.readPoint(id,t,chart.p);
 const gap=(a,b)=>Math.abs(((a-b+540)%360)-180);
 let maxResidual=0;
 for(const r of direct.rows){
  const p0=read(r.componentIds[0],chart.natal)[0],p1=read(r.componentIds[1],chart.natal)[0];
  const axes=midpointAxisTargets(p0,p1,plan.personalDials);
  assert.ok(axes.some(a=>gap(a.angle,r.angle)<1e-9&&JSON.stringify(a.dials)===JSON.stringify(r.dials)));
  const j=chart.natal+(r.t-chart.natal)/365.2422;
  const position=r.method==='T'?read(r.moverId,r.t)[0]:r.method==='P'?read(r.moverId,j)[0]:((read(r.moverId,chart.natal)[0]+read('planet:0',j)[0]-read('planet:0',chart.natal)[0]+720)%360);
  const residual=gap(position,r.angle);assert.ok(residual<=1e-6);maxResidual=Math.max(maxResidual,residual);
 }
 const url=new URL('../www/book-worker.mjs',import.meta.url).href;
 const harness='import {parentPort as p} from "node:worker_threads";globalThis.self={postMessage:m=>p.postMessage(m),close:()=>p.close()};await import('+JSON.stringify(url)+');p.on("message",data=>self.onmessage({data}));';
 const worker=new Worker(new URL('data:text/javascript,'+encodeURIComponent(harness)));
 const result=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{worker.terminate();reject(Error('Midpoint worker timeout'));},180000);
  worker.on('error',e=>{clearTimeout(timer);reject(e)});
  worker.on('message',m=>{if(m.progress)return;clearTimeout(timer);worker.terminate().then(()=>m.error?reject(Error(m.error)):resolve(m.results),reject)});
  worker.postMessage(plan);
 });
 assert.deepEqual(result,[direct]);
 const lines=exactMidpointReportLines(plan,result,utcStamp);
 assert.equal(lines.filter(x=>x.cells).length,direct.rows.length);
 assert.ok(makeTextPDF(['2027-01-02','UTC'],lines).length>10000);
 console.log(JSON.stringify({result:'Stage 7 real Swiss worker and PDF PASS',rows:direct.rows.length,methods:Object.fromEntries(['T','P','D'].map(m=>[m,direct.rows.filter(r=>r.method===m).length])),maxResidualDegrees:maxResidual}));
}finally{api.close()}
