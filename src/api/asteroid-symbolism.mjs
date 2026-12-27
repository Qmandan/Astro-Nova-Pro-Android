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
  "id": "mlw-ceres-001",
  "mpc": 1,
  "name": "Ceres",
  "type": "sourced",
  "tr": "Bakım ve besleme.",
  "en": "Care and nourishment.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "CERES",
  "retrievedAt": "2026-12-27"
},
{
  "id": "mlw-pallas-001",
  "mpc": 2,
  "name": "Pallas",
  "type": "sourced",
  "tr": "Algı ve ilişki stratejileri.",
  "en": "Perception and interpersonal strategies.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "PALLAS ATHENA",
  "retrievedAt": "2026-12-27"
},
{
  "id": "mlw-vesta-001",
  "mpc": 4,
  "name": "Vesta",
  "type": "sourced",
  "tr": "Mesleki adanmışlık.",
  "en": "Vocational dedication.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "VESTA",
  "retrievedAt": "2026-12-27"
},
{
  "id": "mlw-astraea-001",
  "mpc": 5,
  "name": "Astraea",
  "type": "sourced",
  "tr": "Geçmişi geride bırakmakta zorlanma.",
  "en": "Difficulty moving on.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "ASTRAEA",
  "retrievedAt": "2026-12-27"
},
{
  "id": "mlw-hygiea-001",
  "mpc": 10,
  "name": "Hygiea",
  "type": "sourced",
  "tr": "Temizlik ve sağlığı koruma.",
  "en": "Cleanliness and health maintenance.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "HYGIEA",
  "retrievedAt": "2026-12-27"
},
{
  "id": "mlw-psyche-001",
  "mpc": 16,
  "name": "Psyche",
  "type": "sourced",
  "tr": "Psikolojik hassasiyet.",
  "en": "Psychological sensitivity.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "PSYCHE",
  "retrievedAt": "2026-12-27"
},
{
  "id": "mlw-eros-001",
  "mpc": 433,
  "name": "Eros",
  "type": "sourced",
  "tr": "Yaşama tutkusu.",
  "en": "Passion for living.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "EROS",
  "retrievedAt": "2026-12-27"
},
{
  "id": "mlw-lilith-001",
  "mpc": 1181,
  "name": "Lilith",
  "type": "sourced",
  "tr": "Rekabet ve bölünmüş bağlılık.",
  "en": "Rivalry and divided allegiance.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "LILITH",
  "retrievedAt": "2026-12-27"
},
{
  "id": "mlw-chiron-001",
  "mpc": 2060,
  "name": "Chiron",
  "type": "sourced",
  "tr": "Bireysellik ve kalıpların dışına çıkma.",
  "en": "Individuality and nonconformity.",
  "author": "Martha Lang-Wescott",
  "source": "https://marthalangwescott.com/basic-resources/",
  "reference": "CHIRON",
  "retrievedAt": "2026-12-27"
},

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
