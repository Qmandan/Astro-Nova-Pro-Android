import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 asteroidSymbolism,
 createSymbolismCatalog
} from '../src/api/asteroid-symbolism.mjs';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'function stableAsteroidIds(){'
);

const end=source.indexOf(
 'function stableAsteroidSelected(',start
);

assert.ok(start>=0&&end>start);

const minorStart=source.indexOf(
 'var minorIds = ['
);

assert.ok(minorStart>=0);

const minorEnd=source.indexOf(
 '];',minorStart
);

assert.ok(minorEnd>minorStart);

const minorIds=vm.runInNewContext(
 source.slice(
  source.indexOf('[',minorStart),
  minorEnd+1
 )
);

const context=vm.createContext({
 minorIds,
 userBodies:[]
});

vm.runInContext(
 source.slice(start,end),
 context
);

const built=Array.from(
 context.stableAsteroidIds()
);

assert.equal(built[0],1);
assert.equal(built[1],2);
assert.equal(built[2],3);
assert.equal(built[3],4);
assert.equal(built[4],2060);
assert.equal(built[5],5145);

assert.equal(
 new Set(built).size,
 built.length
);

const juno=asteroidSymbolism.get(3)[0];

assert.equal(juno.name,'Juno');

const custom=[
 {id:2575,n:'Bulgaria'},
 {id:7696,n:'Liebe'},
 {id:5361,n:'Goncharov'},
 {id:223,n:'Rosa'},
 {id:8648,n:'Salix'},
 {id:818,n:'Kapteynia'},
 {id:523,n:'Ada'}
];

const catalog=createSymbolismCatalog([
 juno,
 {
  id:'test-personal-liebe',
  mpc:7696,
  name:'Liebe',
  type:'personal',
  tr:'Sevgi',
  en:'Love'
 }
]);

let checks=0;

for(let mask=0;mask<128;mask++){
 const selected=custom.filter(
  (_,i)=>mask&(1<<i)
 );

 for(const order of [
  selected,
  [...selected].reverse()
 ]){
  context.userBodies=order;

  const ids=Array.from(
   context.stableAsteroidIds()
  );

  assert.deepEqual(
   ids.slice(built.length),
   order.map(v=>v.id)
  );

  for(const id of ids){
   const rows=catalog.get(id);

   for(const row of rows)
    assert.equal(row.mpc,id);

   if(id===3)
    assert.equal(rows[0].name,'Juno');

   if(id===7696)
    assert.equal(rows[0].type,'personal');

   checks++;
  }
 }
}

console.log('Identity checks:',checks);
console.log('CLEAN-18D-04D7H2 PASS');
