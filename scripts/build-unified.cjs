const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const source=path.join(root,'src/web'), target=path.join(root,'www');
function files(dir,prefix=''){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name),prefix+e.name+'/'):[prefix+e.name]).sort();}
function build(out=target){
 require('./restore-data.cjs')();
 fs.mkdirSync(out,{recursive:true});
 for(const f of files(source)){if(f==='sw.js')continue;const dest=path.join(out,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(source,f),dest);}
 fs.mkdirSync(path.join(out,'api'),{recursive:true});
 for(const f of files(path.join(root,'src/api')).filter(f=>f.endsWith('.mjs')))fs.copyFileSync(path.join(root,'src/api',f),path.join(out,'api',f));
 // Web modules move up one directory in the built app, alongside api/.
 for(const f of ['pro-transit-ui.mjs','transit-report.mjs']){
  const file=path.join(out,f);
  fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll("from '../api/","from './api/"));
 }
 for(const f of ['axis-midpoints.mjs','axis-pictures.mjs']){
  const target=path.join(out,'api',f);
  if(fs.existsSync(target)){
   const code=fs.readFileSync(target,'utf8');
   fs.writeFileSync(target,code.replaceAll(
    '../web/app/calc/','../app/calc/'
   ));
  }
 }

 const pdfDir=path.join(out,'pdfjs');fs.mkdirSync(pdfDir,{recursive:true});
 for(const f of ['pdf.mjs','pdf.worker.mjs'])fs.copyFileSync(path.join(root,'node_modules/pdfjs-dist/legacy/build',f),path.join(pdfDir,f));
 fs.copyFileSync(path.join(root,'node_modules/pdfjs-dist/LICENSE'),path.join(pdfDir,'LICENSE'));
 const assets=files(source).filter(f=>f!=='sw.js').concat(files(path.join(root,'src/api')).filter(f=>f.endsWith('.mjs')).map(f=>'api/'+f)).concat(['pdfjs/pdf.mjs','pdfjs/pdf.worker.mjs','pdfjs/LICENSE']).sort();
 const template=fs.readFileSync(path.join(source,'sw.js'),'utf8');
 const hash=crypto.createHash('sha256');hash.update(template);for(const f of assets){hash.update(f);hash.update(fs.readFileSync(path.join(out,f)));}
 const sw=template.replace(/const RELEASE = '[^']+';/,`const RELEASE = '${hash.digest('hex').slice(0,20)}';`).replace(/const ASSETS = \[.*?\];/,`const ASSETS = ${JSON.stringify(assets.map(f=>'./'+f))};`);
 fs.writeFileSync(path.join(out,'sw.js'),sw);return assets;
}
if(require.main===module)console.log('Unified web build:',build().length,'assets');module.exports={build};
