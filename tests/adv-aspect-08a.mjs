import assert from 'node:assert/strict';
import {
 adaptAspectPoints,
 calculateSelectedAspects
} from '../src/api/aspect-point-adapter.mjs';

const base=[
 {id:'sun',longitude:0,declination:10},
 {id:'moon',longitude:90,declination:-10}
];

const indicators=[
 {key:'minor:juno',name:'Juno',x:120},
 {key:'minor:vesta',name:'Vesta',x:180},
 {key:'missing',x:null}
];

const result=calculateSelectedAspects(base,indicators);

assert.equal(result.points.length,4);
assert.deepEqual(result.unavailable,['missing']);

const has=(r,a,b,type)=>r.aspects.some(
 x=>x.aspectId===type&&
 ((x.a===a&&x.b===b)||(x.a===b&&x.b===a))
);

assert.ok(has(result,'sun','minor:juno','trine'));
assert.ok(has(result,'sun','minor:vesta','opposition'));
assert.ok(has(result,'minor:juno','minor:vesta','sextile'));

const removed=calculateSelectedAspects(base,[]);
assert.ok(!removed.aspects.some(
 x=>x.a==='minor:juno'||x.b==='minor:juno'
));

const disabled=calculateSelectedAspects(base,indicators,{
 bodies:{'minor:juno':{analyze:false}}
});

assert.ok(!disabled.aspects.some(
 x=>x.a==='minor:juno'||x.b==='minor:juno'
));

const many=Array.from({length:88},(_,i)=>({
 key:'minor:'+i,x:i*4
}));

assert.equal(adaptAspectPoints(base,many).points.length,90);

assert.equal(adaptAspectPoints([
 {id:'negative',longitude:-10}
]).points[0].longitude,350);

assert.equal(adaptAspectPoints([
 {id:'zero',longitude:0}
]).points[0].longitude,0);

assert.throws(()=>adaptAspectPoints([
 {id:'sun',longitude:0},
 {id:'sun',longitude:10}
]));

const dec=calculateSelectedAspects(base,[],{
 enabledAspects:{contraparallel:true}
});

assert.ok(has(dec,'sun','moon','contraparallel'));

const strict=calculateSelectedAspects(
 [{id:'sun',longitude:0}],
 [{key:'minor:juno',x:121}],
 {bodies:{'minor:juno':{orbMinutes:30}}}
);

assert.ok(!has(strict,'sun','minor:juno','trine'));

console.log('ADV-ASPECT-08A PASS: all adapter assertions');
