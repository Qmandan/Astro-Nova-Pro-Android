const classical=[
 ['sun','Güneş','Sun',
 'Kimlik ve yaşam enerjisi.',
 'Identity and vitality.'],

 ['moon','Ay','Moon',
 'Duygular ve alışkanlıklar.',
 'Emotions and habits.'],

 ['mercury','Merkür','Mercury',
 'Düşünme ve iletişim.',
 'Thinking and communication.'],

 ['venus','Venüs','Venus',
 'Sevgi, değerler ve uyum.',
 'Affection, values and harmony.'],

 ['mars','Mars','Mars',
 'Eylem, mücadele ve girişim.',
 'Action, conflict and initiative.'],

 ['jupiter','Jüpiter','Jupiter',
 'Büyüme ve fırsatlar.',
 'Growth and opportunities.'],

 ['saturn','Satürn','Saturn',
 'Sorumluluk ve sınırlar.',
 'Responsibility and limits.'],

 ['uranus','Uranüs','Uranus',
 'Değişim ve bağımsızlık.',
 'Change and independence.'],

 ['neptune','Neptün','Neptune',
 'Hayal gücü ve belirsizlik.',
 'Imagination and uncertainty.'],

 ['pluto','Plüton','Pluto',
 'Dönüşüm ve güç ilişkileri.',
 'Transformation and power dynamics.'],

 ['asc','ASC','Ascendant',
 'Kişisel duruş ve çevreyle etkileşim.',
 'Personal presentation and interaction.'],

 ['mc','MC','Midheaven',
 'Toplumsal konum ve hedefler.',
 'Public standing and aspirations.'],

 ['north-node','Kuzey Ay Düğümü','North Node',
 'Gelişim yönü ve bağlantılar.',
 'Developmental direction and connections.'],

 ['south-node','Güney Ay Düğümü','South Node',
 'Geçmişten gelen alışkanlıklar.',
 'Established patterns and habits.']
];

const uranian=[
 ['aries','Koç Noktası','Aries Point',
 'Kamusal çevreyle temas.',
 'Contact with the wider public.',
 'THE ARIES POINT'],

 ['cupido','Cupido','Cupido',
 'Aile, topluluk ve sanat.',
 'Family, community and art.',
 'CUPIDO'],

 ['hades','Hades','Hades',
 'Geçmiş, bozulma ve araştırma.',
 'History, deterioration and inquiry.',
 'HADES'],

 ['kronos','Kronos','Kronos',
 'Otorite ve yetkinlik.',
 'Authority and competence.',
 'KRONOS'],

 ['zeus','Zeus','Zeus',
 'Yönlendirilmiş yaratıcı enerji.',
 'Directed creative energy.',
 'ZEUS'],

 ['apollon','Apollon','Apollon',
 'Çoğalma, ticaret ve bilim.',
 'Expansion, commerce and science.',
 'APOLLON'],

 ['admetos','Admetos','Admetos',
 'Gecikme, sınırlanma ve uzmanlaşma.',
 'Delay, restriction and specialization.',
 'ADMETUS'],

 ['vulkanus','Vulkanus','Vulkanus',
 'Güç, baskı ve etki.',
 'Strength, pressure and influence.',
 'VULCANUS'],

 ['poseidon','Poseidon','Poseidon',
 'Düşünsel ve manevi etkiler.',
 'Intellectual and spiritual influences.',
 'POSEIDON']
];

const records=[
 ...classical.map(
  ([id,nameTr,nameEn,tr,en])=>({
   id,nameTr,nameEn,tr,en,
   category:'classical',
   type:'general-symbolism'
  })
 ),
 ...uranian.map(
  ([id,nameTr,nameEn,tr,en,reference])=>({
   id,nameTr,nameEn,tr,en,
   category:'uranian',
   type:'sourced',
   author:'Martha Lang-Wescott',
   source:'https://marthalangwescott.com/basic-resources/',
   reference,
   retrievedAt:'2026-12-27'
  })
 )
];

export function createPlanetSymbolism(
 entries=[]
){
 const index=new Map();

 for(const row of entries){
  for(const key of [
   'id','nameTr','nameEn',
   'tr','en','category','type'
  ]){
   if(typeof row[key]!=='string'||
      !row[key].trim())
    throw Error('Missing '+key);
  }

  if(!/^[a-z][a-z0-9-]*$/.test(row.id))
   throw Error('Invalid ID');

  if(index.has(row.id))
   throw Error('Duplicate ID');

  if(!['classical','uranian']
   .includes(row.category))
   throw Error('Invalid category');

  if(!['general-symbolism','sourced']
   .includes(row.type))
   throw Error('Invalid type');

  if(row.type==='sourced'){
   for(const key of [
    'author','source','reference'
   ]){
    if(typeof row[key]!=='string'||
       !row[key].trim())
     throw Error('Missing '+key);
   }
  }

  index.set(
   row.id,Object.freeze({...row})
  );
 }

 return Object.freeze({
  get(id){
   const row=index.get(id);
   return row?{...row}:null;
  },
  list(){
   return [...index.values()]
    .map(row=>({...row}));
  },
  get size(){
   return index.size;
  }
 });
}

export const planetSymbolism=
 createPlanetSymbolism(records);
