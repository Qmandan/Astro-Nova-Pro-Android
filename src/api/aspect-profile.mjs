// Dedicated profile storage; never touches person records.
import {validateProfileTransfer} from './aspect-profile-transfer.mjs';
const clone = x => JSON.parse(JSON.stringify(x));
const fresh = () => ({version:1,active:'default',profiles:[{id:'default',name:'Standart',policy:{},custom:[]}]});
function validate(p){
 if(!p||typeof p.id!=='string'||
    !p.id.trim()||
    typeof p.name!=='string'||
    !p.name.trim()||
    !p.policy||
    typeof p.policy!=='object'||
    Array.isArray(p.policy)||
    !Array.isArray(p.custom))
  throw new TypeError('Invalid profile');

 return validateProfileTransfer(
  JSON.stringify({
   version:1,
   profile:p
  })
 ).profile;
}
export function createProfileStore(adapter){
 let queue=Promise.resolve();
 const run=fn=>{const job=queue.then(fn);queue=job.catch(()=>{});return job;};
 async function read(){const s=await adapter.read();if(s==null)return fresh();if(s.version!==1||!Array.isArray(s.profiles))throw new Error('Unsupported profile storage');s.profiles.forEach(validate);if(new Set(s.profiles.map(p=>p.id)).size!==s.profiles.length||!s.profiles.some(p=>p.id==='default')||!s.profiles.some(p=>p.id===s.active))throw new Error('Invalid profile state');return clone(s);}
 const mutate=fn=>run(async()=>{const s=await read();fn(s);await adapter.write(clone(s));return clone(s);});
 return Object.freeze({list:()=>run(read),save:p=>mutate(s=>{p=validate(p);const i=s.profiles.findIndex(x=>x.id===p.id);if(i<0)s.profiles.push(p);else s.profiles[i]=p;}),activate:id=>mutate(s=>{if(!s.profiles.some(p=>p.id===id))throw new Error('Unknown profile');s.active=id;}),duplicate:(id,newId,name)=>mutate(s=>{const p=s.profiles.find(p=>p.id===id);if(!p||s.profiles.some(p=>p.id===newId))throw new Error('Invalid duplicate');s.profiles.push(validate({...p,id:newId,name}));}),remove:id=>mutate(s=>{if(id==='default')throw new Error('Default protected');s.profiles=s.profiles.filter(p=>p.id!==id);if(s.active===id)s.active='default';}),reset:()=>mutate(s=>{s.profiles[s.profiles.findIndex(p=>p.id==='default')]=fresh().profiles[0];s.active='default';}),exportProfile:id=>run(async()=>{const p=(await read()).profiles.find(p=>p.id===id);if(!p)throw new Error('Unknown profile');return JSON.stringify({version:1,profile:p});}),importProfile:(json,id)=>mutate(s=>{const x=validateProfileTransfer(json);if(x.version!==1||s.profiles.some(p=>p.id===id))throw new Error('Invalid import or duplicate ID');s.profiles.push(validate({...x.profile,id}));})});
}
export async function openAspectProfileAdapter(factory=globalThis.indexedDB){
 if(!factory)throw new Error('IndexedDB unavailable');
 const db=await new Promise((resolve,reject)=>{const r=factory.open('anp-aspect-profiles',1);r.onupgradeneeded=()=>r.result.createObjectStore('settings');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Database blocked'));});
 db.onversionchange=()=>db.close();
 function tx(mode,value){return new Promise((resolve,reject)=>{const t=db.transaction('settings',mode),s=t.objectStore('settings'),r=mode==='readonly'?s.get('profiles'):s.put(value,'profiles');t.oncomplete=()=>resolve(r.result);t.onabort=t.onerror=()=>reject(t.error||r.error);});}
 return {read:()=>tx('readonly'),write:v=>tx('readwrite',v),close:()=>db.close()};
}
