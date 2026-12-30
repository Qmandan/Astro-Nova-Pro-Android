import assert from 'node:assert/strict';
import {createProfileStorage} from '../src/web/app/data/profile-storage-bridge.mjs';
const data=new Map(),disk=new Map([['anCases','[1]']]);
const legacy={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
const open=async()=>({getItem:async k=>disk.get(k)??null,writeBatch:async batch=>{
 for(const [k,v] of Object.entries(batch))v===null?disk.delete(k):disk.set(k,v);
}});
for(const value of ['[2]',null]){
 const broken=await createProfileStorage(legacy,{open:async()=>({...await open(),writeBatch:async()=>{throw Error('interrupted')}}),onError:()=>{}});
 if(value===null)broken.storage.removeItem('anCases');else broken.storage.anCases=value;
 await assert.rejects(broken.flush(),/interrupted/);
 const recovered=await createProfileStorage(legacy,{open});
 assert.equal(recovered.storage.getItem('anCases'),value);
 assert.equal(disk.get('anCases')??null,value);
 assert.equal(data.size,0);
}
