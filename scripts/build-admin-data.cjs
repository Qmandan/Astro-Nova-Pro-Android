const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
fs.writeFileSync(path.join(root,'src/api/admin-data.mjs'),read('src/astrology/reference-registry.js')+read('src/ui/results.js')+'export {sourceRegistry,referenceProfiles,profileVersion,results_default as auditResults};\n');
