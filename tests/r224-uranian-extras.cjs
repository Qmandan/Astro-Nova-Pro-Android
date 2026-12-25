const assert=require('node:assert/strict');
(async()=>{const {resolveUranianExtras,resolveUranianAries}=await import('../www/app/calc/pictures.mjs');let n=0;
for(const engine of [0,1])for(const sid of [0,65536])for(const hyp of [false,true])for(const x of [0,359.9,-1,360,NaN])for(const mode of ['ok','wrong','throw']){
const flag=engine?4:2;const read=()=>{if(mode==='throw')throw Error();return [x,0,0,0,0,0,mode==='ok'?flag+sid:1];};
const actual=resolveUranianExtras(1,engine,()=>sid,['A','B','C','D','E','F','G','H'],[0,6,7],[99],[{id:100}],hyp,()=>[x],read);
const expected=Number.isFinite(x)&&x>=0&&x<360?[{n:'Asteroid 1 · A',x},{n:'Asteroid 99 · G',x},{n:'Asteroid 100 · H',x}]:[];
if(expected.length&&hyp&&mode==='ok')for(const name of ['Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'])expected.push({n:'Uranyen · '+name,x});assert.deepEqual(actual,expected);
assert.equal(resolveUranianAries(1,engine,sid,()=>{if(mode==='throw')throw Error();return {flags:mode==='ok'?flag:1,value:x};}),!sid?0:mode==='ok'&&Number.isFinite(x)?(((-x)%360)+360)%360:null);n++;}
console.log('R224 PASS',n);})().catch(e=>{console.error(e);process.exitCode=1});
