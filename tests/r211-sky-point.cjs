const assert=require("node:assert/strict");
(async()=>{const {resolveSkyPoint}=await import("../www/app/calc/minor.mjs");
function legacy(j, i2, engine) {
  if (i2 < 17) return point(j, i2, engine??E2);
  const id = minorIds[i2 - 17] ?? userBodies[i2 - 17 - minorIds.length]?.id;
  if (!Number.isInteger(id) || id < 5 || !Number.isFinite(j)) return null;
  try {
    const a2 = sw.swe_calc_ut(j, 1e4 + id, 258 + sid());
    return Number.isFinite(a2[0]) && a2[0] >= 0 && a2[0] < 360 && Number.isFinite(a2[3]) && (a2[6] & 7) === 2 && (a2[6] & 256) && (a2[6]&65536)===sid() ? [a2[0], a2[3]] : null;
  } catch {
    return null;
  }
}
let n=0; const E2=2, minorIds=[433,16], userBodies=[{id:99},{id:2}], point=(...a)=>a; for(const flag of [258,65794,0,257])for(const mode of [0,65536])for(const j of [NaN,0,2451545])for(const i of [0,16,17,18,19,20,21])for(const engine of [0,2,undefined]){const sid=()=>mode;const sw={swe_calc_ut:()=>[12,0,0,-1,0,0,flag]}; const expected=(()=>{if(i<17)return point(j,i,engine??E2);const id=minorIds[i-17]??userBodies[i-17-minorIds.length]?.id;if(!Number.isInteger(id)||id<5||!Number.isFinite(j))return null;return (flag&7)===2&&(flag&256)&&(flag&65536)===mode?[12,-1]:null;})();assert.deepEqual(resolveSkyPoint(j,i,engine??E2,{point,minorIds,userBodies,sw,sid}),expected);n++;}console.log("R211 PASS",n);})().catch(e=>{console.error(e);process.exitCode=1});
