import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareRingData} from '../src/api/ring-data.mjs';
for(const root of ['src/web','www']){
 const {readLayers,visibleLayers,layerKey}=await import('../www/app/ui/solar-year.mjs');
 const storage={getItem:()=>null};
 assert.deepEqual(readLayers(storage),{natal:true,solar:true});
 assert.deepEqual(readLayers({getItem:()=>'{'}),{natal:true,solar:true});
 assert.deepEqual(readLayers({getItem:k=>{assert.equal(k,layerKey);return '{"natal":false,"solar":true}';}}),{natal:false,solar:true});
 const views=[{name:'Natal',v:[0,60]},{name:'Solar',v:[90,150]},{name:'Transit',v:[180,270]}];
 for(const natal of [false,true])for(const solar of [false,true]){
  const layers=visibleLayers(views,{natal,solar});
  assert.deepEqual(layers.map(v=>v.name),[...(solar?['Solar']:[]),...(natal?['Natal']:[]),'Transit']);
  const prepared=prepareRingData({layers,list:[0,1],orb:1,aspect:true});
  const allowed=new Set(layers.flatMap(v=>v.v));
  assert.ok(prepared.aspects.every(a=>allowed.has(a.x)&&allowed.has(a.y)));
  if(solar)assert.ok(prepared.aspects.some(a=>a.x===90&&a.y===180));
 }
 const runtime=fs.readFileSync(root+'/runtime.html','utf8'),ui=fs.readFileSync(root+'/app/ui/solar-year.mjs','utf8'),design=fs.readFileSync(root+'/design.js','utf8');
 assert.ok(runtime.includes('visibleLayers(views,flags)')&&runtime.includes('calc(time,engine)'));
 assert.ok(ui.includes('listRoot.hidden=true')&&ui.includes('listRoot.hidden=false')&&ui.includes('win.scrollTo(...xy)'));
 assert.ok(design.includes('dest._srScroll')&&design.includes('dest.scrollTop=saved.top'));
}
console.log('Solar Return layer combinations, aspect exclusion, persistence and navigation wiring PASS');
