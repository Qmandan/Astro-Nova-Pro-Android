const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {renderUranianDial}=await import('../www/app/chart/uranian-renderer.mjs');
 const {uranianDialXY,uranianDialLayout}=await import('../www/app/calc/uranian-renderer.mjs');
 const c=vm.createContext({});for(const f of ['src/uranian/midpoints.js','src/charts/uranian-renderer.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 let n=0;for(const d of [360,90,45,22.5])for(const clockwise of [false,true])for(const count of [3,60,180]){
 const list=Array.from({length:count},(_,i)=>({x:i*137.5%360,n:'P'+i,sym:'P',col:'#123456'}));
 const q=list[0];for(const x of [0,d/4,d/2,3*d/4,d-.01])assert.deepEqual(uranianDialXY(x,100,d,clockwise),Array.from(c.uranianDialXY(x,100,d,clockwise)));
 assert.equal(JSON.stringify(uranianDialLayout(list,q,d,clockwise)),JSON.stringify(c.uranianDialLayout(list,q,d,clockwise)));
 const {svg}=renderUranianDial({list,q,d,clockwise,z:q.x,hits:[],visible:()=>true,minorInfo:()=>null});assert.equal((svg.match(/<svg\b/g)||[]).length,1);assert.equal((svg.match(/<\/svg>/g)||[]).length,1);n++;
 }
 const runtime=fs.readFileSync('www/runtime.html','utf8');assert.ok(runtime.includes("import {renderUranianDial} from './app/chart/uranian-renderer.mjs'"));assert.ok(runtime.includes('const {svg,layout}=renderUranianDial({list,q,d,clockwise,z,hits,visible,minorInfo,fourAxis:cfg.uFourAxis===true})'));assert.ok(runtime.includes(' + svg + "</div><div id=utree>'));assert.ok(runtime.includes('clockwise:e3.target.value==="cw"'));assert.ok(runtime.includes('profileStorage.anChartView = JSON.stringify(drawOptions)'));assert.ok(runtime.includes('drawOptions.dial = saved.dial'));assert.ok(fs.readFileSync('www/sw.js','utf8').includes('./app/chart/uranian-renderer.mjs'));console.log('R229 PASS',n,'geometry/layout scenarios + integration checks');
})().catch(e=>{console.error(e);process.exitCode=1});
