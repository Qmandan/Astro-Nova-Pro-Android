import assert from 'node:assert/strict';
import {bodies,dials,targetScopes,scanMethods,buildScanTasks} from '../src/api/pro-scan-profile.mjs';

assert.equal(bodies.filter(x=>x.kind==='planet').length,10);
assert.equal(bodies.filter(x=>x.kind==='node').length,4);
assert.equal(bodies.filter(x=>x.kind==='hypothetical').length,8);
assert.ok(bodies.filter(x=>x.kind==='asteroid').length>70);
assert.deepEqual(dials,[360,180,90,45,22.5,11.25]);
assert.deepEqual(targetScopes,[2,10,14,22,bodies.length]);
assert.deepEqual(scanMethods.map(x=>x.id),['Transit','Solar Arc','Sekonder progresyon']);

const base={charts:[{id:'A',name:'Harita A',natal:2451545},{id:'B',name:'Harita B',natal:2451546}],
 methods:['Transit','Solar Arc'],bodyIds:[bodies[0].id,bodies[10].id],dials:[360,90],from:2451545,to:2451547,targetCount:14};
const tasks=buildScanTasks(base);
assert.equal(tasks.length,8);
const threeChartTasks=buildScanTasks({...base,charts:[...base.charts,{id:'C',name:'Harita C',natal:2451547}],methods:['Transit'],bodyIds:[bodies[0].id],targetIds:['planet:0'],dials:[360]});
assert.equal(threeChartTasks.length,3);
assert.deepEqual(threeChartTasks.map(task=>task.chart.id),['A','B','C']);
const customTargets=buildScanTasks({...base,targetIds:['planet:0','asteroid:3']});
assert.equal(customTargets.length,8);
assert.throws(()=>buildScanTasks({...base,targetIds:[]}),/natal hedef/i);
assert.throws(()=>buildScanTasks({...base,targetIds:['not-real']}),/natal hedef/i);
assert.throws(()=>buildScanTasks({...base,targetIds:['planet:0','planet:0']}),/natal hedef/i);
assert.deepEqual(tasks.map(x=>[x.chart.id,x.method,x.bodyId]),[
 ['A','Transit',bodies[0].id],['A','Transit',bodies[10].id],
 ['A','Solar Arc',bodies[0].id],['A','Solar Arc',bodies[10].id],
 ['B','Transit',bodies[0].id],['B','Transit',bodies[10].id],
 ['B','Solar Arc',bodies[0].id],['B','Solar Arc',bodies[10].id]
]);
assert.throws(()=>buildScanTasks({...base,charts:[]}),/Bir, iki veya üç/);
assert.throws(()=>buildScanTasks({...base,charts:[...base.charts,{id:'C',name:'C',natal:1},{id:'D',name:'D',natal:2}]}),/Bir, iki veya üç/);
assert.throws(()=>buildScanTasks({...base,methods:[]}),/En az bir/);
assert.throws(()=>buildScanTasks({...base,bodyIds:[]}),/En az bir/);
assert.throws(()=>buildScanTasks({...base,dials:[]}),/En az bir/);
assert.throws(()=>buildScanTasks({...base,to:base.from}),/Başlangıç/);
const long=buildScanTasks({...base,charts:[base.charts[0]],methods:['Transit'],bodyIds:[bodies[0].id],from:0,to:800,targetCount:2});
assert.deepEqual(long.map(x=>Number((x.to-x.from).toFixed(6))),[366,366,68]);
console.log('Toplu Tarama planı: harita/modül/gösterge/kadran/tarih seçimleri PASS');
