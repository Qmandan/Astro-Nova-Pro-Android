function medGeometryData(a,known,med){
      const ix=[...Array.from({length:11},(_,i)=>i),...(known?[29,30]:[])].filter(i=>Number.isFinite(a[i]));
      const fold=(x,n)=>((x%n)+n)%n;
      const nearest=x=>{const d=Math.abs(((x%360+540)%360)-180),k=Math.round(d/45)*45;return [k,Math.abs(d-k)];};
      const ap=[],mp=[];
      for(let u=0;u<ix.length;u++)for(let v=u+1;v<ix.length;v++){
        const i=ix[u],j=ix[v], [k,r]=nearest(a[i]-a[j]);
        if(r<=med.aspect)ap.push([i,j,k,r]);
        const m=shortArcMidpoint(a[i],a[j]);
        if(!Number.isFinite(m))continue;
        for(const t of ix){if(t===i||t===j)continue;const [q,e]=nearest(a[t]-m);if(e<=med.midpoint)mp.push([t,i,j,m,q,e]);}
      }
return {ix,ap,mp};
}
function medDeclinationData(dc){
 const dp=[],dm=[];for(let u=0;u<dc.length;u++)for(let v=u+1;v<dc.length;v++){const [i,x]=dc[u],[j,y]=dc[v];const d=Math.abs(Math.abs(x)-Math.abs(y));if(d<=1)dp.push([i,j,x*y<0?"Kontra paralel":"Paralel",d]);dm.push([i,j,(x+y)/2]);}return {dp,dm};
}

function medDialSvg(a,ix,glyph,names,esc){
 const fold=(x,n)=>((x%n)+n)%n; const range=n=>Array.from({length:n},(_,i)=>i);
      const xy=(v,r)=>[300+r*Math.sin(v*Math.PI/45),300-r*Math.cos(v*Math.PI/45)];
      const ticks=range(90).map(v=>{const [x,y]=xy(v,170),[u,w]=xy(v,v%5===0?158:165);return `<line x1="${x}" y1="${y}" x2="${u}" y2="${w}"/>`;}).join("");
      const colors=["#d97706","#64748b","#0891b2","#db2777","#dc2626","#9333ea","#475569","#0d9488","#2563eb","#a16207","#475569"];
      const occupied=[];
      const marks=ix.slice().sort((i,j)=>fold(a[i],90)-fold(a[j],90)).map(i=>{
        const v=fold(a[i],90),[u,w]=xy(v,170),[x,y]=xy(v,148);
        const name=i===29?"ASC":i===30?"MC":(glyph[i]||names[i]||"?");
        const color=colors[i]||"currentColor";
        const minutes=Math.round(v*60)%5400, degree=Math.floor(minutes/60)+"° "+String(minutes%60).padStart(2,"0")+"′";
        let q=0,r=125,pt=xy(v,r);
        while(occupied.some(o=>Math.abs(o[0]-pt[0])<64&&Math.abs(o[1]-pt[1])<32)&&q<120){q++;r=125-28*(q%4);pt=xy(v+Math.ceil(q/4)*3*(q%2?1:-1),r);}
        if(q===120){pt=[490,35+occupied.length*38];}
        occupied.push(pt);
        return `<g stroke="${color}"><title>${esc(i===29||i===30?name:names[i]||name)} ${v.toFixed(4)}°</title><line x1="${u}" y1="${w}" x2="${x}" y2="${y}"/><line x1="${x}" y1="${y}" x2="${pt[0]}" y2="${pt[1]}" opacity=".45"/><circle cx="${x}" cy="${y}" r="2.5" fill="${color}"/><text x="${pt[0]}" y="${pt[1]}" text-anchor="middle" stroke="none" fill="${color}" font-size="21">${esc(name)}</text><text x="${pt[0]}" y="${pt[1]+13}" text-anchor="middle" stroke="none" fill="${color}" font-size="11">${degree}</text></g>`;
      }).join("");
      const labels=range(6).map(k=>{const [x,y]=xy(k*15,190);return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" stroke="none" fill="currentColor">${k*15}°</text>`;}).join("");
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" style="max-width:100%;color:inherit" role="img" aria-label="90 derece kadran"><g stroke="currentColor" fill="none"><circle cx="300" cy="300" r="170"/>${ticks}${marks}${labels}</g></svg>`;
}
function medGraphSamples(base,span,step,read,normalize){
 const range=n=>Array.from({length:n},(_,i)=>i);
          const series=range(10).map(i=>({i,values:[]}));
          for(let k=0;k<=span;k++)for(const s of series){let v=null;try{const q=read(base+k*step,s.i);if(q&&Number.isFinite(q[0]))v=normalize(q[0])%45;}catch{}s.values.push(v);}
 return series;
}
function medGraphSvg(series,span,scale,title,glyph,names,esc){
          const palette=["#d97706","#64748b","#0891b2","#db2777","#dc2626","#9333ea","#475569","#0d9488","#2563eb","#a16207"];
          let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 330" width="820" style="max-width:100%" role="img" aria-label="'+esc(title)+'">';
          for(let y=0;y<=45;y+=5){const py=285-y*5.8;svg+=`<line x1="45" x2="795" y1="${py}" y2="${py}" stroke="currentColor" opacity=".18"/><text x="4" y="${py+4}" fill="currentColor" font-size="11">${y}°</text>`;}
          for(let k=0;k<=4;k++){const x=45+750*k/4;svg+=`<text x="${x}" y="310" text-anchor="middle" fill="currentColor" font-size="11">${Math.round(span*k/4)} ${scale}</text>`;}
          for(const s of series){let prev=null,d="";s.values.forEach((v,k)=>{if(v===null){prev=null;return;}d+=(prev===null||Math.abs(v-prev)>22.5?"M":"L")+(45+750*k/span)+" "+(285-v*5.8)+" ";prev=v;});svg+=`<path d="${d}" fill="none" stroke="${palette[s.i]}" stroke-width="1.5"><title>${esc((glyph[s.i]||"")+" "+(names[s.i]||"—"))}</title></path>`;}
          svg+='</svg>';
 return {svg,palette,missing:series.reduce((n,s)=>n+s.values.filter(v=>v===null).length,0)};
}

function medNatalData(a,diff,aspect,normalize){
 const pairs=[],mids=[];
 for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){
  if(!Number.isFinite(a[i])||!Number.isFinite(a[j]))continue;
  const angle=Math.abs(diff(a[i],a[j])),label=aspect(a[i],a[j]);
  if(label)pairs.push([i,j,angle,label]);
  const m=shortArcMidpoint(a[i],a[j]);
  mids.push([i,j,m,Number.isFinite(m)?normalize(m+180):null]);
 }
 return {pairs,mids};
}
function medDeclinationSamples(ix,jd,read){
 const dc=[];for(const i of ix.filter(i=>i<10)){try{const v=read(jd,i,2048)?.[1];if(Number.isFinite(v)&&Math.abs(v)<=90)dc.push([i,v]);}catch{}}
 return dc;
}
