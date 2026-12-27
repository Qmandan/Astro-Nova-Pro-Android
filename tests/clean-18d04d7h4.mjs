import assert from 'node:assert/strict';

import {
 planetSymbolism,
 createPlanetSymbolism
} from '../src/api/planet-symbolism.mjs';

assert.equal(planetSymbolism.size,23);

const rows=planetSymbolism.list();

assert.equal(
 rows.filter(
  r=>r.type==='sourced'
 ).length,9
);

assert.equal(
 rows.filter(
  r=>r.type==='general-symbolism'
 ).length,14
);

for(const row of rows){
 assert.deepEqual(
  planetSymbolism.get(row.id),row
 );

 assert.ok(row.tr.trim());
 assert.ok(row.en.trim());

 if(row.type==='sourced'){
  assert.ok(row.author);
  assert.ok(row.source);
  assert.ok(row.reference);
 }
}

assert.equal(
 planetSymbolism.get('unknown'),null
);

assert.equal(
 planetSymbolism.get(3),null
);

assert.throws(
 ()=>createPlanetSymbolism([
  rows[0],rows[0]
 ])
);

assert.throws(
 ()=>createPlanetSymbolism([
  {...rows[0],tr:''}
 ])
);

assert.throws(
 ()=>createPlanetSymbolism([
  {
   ...planetSymbolism.get('cupido'),
   reference:''
  }
 ])
);

const copy=planetSymbolism.get('sun');
copy.tr='Changed';

assert.notEqual(
 planetSymbolism.get('sun').tr,
 copy.tr
);

const reverse=createPlanetSymbolism(
 [...rows].reverse()
);

for(const row of rows){
 assert.deepEqual(
  reverse.get(row.id),row
 );
}

console.log('Planet records:',rows.length);
console.log('CLEAN-18D-04D7H4 PASS');
