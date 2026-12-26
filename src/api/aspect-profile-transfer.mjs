import {
 createAspectCatalog
} from './aspect-catalog.mjs';

function object(value){
 return value!==null&&
  typeof value==='object'&&
  !Array.isArray(value);
}

function checkOrb(value){
 if(!Number.isInteger(value)||
    value<0||value>10800)
  throw new Error('Geçersiz orb değeri.');
}

function checkFlags(flags){
 if(!object(flags))
  throw new Error('Geçersiz açı seçimleri.');

 for(const value of Object.values(flags))
  if(typeof value!=='boolean')
   throw new Error('Geçersiz seçim değeri.');
}

function checkRule(rule){
 if(!object(rule))
  throw new Error('Geçersiz orb kuralı.');

 if(rule.orbMinutes!==undefined)
  checkOrb(rule.orbMinutes);

 if(rule.aspects!==undefined){
  if(!object(rule.aspects))
   throw new Error('Geçersiz açı orbları.');

  for(const value of Object.values(rule.aspects))
   checkOrb(value);
 }

 if(rule.enabledAspects!==undefined)
  checkFlags(rule.enabledAspects);

 for(const key of ['calculate','show','analyze']){
  if(rule[key]!==undefined&&
     typeof rule[key]!=='boolean')
   throw new Error('Geçersiz gösterge seçimi.');
 }
}

export function validateProfileTransfer(json){
 if(typeof json!=='string'||
    json.length>2000000)
  throw new Error('Geçersiz profil dosyası boyutu.');

 const data=JSON.parse(json,(key,value)=>{
  if(['__proto__','constructor','prototype']
   .includes(key))
   throw new Error('Geçersiz dosya anahtarı.');

  return value;
 });

 if(!object(data)||data.version!==1)
  throw new Error('Desteklenmeyen profil sürümü.');

 const p=data.profile;

 if(!object(p)||
    typeof p.id!=='string'||
    !p.id.trim()||
    typeof p.name!=='string'||
    !p.name.trim()||
    p.name.length>80||
    !object(p.policy)||
    !Array.isArray(p.custom))
  throw new Error('Geçersiz profil yapısı.');

 createAspectCatalog(p.custom);

 const policy=p.policy;
 if(policy.phaseOrbs!==undefined){
  if(!object(policy.phaseOrbs))throw Error('Geçersiz evre orbları.');
  const ids=new Set(createAspectCatalog(p.custom).filter(a=>a.coordinate==='longitude').map(a=>a.id));
  for(const [id,rule] of Object.entries(policy.phaseOrbs)){
   if(!ids.has(id)||!object(rule))throw Error('Geçersiz evre açısı.');
   for(const [key,value] of Object.entries(rule)){
    if(!['luminaryApplying','luminarySeparating','otherApplying','otherSeparating'].includes(key))
     throw Error('Geçersiz evre alanı.');
    checkOrb(value);
   }
  }
 }

 if(policy.defaultOrbMinutes!==undefined)
  checkOrb(policy.defaultOrbMinutes);

 if(policy.defaultCalculate!==undefined&&
    typeof policy.defaultCalculate!=='boolean')
  throw new Error('Geçersiz hesaplama seçimi.');

 checkRule(policy);

 if(policy.aspectColors!==undefined){
  if(!object(policy.aspectColors))
   throw new Error('Geçersiz açı renkleri.');

  for(const [id,color] of Object.entries(
   policy.aspectColors
  )){
   if(!createAspectCatalog().some(a=>a.coordinate==='longitude'&&a.id===id)||
    typeof color!=='string'||
    !/^#[0-9a-f]{6}$/i.test(color))
    throw new Error('Geçersiz açı rengi.');
  }
 }

 for(const field of ['bodies','pairs']){
  if(policy[field]===undefined)continue;

  if(!object(policy[field]))
   throw new Error('Geçersiz gösterge kuralları.');

  for(const [key,rule] of Object.entries(
   policy[field]
  )){
   if(!key.trim())
    throw new Error('Geçersiz gösterge kimliği.');

   if(field==='pairs'){
    const pair=JSON.parse(key);

    if(!Array.isArray(pair)||
       pair.length!==2||
       pair.some(v=>
        typeof v!=='string'||!v.trim()
       )||
       pair[0]===pair[1]||
       JSON.stringify([...pair].sort())!==key)
     throw new Error('Geçersiz gösterge çifti.');
   }

   checkRule(rule);
  }
 }

 return {
  version:1,
  profile:{
   id:p.id,
   name:p.name.trim(),
   policy:p.policy,
   custom:p.custom
  }
 };
}

export function profileFilename(name){
 const safe=String(name)
  .normalize('NFKC')
  .replace(/[^\p{L}\p{N}_-]+/gu,'-')
  .replace(/^-+|-+$/g,'')
  .slice(0,60);

 return 'Astro-Nova-Orb-'+
  (safe||'Profil')+'.json';
}
