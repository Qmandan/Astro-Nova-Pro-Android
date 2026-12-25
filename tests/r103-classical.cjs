const assert=require('node:assert/strict');
(async()=>{const {chartEngine:e}=await import('../src/api/chart-engine.mjs');
assert.ok(e.version>=39);const a=Array(31).fill(0);for(let i=0;i<12;i++)a[17+i]=i*30;for(let i=0;i<7;i++)a[i]=i*30+1;
const w=e.classicalDefaultBonus();assert.deepEqual(e.classicalHousePoints(a,w).points,w.slice(0,7));assert.equal(e.classicalHousePoints(a,[]),null);
for(let i=0;i<7;i++){assert.equal(e.classicalRulerPoints(i,7)[i],7);assert.deepEqual(e.classicalWinners(e.classicalRulerPoints(i,7)),[i]);}
assert.deepEqual(e.classicalWinners([1,1,0,0,0,0,0]),[0,1]);assert.deepEqual(e.classicalWinners(Array(7).fill(0)),[]);
const rows=[{id:'a',auto:[1,2,3,4,5,6,7]}];assert.equal(e.classicalMatrixTotals(rows).complete,true);assert.equal(e.classicalMatrixTotals(rows,{a_0:9},true).totals[0],9);assert.equal(e.classicalMatrixTotals(rows,{a_0:-1},true).complete,false);assert.equal(e.classicalMatrixTotals([{id:'b',auto:null}],{},true).complete,false);
assert.equal(e.classicalLordCandidateU(a,1,Array(7).fill(1),{Regulus:1,Spica:2,Algol:3}).rows.length,7);console.log('R103 PASS');})().catch(e=>{console.error(e);process.exit(1)});
