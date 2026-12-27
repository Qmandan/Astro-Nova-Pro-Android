import assert from 'node:assert/strict';

import {
 createAsteroidStorage,
 ASTEROID_DB_NAME,
 ASTEROID_DB_VERSION
} from '../src/api/asteroid-storage.mjs';

import {
 createAsteroidRegistry
} from '../src/api/asteroid-registry.mjs';

const data=new Map();
let failWrite=false;
let closed=0;
let created=false;

const fakeDB={
 objectStoreNames:{
  contains:name=>created&&name==='registry'
 },

 createObjectStore(name){
  assert.equal(name,'registry');
  created=true;
 },

 close(){
  closed++;
 },

 transaction(name,mode){
  assert.equal(name,'registry');

  const tx={
   abort(){
    queueMicrotask(()=>tx.onabort?.());
   },

   objectStore(){
    return {
     get(key){
      const req={};

      queueMicrotask(()=>{
       req.result=data.get(key);
       req.onsuccess?.();
       tx.oncomplete?.();
      });

      return req;
     },

     put(value,key){
      assert.equal(mode,'readwrite');

      const req={};

      queueMicrotask(()=>{
       if(failWrite){
        tx.error=new Error('Write failed');
        tx.onabort?.();
        return;
       }

       data.set(key,value);
       req.result=key;
       req.onsuccess?.();
       tx.oncomplete?.();
      });

      return req;
     }
    };
   }
  };

  return tx;
 }
};

const fakeIndexedDB={
 open(name,version){
  assert.equal(name,ASTEROID_DB_NAME);
  assert.equal(version,ASTEROID_DB_VERSION);

  const req={result:fakeDB};

  queueMicrotask(()=>{
   if(!created)req.onupgradeneeded?.();
   req.onsuccess?.();
  });

  return req;
 }
};

let storage=createAsteroidStorage(
 fakeIndexedDB
);

assert.equal(
 (await storage.load()).list().length,0
);

const registry=createAsteroidRegistry([
 {id:2575,name:'Bulgaria'},
 {id:7696,name:'Liebe'},
 {id:5361,name:'Goncharov'}
]);

await storage.save(registry);
await storage.close();

assert.equal(closed,1);

storage=createAsteroidStorage(
 fakeIndexedDB
);

const restored=await storage.load();

assert.deepEqual(
 restored.list(),registry.list()
);

assert.equal(
 restored.search('liebe')[0].id,7696
);

restored.remove(2575);

failWrite=true;

await assert.rejects(
 storage.save(restored),
 /Write failed/
);

assert.equal(
 (await storage.load()).has(2575),true
);

failWrite=false;

await storage.save(restored);

assert.equal(
 (await storage.load()).has(2575),false
);

await assert.rejects(
 createAsteroidStorage(null).load(),
 /IndexedDB unavailable/
);

await storage.close();

console.log('CLEAN-18D-04D3B2 PASS');
