function renderPatternOverlay(st,rows,shapes,all=rows,{escape:esc=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;"),palette=["#007b89","#a23aad","#c05a16","#3157b6","#a53662","#348343"],minor=new Set([30,72,108,135,144,150])}={}){
 const highlights=[];
 if(!rows.length&&!shapes.length)return {svg:"",highlights};
 const n=st.layers.length,wide=!st.main||n>1,center=wide?460:320,r=wide?388-(n===3?84:n===2?105:145)*n-32:126,origin=st.layers[0].v[29]??0;
 const xy=(x,rr)=>[center-rr*Math.cos((x-origin)*Math.PI/180),center+rr*Math.sin((x-origin)*Math.PI/180)];
 let s='<g data-r40-overlay="1" pointer-events="none" fill="none" stroke-linecap="round" stroke-linejoin="round">';
 const mark=(p,color,rr=r)=>{const [x,y]=xy(p.x,rr);s+='<circle data-r40-point="'+(p.track+"-"+p.i)+'" cx="'+x+'" cy="'+y+'" r="4.2" fill="'+color+'" stroke="white" stroke-width="1.2"/>';highlights.push({i:p.i,track:p.track});};
 for(const q of rows){
  const color=palette[Math.max(0,all.indexOf(q))%palette.length];
  s+='<g data-r40-pattern="'+esc(q.key)+'" stroke="'+color+'" stroke-width="2.7" opacity=".85"><title>'+esc(q.label)+'</title>';
  for(const e of q.edges){
   const [x1,y1]=xy(e.a.x,r),[x2,y2]=xy(e.b.x,r);
   s+='<line data-r40-edge="'+e.angle+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" '+(minor.has(e.angle)?'stroke-dasharray="5 3"':"")+'><title>'+e.angle+'° · orb '+e.orb.toFixed(4)+'°</title></line>';
  }
  q.points.forEach(p=>mark(p,color));s+='</g>';
 }
 for(const q of shapes){
  const rr=r-12,color="#a26916";s+='<g data-r40-chartshape="'+esc(q.key)+'" stroke="'+color+'" stroke-width="5" opacity=".9"><title>'+esc(q.label)+'</title>';
  for(const g of q.groups){const [x,y]=xy(g.start,rr),[u,v]=xy(g.start+g.span,rr);s+='<path d="M'+x+' '+y+' A'+rr+' '+rr+' 0 '+(g.span>180?1:0)+' 0 '+u+' '+v+'"/>';}
  q.points.forEach(p=>mark(p,color,rr));q.handles.forEach(p=>{const [x,y]=xy(p.x,rr);s+='<circle cx="'+x+'" cy="'+y+'" r="8" stroke-width="2"/>';});s+='</g>';
 }
 s+='</g>';return {svg:s,highlights};
}
