import {
 validateAsteroidFile
} from './asteroid-ephemeris.mjs';

export const EPHEMERIS_DB_NAME=
 'AstroNovaAsteroidEphemeris';

export const EPHEMERIS_DB_VERSION=1;

const STORE='files';

export function createAsteroidEphemerisStorage(
 indexedDB=globalThis.indexedDB
){
 let connection=null;

 function open(){
  if(connection)return connection;

  if(!indexedDB)
   return Promise.reject(
    Error('IndexedDB unavailable')
   );

  connection=new Promise((resolve,reject)=>{
   const req=indexedDB.open(
    EPHEMERIS_DB_NAME,
    EPHEMERIS_DB_VERSION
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
    Error('Ephemeris database blocked')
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
    tx.error||Error('Ephemeris storage error')
   );

   tx.onabort=()=>reject(
    tx.error||Error('Ephemeris storage aborted')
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

 function check(name,bytes){
  const meta=validateAsteroidFile(name,bytes);

  if(!meta.ok)
   throw Error('Invalid ephemeris: '+meta.reason);

  return meta;
 }

 return {
  async save(name,bytes){
   const meta=check(name,bytes);

   const record={
    version:1,
    id:meta.id,
    name:meta.name,
    size:meta.size,
    bytes:bytes.slice(),
    savedAt:Date.now()
   };

   await transaction(
    'readwrite',
    store=>store.put(record,meta.name)
   );

   return meta;
  },

  async load(name){
   const record=await transaction(
    'readonly',
    store=>store.get(String(name).toLowerCase())
   );

   if(record===undefined)return null;

   const meta=check(record.name,record.bytes);

   if(record.version!==1||
      record.id!==meta.id||
      record.size!==meta.size)
    throw Error('Corrupt ephemeris record');

   return {
    ...record,
    bytes:record.bytes.slice()
   };
  },

  async list(){
   const records=await transaction(
    'readonly',
    store=>store.getAll()
   );

   return records.map(r=>({
    id:r.id,
    name:r.name,
    size:r.size,
    savedAt:r.savedAt
   })).sort((a,b)=>
    a.id-b.id||a.name.localeCompare(b.name)
   );
  },

  async remove(name){
   await transaction(
    'readwrite',
    store=>store.delete(
     String(name).toLowerCase()
    )
   );
  },

  async usage(){
   const records=await this.list();

   return {
    files:records.length,
    bytes:records.reduce(
     (sum,r)=>sum+r.size,0
    )
   };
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
