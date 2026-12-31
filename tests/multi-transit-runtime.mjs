import assert from 'node:assert/strict';
import {openMultiTransit} from '../src/api/pro-transit.mjs';
import {scanAspectPassesBatch} from '../src/api/multi-transit.mjs';

const api=await openMultiTransit();
try{
 const chart={id:'runtime-chart',name:'Gerçek efemeris test haritası',natal:2451545,
  p:{date:'01.01.2000',time:'12:00:00',zone:'+00:00',lat:'38.4',lon:'27.1',place:'İzmir'}};
 const profile=chart.p,from=2460000,to=2460001;
 assert.ok(Math.abs(api.readPoint('point:vertex',from,profile)[1])>100,'Transit Vertex has a calculated daily speed');
 for(const id of ['planet:0','planet:6','node:north:true','asteroid:2060','point:lilith:mean','point:lilith:osculating','point:vertex','axis:asc','axis:dsc','axis:mc','axis:ic','house:1','house:10']){
  const v=api.readPoint(id,from,profile);
  assert.ok(v&&Number.isFinite(v[0])&&Number.isFinite(v[1]),'Finite Swiss vector '+id);
 }
 const asc=api.readPoint('axis:asc',from,profile)[0],dsc=api.readPoint('axis:dsc',from,profile)[0];
 const mc=api.readPoint('axis:mc',from,profile)[0],ic=api.readPoint('axis:ic',from,profile)[0];
 assert.ok(Math.abs(((dsc-asc-180+540)%360)-180)<1e-8);
 assert.ok(Math.abs(((ic-mc-180+540)%360)-180)<1e-8);
 const natal=api.buildContexts(chart,'natal',from,to,['planet:0','planet:1','axis:asc']);
 assert.equal(natal.length,1);
 assert.ok(Number.isFinite(natal[0].readTarget('planet:0',from)[0]));
 assert.throws(()=>api.buildContexts({...chart,birthStatus:'Belirsiz'},'natal',from,to,['axis:asc']),/doğum saatinin doğrulanması/i);
 for(const type of ['solar-return','lunar-return','solar-arc'])assert.throws(()=>api.buildContexts({...chart,birthStatus:'Belirsiz'},type,from,to,['planet:0']),/doğum saatinin doğrulanması/i);
 const approximateNatal=api.buildContexts({...chart,birthStatus:'Yaklaşık'},'natal',from,to,['planet:1']);
 assert.match(approximateNatal[0].chartName,/Yaklaşık doğum saati/);
 const noPlace={...chart,birthStatus:'Belirsiz',p:{date:'01.01.2000'}};
 const planetOnlyProf=api.buildContexts(noPlace,'profection',from,to,['planet:0']);
 assert.ok(planetOnlyProf.length>=1&&Number.isFinite(planetOnlyProf[0].readTarget('planet:0',from)[0]));
 const wrap=x=>((x+540)%360)-180,norm=x=>((x%360)+360)%360;
 const natalSun=api.readPoint('planet:0',chart.natal,profile)[0],natalMoon=api.readPoint('planet:1',chart.natal,profile)[0];
 const arc=api.buildContexts(chart,'solar-arc',from,to,['planet:0','planet:1']);
 const arcMoon=arc[0].readTarget('planet:1',from)[0],progressedSun=api.readPoint('planet:0',chart.natal+(from-chart.natal)/365.2422,profile)[0];
 assert.ok(Math.abs(wrap(arcMoon-norm(api.readPoint('planet:1',chart.natal,profile)[0]+wrap(progressedSun-natalSun))))<1e-5);
 for(const [date,natal,birthday] of [['01.01.2000',2451545,2451911],['29.02.2000',2451604,2451970]]){
  const person={...chart,natal,p:{...profile,date}};
  const dt=1/86400;
  const periods=api.buildContexts(person,'profection',birthday-dt,birthday+dt,['planet:0']);
  assert.deepEqual(periods.map(x=>[x.age,x.from,x.to]),[[0,birthday-dt,birthday],[1,birthday,birthday+dt]]);
  assert.equal(api.buildContexts(person,'profection',birthday,birthday+dt,['planet:0'])[0].age,1);
  assert.throws(()=>api.buildContexts(person,'profection',natal-dt,natal+dt,['planet:0']),/doğumdan önce/);
 }
 const prof=api.buildContexts(chart,'profection',from,to,['planet:0','planet:1']);
 assert.ok(prof.length>=1);
 const profMoon=prof[0].readTarget('planet:1',from)[0];
 assert.ok(Math.abs(wrap(profMoon-norm(natalMoon+prof[0].age*30)))<1e-6);
 const solar=api.buildContexts(chart,'solar-return',from,to,['planet:0','planet:1']);
 assert.ok(solar.length>=1);
 const solarSun=api.readPoint('planet:0',solar[0].returnJD,profile)[0];
 assert.ok(Math.abs(wrap(solarSun-natalSun))<1e-5,'Solar Return exact solar longitude');
 assert.ok(Number.isFinite(solar[0].readTarget('planet:1',from)[0]));
 const relocated=api.buildContexts(chart,'solar-return',from,to,['axis:asc'],{'solar-return':{lat:51.5,lon:-0.12}});
 assert.equal(relocated[0].returnJD,solar[0].returnJD);
 assert.ok(Math.abs(wrap(relocated[0].readTarget('axis:asc',from)[0]-api.readPoint('axis:asc',solar[0].returnJD,{...profile,lat:51.5,lon:-0.12})[0]))<1e-8);
 assert.throws(()=>api.buildContexts(chart,'solar-return',from,to,['axis:asc'],{'solar-return':{lat:90,lon:0}}),/konumu geçersiz/);
 const lunar=api.buildContexts(chart,'lunar-return',from,to,['planet:0','planet:1']);
 assert.ok(lunar.length>=1);
 const lunarMoon=api.readPoint('planet:1',lunar[0].returnJD,profile)[0];
 assert.ok(Math.abs(wrap(lunarMoon-natalMoon))<1e-5,'Lunar Return exact lunar longitude');
 assert.ok(Number.isFinite(lunar[0].readTarget('planet:1',from)[0]));
 const transit=api.readPoint('planet:6',from,profile),target=natal[0].readTarget('planet:1',from);
 assert.ok(Number.isFinite(transit[0])&&Number.isFinite(target[0]));
 const result=scanAspectPassesBatch({readMover:t=>api.readPoint('planet:6',t,profile),
  readTarget:t=>natal[0].readTarget('planet:1',t),from,to,
  aspects:[{id:'conjunction',angle:0,orb:1},{id:'square',angle:90,orb:1}],step:.25});
 assert.equal(result.length,2);
 console.log('Multi-transit Swiss Ephemeris integration PASS · natal/SR/LR/solar arc/profection · points/axes/houses');
}finally{api.close();}
