// Independent, serializable aspect definitions. No UI or ephemeris dependencies.
const rows=[
 ['conjunction','Kavuşum','Conjunction',0,'major',480],['sextile','Sekstil','Sextile',60,'major',240],['square','Kare','Square',90,'major',360],['trine','Üçgen','Trine',120,'major',360],['opposition','Karşıt','Opposition',180,'major',480],
 ['semioctile','Yarım okt il','Semi-octile',22.5,'minor',60],['semisextile','Yarım sekstil','Semi-sextile',30,'minor',120],['semisquare','Yarım kare','Semi-square',45,'minor',120],['sesquiquadrate','Bir buçuk kare','Sesquiquadrate',135,'minor',120],['quincunx','Quincunx','Quincunx',150,'minor',180],['decile','Desil','Decile',36,'harmonic',60],['tridecile','Tridesil','Tridecile',108,'harmonic',60],['quintile','Quintil','Quintile',72,'harmonic',120],['biquintile','Biquintil','Biquintile',144,'harmonic',120],['septile','Septil','Septile',360/7,'harmonic',60],['biseptile','Biseptil','Biseptile',720/7,'harmonic',60],['triseptile','Triseptil','Triseptile',1080/7,'harmonic',60],['novile','Novil','Novile',40,'harmonic',60],['binovile','Binovil','Binovile',80,'harmonic',60],['quadranovile','Quadranovil','Quadranovile',160,'harmonic',60]];
export const ASPECT_CATALOG=Object.freeze([...rows.map(([id,tr,en,angle,category,orbMinutes])=>Object.freeze({id,tr,en,angle,category,orbMinutes,coordinate:'longitude',enabled:category==='major'})),...['parallel','contraparallel'].map((id,i)=>Object.freeze({id,tr:i?'Kontraparalel':'Paralel',en:i?'Contraparallel':'Parallel',angle:0,category:'declination',coordinate:'declination',orbMinutes:60,enabled:false}))]);
export function createAspectCatalog(custom=[]){
 if(!Array.isArray(custom))throw new TypeError('custom must be an array');
 const ids=new Set(ASPECT_CATALOG.map(a=>a.id));
 return [...ASPECT_CATALOG,...custom.map(a=>{
 if(!a||typeof a.id!=='string'||!/^custom:[\w-]+$/.test(a.id)||ids.has(a.id)||typeof a.tr!=='string'||!a.tr.trim()||typeof a.en!=='string'||!a.en.trim()||!Number.isFinite(a.angle)||a.angle<0||a.angle>180||!Number.isInteger(a.orbMinutes)||a.orbMinutes<0||a.orbMinutes>10800)throw new RangeError('Invalid custom aspect');
 ids.add(a.id);return Object.freeze({id:a.id,tr:a.tr,en:a.en,angle:a.angle,orbMinutes:a.orbMinutes,category:'custom',coordinate:'longitude',enabled:a.enabled!==false});})];
}
