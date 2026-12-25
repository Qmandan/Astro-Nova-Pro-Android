// Tekil eski veri kaynaklarından web adaptörlerini yeniden üretir.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function restore(){
 for(const [name,variable,init] of [['minor','minor_default','init_minor'],['ephemeris-v2','data','init_ephemeris_v2'],['atlas','atlas_default','init_atlas'],['stars','stars_default','init_stars']]){
  const source=fs.readFileSync(path.join(root,'src/engine',name+'.js'),'utf8');
  const start=source.indexOf('var '+variable+';');if(start<0)throw Error('Missing data marker: '+name);
  let body=source.slice(start);
  if(name==='stars')body=body.trimEnd()+'\ninit_stars();\n\n';
  const output="import {__esm} from './module-helpers.mjs';\n\n"+body+`export {${variable}, ${init}};\n`;
  fs.writeFileSync(path.join(root,'src/web/app/data',name+'.mjs'),output);
 }
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'build-swiss-provider.cjs')]);
}
if(require.main===module)restore();module.exports=restore;
