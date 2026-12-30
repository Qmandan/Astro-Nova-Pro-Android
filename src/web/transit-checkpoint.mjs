// One transaction per completed mover/target pair. A partial pair is replayed.
let queue=Promise.resolve();
function transact(work){
 const result=queue.then(()=>new Promise((resolve,reject)=>{
  const request=indexedDB.open('anova-transit-v1',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('pairs');
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('pairs','readwrite');
   const read=work(tx.objectStore('pairs'));
   tx.onabort=()=>{db.close();reject(tx.error||Error('Kayıt işlemi yarıda kaldı'));};
   tx.oncomplete=()=>{db.close();resolve(read?.result);};
  };
 }));
 queue=result.catch(()=>{});
 return result;
}
export const forgetTransit=()=>transact(store=>store.clear());
export const saveTransit=(key,pair,rows)=>transact(store=>{
 store.put({key,pair},0);
 store.put({pair,rows},pair);
});
export async function readTransit(){
 const [meta,...parts]=await transact(store=>store.getAll());
 if(!meta)return null;
 if(parts.length!==meta.pair||parts.some((p,i)=>p.pair!==i+1))throw Error('Eksik tarama kaydı');
 return {...meta,rows:parts.flatMap(p=>p.rows)};
}
