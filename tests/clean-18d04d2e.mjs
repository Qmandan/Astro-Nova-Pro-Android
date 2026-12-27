import { uranianSymbolismId } from '../src/api/uranian-symbolism-identity.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 resolveContextIndicator
} from '../src/api/indicator-context.mjs';

import {
 fourAxisContacts
} from '../src/api/four-axis.mjs';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'const uSensitiveDefs='
);

const end=source.indexOf(
 'let list = pts.filter',start
);

assert.ok(start>=0&&end>start);

const block=new vm.Script(
 source.slice(start,end)+
 '\nresult={defs:uSensitiveDefs.concat(uLunarDefs,uMirrorDefs,uCuspDefs,uMidDefs)};'
);

const norm=x=>((x%360)+360)%360;

const midpoint=(a,b)=>
 norm(a+(norm(b-a+180)-180)/2);

let checks=0;
let scenarios=0;

for(let angle=0;angle<360;angle+=5){
 for(const uncertain of [false,true]){
  for(const mode of [0,1,2,3]){

   const A2=Array.from(
    {length:31},
    (_,i)=>norm(angle+i*13.25)
   );

   const B=A2.map(x=>norm(x+17.5));

   const points=[];

   function context(v){
    return {
     positions:v,
     midpoint,
     axis:i=>norm(v[0]+i*31),
     ephemeris:i=>norm(v[0]+i*19)
    };
   }

   function selected(key){
    if(mode===0)return false;
    if(mode===1)return true;
    if(mode===2)return key.includes('mid');
    return !key.includes('mid');
   }

   const sandbox={
    uranianSymbolismId,
    A2,B,J:2451545,T:2460000,E2:0,
    p:{
     lat:38.42,
     lon:27.14,
     h:'Placidus',
     birthTimeStatus:uncertain?
      'Bilinmiyor':'Biliniyor'
    },
    names:Array.from(
     {length:31},(_,i)=>'P'+i
    ),
    glyph:Array.from(
     {length:31},(_,i)=>'G'+i
    ),
    cfg:new Proxy({},{
     get:(_,k)=>selected(String(k))
    }),
    birthTimeUncertain:()=>uncertain,
    resolveContextIndicator,
    shortArcMidpoint:midpoint,
    transitPatternIndicators(layer,keys){
     return keys.map(key=>({
      key,
      x:resolveContextIndicator(
       key,context(layer.v)
      )
     })).filter(q=>Number.isFinite(q.x));
    },
    add(n,x,sym,col,y){
     points.push({n,x,sym,col,y});
    },
    result:null
   };

   vm.createContext(sandbox);
   block.runInContext(sandbox);

   const defs=sandbox.result.defs;

   assert.equal(defs.length,122);

   assert.equal(
    new Set(defs.map(v=>v[0])).size,
    122
   );

   checks+=2;

   const expected=defs.filter(
    ([key,name,tag,timeDependent])=>{
     if(!selected('uSensitive_'+key))
      return false;

     if(!uncertain)return true;

     return !(
      timeDependent||
      key.startsWith('cusp')||
      ['vertex','antiV','east',
       'opp29','opp30'].includes(key)
     );
    }
   );

   assert.equal(
    points.length,expected.length
   );

   checks++;

   for(const [key,name] of expected){
    const point=points.find(
     p=>p.n===name
    );

    assert.ok(point);

    assert.equal(
     point.x,
     resolveContextIndicator(
      key,context(A2)
     )
    );

    assert.equal(
     point.y,
     resolveContextIndicator(
      key,context(B)
     )
    );

    assert.ok(
     point.x>=0&&point.x<360
    );

    checks+=4;
   }

   for(const d of [360,90,45,22.5]){
    const rows=fourAxisContacts(
     points,angle,d,1
    );

    assert.equal(rows.length,4);

    checks++;

    for(const arm of rows){
     for(const point of points){

      const residual=norm(
       (point.x-arm.longitude)*
       360/d+180
      )-180;

      const distance=
       Math.abs(residual*d/360);

      const found=arm.contacts.some(
       q=>q.n===point.n
      );

      assert.equal(
       found,distance<=1+1e-10
      );

      checks++;
     }
    }
   }

   scenarios++;
  }
 }
}

console.log(
 'CLEAN-18D-04D2E PASS:',checks
);

console.log('Scenarios:',scenarios);
