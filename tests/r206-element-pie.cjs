const assert=require("node:assert/strict"),fs=require("node:fs");
function reference(values,colors){
 const total=values.reduce((a,b)=>a+b,0);let angle=-Math.PI/2;const point=a=>[80+70*Math.cos(a),80+70*Math.sin(a)].map(x=>x.toFixed(5)).join(' ');
 const slices=total?values.map((v,i)=>{if(!v)return '';const start=angle;angle+=2*Math.PI*v/total;return v===total?'<circle cx="80" cy="80" r="70" fill="'+colors[i]+'"/>':'<path fill="'+colors[i]+'" d="M80 80 L'+point(start)+' A70 70 0 '+(v/total>0.5?1:0)+' 1 '+point(angle)+' Z"/>';}).join(''):'<circle cx="80" cy="80" r="70" fill="none" stroke="#888" stroke-width="2"/>';
return slices;
}
(async()=>{const {renderElementPieSlices:f}=await import("../www/app/chart/rings.mjs");let n=0;for(let a=0;a<6;a++)for(let b=0;b<6;b++)for(let c=0;c<6;c++)for(let d=0;d<6;d++){const v=[a,b,c,d],colors=["red","blue","green","orange"];assert.equal(f(v,colors),reference(v,colors));n++;}const s=fs.readFileSync("src/web/runtime.html","utf8");assert.match(s,/slices=renderElementPieSlices\(values,colors\)/);console.log(`R206 PASS: ${n} SVG parity cases`);})().catch(e=>{console.error(e);process.exitCode=1});
