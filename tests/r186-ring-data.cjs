const a=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)},configurable:true});
const {prepareRingData}=await import('../src/api/ring-data.mjs');const {renderPreparedRings}=await import('../src/api/render-engine.mjs');const {chartEngine}=await import('../src/api/chart-engine.mjs');let n=0;
for(const count of [1,2,3,4])for(const orb of [0,5,10])for(const labels of [true,false])for(const invalid of [true,false]){
 const v=Array(31).fill(0);for(let i=0;i<12;i++)v[17+i]=invalid?0:(i*30+17)%360;for(let i=0;i<11;i++)v[i]=(i*29.123+17)%360;
 const input={layers:Array.from({length:count},(_,k)=>({v:v.map((x,i)=>i<17?(x+k*7.23)%360:x),speed:Array(31).fill(1)})),list:[0,1,2,3,4,5,6,7,8,9,10],glyph:Array(31).fill('X'),names:Array(31).fill('Body'),signs:Array(12).fill('S'),colors:Array(31).fill('#123456'),element:[],aspect:true,orb,labels,view:{}};
 const prepared=prepareRingData(input);a.equal(renderPreparedRings(JSON.parse(JSON.stringify({...input,prepared}))),chartEngine.renderRings(input));a.throws(()=>renderPreparedRings(input));a.throws(()=>renderPreparedRings({...input,prepared,sourceGlyph:()=>''}));n++;
}console.log('R186: '+n+' JSON round-trip exact SVG parity cases');
})().catch(e=>{console.error(e);process.exitCode=1});
