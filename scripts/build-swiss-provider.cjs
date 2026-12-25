// Build the offline provider from the same assets as the web application.
const fs=require('node:fs'),path=require('node:path');
const files=['bundle-runtime','ephemeris-v2','wasm-swisseph','stars','minor','index'];
const source=files.map(name=>{
 let text=fs.readFileSync(path.join(__dirname,'../src/engine',name+'.js'),'utf8');
 if(name==='index'){
  text=text.replace('// ANP-WASM-MEMORY','');
  const start=text.indexOf('function r33SafeStarCall('), end=text.indexOf('function r33StarAt(',start);
  if(start<0||end<=start)throw Error('Swiss star source markers missing');
  text=text.slice(0,start)+'function r33SafeStarCall(w,method,name,j,flags){return safeStarCall(w,method,name,j,flags,{l,S,o,_});}\n'+text.slice(end);
 }
 return text;
}).join('\n');
const imports="import {i,o,h,n,S,l} from './wasm-memory.mjs';\nimport {safeStarCall} from './star-wasm.mjs';\nimport {r33StarKey,r33StarCatalog,r33StarIdentity,r33CheckedStar} from './star-validation.mjs';\n";
fs.writeFileSync(process.argv[2]||path.join(__dirname,'../src/api/swiss-provider.mjs'),imports+source+'\nexport {A as swissProvider};\n\nexport {stars_default as fixedStarCatalogText,r33StarCatalog,r33StarIdentity,r33CheckedStar};\n');
