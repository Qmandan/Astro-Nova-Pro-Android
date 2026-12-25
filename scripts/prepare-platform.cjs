const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const platform=process.argv[2];
if(!['android','ios'].includes(platform))throw Error('Expected android or ios');
const root=path.resolve(__dirname,'..');
const cli=path.join(root,'node_modules','@capacitor','cli','bin','capacitor');
function cap(...args){const r=spawnSync(process.execPath,[cli,...args],{cwd:root,stdio:'inherit'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1);}
if(!fs.existsSync(path.join(root,platform)))cap('add',platform);
cap('sync',platform);
