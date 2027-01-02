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


{
 const {dialContactEvidence,techniqueContactPairs,techniqueEvidenceText}=await import('../src/api/contact-analysis.mjs');
 const six=[360,180,90,45,22.5,11.25],t=2460000.5;
 const charts=[{id:'a',name:'Ada'},{id:'b',name:'Ada'}];
 const plan={charts,from:t-1,to:t+1};
 const methods=['Transit','Solar Arc','Sekonder progresyon'];
 const event={chartId:'a',chartName:'Ada',bodyId:'mercury',bodyName:'Merkür',targetId:'sun',target:'Güneş',method:'Transit',t,dials:six};
 const job={config:{...plan,dials:six,methods},done:3,total:3,events:[event,{...event,dials:[90,45]},{...event,method:'Solar Arc'},{...event,method:'Sekonder progresyon'},{...event,chartId:'b'}]};
 const state=JSON.stringify(job);
 for(let mask=1;mask<64;mask++){
  const dials=six.filter((_,i)=>mask&(1<<i)),config={...job.config,dials};
  const result=dialContactEvidence(plan,{...job,config});
  assert.equal(result.events.length,4);
  assert.deepEqual(result.events[0].dials,dials);
  assert.equal(techniqueContactPairs(plan,[],{...job,config},{mode:'dial-exact'}).pairs.length,3);
 }
 const natal={...base,chartName:'Ada',orbEntry:t-.1,orbExit:t+.1,exactTime:t,moverName:'Merkür',targetName:'Güneş',aspectName:'Kavuşum',angle:0};
 const transit=types.map(chartType=>({...natal,chartType}));
 const themes=techniqueContactPairs(plan,transit,job);
 assert.equal(themes.pairs.length,21); // 7 independent techniques, not 8
 assert.ok(themes.pairs.some(p=>p.contacts.some(e=>e.dials?.length===6&&e.aspect==='Kavuşum')));
 assert.deepEqual(techniqueContactPairs(plan,[...transit].reverse(),job).pairs,themes.pairs);
 assert.equal(techniqueContactPairs(plan,[natal,{...natal,chartType:'solar-return',targetId:'moon'}],null).pairs.length,0);
 assert.equal(techniqueContactPairs(plan,[natal],{...job,events:[event]}).pairs.length,0);
 assert.equal(techniqueContactPairs(plan,[],{...job,done:2}).ready,false);
 assert.equal(techniqueContactPairs({...plan,to:t+2},[],job).ready,false);
 const legacy={...event};delete legacy.chartId;
 assert.equal(dialContactEvidence(plan,{...job,events:[legacy]}).skipped,1);
 const one={...plan,charts:[charts[0]]};
 assert.equal(dialContactEvidence(one,{...job,config:{...job.config,charts:one.charts},events:[legacy]}).events.length,1);
 const invalid=[{...event,t:plan.to},{...event,chartId:'c'},{...event,dials:[12]},{...event,targetId:null}];
 assert.equal(dialContactEvidence(plan,{...job,events:invalid}).skipped,4);
 const near={...event,method:'Solar Arc',t:t+60/86400};
 assert.equal(techniqueContactPairs(plan,[],{...job,events:[event,near]},{mode:'dial-exact',toleranceSeconds:60}).pairs.length,1);
 assert.equal(techniqueContactPairs(plan,[],{...job,events:[event,near]},{mode:'dial-exact',toleranceSeconds:59}).pairs.length,0);
 assert.equal(JSON.stringify(job),state);
 assert.match(techniqueEvidenceText(themes.pairs[0].contacts[0],String),/Ada/);
 console.log('Six dials (63 selections), technique pairs, identity and scope PASS');
}
