import assert from 'node:assert/strict';

import {
 restoreAsteroidEphemeris
} from '../src/api/asteroid-ephemeris-restore.mjs';

const encoder=new TextEncoder();
const records=new Map();

function add(id,short=true){
 const name='se'+String(id).padStart(5,'0')
  +(short?'s':'')+'.se1';

 records.set(name,{
  id,
  name,
  bytes:encoder.encode('Swiss '+name)
 });

 return name;
}

add(2575);
add(7696);
add(5361);
add(223);
add(8648);
add(818);
add(523);
add(2060);
add(7696,false);

const storage={
 async list(){
  return [...records.values()].map(
   ({id,name})=>({id,name})
  );
 },

 async load(name){
  return records.get(name)||null;
 }
};

const installed=new Set();

let checks=0;

const options={
 storage,

 async install(meta){
  installed.add(meta.name);
 },

 async verify(meta){
  if(meta.id===5361)return null;

  return {
   name:String(meta.id),
   longitude:meta.id%360
  };
 },

 async uninstall(meta){
  installed.delete(meta.name);
 }
};

let report=await restoreAsteroidEphemeris(options);

assert.equal(report.loaded.length,7);
assert.equal(report.failed.length,1);
assert.equal(report.skipped.length,1);
assert.equal(installed.size,7);

assert.ok(!installed.has('se05361s.se1'));

checks+=5;

installed.clear();

report=await restoreAsteroidEphemeris({
 ...options,
 maxFiles:2
});

assert.equal(report.loaded.length,2);
assert.equal(report.skipped.length,7);
assert.equal(installed.size,2);

checks+=3;

installed.clear();

report=await restoreAsteroidEphemeris({
 ...options,
 excludedIds:[2575,7696]
});

assert.ok(
 !report.loaded.some(
  r=>[2575,7696].includes(r.id)
 )
);

assert.equal(report.loaded.length,5);

checks+=2;

installed.clear();

report=await restoreAsteroidEphemeris({
 ...options,
 async install(meta){
  installed.add(meta.name);
  throw Error('Installation failed');
 }
});

assert.equal(report.loaded.length,0);
assert.equal(report.failed.length,9);
assert.equal(installed.size,0);

checks+=3;

installed.clear();

report=await restoreAsteroidEphemeris({
 ...options,
 async uninstall(){
  throw Error('Cleanup failed');
 }
});

assert.equal(report.aborted,true);
assert.ok(report.failed[0].cleanupError);

checks+=2;

await assert.rejects(
 restoreAsteroidEphemeris({
  ...options,
  maxFiles:-1
 })
);

checks++;

console.log('CLEAN-18D-04D4D1 PASS:',checks);
