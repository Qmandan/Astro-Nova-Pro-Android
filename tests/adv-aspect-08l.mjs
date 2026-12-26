import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {r29AspectState} from '../www/app/calc/audit.mjs';
import {selectedNatalAspects} from '../src/api/ring-data.mjs';
import {formatNatalAngle,natalPolicy} from '../src/api/natal-aspects.mjs';
const runtime=readFileSync('src/web/runtime.html','utf8');
const source=runtime.slice(runtime.indexOf('    selectedAspects:()=>'),runtime.indexOf('    // Read only the original natal chart'));
const read=Function('r29AspectState','selectedNatalAspects','formatNatalAngle','natalPolicy',`
 const mode=0,natalReady=true,requireReady=()=>{},names=['A','B'],layerKeys=[];
 const drawOptions={orb:3},range=n=>Array.from({length:n},(_,i)=>i);
 return (points,all=[],activeAspectPolicy={})=>{
  const active=()=>points,collectNatalIndicators=()=>({all});
  return ({${source}}).selectedAspects();
 };
`)(r29AspectState,selectedNatalAspects,formatNatalAngle,natalPolicy);

const rows=[];
for(const [a,b,expected] of [
 [[359,2],[1,1],'Yaklaşan'],
 [[1,2],[359,1],'Uzaklaşan'],
 [[0,0],[91,-1],'Yaklaşan'],
 [[0,0],[89,-1],'Uzaklaşan'],
 [[0,0],[179,1],'Yaklaşan'],
 [[0,0],[181,1],'Uzaklaşan'],
 [[3,1],[63,2],'Kesin'],
 [[0,1],[121,1],'Bağıl durağan'],
 [[0,1],[121,null],'Hız yok'],
 [[0,null],[90,null],'Kesin']
]){
 const row=read([a,b])[0];
 assert.equal(row[4],expected);
 assert.equal(read([b,a])[0][4],expected);
 rows.push(row);
}
assert.equal(read([[0,0]],[{key:'minor:Juno',name:'Juno',x:46,speed:-1}],
 {enabledAspects:{semisquare:true}})[0][4],'Yaklaşan');
assert.equal(read([[0,0],[360/7+0.2,-1]],[],
 {enabledAspects:{septile:true}})[0][4],'Yaklaşan');
assert.equal(read([[0,0]],[{key:'ax29',name:'ASC',x:61}])[0][4],'Hız yok');
const design=readFileSync('src/web/design.js','utf8');
const el=(tag,text)=>({tag,text,children:[],style:{},setAttribute(){},
 append(...items){this.children.push(...items)},replaceChildren(){this.children=[]}});
const render=Function('el',design.slice(design.indexOf("let natalPhaseFilter="),design.indexOf('function renderAnalysis()'))+';return renderNatalAspectRows;')(el);
const dest=el('div');
render(dest,rows);
const [,select,table]=dest.children[0].children;
assert.equal(table.children.length,rows.length+1);
select.value='Yaklaşan';select.onchange();
assert.equal(table.children.length,4);
select.value='';select.onchange();
assert.equal(table.children.length,rows.length+1);
console.log('08L natal aspect phase and filter PASS');
