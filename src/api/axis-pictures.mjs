import {uranianPictureId} from './uranian-symbolism-identity.mjs';
import {
 analyzeAxisMidpoints
} from './axis-midpoints.mjs';

import {
 prepareAxisPoints
} from './axis-analysis.mjs';

import {
 uranianPictureRows
} from '../web/app/calc/pictures.mjs';

export function analyzeAxisPictures(
 options,
 {kinds=[0,1,2,4,5]}={}
){
 const analysis=analyzeAxisMidpoints(options);

 const points=prepareAxisPoints(options.points);
 const byId=new Map(points.map(p=>[p.id,p]));

 const tokens=new Map();
 const list=points.map((p,i)=>{
  const token='P'+i;
  tokens.set(token,p.id);
  return {n:token,x:p.x};
 });

 const focus=analysis.focus;
 const q={
  n:focus
   ?list[points.findIndex(
     p=>p.id===focus.id
    )].n
   :'FOCUS',
  x:analysis.anchor
 };

 const pictures=[];
 const counts={};

 for(const kind of [...new Set(kinds)]){
  if(![0,1,2,3,4,5].includes(kind))
   throw new RangeError('Invalid picture kind');

  const result=uranianPictureRows(
   list,q,[],analysis.dial,
   analysis.orb,kind,0,q.x,{
    onMatch(r){
     const ids=[...r.n.matchAll(/\bP\d+\b/g)]
      .map(m=>tokens.get(m[0]));

     pictures.push({
      type:'planetary-picture',
      symbolismId:uranianPictureId(kind,focus?.id,kind===2||kind===4||kind===5?ids.filter(id=>id!==focus?.id):ids),
      kind,
      focusId:focus?.id??null,
      components:ids.map(id=>byId.get(id)),
      formula:r.n.replace(
       /\bP\d+\b|\bFOCUS\b/g,
       token=>token==='FOCUS'
        ?'Eksen'
        :byId.get(tokens.get(token)).name
      ),
      rawFormula:r.n,
      left:r.a,
      right:r.b,
      residual:r.residual,
      orb:Math.abs(r.delta),
      axis:r.axis??null,
      dial:analysis.dial
     });
    }
   }
  );

  counts[kind]=result.count;
 }

 pictures.sort((a,b)=>
  a.orb-b.orb||
  a.kind-b.kind||
  a.rawFormula.localeCompare(b.rawFormula)
 );

 return {...analysis,pictures,counts};
}
