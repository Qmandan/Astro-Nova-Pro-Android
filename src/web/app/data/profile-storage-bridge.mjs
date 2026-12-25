import {openIndexedProfileStore} from './indexed-profile-store.mjs';
export const profileKeys=['anCases','anRuns','anDesignGroups','anpPeopleGroupsV1','anpPeopleSlotsV1'];
// Eski eşzamanlı arayüz için bellek görünümü; kalıcı kayıt IndexedDB işleminde.
export async function createProfileStorage(legacy,{open=openIndexedProfileStore,onError=console.error}={}){
 const db=await open(), values=new Map(), migration={};
 for(const key of profileKeys){let value=await db.getItem(key);if(value===null){value=legacy.getItem(key);if(value!==null)migration[key]=value;}if(value!==null)values.set(key,value);}
 if(Object.keys(migration).length)await db.writeBatch(migration);
 for(const key of profileKeys)if(values.has(key))try{legacy.removeItem(key)}catch(e){onError(e)}
 let pending={}, scheduled=false, chain=Promise.resolve(), failure=null;
 function flush(){scheduled=false;const batch=pending;pending={};if(Object.keys(batch).length)chain=chain.then(()=>db.writeBatch(batch)).catch(e=>{failure=e;onError(e)});return chain;}
 function write(key,value){if(failure)throw failure;if(value===null)values.delete(key);else values.set(key,value);pending[key]=value;if(!scheduled){scheduled=true;queueMicrotask(flush);}}
 const api={getItem:key=>profileKeys.includes(key)?values.get(key)??null:legacy.getItem(key),setItem:(key,value)=>profileKeys.includes(key)?write(key,String(value)):legacy.setItem(key,value),removeItem:key=>profileKeys.includes(key)?write(key,null):legacy.removeItem(key)};
 return {storage:new Proxy(api,{get:(target,key)=>key in target?target[key]:api.getItem(key)??undefined,set:(_,key,value)=>{api.setItem(key,value);return true;}}),flush:async()=>{await flush();if(failure)throw failure;}};
}
