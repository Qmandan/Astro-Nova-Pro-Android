import assert from 'node:assert/strict';

import {
 createSymbolismCatalog,
 asteroidSymbolism
} from '../src/api/asteroid-symbolism.mjs';

assert.equal(asteroidSymbolism.size,1);

const juno=asteroidSymbolism.get(3)[0];

assert.equal(juno.name,'Juno');
assert.equal(juno.type,'sourced');

assert.deepEqual(
 asteroidSymbolism.get('00003'),
 asteroidSymbolism.get(3)
);

assert.deepEqual(
 asteroidSymbolism.get(7696),[]
);

assert.throws(()=>asteroidSymbolism.get(-1));
assert.throws(()=>asteroidSymbolism.get(null));
assert.throws(()=>asteroidSymbolism.get('Juno'));
assert.throws(()=>asteroidSymbolism.get(1.5));

assert.throws(()=>createSymbolismCatalog([
 juno,juno
]));

assert.throws(()=>createSymbolismCatalog([
 {...juno,reference:''}
]));

const personal={
 id:'personal-liebe',
 mpc:7696,
 name:'Liebe',
 type:'personal',
 tr:'Sevgi',
 en:'Love'
};

for(const records of [
 [juno,personal],
 [personal,juno]
]){
 const catalog=
  createSymbolismCatalog(records);

 assert.equal(catalog.size,2);

 assert.equal(
  catalog.get(3)[0].type,
  'sourced'
 );

 assert.equal(
  catalog.get(7696)[0].type,
  'personal'
 );

 const copy=catalog.get(3);
 copy[0].tr='Changed';

 assert.equal(
  catalog.get(3)[0].tr,
  juno.tr
 );
}

console.log(
 'CLEAN-18D-04D7H1 PASS'
);
