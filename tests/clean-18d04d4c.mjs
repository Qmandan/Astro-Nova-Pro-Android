import assert from 'node:assert/strict';

import {
 createAsteroidEphemerisStorage
} from '../src/api/asteroid-ephemeris-storage.mjs';

const data=new Map();
let fail=false;

const fake={
 open(){
  const req={};

  queueMicrotask(()=>{
   req.result={
    objectStoreNames:{
     contains:()=>true
    },

    close(){},

    transaction(){
     const tx={};

     function request(operation){
      const r={};

      queueMicrotask(()=>{
       if(fail){
        fail=false;
        tx.error=Error('Write failure');
        tx.onerror?.();
        return;
       }

       r.result=operation();
       r.onsuccess?.();
       tx.oncomplete?.();
      });

      return r;
     }

     tx.objectStore=()=>({
      put:(v,k)=>request(()=>{
       data.set(k,structuredClone(v));
       return k;
      }),

      get:k=>request(()=>
       structuredClone(data.get(k))
      ),

      getAll:()=>request(()=>
       structuredClone([...data.values()])
      ),

      delete:k=>request(()=>data.delete(k))
     });

     tx.abort=()=>tx.onabort?.();

     return tx;
    }
   };

   req.onsuccess?.();
  });

  return req;
 }
};

const storage=createAsteroidEphemerisStorage(fake);
const encoder=new TextEncoder();

const refs=[2575,7696,5361,2060,223,8648,818,523];

let checks=0;
let total=0;

for(const id of refs){
 const name='se'+String(id).padStart(5,'0')+'s.se1';
 const bytes=encoder.encode('Swiss Ephemeris '+name);

 await storage.save(name,bytes);

 const saved=await storage.load(name);

 assert.equal(saved.id,id);
 assert.deepEqual(saved.bytes,bytes);
 assert.equal(saved.size,bytes.length);

 total+=bytes.length;
 checks+=3;
}

assert.equal((await storage.list()).length,8);

assert.deepEqual(await storage.usage(),{
 files:8,
 bytes:total
});

checks+=2;

await storage.close();

const reopened=createAsteroidEphemerisStorage(fake);

assert.equal(
 (await reopened.load('se07696s.se1')).id,
 7696
);

checks++;

await assert.rejects(
 reopened.save('invalid.se1',new Uint8Array(20))
);

checks++;

const original=await reopened.load('se07696s.se1');

fail=true;

await assert.rejects(
 reopened.save(
  original.name,
  encoder.encode(original.name+' changed')
 )
);

assert.deepEqual(
 (await reopened.load(original.name)).bytes,
 original.bytes
);

checks+=2;

await reopened.remove('se07696s.se1');

assert.equal(
 await reopened.load('se07696s.se1'),
 null
);

assert.equal((await reopened.list()).length,7);

checks+=2;

await reopened.close();

console.log('CLEAN-18D-04D4C PASS:',checks);
