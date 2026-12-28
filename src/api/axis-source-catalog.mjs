// Published symbolic interpretations, not computed predictions.
// Each source has its own natal scope, harmonic and maximum orb.
import {uranianPictureId} from './uranian-symbolism-identity.mjs';
import {additionalPublishedAxisRecords} from './axis-additional-sources.mjs';

import {b14PublishedAxisRecords} from './axis-b14-sources.mjs';

const source=Object.freeze({
 author:'Julian Venables',
 title:'Happiness and the ‘inner marriage’ of the Sun/Moon midpoint',
 publication:'The Astrological Journal · Jul/Aug 2017',
 reference:'p. 55 · Building a planetary picture',
 url:'https://www.londonastrologer.co.uk/wp-content/uploads/2024/02/Astrological-Journal-July-Aug-2017.pdf#page=2',
 retrievedAt:'2026-12-27',
 edition:'2017',
 scope:'natal-midpoint',
 harmonic:8,
 maxOrb:2
});
const pair=Object.freeze(['planet:moon','planet:sun']);
const records=[
 ['mercury','Duyguları düşünce yoluyla ifade etme.','Putting feelings into words.'],
 ['venus','Yakınlık kurma ve estetik duyarlılık.','Affection and aesthetic sensitivity.'],
 ['mars','Rekabet ve güçlü kişisel istekler.','Competitive drive and personal desires.'],
 ['jupiter','Kendini iyimser biçimde ifade etme.','Optimism in self-expression.']
].map(([focus,tr,en])=>Object.freeze({
 id:'venables-2017-sun-moon-'+focus,
 pictureId:uranianPictureId(3,'planet:'+focus,pair),
 focusId:'planet:'+focus,pair,tr,en,source
}));
// B8 keeps the B7 snapshot available to existing callers and tests.
const extendedRecords=[
 ['saturn','planet:saturn','İlişkilerde mesafe ve iş sorumluluğu.','Relationship distance and work obligations.',55],
 ['uranus','planet:uranus','Özerklik ve ilişkilerde beklenmedik gerilim.','Autonomy and unexpected interpersonal tension.',55],
 ['neptune','planet:neptune','Yaratıcılık ile gerçekçilik arasındaki denge.','Balancing imagination with realism.',55],
 ['pluto','planet:pluto','İçsel çatışmalar ve değişim isteği.','Inner conflict and drive for change.',56],
 ['north-node','planet:north-node','Rehberlerin kişisel gelişime etkisi.','Growth through the influence of mentors.',56],
 ['asc','planet:asc','Başkalarına açık bir kişisel yaklaşım.','An open approach to other people.',56],
 ['mc','planet:mc','İlişkilerin yaşam hedefleriyle bağlantısı.','Partnerships as a theme in life goals.',56],
 ['chiron','asteroid:2060','Kusurları kabul etme ve deneyimden öğrenme.','Accepting imperfections and learning through experience.',56]
].map(([slug,focusId,tr,en,page])=>Object.freeze({
 id:'venables-2017-sun-moon-'+slug,pictureId:uranianPictureId(3,focusId,pair),
 focusId,pair,tr,en,source:Object.freeze({...source,
  reference:(slug==='pluto'?'pp. 55–56':'p. '+page)+' · Building a planetary picture',
  url:source.url.replace('#page=2','#page='+(slug==='pluto'?2:page-53))
 })
}));
const allRecords=[...records,...extendedRecords];
const currentRecords=[...allRecords,...additionalPublishedAxisRecords];
const index=new Map();
const ids=new Set();
const expandedRecords=[...currentRecords,...b14PublishedAxisRecords];
import {masterPictures,lunarPictures} from './master-picture-references.mjs';
export function listMasterPictures(version=1){return [...listExpandedPublishedAxisCatalog(),...(version===2?[...masterPictures,...lunarPictures]:masterPictures).map(r=>({...r,pair:[...r.pair],source:{...r.source}}))];}
for(const r of [...expandedRecords,...masterPictures,...lunarPictures]){
 if(!r.pictureId||ids.has(r.id)||![4,8].includes(r.source.harmonic)||!Number.isFinite(r.source.maxOrb)||r.source.maxOrb<0)
  throw Error('Invalid published axis catalog record: '+r.id);
 ids.add(r.id);
 const entries=index.get(r.pictureId)??[];
 entries.push(r);index.set(r.pictureId,entries);
}
export function listPublishedAxisSources({includeExtended=false}={}){
 return (includeExtended?allRecords:records).map(r=>({...r,pair:[...r.pair],source:{...r.source}}));
}
// Preserve the historical B8 list contract; current catalog is explicit.
export function listAllPublishedAxisSources(){return listPublishedAxisSources({includeExtended:true});}
export function listPublishedAxisCatalog(){
 return currentRecords.map(r=>({...r,pair:[...r.pair],source:{...r.source}}));
}

export function listExpandedPublishedAxisCatalog(){
 return expandedRecords.map(r=>({...r,pair:[...r.pair],source:{...r.source}}));
}

// Conditions are assessed using existing calculated observation longitudes.
// An exact folded 22.5° hit is not automatically an eighth-harmonic hit.
function validLongitude(x){return Number.isFinite(x)&&x>=0&&x<360;}
function distanceHarmonic(a,b,harmonic){const period=360/harmonic;return Math.abs(((a-b+period/2)%period+period)%period-period/2);}
export function matchPublishedAxisSource({
 pictureId,focusLongitude,midpointLongitude,observedOrb,orbLimit,locale='tr',scope='natal',master=false
}){
 if(!['tr','en'].includes(locale))throw RangeError('Invalid locale');
 if(scope!=='natal'||!validLongitude(focusLongitude)||!validLongitude(midpointLongitude)||
    !Number.isFinite(observedOrb)||observedOrb<0||!Number.isFinite(orbLimit)||orbLimit<0)return [];
 return (index.get(pictureId)??[]).filter(row=>{
  if(master!==2&&row.id.startsWith("master-lunar-"))return false;
  if(!master&&row.id.startsWith('master-'))return false;
  const limit=Math.min(orbLimit,row.source.maxOrb);
  return observedOrb<=limit+1e-10&&distanceHarmonic(focusLongitude,midpointLongitude,row.source.harmonic)<=limit+1e-10;
 }).map(row=>({id:row.id,key:row.pictureId,text:row[locale],...row.source,
  type:'sourced-symbolism',contentKind:'editorial-paraphrase',locale}));
}

export function attachPublishedAxisSources(result,{orbLimit,locale='tr',master=false}){
 if(!Array.isArray(result?.rows))throw TypeError('Invalid axis result');
 const rows=result.rows.map(row=>{
  const published=new Map();
  for(const o of row.mathematical.observations){
   if(o.type!=='midpoint-contact'||o.components?.length!==2)continue;
   const pictureId=uranianPictureId(3,o.focusId,o.components.map(p=>p.id));
   for(const entry of matchPublishedAxisSource({pictureId,focusLongitude:o.anchor,
    midpointLongitude:o.midpoint,observedOrb:o.orb,orbLimit,locale,master}))
    published.set(entry.id,entry);
  }
  const sourced=[...row.sourced,...[...published.values()].filter(v=>!row.sourced.some(s=>s.id===v.id))];
  return {...row,sourced,status:sourced.length?'sourced':row.status};
 });
 return {...result,rows,sourcedCount:rows.filter(r=>r.sourced.length).length};
}

// Consume already computed picture rows; do not rerun a cubic picture scan.
// Mode 4 is the same midpoint family; mode 5 is deliberately excluded.
export function publishedPictureInterpretations(rows,{kind,focusLongitude,orbLimit,locale='tr',scope='natal',master=false}){
 if(!Array.isArray(rows))throw TypeError('Invalid picture rows');
 if(![3,4].includes(kind)||scope!=='natal')return [];
 const matches=[];
 for(const row of rows){
  const sources=matchPublishedAxisSource({
   pictureId:row.symbolismId,focusLongitude,midpointLongitude:kind===4?row.a/2:row.a,
   observedOrb:Math.abs(row.delta),orbLimit,locale,scope,master
  });
  if(sources.length)matches.push({pictureId:row.symbolismId,name:row.n,orb:Math.abs(row.delta),sources});
 }
 return matches;
}
