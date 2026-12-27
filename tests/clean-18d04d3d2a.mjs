import assert from 'node:assert/strict';

import {
 createAsteroidLibrary
} from '../src/api/asteroid-library.mjs';

import {
 createAsteroidRegistry,
 restoreAsteroidRegistry
} from '../src/api/asteroid-registry.mjs';

let raw=createAsteroidRegistry().serialize();
let fail=false;

const storage={
 async load(){
  return restoreAsteroidRegistry(raw);
 },

 async save(registry){
  await new Promise(r=>setTimeout(r,1));

  if(fail)
   throw Error('Storage write failed');

  raw=registry.serialize();
 }
};

let library=createAsteroidLibrary(storage);

const records=[
 {id:2575,name:'Bulgaria'},
 {id:7696,name:'Liebe'},
 {id:5361,name:'Goncharov'},
 {id:818,name:'Kapteynia'},
 {id:523,name:'Ada'},
 {id:223,name:'Rosa'},
 {id:8648,name:'Salix'}
];

assert.deepEqual(
 await Promise.all(
  records.map(v=>library.add(v))
 ),
 records.map(()=>true)
);

assert.equal(
 (await library.list()).length,7
);

assert.equal(
 await library.add(records[0]),false
);

library=createAsteroidLibrary(storage);

assert.equal(
 (await library.list()).length,7
);

assert.equal(await library.has(7696),true);

fail=true;

await assert.rejects(
 library.remove(7696),
 /Storage write failed/
);

assert.equal(await library.has(7696),true);

fail=false;

assert.equal(
 await library.remove(7696),true
);

assert.equal(await library.has(7696),false);

assert.equal(
 await library.remove(7696),false
);

await assert.rejects(
 library.add({id:-1,name:'Invalid'})
);

assert.equal(
 (await library.list()).length,6
);

const bulk=Array.from(
 {length:200},
 (_,i)=>({
  id:900000+i,
  name:'Synthetic '+i
 })
);

await Promise.all(
 bulk.map(v=>library.add(v))
);

assert.equal(
 (await library.list()).length,206
);

const duplicates=await Promise.all(
 Array.from({length:20},()=>
  library.add({
   id:999999,
   name:'Duplicate test'
  })
 )
);

assert.equal(
 duplicates.filter(Boolean).length,1
);

assert.equal(
 (await library.list()).length,207
);

console.log('Concurrent additions PASS');
console.log('Duplicate prevention PASS');
console.log('Storage failure recovery PASS');
console.log('Registry restoration PASS');
console.log('CLEAN-18D-04D3D2A PASS');
