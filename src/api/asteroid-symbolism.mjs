const TYPES=new Set([
 'sourced',
 'mythological',
 'personal'
]);

function asteroidId(value){
 if(typeof value!=='number' &&
    typeof value!=='string')
  throw Error('Invalid asteroid ID');

 if(!/^\d+$/.test(String(value)))
  throw Error('Invalid asteroid ID');

 const id=Number(value);

 if(!Number.isSafeInteger(id)||id<1)
  throw Error('Invalid asteroid ID');

 return id;
}

export function createSymbolismCatalog(
 records=[]
){
 const index=new Map();
 const ids=new Set();

 for(const record of records){
  const id=asteroidId(record.mpc);
  const type=record.type;

  if(!TYPES.has(type))
   throw Error('Invalid symbolism type');

  for(const key of [
   'id','name','tr','en'
  ]){
   if(typeof record[key]!=='string'||
      !record[key].trim())
    throw Error('Missing '+key);
  }

  if(ids.has(record.id))
   throw Error('Duplicate record ID');

  if(type!=='personal'){
   for(const key of [
    'author','source','reference'
   ]){
    if(typeof record[key]!=='string'||
       !record[key].trim())
     throw Error('Missing '+key);
   }
  }

  ids.add(record.id);

  const entry=Object.freeze({
   ...record,
   mpc:id
  });

  if(!index.has(id))
   index.set(id,[]);

  index.get(id).push(entry);
 }

 return Object.freeze({
  get(value){
   return (index.get(
    asteroidId(value)
   )||[]).map(r=>({...r}));
  },

  has(value){
   return index.has(
    asteroidId(value)
   );
  },

  list(){
   return [...index.values()]
    .flat()
    .map(r=>({...r}));
  },

  get size(){
   return ids.size;
  }
 });
}

export const asteroidSymbolism=
 createSymbolismCatalog([
 {
  id:'mlw-juno-001',
  mpc:3,
  name:'Juno',
  type:'sourced',
  tr:'Ortaklıklarda karşılıklı haklar ve adalet arayışı.',
  en:'Fairness and mutual rights within partnerships.',
  author:'Martha Lang-Wescott',
  source:'https://marthalangwescott.com/basic-resources/',
  reference:'JUNO',
  retrievedAt:'2026-12-27'
 }
]);
