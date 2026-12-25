const current=require('./read-current-medical.cjs');
const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=require('./read-app-source.cjs')(),h=fs.readFileSync('www/index.html','utf8');
const ctx=vm.createContext({});vm.runInContext(s.slice(0,s.indexOf('// app.js'))+'\nthis.api=medTransfer20;this.q=medLillyR.signQuality;this.c=medTemperScore;',ctx);
const api=require('../src/astrology/temperament-transfer');
for(const method of ['A','B','C'])for(const birthTime of ['exact','approximate','unknown','unspecified']){const rows=[{id:'x',quality:[1,-1],weight:7},{id:'y',quality:[-1,1],weight:6}];const input={method,birthTime,rows};a.equal(JSON.stringify(current.analysis.medTransfer20.transfer(input)),JSON.stringify(api.transfer(input)));}
for(let k=0;k<12;k++){const e=[0,0,0,0];e[k%4]=3;const t=current.analysis.medTemperScore(e),r=current.analysis.medTransfer20.transfer({method:'C',rows:[{id:'x',quality:current.core.medLillyR.signQuality(k*30),weight:3}]});a.equal(r.mathematicalClass,t.result);for(const key of ['hot','cold','wet','dry'])a.equal(r.scores[key],t[key]);}
a.ok(current.wiring());a.equal((current.runtime.match(/showTransfer\(transfer,/g)||[]).length,2);console.log('AO20: 74 assertions passed; browser core parity and C score parity; UI wiring static only');
