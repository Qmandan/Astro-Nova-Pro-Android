import assert from 'node:assert/strict';
import {calculateAspects as calc} from '../src/api/aspect-engine.mjs';
import {pairKey} from '../src/api/aspect-policy.mjs';
const p=(x,y)=>[{id:'a',longitude:x},{id:'b',longitude:y}];
const has=(r,id)=>r.some(x=>x.aspectId===id);
const tests=[
()=>assert.ok(has(calc(p(359,1)),'conjunction')),
()=>assert.ok(has(calc(p(0,90)),'square')),
()=>assert.ok(!has(calc(p(0,97)),'square')),
()=>assert.ok(has(calc(p(0,96)),'square')),
()=>assert.ok(!has(calc(p(0,90.001),{aspects:{square:0}}),'square')),
()=>assert.ok(has(calc(p(0,90),{aspects:{square:0}}),'square')),
()=>assert.equal(calc(p(0,90),{bodies:{a:{calculate:false}}}).length,0),
()=>assert.ok(has(calc(p(0,90),{bodies:{a:{show:false}}}),'square')),
()=>assert.equal(calc(p(0,90),{bodies:{a:{analyze:false}}}).length,0),
()=>assert.ok(has(calc(p(0,45),{pairs:{[pairKey('a','b')]:{enabledAspects:{semisquare:true}}}}),'semisquare')),
()=>assert.ok(!has(calc(p(0,90),{enabledAspects:{square:false}}),'square')),
()=>assert.ok(has(calc([{id:'a',declination:10},{id:'b',declination:-10}],{enabledAspects:{contraparallel:true}}),'contraparallel')),
()=>assert.ok(has(calc([{id:'a',declination:10},{id:'b',declination:10}],{enabledAspects:{parallel:true}}),'parallel')),
()=>assert.equal(calc(p(0,90),{}, {crossOnly:true}).length,0),
()=>assert.ok(has(calc(p(0,90).map((x,i)=>({...x,chartId:i})),{}, {crossOnly:true}),'square')),
()=>assert.throws(()=>calc([{id:'a'},{id:'a'}])),
()=>assert.ok(has(calc(p(0,17),{}, {custom:[{id:'custom:test',tr:'Özel',en:'Custom',angle:17,orbMinutes:0}]}),'custom:test')),
()=>assert.ok(has(calc(p(0,360/7),{enabledAspects:{septile:true},aspects:{septile:0}}),'septile')),
()=>assert.equal(calc([{id:'a',longitude:null},{id:'b',longitude:0}]).length,0),
()=>assert.ok(!has(calc(p(0,92),{pairs:{[pairKey('a','b')]:{aspects:{square:60}}}}),'square'))
];
for(const t of tests)t();console.log(`${tests.length}/${tests.length} PASS`);
