// The current headless ES module is canonical. Generate the legacy script only.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'src/api/ephemeris-core.mjs'),'utf8');
const legacy=source.replace(/^export \{[^\n]*\};\n/gm,'').replace(/^export (?=function )/gm,'');
if(/^export\b/m.test(legacy))throw Error('Unsupported export in legacy ephemeris generation');
fs.writeFileSync(path.join(root,'src/engine/ephemeris-core.js'),legacy);
