// Pure symbolic presentation: consumes existing identities and observations.
// Never generates positions, predictions, or new published interpretations.
import {evidence} from './uranian-evidence.mjs';
import {getLatestIndicatorSymbolism} from './indicator-symbolism.mjs';
import {describeStructuredCombination} from './axis-combination-editorial.mjs';
import {describePriorityCombination} from './priority-interpretations.mjs';

export function synthesizeRelation({relationId,focusId,pointIds,labels=[],sourced=[],personal=[],locale='tr',scope='natal',master=false,equation=null}){
 if(!['tr','en'].includes(locale))throw RangeError('Invalid locale');
 if(!['natal','transit'].includes(scope)||typeof relationId!=='string'||!Array.isArray(pointIds)||
    !pointIds.includes(focusId)||pointIds.some(v=>typeof v!=='string'||!v))throw TypeError('Invalid symbolic relation');
 const tr=locale==='tr',names=new Map(labels.map(v=>[v.id,v.name]));
 const ids=[focusId,...new Set(pointIds.filter(id=>id!==focusId))];
 const members=ids.map(id=>{
  const meanings=master?evidence(id,locale):getLatestIndicatorSymbolism(id,locale);
  const keywords=[...new Set(personal.filter(v=>v.pointId===id).flatMap(v=>v.keywords).filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim()))];
  return {pointId:id,name:String(names.get(id)??id),role:id===focusId?'focus':'component',meanings,keywords};
 });
 const known=members.filter(v=>v.meanings.length),missing=members.filter(v=>!v.meanings.length).map(v=>v.pointId);
 const exact=sourced.map(v=>({...v}));
 const describe=v=>v.name+': '+v.meanings.map(m=>m.type==='name-context'?(tr?'[Ad kökeni; astrolojik yorum değil] ':'[Namesake; not astrology] ')+m.text:m.sourceScope==='mundane'?(tr?'[Mundane; kişisel yorum değil] ':'[Mundane; not personal] ')+m.text:m.sourceScope==='natal-case-study'?(tr?'[Natal vaka; genel kural değil] ':'[Natal case; not a general rule] ')+m.text:m.type==='community-reference'?(tr?'[Topluluk derlemesi] ':'[Community compilation] ')+m.text:m.type==='mythological'?(tr?'[Mitolojik ad bağlamı] ':'[Mythological name context] ')+m.text:m.text).join(' / ');
 const focus=known.find(v=>v.role==='focus'),others=known.filter(v=>v.role==='component');
 const parts=[];
 if(focus)parts.push((tr?'Odak teması: ':'Focus theme: ')+describe(focus));
 if(others.length)parts.push((tr?'İlişkili temalar: ':'Related themes: ')+others.map(describe).join('; '));
 const text=parts.length?parts.join(' · ')+(focus&&others.length?(tr?' · Bu temalar sembolik olarak birlikte ele alınabilir.':' · These themes may be considered together symbolically.'):''):null;
 return {version:1,relationId,focusId,scope,locale,type:'automated-symbolic-synthesis',
  sourceStatus:exact.length?'exact-source-available':'no-exact-source',
  coverage:known.length===members.length?'complete':known.length?'partial':'none',
  members,missing,exactSources:exact,
  componentText:text,editorial:master?null:describePriorityCombination(focusId,ids.slice(1),locale),personal:members.filter(v=>v.keywords.length).map(v=>({pointId:v.pointId,role:v.role,name:v.name,keywords:[...v.keywords],type:'personal-symbolism'})),
  evidenceInput:{...equation,focusId,locale,scope},
  structuredEditorial:!master&&equation?describeStructuredCombination({...equation,focusId,locale}):null,
  combinedInterpretation:null,
  notice:tr?'Otomatik sembolik sentez; birleşik kaynak yorumu veya bilimsel öngörü değildir.':'Automated symbolic synthesis; not a sourced combined interpretation or scientific prediction.'};
}

export function synthesizeAxisRow(row,locale='tr',master=false){
 const o=row.mathematical.observations?.[0];
 const equation=o?.type==='axis-contact'?{kind:'pair',components:[o.pointId]}:o?.type==='midpoint-contact'?{kind:3,components:(o.components??[]).map(v=>v.id)}:o?.type==='planetary-picture'?{kind:o.kind,components:(o.components??[]).map(v=>v.id)}:null;
 return synthesizeRelation({master,equation,relationId:row.relationId,focusId:row.mathematical.focusId,
  pointIds:row.mathematical.pointIds,labels:row.names,sourced:row.sourced,personal:row.personal,locale});
}
