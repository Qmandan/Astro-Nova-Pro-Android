import {uranianMidpointId} from './uranian-symbolism-identity.mjs';
import {
 analyzeAxis,
 prepareAxisPoints
} from './axis-analysis.mjs';

import {
 uMidpointGeometry,
 uAxisKind,
 uGap
} from '../web/app/calc/midpoints.mjs';

export function analyzeAxisMidpoints(options){
 const analysis=analyzeAxis(options);
 const points=prepareAxisPoints(options.points);

 const {
  focus,anchor,dial,orb
 }=analysis;

 const pool=points.filter(
  p=>p.id!==focus?.id
 );

 const midpoints=[];

 for(let i=0;i<pool.length;i++){
  for(let j=i+1;j<pool.length;j++){
   const a=pool[i];
   const b=pool[j];

   const geometry=uMidpointGeometry(
    a.x,b.x,dial
   );

   for(const [branch,mid] of
    geometry.axes.entries()){

    const residual=uGap(anchor,mid,dial);
    const distance=Math.abs(residual);

    if(distance>orb+1e-10)continue;

    const components=[a,b].sort(
     (x,y)=>x.id.localeCompare(y.id)
    );

    midpoints.push({
     type:'midpoint-contact',
     symbolismId:uranianMidpointId(a.id,b.id),
     focusId:focus?.id??null,
     components,
     midpoint:mid,
     base:geometry.base,
     branch,
     equal:geometry.equal,
     kind:uAxisKind(anchor,geometry,dial),
     residual,
     orb:distance,
     dial
    });
   }
  }
 }

 midpoints.sort((a,b)=>
  a.orb-b.orb||
  a.components[0].id.localeCompare(
   b.components[0].id
  )||
  a.components[1].id.localeCompare(
   b.components[1].id
  )||
  a.branch-b.branch
 );

 return {...analysis,midpoints};
}
