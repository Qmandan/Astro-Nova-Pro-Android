const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const {renderContactGraph}=await import('../www/app/chart/rings.mjs');const {uValid,uMidpointGeometry}=await import('../www/app/calc/midpoints.mjs');const {esc}=await import('../www/app/calc/shared-helpers.mjs');
const names=Array.from({length:31},(_,i)=>'P<'+i),personNames=['A&','B<'],relationshipPersonName=i=>personNames[i-1],contactIds=()=>[0,1,2,3,4,5,6,7,8,9,10,29,30];
function reference(A,B,days,mode,segments){
const X=d=>55+d/days*650,Y=y=>250-y/45*220;
 let svg='<svg viewBox="0 0 740 285" role="img" aria-label="45 derece grafik efemeris" style="width:100%;height:auto">';
 const line=(x,y,u,v,c,w=1,opacity=1)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" opacity="${opacity}"/>`;
 for(let y=0;y<=45;y+=5){svg+=line(55,Y(y),705,Y(y),'currentColor',.5,.35)+`<text x="48" y="${Y(y)+4}" text-anchor="end" fill="currentColor" font-size="11">${y}°</text>`;}
 for(let d=0;d<=days;d+=days/6){svg+=line(X(d),30,X(d),250,'currentColor',.5,.3)+`<text x="${X(d)}" y="268" text-anchor="middle" fill="currentColor" font-size="10">+${d}g</text>`;}
 const ids=contactIds();
 for(const [side,v] of [A,B].entries()){const color=side?'#c2410c':'#2563eb',pts=ids.filter(j=>uValid(v[j]));const target=(x,label)=>{const y=((x%45)+45)%45;svg+=`<g><title>${esc(relationshipPersonName(side+1))} · ${esc(label)}</title>`+line(55,Y(y),705,Y(y),color,.7,.45)+'</g>';};for(const j of pts)target(v[j],String(names[j]));if(mode===1)for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const j=pts[a],k=pts[b];target(uMidpointGeometry(v[j],v[k],45).base,names[j]+' / '+names[k]);}}
 for(const [d,y,e,z] of segments)svg+=line(X(d),Y(y),X(e),Y(z),'#16834b',2);
return svg+'</svg>';}
let n=0;for(const days of [30,90,180])for(const mode of [0,1])for(let k=0;k<60;k++){const A=names.map((_,i)=>i%7===0?null:k+i/7),B=names.map((_,i)=>i%5===0?NaN:k-i*13.7),segments=[[0,k%45,1,(k+1)%45],[days-1,44,days,45]];assert.equal(renderContactGraph(A,B,days,mode,segments,contactIds(),personNames,names),reference(A,B,days,mode,segments));n++;}assert.match(fs.readFileSync('src/web/runtime.html','utf8'),/const svg=renderContactGraph\(A,B,days,mode,segments/);console.log('R208 PASS',n);})().catch(e=>{console.error(e);process.exitCode=1});
