import assert from 'node:assert/strict';
import {createEngineLifecycle} from '../src/api/civil-engine.mjs';
import {swissProvider} from '../src/api/swiss-provider.mjs';
for(const root of ['src','www']){
 const path=root==='src'?'src/web':'www';
 const {crossings}=await import('../www/app/calc/event-search.mjs');
 const {scan}=await import('../'+path+'/app/calc/chart-study.mjs');
 const {solarPanel}=await import('../www/app/ui/solar-year.mjs');
 const {solarYear,nextSolarReturn,overlaps}=await import('../'+root+'/api/solar-year.mjs');
 const params={from:0,to:4,movers:[{id:1,name:'Mars'}],targets:[{name:'ASC',sr:10,x:11}],angles:[0,0],orb:1,crossings,read:t=>[10+t,1]};
 const run=patch=>solarYear({...params,...patch});
 const r=await run({});
 assert.equal(r.events.length,1);assert.equal(r.events[0].t,0);assert.equal(r.events[0].natal[0].orb,1);
 assert.equal((await run({read:t=>[6+t,1]})).events.length,0);
 assert.equal((await run({read:t=>[8+t,1]})).events.length,1);
 const retro=await run({read:t=>[10+(t-1)*(t-2)*(t-3),3*t*t-12*t+11]});
 assert.deepEqual(retro.events.map(v=>[v.t,Math.sign(v.speed)]),[[1,1],[2,-1],[3,1]]);
 assert.equal((await run({read:t=>[10+(t-2)**2,2*(t-2)]})).events.length,1);
 assert.equal((await run({read:t=>[(358+t)%360,1],targets:[{sr:0,x:359,name:'MC'}]})).events[0].t,2);
 assert.equal((await run({read:t=>[68+t,1],angles:[60]})).events[0].t,2);
 assert.equal((await run({read:t=>[308+t,1],angles:[60]})).events[0].t,2);
 assert.equal((await run({read:t=>[188+t,1],angles:[180]})).events.length,1);
 assert.equal((await run({targets:params.targets.concat({name:'1.ev',sr:10,x:12})})).events.length,2);
 assert.equal(overlaps(1,[{x:359}], [0],1).length,0);
 assert.equal((await run({read:()=>null})).warnings.length,1);
 await assert.rejects(run({orb:NaN}));await assert.rejects(run({targets:[]}));
 let stop=false;assert.equal(await run({pause:()=>{stop=true},cancelled:()=>stop}),null);
 const opts={from:2451545,to:2451910,labels:Array.from({length:99},(_,i)=>'<x>'+i)};
 const panel=solarPanel({...opts,known:true});
 assert.ok(panel.includes('12. ev')&&panel.includes('Vertex')&&!panel.includes('<x>'));
 assert.equal(panel.match(/value="a\d+"/g).length,88);
 assert.ok(!solarPanel({...opts,known:false}).includes('Vertex'));
 const diff=(a,b)=>((a-b+540)%360)-180;
 assert.throws(()=>nextSolarReturn(0,1,()=>null,scan,diff));
 const lifecycle=createEngineLifecycle(swissProvider);
 try{
  const sw=await lifecycle.start();
  const read=(t,i)=>{const a=sw.swe_calc_ut(t,i,260);return [a[0],a[3]];};
  const from=2451545,sun=read(from,0)[0],to=nextSolarReturn(from,sun,t=>read(t,0)[0],scan,diff);
  assert.ok(to-from>365&&to-from<366&&Math.abs(diff(read(to,0)[0],sun))<1e-6);
  const live=await run({from,to,read,movers:[{id:0,name:'Güneş'}],angles:[0,90,180],targets:[{name:'Güneş',sr:sun,x:sun}]});
  assert.equal(live.warnings.length,0);assert.deepEqual(live.events.map(e=>e.angle),[0,90,180,90]);
  console.log(root,'solar return',to-from,'days',live.events.length,'contacts');
 }finally{lifecycle.close();}
}
// Sensitive IDs can start with a but only a followed by digits denotes an asteroid.
const {bindSolar}=await import('../www/app/ui/solar-year.mjs');
const fields=Object.fromEntries(['[data-output]','[role=status]','[data-start]','[data-stop]','[data-defaults]','[data-orb]'].map(k=>[k,{valueAsNumber:1}]));
const selections={'[data-movers]':['4'],'[data-targets]':['apogee','antiV','a17'],'[data-angles]':['0']};
const root={isConnected:false,querySelector:s=>fields[s],querySelectorAll:s=>(selections[s.split(' ')[0]]??[]).map(value=>({value}))};
const calls=[];
bindSolar(root,{from:0,to:1,jd:-1,labels:[],extra:key=>{calls.push(key);return 7;},read:(t,i)=>{calls.push(i);return [10,1];}});
await fields['[data-start]'].onclick();
assert.deepEqual(calls,['apogee','apogee','antiV','antiV',17,17]);
