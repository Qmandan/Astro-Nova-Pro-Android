import assert from 'node:assert/strict';
import {crossings,createIndexedCrossingSearch} from '../src/api/event-search-core.mjs';
import {performance} from 'node:perf_hooks';
import {midpointAxis,midpointAxisTargets,pictureEquationTargets,exactMidpointPlan,scanExactMidpoints,midpointPoints} from '../src/api/midpoint-picture-scan.mjs';
import {exactMidpointReportLines} from '../src/web/book-panel.mjs';
import {makeTextPDF,utcStamp} from '../src/web/pro-report.mjs';
const dials=[360,180,90,45,22.5,11.25];
assert.deepEqual(midpointAxis(350,10),{base:0,equal:false});
assert.deepEqual(midpointAxis(10,350),midpointAxis(350,10));
assert.deepEqual(midpointAxis(0,180),midpointAxis(180,0));
assert.equal(midpointAxis(0,180).equal,true);
assert.deepEqual(midpointAxisTargets(350,10,[360]).map(x=>[x.angle,x.axis,x.dials]),[[0,'Doğrudan',[360]],[180,'Karşı eksen',[360]]]);
const all=midpointAxisTargets(350,10,dials);
assert.equal(all.length,32);
assert.deepEqual(all[0].dials,dials);
assert.deepEqual(all[1].dials,[11.25]);
assert.deepEqual(all[16].dials,dials);
for(let mask=1;mask<64;mask++){
 const selected=dials.filter((_,i)=>mask&(1<<i)),targets=midpointAxisTargets(350,10,selected);
 assert.equal(new Set(targets.map(x=>x.angle)).size,targets.length);
 assert.ok(targets.every(t=>t.dials.length&&t.dials.every(d=>selected.includes(d))));
}
assert.equal(midpointPoints.length,22);
const chart={id:'test',name:'Örnek',natal:0,p:{}},plan={charts:[chart],from:0,to:10,personalDials:dials,exactMoverIds:['planet:2'],exactTargetIds:['planet:0','planet:1'],exactMethods:['T']};
const norm=x=>(x%360+360)%360;
const api={readPoint(id,t){return id==='planet:0'?[350,0]:id==='planet:1'?[10,0]:[norm(350+20*t),20]}};
const transitOnly={uranianSolarMover(){throw Error('unexpected')},uranianProgressMover(){throw Error('unexpected')}};
const progress=[],before=JSON.stringify(plan),[g]=scanExactMidpoints(api,plan,transitOnly,p=>progress.push(p));
assert.equal(g.pairCount,1);
assert.equal(g.rows.length,new Set(g.rows.map(r=>JSON.stringify([r.pictureId,r.angle,r.t]))).size);
assert.equal(progress.at(-1).done,progress.at(-1).total);
assert.equal(JSON.stringify(plan),before);
assert.ok(g.rows.every(r=>r.residual<=1e-6&&r.direction==='Direkt'));
const direct=g.rows.find(r=>r.angle===0),opposite=g.rows.find(r=>r.angle===180);
assert.ok(Math.abs(direct.t-.5)<1e-8&&Math.abs(opposite.t-9.5)<1e-8);
assert.equal(direct.pictureId,opposite.pictureId);
assert.ok(direct.pictureId.includes('T:planet:mercury'));
const subset=scanExactMidpoints(api,{...plan,personalDials:[360]},transitOnly)[0];
assert.deepEqual(subset.rows.map(r=>[r.t,r.angle]),g.rows.filter(r=>r.dials.includes(360)).map(r=>[r.t,r.angle]));
assert.equal(scanExactMidpoints(api,{...plan,to:.5},transitOnly)[0].rows.some(r=>r.angle===0),false,'end exclusive');
assert.equal(scanExactMidpoints(api,{...plan,from:.5,to:1},transitOnly)[0].rows.some(r=>r.angle===0),true,'start inclusive');
const reverse={readPoint(id,t){return id==='planet:2'?[norm(10-20*t),-20]:api.readPoint(id,t)}};
assert.ok(scanExactMidpoints(reverse,{...plan,personalDials:[360],to:1},transitOnly)[0].rows.every(r=>r.direction==='Retrograd'));
const sameNames=scanExactMidpoints(api,{...plan,charts:[chart,{...chart,id:'test2'}]},transitOnly);
assert.equal(sameNames.length,2);assert.ok(sameNames[1].rows.every(r=>r.chartId==='test2'));
assert.throws(()=>exactMidpointPlan({...plan,exactTargetIds:['planet:0']}));
assert.throws(()=>exactMidpointPlan({...plan,charts:[{...chart,birthStatus:'belirsiz'}]}));
assert.throws(()=>exactMidpointPlan({...plan,personalDials:[]}));
const sunPlan={...plan,exactMoverIds:['planet:0'],exactMethods:['P','D']};
assert.deepEqual(exactMidpointPlan(sunPlan).tasks.map(t=>t.method.id),['P']);
assert.deepEqual(exactMidpointPlan({...sunPlan,exactMethods:['D']}).tasks.map(t=>t.method.id),['D']);
const lines=exactMidpointReportLines(plan,[g],utcStamp);
assert.equal(lines.filter(x=>x.cells).length,g.rows.length);
assert.ok(lines.some(x=>typeof x==='string'&&x.includes('doğrulanmış kaynak yorumu yok')));
assert.ok(Buffer.from(makeTextPDF(['2027-01-02','UTC'],lines)).toString().startsWith('%PDF-'));
console.log('Stage 7 midpoint geometry, six dials / 63 subsets, exact roots, roles, scope and PDF PASS');

// Independent equation residuals and 63 dial selections for all new families.
const kinds=['midpoint','sum-difference','double-difference','midpoint-equality'];
for(let mask=1;mask<64;mask++){
 const sel=dials.filter((_,i)=>mask&(1<<i));
 for(const kind of kinds.slice(1)){
  const roots=pictureEquationTargets(350,sel,kind);
  assert.equal(new Set(roots.map(r=>r.angle)).size,roots.length);
  for(const r of roots)assert.deepEqual(r.dials,sel.filter(d=>{
   const period=kind==='midpoint-equality'?Math.min(360,2*d):d;
   return Math.abs((r.angle-350)/period-Math.round((r.angle-350)/period))<1e-9;
  }));
 }
}
assert.equal(pictureEquationTargets(10,[360],'sum-difference').length,1);
assert.equal(pictureEquationTargets(10,[180],'sum-difference').length,2);
assert.equal(pictureEquationTargets(10,[180],'midpoint-equality').length,1);
assert.equal(pictureEquationTargets(10,[11.25],'midpoint-equality').length,16);
const extended={...plan,exactTargetIds:['planet:0','planet:1','planet:3'],exactPictureKinds:kinds,from:0,to:20};
const extendedApi={readPoint(id,t){return id==='planet:3'?[40,0]:api.readPoint(id,t)}};
const [e]=scanExactMidpoints(extendedApi,extended,transitOnly);
const get=id=>extendedApi.readPoint(id,0)[0],gap=(x,period)=>Math.abs(x-period*Math.round(x/period));
for(const k of kinds)assert.ok(e.rows.some(r=>r.pictureKind===k),k);
assert.equal(new Set(e.rows.map(r=>JSON.stringify([r.pictureId,r.angle,r.t]))).size,e.rows.length);
for(const r of e.rows){
 const [a,b,c]=r.componentIds.map(get),m=r.position;
 if(r.pictureKind==='midpoint')continue;
 const delta=r.pictureKind==='double-difference'?m-2*a+b:m-a-b+c;
 for(const d of r.dials)assert.ok(gap(delta,r.pictureKind==='midpoint-equality'?Math.min(360,2*d):d)<1e-6);
}
const only={...extended,exactPictureKinds:['midpoint-equality']};
const [eq]=scanExactMidpoints(extendedApi,only,transitOnly);
assert.deepEqual(eq.rows,e.rows.filter(r=>r.pictureKind==='midpoint-equality'));
const report=exactMidpointReportLines(only,[eq],utcStamp);
assert.equal(report.filter(x=>x.cells).length,eq.rows.length);
assert.ok(report.filter(x=>x.cells).every(x=>x.cells[1].includes('/ Natal')));
assert.ok(report.some(x=>typeof x==='string'&&x.includes('Formül türleri: M/C = A/B')));
assert.throws(()=>exactMidpointPlan({...plan,exactPictureKinds:['midpoint-equality']}),/üç natal/);
assert.throws(()=>exactMidpointPlan({...extended,exactPictureKinds:[]}));
assert.equal(exactMidpointPlan({...extended,exactTargetIds:midpointPoints.map(p=>p.id)}).candidates,243936);
console.log('Stage 7 four picture families, 63 dial selections, role IDs, selected-only PDF, workload guard PASS');

// Indexed search must match the unchanged exhaustive search, including
// stable roots, wrap, direction, tangent, stationary intervals and boundaries.
function compareSearch(sample,targets,from,to,step=1){
 const fullStats={},fastStats={};
 const before=performance.now(),full=crossings(sample,targets,from,to,step,{stats:fullStats}),middle=performance.now();
 const fast=crossings(sample,targets,from,to,step,{stats:fastStats,indexTargets:true});
 const after=performance.now();
 assert.deepEqual(fast,full);
 assert.equal(fast.completenessCertified,false);
 return {rows:fast.length,fullChecks:fullStats.targetChecks,fastChecks:fastStats.targetChecks,fullMs:Math.round(middle-before),fastMs:Math.round(after-middle)};
}
const edgeTargets=[0,1e-12,1e-10,5,10,180,350,359.9999999999,359.999999999999,0,360,-10];
const dense=Array.from({length:20000},(_,i)=>i*360/20000).concat(edgeTargets.filter(x=>x>=0&&x<360));
for(const sample of [
 t=>[norm(350+20*t),20],
 t=>[norm(10-20*t),-20],
 t=>[norm(350+20*Math.sin(t)),20*Math.cos(t)],
 t=>[norm(5+20*(t-1)**2),40*(t-1)],
 t=>[norm(5+20*Math.max(0,t-1)**2),40*Math.max(0,t-1)],
 ()=>[5,0]
]){
 compareSearch(sample,dense.slice(-12).concat(Array.from({length:97},(_,i)=>i*360/97)),0,2);
 // Noncanonical target inputs must also remain exactly equivalent.
 compareSearch(sample,edgeTargets,0,2);
}
compareSearch(t=>[360+20*t,20],dense.slice(0,100),0,2);
for(const sample of [t=>t>.3?null:[1,0],t=>[t<.5?0:180,0]]){
 assert.throws(()=>crossings(sample,[0,1],0,1,1,{indexTargets:true}));
 assert.throws(()=>crossings(sample,[0,1],0,1,1));
}
const indexedBenchmark=compareSearch(t=>[norm(350+20*t),20],dense,0,3);
assert.ok(indexedBenchmark.rows>1000);
assert.ok(indexedBenchmark.fastChecks<indexedBenchmark.fullChecks/100);
console.log(JSON.stringify({result:'Stage 7 indexed and exhaustive exact roots PASS',...indexedBenchmark}));
const allPlan={...extended,from:0,to:0.25,exactTargetIds:midpointPoints.map(p=>p.id)};
const allAPI={readPoint(id,t){
 const i=midpointPoints.findIndex(x=>x.id===id);
 const birth=norm(2+Math.sqrt(i+1)*97);
 return [norm(birth+(id==='planet:2'?t*0.3:0)),id==='planet:2'?0.3:0];
}};
const fullStart=performance.now(),allIndexed=scanExactMidpoints(allAPI,allPlan,transitOnly);
const fullIndexedMs=Math.round(performance.now()-fullStart);
const fullReference=scanExactMidpoints(allAPI,allPlan,transitOnly,()=>{},{indexTargets:false});
assert.deepEqual(allIndexed,fullReference);
assert.equal(allIndexed[0].pairCount,231);
assert.ok(allIndexed[0].rows.length>10);
assert.ok(allIndexed[0].rows.some(r=>r.componentIds.includes('axis:asc')));
assert.ok(allIndexed[0].rows.some(r=>r.componentIds.includes('point:aries')));
const allReport=exactMidpointReportLines(allPlan,allIndexed,utcStamp);
assert.equal(allReport.filter(x=>x.cells).length,allIndexed[0].rows.length);
console.log(JSON.stringify({result:'Stage 7 full 22-point catalog, 243936 candidates and PDF parity PASS',rows:allIndexed[0].rows.length,indexedMs:fullIndexedMs}));

const snapshotTargets=[0,15,20,350],snapshot=createIndexedCrossingSearch(snapshotTargets);
snapshotTargets.push(10);
for(const sample of [t=>[norm(350+20*t),20],t=>[norm(10-20*t),-20]]){
 assert.deepEqual(snapshot(sample,0,2,1),crossings(sample,[0,15,20,350],0,2,1));
}
console.log('Stage 7 reusable fixed target index and immutability PASS');
let seed=7654;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
for(let i=0;i<30;i++){
 const start=random()*360,amp=random()*100,freq=.1+random()*4;
 const targets=Array.from({length:210},()=>random()*360).concat([0,180,359.999999999,start]);
 const sample=t=>[norm(start+amp*Math.sin(freq*t)),amp*freq*Math.cos(freq*t)];
 compareSearch(sample,targets,0,3);
}
console.log('Stage 7 30 seeded station and wrap comparison fixtures PASS');
