// Source-only projection. Historical snapshots remain available to older API clients.
import {listLatestPriorityIndicators} from './priority-source-audit.mjs';
import {planetSymbolism} from './planet-symbolism.mjs';
import {getLatestIndicatorSymbolism} from './indicator-symbolism.mjs';
import {searchPublishedPictures} from './published-picture-library.mjs';
import {uranianPictureId} from './uranian-symbolism-identity.mjs';
export function pictures(q='',locale='tr',filter='all',version=true){return searchPublishedPictures(q,locale,filter,version);}
export function references(focus,components,locale='tr',version=true){
 const id=uranianPictureId(3,focus,components);
 return id?pictures('',locale,'all',version).filter(v=>v.pictureId===id):[];
}
const additions=new Map([
[28,'Sınırları savunma','Defending boundaries'],
[29,'Sezgisel duyarlılık','Intuitive sensitivity'],
[52,'Yeni bir yerde yeniden kök salma','Rebuilding life away from home','Astrology Glossary','https://astrologyglossary.com/karmic-planets/europa'],
[65,'Koruyucu bakım','Protective care'],
[66,'Özdeğer ve kişisel sınırlar','Self-worth and limits'],
[85,'Yerinden edilme ve güvenli alan arayışı','Displacement and refuge','Astrology Glossary','https://www.astrologyglossary.com/karmic-planets/io'],
[122,'Güvende hissetme ihtiyacı','Seeking security'],
[158,'Yanılgılardan öğrenme','Learning from misjudgments','Astro Spice','https://www.astrospice.rs/asteroidi/koronis/'],
[186,'Fark edilmemiş beceriler','Unrecognized aptitudes'],
[230,'Öğrenilmiş tepkiler','Learned responses'],
[381,'İç çatışmayı ifade etme','Voicing inner conflict']
].map(([n,...rest])=>['asteroid:'+n,rest]));
const cache=new Map();
function index(locale){
 if(!['tr','en'].includes(locale))throw RangeError('locale');
 if(cache.has(locale))return cache.get(locale);
 const items=listLatestPriorityIndicators(locale);
 for(const p of planetSymbolism.list().filter(p=>p.category==='uranian'&&p.id!=='aries')){
  const id='planet:'+p.id;
  items.push({id,name:locale==='tr'?p.nameTr:p.nameEn,category:'uranian',meanings:getLatestIndicatorSymbolism(id,locale)});
 }
 for(const v of items){
  v.meanings=v.meanings.filter(m=>m.type==='sourced'&&m.author&&m.reference&&/^https:\/\//.test(m.source));
  if(additions.has(v.id)){
   const [tr,en,author='Astromoz',source='https://www.astromoz.com/'+(v.id==='asteroid:186'?'':'tr/')+v.name.toLowerCase()+'/']=additions.get(v.id);
   v.meanings.unshift({id:'master-'+v.id,pointId:v.id,type:'sourced',sourceScope:'natal',scope:'individual-indicator',author,source,reference:v.name+' ('+v.id.slice(9)+')',tr,en,text:locale==='tr'?tr:en,contentKind:'web-editorial-summary',retrievedAt:'2026-12-28'});
  }
 }
 const result=new Map(items.map(v=>[v.id,v]));cache.set(locale,result);return result;
}
const general=m=>!['mundane','natal-case-study'].includes(m.sourceScope);
export function catalog(locale='tr'){return structuredClone([...index(locale).values()]);}
export function evidence(id,locale='tr'){return index(locale).get(id)?.meanings.filter(general).map(m=>({...m}))??[];}
const fold=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
export function search(q='',locale='tr',filter='all'){
 return catalog(locale).filter(v=>{
 const eligible=v.meanings.some(general);
 if(filter==='uranian'&&v.category!=='uranian'||filter==='minor'&&v.category!=='minor-body'||filter==='planet'&&v.category!=='planet'||filter==='pending'&&eligible||filter==='web'&&!additions.has(v.id))return false;
 const s=fold([v.name,index(locale==='tr'?'en':'tr').get(v.id).name,v.id,...v.meanings.flatMap(m=>[m.tr,m.en,m.reference,m.author])].join(' '));
 return fold(q).trim().split(/\s+/).every(t=>s.includes(t));
 });
}
const order='moon sun mercury venus mars jupiter saturn uranus neptune pluto'.split(' ');
const topics=[
'Kimlik farkındalığı|Identity','Duygusal zekâ|Emotional intelligence','Sevgi ifadesi|Affection','Dürtüsellik|Impulsivity','İnanç ve duygu|Felt beliefs','Özdenetim|Restraint','Huzursuzluk|Restlessness','Duyarlılık|Sensitivity','Duygusal uçlar|Emotional extremes',
'Kendini tanıma|Self-knowledge','Çekicilik|Attraction','Canlılık|Vitality','Gelişme|Growth','Kader algısı|Destiny','Bağımsızlık|Independence','Hayal gücü|Imagination','Güç arayışı|Ambition',
'Estetik düşünce|Aesthetics','Planı uygulama|Execution','Sağduyu|Judgment','Derin düşünme|Reflection','Buluşçuluk|Ingenuity','Sezgisel kavrayış|Intuition','Gözlem|Observation',
'Arzu|Desire','Sevginin sevinci|Delight','İlişkide sorumluluk|Commitment','Heyecan|Excitement','Romantik düşler|Fantasy','Yoğun çekim|Fascination',
'Yaratıcı girişim|Initiative','Dayanıklılık|Endurance','Ani hareket|Spontaneity','Eyleme ilham|Inspiration','Zorlayıcı irade|Compulsion',
'Sabır|Patience','Beklenmedik fırsat|Opportunity','İdeal mutluluk|Idealism','Etki kazanma|Influence',
'Değişim gerilimi|Tension','Feragat|Renunciation','Zorlu çaba|Perseverance',
'Mistik eğilim|Mysticism','Köklü yenilenme|Renewal','Yoğun imgelem|Visualization'];
const pairs=new Map();
for(const [i,a] of order.entries())for(const b of order.slice(i+1)){
 const key=['planet:'+a,'planet:'+b].sort().join('|');
 pairs.set(key,{reference:'General Midpoints · '+[a,b].map(s=>s[0].toUpperCase()+s.slice(1)).join(' / '),topics:topics[pairs.size].split('|')});
}
export function midpoint(a,b,locale='tr'){
 const row=pairs.get([a,b].sort().join('|'));
 return row?{type:'midpoint-only',text:row.topics[locale==='tr'?0:1],reference:row.reference,author:'Julian Venables / Roderick Kidston · Solar Fire Midpoint Interpretations',source:'https://library.keplercollege.org/wp-content/uploads/2022/01/102-Week-8-Solar_Fire-General_Midpoint_Interpretations.pdf'}:null;
}
export function reading({kind,focusId,components,locale='tr',scope='natal'}){
 const size=kind==='pair'?1:[3,2,3,2,2,2][kind];
 if(!['pair',0,1,2,3,4,5].includes(kind)||!Array.isArray(components)||components.length!==size||!['natal','transit'].includes(scope))return null;
 const ids=[focusId,...components];
 if(new Set(ids).size!==ids.length)return null;
 const members=ids.map(id=>({id,name:index(locale).get(id)?.name,record:evidence(id,locale)[0]}));
 const missing=members.filter(m=>!m.record).map(m=>m.id);
 if(missing.length||scope==='transit')return {type:'unavailable',missing,scope,text:null};
 const [f,a,b,c]=members,tr=locale==='tr';
 const theme=v=>v.name+' ('+v.record.text.replace(/\.$/,'')+')';
 const midpoints=[];
 function group(x,y){
  const m=midpoint(x.id,y.id,locale);
  if(m){midpoints.push(m);return x.name+'/'+y.name+' ('+m.text+')';}
  return theme(x)+' / '+theme(y);
 }
 let text;
 if(kind==='pair')text=theme(f)+(tr?' ile birlikte ele alınan tema — ':' considered alongside ')+theme(a);
 else if(kind===0||kind===2)text=group(a,b)+(tr?' ile aynı eksende değerlendirilen ikinci çift — ':' shares an axis with ')+group(f,c);
 else if(kind===1)text=theme(a)+(tr?' odağında karşılaştırılan iki tema — ':' as the centre of ')+group(b,f);
 else text=group(a,b)+(tr?' temasını şu odak üzerinden değerlendirin — ':' viewed through ')+theme(f);
 const method=kind===0||kind===2||kind===1?{author:'Astrology Software',reference:'Planetary Picture',source:'https://www.astrologysoftware.com/m/community/learn/dictionary/planetary.html'}:{author:'Cafe Astrology',reference:'Midpoints in Astrology',source:'https://cafeastrology.com/astrologytopics/midpoints.html'};
 return {type:'component-synthesis',scope,kind,focusId,text,members,midpoints,method,exact:false};
}
