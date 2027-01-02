import assert from 'node:assert/strict';
import {collectContactPasses,contactWindows,exactContactPairs} from '../src/api/contact-analysis.mjs';
const base={chartId:'a',chartType:'natal',moverId:'mercury',targetId:'sun',aspectId:'square',orb:1,orbEntry:1,orbExit:5};
const rows=[{...base,exactTime:2},{...base,exactTime:3},{...base,exactTime:3},{...base,chartType:'solar-return',orbEntry:3,orbExit:6,exactTime:4}];
const before=JSON.stringify(rows);
assert.equal(collectContactPasses(rows).length,2);
assert.deepEqual(collectContactPasses(rows)[0].contacts.map(r=>r.exactTime),[2,3]);
assert.deepEqual(contactWindows(rows).map(w=>[w.from,w.to,w.passes.length]),[[3,5,2]]);
assert.equal(JSON.stringify(rows),before);
assert.equal(contactWindows([base,{...base,chartType:'solar-return',orbEntry:5,orbExit:6}]).length,0);
assert.equal(contactWindows([base,{...base,chartId:'b',chartType:'solar-return'}]).length,0);
assert.equal(contactWindows([base,{...base,chartType:'solar-return',orbEntry:3,orbExit:3,exactTime:3}]).length,0);
assert.throws(()=>collectContactPasses([{...base,orbExit:0}]));
console.log('Contact analysis core PASS');

const venus={...base,moverId:'venus',orbEntry:2,orbExit:4,exactTime:3};
assert.deepEqual(contactWindows([base,venus],{mode:'different-movers'}).map(w=>[w.from,w.to]),[[2,4]]);
assert.equal(contactWindows([base,venus]).length,0);
assert.equal(contactWindows([base,{...venus,chartId:'b'}],{mode:'different-movers'}).length,0);
assert.equal(contactWindows([base,{...base,chartType:'solar-return'}],{mode:'different-movers'}).length,0);
assert.deepEqual(contactWindows([base,{...venus,chartType:'solar-return'}],{mode:'different-movers'}).map(w=>[w.from,w.to]),[[2,4]]);
assert.throws(()=>contactWindows([],{mode:'invalid'}));
console.log('Different movers PASS');

assert.deepEqual(contactWindows([base,venus],{mode:'same-target'}).map(w=>[w.from,w.to]),[[2,4]]);
assert.equal(contactWindows([base,{...venus,targetId:'moon'}],{mode:'same-target'}).length,0);
assert.equal(contactWindows([base,{...venus,chartType:'solar-return'}],{mode:'same-target'}).length,0);
assert.equal(contactWindows([base,{...venus,contextFrom:0}],{mode:'same-target'}).length,0);
assert.equal(contactWindows([base,{...venus,chartId:'b'}],{mode:'same-target'}).length,0);
assert.equal(contactWindows([base,{...base,aspectId:'trine'}],{mode:'same-target'}).length,0);
assert.deepEqual(contactWindows([base,{...venus,chartType:'solar-return'}],{mode:'same-target-across-charts'}).map(w=>[w.from,w.to]),[[2,4]]);
assert.equal(contactWindows([base,venus],{mode:'same-target-across-charts'}).length,0);
assert.equal(contactWindows([base,{...venus,chartType:'solar-return',targetId:'moon'}],{mode:'same-target-across-charts'}).length,0);
assert.equal(contactWindows([base,{...venus,chartType:'solar-return',chartId:'b'}],{mode:'same-target-across-charts'}).length,0);
console.log('Common targets PASS');

const point=(moverId,t,extra={})=>({...base,moverId,orb:0,orbEntry:t,orbExit:t,exactTime:t,...extra});
const points=[point('mars',10),point('venus',10),point('saturn',10+1/1440),point('jupiter',10+2/1440)];
assert.equal(exactContactPairs(points).length,1);
assert.equal(exactContactPairs(points,{toleranceSeconds:61}).length,4);
assert.equal(exactContactPairs([points[0],{...points[1],chartId:'b'}]).length,0);
assert.equal(exactContactPairs([points[0],points[0]]).length,0);
assert.equal(exactContactPairs([{...base,exactTime:2},{...base,exactTime:3}],{toleranceSeconds:86400}).length,0);
assert.equal(exactContactPairs([point('mars',10),{...base,orbEntry:9,orbExit:11,exactTime:10}]).length,1);
assert.throws(()=>exactContactPairs([],{toleranceSeconds:-1}));
assert.equal(contactWindows(points,{mode:'different-movers'}).length,0);
console.log('Exact contact proximity PASS');

const types=['natal','solar-return','lunar-return','solar-arc','profection'];
const five=types.map((chartType,i)=>({...base,chartType,chartKey:chartType,contextFrom:0,contextTo:20,orbEntry:1+i,orbExit:12-i,exactTime:6}));
const all=contactWindows(five,{minCharts:5});
assert.deepEqual(all.map(w=>[w.from,w.to,w.chartCount,w.passes.length]),[[5,8,5,5]]);
for(let mask=1;mask<32;mask++){
 const subset=five.filter((_,i)=>mask&(1<<i));
 const n=subset.length;
 const windows=contactWindows(subset,{minCharts:n});
 assert.equal(windows.length,n===1?0:1);
 if(n>1)assert.deepEqual([windows[0].from,windows[0].to,windows[0].chartCount],[Math.max(...subset.map(r=>r.orbEntry)),Math.min(...subset.map(r=>r.orbExit)),n]);
}
assert.equal(exactContactPairs(five).length,10);
assert.equal(contactWindows(five.map((r,i)=>({...r,chartId:String(i)})),{minCharts:5}).length,0);
assert.throws(()=>contactWindows(five,{minCharts:6}));
console.log('Five chart combinations PASS');
