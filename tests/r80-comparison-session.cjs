const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const ref=read('tests/fixtures/r79-comparison-reference.txt');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const norm=x=>(x%360+360)%360;
const names=Array.from({length:31},(_,i)=>'Body '+i);
const builtNames=['Eros','Psyche','Missing','Astraea'];
const minorIds=[433,16,777,5];
const userBodies=[{n:'Eros duplicate',id:433},{n:'Custom',id:999},{n:'Invalid low ID',id:0},{n:'Invalid fractional ID',id:3.5}];
const layerKeys=[...names.slice(11,17),...builtNames,...userBodies.map(x=>x.n)].map(n=>'minor:'+n);
const datePair=[1000,1000+365.2422*57];
const chartNames=['Natal','Transit','Progres','Solar Arc','Drakonik'];
const jd=(date,time,zone)=>Number(date);
const catalogs={names,builtNames,minorIds,userBodies,layerKeys};
function backend(initialMode=0){
  let mode=initialMode;
  const calls=[],sets=[];
  return {
    calls,sets,get mode(){return mode;},
    swe_set_sid_mode(m){mode=m;sets.push(m);},
    swe_calc_ut(j,id,flag){
      calls.push(['point',j,id,flag,mode]);
      // Simulate a rejected Swiss fallback and varying retrograde speeds.
      if(id===10777)return [40,0,0,-1,0,0,(flag&~7)|4];
      const x=norm(j*1.003+id*7+((flag&65536)?mode*4:0)+(flag&4?0.02:0));
      return [x,0,0,id%2?-0.2:0.3,0,0,flag];
    },
    swe_houses_ex(j,sid,lat,lon,system){
      calls.push(['houses',j,sid,lat,lon,system,mode]);
      const a=norm(j+lat+lon+mode);
      return {cusps:[0,...Array.from({length:12},(_,i)=>norm(a+30*i))],ascmc:[a,norm(a+90)]};
    }
  };
}
function legacy(globals){const c=vm.createContext(globals);vm.runInContext(ref,c);return c;}
(async()=>{
 const {chartEngine:C}=await import('../src/api/chart-engine.mjs');
 const {ephemerisCore:E}=await import('../src/api/ephemeris-core.mjs');
 let checks=0,parity=0;
 const eq=(a,b)=>{assert.deepStrictEqual(a,b);checks++};
 const ok=x=>{assert.ok(x);checks++};
 const frozen=x=>Object.freeze(x);
 const entries=C.comparisonMinorEntries(catalogs);
 eq(entries.map(x=>x.id),[1,2,3,4,2060,5145,433,16,777,5,999,0]);
 eq(entries.slice(0,6).map(x=>x.i),[11,12,13,14,15,16]);
 eq(entries.slice(6).map(x=>x.i),[31,32,33,34,36,37]);
 eq(C.comparisonMinorEntries({...catalogs,layerKeys:['minor:Custom']}),[{id:999,n:'Custom',j:11,i:36}]);
 eq(C.comparisonMinorEntries({...catalogs,layerKeys:[]}),[]);
 const base=frozen({z:'Tropikal',node:'Gerçek',h:'Placidus',lat:38.5,lon:27.5,birthTimeStatus:'Biliniyor'});
 const b=backend();
 eq(E.minorPoint(b,1000,433,base),[norm(1000*1.003+10433*7),-0.2]);
 eq(b.calls.at(-1),['point',1000,10433,258,0]);
 eq(E.minorPoint(b,1000,777,base),null);
 const callCount=b.calls.length;
 for(const [j,id] of [[NaN,433],[1000,2],[1000,3.5],[1000,undefined]])eq(E.minorPoint(b,j,id,base),null);
 eq(b.calls.length,callCount);
 eq(E.minorPoint({swe_calc_ut:()=>{throw Error('missing')}},1000,433,base),null);
 eq(E.minorPoint({swe_calc_ut:()=>[360,0,0,1,0,0,258]},1000,433,base),null);
 eq(E.minorPoint({swe_calc_ut:()=>[0,0,0,NaN,0,0,258]},1000,433,base),null);
 eq(E.minorPoint({swe_calc_ut:()=>[0,0,0,1,0,0,2]},1000,433,base),null);
 eq(E.minorPoint({swe_calc_ut:()=>[0,0,0,1,0,0,258]},1000,433,{...base,z:'Lahiri'}),null);
 eq(E.skyPoint(b,1000,10,1,base,minorIds,userBodies),E.point(b,1000,10,1,base));
 eq(E.skyPoint(b,1000,17,1,base,minorIds,userBodies),E.minorPoint(b,1000,433,base));
 eq(E.skyPoint(b,1000,22,1,base,minorIds,userBodies),E.minorPoint(b,1000,999,base));
 const view=frozen({name:'test',v:frozen([11]),speed:frozen([-.5]),raw:frozen([[11,-.5]])});
 const only=[entries[6]],calls=[];
 const extend=C.comparisonExtendRing(view,1000,5,only,(date,id)=>{calls.push([date,id]);return [358,-1]});
 eq(extend.v[31],3);eq(extend.raw[31],[3,null]);eq(extend.speed[31],null);
 eq(view.v.length,1);eq(calls,[[1000,433]]);
 eq(C.comparisonExtendRing(view,NaN,null,only,()=>{throw Error('no reads expected')}).raw[31],null);
 eq(C.comparisonExtendRing(view,1000,null,only,()=>[0,-1]).raw[31],[0,-1]);
 eq(C.comparisonExtendRing(view,1000,NaN,only,()=>[10,1]).raw[31],null);
 eq(C.comparisonExtendRing(view,1000,null,entries.slice(0,6),()=>{throw Error('no reads expected')}).v,[11]);
 eq(C.solarArcSigned(359,1),2);eq(C.solarArcSigned(1,359),-2);eq(C.solarArcShift([359,NaN],2),[1,null]);
 const statuses=['Biliniyor','Yaklaşık','Bilinmiyor','Belirtilmemiş'];
 // Compare numeric values, notices, extra slots and exact backend calculation
 // arguments against the unchanged R79 functions across 128 configurations.
 for(const z of ['Tropikal','Lahiri','Raman','Krishnamurti'])
 for(const node of ['Gerçek','Ortalama'])for(const engine of [0,1])
 for(const [idx,birthTimeStatus] of statuses.entries())for(const displayOnly of [false,true]){
   const settings=frozen({...base,z,node,birthTimeStatus,h:idx%2?'Koch':'Placidus'});
   const initial=E.ayanamsa(z),oldBackend=backend(initial),newBackend=backend(initial);
   const natal=E.calculate(oldBackend,datePair[0],engine,settings),transit=E.calculate(oldBackend,datePair[1],engine,settings);
   const saved=JSON.stringify([natal,transit]);oldBackend.calls.length=0;
   const c=legacy({...catalogs,p:settings,sw:oldBackend,E2:engine,charts:[[natal,natal],[transit,transit]],dates:datePair,chartNames,jd,esc});
   eq(structuredClone(c.ringMinorEntries()),entries);
   const session=C.comparisonSession({ephemeris:E,backend:newBackend,settings,engine,entries,julianDay:jd,escape:esc,displayOnly});
   const oldMain=c.mainLayers(displayOnly),newMain=session.mainLayers({natal,transit,dates:datePair,names:chartNames});
   eq(newMain,structuredClone(oldMain));parity++;
   eq(newBackend.calls,oldBackend.calls);
   eq(newBackend.mode,initial);
   eq(JSON.stringify([natal,transit]),saved);
   newBackend.calls.length=oldBackend.calls.length=0;
   const profile=frozen({name:'<A & B"',date:'2001',time:'12:00',zone:'+00:00',lat:51.5,lon:-0.1,birthTimeStatus:statuses[(idx+1)%4]});
   const oldProfile=c.profileLayer(profile,displayOnly),newProfile=session.profileLayer(profile);
   eq(newProfile,structuredClone(oldProfile));parity++;
   eq(newBackend.calls,oldBackend.calls);
   eq(newBackend.mode,initial);eq(c.p,settings);
   ok(newBackend.calls.some(x=>x[0]==='houses'&&x[3]===profile.lat&&x[4]===profile.lon));
   ok(newBackend.calls.filter(x=>x[0]==='point'&&x[2]>=10000).every(x=>(x[3]&7)===2));
 }
 // The new API can temporarily select a zodiac distinct from a shared backend's
 // active one and restores on both successful and throwing calculations.
 const shared=backend(3),restore=frozen({...base,z:'Raman'}),sidereal=frozen({...base,z:'Lahiri'});
 const profile={name:'X',date:'1000',time:'12:00',zone:'+00:00',lat:1,lon:2,birthTimeStatus:'Biliniyor'};
 const scoped=C.comparisonSession({ephemeris:E,backend:shared,settings:sidereal,restoreSettings:restore,engine:1,entries,julianDay:jd});
 eq(scoped.profileLayer(profile).raw[31],E.minorPoint(backend(1),1000,433,sidereal));
 eq(shared.sets,[1,3]);eq(shared.mode,3);
 const throwing=C.comparisonSession({ephemeris:E,backend:shared,settings:sidereal,restoreSettings:restore,engine:1,entries,julianDay:()=>{throw Error('invalid date')}});
 assert.throws(()=>throwing.profileLayer(profile),/invalid date/);checks++;eq(shared.mode,3);
 // Run the actual new UI adapter with p protected from assignment.
 const uiBackend=backend(),natal=E.calculate(uiBackend,datePair[0],0,base),transit=E.calculate(uiBackend,datePair[1],0,base);
 const globals={...catalogs,sw:uiBackend,ephemerisCore:E,chartEngine:C,E2:0,charts:[[natal],[transit]],dates:datePair,chartNames,jd,esc};
 let attemptedWrites=0;
 Object.defineProperty(globals,'p',{get:()=>base,set:()=>{attemptedWrites++;throw Error('Active profile must not change');}});
 const ui=vm.createContext(globals);
 const ring=read('src/charts/ring-model.js').split('function svgLayers(')[0],start=read('src/ui/app-start.js');
 vm.runInContext(read('src/charts/layer-model.js')+ring+start.slice(start.indexOf('function skyPoint('),start.indexOf('var orders =')),ui);
 eq(ui.profileLayer(profile),C.comparisonSession({ephemeris:E,backend:uiBackend,settings:base,engine:0,entries,julianDay:jd,escape:esc}).profileLayer(profile));
 eq(ui.mainLayers().length,5);eq(ui.skyPoint(1000,17,1),E.minorPoint(uiBackend,1000,433,base));
 eq(ui.extendRing(view,1000).raw[31],E.minorPoint(uiBackend,1000,433,base));
 eq(attemptedWrites,0);
 eq(read('src/engine/ephemeris-core.js'),read('src/api/ephemeris-core.mjs').replace(/^export \{[^\n]*\};\n/gm,'').replace(/^export (?=function )/gm,''));
 console.log(`R80: ${checks} checks, ${parity} R79 comparison parity cases PASS (simulated backend, no DOM)`);
})().catch(e=>{console.error(e);process.exitCode=1});
