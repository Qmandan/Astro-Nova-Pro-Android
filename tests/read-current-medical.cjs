const fs=require('node:fs'),a=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const runtime=read('www/runtime.html');
function wiring(){a.match(read('www/index.html'),/src="runtime\.html"/);for(const p of ['calc/temperament-core.mjs','calc/temperament-analysis.mjs','data/medical-preferences.mjs']){a.ok(runtime.includes(`./app/${p}`));a.equal(read(`www/app/${p}`),read(`src/web/app/${p}`));}a.match(runtime,/medPrefs=loadMedicalPreferences\(/);a.match(runtime,/saveMedicalPreferences\(/);return true;}
module.exports={runtime,wiring,core:require('../www/app/calc/temperament-core.mjs'),analysis:require('../www/app/calc/temperament-analysis.mjs'),prefs:require('../www/app/data/medical-preferences.mjs')};
