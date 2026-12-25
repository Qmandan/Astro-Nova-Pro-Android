// R193: main natal planet-ring geometry and SVG, no DOM access.
function currentMainPlanetRing({data2,a2,list,r2,outer,dial,M,A2,mode,V,colors,names,glyph,signs,element,gap}) {
 let s2="",navy="#243c63",drawOptions=V;
 const xy=(x,r2)=>[320-r2*Math.cos((dial?-x-M/4:x-A2)*2*Math.PI/M),320+r2*Math.sin((dial?-x-M/4:x-A2)*2*Math.PI/M)];
 const line=(x,r2,y,t2,c,w=1,o2=1)=>{let [u,v]=xy(x,r2),[g,h2]=xy(y,t2);s2+='<line x1="'+u+'" y1="'+v+'" x2="'+g+'" y2="'+h2+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o2+'"/>';};
 const txt=(x,r2,t2,c,size,i2="")=>{let [u,v]=xy(x,r2);s2+='<text x="'+u+'" y="'+(v+size*0.33)+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'" font-weight="500" paint-order="stroke" stroke="'+(c==="white"||r2===284+gap?"none":"white")+'" stroke-width="3" data-i="'+i2+'">'+t2+'</text>';};
  function ring(data2, r2, outer) {
    let arr = list.filter((i2) => data2[i2]).map((i2) => ({ i: i2, x: data2[i2][0], y: mod2(data2[i2][0], M) })).sort((a3, b2) => a3.y - b2.y);
    if (!dial) arr = placeInHouses(arr, a2.map((v) => v?.[0]), r2, 42);
    else for (let k = 0; k < 100; k++)
      arr.forEach((v, i2) => {
        let next = arr[(i2 + 1) % arr.length], gap2 = next.y - v.y + (i2 === arr.length - 1 ? M : 0), move = Math.max(0, (M * (mode === 2 ? 0.032 : 0.026) - gap2) / 2);
        v.y -= move;
        next.y += move;
      });
    for (let { x, y, i: i2, h: h2, scale = 1 } of arr) {
      let c = outer ? "#b46a19" : colors[i2] || "#674d9f";
      if (V.guides !== false) line(x, 126, y, r2 - 17, c, 0.85, 0.65);
      if (V.guides !== false) line(x, 242, y, r2 + 17, c, 0.9, 0.75);
      if (!dial && V.ticks !== false) line(x, 243, x, 237, c, 2.5);
      const [cx, cy] = xy(y, r2);
      s2 += '<g data-house="' + (h2 ?? "") + '" data-lon="' + x + '" data-anchor="' + y + '" transform="translate(' + cx + " " + cy + ") scale(" + scale + ") translate(" + -cx + " " + -cy + ')"><title>' + esc(names[i2]+" · "+bodyLabel(minuteLabel(x,drawOptions.rounded),signs,{})) + (h2 ? " · " + h2 + ". ev" : "") + "</title>";
      if (V.glyphs !== false) txt(y, r2 + (drawOptions.labels ? 28 : 0), glyph[i2] + "︎", c, 26, i2);
      if (mode !== 2 && drawOptions.labels) {
        const m = minuteLabel(x, drawOptions.rounded);
        if (V.deg !== false) txt(y, r2 + 5, Math.floor(m / 60) % 30 + "°", navy, 14, i2);
        if (V.sign !== false) txt(y, r2 - 12, signs[Math.floor(m / 1800)] + "︎", element[Math.floor(m / 1800) % 4], 16, i2);
        if (V.min !== false) txt(y, r2 - 28, pad(m % 60) + "′", navy, 13, i2);
      }
      if (V.retro !== false && data2[i2][1] < 0) txt(y + M * 0.011, r2 + 15, "℞", "#bb3545", 11, i2);
      s2 += "</g>";
    }
  }

 ring(data2,r2,outer);return s2;
}
