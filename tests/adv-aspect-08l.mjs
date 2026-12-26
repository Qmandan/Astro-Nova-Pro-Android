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
assert.equal(read([[0,0]],[{key:'ax29',name:'ASC',x:61}])[0][4],'Bağıl durağan');
const design=readFileSync('src/web/design.js','utf8');

const el=(tag,text)=>({
 tag,text,children:[],style:{},attrs:{},
 setAttribute(k,v){this.attrs[k]=v},
 append(...items){this.children.push(...items)},
 replaceChildren(){this.children=[]}
});
const button=(text,fn)=>{
 const b=el('button',text);
 b.onclick=fn;
 return b;
};
const norm=s=>String(s).toLocaleLowerCase('tr')
 .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .replace(/ı/g,'i');
const render=Function('el','button','norm',
 design.slice(
  design.indexOf("const aspectViews="),
  design.indexOf('function renderAnalysis()')
 )+';return renderNatalAspectRows;'
)(el,button,norm);
const dest=el('div');
render(dest,rows);
const [,controls,count,table]=dest.children[0].children;
const all=n=>[n,...n.children.flatMap(all)];
const nodes=all(controls);
const control=name=>nodes.find(n=>n.attrs['aria-label']===name);
const phase=control('Evre');
assert.equal(table.children.length,rows.length+1);
phase.value='Yaklaşan';
phase.onchange();
assert.equal(table.children.length,4);
phase.value='';
phase.onchange();
assert.equal(table.children.length,rows.length+1);
const angle=control('Açı');
angle.value=rows[0][2];
angle.onchange();
assert.equal(table.children.length,
 rows.filter(r=>r[2]===angle.value).length+1);
const reset=nodes.find(n=>n.tag==='button'&&n.text==='Filtreleri sıfırla');
reset.onclick();
assert.equal(table.children.length,rows.length+1);
assert.equal(count.textContent,rows.length+' / '+rows.length+' açı');
console.log('08L/08M aspect phase and filters PASS');

const memory=new Map();
const storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
function session(localStorage){
 const draw=Function('el','button','norm','localStorage',
  design.slice(design.indexOf('const aspectViews='),design.indexOf('function renderAnalysis()'))+
  ';return renderNatalAspectRows;')(el,button,norm,localStorage);
 return (id,data=rows)=>{
  const root=el('div');
  draw(root,data,id);
  const nodes=all(root);
  return name=>nodes.find(n=>n.attrs['aria-label']===name||(n.tag==='button'&&n.text===name));
 };
}
const open=session(storage);
const first=open('one');
const set=(node,value)=>{node.value=value;node.onchange()};
set(first('Evre'),'Yaklaşan');
set(first('Sıralama'),'wide');
first('Gösterge ara').value='Mercury';
first('Gösterge ara').oninput();
const second=open('two');
assert.equal(second('Evre').value,'');
assert.equal(second('Gösterge ara').value,'');
assert.equal(second('Sıralama').value,'orb');
set(second('Açı'),'90°');
assert.equal(open('one')('Gösterge ara').value,'Mercury');
const reopen=session(storage);
assert.equal(reopen('one')('Evre').value,'Yaklaşan');
assert.equal(reopen('one')('Sıralama').value,'wide');
assert.equal(reopen('one')('Gösterge ara').value,'');
assert.equal(reopen('two')('Açı').value,'90°');
assert.equal(reopen('two',rows.slice(0,1))('Açı').value,'');
reopen('one')('Filtreleri sıfırla').onclick();
assert.equal(session(storage)('one')('Evre').value,'');
assert.equal(session(storage)('two')('Açı').value,'90°');
for(const bad of ['{','{"filters":{"sort":"wrong","phase":2}}']){
 const read=session({getItem:()=>bad,setItem(){throw Error('blocked')}});
 assert.equal(read('one')('Sıralama').value,'orb');
 set(read('one')('Evre'),'Kesin');
 assert.equal(read('one')('Evre').value,'Kesin');
}
console.log('08N-02A profile filters PASS');

import {extendedAspects} from '../src/api/natal-aspects.mjs';
const labels=Function(design.slice(design.indexOf('const aspectViews='),design.indexOf('function renderAnalysis()'))+';return natalLabels;')();
const settings={profile:{name:'Özel'},extended:extendedAspects,policy:{aspectColors:{square:'#123456'}}};
const catalog=labels(settings);
assert.equal(catalog.size,20);
for(const item of catalog.values())assert.ok(item.mark&&item.name&&item.color);
assert.equal(catalog.get(51.429).name,'Septil');
const view=el('div');
render(view,[read([[0,0],[91,-1]])[0],read([[0,0],[60,1]])[0]],'test',settings);
const grid=view.children[0].children[3];
const [,exact,square]=grid.children;
for(const row of [exact,square])row.after=detail=>{
 grid.children.splice(grid.children.indexOf(row)+1,0,detail);
 detail.remove=()=>grid.children.splice(grid.children.indexOf(detail),1);
};
const tap=row=>row.children[2].children[0];
assert.equal(tap(square).children[0].style.color,'#123456');
assert.equal(tap(square).children[1].text,'Kare');
tap(square).onclick();
assert.equal(tap(square).attrs['aria-expanded'],'true');
assert.ok(all(grid.children[3]).some(n=>n.text==='Açısal uzaklık 91,000°'));
assert.ok(all(grid.children[3]).some(n=>n.text==='Orb 1,000° · Yaklaşan'));
tap(exact).onclick();
assert.equal(grid.children.length,4);
assert.equal(tap(square).attrs['aria-expanded'],'false');
tap(exact).onclick();
assert.equal(grid.children.length,3);
console.log('08N-03 aspect details PASS');
