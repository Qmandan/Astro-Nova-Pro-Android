import assert from 'node:assert/strict';
import fs from 'node:fs';
import {captureUranianSelectionUI,restoreUranianSelectionUI} from '../src/web/app/ui/uranian-selection-ui.mjs';
import {themes} from '../src/web/app/data/tables.mjs';
import {priorityAsteroidThemes} from '../src/api/priority-asteroid-themes.mjs';
import {planetSymbolism} from '../src/api/planet-symbolism.mjs';
const ids=['sensitive','lunar','mirror0-','mirror1-','cusps','midpoints','focus-tree','dial-view','asteroids'];
const panel=(id,open=false)=>({dataset:{uSelectionPanel:id},open});
const control=dataset=>({dataset,disabled:false,focus(v){this.focused=v;}});
const view={scrollX:0,scrollY:275,scrollTo(x,y){this.scrollX=x;this.scrollY=y;}};
const root=(panels,controls=[],active=null)=>({ownerDocument:{activeElement:active,defaultView:view},contains:el=>controls.includes(el),querySelectorAll:s=>s.startsWith('details')?panels:controls});
assert.equal(captureUranianSelectionUI(null),null);
assert.equal(captureUranianSelectionUI(root([])),null);
for(const key of ids){
 const previous=ids.map(id=>panel(id,id===key));
 const c=control({u:'uSensitive_vertex'});
 const state=captureUranianSelectionUI(root(previous,[c],c));
 const next=ids.map(id=>panel(id,id!==key));
 const replacement=control({u:'uSensitive_vertex'});
 const other=control({u:'uSensitive_antivertex'});
 view.scrollY=0;
 restoreUranianSelectionUI(root(next,[other,replacement]),state);
 assert.deepEqual(next.filter(p=>p.open).map(p=>p.dataset.uSelectionPanel),[key]);
 assert.deepEqual(replacement.focused,{preventScroll:true});
 assert.equal(view.scrollY,275);
 assert.equal(other.focused,undefined);
 // User may close a panel deliberately; a subsequent repaint must not reopen it.
 next.find(p=>p.dataset.uSelectionPanel===key).open=false;
 const closed=captureUranianSelectionUI(root(next));
 const again=ids.map(id=>panel(id,true));
 restoreUranianSelectionUI(root(again),closed);
 assert.ok(again.every(p=>!p.open));
}
const multi=captureUranianSelectionUI(root(ids.map(id=>panel(id,['sensitive','lunar','asteroids'].includes(id)))));
const all=ids.map(id=>panel(id));restoreUranianSelectionUI(root(all),multi);
assert.deepEqual(all.filter(p=>p.open).map(p=>p.dataset.uSelectionPanel),['sensitive','lunar','asteroids']);
const unrelated=panel('unrelated',true);restoreUranianSelectionUI(root([unrelated]),multi);assert.equal(unrelated.open,true);
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const s=fs.readFileSync(path,'utf8');
 const a=s.indexOf('function study() {'), b=s.indexOf('function showDial(',a), fn=s.slice(a,b);
 assert.ok(fn.indexOf('captureUranianSelectionUI')<fn.indexOf('bind17 = null'));
 assert.ok(fn.indexOf('restoreUranianSelectionUI')>fn.lastIndexOf('html(\n    "out",'));
 assert.ok(fn.indexOf('restoreUranianSelectionUI')<fn.lastIndexOf('workBindings();'));
 for(const id of ids.filter(x=>!x.startsWith('mirror'))) assert.ok(s.includes('data-u-selection-panel="'+id+'"'));
 assert.ok(s.includes("['mirror0-','Antiscia']")&&s.includes("['mirror1-','Contra-antiscia']")&&s.includes('data-u-selection-panel="\'+prefix+\'"'));
 assert.ok(s.includes("from './app/ui/uranian-selection-ui.mjs'"));
}
const built=await import('../www/app/ui/uranian-selection-ui.mjs');
assert.equal(typeof built.captureUranianSelectionUI,'function');
assert.equal(priorityAsteroidThemes.length,88);
assert.ok(priorityAsteroidThemes.every(r=>themes[r.mpc]?.trim()));
assert.ok(['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'].every(id=>planetSymbolism.get(id)?.tr));
console.log('CLEAN-18D-04D7H5B17 PASS: 9 panels preserve open/closed state, control focus and scroll; 88 asteroid keywords and 10 planet meanings preserved');
