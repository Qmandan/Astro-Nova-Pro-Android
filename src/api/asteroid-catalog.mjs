import {
 normalizeAsteroid
} from './asteroid-registry.mjs';

import {
 createAsteroidSearch
} from './asteroid-search.mjs';

export const ASTEROID_CATALOG_VERSION=1;

export function createAsteroidCatalog(
 rows,metadata
){
 if(!Array.isArray(rows))
  throw new TypeError('Invalid catalog rows');

 if(!metadata?.source||
    !metadata?.sourceUrl||
    !metadata?.retrievedAt)
  throw new Error('Missing catalog provenance');

 const records=new Map();

 for(const row of rows){
  const item=normalizeAsteroid({
   id:row.mp_number??row.id,
   name:row.name
  });

  const previous=records.get(item.id);

  if(previous&&previous.name!==item.name)
   throw new Error(
    'Conflicting asteroid ID: '+item.id
   );

  records.set(item.id,item);
 }

 if(!records.size)
  throw new Error('Empty catalog');

 return {
  version:ASTEROID_CATALOG_VERSION,
  metadata:{
   source:String(metadata.source),
   sourceUrl:String(metadata.sourceUrl),
   retrievedAt:String(metadata.retrievedAt)
  },
  records:[...records.values()]
   .sort((a,b)=>a.id-b.id)
   .map(v=>[v.id,v.name])
 };
}

export function readAsteroidCatalog(data){
 if(!data||
    data.version!==ASTEROID_CATALOG_VERSION||
    !Array.isArray(data.records))
  throw new Error('Invalid catalog format');

 const rows=data.records.map(row=>{
  if(!Array.isArray(row)||row.length!==2)
   throw new Error('Invalid catalog entry');

  return {
   id:row[0],
   name:row[1]
  };
 });

 const checked=createAsteroidCatalog(
  rows,data.metadata
 );

 return checked.records.map(
  ([id,name])=>({id,name})
 );
}

export function searchAsteroidCatalog(
 data,custom=[]
){
 return createAsteroidSearch(
  readAsteroidCatalog(data),
  custom
 );
}
