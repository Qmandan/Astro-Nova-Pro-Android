import assert from 'node:assert/strict';

import {
 asteroidSymbolism,
 createSymbolismCatalog
} from '../src/api/asteroid-symbolism.mjs';

const expected=[
 [1,'Ceres'],
 [2,'Pallas'],
 [3,'Juno'],
 [4,'Vesta'],
 [5,'Astraea'],
 [10,'Hygiea'],
 [16,'Psyche'],
 [433,'Eros'],
 [1181,'Lilith'],
 [2060,'Chiron']
];

assert.equal(asteroidSymbolism.size,10);

let checks=0;

for(const [id,name] of expected){
 const rows=asteroidSymbolism.get(id);

 assert.equal(rows.length,1);

 const r=rows[0];

 assert.equal(r.mpc,id);
 assert.equal(r.name,name);
 assert.equal(r.type,'sourced');
 assert.equal(r.author,'Martha Lang-Wescott');

 for(const key of [
  'tr','en','source','reference'
 ]){
  assert.ok(r[key].trim());
  checks++;
 }

 assert.deepEqual(
  asteroidSymbolism.get(String(id)),
  rows
 );

 checks+=6;
}

for(const id of [
 2575,7696,5361,223,8648,818,523
]){
 assert.deepEqual(
  asteroidSymbolism.get(id),[]
 );
 checks++;
}

const reversed=createSymbolismCatalog(
 asteroidSymbolism.list().reverse()
);

for(const [id] of expected){
 assert.deepEqual(
  reversed.get(id),
  asteroidSymbolism.get(id)
 );
 checks++;
}

console.log('Catalog records:',10);
console.log('Checks:',checks);
console.log('CLEAN-18D-04D7H3 PASS');
