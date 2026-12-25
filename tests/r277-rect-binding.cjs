const assert=require('node:assert/strict');
(async()=>{
 const {createRectProvider}=await import('../www/app/calc/rect-provider.mjs');
 const {resolveRectModelPoint}=await import('../www/app/calc/birth-time-study.mjs');
 const {resolvePlanetPoint}=await import('../www/app/calc/minor.mjs');
 let n=0;
 for(const engine of [0,1])for(const flags of [0,65536])for(const shift of [0,12,90]){
 const sw={swe_calc_ut:(j,i,f)=>[(i+shift)%360,0,0,1,0,0,f],swe_get_ayanamsa_ex_ut:()=>shift,swe_houses_ex:(j,f,lat,lon,sys)=>({ascmc:[lat+shift,lon+shift]})};
 const bodyIds=Array.from({length:17},(_,i)=>i),sid=()=>flags,ids=()=>bodyIds;
 const p=createRectProvider(sw,{engine,flags,bodyIds,lat:30,lon:40,system:'P'});
 const long=(j,i)=>resolvePlanetPoint(j,i,engine,{sw,ids,sid})?.[0];
 for(const i of [0,1,10,40,47,60,61,62]){assert.equal(p.modelRead(2451545,i),resolveRectModelPoint(2451545,i,{sid,engine,sw,long}));n++;}
 assert.deepEqual(p.readHouses(2451545),[30+shift,40+shift]);assert.equal(p.read(2451545,0),shift);n+=2;
 }
 console.log('R277 PASS',n);
})().catch(e=>{console.error(e);process.exit(1)});
