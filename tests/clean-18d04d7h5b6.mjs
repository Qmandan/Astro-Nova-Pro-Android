import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineLifecycle} from '../src/api/civil-engine.mjs';
import {swissProvider} from '../src/api/swiss-provider.mjs';
import {createEphemerisService,ephemerisCore,readCheckedEphemeris,readHouseFrame} from '../src/api/ephemeris-core.mjs';
import {resolveSkyPoint,resolvePlanetPoint} from '../src/web/app/calc/minor.mjs';
import {extension} from '../src/web/app/calc/catalog.mjs';
import {uranianMinorStyle} from '../src/web/app/calc/uranian-renderer.mjs';
import {resolveContextIndicator} from '../src/api/indicator-context.mjs';
import {shortArcMidpoint} from '../www/app/calc/indicator-engine.mjs';
import {createUranianProvider} from '../www/app/calc/uranian-provider.mjs';
import {uranianSymbolismId,uranianDerivedId} from '../src/api/uranian-symbolism-identity.mjs';
import {init_minor,minor_default} from '../src/web/app/data/minor.mjs';
import {parseAsteroidFilename} from '../src/api/asteroid-ephemeris.mjs';

const fixture=JSON.parse(fs.readFileSync(new URL('./fixtures/clean-18d04d7h5b6-native.json',import.meta.url),'utf8'));
const mainIds=[1,2,3,4,2060,5145];
const mainSwiss=[17,18,19,20,15,16];
const runtime=fs.readFileSync(new URL('../src/web/runtime.html',import.meta.url),'utf8');
const builtRuntime=fs.readFileSync(new URL('../www/runtime.html',import.meta.url),'utf8');
const section=(src,a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return src.slice(i,j);};
const minorIds=vm.runInNewContext(section(runtime,'var minorIds = [','function skyPoint(')+'\nminorIds',{extension,builtNames:[]});
const ids=[...mainIds,...minorIds];
assert.equal(ids.length,88);assert.equal(new Set(ids).size,88);
init_minor();
const fileIds=Object.keys(minor_default).map(n=>parseAsteroidFilename(n)?.id).sort((a,b)=>a-b);
assert.equal(fileIds.length,82);
assert.deepEqual(fileIds,fixture.minorIds);
assert.deepEqual([...minorIds].sort((a,b)=>a-b),fileIds);
assert.equal(fixture.cases.length,8);
assert.equal(fixture.positionToleranceDeg,1e-5);
assert.equal(fixture.speedToleranceDegPerDay,1e-5);
const norm=x=>(x%360+360)%360;
const diff=(a,b)=>Math.abs(norm(a-b+180)-180);
let vectorCount=0, runtimeCount=0,maxPosition=0,maxSpeed=0;
function angle(actual,expected,label){
 assert.ok(Number.isFinite(actual)&&Number.isFinite(expected),label+' nonfinite');
 const d=diff(actual,expected);maxPosition=Math.max(maxPosition,d);
 assert.ok(d<=fixture.positionToleranceDeg,label+' difference '+d);
}
function vector(a,e,label){
 assert.ok(Array.isArray(a)&&a.length>=2,label+' unavailable');
 angle(a[0],e[0],label+' longitude');
 assert.ok(Number.isFinite(a[1]),label+' speed');
 const d=Math.abs(a[1]-e[1]);maxSpeed=Math.max(maxSpeed,d);
 assert.ok(d<=fixture.speedToleranceDegPerDay,label+' speed difference '+d);
 vectorCount++;
}
const settings=c=>({z:c.z,node:'Gerçek',h:'Placidus',lat:c.lat,lon:c.lon});
const baseIndexes=[...Array.from({length:11},(_,i)=>i),29,30];
function expectedSensitive(c){
 const v=i=>i===29?c.axes[0]:i===30?c.axes[1]:c.planets[i===10?11:i][0];
 const map=new Map([
 ['vertex',c.axes[3]],['antiV',norm(c.axes[3]+180)],['south',norm(v(10)+180)],
 ['east',c.axes[4]],['opp29',norm(v(29)+180)],['opp30',norm(v(30)+180)],
 ['mean',c.planets[10][0]],['true',c.planets[11][0]],['apogee',c.planets[12][0]],['osc',c.planets[13][0]]
 ]);
 for(let i=0;i<11;i++){map.set('mirror0-'+i,norm(180-v(i)));map.set('mirror1-'+i,norm(-v(i)));}
 c.cusps.forEach((x,i)=>map.set('cusp'+i,x));
 for(let a=0;a<baseIndexes.length;a++)for(let b=a+1;b<baseIndexes.length;b++){
  const i=baseIndexes[a],j=baseIndexes[b],d=norm(v(j)-v(i)+180)-180;
  assert.ok(Math.abs(Math.abs(d)-180)>1e-10);
  map.set(i===29&&j===30?'midACMC':'mid'+i+'-'+j,norm(v(i)+d/2));
 }
 assert.equal(map.size,122);
 return map;
}
function runtimeCheck(src,engine,svc,a,b,calc){
 const cfg={uh:false,ul:false,uCustomLots:false,dial:0};
 const keys=expectedSensitive(a);
 for(const key of keys.keys())cfg['uSensitive_'+key]=true;
 for(const id of ids)cfg['uaId_'+id]=true;
 // An unavailable custom asteroid must never be treated as longitude zero.
 const unknown=999999;cfg['uaId_'+unknown]=true;
 const localIds=[...minorIds];
 const userBodies=[{id:unknown,n:'Unavailable'}];
 const names=Array.from({length:31},(_,i)=>'Point '+i);
 const builtNames=localIds.map(i=>'Asteroid '+i);
 const p={...settings(a),birthTimeStatus:'Biliniyor'};
 const sid=()=>a.flags&65536;
 const point=(j,i,e)=>calc.resolvePlanetPoint(j,i,e,{sw:engine,ids:()=>ephemerisCore.ids('Gerçek'),sid});
 const skyPoint=(j,i,e=0)=>calc.resolveSkyPoint(j,i,e,{point,minorIds:localIds,userBodies,sw:engine,sid});
 const env={cfg,sw:engine,E2:0,sid,p,names,builtNames,minorIds:localIds,userBodies,colors:[],glyph:[],themes:{},scales:[90],range:n=>Array.from({length:n},(_,i)=>i),setViewHash(){},uranianAries:j=>createUranianProvider(engine,{sid,precisionSkyPoint:skyPoint,precisionPoint:point,skyPoint}).aries(j,0),uranianSymbolismId,uranianDerivedId,uranianMinorStyle,resolveContextIndicator,shortArcMidpoint,skyPoint,minorDisplayName:n=>n,birthTimeUncertain:v=>v==='Bilinmiyor',houses:['Placidus'],sharedIndicatorHouseFrame:(j,lat,lon)=>readHouseFrame(engine,j,sid(),lat,lon,'P'),checkedEphemeris:(j,i,e,f)=>readCheckedEphemeris(engine,j,i,e,f),layerCatalog:()=>({defs:new Map([...keys.keys()].map(k=>[k,{name:k,calc:true}]))})};
 vm.createContext(env);
 vm.runInContext(section(src,'function stableAsteroidIds()','function stableAsteroidSelected(')+section(src,'function stableUranianSelected(','function stableAsteroidScanSettings(')+section(src,'function minorInfo(','function minorIdentityNames(')+section(src,'function transitPatternIndicators(','function compositePatternIndicators(')+section(src,'function uranian(A2, B, J, T, N, X, minorNames, minorVals)','  let list = pts.filter')+'return pts; }',env);
 const A=svc.chart(a.jd,0,p).map(q=>q?.[0]??null),B=svc.chart(b.jd,0,p).map(q=>q?.[0]??null);
 engine.swe_set_sid_mode(a.z==='Lahiri'?1:0,0,0);
 const points=()=>env.uranian(A,B,a.jd,b.jd,names,A,builtNames.concat('Unavailable'),localIds.concat(unknown).map((_,i)=>skyPoint(a.jd,17+i)?.[0]));
 const records=points();
 const byId=new Map(records.map(o=>[o.symbolismId,o]));
 assert.equal(byId.size,records.length);
 assert.equal(records.length,13+1+89+122);
 const check=(id,x,y)=>{
  const row=byId.get(id);assert.ok(row,id);
  angle(row.x,x,'runtime natal '+id);angle(row.y,y,'runtime transit '+a.z+' '+id);runtimeCount+=2;
 };
 for(const id of ids)check('asteroid:'+id,a.asteroids[id][0],b.asteroids[id][0]);
 const keysB=expectedSensitive(b);
 for(const [key,x] of keys)check(uranianSymbolismId('sensitive',key)??uranianDerivedId(key),x,keysB.get(key));
 const missing=byId.get('asteroid:'+unknown);assert.ok(missing);assert.ok(!Number.isFinite(missing.x)&&!Number.isFinite(missing.y));
 // Reverse display ordering and retain selection/position by numerical identity.
 localIds.reverse();builtNames.reverse();
 const reordered=new Map(points().map(o=>[o.symbolismId,o]));
 for(const id of ids){assert.equal(reordered.get('asteroid:'+id).x,byId.get('asteroid:'+id).x);assert.equal(reordered.get('asteroid:'+id).y,byId.get('asteroid:'+id).y);}
 p.birthTimeStatus='Bilinmiyor';
 const uncertain=new Set(points().map(o=>o.symbolismId));
 for(const k of ['vertex','antiV','east','opp29','opp30','cusp0','midACMC','mid0-29'])assert.ok(!uncertain.has(uranianSymbolismId('sensitive',k)??uranianDerivedId(k)),k);
 for(const k of ['south','mean','true','apogee','osc','mirror0-0','mid0-1'])assert.ok(uncertain.has(uranianSymbolismId('sensitive',k)??uranianDerivedId(k)),k);
}
async function run(factory,provider,service,src,calc,cases){
 const life=factory(provider),engine=await life.start(),svc=service(engine,{z:'Tropikal'});
 try{
  for(const c of cases){
   const opt=settings(c),j=c.jd;
   const chart=svc.chart(j,0,opt);
   for(let i=0;i<mainIds.length;i++)vector(chart[11+i],c.asteroids[mainIds[i]],c.name+' '+c.z+' main '+mainIds[i]);
   for(const id of minorIds)vector(svc.minor(j,id,opt),c.asteroids[id],c.name+' '+c.z+' asteroid '+id);
   assert.equal(svc.minor(j,999999,opt),null);
   engine.swe_set_sid_mode(c.z==='Lahiri'?1:0,0,0);
   for(let i=0;i<ids.length;i++){
    const raw=engine.swe_calc_ut(j,i<6?mainSwiss[i]:10000+ids[i],c.flags);
    assert.equal(raw[6],c.asteroids[ids[i]][2]);
   }
   engine.swe_set_sid_mode(0,0,0);
  }
  for(const z of ['Tropikal','Lahiri']){
   const pair=fixture.cases.filter(c=>c.z===z&&c.lon===0);
   assert.equal(pair.length,2);
   runtimeCheck(src,engine,svc,pair[0],pair[1],calc);
  }
 }finally{life.close();}
}
await run(createEngineLifecycle,swissProvider,createEphemerisService,runtime,{resolveSkyPoint,resolvePlanetPoint},fixture.cases);
const builtCivil=await import('../www/api/civil-engine.mjs');
const builtProvider=await import('../www/api/swiss-provider.mjs');
const builtEphemeris=await import('../www/api/ephemeris-core.mjs');
const builtCalc=await import('../www/app/calc/minor.mjs');
await run(builtCivil.createEngineLifecycle,builtProvider.swissProvider,builtEphemeris.createEphemerisService,builtRuntime,builtCalc,[...fixture.cases].reverse());
assert.equal(vectorCount,1408);assert.equal(runtimeCount,1680);
console.log('CLEAN-18D-04D7H5B6 PASS: '+vectorCount+' asteroid vectors, '+runtimeCount+' natal/transit runtime longitudes; max position '+(maxPosition*3600).toFixed(8)+' arcsec; max speed '+maxSpeed.toExponential(5)+' deg/day');
