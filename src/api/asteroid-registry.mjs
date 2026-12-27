export const ASTEROID_REGISTRY_VERSION=1;

export function normalizeAsteroid(record){
 if(!record||typeof record!=='object')
  throw new TypeError('Invalid asteroid');

 const raw=String(record.id??'').trim();

 if(!/^[0-9]+$/.test(raw))
  throw new RangeError('Invalid asteroid ID');

 const id=Number(raw);

 if(!Number.isSafeInteger(id)||
    id<1||id>999999999)
  throw new RangeError('Invalid asteroid ID');

 const name=String(record.name??'')
  .normalize('NFC').trim()
  .replace(/\s+/g,' ');

 if(!name||name.length>120||
    /[\u0000-\u001f\u007f]/.test(name))
  throw new RangeError('Invalid asteroid name');

 return {id,name};
}

export function createAsteroidRegistry(initial=[]){
 const records=new Map();

 function add(record){
  const value=normalizeAsteroid(record);

  if(records.has(value.id))
   return false;

  records.set(value.id,value);
  return true;
 }

 for(const record of initial)
  add(record);

 function list(){
  return [...records.values()]
   .sort((a,b)=>a.id-b.id)
   .map(v=>({...v}));
 }

 function search(query=''){
  const q=String(query).trim()
   .toLocaleLowerCase('en');

  return list().filter(v=>
   String(v.id).includes(q)||
   v.name.toLocaleLowerCase('en')
    .includes(q)
  );
 }

 return {
  add,
  remove:id=>records.delete(Number(id)),
  has:id=>records.has(Number(id)),
  get:id=>{
   const v=records.get(Number(id));
   return v?{...v}:null;
  },
  list,
  search,
  serialize:()=>JSON.stringify({
   version:ASTEROID_REGISTRY_VERSION,
   records:list()
  })
 };
}

export function restoreAsteroidRegistry(raw){
 const data=JSON.parse(raw);

 if(!data||
    data.version!==ASTEROID_REGISTRY_VERSION||
    !Array.isArray(data.records))
  throw new Error('Invalid registry format');

 return createAsteroidRegistry(data.records);
}
