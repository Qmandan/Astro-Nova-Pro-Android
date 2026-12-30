import {openIndexedProfileStore} from './indexed-profile-store.mjs';
export const profileKeys=['anCases','anRuns','anDesignGroups','anpPeopleGroupsV1','anpPeopleSlotsV1'];
// Eski eşzamanlı arayüz için bellek görünümü; kalıcı kayıt IndexedDB işleminde.
export async function createProfileStorage(legacy,{open=openIndexedProfileStore,onError=console.error}={}){
 const db=await open(), values=new Map(), migration={};
 const journal=k=>'anova.pending.v1.'+k;
 // Recover writes interrupted before IndexedDB committed, including deletions.
 const replay={};
 for(const key of profileKeys){
  const raw=legacy.getItem(journal(key));
  if(raw===null)continue;
  const value=JSON.parse(raw);
  if(value!==null&&typeof value!=='string')throw Error('Geçersiz kurtarma kaydı');
  replay[key]=value;
 }
 if(Object.keys(replay).length){
  await db.writeBatch(replay);
  for(const [key,value] of Object.entries(replay)){
   legacy.removeItem(key);
   if(legacy.getItem(journal(key))===JSON.stringify(value))legacy.removeItem(journal(key));
  }
 }
 for(const key of profileKeys){let value=await db.getItem(key);if(value===null){value=legacy.getItem(key);if(value!==null)migration[key]=value;}if(value!==null)values.set(key,value);}
 if(Object.keys(migration).length)await db.writeBatch(migration);
 for(const key of profileKeys)if(values.has(key))try{legacy.removeItem(key)}catch(e){onError(e)}
 let pending={}, scheduled=false, chain=Promise.resolve(), failure=null;
 function flush(){scheduled=false;const batch=pending;pending={};if(Object.keys(batch).length)chain=chain.then(async()=>{
  await db.writeBatch(batch);
  for(const [key,value] of Object.entries(batch)){
   if(legacy.getItem(journal(key))===JSON.stringify(value))legacy.removeItem(journal(key));
  }
 }).catch(e=>{failure=e;onError(e)});return chain;}
 function write(key,value){if(failure)throw failure;
 try{legacy.setItem(journal(key),JSON.stringify(value));}
 catch(error){
  // Large archives can exceed the synchronous quota. Keep IndexedDB usable.
  legacy.removeItem(journal(key));onError(error);
 }
 if(value===null)values.delete(key);else values.set(key,value);pending[key]=value;if(!scheduled){scheduled=true;queueMicrotask(flush);}}
 const api={getItem:key=>profileKeys.includes(key)?values.get(key)??null:legacy.getItem(key),setItem:(key,value)=>profileKeys.includes(key)?write(key,String(value)):legacy.setItem(key,value),removeItem:key=>profileKeys.includes(key)?write(key,null):legacy.removeItem(key)};
 return {storage:new Proxy(api,{get:(target,key)=>key in target?target[key]:api.getItem(key)??undefined,set:(_,key,value)=>{api.setItem(key,value);return true;}}),flush:async()=>{await flush();if(failure)throw failure;}};
}
