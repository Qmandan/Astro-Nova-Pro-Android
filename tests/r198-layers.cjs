// Layer rule: data <- calc <- chart <- interface. Engines load without any DOM.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert'),{pathToFileURL}=require('node:url');
const app=path.resolve(__dirname,'../www/app');
const rank={data:0,calc:1,chart:2};
(async()=>{let n=0;
 for(const k of ['window','document','localStorage'])assert.strictEqual(typeof globalThis[k],'undefined');
 for(const [layer,level] of Object.entries(rank))for(const f of fs.readdirSync(path.join(app,layer))){
  const file=path.join(app,layer,f),text=fs.readFileSync(file,'utf8');
  for(const m of text.matchAll(/^import .* from '([^']+)';$/gm)){
   const to=path.relative(app,path.resolve(path.dirname(file),m[1])).split(path.sep)[0];
   assert.ok(to==='..'||rank[to]<=level,`${layer}/${f} must not import ${m[1]}`);
  }
  if(f.endsWith('.json')){
   assert.strictEqual(layer,'data');
   JSON.parse(text);
   n++;
   continue;
  }
  await import(pathToFileURL(file));n++;
 }
 console.log('R198: layer rules hold,',n,'modules loaded without DOM');
})().catch(e=>{console.error(e.message);process.exit(1)});
