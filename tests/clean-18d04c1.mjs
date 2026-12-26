import assert from 'node:assert/strict';

import {
 FOUR_AXIS_DIALS,
 fourAxisGeometry,
 fourAxisPointer,
 fourAxisDrag,
 fourAxisAnchor
} from '../src/api/four-axis.mjs';

const norm=(x,d)=>((x%d)+d)%d;

const near=(a,b,d)=>{
 const x=norm(a-b,d);
 assert.ok(
  Math.min(x,d-x)<1e-8
 );
};

let checks=0;

for(const dial of FOUR_AXIS_DIALS){
 for(const clockwise of [false,true]){
  for(let i=0;i<720;i++){
   const a=i*dial/720;

   const t=a/dial*Math.PI*2*
    (clockwise?1:-1);

   const dx=100*Math.sin(t);
   const dy=-100*Math.cos(t);

   const pointer=fourAxisPointer(
    dx,dy,dial,clockwise
   );

   near(pointer,a,dial);

   const anchor=norm(a+7,dial);
   const movement=dial/16;

   const next=fourAxisDrag(
    anchor,a,
    norm(a+movement,dial),
    dial
   );

   near(next,anchor+movement,dial);

   const reverse=fourAxisDrag(
    next,norm(a+movement,dial),
    a,dial
   );

   near(reverse,anchor,dial);

   const arms=fourAxisGeometry(
    next,dial
   );

   for(let j=0;j<4;j++){
    near(
     arms[j].longitude,
     next+j*dial/4,
     dial
    );

    checks++;
   }

   near(
    fourAxisAnchor(a,null,dial),
    a,dial
   );

   near(
    fourAxisAnchor(a,0,dial),
    0,dial
   );

   near(
    fourAxisAnchor(a,next,dial),
    next,dial
   );

   checks+=6;
  }

  assert.equal(
   fourAxisPointer(0,0,dial,clockwise),
   null
  );

  assert.equal(
   fourAxisPointer(NaN,0,dial,clockwise),
   null
  );

  checks+=2;
 }
}

console.log(
 'CLEAN-18D-04C1 PASS:',checks
);
