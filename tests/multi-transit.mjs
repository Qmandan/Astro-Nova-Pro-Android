import assert from 'node:assert/strict';
import {scanAspectPasses,scanAspectPassesBatch,aspectError,transitAspects,transitChartTypes,validateMultiTransitPlan,multiTransitTaskCount,buildTransitComparison} from '../src/api/multi-transit.mjs';

assert.equal(transitAspects.length,9);
assert.deepEqual(transitAspects.map(x=>x.angle),[0,180,90,120,60,150,45,135,30]);
assert.equal(transitChartTypes.length,5);
assert.equal(aspectError(91,90),1);

const stationary=()=>[0,0];
const direct=t=>[2*t,2];
const pass=scanAspectPasses({readMover:direct,readTarget:stationary,from:-1,to:1,angle:0,orb:1,step:.25});
assert.equal(pass.length,1);
assert.ok(Math.abs(pass[0].orbEntry+.5)<1e-6);
assert.ok(Math.abs(pass[0].orbExit-.5)<1e-6);
assert.equal(pass[0].exactTimes.length,1);
assert.ok(Math.abs(pass[0].exactTimes[0])<1e-6);
assert.equal(pass[0].exactDetails[0].phase,'Yaklaşan');
assert.equal(pass[0].exactDetails[0].motion,'Direkt');

const retrogradeLoop=t=>[2*(t-.5)*(t-.5)-.32,4*(t-.5)];
const repeats=scanAspectPasses({readMover:retrogradeLoop,readTarget:stationary,from:0,to:1,angle:0,orb:.5,step:.25});
assert.equal(repeats.length,1);
assert.equal(repeats[0].exactTimes.length,2);
assert.ok(Math.abs(repeats[0].exactTimes[0]-.1)<1e-5);
assert.ok(Math.abs(repeats[0].exactTimes[1]-.9)<1e-5);
assert.equal(repeats[0].exactDetails[0].motion,'Retrograd');
assert.equal(repeats[0].exactDetails[1].motion,'Direkt');

const square=scanAspectPasses({readMover:t=>[89+2*t,2],readTarget:stationary,from:0,to:2,angle:90,orb:1,step:.25});
assert.equal(square.length,1);
assert.ok(Math.abs(square[0].exactTimes[0]-.5)<1e-5);
assert.ok(Math.abs(square[0].orbEntry)<1e-5);
assert.ok(Math.abs(square[0].orbExit-1)<1e-5);
assert.equal(square[0].startsAtRangeStart,true);
assert.equal(square[0].endsAtRangeEnd,false);

const zero=scanAspectPasses({readMover:direct,readTarget:stationary,from:-1,to:1,angle:0,orb:0,step:.25});
assert.equal(zero.length,1);
assert.equal(zero[0].orbEntry,zero[0].orbExit);
assert.ok(Math.abs(zero[0].exactTimes[0])<1e-6);
const zeroRepeats=scanAspectPasses({readMover:retrogradeLoop,readTarget:stationary,from:0,to:1,angle:0,orb:0,step:.25});
assert.equal(zeroRepeats.length,2);
assert.ok(zeroRepeats.every(x=>x.repeated&&x.exactCount===2));
assert.throws(()=>scanAspectPasses({readMover:direct,readTarget:stationary,from:1,to:0,angle:90,orb:1}),/geçersiz/i);
assert.throws(()=>scanAspectPasses({readMover:direct,readTarget:stationary,from:0,to:1,angle:90,orb:20}),/geçersiz/i);

const batch=scanAspectPassesBatch({readMover:t=>[89+2*t,2],readTarget:stationary,from:0,to:2,
 aspects:[{id:'square',angle:90,orb:1},{id:'trine',angle:120,orb:1}],step:.25});
assert.equal(batch.length,2);
assert.deepEqual(batch[0].passes,scanAspectPasses({readMover:t=>[89+2*t,2],readTarget:stationary,from:0,to:2,angle:90,orb:1,step:.25}));
const valid={charts:[{id:'A',name:'Harita A',natal:2451545,p:{date:'01.01.2000',lat:'38',lon:'27'}}],
 chartTypes:['natal','solar-return'],from:2451545,to:2451546,moverIds:['planet:0'],targetIds:['planet:1'],
 aspectIds:['conjunction','square'],orbs:{conjunction:.5,square:1},moverOrbs:{}};
assert.equal(validateMultiTransitPlan(valid,{moverIds:new Set(['planet:0']),targetIds:new Set(['planet:1'])}),valid);
assert.equal(multiTransitTaskCount(2,valid),2);
assert.throws(()=>validateMultiTransitPlan({...valid,charts:[]},{moverIds:new Set(['planet:0']),targetIds:new Set(['planet:1'])}),/harita/i);
assert.throws(()=>validateMultiTransitPlan({...valid,moverIds:['missing']},{moverIds:new Set(['planet:0']),targetIds:new Set(['planet:1'])}),/gösterge/i);
const comparison=buildTransitComparison([
 {exactTime:2460000.6,orbEntry:2460000.5,moverId:'planet:6',moverName:'Satürn',angle:90,chartName:'Natal',targetName:'Ay'},
 {exactTime:2460000.7,orbEntry:2460000.5,moverId:'planet:6',moverName:'Satürn',angle:120,chartName:'Solar Return',targetName:'Venüs'}
]);
assert.equal(comparison.length,1);
assert.deepEqual(Object.keys(comparison[0].charts).sort(),['Natal','Solar Return']);
console.log('Multi-transit exact aspects PASS · orb boundaries, repeated retrograde hits, batch search, plan validation and comparison');

{
 const {buildTransitComparison}=await import('../src/api/multi-transit.mjs')
 const event={moverId:'planet:6',moverName:'Satürn',chartKey:'natal',orbEntry:100.5,orbExit:104.5,exactTime:103.2}
 const second={...event,chartKey:'solar',exactTime:101.4}
 const day=buildTransitComparison([event,second],102.5)
 assert.equal(day.length,1)
 assert.deepEqual(Object.keys(day[0].charts),['natal','solar'])
 assert.equal(buildTransitComparison([event],104.5).length,0)
 assert.equal(buildTransitComparison([event,second]).length,2)
}
{
 const {simultaneousWindows}=await import('../src/api/multi-transit.mjs')
 const a={chartId:'a',chartType:'natal',moverId:'sun',targetId:'venus',orbEntry:0,orbExit:6}
 const b={...a,chartType:'solar-return',orbEntry:2,orbExit:7}
 const c={...a,chartType:'solar-arc',orbEntry:3,orbExit:4}
 const windows=simultaneousWindows([a,b,c,{...a,exactTime:5}])
 assert.deepEqual(windows.map(w=>[w.from,w.to,Object.values(w.charts).flat().length]),[[2,3,2],[3,4,3],[4,6,2]])
 for(const change of [{chartId:'b'},{moverId:'mars'},{orbEntry:6},{orbExit:2},{chartType:'natal'}])
  assert.equal(simultaneousWindows([a,{...b,...change}]).length,0)
}

// Narrow orb edges must not be classified as exact contacts.
for(const orb of [0,5e-7,1]){
 const args={readMover:direct,readTarget:stationary,from:-1,to:1,step:.25};
 const single=scanAspectPasses({...args,angle:0,orb});
 const batch=scanAspectPassesBatch({...args,aspects:[{id:'conjunction',angle:0,orb}]})[0].passes;
 assert.deepEqual(single,batch);
 assert.equal(single.flatMap(p=>p.exactTimes).length,1);
 assert.ok(Math.abs(single[0].exactTimes[0])<1e-9);
 if(orb>0){assert.ok(single[0].orbEntry<0);assert.ok(single[0].orbExit>0);}
}

{
 const {numberTransitRepeats}=await import('../src/api/multi-transit.mjs');
 const base={chartId:'a',chartKey:'period1',moverId:'mercury',targetId:'sun',aspectId:'square'};
 const rows=[{...base,exactTime:30},{...base,exactTime:10},{...base,exactTime:20},{...base,chartKey:'period2',exactTime:40},{...base,exactTime:null}];
 numberTransitRepeats(rows);
 assert.deepEqual(rows.slice(0,4).map(r=>[r.exactIndex,r.exactCount,r.repeated]),[[3,3,true],[1,3,true],[2,3,true],[1,1,false]]);
 assert.equal(rows[4].exactIndex,undefined);
}
