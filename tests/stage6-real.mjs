import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {buildScanTasks,dials} from '../src/api/pro-scan-profile.mjs';
import {transitAspects,transitChartTypes} from '../src/api/multi-transit.mjs';
import {dialContactEvidence,techniqueContactPairs,techniqueEvidenceText} from '../src/api/contact-analysis.mjs';
import {transitReportData,transitReport} from '../src/web/transit-report.mjs';
import {utcStamp} from '../src/web/pro-report.mjs';

// Synthetic, reproducible birth data; real production workers and Swiss Ephemeris.
const chart={id:'stage6-real',name:'Doğrulama haritası',natal:2451545,p:{date:'01.01.2000',time:'12:00:00',zone:'+00:00',lat:'38.4',lon:'27.1',place:'İzmir'}};
const from=2460000,to=from+30,charts=[chart],moverIds=['planet:1'],targetIds=['planet:0','planet:1'];
const aspectIds=['conjunction','opposition','square','semisquare','sesquiquadrate'];
const plan={charts,from,to,moverIds,targetIds,chartTypes:transitChartTypes.map(x=>x.id),aspectIds,orbs:Object.fromEntries(aspectIds.map(x=>[x,1]))};
const dialPlan={charts,from,to,methods:['Transit','Solar Arc','Sekonder progresyon'],bodyIds:moverIds,targetIds,dials:[...dials],targetCount:2};
const tasks=buildScanTasks(dialPlan);

function runWorker(file,plan,dial=false){
 const url=new URL('../www/'+file,import.meta.url).href;
 const shim=dial?'globalThis.onmessage=null;globalThis.postMessage=m=>p.postMessage(m);':'globalThis.self={postMessage:m=>p.postMessage(m),close:()=>p.close()};';
 const handler=dial?'globalThis.onmessage':'self.onmessage';
 const harness=`import {parentPort as p} from 'node:worker_threads';${shim}await import(${JSON.stringify(url)});p.on('message',data=>${handler}({data}));`;
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('data:text/javascript,'+encodeURIComponent(harness)));
  const rows=[];let done=0,ended=false;
  const timer=setTimeout(()=>finish(Error(file+' timeout')),180000);
  function finish(error,result){
   if(ended)return;ended=true;clearTimeout(timer);
   worker.terminate().then(()=>error?reject(error):resolve(result),reject);
  }
  worker.on('error',finish);worker.on('exit',code=>{if(!ended)finish(Error(file+' exited '+code));});
  worker.on('message',m=>{
   try{
    if(m.error)throw Error(m.error);
    if(dial&&m.events){assert.equal(m.done,done+1);const task=tasks[done++];assert.equal(m.method,task.method);rows.push(...m.events.map(e=>({...e,chartId:task.chart.id,chartName:m.chartName,method:m.method})));}
    if(!dial&&m.batch)rows.push(...m.batch);
    if(m.complete){if(dial)assert.equal(done,tasks.length);finish(null,{rows,total:m.total});}
   }catch(e){finish(e);}
  });
  worker.postMessage({plan});
 });
}

const transit=await runWorker('pro-transit-worker.mjs',plan);
const dial=await runWorker('pro-worker.mjs',dialPlan,true);
const rows=transit.rows,job={config:dialPlan,done:dial.total,total:dial.total,events:dial.rows};
assert.deepEqual(new Set(rows.map(r=>r.chartType)),new Set(plan.chartTypes));
assert.equal(dial.total,3);
const evidence=dialContactEvidence(plan,job);
assert.equal(evidence.ready,true);assert.equal(evidence.skipped,0);
assert.deepEqual(new Set(evidence.events.flatMap(e=>e.dials)),new Set(dials));
assert.ok(rows.length>0&&dial.rows.length>0);

// The natal transit and dial Transit engines solve the same geometric event
// for the five selected compatible aspects, with independently bracketed roots.
const natal=rows.filter(r=>r.chartType==='natal'&&r.exactTime!=null);
assert.ok(natal.length>=12);
let maxDifference=0;
for(const r of natal){
 const matches=dial.rows.filter(e=>e.method==='Transit'&&e.bodyId===r.moverId&&e.targetId===r.targetId);
 assert.ok(matches.length);
 const best=Math.min(...matches.map(e=>Math.abs(e.t-r.exactTime)*86400));
 assert.ok(best<0.1,`Contact mismatch ${r.moverId}/${r.targetId}/${r.aspectId}: ${best}s`);
 maxDifference=Math.max(maxDifference,best);
}
const before=JSON.stringify({rows,job});
for(const mode of ['dial-exact','common-theme']){
 const options={mode,toleranceSeconds:60},result=techniqueContactPairs(plan,rows,job,options);
 if(mode==='common-theme')assert.ok(result.pairs.length>0,'Real common themes must exist');
 for(const g of result.pairs){
  assert.ok(g.differenceSeconds<=60.00005);
  assert.equal(g.contacts[0].chartId,g.contacts[1].chartId);
  if(mode==='common-theme'){
   assert.notEqual(g.contacts[0].technique,g.contacts[1].technique);
   assert.equal(g.contacts[0].moverId,g.contacts[1].moverId);
   assert.equal(g.contacts[0].targetId,g.contacts[1].targetId);
  }else assert.ok(g.contacts.every(e=>Array.isArray(e.dials)));
 }
 const [,lines]=transitReportData(plan,rows,new Date('2027-01-02'),job,null,[],options);
 const i=lines.findIndex(x=>x.title==='Eş zamanlı temas analizi');
 assert.equal(lines[i+2],result.pairs.length+' kesin temas çifti · UTC');
 if(result.pairs.length){
  assert.deepEqual(lines.slice(i+6,i+6+result.pairs.length*2).map(r=>r.cells),result.pairs.flatMap(g=>g.contacts.map(e=>[utcStamp(g.from),utcStamp(g.to),techniqueEvidenceText(e,utcStamp)+' / Fark: '+g.differenceSeconds.toFixed(3)+' sn'])));
 }
 const bytes=transitReport(plan,rows,new Date('2027-01-02'),job,null,options);
 assert.equal(Buffer.from(bytes.subarray(0,8)).toString(),'%PDF-1.4');
 console.log(JSON.stringify({mode,pairs:result.pairs.length,pdfBytes:bytes.length}));
}
assert.equal(JSON.stringify({rows,job}),before);
console.log(JSON.stringify({result:'Stage 6 real Swiss worker and PDF PASS',days:to-from,charts:plan.chartTypes.length,methods:dialPlan.methods.length,transitRows:rows.length,dialEvents:dial.rows.length,natalExact:natal.length,maxDifferenceSeconds:maxDifference}));
