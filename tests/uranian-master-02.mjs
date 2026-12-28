import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
for(const root of ['src','www']){
 const api=name=>import('../'+root+'/api/'+name+'.mjs');
 const calc=name=>import('../'+(root==='src'?'src/web':'www')+'/app/calc/'+name+'.mjs');
 const {contextReading,tagExtras}=await api('uranian-context');
 const contextView=await api('uranian-context-view'),masterView=await api('uranian-evidence-view'),masterEvidence=await api('uranian-evidence');
 const {catalog,pictures,references}=masterEvidence;
 const {matchPublishedAxisSource}=await api('axis-source-catalog');
 const {fourAxisContacts}=await api('four-axis');
 const {uranianMidpointId}=await api('uranian-symbolism-identity');
 const {uranianTimedLayers,prepareMidpointRows}=await calc('midpoints');
 const {uranianLayerMatches}=await calc('relationship-engine');
 const records=pictures('','tr','all',2);
 assert.equal(records.length,100);assert.equal(new Set(records.map(r=>r.pictureId)).size,100);
 for(const v of records.slice(68)){
  assert.equal(references(v.focusId,v.pair.toReversed(),'tr',2)[0].id,v.id);
  const args={pictureId:v.pictureId,master:2,observedOrb:0,orbLimit:1,focusLongitude:65,midpointLongitude:20};
  assert.equal(matchPublishedAxisSource(args)[0].text,v.tr);
  for(const x of [{scope:'transit'},{focusLongitude:42.5},{master:true},{observedOrb:1.1}])assert.deepEqual(matchPublishedAxisSource({...args,...x}),[]);
 }
 const items=catalog(),asteroids=items.filter(p=>p.category==='minor-body'),planets=items.filter(p=>p.category==='planet');
 assert.equal(asteroids.length,88);assert.equal(planets.length,10);
 let count=0;
 for(const [i,a] of asteroids.entries())for(const b of [...planets,...asteroids.slice(i+1)]){
  const r=contextReading('pair',a.id,[b.id]);
  assert.equal(r.exact,false);assert.equal(r.refs.length,3);
  assert.ok(r.text.includes(a.name)&&r.text.includes(b.name)&&r.refs.every(m=>m.author&&m.reference&&/^https?:/.test(m.source)));count++;
 }
 assert.equal(count,4708);
 assert.equal(contextReading('pair','asteroid:1',['asteroid:1']),null);
 assert.equal(contextReading('transit','unknown',['planet:sun','planet:moon']),null);
 assert.deepEqual(tagExtras([{n:'Asteroid 1 · X',x:10},{n:'Ceres',x:11}]),[{n:'asteroid:1',x:10}]);
 const html=fs.readFileSync((root==='src'?'src/web':'www')+'/runtime.html','utf8');
 const fn=vm.runInNewContext(html.slice(html.indexOf('function priorityLibraryResult('),html.indexOf('function bindPriorityLibrary('))+'\npriorityLibraryResult',{contextView,masterView,masterEvidence,readPersonalPictureEntries:()=>({}),esc:String,para:String,head:String,note:String,table:(h,r)=>r.join(' ')});
 assert.match(fn(items,'planet:sun',['asteroid:1']),/İkili okuma/);
 assert.match(fn(items,'planet:jupiter',['planet:moon','planet:venus']),/Sevgide mutluluk/);
 for(const d of [360,90,45,22.5]){
  const pts=['planet:sun','asteroid:1','asteroid:2','planet:mars'].map((symbolismId,i)=>({symbolismId,x:i*d/4,n:'<unsafe>'}));
  const arms=contextView.arms(fourAxisContacts(pts,0,d,0));
  assert.equal(arms.match(/<a rel/g)?.length,4);assert.ok(!arms.includes('<unsafe>'));
  assert.ok(contextView.arms(fourAxisContacts(pts,1,d,0)).includes('Temas yok'));
  const hits=prepareMidpointRows([{symbolismId:'asteroid:1',x:10},{symbolismId:'asteroid:2',x:12}],[],11,d,1,uranianMidpointId).filter(r=>Math.abs(r.gap)<1);
  const panel=contextView.timed(hits,[{symbolismId:'planet:mars',y:11}],[10],[11],[],[],d,0,uranianTimedLayers,uranianLayerMatches);
  for(const t of ['Transit','Solar Arc','Sekonder progresyon'])assert.ok(panel.includes(t+' (1)'));
  assert.equal(panel.match(/Kaynak temelli sentez/g)?.length,3);
 }
 console.log(root,'100 equations, 4708 pair combinations, four dials and three timing layers');
}
