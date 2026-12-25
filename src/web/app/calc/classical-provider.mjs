import {r31HourEngine,resolveBirthHour,r31Rise,r31HouseInfo} from './election-core.mjs';
import {readTrueAltitude,readHouseFrame,lotSectCore} from './ephemeris-core.mjs';
// Explicit engine and geographic context; no UI or global state.
export function createClassicalProvider(sw,{engine,lon,lat,offset,flags,system}){
 return Object.freeze({
  hours:()=>r31HourEngine(sw,engine,lon,lat,offset),
  birthHour:t=>resolveBirthHour(sw,t,engine,lon,lat,offset),
  rise:(t,i,k,disc=false)=>r31Rise(sw,t,i,engine,lon,lat,k,disc),
  altitude:(t,i)=>readTrueAltitude(sw,t,i,engine,lon,lat),
  sect:t=>lotSectCore(t,engine,lon,lat,sw),
  houses:t=>{
   if(!system)throw Error('Seçili ev sistemi geçersiz.');
   const h=readHouseFrame(sw,t,flags,lat,lon,system),cusps=h.cusps.slice(1),ac=h.ascmc[0];
   if(!r31HouseInfo(cusps,ac,ac))throw Error('Evler/ASC doğrulanamadı; seçim verisi eksik.');
   return {cusps,ac};
  }
 });
}
