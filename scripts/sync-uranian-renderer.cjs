const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const strip=s=>s.replace(/^import .*\n/gm,'').replace(/^export \{[^\n]+\};\s*$/gm,'').replace(/^export function /gm,'function ');
function sync(){
 const calc=strip(read('src/web/app/calc/uranian-renderer.mjs'));
 const chart=strip(read('src/web/app/chart/uranian-renderer.mjs')).replace(/^\s*from '\.\/four-axis-renderer\.mjs';\s*$/gm,'').replace('function renderUranianDial({list,q,d,clockwise,z,hits,visible,minorInfo,fourAxis=false})','function renderUranianDialCore({list,q,d,clockwise,z,hits,visible,minorInfo,fourAxis=false})');
 const adapter=`\nfunction renderUranianDial({d,list,q,hits=[],uv={},minorId=()=>null}) {\n  return renderUranianDialCore({d,list,q,hits,z:q.x,clockwise:uv.clockwise===true,visible:k=>uv[k] ?? !["degree","minute"].includes(k),minorInfo:i=>({id:minorId(i)})});\n}\n`;
 fs.writeFileSync(path.join(root,'src/charts/uranian-renderer.js'),'// Generated from web calc/chart canonical sources. Do not edit.\n'+calc+'\n'+chart+'\n'+adapter);
}
if(require.main===module)sync();module.exports=sync;
