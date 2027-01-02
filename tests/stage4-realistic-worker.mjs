import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const url=new URL('../www/pro-transit-worker.mjs',import.meta.url);
const days=Number(process.env.BENCH_DAYS||365);
const planets=Array.from({length:10},(_,i)=>'planet:'+i);
const plan={charts:[{id:'benchmark',name:'Synthetic benchmark',natal:2451545,p:{date:'01.01.2000',time:'12:00:00',zone:'+00:00',lat:38.4,lon:27.1}}],chartTypes:['natal','solar-return'],moverIds:planets,targetIds:[...planets,'axis:asc','axis:mc'],aspectIds:['conjunction','sextile','square','trine','opposition'],from:2460000,to:2460000+days};
const started=performance.now(),hash=createHash('sha256');
function finishDigest(){const digest=hash.digest('hex');assert.equal(digest,({30:'ae6cae22cb6f74dc87137438dc0a29bf4c3dcfabace3c4cf50519de122364694',365:'646e312ffc1ab5a721211a2b9adbd80a97667549c2c6e0ef39202da5fc2f6ac2'})[days]);return digest;}let rows=0,pairs=0,last=0;
await new Promise((resolve,reject)=>{
 const w=new Worker(new URL('data:text/javascript,'+encodeURIComponent(`import {parentPort as p} from 'node:worker_threads';globalThis.self={postMessage:m=>p.postMessage(m),close:()=>p.close()};await import('${url}');p.on('message',data=>self.onmessage({data}));`)));
 w.on('error',reject);w.on('exit',code=>reject(Error('Worker exited '+code)));
 w.on('message',m=>{if(m.error){w.terminate();reject(Error(m.error));return;}if(m.batch){pairs++;rows+=m.batch.length;hash.update(JSON.stringify(m.batch));}if(m.progress&&(m.progress.done-last>=100||m.progress.done===m.progress.total)){last=m.progress.done;console.log(JSON.stringify({progress:last,total:m.progress.total,mover:m.progress.moverName,elapsedMs:Math.round(performance.now()-started),rssBytes:process.memoryUsage().rss}));}if(m.complete){assert.ok(pairs>=240);assert.ok(rows>0);console.log(JSON.stringify({days,pairs,rows,total:m.total,elapsedMs:Math.round(performance.now()-started),digest:finishDigest()}));resolve();w.terminate();}});
 w.postMessage({plan});
});
