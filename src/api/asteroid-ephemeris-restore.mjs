import {
 validateAsteroidFile
} from './asteroid-ephemeris.mjs';

export async function restoreAsteroidEphemeris({
 storage,
 install,
 verify,
 uninstall,
 maxFiles=66,
 excludedIds=[]
}){
 if(!storage||
    typeof install!=='function'||
    typeof verify!=='function'||
    typeof uninstall!=='function')
  throw Error('Invalid restore dependencies');

 if(!Number.isSafeInteger(maxFiles)||maxFiles<0)
  throw Error('Invalid file limit');

 const report={
  loaded:[],
  failed:[],
  skipped:[]
 };

 const seen=new Set(excludedIds);
 const records=await storage.list();

 for(const entry of records){

  if(seen.has(entry.id)){
   report.skipped.push({
    ...entry,
    reason:'duplicate'
   });
   continue;
  }

  if(report.loaded.length>=maxFiles){
   report.skipped.push({
    ...entry,
    reason:'limit'
   });
   continue;
  }

  let meta=null;
  let attempted=false;

  try{
   const record=await storage.load(entry.name);

   if(!record)
    throw Error('Missing stored file');

   meta=validateAsteroidFile(
    record.name,
    record.bytes
   );

   if(!meta.ok)
    throw Error('Invalid file: '+meta.reason);

   if(meta.id!==entry.id||
      meta.name!==entry.name)
    throw Error('Metadata mismatch');

   attempted=true;

   await install(meta,record.bytes);

   const result=await verify(meta);

   if(!result||
      !Number.isFinite(result.longitude)||
      result.longitude<0||
      result.longitude>=360)
    throw Error('Position unavailable');

   seen.add(meta.id);

   report.loaded.push({
    id:meta.id,
    name:result.name||String(meta.id),
    filename:meta.name,
    longitude:result.longitude
   });

  }catch(error){

   let cleanupError=null;

   if(attempted&&meta){
    try{
     await uninstall(meta);
    }catch(e){
     cleanupError=String(e.message||e);
    }
   }

   report.failed.push({
    ...entry,
    reason:String(error.message||error),
    cleanupError
   });

   if(cleanupError){
    report.aborted=true;
    break;
   }
  }
 }

 return report;
}
