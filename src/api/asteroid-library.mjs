import {
 createAsteroidStorage
} from './asteroid-storage.mjs';

import {
 normalizeAsteroid
} from './asteroid-registry.mjs';

export function createAsteroidLibrary(
 storage=createAsteroidStorage()
){
 let queue=Promise.resolve();

 function run(task){
  const next=queue.then(task);
  queue=next.catch(()=>{});
  return next;
 }

 return {
  list(){
   return run(async()=>{
    const registry=await storage.load();
    return registry.list();
   });
  },

  add(record){
   return run(async()=>{
    const value=normalizeAsteroid(record);
    const registry=await storage.load();

    if(!registry.add(value))
     return false;

    await storage.save(registry);
    return true;
   });
  },

  remove(id){
   return run(async()=>{
    const registry=await storage.load();

    if(!registry.remove(id))
     return false;

    await storage.save(registry);
    return true;
   });
  },

  has(id){
   return run(async()=>{
    const registry=await storage.load();
    return registry.has(id);
   });
  }
 };
}
