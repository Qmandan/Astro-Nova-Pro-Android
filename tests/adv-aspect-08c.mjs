import assert from 'node:assert/strict';
import {
 prepareMainAspects
} from '../src/api/ring-data.mjs';

const a2=[[0],[60],[90],[120],[180]];
const V={aspect:true,orb:3};

const natal=(view=V)=>
 prepareMainAspects({
  a2,b:a2,same:true,
  list:[0,1,2,3,4],
  dial:false,V:view
 });

const rows=natal();

for(const angle of [60,90,120,180]){
 assert.ok(rows.some(r=>r.angle===angle));
}

assert.ok(!natal({...V,a90:false})
 .some(r=>r.angle===90));

assert.equal(natal({...V,aspect:false}).length,0);

assert.ok(!rows.some(r=>r.x===r.y));

const cross=prepareMainAspects({
 a2:[[0],[30]],
 b:[[60],[120]],
 same:false,
 list:[0,1],
 dial:false,V
});

assert.equal(cross.length,3);
assert.ok(cross.every(r=>[0,30].includes(r.x)));
assert.ok(cross.every(r=>[60,120].includes(r.y)));

const wrap=prepareMainAspects({
 a2:[[350],[50]],
 b:[[350],[50]],
 same:true,list:[0,1],
 dial:false,V
});

assert.equal(wrap.length,1);
assert.equal(wrap[0].angle,60);

const missing=prepareMainAspects({
 a2:[[0],null,[90]],
 b:[[0],null,[90]],
 same:true,list:[0,1,2],
 dial:false,V
});

assert.equal(missing.length,1);

console.log('ADV-ASPECT-08C PASS');
