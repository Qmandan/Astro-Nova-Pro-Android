const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'../src/web/pwa.js'),'utf8');
const core=['index.html','runtime.html','design.js','design.css','catalog.js','manifest.webmanifest'];

async function boot({release='build-20261230-dynamic',waiting=false,online=true,complete=true}={}){
  const status={dataset:{},textContent:'',after(node){this.controls=node}};
  const makeElement=()=>({
    dataset:{},style:{},children:[],textContent:'',handlers:{},
    append(...nodes){this.children.push(...nodes)},
    addEventListener(type,fn){this.handlers[type]=fn}
  });
  const worker={messages:[],postMessage(message){this.messages.push(message)}};
  const registration={
    scope:'https://example.test/astro/',
    waiting:waiting?worker:null,
    installing:null,
    addEventListener(){},
    async update(){}
  };
  const cache={async match(url){
    const exists=core.some(file=>url===new URL(file,registration.scope).href);
    return complete&&exists?{ok:true}:undefined;
  }};
  const cacheStorage={
    async keys(){return ['astro-nova-dl06c:'+registration.scope+':'+release]},
    async open(){return cache}
  };
  const serviceWorker={
    controller:{},
    async getRegistration(){return registration},
    async register(){return registration},
    ready:Promise.resolve(registration),
    addEventListener(){}
  };
  const window={
    isSecureContext:true,
    caches:cacheStorage,
    addEventListener(){},
    confirm(){return true},
    location:{reload(){}}
  };
  const document={
    hidden:false,
    getElementById(id){return id==='offlineStatus'?status:null},
    createElement(){return makeElement()},
    addEventListener(){}
  };
  vm.runInNewContext(source,{
    document,window,navigator:{serviceWorker,onLine:online},
    caches:cacheStorage,URL,Promise,setInterval(){},console
  });
  await new Promise(resolve=>setTimeout(resolve,0));
  return {status,controls:status.controls,worker,registration};
}

(async()=>{
  const active=await boot();
  assert.equal(active.status.dataset.state,'ready','active cache must be detected without a hard-coded release');
  assert.equal(active.controls.children[0].textContent,'Sürüm: build-20261230','UI must show the actual active cache release');
  assert.equal(active.controls.children[1].textContent,'Güncellemeleri kontrol et');

  const waiting=await boot({waiting:true});
  assert.equal(waiting.status.dataset.state,'update','waiting worker must be offered for safe manual activation');
  assert.equal(waiting.controls.children[1].textContent,'Güncellemeyi yükle');
  await waiting.controls.children[1].handlers.click();
  assert.equal(waiting.worker.messages[0]?.type,'ANP_ACTIVATE_UPDATE','activation must still require the explicit button action');

  const incomplete=await boot({complete:false});
  assert.equal(incomplete.status.dataset.state,'preparing','incomplete cache must never be reported as ready');

  assert.equal(/const release\s*=/.test(source),false,'PWA UI must not hard-code a release hash');
  console.log('PWA update/cache regression: 4 assertions passed');
})().catch(error=>{console.error(error);process.exitCode=1});
