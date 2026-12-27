export const ASTEROID_FILE_LIMIT=5000000;

export function parseAsteroidFilename(value){
 if(typeof value!=='string')return null;

 const name=value.toLowerCase();
 const m=/^(?:se(\d{5})|s(\d{6}))s?\.se1$/.exec(name);

 if(!m)return null;

 const id=Number(m[1]||m[2]);

 if(!Number.isSafeInteger(id)||id<1)
  return null;

 return {
  id,
  name,
  swissId:10000+id,
  short:name.endsWith('s.se1'),
  path:'/ephe/'+name
 };
}

export function asteroidFileCandidates(id){
 if(!Number.isSafeInteger(id)||id<1||id>999999)
  return [];

 const stem=id<=99999
  ?'se'+String(id).padStart(5,'0')
  :'s'+String(id).padStart(6,'0');

 return [stem+'.se1',stem+'s.se1'];
}

export function validateAsteroidFile(name,bytes){
 const meta=parseAsteroidFilename(name);

 if(!meta)
  return {ok:false,reason:'filename'};

 if(!(bytes instanceof Uint8Array))
  return {ok:false,reason:'type'};

 if(bytes.length===0||
    bytes.length>ASTEROID_FILE_LIMIT)
  return {ok:false,reason:'size'};

 const header=new TextDecoder()
  .decode(bytes.subarray(0,200))
  .toLowerCase();

 if(!header.includes(meta.name))
  return {ok:false,reason:'header'};

 return {
  ok:true,
  ...meta,
  size:bytes.length,
  verified:false,
  status:'header-valid'
 };
}
