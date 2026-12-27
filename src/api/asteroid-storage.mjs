import {
 createAsteroidRegistry,
 restoreAsteroidRegistry
} from './asteroid-registry.mjs';

export const ASTEROID_DB_NAME=
 'AstroNovaAsteroids';

export const ASTEROID_DB_VERSION=1;

const STORE='registry';
const KEY='custom-asteroids';

export function createAsteroidStorage(
 indexedDB=globalThis.indexedDB
){
 let connection=null;

 function open(){
  if(connection)return connection;

  if(!indexedDB)
   return Promise.reject(
    new Error('IndexedDB unavailable')
   );

  connection=new Promise((resolve,reject)=>{
   const req=indexedDB.open(
    ASTEROID_DB_NAME,
    ASTEROID_DB_VERSION
   );

   req.onupgradeneeded=()=>{
    const db=req.result;

    if(!db.objectStoreNames.contains(STORE))
     db.createObjectStore(STORE);
   };

   req.onsuccess=()=>{
    const db=req.result;

    db.onversionchange=()=>{
     db.close();
     connection=null;
    };

    resolve(db);
   };

   req.onerror=()=>reject(req.error);

   req.onblocked=()=>reject(
    new Error('Asteroid database blocked')
   );
  }).catch(error=>{
   connection=null;
   throw error;
  });

  return connection;
 }

 async function transaction(mode,operation){
  const db=await open();

  return new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,mode);
   const store=tx.objectStore(STORE);

   let result;

   tx.oncomplete=()=>resolve(result);

   tx.onerror=()=>reject(
    tx.error||new Error('Storage error')
   );

   tx.onabort=()=>reject(
    tx.error||new Error('Storage aborted')
   );

   try{
    const req=operation(store);

    req.onsuccess=()=>{
     result=req.result;
    };

    req.onerror=()=>reject(req.error);

   }catch(error){
    tx.abort();
    reject(error);
   }
  });
 }

 return {
  async load(){
   const raw=await transaction(
    'readonly',
    store=>store.get(KEY)
   );

   return raw===undefined
    ?createAsteroidRegistry()
    :restoreAsteroidRegistry(raw);
  },

  async save(registry){
   const raw=registry.serialize();

   // Validate before writing.
   restoreAsteroidRegistry(raw);

   await transaction(
    'readwrite',
    store=>store.put(raw,KEY)
   );
  },

  async close(){
   const pending=connection;
   connection=null;

   if(pending){
    const db=await pending;
    db.close();
   }
  }
 };
}
