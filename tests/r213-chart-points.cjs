const assert=require("node:assert/strict");
(async()=>{const {resolveChartPoints}=await import("../www/app/calc/minor.mjs");
function calc(j, e) {
  const a = ids().map((_, i) => point(j, i, e));
  try {
    const system = "PKEWRC"[houses.indexOf(p.h)];
    if (!system || !Number.isFinite(j) || !Number.isFinite(+p.lat) || Math.abs(+p.lat) >= 90 || !Number.isFinite(+p.lon) || Math.abs(+p.lon) > 180) throw Error("Geçersiz ev hesaplama girdisi");
    const h = sw.swe_houses_ex(j, sid(), +p.lat, +p.lon, system);
    const values = [...h.cusps.slice(1), ...h.ascmc.slice(0, 2)];
    if (values.length !== 14 || values.some(x => !Number.isFinite(x) || x < 0 || x >= 360)) throw Error("Geçersiz ev sonucu");
    a.push(...values.map(x => [x, 0]));
  } catch { while (a.length < 31) a.push(null); }
  return a;
}
const ids=()=>Array.from({length:17},(_,i)=>i),point=(j,i,e)=>[i,e],houses=['P','K','E','W','R','C'];let p,sw,sid,n=0;for(const h of [...houses,'bad'])for(const lat of [-90,-89,0,89,90,NaN])for(const lon of [-181,-180,0,180,181])for(const j of [2451545,NaN])for(const mode of [0,65536])for(const kind of [0,1,2,3]){p={h,lat,lon};sid=()=>mode;sw={swe_houses_ex:(...args)=>{if(kind===3)throw Error();return {cusps:Array.from({length:kind===2?12:13},(_,i)=>kind===1&&i===1?360:i),ascmc:[100,200]}}};assert.deepEqual(resolveChartPoints(j,0,{ids,point,houses,p,sw,sid}),calc(j,0));n++;}console.log('R213 PASS',n);})().catch(e=>{console.error(e);process.exitCode=1});
