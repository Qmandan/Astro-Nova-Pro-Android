import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'const synastryDynamic='
);

const end=source.indexOf(
 'const rows=r40Patterns(',start
);

assert.ok(start>=0&&end>start);

const run=vm.runInNewContext(
 '(function(env){'+
 'const {cfg,st,layers,basePts,layerKeys,'+
 'transitPatternIndicators}=env;'+
 'const transitDynamic=false;'+
 'const natalReady=true,mode=0;'+
 source.slice(start,end)+
 ';return pts;})'
);

let checks=0;
const norm=x=>((x%360)+360)%360;

for(let d=0;d<360;d++){
 for(const scope of ['0','1','mixed']){
  const layers=[
   {epoch:2445464+d,lat:38.46,lon:27.11},
   {epoch:2449000+d,lat:51.48,lon:0}
  ];

  const tracks=scope==='mixed'?
   [0,1]:[Number(scope)];

  const calls=[];

  const result=run({
   cfg:{patternFamily:2,pattern:5},
   st:{dedicated:true,scope},
   layers,
   basePts:tracks.flatMap(track=>[
    {track,i:0,x:10},
    {track,i:1,x:20}
   ]),
   layerKeys:['hide1'],

   transitPatternIndicators:layer=>{
    calls.push(layer);

    const x=norm(layer.epoch);

    return [
     {key:'minor:Juno',name:'Juno',x},
     {key:'minor:Juno',name:'Juno',x},
     {key:'hyp0',name:'Cupido',x:norm(x+10)},
     {key:'south',name:'Guney Dugumu',x:norm(x+20)},
     {key:'missing',name:'Eksik',x:null},
     {key:'star:Test',name:'Yildiz',x:30}
    ];
   }
  });

  assert.equal(calls.length,tracks.length);
  assert.equal(result.length,tracks.length*4);
  checks+=2;

  for(const [index,track] of tracks.entries()){
   assert.equal(calls[index],layers[track]);

   const points=result.filter(
    q=>q.track===track
   );

   assert.equal(points.length,4);

   assert.equal(
    points.some(q=>q.i===1),false
   );

   const extras=points.filter(
    q=>String(q.i).startsWith('extra:')
   );

   assert.equal(extras.length,3);

   const juno=extras.find(
    q=>q.i==='extra:minor%3AJuno'
   );

   assert.ok(juno);
   assert.equal(juno.x,norm(layers[track].epoch));

   assert.equal(
    new Set(extras.map(q=>q.i)).size,3
   );

   checks+=7;
  }

  if(scope==='mixed'){
   const juno=result.filter(
    q=>q.i==='extra:minor%3AJuno'
   );

   assert.equal(juno.length,2);
   assert.notEqual(juno[0].track,juno[1].track);
   assert.notEqual(juno[0].x,juno[1].x);

   checks+=3;
  }
 }
}

console.log(
 'CLEAN-18D-02C4B PASS:',checks
);
