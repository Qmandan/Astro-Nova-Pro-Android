// This check parses the real built browser module, not the concatenated headless API.
// Node internal Acorn is used for a build-time check; no runtime dependency.
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{spawnSync}=require('node:child_process'),vm=require('node:vm');
if(!process.execArgv.includes('--expose-internals')){
 const r=spawnSync(process.execPath,['--expose-internals',__filename],{stdio:'inherit'});process.exit(r.status??1);
}
const acorn=require('internal/deps/acorn/acorn/dist/acorn'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('www/runtime.html');
a.equal(read('www/index.html'),read('src/web/index.html'));
a.equal(html,read('src/web/runtime.html'));
const runtime=html.match(/<script type=module>([\s\S]*?)<\/script>/)[1];
acorn.parse(runtime,{ecmaVersion:'latest',sourceType:'module'});
a.match(runtime,/import \{chartEngine as anpSharedEngine\} from '\.\/api\/chart-engine\.mjs'/);
const source=read('www/api/chart-engine.mjs');
a.equal(source,read('src/api/chart-engine.mjs'));
const tree=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module'});
const map=new Map();let declaration;
for(const n of tree.body){
 if(n.type==='ImportDeclaration')for(const spec of n.specifiers)map.set(spec.local.name,{kind:'function',start:n.start});
 if(n.type==='FunctionDeclaration')map.set(n.id.name,{kind:'function',start:n.start});
 if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.type==='Identifier'){
  map.set(d.id.name,{kind:n.kind,start:n.start});
  if(d.id.name==='chartEngine')declaration=d;
 }
}
a.ok(declaration,'Chart API must be declared at module scope.');
const props=declaration.init.arguments[0].properties,stub=[];
for(const p of props){
 if(p.value.type!=='Identifier')continue;
 const name=p.value.name,d=map.get(name);
 a.ok(d,name+' must exist at module scope.');
 a.ok(d.kind==='function'||d.start<declaration.start,name+' unavailable at API initialization');
 stub.push('function '+name+'(){}');
}
for(const n of ['r38Yoga','r35GrahaDrishti','r35RashiDrishti','r35Ashtakavarga','r35StrengthParts','r38Karaka','timeLordScreen','astroMapData','r33Parans','r31Rise'])a.ok(map.get(n)?.kind==='function'||acorn.parse(runtime,{ecmaVersion:'latest',sourceType:'module'}).body.some(x=>x.type==='FunctionDeclaration'&&x.id.name===n),n);
for(const name of ['temperament','temperamentTransfer','temperamentInterpretation']){
 const p=props.find(x=>x.key.name===name);a.equal(p.kind,'get',name+' should be lazy.');
}
// Evaluate actual object with API functions stubbed; later constants remain in TDZ
// at object creation. No execution of the browser/UI and no assertion of browser success.
const code=stub.join('\n')+'\nconst '+source.slice(declaration.start,declaration.end)+';\nconst medLillyR={ok:true},medTransfer20={transfer:()=>123},medInterpret52={ready:true};\n[chartEngine.temperament.ok,chartEngine.temperamentTransfer(),chartEngine.temperamentInterpretation.ready]';
a.equal(JSON.stringify(vm.runInNewContext(code)),'[true,123,true]');
console.log('R160 web binding PASS: '+props.length+' API properties checked; module syntax and canonical build verified.');
