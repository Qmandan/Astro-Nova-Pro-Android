const a=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)},configurable:true});
const prep=await import("../src/api/ring-data.mjs");const r=await import('../src/api/render-engine.mjs');const {chartEngine:c}=await import('../src/api/chart-engine.mjs');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const base=Array(31).fill(0);for(let i=0;i<12;i++)base[17+i]=i*30;for(let i=0;i<11;i++)base[i]=i*31;
const signs=Array(12).fill('S'),glyph=Array(31).fill('X'),colors=Array(31).fill('#123456'),round=x=>JSON.parse(JSON.stringify(x));let n=0;
for(const asc of [0,17,359])for(const view of [{},{tags:false,guides:false},{hiddenPoints:['a'],hideHouses:true}]){
const points=[{x:20,name:'A & B',tag:'A',key:'a',color:'#123456',i:0},{x:21,name:'B',tag:'B',key:'b',color:'#123456',i:1},{x:null,name:'C',tag:'C',key:'c',color:'#123456',i:2}];
const input={points,asc,base,view,signs};a.deepEqual(r.renderAssignedNatal(round({...input,houseAssignments:prep.prepareOverlayHouses(points,base)})),c.renderNatalIndicators(points,asc,base,view,signs,esc));n++;
const p={a2:base,items:points,view,layerKeys:[],signs,glyph,colors};const old=c.renderPointWheel({...p,esc});a.deepEqual(r.renderAssignedPoints(round({...p,preparedHouses:prep.preparePointHouses(points,base)})),{...old,hidden:[...old.hidden]});n++;
for(const keys of []){const prof={i:0,house:1,active:0,months:[{i:1,house:2}]},center=[320,320],edge=200,names=['P'],rulers=Array(12).fill(0);const q={keys,prof,asc,center,edge,signNames:signs,names,rulers};const xy=(x,r)=>[320-r*Math.cos((x-asc)*Math.PI/180),320+r*Math.sin((x-asc)*Math.PI/180)];a.deepEqual(r.renderPreparedProfection(round(q)),c.renderProfectionOverlay(new Set(keys),prof,xy,edge,{signNames:signs,names,rulers,escape:esc}));n++;}
}
for(const f of [r.renderPreparedNatal,r.renderPreparedPoints,r.renderPreparedProfection]){a.throws(()=>f({callback:()=>0}));a.throws(()=>f({}));}
a.throws(()=>r.renderAssignedNatal({points:[]}));a.throws(()=>r.renderAssignedPoints({}));console.log('R190 PASS: '+n+' parity cases, 6 invalid input checks');
})().catch(e=>{console.error(e);process.exitCode=1});
