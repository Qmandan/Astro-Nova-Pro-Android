// Synchronous storage port; native asynchronous stores need a hydrated adapter.
function createStorageService(port) {
 if (!port || ['getItem','setItem','removeItem'].some(k=>typeof port[k]!=='function')) throw new TypeError('Invalid storage port');
 const readRaw=key=>{const v=port.getItem(key);if(v!==null&&typeof v!=='string')throw new TypeError('Invalid storage value');return v;};
 const writeRaw=(key,value)=>{if(typeof value!=='string')throw new TypeError('Expected string');port.setItem(key,value);};
 return Object.freeze({readRaw,writeRaw,read(key,fallback=null){const v=readRaw(key);return v===null||v===''?fallback:JSON.parse(v);},write(key,value){writeRaw(key,JSON.stringify(value));},remove(key){port.removeItem(key);}});
}
function createMemoryStoragePort(initial={}) {
 const values=new Map(Object.entries(initial));
 return {getItem:k=>values.has(k)?values.get(k):null,setItem:(k,v)=>{values.set(k,v);},removeItem:k=>{values.delete(k);}};
}
function createProfileStorage(service){
 return Object.freeze({loadCases:()=>service.read('anCases',[]),saveCases:rows=>service.write('anCases',rows),loadRuns:()=>service.read('anRuns',[]),saveRuns:rows=>service.write('anRuns',rows),clearCases:()=>service.write('anCases',[])});
}

function minorBackupParse(text){
 const obj=JSON.parse(text);if(!obj||obj.format!=='AstroNovaMinorPersonal' || obj.version!==1 || !obj.entries || typeof obj.entries!=='object'||Array.isArray(obj.entries))throw Error('Geçersiz sözlük dosyası');
 const out=Object.create(null);for(const [id,value] of Object.entries(obj.entries)){if(!/^(?:[1-9][0-9]{0,9}|uranian:[0-8])$/.test(id)||typeof value!=='string'||value.length>2000)throw Error('Geçersiz sözlük kaydı');out[id]=value;}return out;
}
function createPersonalStorage(service){
 const key='anMinorPersonalV1', rect='astro.rect.questions.v1';
 const entries=()=>JSON.parse(service.readRaw(key)||'{}');
 return Object.freeze({getMinor(id){const data=entries();return typeof data[id]==='string'?data[id]:null;},saveMinor(id,value){const data=entries();if(value===null)delete data[id];else data[id]=value;service.write(key,data);},exportMinor(){return JSON.stringify({format:'AstroNovaMinorPersonal',version:1,entries:entries()},null,2);},importMinor(text){const incoming=minorBackupParse(text);service.write(key,{...entries(),...incoming});return Object.keys(incoming).length;},loadQuestions(defaults){const raw=service.readRaw(rect);return raw===null?defaults():JSON.parse(raw).map(r=>({...r,g:r.g||({general:'Genel',career:'Meslek',personal:'Kişisel'})[r.c]||'Genel'}));},saveQuestions(rows){service.write(rect,rows);}});
}

// Async port contract: getItem -> string|null; setItem/removeItem -> completion.
// Serializes operations per service instance, including after a failed operation.
function createAsyncStorageService(port){
 if(!port||['getItem','setItem','removeItem'].some(k=>typeof port[k]!=='function'))throw new TypeError('Invalid storage port');
 let tail=Promise.resolve();
 const queue=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result;};
 const keyCheck=k=>{if(typeof k!=='string'||!k.length)throw new TypeError('Invalid storage key');};
 const read=async k=>{keyCheck(k);const v=await port.getItem(k);if(v!==null&&typeof v!=='string')throw new TypeError('Invalid storage value');return v;};
 const write=async(k,v)=>{keyCheck(k);if(typeof v!=='string')throw new TypeError('Expected string');await port.setItem(k,v);};
 return Object.freeze({readRaw:k=>queue(()=>read(k)),writeRaw:(k,v)=>queue(()=>write(k,v)),read:(k,fallback=null)=>queue(async()=>{const v=await read(k);return v===null||v===''?fallback:JSON.parse(v);}),write:(k,v)=>queue(()=>write(k,JSON.stringify(v))),remove:k=>queue(async()=>{keyCheck(k);await port.removeItem(k);}),update:(k,fallback,transform)=>queue(async()=>{const raw=await read(k);const value=await transform(raw===null||raw===''?fallback:JSON.parse(raw));await write(k,JSON.stringify(value));return value;})});
}
function createAsyncPersonalStorage(service){
 const key='anMinorPersonalV1',rect='astro.rect.questions.v1';
 return Object.freeze({async getMinor(id){const data=await service.read(key,{});return Object.hasOwn(data,id)&&typeof data[id]==='string'?data[id]:null;},async saveMinor(id,value){if(!/^(?:[1-9][0-9]{0,9}|uranian:[0-8])$/.test(id)||!(value===null||typeof value==='string'&&value.length<=2000))throw Error('Geçersiz sözlük kaydı');await service.update(key,{},data=>{if(value===null)delete data[id];else data[id]=value;return data;});},async exportMinor(){return JSON.stringify({format:'AstroNovaMinorPersonal',version:1,entries:await service.read(key,{})},null,2);},async importMinor(text){const incoming=minorBackupParse(text);await service.update(key,{},data=>({...data,...incoming}));return Object.keys(incoming).length;},async loadQuestions(defaults){const raw=await service.readRaw(rect);return raw===null?defaults():JSON.parse(raw).map(r=>({...r,g:r.g||({general:'Genel',career:'Meslek',personal:'Kişisel'})[r.c]||'Genel'}));},saveQuestions:rows=>service.write(rect,rows)});
}

export {createStorageService,createMemoryStoragePort,createProfileStorage,createPersonalStorage,minorBackupParse,createAsyncStorageService,createAsyncPersonalStorage};
