import assert from 'node:assert/strict';

import {
 createAsteroidRegistry,
 restoreAsteroidRegistry,
 normalizeAsteroid
} from '../src/api/asteroid-registry.mjs';

const registry=createAsteroidRegistry();

const examples=[
 {id:2575,name:'Bulgaria'},
 {id:7696,name:'Liebe'},
 {id:5361,name:'Goncharov'}
];

let checks=0;

for(const item of examples){
 assert.equal(registry.add(item),true);
 assert.equal(registry.add(item),false);
 assert.deepEqual(registry.get(item.id),item);
 assert.equal(registry.has(item.id),true);
 checks+=4;
}

assert.equal(registry.search('liebe')[0].id,7696);
assert.equal(registry.search('2575')[0].name,'Bulgaria');
assert.equal(registry.search('GONCHAROV').length,1);
assert.equal(registry.search('missing').length,0);
checks+=4;

for(let id=100000;id<110000;id++){
 const record={id,name:'Test '+id};

 assert.equal(registry.add(record),true);
 assert.deepEqual(registry.get(id),record);
 assert.equal(registry.add(record),false);
 checks+=3;
}

const restored=restoreAsteroidRegistry(
 registry.serialize()
);

assert.deepEqual(restored.list(),registry.list());
assert.equal(restored.list().length,10003);
checks+=2;

const copy=restored.get(2575);
copy.name='Changed';

assert.equal(restored.get(2575).name,'Bulgaria');
assert.equal(restored.remove(2575),true);
assert.equal(restored.has(2575),false);
assert.equal(registry.has(2575),true);
checks+=4;

for(const id of [
 0,-1,1.5,NaN,Infinity,'','abc','1e3'
]){
 assert.throws(()=>normalizeAsteroid({
  id,name:'Test'
 }));
 checks++;
}

for(const raw of [
 '{}','null','invalid',
 '{"version":2,"records":[]}',
 '{"version":1,"records":null}'
]){
 assert.throws(()=>restoreAsteroidRegistry(raw));
 checks++;
}

console.log('CLEAN-18D-04D3B PASS:',checks);
