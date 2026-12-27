import assert from 'node:assert/strict';

import {
 parseAsteroidFilename,
 asteroidFileCandidates,
 validateAsteroidFile,
 ASTEROID_FILE_LIMIT
} from '../src/api/asteroid-ephemeris.mjs';

let checks=0;

for(let id=1;id<=999999;id+=97){
 const files=asteroidFileCandidates(id);

 assert.equal(files.length,2);
 checks++;

 for(const file of files){
  const meta=parseAsteroidFilename(file);

  assert.equal(meta.id,id);
  assert.equal(meta.swissId,id+10000);
  assert.equal(meta.path,'/ephe/'+file);

  const bytes=new TextEncoder()
   .encode('Swiss Ephemeris '+file);

  const result=validateAsteroidFile(file,bytes);

  assert.equal(result.ok,true);
  assert.equal(result.verified,false);
  assert.equal(result.status,'header-valid');

  checks+=6;
 }
}

for(const name of [
 '',
 '../se02575.se1',
 'se00000.se1',
 'se2575.se1',
 'se02575.exe',
 'se02575.se1.zip',
 '/ephe/se02575.se1'
]){
 assert.equal(parseAsteroidFilename(name),null);
 checks++;
}

for(const id of [
 0,-1,1.5,1000000,NaN,Infinity,'7696'
]){
 assert.deepEqual(asteroidFileCandidates(id),[]);
 checks++;
}

const refs=[
 [2575,'se02575s.se1'],
 [7696,'se07696s.se1'],
 [5361,'se05361s.se1'],
 [2060,'se02060s.se1'],
 [223,'se00223s.se1'],
 [8648,'se08648s.se1'],
 [818,'se00818s.se1'],
 [523,'se00523s.se1']
];

for(const [id,file] of refs){
 assert.equal(parseAsteroidFilename(file).id,id);
 assert.ok(asteroidFileCandidates(id).includes(file));
 checks+=2;
}

assert.equal(
 validateAsteroidFile('se02575.se1',
 new Uint8Array()).ok,false
);

assert.equal(
 validateAsteroidFile('se02575.se1',
 new Uint8Array(ASTEROID_FILE_LIMIT+1)).ok,false
);

assert.equal(
 validateAsteroidFile('se02575.se1',
 new TextEncoder().encode('invalid')).ok,false
);

assert.equal(
 validateAsteroidFile('se02575.se1',null).ok,false
);

checks+=4;

console.log('CLEAN-18D-04D4B PASS:',checks);
