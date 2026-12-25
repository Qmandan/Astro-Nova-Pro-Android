const current=require('./read-current-medical.cjs');
const a=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),m=require('../src/astrology/lilly-temperament.js');
let n=0;const eq=(x,y)=>{a.deepEqual(x,y);n++};
const s=require('./read-app-source.cjs')(),html=fs.readFileSync('www/index.html','utf8');
const c=vm.createContext({});vm.runInContext(s.slice(0,s.indexOf('// app.js')),c);
for(const profile of ['A','B'])for(let i=0;i<7;i++){
 const p=[120,210,110,100,90,70,280];p[29]=0;p[10]=15;p[i]=null;
 const rows=m.chartRows(p,4,3,profile,Array(9).fill(2));eq(rows.find(r=>r.id===`planet-missing-${i}`).quality,null);eq(m.score(rows).result,'Yetersiz veri');
 eq(current.core.medLillyR.chartRows(p,4,3,profile,Array(9).fill(2)),rows);
}
let stored=JSON.stringify({method:'A',lord:'-1'});const storage={getItem:()=>stored,setItem:(k,v)=>{stored=v}};const p=current.prefs.loadMedicalPreferences(storage);eq(p.lord,'-1');current.prefs.saveMedicalPreferences(storage,p);eq(JSON.parse(stored).lord,'-1');eq(current.wiring(),true);eq(current.runtime.split('Doğum saati doğrulanmamış; sonuç geçici.').length-1,2);eq(current.runtime.includes('C modern basit puanlama tercihidir'),true);
console.log(`AO18: ${n} assertions passed; source checks for UI warnings, no browser interaction`);
