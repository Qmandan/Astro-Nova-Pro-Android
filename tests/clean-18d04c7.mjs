import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 fourAxisGeometry,
 fourAxisContacts,
 fourAxisPointer,
 fourAxisDrag
} from '../src/api/four-axis.mjs';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'function updateFourAxis(value){'
);

const marker='updateFourAxis(z);';

const end=source.indexOf(marker,start);

assert.ok(start>=0&&end>start);

const block=new vm.Script(
 source.slice(start,end+marker.length)+'\n};'
);

function element(){
 return {
  attrs:{},
  style:{},
  setAttribute(k,v){
   this.attrs[k]=String(v);
  },
  setPointerCapture(id){
   this.capture=id;
  },
  hasPointerCapture(id){
   return this.capture===id;
  },
  releasePointerCapture(){
   this.capture=null;
  }
 };
}

let checks=0;
let scenarios=0;

for(const d of [360,90,45,22.5]){
 for(const clockwise of [true,false]){
  for(let z=0;z<360;z+=5){

   const slider={value:String(z%d)};
   const live={innerHTML:''};
   const align={};

   const lines=Array.from(
    {length:4},element
   );

   const circles=Array.from(
    {length:4},element
   );

   const texts=Array.from(
    {length:4},element
   );

   let handle;

   const axisSvg={
    appendChild(node){
     handle=node;
    },
    getScreenCTM(){
     return {inverse:()=>({})};
    },
    createSVGPoint(){
     return {
      matrixTransform(){
       return {x:this.x,y:this.y};
      }
     };
    }
   };

   const group={
    ownerSVGElement:axisSvg,
    querySelectorAll(q){
     return q==='[data-arm]'?lines:
      q==='circle'?circles:texts;
    }
   };

   const sandbox={
    slider,live,align,group,
    z,d,clockwise,orb:0.5,
    list:[
     {n:'Gunes',x:z},
     {n:'Ay',x:(z+d/4)%360},
     {n:'Juno',x:(z+d/2)%360}
    ],
    fourAxisGeometry,
    fourAxisContacts,
    fourAxisPointer,
    fourAxisDrag,
    document:{
     createElementNS:()=>element()
    },
    para:x=>x,
    deg:x=>x.toFixed(6),
    esc:x=>x,
    table:(h,r)=>JSON.stringify(r)
   };

   vm.createContext(sandbox);
   block.runInContext(sandbox);

   function event(angle,id=1){
    const t=angle/d*2*Math.PI*
     (clockwise?1:-1);

    return {
     pointerId:id,
     isPrimary:true,
     button:0,
     clientX:320+40*Math.sin(t),
     clientY:320-40*Math.cos(t),
     preventDefault(){},
     stopPropagation(){}
    };
   }

   function close(a,b){
    assert.ok(Math.abs(a-b)<1e-7);
    checks++;
   }

   function verify(anchor){
    const arms=fourAxisGeometry(
     anchor,d
    );

    arms.forEach((arm,i)=>{
     const t=arm.longitude/d*
      2*Math.PI*(clockwise?1:-1);

     close(
      Number(lines[i].attrs.x2),
      320+257*Math.sin(t)
     );

     close(
      Number(lines[i].attrs.y2),
      320-257*Math.cos(t)
     );
    });

    assert.ok(live.innerHTML.length>0);
    checks++;
   }

   // Manual slider.
   slider.value=String(d/3);
   slider.oninput(event(0));
   verify(d/3);

   // Direct pointer rotation.
   handle.onpointerdown(event(0));
   handle.onpointermove(event(d/8));

   const moved=fourAxisDrag(
    d/3,0,d/8,d
   );

   close(Number(slider.value),moved);
   verify(moved);

   handle.onpointerup(event(d/8));

   assert.equal(handle.capture,null);
   checks++;

   // Cancel must restore previous anchor.
   handle.onpointerdown(event(0));
   handle.onpointermove(event(d/8));
   handle.onpointercancel(event(d/8));

   close(Number(slider.value),moved);
   verify(moved);

   // Return to selected focus.
   align.onclick(event(0));

   close(Number(slider.value),z%d);
   verify(z%d);

   scenarios++;
  }
 }
}

console.log(
 'CLEAN-18D-04C7 PASS:',checks
);

console.log('Scenarios:',scenarios);
