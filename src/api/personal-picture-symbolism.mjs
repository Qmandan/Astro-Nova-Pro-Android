// Attach existing personal keywords to already calculated picture rows.
// Stable equation IDs, never display names or list indexes, identify members.
import {uranianPictureId} from './uranian-symbolism-identity.mjs';
import {legacyPersonalSymbolismKey} from './live-axis-symbolism.mjs';

export function pictureMemberIds(pictureId,kind,focusId){
 if(typeof pictureId!=='string'||typeof focusId!=='string'||!focusId||![0,1,2,3,4,5].includes(kind))return [];
 const prefix=['picture:sum-difference','picture:double-difference','picture:midpoint-equality','picture:midpoint-family','picture:midpoint-family','picture:alternate-sum'][kind]+':';
 if(!pictureId.startsWith(prefix))return [];
 let parts;try{parts=JSON.parse(pictureId.slice(prefix.length));}catch{return [];}
 if(!Array.isArray(parts))return [];
 let components;
 if(kind===2){
  if(parts.length!==2||!parts.every(side=>Array.isArray(side)&&side.length===2))return [];
  const side=parts.findIndex(v=>v.includes(focusId));
  if(side<0)return [];
  components=[...parts[1-side],...parts[side].filter(v=>v!==focusId)];
 }else{
  if(parts[parts.length-1]!==focusId)return [];
  components=parts.slice(0,-1);
 }
 if(uranianPictureId(kind,focusId,components)!==pictureId)return [];
 return [focusId,...components];
}

export function personalPictureInterpretations(rows,{
 kind,focusId,orbLimit,personalEntries={},points=[],scope='natal'
}){
 if(!Array.isArray(rows)||!Array.isArray(points))throw TypeError('Invalid picture input');
 if(!personalEntries||typeof personalEntries!=='object'||Array.isArray(personalEntries))return [];
 if(!Number.isFinite(orbLimit)||orbLimit<0||!['natal','transit'].includes(scope))return [];
 const labels=new Map(points.filter(p=>typeof p?.symbolismId==='string').map(p=>[p.symbolismId,String(p.n??p.symbolismId)]));
 const out=[];
 for(const row of rows){
  if(!row||!Number.isFinite(row.delta)||Math.abs(row.delta)>orbLimit+1e-10)continue;
  const ids=pictureMemberIds(row.symbolismId,kind,focusId);
  const entries=[];
  for(const id of ids){
   const key=legacyPersonalSymbolismKey(id);
   if(key===null||!Object.hasOwn(personalEntries,key)||typeof personalEntries[key]!=='string')continue;
   const keywords=[...new Set(personalEntries[key].split(/\r?\n/).map(v=>v.trim()).filter(Boolean))];
   if(keywords.length)entries.push({pointId:id,name:labels.get(id)??id,role:id===focusId?'focus':'component',keywords,type:'personal-symbolism'});
  }
  if(entries.length)out.push({pictureId:row.symbolismId,name:String(row.n??''),orb:Math.abs(row.delta),scope,entries,combinedInterpretation:null});
 }
 return out;
}
