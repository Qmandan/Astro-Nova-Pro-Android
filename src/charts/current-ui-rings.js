function currentUiRingSvg({ layers, list, glyph: glyph2, names: names2, signs: signs2, element: element2, colors: colors2, aspect: aspect2, orb: orb2, labels, zoom: zoom2 = 1, cusps = true, rounded = false, sourceGlyph, prepared, view: V = {} }) {
  const inks = ["#193e70", "#a04a18", "#007267"];
  const n2 = layers.length, base = layers[0].v, origin = base[29] ?? 0, xy = (x, r2) => [460 - r2 * Math.cos((x - origin) * Math.PI / 180), 460 + r2 * Math.sin((x - origin) * Math.PI / 180)], width = n2 === 3 ? 84 : n2 === 2 ? 105 : 145, core = 388 - width * n2, inner = core - 30;
  let s2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 920" role="img" aria-label="Eş merkezli harita" style="width:' + zoom2 * 99 + '%;font-family:DejaVu Sans,Arial,sans-serif" text-anchor="middle">';
  function circle(r2, c, f2 = "none", w = 1) {
    s2 += '<circle cx="460" cy="460" r="' + r2 + '" stroke="' + (V.rings === false ? "none" : c) + '" fill="' + f2 + '" stroke-width="' + w + '"/>';
  }
  function line(x, r2, y, t2, c, w = 1, o2 = 1) {
    const [a2, b] = xy(x, r2), [u, v] = xy(y, t2);
    s2 += '<line x1="' + a2 + '" y1="' + b + '" x2="' + u + '" y2="' + v + '" stroke="' + c + '" stroke-width="' + w + '" opacity="' + o2 + '"/>';
  }
  function text(x, r2, dy, str, size, c, extra = "") {
    const [a2, b] = xy(x, r2);
    s2 += '<text x="' + a2 + '" y="' + (b + dy + size * 0.34) + '" font-size="' + size + '" fill="' + c + '" ' + extra + ">" + str + "</text>";
  }
  circle(454, "#20344c", "white", 1.7);
  circle(400, "#415169", "white", 1.5);
  for (let k = n2 - 1; k >= 0; k--) circle(core + (k + 1) * width, inks[k], ["#f3f7ff", "#fff8ef", "#edf9f6"][k], 1.6);
  circle(core, inks[0], "#e7edf5");
  circle(inner, "#637894", "white");
  for (let i2 = 0; i2 < 12; i2++) {
    const x = base[i2 + 17], y = base[17 + (i2 + 1) % 12];
    if (x == null || y == null) continue;
    if (!V.hideHouses && V.hLines !== false) line(x, inner, x, 400, "#465468", i2 % 3 ? 1 : 1.6, 0.75);
    if (!V.hideHouses && V.hNums !== false) text(x + mod(y - x) / 2, core - 15, 0, i2 + 1, 17, "#254261");
  }
  for (const [i2, l2] of [[29, "AC"], [30, "MC"], [29, "DC"], [30, "IC"]]) {
    if (base[i2] == null) continue;
    let x = base[i2] + (["DC", "IC"].includes(l2) ? 180 : 0);
    if (!V.hideAxes && V.axes !== false) line(x, inner, x, 399, "#203e62", 2, 0.84);
    if (!V.hideAxes && V.axisNames !== false) s2 += axisMarker(x, xy, 400, l2);
  }
  s2+='<g data-r40-ordinary="1">';
  if (aspect2) for (const {x,y,angle} of prepared.aspects) if (V["a"+angle] !== false) line(x,inner-2,y,inner-2,angle===90||angle===180?"#d54954":"#236cc5",1.6,n2===3?0.52:0.76);
  s2+="</g>";
  layers.forEach(({ v, speed }, k) => {
    let r2 = core + (k + 0.5) * width, edge = r2 + width / 2;
    let pts = placeInHouses(list.map((i2) => ({ i: i2, x: v[i2], h:prepared.houses[k][i2] })), base, r2, labels ? 77 : 60);
    const compact = new Set(pts.filter((p2) => p2.h && p2.scale < 0.84).map((p2) => p2.h));
    if (compact.size) {
      const packed = placeInHouses(list.map((i2) => ({ i: i2, x: v[i2], h:prepared.houses[k][i2] })), base, r2 - 21, 36);
      pts = pts.filter((p2) => !compact.has(p2.h)).concat(packed.filter((p2) => compact.has(p2.h)));
    }
for (const { x, y } of pts) {
      if (V.ticks !== false) line(x, edge, x, edge - 9, inks[k], 3);
      if (V.guides !== false) line(x, edge - 9, y, r2, inks[k], 1.25, 0.67);
    }
    
    for (const { x, y, i: i2, h: h2, scale } of pts) {
      const m = minuteLabel(x, rounded), d = Math.floor(m / 60) % 30, mm = String(m % 60).padStart(2, "0");
      const label = d + "°" + mm + "′", retro = V.retro !== false && speed?.[i2] < 0, attr = 'data-i="' + i2 + '" data-track="' + k + '" paint-order="stroke" stroke="' + ["#f3f7ff", "#fff8ef", "#edf9f6"][k] + '" stroke-width="5" font-weight="600"';
      const [cx, cy] = xy(y, r2);
      s2 += '<g data-house="' + (h2 ?? "") + '" data-lon="' + x + '" data-anchor="' + y + '" transform="translate(' + cx + " " + cy + ") scale(" + scale + ") translate(" + -cx + " " + -cy + ')" style="cursor:pointer"><title>' + names2[i2] + " · " + (h2 ? h2 + ". ev" : "Ev verisi eksik") + " · " + signs2[Math.floor(m / 1800)] + " " + label + (retro ? " ℞" : "") + "</title>";
      if (compact.has(h2)) {
        const rr = labels ? r2 - 21 : r2;
        if (V.glyphs !== false) {const [rad,dy,size]=[rr,0,27];const [gx,gy]=xy(y,rad);const image=sourceGlyph?.(i2,gx,gy+dy,size,k);if(image)s2+=image;else text(y, rr, 0, glyph2[i2] + "︎", 27, k ? inks[k] : colors2[i2] || inks[k], attr);};
        if (labels) {
          const [tx, ty] = xy(y, r2 + 16);
          const rotation = mod(origin - y + 90) % 180 - 90;
         const str=bodyLabel(m,signs2,V);
         if(str)text(y,r2+16,0,str,14,inks[k],attr+' data-position-label="1" textLength="'+(str.length*6)+'" lengthAdjust="spacingAndGlyphs" transform="rotate('+rotation+' '+tx+' '+ty+')"');
        }
        if (retro) text(y, rr, 10, "℞", 10, "#bd3345", attr + ' dx="10"');
      } else {
        if (V.glyphs !== false) {const [rad,dy,size]=[r2,labels?-10:0,n2===3?32:36];const [gx,gy]=xy(y,rad);const image=sourceGlyph?.(i2,gx,gy+dy,size,k);if(image)s2+=image;else text(y, r2, labels ? -10 : 0, glyph2[i2] + "︎", n2 === 3 ? 32 : 36, k ? inks[k] : colors2[i2] || inks[k], attr);};
        if(labels){const str=bodyLabel(m,signs2,V);if(str)text(y,r2,18,str,15,inks[k],attr+' data-position-label="1"');}
        if (retro) text(y, r2, labels ? -10 : 0, "℞", 14, "#bd3345", attr + ' dx="22"');
      }
      s2 += "</g>";
    }
  });
  s2 += zodiacDegreeRuler(xy, 400, V);
  if (V.rim !== false) s2 += houseRim(base, xy, 400, 454, signs2, cusps && !V.hideHouses, V);
  return s2 + "</svg>";
}
