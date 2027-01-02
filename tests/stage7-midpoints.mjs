import assert from 'node:assert/strict';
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
assert.throws(()=>exactMidpointPlan({...extended,exactTargetIds:midpointPoints.map(p=>p.id)}),/hedef sayısı/);
console.log('Stage 7 four picture families, 63 dial selections, role IDs, selected-only PDF, workload guard PASS');
