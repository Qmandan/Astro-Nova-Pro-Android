const assert=require("node:assert/strict");
(async()=>{const {prepareMidpointRows,uDial,uValid,uMidpointGeometry,uGap,uAxisKind}=await import("../www/app/calc/midpoints.mjs");const {esc}=await import("../www/app/calc/shared-helpers.mjs");
function oldRows(list,trans,z,d,orb){
  if(!uDial(d)||!uValid(z)||!Number.isFinite(orb)||orb<0)return [];
  const rows=[],validNatal=list.filter(o=>uValid(o.x)),validTransit=trans.filter(o=>uValid(o.y));
  for(let i=0;i<validNatal.length;i++)for(let j=i+1;j<validNatal.length;j++){
    const a=validNatal[i],b=validNatal[j],g=uMidpointGeometry(a.x,b.x,d);
    for(const [branch,m] of g.axes.entries()){
      const label=d===360?(g.equal?'Eşit eksen '+(branch+1):branch?'Karşı eksen':'Doğrudan'):(g.equal?'Eşit eksen (katlı)':'Ortak katlı eksen');
      const natal=validNatal.filter(o=>o!==a&&o!==b&&Math.abs(uGap(o.x,m,d))<=orb+1e-10);
      const active=validTransit.filter(o=>Math.abs(uGap(o.y,m,d))<=orb+1e-10);
      const describe=(o,x)=>{const gap=uGap(x,m,d);return esc(o.n)+' · '+uAxisKind(x,g,d)+' · '+(gap>=0?'+':'')+gap.toFixed(6)+'°';};
      rows.push({focusKind:uAxisKind(z,g,d),components:[a.n,b.n],n:esc(a.n+' / '+b.n+' · '+label),mid:m,base:g.base,branch,equal:g.equal,gap:uGap(m,z,d),natal:natal.map(o=>esc(o.n)).join(', ')||'—',status:natal.length?'Natal temas':active.length?'Örtük · transit teması':'Örtük',touch:active.map(o=>esc(o.n)).join(', ')||'—',natalDetail:natal.map(o=>describe(o,o.x)).join('<br>')||'—',transitDetail:active.map(o=>describe(o,o.y)).join('<br>')||'—'});
    }
  }
  return rows.sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
function uMidpointRowsShared(list,trans,z,d,orb){return prepareMidpointRows(list,trans,z,d,orb).map(r=>{const describe=o=>esc(o.name)+' · '+o.kind+' · '+(o.gap>=0?'+':'')+o.gap.toFixed(6)+'°';return {focusKind:r.focusKind,components:r.components,n:esc(r.components.join(' / ')+' · '+r.label),mid:r.mid,base:r.base,branch:r.branch,equal:r.equal,gap:r.gap,natal:r.natal.map(o=>esc(o.name)).join(', ')||'—',status:r.status,touch:r.transit.map(o=>esc(o.name)).join(', ')||'—',natalDetail:r.natal.map(describe).join('<br>')||'—',transitDetail:r.transit.map(describe).join('<br>')||'—'};});}
let n=0;for(let k=0;k<60;k++)for(const d of [360,90,45,22.5,12])for(const orb of [0,0.5,2,-1]){const list=[{n:'A<&',x:k*6},{n:'B',x:(k*6+180)%360},{n:'C',x:90},{n:'D',x:null}],trans=[{n:'T',y:k*6},{n:'U',y:90},{n:'bad',y:NaN}];assert.deepEqual(uMidpointRowsShared(list,trans,k*6,d,orb),oldRows(list,trans,k*6,d,orb));n++;}console.log('R223 PASS',n);})().catch(e=>{console.error(e);process.exitCode=1});