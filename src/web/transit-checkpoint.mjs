// One transaction per completed mover/target pair. A partial pair is replayed.
let queue=Promise.resolve();
function transact(work){
 const result=queue.then(()=>new Promise((resolve,reject)=>{
  const request=indexedDB.open('anova-transit-v1',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('pairs');
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('pairs','readwrite');
   let read,problem;
   const fail=e=>{problem=e;tx.abort();};
   try{read=work(tx.objectStore('pairs'),fail);}catch(e){fail(e);}
   tx.onabort=()=>{db.close();reject(problem||tx.error||Error('Kayıt işlemi yarıda kaldı'));};
   tx.oncomplete=()=>{db.close();resolve(read?.result);};
  };
 }));
 queue=result.catch(()=>{});
 return result;
}
export const forgetTransit=()=>transact(store=>store.clear());
export const saveTransit=(key,pair,rows,replace=false)=>transact((store,fail)=>{
 const prior=store.get(0);
 prior.onsuccess=()=>{
  try{
   const meta=prior.result;
   if(replace&&pair===1)store.clear();
   else if(meta?meta.key!==key||meta.pair+1!==pair:pair!==1)
    return fail(Error('Eksik veya başka bir oturumda değiştirilmiş tarama kaydı'));
   store.put({key,pair},0);
   store.put({pair,rows},pair);
  }catch(e){fail(e);}
 };
});
export async function readTransit(){
 const [meta,...parts]=await transact(store=>store.getAll());
 if(!meta)return null;
 if(parts.length!==meta.pair||parts.some((p,i)=>p.pair!==i+1))throw Error('Eksik tarama kaydı');
 return {...meta,rows:parts.flatMap(p=>p.rows)};
}
