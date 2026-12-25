function currentMainFrame({a2,dial,M,A2,V,gap,background="",hideHouses=false,hideAxes=false}){
 let s2="",navy="#243c63",edge=302+gap;const keys=new Set([...(hideHouses?["hideHouses"]:[]),...(hideAxes?["hideAxes"]:[])]),extra={background};
 const xy=(x,r2)=>[320-r2*Math.cos((dial?-x-M/4:x-A2)*2*Math.PI/M),320+r2*Math.sin((dial?-x-M/4:x-A2)*2*Math.PI/M)];
 const line=(x,r2,y,t2,c,w=1,o2=1)=>{let [u,v]=xy(x,r2),[g,h2]=xy(y,t2);s2+='<line x1="'+u+'" y1="'+v+'" x2="'+g+'" y2="'+h2+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o2+'"/>';};
 const txt=(x,r2,t2,c,size,i2="")=>{let [u,v]=xy(x,r2);s2+='<text x="'+u+'" y="'+(v+size*0.33)+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'" font-weight="500" paint-order="stroke" stroke="'+(c==="white"||r2===284+gap?"none":"white")+'" stroke-width="3" data-i="'+i2+'">'+t2+'</text>';};
 const circle=(r2,c,f2="white",w=1)=>s2+='<circle cx="320" cy="320" r="'+r2+'" fill="'+f2+'" stroke="'+(V.rings===false?"none":c)+'" stroke-width="'+w+'"/>';
  circle(edge, navy, "white", 1.25);
  circle(259 + gap, navy, "white", 1.1);
  circle(243, "#8b98ac");
  s2 += extra.background || "";
  circle(153, "#8798b1", "#f3f6fb");
  circle(127, navy);
  if (!dial && a2[17] && !keys.has("hideHouses"))
    for (let i2 = 0; i2 < 12; i2++) {
      let x = a2[17 + i2][0], y = a2[17 + (i2 + 1) % 12][0], mid = x + mod2(y - x) / 2;
      if (V.hLines !== false) line(x, 127, x, 259 + gap, i2 % 3 ? "#a8b2c0" : navy, i2 % 3 ? 0.85 : 1.8);
      if (V.hNums !== false) txt(mid, 140, i2 + 1, navy, 14);
    }
  if (!dial && a2[29] && !keys.has("hideAxes"))
    for (let [x, n2] of [
      [a2[29][0], "AC"],
      [a2[30][0], "MC"],
      [a2[29][0] + 180, "DC"],
      [a2[30][0] + 180, "IC"]
    ]) {
      if (V.axes !== false) line(x, 127, x, 259 + gap, navy, 2);
      if (V.axisNames !== false) s2 += axisMarker(x, xy, 259 + gap, n2);
    }
 return s2;
}
function currentMainRim({a2,dial,M,A2,V,gap,signs,showCusps}){
 const xy=(x,r2)=>[320-r2*Math.cos((dial?-x-M/4:x-A2)*2*Math.PI/M),320+r2*Math.sin((dial?-x-M/4:x-A2)*2*Math.PI/M)];
 let s="";if(!dial)s+=zodiacDegreeRuler(xy,259+gap,V);if(V.rim!==false)s+=houseRim(a2.map(q=>q?.[0]),xy,259+gap,302+gap,signs,showCusps,V);return s;
}
