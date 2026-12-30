// The scan checkpoint is separate from the person archive and lesson preference.
// IndexedDB avoids the small localStorage quota for extended natal target scans.
const name='anova-pro-scan',store='checkpoint',key='current'
let opening
function database(){
 if(!opening)opening=new Promise((resolve,reject)=>{
  const req=indexedDB.open(name,1)
  req.onupgradeneeded=()=>req.result.createObjectStore(store)
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();opening=null};resolve(db)}
  req.onerror=()=>reject(req.error)
  req.onblocked=()=>reject(Error('Tarama kayıt veritabanı başka bir sayfada açık'))
 }).catch(e=>{opening=null;throw e})
 return opening
}
async function transaction(mode,operation){
 const db=await database()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(store,mode),req=operation(tx.objectStore(store))
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=tx.onerror=()=>reject(tx.error||req.error||Error('Tarama kaydı başarısız'))
 })
}
// Enqueue at call time, including across closed/reopened dialogs in this tab.
let pending=Promise.resolve()
function enqueue(mode,operation){
 const next=pending.then(()=>transaction(mode,operation))
 pending=next.catch(()=>{})
 return next
}
export const readCheckpoint=()=>enqueue('readonly',s=>s.get(key))
export const writeCheckpoint=job=>enqueue('readwrite',s=>s.put(job,key))
export const clearCheckpoint=()=>enqueue('readwrite',s=>s.delete(key))
