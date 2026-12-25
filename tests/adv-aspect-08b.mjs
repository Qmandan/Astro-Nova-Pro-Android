import assert from 'node:assert/strict';
import {
 selectedIndicatorAspects
} from '../src/api/ring-data.mjs';

const base=[
 {key:'base:0',name:'Sun',x:0},
 {key:'base:1',name:'Moon',x:90}
];

const juno={
 key:'minor:Juno',name:'Juno',x:120,extra:true
};
const vesta={
 key:'minor:Vesta',name:'Vesta',x:180,extra:true
};

const run=(extras,orb=3)=>
 selectedIndicatorAspects(base,extras,orb);

assert.equal(run([]).length,0);

const first=run([juno]);
assert.ok(first.some(r=>r.angle===120));

const both=run([juno,vesta]);
assert.ok(both.some(r=>
 r.a.key===juno.key&&
 r.b.key===vesta.key&&r.angle===60
));

assert.ok(!run([vesta]).some(r=>
 r.a.key===juno.key||r.b.key===juno.key
));

const star={
 key:'star:Regulus',x:120,extra:true
};
assert.equal(run([star]).length,0);

assert.ok(run([{...star,x:0.9}]).some(
 r=>r.angle===0
));

assert.equal(run([{...star,x:1.1}]).length,0);

assert.equal(run([{...juno,x:null}]).length,0);

const many=Array.from({length:88},(_,i)=>({
 key:'minor:'+i,x:i*4,extra:true
}));

assert.ok(run(many).some(r=>
 r.a.key==='minor:87'||r.b.key==='minor:87'
));

console.log('ADV-ASPECT-08B PASS');
