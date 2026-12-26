import assert from 'node:assert/strict';
import {
 prepareFormulaSources,
 evaluateList
} from '../src/web/app/calc/formulas.mjs';

const names=[
 'Güneş','Ay','Merkür','Venüs',
 'Mars','Jüpiter','Satürn','Uranüs',
 'Neptün','Plüton','Ay Düğümü',
 ...Array.from({length:18},(_,i)=>'N'+i),
 'ASC','MC',
 ...Array.from({length:8},(_,i)=>'Lot'+i)
];

let count=0;
const norm=x=>((x%360)+360)%360;

function check(a,b){
 assert.equal(a,b);
 count++;
}

for(let d=0;d<360;d++){
 const natal=Array(39).fill(null);
 natal[0]=10;
 natal[1]=30;
 natal[3]=40;
 natal[4]=60;
 natal[29]=100;

 const transit=Array(39).fill(null);
 transit[0]=norm(d);
 transit[1]=norm(d+20);
 transit[3]=norm(d+30);
 transit[4]=norm(d+50);
 transit[29]=norm(d+90);

 const rows=[
  ['Toplam','Güneş + Ay'],
  ['Orta Noktam','Orta(Güneş; Ay)'],
  ['Kişisel Nokta','ASC + Ay - Güneş'],
  ['Juno Noktası','[Ast 3]'],
  ['Mars Farkı','[Transit Mars] - Venüs'],
  ['Antisya Noktam','Antisya(Güneş)'],
  ['Bağımlı Nokta','[Orta Noktam] + 10'],
  ['Eksik Nokta','Merkür + Ay']
 ];

 const n=evaluateList(rows,
  ...prepareFormulaSources(
   names,natal,names,
   transit.map(x=>[x]),
   [3],()=>[45]
  )
 );

 const t=evaluateList(rows,
  ...prepareFormulaSources(
   names,transit,names,
   transit.map(x=>[x]),
   [3],()=>[norm(d+70)]
  )
 );

 check(n[0].x,40);
 check(t[0].x,norm(2*d+20));
 check(n[1].x,20);
 check(t[1].x,norm(d+10));
 check(n[2].x,120);
 check(t[2].x,norm(d+110));
 check(n[3].x,45);
 check(t[3].x,norm(d+70));
 check(n[4].x,norm(transit[4]-40));
 check(t[4].x,20);
 check(n[5].x,170);
 check(t[5].x,norm(180-d));
 check(n[6].x,30);
 check(t[6].x,norm(d+20));
 check(n[7].x,null);
 check(t[7].x,null);
}

console.log('CLEAN-18D-02C1E3 PASS:',count);
