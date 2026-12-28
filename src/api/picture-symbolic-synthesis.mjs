// Adapter for the existing displayed equation rows; no new scan or math.
import {pictureMemberIds,personalPictureInterpretations} from './personal-picture-symbolism.mjs';
import {publishedPictureInterpretations} from './axis-source-catalog.mjs';
import {synthesizeRelation} from './axis-symbolic-synthesis.mjs';

export function synthesizePictureRows(rows,{kind,focusId,focusLongitude,orbLimit,personalEntries={},points=[],scope='natal',locale='tr',master=false}){
 if(!Array.isArray(rows)||!Array.isArray(points))throw TypeError('Invalid picture rows');
 if(!['tr','en'].includes(locale))throw RangeError('Invalid locale');
 if(!Number.isFinite(orbLimit)||orbLimit<0||!['natal','transit'].includes(scope))return [];
 const valid=rows.filter(r=>r&&Number.isFinite(r.delta)&&Math.abs(r.delta)<=orbLimit+1e-10&&pictureMemberIds(r.symbolismId,kind,focusId).length);
 const sources=new Map(publishedPictureInterpretations(valid,{kind,focusLongitude,orbLimit,locale,scope,master}).map(v=>[v.pictureId,v.sources]));
 const personal=new Map(personalPictureInterpretations(valid,{kind,focusId,orbLimit,personalEntries,points,scope}).map(v=>[v.pictureId,v.entries]));
 const labels=points.filter(p=>typeof p?.symbolismId==='string').map(p=>({id:p.symbolismId,name:String(p.n??p.symbolismId)}));
 return valid.map(r=>({pictureId:r.symbolismId,name:String(r.n??''),orb:Math.abs(r.delta),
  ...synthesizeRelation({relationId:r.symbolismId,focusId,pointIds:pictureMemberIds(r.symbolismId,kind,focusId),
   master,equation:{kind,components:pictureMemberIds(r.symbolismId,kind,focusId).slice(1)},labels,sourced:sources.get(r.symbolismId)??[],personal:personal.get(r.symbolismId)??[],locale,scope})}));
}
