import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectedMatrixHit} from '../src/api/ring-data.mjs';
import {extendedAspects,natalPolicy,natalMatrixPolicy,formatNatalAngle} from '../src/api/natal-aspects.mjs';
const html=readFileSync('src/web/runtime.html','utf8');
const start=html.indexOf('      if (t2 === 59) {');
assert.ok(start>0);
const matrix=Function('selectedMatrixHit','natalPolicy','natalMatrixPolicy','formatNatalAngle',`
 return (cfg={},activeAspectPolicy={},extras=true)=>{
 const range=n=>Array.from({length:n},(_,i)=>i),t2=59,ten=[0,1],names=['Güneş','Ay','Gizli'];
 const layerKeys=range(11).slice(2).map(i=>'hide'+i);
 const collectNatalIndicators=()=>({all:[{name:'Juno',key:'minor:Juno',x:60}]});
 const orb=2,drawOptions={orb,extras},major=[0,60,90,120,180],A2=[0,89,60],B=[90,180];
 const body=i=>names[i],distance=(a,b)=>Math.abs(a-b),box=()=>'',choose=()=>'',para=x=>x,deg=String,esc=String;
 const table=(head,rows)=>[head,...rows].flat().join('|');
 let s2='';
 ${html.slice(start,html.indexOf('      if(t2===60)',start))}
 return s2;
 };
`)(selectedMatrixHit,natalPolicy,natalMatrixPolicy,formatNatalAngle);
assert.match(matrix(),/Juno/);
assert.doesNotMatch(matrix(),/Gizli/);
assert.doesNotMatch(matrix({}, {},false),/Juno/);
assert.match(matrix(),/data-matrix-angle="90" data-matrix-sep="89" data-matrix-mode="profile"/);
assert.match(matrix(),/data-matrix-angle="60"/);
assert.doesNotMatch(matrix({natalMatrixFilter:1}),/data-matrix-angle="60"/);
assert.match(matrix({}, {enabledAspects:{square:false}},false),/eşleşme bulunamadı/);
assert.match(matrix({matrix:1}),/data-matrix-mode="1"/);
assert.match(matrix({matrix:2}),/data-matrix-mode="2"/);
const design=readFileSync('src/web/design.js','utf8');
const el=(tag,textContent)=>({tag,textContent,style:{},children:[],append(...nodes){this.children.push(...nodes)},
 replaceChildren(...nodes){this.children=nodes},setAttribute(k,v){this[k]=v}});
const button=(text,onclick)=>({...el('button',text),onclick});
const state={profile:{name:'Deneme'},extended:extendedAspects,policy:{aspectColors:{square:'#aaccee'}}};
const bind=Function('el','button','api',
 design.slice(design.indexOf('const majorAspectEntries='),design.indexOf('function aspectView(id)'))+
 design.slice(design.indexOf('function bindAspectMatrix('),design.indexOf('function wrapProjectionTables('))+
 ';return bindAspectMatrix;')(el,button,()=>({aspectSettingsState:()=>state}));
function hit(mode){
 return {dataset:{matrixAngle:'90',matrixSep:'89',matrixMode:mode},
 closest:()=>({cellIndex:1,parentElement:{cells:[el('td','Ay')]}}),replaceWith(node){this.control=node}};
}
let panel;
const scroll={before(node){panel=node}};
for(const mode of ['profile','1','2']){
 const a=hit(mode),b=hit(mode);
 bind({querySelectorAll:()=>[a,b],rows:[{cells:[null,el('th','Güneş')]}]},scroll);
 if(mode==='profile'){
  assert.equal(a.control.children[0].style.color,'#aaccee');
  assert.match(panel.children[0].textContent,/Deneme/);
 }else assert.doesNotMatch(panel.children[0].textContent,/Deneme/);
 a.control.onclick();
 if(mode==='1')assert.equal(panel.children[1].textContent,'Transit Ay · Kare · Natal Güneş');
 assert.match(panel.children[2].textContent,/Uzaklık 89,000° · Orb 1,000°/);
 b.control.onclick();
 assert.equal(a.control['aria-pressed'],'false');
 b.control.onclick();
 assert.equal(panel.children.length,2);
}
console.log('08P matrix profile, selection and detail PASS');
