const assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{const {renderContactCosmogram}=await import("../www/app/chart/rings.mjs");const {uValid,uNorm}=await import("../www/app/calc/midpoints.mjs");const {esc}=await import("../www/app/calc/shared-helpers.mjs");
function reference(A,B){
 const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30], colors=['#2563eb','#c2410c'];
 const xy=(d,r)=>[180+r*Math.sin(d*Math.PI/45),180-r*Math.cos(d*Math.PI/45)];
 const line=(a,b,color,w=1)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${w}"/>`;
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}"/>`;
 let svg='<svg viewBox="0 0 360 360" role="img" aria-label="Ebertin 90 derece iki kişi kadranı" style="width:100%;max-width:520px;height:auto;color:inherit">';
 for(const r of [140,108,76])svg+=circle(180,180,r,'currentColor');
 for(let d=0;d<90;d++){svg+=line(xy(d,d%5===0?131:136),xy(d,140),'currentColor');if(d%15===0){const [x,y]=xy(d,154);svg+=`<text x="${x}" y="${y}" fill="currentColor" font-size="10" text-anchor="middle" dominant-baseline="middle">${d}°</text>`;}}
 const rows=[];
 for(const [side,v] of [A,B].entries())for(const i of ids){if(!uValid(v[i]))continue;const d=uNorm(v[i],90),r=side===0?108:76;const [x,y]=xy(d,r);svg+=line(xy(d,r-7),xy(d,r+7),colors[side],2)+`<circle cx="${x}" cy="${y}" r="3" fill="${colors[side]}"><title>${esc(relationshipPersonName(side+1))} · ${esc(String(names[i]))}</title></circle>`;const m=Math.round(d*60)%5400;rows.push([esc(relationshipPersonName(side+1)),body(i),Math.floor(m/60)+'° '+String(m%60).padStart(2,'0')+'′']);}
 svg+='<text x="180" y="175" fill="currentColor" text-anchor="middle" font-size="13">90°</text><text x="180" y="193" fill="currentColor" text-anchor="middle" font-size="10">Contact Cosmogram</text></svg>';
return {svg,rows};}
const names=Array.from({length:31},(_,i)=>"P<"+i);const body=i=>"B"+i;const relationshipPersonName=i=>"K&"+i;let n=0;for(let k=0;k<360;k++){const A=names.map((_,i)=>i%7===0?null:k+i/7),B=names.map((_,i)=>i%5===0?NaN:k-i*13.7);assert.deepEqual(renderContactCosmogram(A,B,[relationshipPersonName(1),relationshipPersonName(2)],names,names.map((_,i)=>body(i))),reference(A,B));n++;}assert.match(fs.readFileSync("src/web/runtime.html","utf8"),/renderContactCosmogram\(A,B,personNames,names,bodyLabels\)/);console.log("R207 PASS",n);})().catch(e=>{console.error(e);process.exitCode=1});
