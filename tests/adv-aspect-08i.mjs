import assert from 'node:assert/strict';
import {extendedAspects,styleNatalLines,natalPolicy,setNatalGroup} from '../src/api/natal-aspects.mjs';
import {prepareMainAspects,selectedNatalAspects,selectedMatrixHit,prepareMainIndicators} from '../src/api/ring-data.mjs';
import {validateProfileTransfer} from '../src/api/aspect-profile-transfer.mjs';
import {renderCurrentMainAspects} from '../src/api/render-engine.mjs';
import {inspectIndicatorAspects} from '../src/api/aspect-inspector.mjs';

const angles=[0,60,90,120,180];
const main=(x,profilePolicy)=>prepareMainAspects({
 a2:[[0],[x]],same:true,list:[0,1],dial:false,V:{aspect:true,orb:6},profilePolicy
});
assert.equal(extendedAspects.length,15);
for(const {id,angle,orbMinutes} of extendedAspects){
 const policy={enabledAspects:{[id]:true},aspectColors:{[id]:'#1a2b3c'}};
 const a={key:'base:0',x:0},b={key:'base:1',x:angle};
 assert.deepEqual(main(angle,{}),[]);
 const lines=main(angle,policy);
 assert.equal(lines[0].angle,angle);
 styleNatalLines(lines);
 const svg=renderCurrentMainAspects({ordinary:lines,indicators:[],dial:false,M:360,A2:0,gap:0,aspectColors:policy.aspectColors});
 assert.ok(svg.includes('stroke="#1a2b3c"'));
 assert.equal(selectedNatalAspects([a,b],[],6,angles,policy)[0].angle,angle);
 assert.equal(selectedMatrixHit(a,b,6,angles,policy).angle,angle);
 assert.equal(selectedMatrixHit(a,{...b,key:'star:x'},6,angles,policy),null);
 const target={...b,key:'minor:Juno'};
 assert.equal(inspectIndicatorAspects({target,base:[a],policy})[0].orbMinutes,orbMinutes);
 assert.equal(main(angle+orbMinutes/60,policy).length,1);
 assert.equal(main(angle+orbMinutes/60+0.001,policy).length,0);
 policy.aspects={[id]:0};
 assert.equal(main(angle,policy).length,1);
 assert.equal(main(angle+0.001,policy).length,0);
 const json=JSON.stringify({version:1,profile:{id:'a',name:'A',policy,custom:[]}});
 assert.deepEqual(validateProfileTransfer(json).profile.policy,policy);
 policy.enabledAspects[id]=false;
 assert.deepEqual(main(angle,policy),[]);
}
const legacy={a2:[[0],[45]],planets:[0,1],dec:[0,0],keys:['minorLines'],minorOrb:2};
assert.equal(prepareMainIndicators(legacy).length,1);
for(const semisquare of [false,true])
 assert.equal(prepareMainIndicators({...legacy,profilePolicy:{enabledAspects:{semisquare}}}).length,0);
console.log('ADV-ASPECT-08I PASS');

// Exercise the actual inline controls and runtime bridge with in-memory storage.
import {readFileSync} from 'node:fs';
const runtime=readFileSync('src/web/runtime.html','utf8');
const design=readFileSync('src/web/design.js','utf8');
const bridge=runtime.slice(runtime.indexOf('    aspectSettingsState:()=>'),runtime.indexOf('    openAspectSettings:()=>'));
const api=Function('extendedAspects','natalPolicy','setNatalGroup','layerKeys',`
 const activeAspectProfile={id:'demo',name:'Test'};
 let activeAspectPolicy={};
 const drawOptions={orb:6},requireReady=()=>{},clone=structuredClone;
 const applyActiveAspectPolicy=p=>{activeAspectPolicy=p};
 let profile={id:'demo',policy:{}};
 const aspectProfileStore={
  list:async()=>({active:'demo',profiles:[profile]}),
  save:async p=>{profile=p}
 };
 return { ${bridge} };
`)(extendedAspects,natalPolicy,setNatalGroup,[]);
class Element{
 constructor(){this.children=[];this.style={};this.dataset={}}
 append(...nodes){this.children.push(...nodes)}
 setAttribute(k,v){this[k]=v}
 querySelectorAll(){return this.children.flatMap(c=>[c,...c.querySelectorAll()])}
}
const root=new Element();
const render=Function('document','api','root',`
 ${design.slice(design.indexOf('const el='),design.indexOf('const api='))}
 ${design.slice(design.indexOf('let aspectSettingsBusy'),design.indexOf('function renderAnalysis()'))}
 const analysis='Açılar',refreshChart=()=>{},fail=e=>{throw e};
 function renderAnalysis(){
  root.children=[];
  renderInlineAspectSettings(root,api().aspectSettingsState());
 }
 return renderAnalysis;
`)({createElement:()=>new Element()},()=>api,root);
render();
const find=fn=>root.querySelectorAll().find(fn);
const field=label=>find(n=>n['aria-label']===label);
assert.ok(find(n=>n.textContent==='Aktif profil · Test'));
assert.equal(root.querySelectorAll().filter(n=>n.role==='switch').length,20);
assert.equal(field('Septil etkin').checked,false);
find(n=>n['aria-controls']==='aspectRows-harmonic').onclick();
field('Septil etkin').checked=true;
await field('Septil etkin').onchange();
assert.equal(find(n=>n.id==='aspectRows-harmonic').hidden,false);
assert.equal(field('Septil etkin').checked,true);
field('Septil rengi').value='#884422';
await field('Septil rengi').onchange();
assert.equal(field('Septil rengi').value,'#884422');
const group=find(n=>n.children.includes(field('Septil orb')));
await group.children[2].onclick();
assert.equal(field('Septil orb').value,'1.5');
await assert.rejects(api.updateAspectSettings('unknown','aspects',30));
console.log('08I inline settings and profile bridge PASS');
await field('Harmonik açılar · Tümünü aç').onclick();
assert.equal(field('Quintil etkin').checked,true);
await field('Harmonik açılar · Tümünü kapat').onclick();
assert.equal(field('Septil etkin').checked,false);
assert.equal(field('Septil orb').value,'1.5');
assert.equal(field('Septil rengi').value,'#884422');
await api.updateAspectGroup('harmonic','reset');
render();
assert.equal(field('Septil orb').value,'1');
assert.equal(field('Septil rengi').value,'#8754c7');
assert.equal(field('Kare etkin').checked,true);
await assert.rejects(api.updateAspectGroup('unknown','reset'));

const initialState=api.aspectSettingsState;
api.aspectSettingsState=()=>{
 const state=initialState();
 return {...state,profile:{...state.profile,id:'second'}};
};
render();
assert.equal(find(n=>n.id==='aspectRows-harmonic').hidden,true);
find(n=>n['aria-controls']==='aspectRows-minor').onclick();
api.aspectSettingsState=initialState;
render();
assert.equal(find(n=>n.id==='aspectRows-harmonic').hidden,false);
assert.equal(find(n=>n.id==='aspectRows-minor').hidden,true);
console.log('08N-02A independent groups PASS');

// 08R-02B: real panel + bridge, in-memory storage, no browser required.
const phaseSelect=()=>field('Evre orbu için açı');
const phaseInput=(group,dir)=>field((group?'Diğer gösterge çiftleri':'Güneş veya Ay içeren çiftler')+' · '+(dir?'Uzaklaşan':'Yaklaşan'));
const phaseButton=text=>find(n=>n.textContent===text&&n.type==='button');
const typePhase=(i,j,value)=>{
 const n=phaseInput(i,j);n.value=value;n.oninput();
};
assert.equal(phaseSelect().children.length,20);
assert.equal(phaseSelect().value,'square');
for(const bad of ['-1','1:60','180:01','0.001','NaN']){
 typePhase(0,0,bad);
 assert.equal(phaseButton('Kaydet').disabled,true);
}
typePhase(0,0,'1:30');
typePhase(0,1,'1,5');
typePhase(1,0,'0');
typePhase(1,1,'');
assert.equal(phaseButton('Kaydet').disabled,false);
await phaseButton('Kaydet').onclick();
assert.deepEqual(api.aspectSettingsState().policy.phaseOrbs.square,{
 luminaryApplying:90,luminarySeparating:90,otherApplying:0
});
assert.equal(phaseInput(0,1).value,'1:30');
assert.equal(phaseInput(1,0).value,'0:00');
assert.equal(phaseInput(1,1).value,'');
phaseSelect().value='septile';
phaseSelect().onchange();
typePhase(1,1,'0:15');
await phaseButton('Kaydet').onclick();
assert.equal(phaseSelect().value,'septile');
assert.equal(phaseInput(1,1).value,'0:15');
const oldConfirm=globalThis.confirm;
try{
 globalThis.confirm=()=>false;
 await phaseButton('Bu açıyı sıfırla').onclick();
 assert.equal(api.aspectSettingsState().policy.phaseOrbs.septile.otherSeparating,15);
 globalThis.confirm=()=>true;
 await phaseButton('Bu açıyı sıfırla').onclick();
}finally{
 if(oldConfirm===undefined)delete globalThis.confirm;else globalThis.confirm=oldConfirm;
}
assert.equal(api.aspectSettingsState().policy.phaseOrbs.septile,undefined);
assert.equal(api.aspectSettingsState().policy.phaseOrbs.square.otherApplying,0);
await assert.rejects(api.updateAspectSettings('square','phaseOrbs',null,'old'),/profil değişti/);
for(const value of [{otherApplying:-1},{unknown:3},{},[],{otherApplying:10801}]){
 await assert.rejects(api.updateAspectSettings('square','phaseOrbs',value),/evre orbu/);
}
await api.updateAspectSettings('square','phaseOrbs',null);
assert.equal(api.aspectSettingsState().policy.phaseOrbs,undefined);
console.log('08R-02B phase editor and profile protection PASS');
