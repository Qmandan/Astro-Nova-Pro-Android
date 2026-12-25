const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const horary=fs.readFileSync('src/astrology/horary-core.js','utf8');
const classical=fs.readFileSync('src/astrology/classical-core.js','utf8');
let house=1;
const ctx={rulers:[4,3,2,1,0,2,3,4,5,6,6,5],r29Valid:x=>Number.isFinite(x)&&x>=0&&x<360,classicalHousePoints:()=>({houses:Array(7).fill(house)}),classicalAccidentalV:()=>({motion:0,pace:0,orientation:0,solar:0,complete:true}),classicalContactsW:()=>({aspects:0,nodes:0,fixed:0,contactsComplete:true}),classicalRelationsY:()=>({enclosure:0,reception:0})};
const f=vm.runInNewContext(horary.slice(horary.indexOf('const R30_TERMS='),horary.indexOf('function r30Reception'))+'\n'+classical.slice(classical.indexOf('function classicalLordCandidateU'),classical.indexOf('function classicalMatrixTotals'))+'\n;classicalLordCandidateU',ctx);
// Independent transcription: Christian Astrology 1659, printed p115, PDF p150.
const expected=[5,3,1,4,3,-2,4,-2,2,5,4,-5];
for(house=1;house<=12;house++)for(const r of f([186,61,183,187,120,261,39],1,[],{}).rows)assert.equal(r.house,expected[house-1]);
console.log('84 house assertions passed against printed p115.');
