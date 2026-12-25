import {resolveRectModelPoint,rectCachedRead} from './birth-time-study.mjs';
import {resolvePlanetPoint} from './minor.mjs';
import {readHouseFrame,readAyanamsaVector} from './ephemeris-core.mjs';
import {resolveUranianAries} from './pictures.mjs';
export function createRectProvider(sw,{engine,flags,bodyIds,lat,lon,system}){
  const sid=()=>flags, ids=()=>bodyIds;
  const long=(j,i)=>resolvePlanetPoint(j,i,engine,{sw,ids,sid})?.[0];
  return Object.freeze({read:rectCachedRead(long),modelRead:rectCachedRead((j,i)=>resolveRectModelPoint(j,i,{sid,engine,sw,long})),readHouses:j=>readHouseFrame(sw,j,flags,lat,lon,system).ascmc,readAries:j=>resolveUranianAries(j,engine,flags,(t,f)=>readAyanamsaVector(sw,t,f))});
}
