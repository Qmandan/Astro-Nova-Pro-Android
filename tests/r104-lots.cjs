const a=require('node:assert/strict');
(async()=>{const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
for(const [x,y] of [[0,1],[-1,0],[90,1],[-90,0],[91,null],[NaN,null]])a.equal(e.sectFromAltitude(x),y);
for(const sect of [0,1,null]){const n=Array(31).fill('x'),v=Array(31).fill(10);v[29]=350;v[1]=20;e.appendStandardLots(n,v,sect);a.equal(n.length,39);a.equal(v.length,39);a.equal(v[31],sect===null?null:sect?0:340);a.equal(v[34],350);}
a.equal(e.lotSectCore(1,0,0,0,{swe_calc_ut:()=>[10,0,1,0,0,0,2],swe_azalt:()=>[0,-5]}),0);a.equal(e.lotSectCore(1,0,0,90,{}),null);
a.equal(e.prenatalLunarPhase(100,[0],(t,i)=>i?10:10,()=>[99]).t,99);a.equal(e.prenatalLunarPhase(100,[0],()=>null,()=>[99]),null);a.equal(e.syzygyPhaseAlias(new Set(['preSyzygy','pre2']),{phase:180}),'pre2');a.deepEqual(e.lotDisplayIndices(40,'personal'),[8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39]);console.log('R104 PASS');})().catch(e=>{console.error(e);process.exit(1)});
