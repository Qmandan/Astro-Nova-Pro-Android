import assert from 'node:assert/strict';

import {renderFourAxis}
 from '../www/app/chart/four-axis-renderer.mjs';

import {renderUranianDial}
 from '../www/app/chart/uranian-renderer.mjs';

let checks=0;

for(const d of [360,90,45,22.5]){
 for(const clockwise of [false,true]){
  for(let z=0;z<360;z+=5){
   const xy=(x,r)=>{
    const a=x/d*Math.PI*2*
     (clockwise?1:-1);

    return [
     320+r*Math.sin(a),
     320-r*Math.cos(a)
    ];
   };

   const svg=renderFourAxis(
    z,d,xy,clockwise
   );

   assert.equal(
    (svg.match(/data-arm=/g)||[]).length,
    4
   );

   assert.ok(!/NaN|Infinity/.test(svg));

   for(const arm of ['A','B','C','D']){
    assert.ok(svg.includes(
     'data-arm="'+arm+'"'
    ));
    checks++;
   }

   const q={
    n:'Güneş',
    x:z,
    sym:'☉',
    col:'#333333'
   };

   const args={
    list:[q],q,d,clockwise,z,
    hits:[],
    visible:()=>true,
    minorInfo:()=>null
   };

   const original=renderUranianDial(args);

   const disabled=renderUranianDial({
    ...args,fourAxis:false
   });

   const enabled=renderUranianDial({
    ...args,fourAxis:true
   });

   assert.equal(
    original.svg,disabled.svg
   );

   assert.ok(
    !disabled.svg.includes('data-four-axis')
   );

   assert.ok(
    enabled.svg.includes('data-four-axis')
   );

   assert.equal(
    (enabled.svg.match(/data-arm=/g)||[]).length,
    4
   );

   assert.ok(
    enabled.svg.includes('data-north="0"')
   );

   checks+=7;
  }
 }
}

console.log(
 'CLEAN-18D-04B PASS:',checks
);
