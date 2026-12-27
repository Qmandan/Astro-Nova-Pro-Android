// Published symbolic interpretations, not computed predictions.
// Source scope is explicit: natal Sun/Moon midpoint, eighth harmonic, max 2°.
import {uranianPictureId} from './uranian-symbolism-identity.mjs';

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
const index=new Map(records.map(r=>[r.pictureId,r]));
export function listPublishedAxisSources(){
 return records.map(r=>({...r,pair:[...r.pair],source:{...r.source}}));
}

// Conditions are assessed using existing calculated observation longitudes.
// An exact folded 22.5° hit is not automatically an eighth-harmonic hit.
function validLongitude(x){return Number.isFinite(x)&&x>=0&&x<360;}
function distance45(a,b){return Math.abs(((a-b+22.5)%45+45)%45-22.5);}
export function matchPublishedAxisSource({
 pictureId,focusLongitude,midpointLongitude,observedOrb,orbLimit,locale='tr',scope='natal'
}){
 if(!['tr','en'].includes(locale))throw RangeError('Invalid locale');
 if(scope!=='natal'||!validLongitude(focusLongitude)||!validLongitude(midpointLongitude)||
    !Number.isFinite(observedOrb)||observedOrb<0||!Number.isFinite(orbLimit)||orbLimit<0)return [];
 const row=index.get(pictureId);
 if(!row)return [];
 const limit=Math.min(orbLimit,row.source.maxOrb);
 if(observedOrb>limit+1e-10||distance45(focusLongitude,midpointLongitude)>limit+1e-10)return [];
 return [{id:row.id,key:row.pictureId,text:row[locale],...row.source,
  type:'sourced-symbolism',contentKind:'editorial-paraphrase',locale}];
}

export function attachPublishedAxisSources(result,{orbLimit,locale='tr'}){
 if(!Array.isArray(result?.rows))throw TypeError('Invalid axis result');
 const rows=result.rows.map(row=>{
  const published=new Map();
  for(const o of row.mathematical.observations){
   if(o.type!=='midpoint-contact'||o.components?.length!==2)continue;
   const pictureId=uranianPictureId(3,o.focusId,o.components.map(p=>p.id));
   for(const entry of matchPublishedAxisSource({pictureId,focusLongitude:o.anchor,
    midpointLongitude:o.midpoint,observedOrb:o.orb,orbLimit,locale}))
    published.set(entry.id,entry);
  }
  const sourced=[...row.sourced,...[...published.values()].filter(v=>!row.sourced.some(s=>s.id===v.id))];
  return {...row,sourced,status:sourced.length?'sourced':row.status};
 });
 return {...result,rows,sourcedCount:rows.filter(r=>r.sourced.length).length};
}

// Consume already computed picture rows; do not rerun a cubic picture scan.
// Mode 4 is the same midpoint family; mode 5 is deliberately excluded.
export function publishedPictureInterpretations(rows,{kind,focusLongitude,orbLimit,locale='tr',scope='natal'}){
 if(!Array.isArray(rows))throw TypeError('Invalid picture rows');
 if(![3,4].includes(kind)||scope!=='natal')return [];
 const matches=[];
 for(const row of rows){
  const sources=matchPublishedAxisSource({
   pictureId:row.symbolismId,focusLongitude,midpointLongitude:kind===4?row.a/2:row.a,
   observedOrb:Math.abs(row.delta),orbLimit,locale,scope
  });
  if(sources.length)matches.push({pictureId:row.symbolismId,name:row.n,orb:Math.abs(row.delta),sources});
 }
 return matches;
}
