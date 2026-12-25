// Kişi arşivi için bağımsız IndexedDB bağlantısı. Arayüzden bağımsızdır.
export function openIndexedProfileStore(factory=globalThis.indexedDB){
 return new Promise((resolve,reject)=>{
  if(!factory){reject(new Error('IndexedDB kullanılamıyor'));return;}
  const request=factory.open('AstroNovaProfiles',1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('records'))db.createObjectStore('records');};
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error('Veritabanı başka bir oturumda açık'));
  request.onsuccess=()=>{
   const db=request.result;db.onversionchange=()=>db.close();
   const execute=(mode,work)=>new Promise((ok,fail)=>{
    const tx=db.transaction('records',mode);let result;
    tx.oncomplete=()=>ok(result);tx.onabort=tx.onerror=()=>fail(tx.error||new Error('Kayıt işlemi başarısız'));
    try{work(tx.objectStore('records'),v=>{result=v;});}catch(e){tx.abort();fail(e);}
   });
   resolve(Object.freeze({
    getItem:key=>execute('readonly',(store,set)=>{const r=store.get(key);r.onsuccess=()=>set(r.result??null);}),
    setItem:(key,value)=>execute('readwrite',store=>{if(typeof value!=='string')throw new TypeError('Metin bekleniyor');store.put(value,key);}),
    removeItem:key=>execute('readwrite',store=>store.delete(key)),
    writeBatch:changes=>execute('readwrite',store=>{for(const [key,value] of Object.entries(changes)){if(value===null)store.delete(key);else{if(typeof value!=='string')throw new TypeError('Metin bekleniyor');store.put(value,key);}}}),
    close:()=>db.close()
   }));
  };
 });
}
