const assert=require("node:assert/strict");
(async()=>{const {resolvePlanetPoint}=await import("../www/app/calc/minor.mjs");
function point(j, i, e) {
  const flag = e ? 4 : 2;
  try {
    const a = sw.swe_calc_ut(j, ids()[i], flag + 256 + sid());
    if ((a[6] & 7) !== flag || !(a[6] & 256) || (a[6]&65536)!==sid() || !Number.isFinite(a[0]) || a[0] < 0 || a[0] >= 360 || !Number.isFinite(a[3])) return null;
    return [a[0], a[3]];
  } catch { return null; }
}
let sw,ids=()=>[0,1],sid;let n=0;for(const e of [0,1,2,undefined])for(const mode of [0,65536])for(const flags of [2,4,258,260,65794,65796])for(const lon of [-1,0,359.9,360,NaN])for(const speed of [-1,0,NaN]){sid=()=>mode;sw={swe_calc_ut:()=>[lon,0,0,speed,0,0,flags]};assert.deepEqual(resolvePlanetPoint(2451545,0,e,{sw,ids,sid}),point(2451545,0,e));n++;}sw={swe_calc_ut:()=>{throw Error()}};assert.equal(resolvePlanetPoint(0,0,0,{sw,ids,sid}),null);console.log("R212 PASS",n+1);})().catch(e=>{console.error(e);process.exitCode=1});
