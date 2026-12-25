const a=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
const {renderUranianDial}=await import('../www/app/chart/uranian-renderer.mjs');
const {renderEngine}=await import('../src/api/render-engine.mjs');const {chartEngine}=await import('../src/api/chart-engine.mjs');
const before=fs.readFileSync('src/charts/uranian-renderer.js','utf8');require('../scripts/sync-uranian-renderer.cjs')();a.equal(fs.readFileSync('src/charts/uranian-renderer.js','utf8'),before);
let n=0;for(const d of [360,90,45,22.5])for(const clockwise of [false,true])for(const count of [3,60,180])for(const uv of [{clockwise},{clockwise,degree:true,minute:true},{clockwise,sym:false,link:false,ticks:false,center:false}]){
const list=Array.from({length:count},(_,i)=>({x:i*137.5%360,n:i===0?'Koç noktası':'P'+i,sym:'P',col:'#123456',minor:i===1?0:undefined}));const q=list[0],hits=[{mid:10}],minorId=()=>1;
const expected=renderUranianDial({list,q,d,clockwise,z:q.x,hits,visible:k=>uv[k]??!['degree','minute'].includes(k),minorInfo:i=>({id:minorId(i)})});
for(const engine of [renderEngine,chartEngine])a.deepEqual(engine.renderUranianDial({d,list,q,hits,uv,minorId}),expected);n++;
}console.log('R230 PASS '+n+' scenarios across three APIs; deterministic generation');
})().catch(e=>{console.error(e);process.exitCode=1});
