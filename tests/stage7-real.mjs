import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {openMultiTransit} from '../src/api/pro-transit.mjs';
import {chartEngine} from '../src/api/chart-engine.mjs';
import {midpointAxisTargets,scanExactMidpoints,midpointPoints} from '../src/api/midpoint-picture-scan.mjs';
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
 async function scanWorker(config){
 const worker=new Worker(new URL('data:text/javascript,'+encodeURIComponent(harness)));
 return await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{worker.terminate();reject(Error('Midpoint worker timeout'));},180000);
  worker.on('error',e=>{clearTimeout(timer);reject(e)});
  worker.on('message',m=>{if(m.progress)return;clearTimeout(timer);worker.terminate().then(()=>m.error?reject(Error(m.error)):resolve(m.results),reject)});
  worker.postMessage(config);
 });
 }
 const result=await scanWorker(plan);
 assert.deepEqual(result,[direct]);
 const lines=exactMidpointReportLines(plan,result,utcStamp);
 assert.equal(lines.filter(x=>x.cells).length,direct.rows.length);
 assert.ok(makeTextPDF(['2027-01-02','UTC'],lines).length>10000);
 console.log(JSON.stringify({result:'Stage 7 real Swiss worker and PDF PASS',rows:direct.rows.length,methods:Object.fromEntries(['T','P','D'].map(m=>[m,direct.rows.filter(r=>r.method===m).length])),maxResidualDegrees:maxResidual}));

 // Independently construct a known Solar Arc root from raw ephemeris.
 // Locate the next positive root, then bracket it by actual progressed Sun
 // samples (not by the production event search or its target generator).
 const norm=x=>(x%360+360)%360;
 const birthSun=read('planet:0',chart.natal)[0],birthMercury=read('planet:2',chart.natal)[0];
 const birthMoon=read('planet:1',chart.natal)[0];
 const midpoint=norm(birthSun+(((birthMoon-birthSun+540)%360)-180)/2);
 const expectedTargets=Array.from({length:32},(_,i)=>norm(midpoint+i*11.25));
 const target=expectedTargets.map(angle=>({angle,arc:norm(angle-birthMercury)})).filter(x=>x.arc>0.01).sort((a,b)=>a.arc-b.arc)[0];
 const rawArc=t=>norm(read('planet:0',chart.natal+(t-chart.natal)/365.2422)[0]-birthSun);
 let lo=chart.natal,hi=chart.natal+365.2422*20;
 assert.ok(rawArc(hi)>target.arc,'Solar Arc fixture must bracket a real root');
 for(let i=0;i<50;i++){
  const m=(lo+hi)/2;if(rawArc(m)<target.arc)lo=m;else hi=m;
 }
 const expected=lo+(hi-lo)/2;
 const kinds=['midpoint','sum-difference','double-difference','midpoint-equality'];
 const arcPlan={...plan,from:Math.floor(expected)-2,to:Math.floor(expected)+3,exactMoverIds:['planet:2'],exactMethods:['D'],exactPictureKinds:kinds};
 const [arc]=scanExactMidpoints(api,arcPlan,chartEngine);
 const event=arc.rows.find(r=>r.pictureKind==='midpoint'&&r.componentIds.join(',')==='planet:0,planet:1'&&gap(r.angle,target.angle)<1e-8);
 assert.ok(event,'A real Solar Arc root must be found');
 assert.ok(Math.abs(event.t-expected)<1e-5,'Solar Arc time does not match the independent root');
 assert.deepEqual(await scanWorker(arcPlan),[arc]);
 const extendedPlan={...plan,to:plan.from+7,exactMoverIds:['planet:1'],exactMethods:['T'],exactPictureKinds:kinds};
 const [extended]=scanExactMidpoints(api,extendedPlan,chartEngine);
 for(const k of kinds)assert.ok(extended.rows.some(r=>r.pictureKind===k),k);
 const moduloGap=(v,d)=>Math.abs(v-Math.round(v/d)*d);
 for(const r of [...arc.rows,...extended.rows]){
  const position=r.method==='D'?norm(birthMercury+rawArc(r.t)):read(r.moverId,r.t)[0];
  assert.ok(gap(position,r.angle)<1e-6);
  const [a,b,c]=r.componentIds.map(id=>read(id,chart.natal)[0]);
  if(r.pictureKind==='midpoint')continue;
  const delta=r.pictureKind==='double-difference'?position-2*a+b:position-a-b+c;
  for(const d of r.dials)assert.ok(moduloGap(delta,r.pictureKind==='midpoint-equality'?Math.min(360,2*d):d)<1e-6);
 }
 assert.deepEqual(await scanWorker(extendedPlan),[extended]);
 const extendedLines=exactMidpointReportLines(extendedPlan,[extended],utcStamp);
 assert.equal(extendedLines.filter(x=>x.cells).length,extended.rows.length);
 assert.ok(makeTextPDF(['2027-01-02','UTC'],extendedLines).length>10000);
 console.log(JSON.stringify({result:'Stage 7 real Solar Arc and expanded picture worker and PDF PASS',solarArcRows:arc.rows.length,solarArcTimeErrorSeconds:Math.abs(event.t-expected)*86400,extendedRows:extended.rows.length,kinds:Object.fromEntries(kinds.map(k=>[k,extended.rows.filter(r=>r.pictureKind===k).length]))}));

 // All natal components, all formulas, all six dials; use a short interval
 // so the large catalog can be compared exhaustively on a real ephemeris.
 const broad={...extendedPlan,from:plan.from,to:plan.from+0.25,exactMoverIds:['planet:2'],exactTargetIds:midpointPoints.map(p=>p.id)};
 const startTime=performance.now(),broadResult=scanExactMidpoints(api,broad,chartEngine),indexedMs=Math.round(performance.now()-startTime);
 const referenceStart=performance.now(),reference=scanExactMidpoints(api,broad,chartEngine,()=>{},{indexTargets:false}),referenceMs=Math.round(performance.now()-referenceStart);
 assert.deepEqual(broadResult,reference);
 assert.ok(broadResult[0].rows.length>10);
 assert.equal(broadResult[0].pairCount,231);
 assert.deepEqual(await scanWorker(broad),broadResult);
 assert.equal(exactMidpointReportLines(broad,broadResult,utcStamp).filter(x=>x.cells).length,broadResult[0].rows.length);
 console.log(JSON.stringify({result:'Stage 7 real full 22-point indexed and exhaustive worker parity PASS',rows:broadResult[0].rows.length,indexedMs,referenceMs}));
}finally{api.close()}
