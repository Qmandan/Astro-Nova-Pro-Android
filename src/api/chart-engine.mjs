// Generated from the same sources used by the PWA. Do not edit.
import {mod2, diff, pad, deg} from "./angular-format.mjs";
import {scaleName, esc, range} from "./shared-helpers.mjs";
import {sectFromAltitude,readLocalEclipse} from "./ephemeris-core.mjs";
// rings.js
function bodyLabel(m, signs2, v) {
  return (v.deg !== false ? Math.floor(m / 60) % 30 + "°" : "") + (v.sign !== false ? signs2[Math.floor(m / 1800)] + "︎" : "") + (v.min !== false ? String(m % 60).padStart(2, "0") + "′" : "");
}
var mod = (x) => { const r = x % 360; return r < 0 ? (r + 360) % 360 : r === 0 ? 0 : r; };
function distribute(data2, r2) {
  const pts = data2.map((p2) => ({ ...p2, y: mod(p2.x) })).sort((a2, b) => a2.y - b.y);
  if (pts.length < 2) return pts;
  const min = Math.min(359 / pts.length, 360 * Math.asin(35 / r2) / Math.PI);
  for (let n2 = 0; n2 < 350; n2++) {
    let worst = 0;
    for (let i2 = 0; i2 < pts.length; i2++) {
      const p2 = pts[i2], q = pts[(i2 + 1) % pts.length];
      let d = min - (q.y - p2.y + (i2 === pts.length - 1 ? 360 : 0));
      if (d > 0) {
        p2.y -= d / 2;
        q.y += d / 2;
        worst = Math.max(worst, d);
      }
    }
    if (worst < 1e-6) break;
  }
  return pts;
}
var inks = ["#193e70", "#a04a18", "#007267", "#70428c"];
function ringLabelOffset(cx,cy,w,h,occupied,inner,outer,center=460,z=1){
 const overlap=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+2&&Math.abs(a.y-b.y)<(a.h+b.h)/2+2;
 for(const [dx,dy] of [[0,29*z],[0,-49*z],[w/2+21*z,-10*z],[-w/2-21*z,-10*z]]){
  const a={x:cx+dx,y:cy+dy,w,h};
  const r=Math.hypot(a.x-center,a.y-center),margin=Math.hypot(w,h)/2;
  if(r-margin<inner||r+margin>outer||occupied.some(b=>overlap(a,b)))continue;
  occupied.push(a);return {dx,dy};
 }return null;
}
function ringSvg({ layers, list, glyph: glyph2, names: names2, signs: signs2, element: element2, colors: colors2, aspect: aspect2, orb: orb2, labels, zoom: zoom2 = 1, cusps = true, rounded = false, sourceGlyph, prepared, view: V = {} }) {
  if (!Array.isArray(layers) || layers.length < 1 || layers.length > 4) throw new RangeError("1–4 rings required");
  const n2 = layers.length, base = layers[0].v, origin = base[29] ?? 0, xy = (x, r2) => [460 - r2 * Math.cos((x - origin) * Math.PI / 180), 460 + r2 * Math.sin((x - origin) * Math.PI / 180)], width = n2 === 4 ? 65 : n2 === 3 ? 84 : n2 === 2 ? 105 : 145, core = 388 - width * n2, inner = core - 30;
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
  for (let k = n2 - 1; k >= 0; k--) circle(core + (k + 1) * width, inks[k], ["#f3f7ff", "#fff8ef", "#edf9f6", "#f6effb"][k], 1.6);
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
  if (prepared) {
    if (aspect2) for (const {x,y,angle} of prepared.aspects) if (V["a"+angle] !== false) line(x,inner-2,y,inner-2,angle===90||angle===180?"#d54954":"#236cc5",1.6,n2===3?0.52:0.76);
  } else {
  if (aspect2) for (let k = n2 === 1 ? 0 : 1; k < n2; k++) for (const i2 of list) for (const j of list) {
    const x = base[i2], y = layers[k].v[j];
    if (x == null || y == null || !k && i2 >= j) continue;
    const d = Math.abs(mod(x - y + 180) - 180);
    const a2 = [60, 90, 120, 180].find((a3) => Math.abs(a3 - d) <= orb2);
    if (a2 && V["a" + a2] !== false) line(x, inner - 2, y, inner - 2, a2 === 90 || a2 === 180 ? "#d54954" : "#236cc5", 1.6, n2 === 3 ? 0.52 : 0.76);
  }
  }
  s2+="</g>";
  layers.forEach(({ v, speed }, k) => {
    let r2 = core + (k + 0.5) * width, edge = r2 + width / 2;
    let pts = placeInHouses(list.map((i2) => ({ i: i2, x: v[i2], ...(prepared ? {h:prepared.houses[k][i2]} : {}) })), base, r2, labels ? 77 : 60);
    const compact = new Set(pts.filter((p2) => p2.h && p2.scale < 0.84).map((p2) => p2.h));
    if (compact.size) {
      const packed = placeInHouses(list.map((i2) => ({ i: i2, x: v[i2], ...(prepared ? {h:prepared.houses[k][i2]} : {}) })), base, r2 - 21, 36);
      pts = pts.filter((p2) => !compact.has(p2.h)).concat(packed.filter((p2) => compact.has(p2.h)));
    }
for (const { x, y } of pts) {
      if (V.ticks !== false) line(x, edge, x, edge - 9, inks[k], 3);
      if (V.guides !== false) line(x, edge - 9, y, r2, inks[k], 1.25, 0.67);
    }
    
    for (const { x, y, i: i2, h: h2, scale } of pts) {
      const m = minuteLabel(x, rounded), d = Math.floor(m / 60) % 30, mm = String(m % 60).padStart(2, "0");
      const label = d + "°" + mm + "′", retro = V.retro !== false && speed?.[i2] < 0, attr = 'data-i="' + i2 + '" data-track="' + k + '" paint-order="stroke" stroke="' + ["#f3f7ff", "#fff8ef", "#edf9f6", "#f6effb"][k] + '" stroke-width="5" font-weight="600"';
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
        if (V.glyphs !== false) {const [rad,dy,size]=[r2,labels?-10:0,n2===4?25:n2===3?32:36];const [gx,gy]=xy(y,rad);const image=sourceGlyph?.(i2,gx,gy+dy,size,k);if(image)s2+=image;else text(y, r2, labels ? -10 : 0, glyph2[i2] + "︎", n2 === 4 ? 25 : n2 === 3 ? 32 : 36, k ? inks[k] : colors2[i2] || inks[k], attr);};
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
function houseIndex(x, base) {
  if (!Number.isFinite(x) || !base) return null;
  const cusps = base.slice(17, 29);
  if (cusps.length !== 12 || !Array.from(cusps).every(Number.isFinite)) return null;
  let found = null, total = 0;
  for (let h2 = 0; h2 < 12; h2++) {
    const start = cusps[h2], span = mod(cusps[(h2 + 1) % 12] - start);
    if (!span) return null;
    total += span;
    if (mod(x - start) < span) found = h2 + 1;
  }
  return Math.abs(total - 360) < 1e-6 ? found : null;
}
function placeInHouses(points, base, r2, diameter) {
  const buckets = Array.from({ length: 13 }, () => []);
  for (const p2 of points) {
    if (!Number.isFinite(p2.x)) continue;
    const h2 = Object.hasOwn(p2,"h") ? p2.h : houseIndex(p2.x, base);
    buckets[h2 ?? 0].push({ ...p2, h: h2, y: p2.x, scale: 1 });
  }
  const output = distribute(buckets[0], r2);
  const ideal = 360 * Math.asin(Math.min(1, diameter / (2 * r2))) / Math.PI;
  for (let h2 = 1; h2 <= 12; h2++) {
    const group2 = buckets[h2], n2 = group2.length;
    if (!n2) continue;
    const lo = base[16 + h2], width = mod(base[17 + h2 % 12] - lo);
    group2.sort((a2, b) => mod(a2.x - lo) - mod(b.x - lo));
    const gap = Math.min(ideal, width / n2);
    const blocks = [];
    group2.forEach((p2, j2) => {
      blocks.push({ sum: mod(p2.x - lo) - j2 * gap, count: 1 });
      while (blocks.length > 1) {
        const a2 = blocks.at(-2), b = blocks.at(-1);
        if (a2.sum / a2.count <= b.sum / b.count) break;
        a2.sum += b.sum;
        a2.count += b.count;
        blocks.pop();
      }
    });
    let j = 0;
    for (const block of blocks) {
      const start = Math.max(gap / 2, Math.min(width - (n2 - 0.5) * gap, block.sum / block.count));
      for (let k = 0; k < block.count; k++, j++) {
        const p2 = group2[j], y = mod(lo + start + j * gap);
        output.push({ ...p2, y, scale: Math.min(1, Math.sin(gap * Math.PI / 360) * 2 * r2 / diameter) });
      }
    }
  }
  return output;
}
function axisMarker(x, xy, r2, label) {
  const tip = xy(x, r2), left = xy(x - 1.45, r2 * 0.965), right = xy(x + 1.45, r2 * 0.965);
  return '<path data-axis="' + label + '" d="M' + tip + " L" + left + " L" + right + ' Z" fill="#172d49"><title>' + label + "</title></path>";
}
function zodiacDegreeRuler(xy, r, V={}) {
  if(V.degreeRuler===false) return '';
  let out='<g data-degree-ruler="360" pointer-events="none" aria-label="Bir derecelik zodyak cetveli">';
  for(let d=0;d<360;d++){
    const length=d%30===0?15:d%10===0?12:d%5===0?9:4;
    const [x,y]=xy(d,r),[a,b]=xy(d,r-length);
    out+=`<line data-ruler-degree="${d}" x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="#34465b" stroke-width="${d%5===0?1.2:.65}"/>`;
    if(d%5===0&&d%30!==0){const [tx,ty]=xy(d,r-20);out+=`<text x="${tx}" y="${ty+3}" font-size="9" text-anchor="middle" fill="#34465b">${d%30}</text>`;}
  }
  return out+'</g>';
}
function houseRim(base, xy, inner, outer, signs2, show2, V = {}) {
  const cs = base.slice(17, 29), r2 = (inner + outer) / 2, ink = "#17263b";
  const colors2 = ["#d52535", "#15834c", "#008495", "#2657ce"];
  const items = [];
  const exact = show2 && cs.length === 12 && Array.from(cs).every(Number.isFinite);
  if (exact) cs.forEach((x, i2) => items.push({ x, i: i2, sign: Math.floor(mod(x) / 30) }));
  for (let sign2 = 0; sign2 < 12; sign2++) {
    if (!items.some((t2) => t2.sign === sign2)) items.push({ x: sign2 * 30 + 15, sign: sign2 });
  }
  items.sort((a2, b) => a2.x - b.x);
  function text(angle2, value, size, color, bold = false) {
    const [x, y] = xy(angle2, r2);
    return '<text x="' + x + '" y="' + (y + size * 0.34) + '" fill="' + color + '" stroke="none" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="' + size + '" font-weight="' + (bold ? 600 : 400) + '">' + value + "</text>";
  }
  let s2 = '<g data-rim="' + (exact ? "houses" : "signs") + '">';
  items.forEach(({ x, sign: sign2, i: i2 }, j) => {
    const prev = items[(j + items.length - 1) % items.length], next = items[(j + 1) % items.length];
    const span = Math.min(mod(x - prev.x), mod(next.x - x));
    const size = Math.min((outer - inner) * 0.36, r2 * span * Math.PI / 180 / 5.8);
    const symbol = signs2[sign2] + "︎", color = colors2[sign2 % 4];
    if (i2 == null) {
      if (V.rimSign === false) return;
      s2 += '<g data-sign="' + sign2 + '"><title>' + (exact ? "Kıstırılmış burç · " : "") + symbol + "</title>" + text(x, symbol, size * 1.4, color, true) + "</g>";
      return;
    }
    const minutes = Math.min(1799, Math.round(mod(x - sign2 * 30) * 60));
    const degree = String(Math.floor(minutes / 60)).padStart(2, "0") + "°";
    const minute = String(minutes % 60).padStart(2, "0") + "′";
    const [cx, cy] = xy(x, 0), [px, py] = xy(x, r2);
    const flip = Math.abs(px - cx) >= Math.abs(py - cy) ? px > cx : py < cy;
    const off = size * 1.94 / r2 * 180 / Math.PI * (flip ? -1 : 1);
    const title = i2 + 1 + ". ev · " + degree + " " + symbol + " " + minute;
    s2 += '<g data-cusp="' + (i2 + 1) + '" data-degree="' + x + '" aria-label="' + title + '"><title>' + title + " · " + x.toFixed(6) + "°</title>";
    s2 += (V.rimDeg !== false ? text(x - off, degree, size, ink) : "") + (V.rimSign !== false ? text(x, symbol, size * 1.45, color, true) : "") + (V.rimMin !== false ? text(x + off, minute, size, ink) : "") + "</g>";
  });
  return s2 + "</g>";
}
function minuteLabel(x, rounded = false) {
  const n2 = mod(x) * 60;
  return rounded ? Math.min(Math.floor(n2 / 1800) * 1800 + 1799, Math.round(n2)) : Math.floor(n2);
}


function chartRingOrder(order, count, available) {
 if (!Number.isInteger(available) || !Number.isInteger(count) || count<1 || count>4 || count>available) throw new RangeError("Invalid ring count");
 const valid=[...new Set(order.filter(i=>Number.isInteger(i)&&i>=0&&i<available))];
 return [...valid,...Array.from({length:available},(_,i)=>i).filter(i=>!valid.includes(i))].slice(0,count);
}

function pointTracks(points, base, r2, maxPerRing) {
  let n2 = Math.max(1, Math.ceil(points.length / maxPerRing));
  while (n2 < 3 && points.length > n2) {
    const crowded = range(n2).some((k) => placeInHouses(points.filter((_2, i2) => i2 % n2 === k), base, r2 + 58 * k, 82).some((pt) => pt.scale < 0.72));
    if (!crowded) break;
    n2++;
  }
  return n2;
}
function pointText(x, view, signs2) {
  const m = minuteLabel(x, view.rounded);
  return bodyLabel(m, signs2, { deg: view.pointDeg, min: view.pointMin, sign: view.pointSign });
}
function pointTag(n2) {
  const name = String(n2).split(" • ")[0];
  return name.length > 10 ? name.slice(0, 9) + "…" : name;
}
function pointLabel(n2, x, color, view, signs2, escape) {
  const title = view.tags === false ? "" : pointTag(n2), val = pointText(x,view,signs2);
  return (title ? '<text data-pointname="" y="' + (val ? -2 : 5) + '" font-size="' + (title.length > 7 ? 11 : title.length > 4 ? 13 : 15) + '" font-weight="bold" fill="' + color + '">' + escape(title) + "</text>" : "") + (val ? '<text data-pointpos="" y="' + (title ? 16 : 5) + '" font-size="15" fill="#173655">' + val + "</text>" : "") + (!title && !val ? '<circle r="4" fill="' + color + '"/>' : "");
}

function renderPointWheel({a2,items,view,layerKeys,signs,glyph,colors,esc,preparedHouses}) {
  const hidden = new Set(view.hiddenPoints || []);
  const enabled = items.filter((v) => !hidden.has(v.key));
  const active2 = (preparedHouses ? enabled.map(v=>({...v,h:preparedHouses.items[v.key]})) : enabled).filter((v) => Number.isFinite(v.x)).sort((u, v) => u.x - v.x);
  const tracks = pointTracks(active2, a2, 235, 14);
  const rim = 204 + tracks * 62, edge = rim + 40;
  const xy = (x, r2) => [300 - r2 * Math.cos((x - (a2[29] || 0)) * Math.PI / 180), 300 + r2 * Math.sin((x - (a2[29] || 0)) * Math.PI / 180)];
  let svg = '<svg style="font-family:DejaVu Sans,Arial,sans-serif" viewBox="' + [300 - edge, 300 - edge, edge * 2, edge * 2].join(" ") + '" text-anchor="middle" aria-label="Gösterge haritası">';
  for (const r2 of [edge - 2, rim, ...range(tracks).map((i2) => 204 + i2 * 62), 139, 108]) svg += '<circle cx="300" cy="300" r="' + r2 + '" stroke="#8a9cb2" fill="' + (r2 === rim ? "#f3f9f7" : "white") + '"/>';
  const line = (x, r2, y, t2, color) => {
    const [u, v] = xy(x, r2), [g, h2] = xy(y, t2);
    svg += '<path d="M' + u + " " + v + "L" + g + " " + h2 + '" fill="none" stroke="' + color + '"/>';
  };
  for (const i2 of range(12)) {
    let x = a2[17 + i2], end = a2[17 + (i2 + 1) % 12];
    if (x == null || end == null) continue;
    if (view.hLines !== false && !view.hideHouses) line(x, 108, x, rim, "#b4c0ce");
    const [u, v] = xy(x + mod(end - x) / 2, 123);
    if (view.hNums !== false && !view.hideHouses) svg += '<text x="' + u + '" y="' + (v + 5) + '" fill="#33485e" font-size="14">' + (i2 + 1) + "</text>";
  }
  svg += zodiacDegreeRuler(xy, rim, view);
  if (view.rim !== false) svg += houseRim(a2, xy, rim, edge - 2, signs, view.cusps && !view.hideHouses, view);
  const planets = range(11).map((i2) => ({ i: i2, x: a2[i2], ...(preparedHouses?{h:preparedHouses.planets[i2]}:{}) })).filter((v) => !layerKeys.includes("hide" + v.i));
  for (const { i: i2, x, y, scale } of placeInHouses(planets, a2, 171, 53)) {
    const [u, v] = xy(y, 171);
    if (view.guides !== false) line(x, 140, y, 161, colors[i2]);
    svg += '<g transform="translate(' + u + " " + v + ") scale(" + scale + ')">' + (view.glyphs !== false ? '<text font-size="23" fill="' + colors[i2] + '">' + glyph[i2] + "︎</text>" : "") + '<text y="16" font-size="12" fill="#183653">' + bodyLabel(minuteLabel(x, view.rounded), signs, view) + "</text></g>";
  }
  for (let k = 0; k < tracks; k++) {
    const r2 = 235 + 62 * k;
    for (const pt of placeInHouses(active2.filter((_2, i2) => i2 % tracks === k), a2, r2, 84)) {
      const { x, y, h: h2, scale, name, minor, i: i2 } = pt, [u, v] = xy(y, r2);
      if (view.guides !== false) line(x, r2 - 30, y, r2, "#578f88");
      const attr = minor != null ? 'data-minor="' + minor + '"' : 'data-special="' + i2 + '"';
      svg += "<g " + attr + ' tabindex="0" role="button" aria-label="' + esc(name) + '" data-lon="' + x + '" data-house="' + (h2 ?? "") + '" data-anchor="' + y + '" transform="translate(' + u + " " + v + ") scale(" + scale + ')"><title>' + esc(name + " · " + pointText(x,view,signs)) + '</title><rect x="-37" y="-21" width="74" height="42" rx="7" fill="#f3f9f7"/>' + pointLabel(name, x, "#086859",view,signs,esc) + "</g>";
    }
  }
  return {svg,hidden,enabled,active2};
}

function renderVedicWheel(v,asc,mc,q,focus,{signs,glyph,name,position,normalize,escape}){
 const ctr=180,rad=139,inner=93,at=(x,r)=>{const theta=(180+asc-x)*Math.PI/180;return [ctr+r*Math.cos(theta),ctr+r*Math.sin(theta)]},
 xy=(x,r)=>at(x,r).map(k=>k.toFixed(3)).join(' '),arc=(a,b,r)=>'M '+xy(a,r)+' A '+r+' '+r+' 0 '+(normalize(b-a)>180?1:0)+' 0 '+xy(b,r),
 selected=new Set(focus?.houses||[]),members=new Set(focus?.planets||[]),sort=v.map((x,i)=>({x,i})).sort((a,b)=>a.x-b.x);
 let svg='<svg id="r42Wheel" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nabhasa D1 yerleşim haritası" style="display:block;width:100%;max-width:520px;margin:0 auto;font-family:system-ui,sans-serif">';
 // Outer ring: actual whole-sign or Sripati intervals; labels use actual mid-angles.
 for(let j=0;j<12;j++){const a=q.start[j],b=q.start[(j+1)%12],m=normalize(a+normalize(b-a)/2),[x,y]=at(m,153);
  svg+='<path data-r42-house="'+(j+1)+'" d="'+arc(a,b,rad)+' L '+xy(b,inner)+' A '+inner+' '+inner+' 0 '+(normalize(b-a)>180?1:0)+' 1 '+xy(a,inner)+' Z" fill="'+(selected.has(j+1)?'#a4dbd0':'#edf1f6')+'" stroke="#6a819c" stroke-width=".8"/>';
  svg+='<text x="'+x+'" y="'+(y+3)+'" text-anchor="middle" font-size="10" fill="#365067">'+(j+1)+'</text>';
 }
 // Actual zodiac sign markers independent of Sripati sectors.
 for(let j=0;j<12;j++){const [x,y]=at(j*30+15,126);svg+='<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="14" fill="#374e68">'+escape(signs[j])+'</text>';}
 // Preserve actual degree anchors. Spread ONLY glyph labels on an inner ring,
 // cut at the largest empty arc, and maintain zodiac order with minimum spacing.
 const gap=sort.map((r,i)=>normalize(sort[(i+1)%sort.length].x-r.x)),cut=(gap.indexOf(Math.max(...gap))+1)%sort.length;
 const ordered=[...sort.slice(cut),...sort.slice(0,cut)],base=ordered[0].x;
 const raw=ordered.map(r=>base+normalize(r.x-base)),label=raw.slice(),minimum=30;
 for(let k=1;k<label.length;k++)label[k]=Math.max(raw[k],label[k-1]+minimum);
 if(label[label.length-1]-label[0]>360-minimum){
  label[label.length-1]=label[0]+360-minimum;for(let k=label.length-2;k>=0;k--)label[k]=Math.min(label[k],label[k+1]-minimum);
 }
 const shift=label.reduce((t,x,k)=>t+x-raw[k],0)/label.length;
 let leaders='',labels='';
 for(const [k,{x,i}] of ordered.entries()){
  const adjusted=label[k]-shift,[gx,gy]=at(adjusted,72),[px,py]=at(x,inner),clr=members.has(i)?'#0b7768':'#a1a7af';
  leaders+='<line x1="'+px+'" y1="'+py+'" x2="'+gx+'" y2="'+gy+'" stroke="'+clr+'" stroke-width="'+(members.has(i)?1.3:0.8)+'" opacity=".8"/><circle cx="'+px+'" cy="'+py+'" r="2.5" fill="'+clr+'"/>';
  const degIn=Math.floor(x%30),minIn=Math.floor((x%1)*60);
  labels+='<g data-r42-planet="'+i+'" aria-label="'+escape(name(i)+' · '+position(x)+' · '+q.houses[i]+'. ev')+'"><title>'+escape(name(i)+' · '+position(x)+' · '+q.houses[i]+'. ev')+'</title><circle cx="'+gx+'" cy="'+gy+'" r="14" fill="#fff" stroke="'+clr+'" stroke-width=".7"/><text x="'+gx+'" y="'+(gy+1)+'" text-anchor="middle" font-size="17" font-weight="600" fill="#294868">'+escape(glyph[i])+'</text><text x="'+gx+'" y="'+(gy+10)+'" text-anchor="middle" font-size="7.3" fill="#365067">'+degIn+'°'+String(minIn).padStart(2,'0')+'′</text></g>';
 }
 svg+=leaders+labels;
 const [ax,ay]=at(asc,166);svg+='<text x="'+ax+'" y="'+(ay+4)+'" text-anchor="middle" font-weight="700" font-size="9" fill="#294868">ASC</text></svg>';
 return svg;
}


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

function renderProfectionOverlay(keys,prof,xy,edge,{signNames,names,rulers,escape:esc}){
  if(!keys.has("profYear")&&!keys.has("profMonth"))return {svg:"",labels:[]};
  if(!prof)return {svg:"",labels:["Profeksiyon: geçerli doğum saati ve hedef gerekir."]};
  let svg="",labels=[];
  for(const [key,v,r,color,name] of [["profYear",prof,edge-2,"#b06b0b","Yıllık"],["profMonth",prof.months[prof.active],edge-9,"#087d93","Aylık"]]){
    if(!keys.has(key)||!v)continue;
    const [x1,y1]=xy(v.i*30,r),[x2,y2]=xy((v.i+1)*30,r),label=name+" profeksiyon · "+v.house+". tam burç evi · "+signNames[v.i]+" / "+names[rulers[v.i]];
    svg+='<path data-profection="'+key+'" data-sign="'+v.i+'" data-house="'+v.house+'" d="M'+x1+' '+y1+' A'+r+' '+r+' 0 0 0 '+x2+' '+y2+'" fill="none" stroke="'+color+'" stroke-width="5" stroke-linecap="butt"><title>'+esc(label)+'</title></path>';
    labels.push('<span style="color:'+color+';font-weight:bold">'+esc(label)+'</span>');
  }
  return {svg,labels};
}

// R56: explicit inputs; no DOM or application state.
function selectNatalIndicators(keys, defs, phaseEvent, aliasFor) {
  const all = [];
  const unknown = [];
  const alias=keys.has("preSyzygy")&&(keys.has("pre0")||keys.has("pre2"))?aliasFor(keys,phaseEvent([0,180])):null;
  for (const key2 of keys) {
    if(key2===alias||key2==="profYear"||key2==="profMonth")continue;
    const v = defs.get(key2);
    if (!v) {
      unknown.push(key2);
      continue;
    }
    if (!v.calc) continue;
    let x = null;
    try {
      x = v.calc();
    } catch {
    }
    all.push({ ...v, name:key2==="preSyzygy"&&alias?v.name+" · "+defs.get(alias).name:v.name, x: Number.isFinite(x) ? (x % 360 + 360) % 360 : null });
  }
  return {all,unknown};
}
function paginateNatalIndicators(all,page) {
  const pages=Math.ceil(all.length/36);
  page=Math.min(page,Math.max(0,pages-1));
  return {pages,page,points:all.slice(page*36,page*36+36)};
}
function renderNatalIndicators(overlayPoints,A2,base,view,signs2,escape,glyph=()=> '') {
  const valid = overlayPoints.map((v, i2) => ({ ...v, i: i2 })).filter((v) => v.x != null).sort((a2, b) => a2.x - b.x);
  const tracks = valid.length ? pointTracks(valid, base, 272, 18) : 0;
  const xy = (x, r2) => [320 - r2 * Math.cos((x - A2) * Math.PI / 180), 320 + r2 * Math.sin((x - A2) * Math.PI / 180)];
  let svg = "";
  for (let k = 0; k < tracks; k++) {
    const r2 = 272 + k * 58;
    svg += '<circle cx="320" cy="320" r="' + r2 + '" fill="none" stroke="' + (k ? "#edf3fa" : "#faf5e9") + '" data-natal-indicator-ring="" stroke-width="56"/>';
    svg += '<circle cx="320" cy="320" r="' + (r2 + 28) + '" fill="none" stroke="#8b9bad"/>';
  }
  const background = svg;
  svg = "";
  for (let k = 0; k < tracks; k++) {
    const r2 = 272 + k * 58;
    const items = placeInHouses(valid.filter((v, i2) => i2 % tracks === k), base, r2, 80);
    for (const v of items) {
      const [x, y] = xy(v.y, r2), [u, w] = xy(v.x, r2 - 27);
      if (view.guides !== false) svg += '<path d="M' + u + " " + w + " L" + x + " " + y + '" stroke="' + v.color + '" opacity=".5" fill="none"/>';
      if (view.ticks !== false) svg += '<circle cx="' + u + '" cy="' + w + '" r="2.8" fill="' + v.color + '"/>';
    }
    for (const v of items) {
      let [x, y] = xy(v.y, r2);
      const str = pointText(v.x,view,signs2);
      svg += '<g data-house="' + (v.h ?? "") + '" data-lon="' + v.x + '" data-anchor="' + v.y + '" data-overlay="' + v.i + '" role="button" tabindex="0" aria-label="' + escape(v.name) + '" transform="translate(' + x + " " + y + ") scale(" + v.scale + ')" text-anchor="middle" style="cursor:pointer"><title>' + escape(v.name + " · " + str) + '</title><rect x="-37" y="-21" width="74" height="42" rx="8" fill="transparent" pointer-events="all" data-indicator-hit=""/>' + (glyph(v,v.i,view.tags,str)||pointLabel(/^(lot|minor|star):/.test(v.key) ? v.name.split(" (")[0] : v.tag, v.x, v.color,view,signs2,escape)) + "</g>";
    }
  }
  return {svg,background,border:tracks*58};
}

var viewGroups = [
  ["Gezegen etiketleri", { "glyphs": "Gezegen glifleri", "deg": "Derece °", "min": "Dakika ′", "sign": "Burç simgesi", "retro": "Retro ℞", "ticks": "Konum işaretleri", "guides": "Kılavuz çizgileri", legend: "Renk açıklaması" }],
  ["Ek gösterge etiketleri", { tags: "Ad", pointDeg: "Derece °", pointSign: "Burç simgesi", pointMin: "Dakika ′" }],
  ["Evler ve eksenler", { degreeRuler: "1° derece cetveli", hideHouses: "Evleri göster", hideAxes: "Eksenleri göster", hLines: "Ev çizgileri", hNums: "Ev numaraları", axes: "Eksen çizgileri", axisNames: "AC · MC · DC · IC", rim: "Dış halka yazıları", cusps: "Ev başlangıç etiketleri", rimDeg: "Ev derecesi", rimMin: "Ev dakikası", rimSign: "Dış burç simgeleri" }],
  ["Açı çizgileri", { aspect: "Ana açılar", a60: "Altmışlık 60°", a90: "Kare 90°", a120: "Üçgen 120°", a180: "Karşıt 180°" }]
];

// R58: view state operations; no DOM or browser storage required.
function restoreChartView(drawOptions, saved) {
  for (const k of [...viewGroups.flatMap(([,obj])=>Object.keys(obj)), "rounded", "lastDeg", "lastMin", "extras"]) if (!k.startsWith("hide") && typeof saved[k] === "boolean") drawOptions[k] = saved[k];
  if (Array.isArray(saved.hiddenPoints)) drawOptions.hiddenPoints = saved.hiddenPoints.filter(k=>typeof k === "string");
  if (saved.dial && typeof saved.dial === "object") drawOptions.dial = saved.dial;
  drawOptions.orb = 6;
  return drawOptions;
}
function syncChartView(v, layerKeys) {
  v.labels = v.deg !== false || v.min !== false || v.sign !== false;
  v.hideHouses = layerKeys.includes("hideHouses");
  v.hideAxes = layerKeys.includes("hideAxes");
  return v;
}
function chartViewChecked(v, layerKeys, k) {
  return k.startsWith("hide") ? !layerKeys.includes(k) : v[k] !== false && !(v.hideHouses && ["hLines", "hNums", "cusps", "rimDeg", "rimMin"].includes(k) || v.hideAxes && ["axes", "axisNames"].includes(k));
}
function toggleChartLabels(v) {
  if (v.deg !== false || v.min !== false) {
    v.lastDeg = v.deg !== false;
    v.lastMin = v.min !== false;
    v.deg = v.min = false;
  } else {
    v.deg = v.lastDeg ?? true;
    v.min = v.lastMin ?? true;
  }
  return v;
}
function changeChartView(drawOptions, layerKeys, k, checked) {
  if (k?.startsWith("hide")) layerKeys = checked ? layerKeys.filter((x) => x !== k) : [.../* @__PURE__ */ new Set([...layerKeys, k])];
  else if (k) {
    const parent = ["hLines", "hNums", "cusps", "rimDeg", "rimMin"].includes(k) ? "hideHouses" : ["axes", "axisNames"].includes(k) ? "hideAxes" : "";
    if (parent && checked && layerKeys.includes(parent)) {
      layerKeys = layerKeys.filter((x) => x !== parent);
      for (const q of parent === "hideHouses" ? ["hLines", "hNums", "cusps"] : ["axes", "axisNames"]) drawOptions[q] = false;
    }
    drawOptions[k] = checked;
    if (checked && /^a\d/.test(k)) drawOptions.aspect = true;
    if (checked && k.startsWith("rim") && k !== "rim") drawOptions.rim = true;
    if (checked && ["rimDeg", "rimMin"].includes(k)) drawOptions.cusps = true;
  }
  return layerKeys;
}
function resetChartView(drawOptions, layerKeys) {
  return {view:{aspect:true, labels:true, cusps:true, orb:6, dial:drawOptions.dial}, layers:layerKeys.filter(k=>!["hideHouses","hideAxes"].includes(k))};
}
function serializeChartProfile(view,layers) { return JSON.stringify({view,layers}); }
function parseChartProfile(raw, orb) {
  const saved=JSON.parse(raw || "null");
  if (!saved || !saved.view || !Array.isArray(saved.layers)) return null;
  return {view:{...saved.view,orb},layers:saved.layers.filter(k=>typeof k === "string")};
}

function toggleKey(keys, v, on) {
  if (on !== v.invert) keys.add(v.key);
  else keys.delete(v.key);
}

// The short-arc midpoint is not unique at exact opposition. Dial axes are separate.
function shortArcMidpoint(a,b){
 if(!Number.isFinite(a)||!Number.isFinite(b))return null;
 const d=diff(b,a);
 return Math.abs(Math.abs(d)-180)<=1e-10?null:mod2(a+d/2);
}
function createIndicatorCatalog(context) {
  const { A2,J,lotNames,X,names,glyph,range,checkedEphemeris,E2,siderealFlags,timeStatus,sw,p,houses,star,royal,behen,tlProfections,transitDate,lotDisplayIndices,builtNames,userBodies,minorIds,uranianMinorStyle,minorInfo,skyPoint,prenatalLunarPhase,long,starNames }=context;
  const groups = [], defs = /* @__PURE__ */ new Map();
  function category(title, color, items) {
    const entries = items.map(([key2, name, tag, calc2, invert = false]) => {
      if (!defs.has(key2)) defs.set(key2, { key: key2, name, tag, calc: calc2, invert, color, title });
      return defs.get(key2);
    });
    groups.push({ title, entries });
  }
  const swiss = (id) => {
    try {
      return checkedEphemeris(J,id,E2,siderealFlags)[0];
    } catch {
      return null;
    }
  };
  const axis = (i2) => {
    if(timeStatus==="Bilinmiyor")return null;
    try {
      return sw.swe_houses_ex(J, siderealFlags, +p.lat, +p.lon, "PKEWRC"[houses.indexOf(p.h)]).ascmc[i2];
    } catch {
      return null;
    }
  };
  const stars = (arr) => arr.map((n2) => ["star:" + n2, n2, "✦" + n2.slice(0, 3), () => star(n2)]);
  category("Gezegenler ve harita çizgileri", "#234876", [
    ...range(11).map((i2) => ["hide" + i2, names[i2], glyph[i2], null, true]),
    ["hideHouses", "Ev çizgileri ve numaralar", "Ⅰ", null, true],
    ["hideAxes", "AC · MC · DC · IC", "＋", null, true]
  ]);
  category("Deklinasyon ve açılar", "#51499a", [
    ["oob", "Deklinasyon sınırı dışı · K / G", "↕", null],
    ["parallels", "Paralel çizgileri", "∥", null],
    ["contra", "Kontra paralel çizgileri", "∦", null],
    ["minorLines", "Minör açılar · 30°, 45°, 72°, 135°, 144°, 150°", "∠", null]
  ]);
  category("Profeksiyon · tam burç evleri","#b06b0b",[
    ["profYear","Yıllık profeksiyon evi · altın","Y",()=>tlProfections(J,transitDate,p.date,A2[29])?.i*30],
    ["profMonth","Aylık profeksiyon evi · turkuaz","A",()=>{const q=tlProfections(J,transitDate,p.date,A2[29]);return q?q.months[q.active].i*30:null;}]
  ]);
  category("Kraliyet yıldızları", "#946016", stars(royal));
  category("Behennyan yıldızları", "#85531e", stars(behen));
  category("Eksenler ve hassas noktalar", "#155a73", [
    ["south", "Güney Düğümü", "☋", () => A2[10] == null ? null : mod2(A2[10] + 180)],
    ["vertex", "Vertex", "Vx", () => axis(3)],
    ["antiV", "Anti-Vertex", "AV", () => {
      let x = axis(3);
      return x == null ? null : mod2(x + 180);
    }],
    ["east", "Doğu noktası · ekvatoral ASC", "EP", () => axis(4)],
    ["mean", "Ortalama Ay düğümü", "☊m", () => swiss(10)],
    ["true", "Gerçek Ay düğümü", "☊t", () => swiss(11)],
    ["apogee", "Kara Ay Lilith · ortalama", "⚸m", () => swiss(12)],
    ["osc", "Kara Ay Lilith · oskülatör", "⚸t", () => swiss(13)],
    ["aries", "Koç noktası", "♈", () => 0],
    ...[29, 30].flatMap((i2, k) => [["ax" + i2, names[i2], names[i2], () => A2[i2]], ["opp" + i2, k ? "IC" : "DSC", k ? "IC" : "DC", () => A2[i2] == null ? null : mod2(A2[i2] + 180)]])
  ]);
  const lotLayer=i=>["lot:"+i+":"+lotNames[31+i],lotNames[31+i],["⊗","⊙","Er","","Ce","Za","Ne","Zo"][i]||"F"+(i-7),()=>X[31+i]];
  category("Arap noktaları · Paulus","#0c725d",lotDisplayIndices(lotNames.length-31).map(lotLayer));
  if(lotDisplayIndices(lotNames.length-31,"personal").length)category("Kişisel formüller","#0c725d",lotDisplayIndices(lotNames.length-31,"personal").map(lotLayer));
  category("Asteroitler ve küçük cisimler", "#72419c", names.slice(11, 17).concat(builtNames, userBodies.map((o2) => o2.n)).map((n2, i2) => ["minor:" + n2, n2 + (i2 >= 6 && i2 < 88 ? " · " + minorIds[i2 - 6] : ""), uranianMinorStyle(minorInfo(i2)?.id).sym, () => skyPoint(J, i2 + 11)?.[0]]));
  category("Uranyen varsayımsal noktalar", "#6e3aa5", ["Cupido", "Hades", "Zeus", "Kronos", "Apollon", "Admetos", "Vulkanus", "Poseidon"].map((n2, i2) => ["hyp" + i2, n2, ["Cu", "Ha", "Ze", "Kr", "Ap", "Ad", "Vu", "Po"][i2], () => swiss(40 + i2)]));
  category("Ev başlangıçları", "#435876", range(12).map((i2) => ["cusp" + i2, names[17 + i2], "E" + (i2 + 1), () => A2[17 + i2]]));
  for (const f2 of [0, 1]) category(f2 ? "Kontra antisya" : "Antisya", f2 ? "#a4425c" : "#3757a7", range(11).map((i2) => ["mirror" + f2 + "-" + i2, names[i2] + " · " + (f2 ? "Kontra antisya" : "Antisya"), (f2 ? "K" : "A") + glyph[i2], () => A2[i2] == null ? null : mod2((f2 ? 0 : 180) - A2[i2])]));
  const pairs = [];
  for (const i2 of range(11)) for (const j of [...range(11), 29, 30]) if (j > i2)
    pairs.push(["mid" + i2 + "-" + j, names[i2] + " / " + names[j], (glyph[i2] || names[i2]) + "/" + (glyph[j] || names[j]), () => shortArcMidpoint(A2[i2],A2[j])]);
  pairs.push(["midACMC", "ASC / MC", "AC/MC", () => shortArcMidpoint(A2[29],A2[30])]);
  const phaseCache=new Map();
  const phaseEvent=targets=>{
    const key=targets.join(",");
    if(!phaseCache.has(key))phaseCache.set(key,timeStatus==="Bilinmiyor"?null:prenatalLunarPhase(J,targets,long));
    return phaseCache.get(key);
  };
  category("Doğum öncesi fazlar ve tutulmalar", "#9a4e23", [
    ["preSyzygy","Son syzygy · Yeniay/Dolunay","SZ",()=>phaseEvent([0,180])?.moon??null],
    ...[0,90,180,270].map((v,i2)=>["pre"+i2,["Son yeniay","Son ilk dördün","Son dolunay","Önceki son dördün"][i2],["YA","İD","DA","SD"][i2],()=>phaseEvent([v])?.moon??null]),
    ...[0, 1].map((k) => ["eclipse" + k, "Son " + names[k] + " tutulması", k ? "☽T" : "☉T", () => {
      const j = (k ? sw.swe_lun_eclipse_when(J, E2 ? 4 : 2, 0, true) : sw.swe_sol_eclipse_when_glob(J, E2 ? 4 : 2, 0, true))[0];
      return j < J && J - j < 400 ? long(j, k) : null;
    }])
  ]);
  category("Orta noktalar · kısa yay", "#7c396f", pairs);
  category("Sabit yıldız kataloğu", "#865620", stars(starNames));
  return { groups, defs, phaseEvent };
}


function uranianPersonalPoints(natal, transit, ariesNatal=0, ariesTransit=0) {
  const valid = x => Number.isFinite(x) && x >= 0 && x < 360 ? x : null;
  return [["MC",30],["Koç noktası",-1],["Güneş",0],["ASC",29],["Ay",1],["Kuzey Düğümü",10]].map(([name,i])=>({name,natal:i===-1?valid(ariesNatal):valid(natal?.[i]),transit:i===-1?valid(ariesTransit):valid(transit?.[i])}));
}
function uranianIndicatorProviders(service,settings,engine,minorIds=[],custom=[]){
  const minorId=i=>[1,2,3,4,2060,5145][i]??minorIds[i-6]??custom[i-6-minorIds.length]?.id;
  return {aries:j=>service.aries(j,engine,settings),hypothetical:(j,i)=>service.hypotheticalLongitude(j,i,engine,settings),minorId,minorPoint:(j,i)=>i<17?service.point(j,i,engine,settings):service.minor(j,minorId(i-11),settings)};
}
function uranianIndicatorData({natal:A2,transit:B, natalDay:J,transitDay:T,lotNames:N,lotValues:X,minorNames,minorVals,settings:cfg,names,glyph,colors}, {aries,hypothetical,minorId,minorPoint}) {
  let pts = [], add = (n2, x, sym, col, y, minor) => pts.push({ n: n2, x, sym, col, y, minor }), hyp = [
    "Cupido",
    "Hades",
    "Zeus",
    "Kronos",
    "Apollon",
    "Admetos",
    "Vulkanus",
    "Poseidon"
  ];
  for (let i2 of [...Array.from({length:11},(_,i)=>i), 29, 30])
    add(names[i2], A2[i2], glyph[i2] || names[i2], colors[i2] || "#213d69", B[i2]);
  add("Koç noktası", aries(J), "♈", "#b54839", aries(T));
  if (cfg.uh !== false)
    hyp.forEach(
      (n2, i2) => add(
        n2,
        hypothetical(J, i2),
        ["Cu", "Ha", "Ze", "Kr", "Ap", "Ad", "Vu", "Po"][i2],
        "#76469e",
        hypothetical(T, i2)
      )
    );
  if (cfg.ul)
    for (const [n,idx] of lotDisplayIndices(X.length-31).entries()){const i=idx+31;add(N[i],X[i],"L"+(n+1),"#a85921");}
  if(cfg.uCustomLots)for(const [n,idx] of lotDisplayIndices(X.length-31,"personal").slice(0,8).entries()){const i=31+idx;add(N[i],X[i],"F"+(n+1),"#0c725d");}
  let ast = names.slice(11, 17).concat(minorNames), av = A2.slice(11, 17).concat(minorVals);
  for (let i2 of uranianAsteroidSelection(cfg,ast.length))
      add(ast[i2] + (i2 === 6 ? " (433)" : ""), av[i2], uranianMinorStyle(minorId(i2)).sym, uranianMinorStyle(minorId(i2)).col, minorPoint(T, i2 + 11)?.[0], i2);
  return pts;
}
// Angular contract: zodiac positions in [0,360), selected dial period D.
// Midpoint equations solve 2M = A+B (mod 360); the two roots are 180° apart.
function uNorm(x,m=360){const r=x%m;return r<0?(r+m)%m:r===0?0:r;}
function uValid(x){return Number.isFinite(x)&&x>=0&&x<360;}
function uDial(d){return [360,90,45,22.5].includes(d);}
function uGap(a,b,d=360){const r=(a-b)%d;return r>=d/2?r-d:r< -d/2?r+d:r===0?0:r;}
function uMidpointGeometry(a,b,d){
  if(!uValid(a)||!uValid(b)||!uDial(d))return null;
  const delta=uGap(b,a),equal=Math.abs(Math.abs(delta)-180)<=1e-10;
  const base=equal?uNorm(a+90,180):uNorm(a+delta/2);
  const axes=d===360?[base,uNorm(base+180)]:[base];
  return {base,equal,axes};
}
function uAxisKind(x,geometry,d){
  if(geometry.equal)return 'Eşit eksen';
  // The 360° wheel represents both antipodal roots separately; classify
  // by physical orientation to the primary root, not to the displayed root.
  const period=d===360?180:d;
  const residual=uGap(x,geometry.base,period);
  if(Math.abs(Math.abs(residual)-period/2)<=1e-10)return 'Belirsiz sınır';
  const a=uNorm(x-geometry.base-residual),offset=Math.min(a,360-a);
  return offset<1e-8?'Doğrudan':Math.abs(offset-180)<1e-8?'Karşı eksen':'Dolaylı '+offset.toFixed(1)+'°';
}
function uAxisTargets(mid,d){
  if(!uValid(mid)||!uDial(d))return [];
  return Array.from({length:360/d},(_,k)=>uNorm(mid+k*d));
}
function uranianMidpointData(list,trans,z,d,orb){
  if(!uDial(d)||!uValid(z)||!Number.isFinite(orb)||orb<0)return [];
  const rows=[],validNatal=list.filter(o=>uValid(o.x)),validTransit=trans.filter(o=>uValid(o.y));
  for(let i=0;i<validNatal.length;i++)for(let j=i+1;j<validNatal.length;j++){
    const a=validNatal[i],b=validNatal[j],g=uMidpointGeometry(a.x,b.x,d);
    for(const [branch,m] of g.axes.entries()){
      const label=d===360?(g.equal?'Eşit eksen '+(branch+1):branch?'Karşı eksen':'Doğrudan'):(g.equal?'Eşit eksen (katlı)':'Ortak katlı eksen');
      const natal=validNatal.filter(o=>o!==a&&o!==b&&Math.abs(uGap(o.x,m,d))<=orb+1e-10);
      const active=validTransit.filter(o=>Math.abs(uGap(o.y,m,d))<=orb+1e-10);
      const describe=(o,x)=>{const gap=uGap(x,m,d);return {name:o.n,kind:uAxisKind(x,g,d),gap};};
      rows.push({focusKind:uAxisKind(z,g,d),components:[a.n,b.n],n:a.n+' / '+b.n+' · '+label,mid:m,base:g.base,branch,equal:g.equal,gap:uGap(m,z,d),natal:natal.map(o=>o.n),status:natal.length?'Natal temas':active.length?'Örtük · transit teması':'Örtük',touch:active.map(o=>o.n),natalDetail:natal.map(o=>describe(o,o.x)),transitDetail:active.map(o=>describe(o,o.y))});
    }
  }
  return rows.sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}

function uranianNatalTargets(pts,focus,d,orb){
  const list=pts.filter(o=>uValid(o.x)),q=list.find(o=>o.n===focus)||list[0];
  const trans=pts.filter(o=>uValid(o.y)&&o.n!=="Koç noktası");
  return {list,q,trans,z:q?.x,rows:q?uranianMidpointData(list,trans,q.x,d,orb):[]};
}
function uranianSafeTargets(pts,q,hits,{nodeBlocked,uncertainBirth,labels}){
  const unsafeNames=new Set(nodeBlocked?[labels[10]]:[]);
  if(uncertainBirth){unsafeNames.add(labels[29]);unsafeNames.add(labels[30]);}
  if(unsafeNames.size)for(const o of pts)if(String(o.sym).match(/^L\d+$|^F\d+$/))unsafeNames.add(o.n);
  return {unsafeNames,exactHits:unsafeNames.has(q.n)?[]:hits.filter(r=>!r.components?.some(n=>unsafeNames.has(n)))};
}

function uranianTimedLayers(natal, progressed, labels, extraNatal=[], extraProgressed=[]) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=x=>uNorm(x,360);
  const arc=solarArcSigned(natal?.[0],progressed?.[0]);
  const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30];
  return {arc,progressed:ids.filter(i=>valid(progressed?.[i])).map(i=>({n:labels[i],y:progressed[i]})).concat(extraProgressed.filter(o=>valid(o?.x)).map(o=>({n:o.n,y:o.x}))),directed:ids.filter(i=>arc!==null&&valid(natal?.[i])).map(i=>({n:labels[i],y:norm(natal[i]+arc)})).concat(arc===null?[]:extraNatal.filter(o=>valid(o?.x)).map(o=>({n:o.n,y:norm(o.x+arc)})))};
}

// The two sum conventions are deliberately separate:
// 4: sum congruence modulo min(360,2D), same family as midpoint axis.
// 5: sum congruence modulo D, an explicitly different D/2 family (R24 mode).
function uranianPictureRows(list,q,trans,d,orb,kind,filter,x=q.x){
  if(!uDial(d)||!uValid(x)||!Number.isFinite(orb)||orb<0||![0,1,2,3,4,5].includes(kind)||![0,1,2].includes(filter))return {rows:[],count:0};
  const pool=list.filter(o=>o.n!==q.n&&uValid(o.x)),movers=trans.filter(o=>o.n!==q.n&&uValid(o.y));
  const sum=kind===4||kind===5,period=kind===4?Math.min(360,2*d):d,limit=filter===1?50:200,heap=[];
  let count=0,seq=0;
  function enrich(r){
    const axisPeriod=kind===2&&d===360?180:d;
    const hits=movers.filter(o=>Math.abs(sum?uGap(2*o.y,r.a,period)/2:uGap(o.y,r.a,axisPeriod))<=orb+1e-10);
    const substitutions=kind===2?movers.filter(o=>o.n!==r.partnerName&&uMidpointGeometry(o.y,r.partner,d).axes.some(m=>Math.abs(uGap(m,r.a,axisPeriod))<=orb+1e-10)):[];
    return {...r,hits,substitutions};
  }
  const worse=(a,b)=>Math.abs(a.delta)>Math.abs(b.delta)||Math.abs(a.delta)===Math.abs(b.delta)&&a.seq>b.seq;
  function keep(r){
    if(heap.length<limit){let i=heap.push(r)-1;while(i>0){const p=(i-1)>>1;if(!worse(heap[i],heap[p]))break;[heap[i],heap[p]]=[heap[p],heap[i]];i=p;}return;}
    if(!worse(heap[0],r))return;heap[0]=r;let i=0;while(true){let j=i*2+1;if(j>=heap.length)return;if(j+1<heap.length&&worse(heap[j+1],heap[j]))j++;if(!worse(heap[j],heap[i]))return;[heap[i],heap[j]]=[heap[j],heap[i]];i=j;}
  }
  function add(n,a,b,partner,partnerName,axis){
    const residual=uGap(a,b,sum?period:d),delta=sum?residual/2:residual;
    if(filter!==1&&Math.abs(delta)>orb+1e-10)return;
    let r={n,a,b,delta,residual,partner,partnerName,axis,seq:seq++};
    if(filter===2){r=enrich(r);if(!r.hits.length&&!r.substitutions.length)return;}
    count++;keep(r);
  }
  const geometryCache=new Map();
  for(const c of pool)geometryCache.set(c,uMidpointGeometry(x,c.x,d));
  for(let i=0;i<pool.length;i++){
    const a=pool[i];
    for(let j=kind===1?0:i+1;j<pool.length;j++){
      if(i===j)continue;
      const b=pool[j],n=a.n+' / '+b.n;
      if(kind===1){add('2 × '+a.n+' − '+b.n,uNorm(2*a.x-b.x),x);continue;}
      const g=uMidpointGeometry(a.x,b.x,d);
      if(kind===3){
        for(const [branch,m] of g.axes.entries())add(n,m,x,undefined,undefined,uAxisKind(x,g,d)+(d===360?' · '+(branch?'Eksen 2':'Eksen 1'):''));
        continue;
      }
      if(sum){add(a.n+' + '+b.n+' = 2 × '+q.n,uNorm(a.x+b.x),uNorm(2*x));continue;}
      for(const c of pool){
        if(c===a||c===b)continue;
        if(kind===0){add(a.n+' + '+b.n+' − '+c.n,uNorm(a.x+b.x-c.x),x);continue;}
        // A/B = X/C is one equation modulo 180: translating both axes
        // by 180 creates the same four-component equation, not a second hit.
        const right=geometryCache.get(c),u=g.base;
        const w=right.axes.reduce((best,m)=>Math.abs(uGap(u,m,d))<Math.abs(uGap(u,best,d))?m:best);
        add(n+' = '+q.n+' / '+c.n,u,w,c.x,c.n,uAxisKind(u,right,d));
      }
    }
  }
  return {count,rows:heap.sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta)||a.seq-b.seq).map(r=>filter===2?r:enrich(r))};
}
function uranianPictureData(list,q,trans,d,orb,kind,filter,transitFocus=false){
  const x=transitFocus?trans.find(v=>v.n===q.n)?.y:q.x;
  return {x,valid:uValid(x),...uranianPictureRows(list,q,trans,d,orb,kind,filter,x===undefined?NaN:x)};
}

// Generated from web calc/chart canonical sources. Do not edit.

function uranianDialLabelMetrics(sym, caption, showSym) {
  const length=Array.from(String(sym)).length;
  return {glyphSize:caption?18:27, glyphOffset:caption?-6:0,
    textSize:Math.min(caption?15:25,30/Math.max(1,length)*1.5),
    captionSize:Math.min(9,30/Math.max(1,caption.length)*1.6),
    captionOffset:showSym?12:3};
}
function uranianDialXY(x,r,d,clockwise=false){return [320+(clockwise?1:-1)*r*Math.sin(2*Math.PI*x/d),320-r*Math.cos(2*Math.PI*x/d)];}
function uranianDialLayout(list, focus, d, clockwise=false) {
  const placed=[], omitted=[], dense=list.length>56, radius=dense?14:19;
  const ordered=[focus,...list.filter(o=>o!==focus)];
  const rings=dense?[235,200,165,130]:[235,190,145];
  const slots=rings.flatMap(r=>{
    const count=Math.floor(Math.PI/Math.asin((2*radius+3)/(2*r)));
    return Array.from({length:count},(_,i)=>{
      const a=focus.x+i*d/count,t=2*Math.PI*a/d;
      const [x,y]=uranianDialXY(a,r,d,clockwise); return {a,r,x,y};
    });
  });
  for(const o of ordered){
    let best=-1,cost=Infinity;
    for(let i=0;i<slots.length;i++){
      const v=slots[i],gap=Math.abs(uGap(v.a,o.x,d));
      const c=gap/d+(235-v.r)/10000;
      if(c<cost){cost=c;best=i;}
    }
    if(best>=0)placed.push({o,...slots.splice(best,1)[0]});else omitted.push(o);
  }
  return {placed,omitted,radius};
}
function uranianAsteroidSelection(cfg, count, mode) {
  if (mode === 'default' || mode === 'all' || mode === 'none') {
    cfg.ua = mode === 'default';
    for (let i=0;i<count;i++) {
      if (mode === 'default') delete cfg['ua'+i];
      else cfg['ua'+i] = mode === 'all';
    }
  }
  return Array.from({length:count},(_,i)=>i).filter(i=>cfg['ua'+i] ?? (cfg.ua && i<8));
}
function uranianMinorStyle(id){
  const known={1:"⚳",2:"⚴",3:"⚵",4:"⚶",2060:"⚷"};
  const palette=["#00856b","#76509b","#a05226","#235b91","#9b4165","#596b24"];
  return {sym:known[id]||(Number.isInteger(id)&&id>0?String(id):"?"),col:palette[Number.isInteger(id)&&id>0?id%palette.length:0]};
}



function uranianSourceGlyph(id,x,y,size,col,key){
 const data={"1":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAhCAYAAADDAmudAAACIklEQVR42rWXv2tUQRSFv9Vg/IVxicRig4qNiKCIgiRFyhQWCWliY+F2BvQPEFLZWVgo2ItIbISFFRFE0WIVSamF2phOl0RIiEqCGj6beTA83tt9u75cOMyyzJwzc++dufdVVLpYHRgD2sASMAwcAd4BC90Wo+ZhXH1hZ3ukTnbgyBQ4rN5LEW2pS2pb/RGNqpvqvHqqiMC0upIib6kVdTDMOaouZpympZ7rJDAedprYN3W2w/Gr4aR/ojV31AtZAmMZvqUgpqN1H9VmWmBEfRZNmuuBPMHd1AbPxgLn1XV1Wb3cBznqgNoI5G31eRKzZEJdnQnBpE9cUn8FkQ11Ki9N/wc3IzfdVgd2UK41ot8Hgb1lC7TDuAkMApQtkNhOoAZUyxaohbEC7NkOF52OXLQOrJWZQUPRG7WRXLayyPepT6MUbai71NKCXAcuRpnUBH53KzhFMaV+Su2+2qngFMWs+iA86zH5RLeKloUT4Z3aHx62WxkF56V6pkjJzMKrUIzeq29SxB/Uh0VLZh7y7LE62mvRz8KNiHRerYXmoOvaogLDgXwx1O7CyVD0HoyE8SSw1csFGcj5fwi4AhwARoEJ4DtwCLgKHAMmg9h94G2vnd1cRkCXUy1K3ElU81yUd4LXwJOw0xXgOFANJ/4aetSfwG6gBaz205vGuKauhh1f344gfwk1FuBvGUFOWwtYC+763ItApcD3QWIzIWuavQj8A3osPdRBOZfcAAAAAElFTkSuQmCC","aspect":0.7272727272727273},"2":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABIAAAAZCAYAAAA8CX6UAAABVElEQVR42p2UO0tDQRCFT1SMlSCxF0EERbCzEBt7a23yH2z8AynT2liJlQjBQmwCQfBRSSoxYC2KGARJUFRi89nMlXW92b33DiwDZ84edl4rQJGzCfRivJjIBn9trIjQEtA1gSvzb8B8HqEt5xVdw1zLJLTtXLgFyobPAO9ObDYkVHWIPWDUi695L1tJE1oF+kZoRZrwarwHYN0V2onVwDtljz8nyzWxkwwi7kky+EqACwNecgr9PsAFzw28ySAw7nSwlda1pgXPAiIVKzLAbmiODox0nRKbctI5zjLZR0Y+9fDHIXhw15L9OgSWnYY0imx/x5uXetFvRDYS0WkvAYrYgqQ7SROSBsNII4rbp/lBiJQm1JDUkfQkqSbp3vC+pKaktqT9f7e8XCdtwpPt/jD/7RW9XaTYNbtcDfGy1OjSfCVvjXxbNP8cZGVIbRrYA0oh3g8/86RmR02i9AAAAABJRU5ErkJggg==","aspect":0.72},"3":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAADwAAAAzCAYAAADLqmunAAACbElEQVR42u2Zz4uNURjHP5e3hGkyfs0UIyaJUqTJwh9gIqmxIXbSSI2spmxsaNLMQllYKHenWLAiokhYDPmR7tWlaGaaRGiYS5MG87Xw3HG83tG1c857njqdc57znFuf+5z7nPM8tyCpAIicyIw8wdaAicAROAJH4AgcgSNwBI7AETgCR+AIHIEjcASOwP+hbAU66zEsSEGUtK4D84CNoXl4FXAa2JvSzwcWh3ik9wNdQBFodvRfgYmUbQ9QAY76DHwCOGXjm0CjjUeAuY5dO3AYWA20/fYJknxsJ/VTHki6pV+yTVKnMy9KanT3+hy0KubBmrfL5tlNpisC+/7Y5amHa60nNW+S9EzS2en2+OThBcBnG88Cqs7aDQtau4AxoAO4DSyy6L0MeAgM++LJ88qWRFK3Mz9n9m8ybO9KKiSeePcYcA1YDrQAJYvM34D7jt1b63cCG4AEaLBr6xIg319aC4H3dj21W/A6aMf5SeYOjwPWWkklSUckrTRdhx3fT5I2Z+3zFXZFxm/0naQuSWdsXpK0JQTg7Q7kIUm7JU0YcM2mYuvVNLRvsO4r6oKjH5Q0krL9YHZXXX3iWZC6YglEE9Dn6FuAFynb9UAv8Dy0fHgm8Ni+hNY8VDxmW/K/FFiXB+Bm8+ww8DovJZ6XwHeriPxVEsKQV8BkPYahALfmDXjUEoTggBuAPRacxizfXWOZ0RfgADAEjJvXx6fyYE+Th+P6NxmUtMPnl9YAcMceGk+BJUC31aVHbf0iMMeqHAPA5ZBqWkjqN29+nC4ldFsID4+y9VXgXh5eWo+sn7RAFvy1VLa/VYbqMf4Bagv0tNvpOwIAAAAASUVORK5CYII=","aspect":1.1764705882352942},"4":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABoAAAAYCAYAAADkgu3FAAABm0lEQVR42rWVsUtbURTGf5GUglCl1kkHic3URUQQXOog6OjiIrR/gELXTp06SjvY2QiCgwj9DxrIoCASJA4iGFqtEh06JEWhpZZ+HfoFHi9p8p6+d+Bw3ne453z3fvfde5FETC9I2pU0FqcuS3x7DuSBgThFPXcgak7uT9pER443aRN9cfyeNlEfcAv0pk30FXhgT5Xom+NgnKKMpG5jloGXwAFQBtaBCyADHAIVYAaY6tgl4oF7r392Laku6aekmqSG82vdeiDpXK1WdZwLDN507krSD0nHxnuBMR8kldv0q2QkLQJPLccz4DPQ7z14DXwEFixAEZgEGh7zyBIClIBpYAM4cc/fPgalbpK98oxGjJ8Y1x3fOr9i/KKTdN1ckrYDuBaQpJn7Zcm4D9Gam44bbxm/M35j/Pi+REjal3Tr73lJZ6EV70T566L4hBvmQ/mHzmeTImrO/FMotxTaq0SIZt102DhnvJI0EZKKgRWs/kfORIhyoRNfiFob5VJtuR6BS2AIGAVOk7q9w5YHqs36JJ+JdtYf9yn/C7KGFd2hg5ZSAAAAAElFTkSuQmCC","aspect":1.0833333333333333},"2060":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAADwAAAAdCAYAAAD2DA/hAAACAUlEQVR42uXZz4uOURQH8M/7vlMsWKnxu1lMTU3JgoWyIJqQhRrJLGhkRVj5tRF/wWTyIytZKRbCBguKZulHYmVnQhglhckor2Mx962nt/d9sLzPnLqd595zzlPf7j3fe+69tYiQsWzBIK5j6l8CeuQtN7AQDZztYF+Bg5jEZahnDrhRYhvBE5zCXtSqMMOvsAbfC2OL8BLLUv8b7iCqALgla9GHndiVwM7gMO7hQ1VyeDrpIazHqtQ/hlt4XTXSauVwLxbgPbbjRbeAeiuZKzLTdbwpc6xnztTNpBcnvQQPsL8McBXkdgK7LrH2lURUw50A/65ADj9LldbjBPxE0jcTSw8VAUcFZniy8D2FMRxN/W24j31VWNKtHB7sYBvHZjxK/TNo9KRl0cycnd91sT9MgI/gK5q578NLk/5Z4hO4UBWWXvm/AbkDbi3pX3MF8KfCiWhOAF7elsuVvfEYRn8qLmA0nYOfpkKjhMIiGhEho3YxyuV0WbzMwF5NoCbaxgci4lwB9GgVAG9MYJ6X+BxKPs2I6O/kkxNp7U76bonPpVR11dOlQNYs3dpzd2BDF58Rs1ez8LEbaeXSNhVy9HNEbI2IvojoTcv3eMF+viqkda2Nkacj4kdEzBTGxsr+UcvwqWU1TmIP3pq9m56PAUzgAL50C65l/rZUlHl/OTWBP7aD82mX9wz4AAAAAElFTkSuQmCC","aspect":2.0689655172413794},"433":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACYAAAA4CAYAAACR4YpFAAADNklEQVR42u2ab2RVcRjHv7Xpj82Y0pIo+kN/J81eTJpSRnqzWUv1qqQXWaZpIr1pb1JKoomJkhIlJUtTG1mtetHIiPRHE1kqmqY/Ip/ePJfH6d5zzzn3Tr04D8e59/d8n+d+zrm/8/yec+4VoJhbJzAC7EsQG3mbBCiBzZT0WRNoScEm3CbrP7UULAVLwVKwFCwFS8FSsBQsBUvBUrAUzFvpf8YzQ9IuSUNJwFZLqpU0W1KlpApJVyS9lPQ2oG2W1CLpo6QlkkYlHZc0nCXvHkkHJC2S9CDuM4Vt5LaHwBqnfRiifQmUOe0J53sFbI8DddMF73Hjh9z4INAGPLP3z4EGp60H3pjvAnDQNBlry2ijQl13wQ1Z/HXA78BZ6QVKcuQbcLrfwBCw3muiQJW6JPtDdCXAZdOdB6aGaPtdzsfA3KAmCthVS3A64tldnMd/McvcVFywGgv+EuEDo2wXLN8H4JI9ACRb7nyJjljg5SJAnbJcL4AKG2u1sY6gPl8dq7T9QAFFs0zSDUkbJX2XtFnSV/N9s/2KuEtSJvB2AWDtBnVSUrmk1843Imlc0tK4YGO2/1TgejxoVT34XHVI0iNJVXHBMkvMlgLAzkpqyuGrkDRfUt9fnjwTttrVmol4bN5l+VclqWODFlxbZKiVwHtbopQErNrVsmLBLbCl6Feu1SQ4sBW4BcwKjC80uCdFArtj+Q7k0gQHvljA2izi2+bbWSDUbsvTH6YLDgD05RBPAp7avKhOCFUK/LDP2Rym9eUiU0uuZbmsyyXtsO51jnWlSeyepGmSuiT1hCodZZMdSX3gLO3P0a3WuzUvytZisaPAjHz6bGUh834ZcNfB3LHxc25sKCKUb507osRkXsxzgTVAs2uBbwa7S2Ad8DMiXI/p7lsbrjhgxxzYsHu9NyR4tWuRT9nXHtQcNf9A3H5OdmfzLjCHuq125UuwwcVUZ7mKM9YU9wr2R4VV4jGgMUaSVteVLgemW2UfdgdZkgRsU457v2Gba1ESnbGYceCw3RsC3IhyBea7KqfYD/HddvTEvAnpDBzYLaAy6QoR5mwE2oGqGAl73Zpawj/4F0GY1VlXWpD9AYhXJIrbp7XLAAAAAElFTkSuQmCC","aspect":0.6785714285714286},"16":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAABmklEQVR42r2WMUhDMRCGr6Wri4OOborg4uhaRCkIXQqCqyDooAhKURAc6iiOLnarmw4O4qYggouKmyBCRSkFoSiKIIp8Ln/xUfL6Xlpr4Ljk/kv+JNxdkgA2zezUzA6sgy0B1Mys28wGzOy2U0RJMztU/8LMBv+DqEtXmO0IE9AHnANlflsesL+U4KDevqWfgVwniEwnA6gEiI+AsRiLvQHFuEQGVEXwqsmfGu9GEOFLZEAhcKIy8KH+ZIj/svARXyIDFoGaFqhFnOpeG7JWiBqDBODagaeEPTRbJxkjA8YD/TsHvu7wc+ZRlJxpx1UHlhU202R+EXjyubqMA3sRFjZ3R/hQFElajjch+LvC34X1aO5WnGAoNSlJE8LSETcRKxhS0icObFr62IHV/efjBsOldtUTsmNXSI8KK/jkUT2qFkKIKg22jOxL7STsRsC2ItuqxlMBv1KrlcGAYYXyI7CnggvwpedkH+jV22btENVlraEklYH+Vt4jn6vMt/PwRclsY37ElaTnFyMnfeX7N0l5+m/rDzjnS/QDXlnyRz/BFK0AAAAASUVORK5CYII=","aspect":1.0},"5":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACYAAAAcCAYAAAAN3M1lAAACkElEQVR42sWYT0hVQRTGf8+ECEuiwBdliRAGFbkoDN1E5saI3BlGqzZRUIIQQQVtahERpIvaJEG0LHKRRFDUoggioUX0hzAsqcRFVhI9cvG1+R4ML+99vjdPPXC5M3O/c+a7M+eec+ZmJFEB6QS6gZXAV+Au8DDKoqTY66j+l7+SBoroVfte63aDpL2S6iRFE/sckLkvabuki8HYlKSOWfT2K1nuScpURyz2TWA9MAz0AqMeHwGuAk+BeqB1lm3dGbSvAI+BZiALDAFlr1SDpJzf8FgCpsnPJwrGB4LVqUuao1xifYHx1hTcKWPOun/B/bGELY4itkzSI09wrQi2TtK0sed9/+0VT52nqgzf+gNMuP29CHYJ8M3tM8AHoB34NF/hYlewlVtScOcC3JCk+rnOERMqxjzhwBzi22Sp9mOInQ5iVV/Bs46A1IikpaXaz0SmpH7ghNtDwBtgCrjksY+OY5OLkZIuBzEtlGeSDpRrtxLEkNRsMjn7U7ekbIzNaioja32v8nY+AH4uZnWx1c5dKCdjdyFGuU3SOxMZdv+4Sx658ti90MTaJY2awIuCwNnlsfwHsHqhiLV4wnzlUJOAGzfm4EIQyzi1SNIPSb0p2E3GTUvaViqxUpJ4LfAa6HJdvwJYlYJ/DwwCy4FDpX6UcyXW6Mp0s/trrDteRC9fRaybj3DRIumlt+W2nfuLpF/2tQ0Jelnn0RnX+BX1sX2S7gSHhPx4TxCzOhN0+/18MMb5N/qE02hHbXIMmrDxV3b8UDk8HRVWpEeCWLajXGI1kt6mHKdywRkwvA4HmOeu/Vsk3fAXO1MuqXDFngS105gTcc5RvC3FQE/Cy1yPTUmZCv0i6AD2OIzcck0WJf8ANuWjmPdGjV8AAAAASUVORK5CYII=","aspect":1.3571428571428572},"10":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABIAAAAgCAYAAAAffCjxAAACcElEQVR42pWWX2jOURjHv3s3ZsaYjQkp0lxQUkotKZFliQs3ynLhghuXLiRuuFpR5oLsSkpuaCVKohY3LqY0KW0ts9FWlNfmtTdaHzffl8e78/5x6vSc53ue5/s7z3Oec86vBtB/tgZJjZK+RDATxrWSbkgalLShDNF1SZ8lDUhq+4MCa4G7QI6/rRtQid4T7PLAaUAC7oWJd0AnUFuGSMAu4HHwO6ignAeaE07dQFcCXwJctu94gegn0JQw3u/5SaC1xOryABlJE5IWSLqUSOwPSd89XpGYvyCpXtKbAuvzkKOW8LUdwJxXFPO2B5ixT18h2YV+J+SrI+AAo0HvMjHAM6CxmKgZeGKDWedsp/UZYDOwEPhkbCDmKpW8BzYcAl4DU8A08B545bmnxX4pou3Mb/kifV6dZRI7cdQy6x2Vd6ZP0kvrF+d5FTGfCl9d5V0rHJ162xRy1FMqtBM2yAHrjG1y4qeBbaGiC+1MKrTdlmclfSwsWNIHSUsdnlygxzw+kLpG5iyHAjYjaaXHuYBPeU7liI4EbHk4GvmA7/Uqv6aS3RFibwz4uLE663VA1tjxUnXUYoOsK1nAoLF9rvZ+6zcrFeQVG/4CeoFh6yNhPAnUVCJSOHMAYyaNrauaIyLgcHDK+eKbtRxL+WRKvBRbLCckLfbF90LSVUlrJLVWOiICtnoltxzCVLjT23ylXKsmtPt2bHCfLtrqtw63vVJoqy1nJTU5LPlRlKRFqVykiM5Z3pbUKemb9fWSDknaKKlf0nClHAl4mLjcsmHcXu32lyIbAU6m7FXhae4NJI+KzuA/vaaK35plrpvRcka/AeGsKLqQ7hH8AAAAAElFTkSuQmCC","aspect":0.5625},"1181":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAB8AAAAZCAYAAADJ9/UkAAABzUlEQVR42rWWOUtEMRSFjzouIyrKDIKMopVoI3Y2YukgCNa2Fv4IwcbS2lbsbRSxFKz8CVq4IYziioXr4HYsvJHnM/fmEZgD4YZ8yTuZ5E4SkFwlOUISqVIiuUOy4GGubJDMK2yB5KwxFuCPVjxwXNiMMjgnfFLhJFmxzOvxoyH814nEdvj1IXEQutoMhpzELw+rT0VNfUr7MYBXa6D78JGH9RgTA4CSxH2F9wNoymL+5mGU2KGMfUytXlovAKpZzN897FqitnQPEjWDTylB8wYPO5d4FthzbXKdRrL+MW80+twHzN+Nb3fFLrtTS8D82WDNWcyfEK+XSPZr/hixpzDyJZ2UprmlqwC3lvY0ds+HA4dMr0QrqcpZzDs9rCKxoIw9z5CQB7H/c5eEA5GJeAXg0uBVZz5qdGoNmGg3VxFAXmG7AJrdvVslOZy4a7tILgrbUh4M88IPjft8XWmne0zcMqznAD9K1G8S9fQjZVnai84cJMskJ5RfUCTZIfVukr0kx0g2pfrVSb88ySkx2UvwzaRx0rwWpSIrBpkESU4n++RQO93JWeDeBUsAtn3PqFroOlGfA7AWc7zGyp0Pqz5jAKgjWSvzEoALq8M3Y6mYy1+itv4AAAAASUVORK5CYII=","aspect":1.24},"26":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABMAAAAaCAYAAABVX2cEAAABjklEQVR42q2VzytEURTHv4PGgkxiQTbUbGzGQik1KZYWamSBppElWSqlJEsLyR8gsqPEHyA2slJYzSwnJb8W7Ej0sTlT1/Xemxnm1Om89z3nfN+995zzbgxQhDRKmpTUIulEUj4qWECYTvBb9iLiQ8nillwE+gzbMey1WrIlS2xzsBhwZXi8GrJLS/LxMcNng/LqQo5y32yLh2fMXocVoBfoD/gSwBGQsPecYe8BsYPAgoAzCxrwAsadKh6YXQwgWjbfnYAhJ2nVC2wEPsx3HkCUdHLnSuCwA26ErHDdw3udnLRfzV3HmQdmgAzwBjxbz6WBKSeuAGTDWqPTuvze6/yXgGk48/stapxKeuyRdFU7Ab4225bPgS9g5D9krs7bCjdrQSZgywhztSBrNbLDWpDJKchKLcjWjOyp3F+jEsmafSwBfyVrktRtzzeV3AFRumFbvAVS5c5sFKivYCJ+tEZDyDbaJX1KmpZ0KikhqUPSofmKknqqueoKBMt2WE6szCUsSUlJKUkPki6iAr8B4MnhW64EmQUAAAAASUVORK5CYII=","aspect":0.7307692307692307},"30":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABcAAAAZCAYAAADaILXQAAABoklEQVR42q2VPyhFcRTHv08kURZ5vYiSLCwSpZQsBlmtxGazWPxJBgOZ9Eq9hcVikUFK2UwiFiklYZJFPYOePx+D83Ld7v3d3y2nfv3uPed7vvfcb+f8fhlAnnYqqU8prMITtyGpV9JgGnIBPuuRHzvyxAtQxlOWW0m1krKSMr6FV3pgRiW1SfpQSvPRfN72u7TkSbrlTOsVYMSeJ3w1TwIUjDBr7wB5X/IkWcYlXUp6Cvhy/yFLj1U6FfCdma85oephoMsF2DGioK/OfEOOvBbDFFyyjEm6D/leJX1JanTkddterHBoXSVpKSJ2I2nGQV6yfT/u1y6BYkxsNkKu4Loqx6OCHRZcjknOOsjnLLYeR75ggFZHdeEuEnBg/k3XED0AJwmttgs8W2es8mvbrgntB94TWk3AIfAZIN21DznH/9qS4kgbgDUjLAIXroGK0nIvNKVNwBZ/7Q0opTm4yqfeMTBpugftHBgMFdLpS54HXkKEhzbycR1z5EPeHiA8S2jD8jpNGCYFqwCYTnEBL1rOgIu82kAjaW52oN5upZo4zDdun/sOuThZDwAAAABJRU5ErkJggg==","aspect":0.92},"34":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABcAAAAfCAYAAAAMeVbNAAACfklEQVR42q2VuWtVURDGf/dlcUn0xV2E+ESNFuKGoo0ggqTSQFpFg41gwE47/wErwU60EoJaiI2FiCiIggSCooYEwQhK1BD3bM8sfjZzcDi5976nceDynfOdOd/Z5s4kksixPUA7sBJ4DjQDg8A7oBfoy5uMpPjbJum8pEeSJvTH+jTb7kg6maKBpFniZySNRQJlSSMpwpOu/VRSu9M5FYt3OudhSbcl3bITSFKP+SWSptzCwd5IOi2py/qNQfiqc3obnWaL8WcdF0Q7JTWknOqzJAp29ccM7wNro2fpNVzouElgGugGxoAEGLKxw8AygFpgs5EDQFvKm7ca/nDcDDBqURNsdTyxAByxdr/tIrb3hr8clwBNwPK8SCwAHda+l+Hz0rDZcROGSyqJl6x9IcMn7K7ecUPu7nPFAXqq8PF3Pmr4rRrxYo7PBsM6x9UD5Yw3miW+JsenHGF43Fqghr88cmwfU8RLFuczlcRHbBcbM3zC7oYd1whMAeOVxC9bRBzN8NmUEuefgEXV7PyStbPEVxiuctyA+5lyxV8B34EW4ESKz6DhfMd9MIyjJUl70JACLgI7owmvDb84Liw07bjddnXX0irRA0uXzySVHF80/rjjnhhXa/19UcrdGxeLmsih1fj91j/nfEO12u4Wl6QXhlfSyhyS2lKSfyhz3ZKup4zflXQw1koyqv8u4IBlwkPA+mh8wMbqgKXA12qrf/yVbHePrb/A+hOSOvLmFqhsIeU+jHL5T6CrmtySZ6GULY7yeRFomKv4jqgihb+1bD/fnMSbDNdFuSWJqtM/iYdUOx4tOO9/iIdUvNVxoby1zFW83/Cm425YXunPm/gbu7fZGZLQ9eoAAAAASUVORK5CYII=","aspect":0.7419354838709677},"42":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABEAAAAXCAYAAADtNKTnAAABpUlEQVR42qWUT0tVQRjGfx3klhhKZIVcbvhnEX2B2kTUsiAykIiIlvYFcuNaFy78AEVu+gPuciPEhQhcikG7pE1QSKAghNQVQ35t3gPjaTz3Qi8M58zzPvPMOzPPDCo1bVHdVvvreAX10QLOAeO1rGPUR9RZ9VDdU5+rTfV8jp8TmPZobCX/79QT3UReq3/UdXVD7aj76rL6MYR21EZOpKE+C9IvdSzwF4FdVwfUhaSqa1WRmaT0q8ksS4Gn1T4MbKNcWpnYjMTNyoC1WE512W+D/6g84qfAJeAV8KFyeHvASeBiBV+N7xRAAUwG0M45IIT2K/gb4DtwAzhdAL8jsZsRaQCHwHYF70Q1Q0CrAM4m7qzGN+BUBj8D3IsqWwXwJRIPMuQ+4GdmT+4AF4AVoI06pH6K3b6dMd+mOpFgw2FI1SvpEd9PfNJMBrwMh5b9y+rn4M7nbD+TuPFJYO+jPxGzlrFQd3ceJ8SOeuC/sdTLLe5X55JBpdBX9W6vT0HZbiUbOJ17AnoRKS/gQRdO1+eR8EltdBNpAsPA4P+I/Ahrj9aR/gJMRi+/RiXFXAAAAABJRU5ErkJggg==","aspect":0.7391304347826086},"46":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACAAAAAjCAYAAAD17ghaAAACe0lEQVR42r2XMWhUQRCGv9PzNOYgR8AoKKRREA1aBALaRMHGRrzCQrsgBrTQSsRgZamCCnYqFlYKok0IBkQQLc8IiqgYlCgSPWNiErwz8e63mcN1ecm9e+/eDSy7+2aZ+Xdn5995KUkkJFlgvt6iFTGd3AAeABu973uBO8CFuhYkRW3d+id5T3fGvpfr2YlzAquW0U1YvzrJECw647Kn+xjWSBwA6WUAVAJANh1Am+Pkt6frt368kV00KjnnLhyzeFeBDmDIdHP1jKRi8MBKYBZYa/P3lvsbnDXPgd6kQpB1djgMHAZ2A4eATyEyJTYP7LBcX5B0wNNdM91kkjzwy4nza0/30/r1reCBNdZcqc3/JAngm+PM54EPHh8kkoZd1lcDKPcd8BV4lSSAsmOj6OlGgYEAgmoqgKxzF4LSbaSZb0EKaPe+1W74D2uRJAyANuAiMAZcdRx3O0DywHbgNPAM2BkaQUjSGZRUNHKZknRW0qj+l5KkcUkFSe1hCa1R9jsnqaJgmZB0pFFGjULBfZJmPOdPJfVEofSo78CApFlz/kZSb9Q3JSoT3gIu2/gRUEgyC5aS20ZApTh1fdrS7CDQB2SsyFgEpoEvwIKtnbSXrxN4awXIKe8l3Oes67DiJGP2cjavAlushnhYi+e0GpPHXqptlvTSdBVJcyFsDEvalAbuGaptwIwVkkXbyZSdUCewDtgPHAX2AMeBS7bzk0CPja/YW5CzVgK+24l02WlsBe4Cn6Pc3H7bwZikjKRdzq4GW5WGNRY8L2lkibAkCiAfENMTrSQiJD1xnA+1mogA7ltfBG424/+uUbluWVGw8qvlAOYtlV7EYcK/KDPNsQtDL9AAAAAASUVORK5CYII=","aspect":0.9142857142857143},"55":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAABo0lEQVR42q2VvUscURTFf7O7ukHUjSLBQgSrCIpp8wcEFMkGISm1sRF7/wYhkCpgIaSwsJCtLCxTplRQxMYEokZwqxRL/EQ8Fp7R52aU2Z298Djv3jv3zHvnfUWSxoEL4C3wB+gAboASUACugHMg7/iV+y+ANsfagV/AIFAFToGfkaQa0EV2uwFqwMs4kAuIe4EoaEWPPvYL9vvcSq6P83mgByjf/07Sgu6sUxItapK0GjpzLSIeMd9YLtCsTGtszngYSQIQcO3Vz2on3n1D8chXvGAjGYkLQD+wEy8okkrWqZJR70nzTEoiTGw4kYV8LeQIE++c6Mu4BX/EfrhbvhsXm9R71LgeHqKwbWeQ5otrB5JGDrBnfNXEyN/7fjkO75bQVo1TTZC/Br4+itRNreip7TcoybTrPoXxpA8/N6H7t6Sa57bUfAPk55IO6uO5ZzT8kFLryK/SVn3iKfJLYCIl+bCxkpZ82bhgbE8xw83/Mk9o+EYPdirpRFLV/pGkC/drxu0knvg+T7JZ4KMP1owf3r/ALvAP6AbOgN/Akl//R3YLWJsPvsUSnjIAAAAASUVORK5CYII=","aspect":1.0},"57":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACUAAAAgCAYAAACVU7GwAAADUUlEQVR42r2Yb2hNYRzHv3eGra2xxkZeaCm1/EsWtVZ7I8so2RtRVqSWRSKvVhKRSIlIivKCaCyS4gUpkdGEpM2/KK1p8yfWbDbr483v5HE6Z8+5945fnc69z/n9+TzPvc/v9ztPClAaki8pR9JPSb/0jyTX87xIUrWkKklrJE2TNGJgvZLGS3ov6ZKkB5Lax4QKiLt28Ue+A23AI6AbGAA+AkP8LSeBKiA1il/vFTVYChxzAj0AVgFFQAEwxQk6CTgFdALDjs0RezYmUKW2IliQjQaSxNlCxxbg+FhBXTSHV4G5GTgsAPY4YLuyhZoIjJizo0A1sBQothUsTsPxYQdsTaZQJcBN4mUAeAU0A2UJne802w6gIhOougiQJ8A94DnQEwJsSuC8zHYtwNpMoE47Qd/a/2K+PRsH5AK1BhlIQ4IAW0y3CyhMFyqY0W1ggcdomwNW69GtAHpNd3kmUH1AeULDBmdVfbonTHdfulBbgZo0d8kFCzbTo1dpeq3ZZPSkV60F2+DRG2d6bUl952RRNu9IGpRU7tEbsftAUsfZQM0xqK8J9b/8D6hNkiZLeu3RW2T3vHShZkkqSQOoUlKTpGeSrnt0l9h9qvVnifqp6dZ6vEqYEpqcPLXSo5vvFPkh4KzHZjmwQJZpu83wA3DD0sOEkEEd8NgBWpdgAouB/lD5uh+juwx4B1wNJ0OcXuqzQdy1JOk2fZsSAOUCVyJq6qABxLVNg24uORMy7gReW2H+AFwD5thPkiTf7A/VyVbne5tBB7qb3dbbdTLD6QZuZdNjA/VOkG021hya9A5Hv9NdjLCzdfaH7MgQJtdKVvBC0RxRAw/Yyn+3TXM+BNse5bjRHr6wRq0oIdBKs4laCQGXbTzYAGHpCzZCXIBDof7qYEz3WGY/z7lQgO0RusMOlFvQAVqcVPN+tJk3hpq6IGW027Z+FzHbnpidmXJ0grEaZ6zeUlMX0JXyvLbPlrRa0kJJKyQVRui8kXRDUouktpjX+YmSflgFSTnj56z8rLeC/VTSVB+UK4WS5kkqlTQsqd/uD51OYDTbPvucCh0LpCR9M/CXkvLSgcpGptjZQxjKlQJJnUkOOMZKPkna6ynI/ZJ2S5r8v1bKPeXxHiH9BhMCNR6U//JrAAAAAElFTkSuQmCC","aspect":1.15625},"71":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABIAAAAYCAYAAAD3Va0xAAABaUlEQVR42p2UvUsDQRDFnwERCWghCMHKWrC1VoKFCIEg/gEWFhYKKcVWBLFJMAiCYG0hIlZ+IUHRQkuJYGGwsdDOSkF+FjenyyZ33jqwt3ez772bnZ0dAQoYVSJrW8sqkAca/NrQf4Q2HIE7m1uhQstGPHB8BfNtZxGac6IopfxgMk2o7IiMpuQMoAn0dRIqGuA5Q+42DbvlC5VsoRFQDi3j9PgJfAysq17j7caOB6/QVoAr870ClRSxWkzcMcI1cOsk+gmYAOqObylBLHp4tpAAHncwbX4BNwmATmPQcFU3Gj+iWsYEnzncMXsvx0LvASc1Ypwvdyc5RTat7HYvaV364e7L+ehXmJ3Y/CapLknx1o4CCzHuTVPupb3MeGLyTmq2UxsB2AsQIamxxdU7/4fIjOFW0zrkp4EugAEPOAwc2vpalub/4oTeBI6961NMijbnHWtBUrekiqQPSXlJ55IWJXVJOk2qh2/w+trzPY4vhAAAAABJRU5ErkJggg==","aspect":0.75},"75":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAD4AAAAoCAYAAACmTknCAAADUElEQVR42t2aS4iOYRTHf9+QmWEYTLlkGpJcYsGCKRYiiUgpkQULSRGFlCQLNQwahWKBKbKwELJwZ4mJxQxRIxbjVm6TcRmXYfwt5v/V6zMz3/fZ8Dz/enrf53Le+r/vOec557xPShIRoB/QDrTmKlAQKNEeGaQPATsz1iyIjfhS4AWwwv0PwGxgemLNXuAcsKSrh/QMkHgFMBioBYqAy8B7oBkoATYAG038QVcPSQVq4wuBM77/BPwAngG9gDHACWB5dw9IBezc1gG7gN6JF1ACPATGZhMOifgEoAqoBJqA0R4fCHwEXtrRvQEeA9/89Y8B+0O28VbgC/DKxIcAI4AWtz521iOBQtt8+oUEr+qltudWe/V9JvcTKE+sO2zP/hN4CrTFYuPlwNUMW26wJkzyy5hl7YhmHx+dIH0eeOvxU/b2tfYHj+0PoiE+CvgOrAfmA7s93uJrFXDE3r0lpgDmglsaTfbgZe4LWBVrrJ7EEHvxifkIhebchgLH7cDq3e+f8OjvgUbv7XXANuBJDF98GPAVeO2YvShB+q63rUonMY1W+84hKfS2R1K7pI35yMVg4/VW6xv5CMVAfJrVviwvqYBVvFzSDf2O6lzlQyVdJumjyV6StFhSs/ubYyU+QNItk6xJjKckvfD4ihiJ15rcU0n9Opl/5PktMRHfZFL1kkq6WDNeUpvXbQiVeLWklYn+WROamUVujdc1S1ok6aj7bTaV/564JF33/RQHKg05yt6z/EFJ1xKeP5gAZiawyHl2AVCTo1yDr1NdgcXh7vAQ0tIdwFYXGdLINVDZ7th9ANDXY8eA56FkZ3OBAy5AANwH5rmWlg0L3D47sakKKWS9CMwATruWVuDSUjYMAsZbvW8BVzLz8cHdFeX+M6ym4z9ZkTUhjWJf2z2/CpjjKmshcB1Y5pLVZOAOkooD2cMLJa2V9N3e+Z2kQZ4rTayr9Fwaj7wj/JGWfgnka38DTgKbgJuuvJwFxrnykkZfz6VRA9yOKTurSnz52ZKmOuCp8/hrSUtjy86QVCHpYkKlWzNS1HUxpqXJtj+DcF1GmNtpS0VyBmYvHYcB0hWZm7GVl7tDhf+Q5nQAKCbieeFvI7euYvxedJxKyIYeDiz+GX4BWMSXMLVh57MAAAAASUVORK5CYII=","aspect":1.55},"78":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAgCAYAAAAbifjMAAAB1ElEQVR42pWVPWtVQRCGn3sT0fhxLXIliiA2gkoKK0GRYEQstJCIlVhYGbRQBP+FimiXRlLbKGJtqnR2EbSzECEqfqCGRE18LJwDm8OezT0Dh5kzO/vuO7uzsx0V4BjwB3hJW1FH1Tfqinpcpc3XBT4DP4HNwCxwtC0D1EPqgv/lo3pTHRuEQd1xz/Uy3Rago76vgXwPho17sC4jYBH4lfh2AI+AU6U9qL7t6pK6ps6oE+pcMHmmjmyUwlBCfTJ844nvudorpbAlsUdDvwKuhH0OuFFKYSxZ7ULiH44UVD+p15oYfAD+hr0p8a8Cl8PuA5NAL8eA5BhzZf0wYXgrxwBgJfSBzNh9YD7sfUAWoKK+nBl7C9wJ+yTQz6WwGBQnCiX8JGKmcgwMPVy4g19CH8wBdEIvFQCqGunVAYaSYlorAKxWhdfNrF759hcAqsu2tZtBHgl7b8PkceBw2DtzDKrN29UAsBs4EvaL3BFVcqbhCJ/G+GN1Ty5gOQKuF8DfqWc36gf1u7CQjJ1vaihENzK5stvUr8nki6WOhPotAmfVS+rr+J+vT24CyMnVQdv6VG3inHpi0HdhWv2d0D2t9gd9WB4kq95t+7hWXehHdNzbbd7Wf9O20kqvwSacAAAAAElFTkSuQmCC","aspect":0.5},"80":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABoAAAAcCAYAAAB/E6/TAAACIElEQVR42s2WQUhVQRSG/3d5afIqEcOVGBIEbtq4KsTVg7CFCxHEVRtRiFZCtIygltK6nUTgQkUQhQjahAsR4Ykgj4gQtEUoZrx4EIj8bf4b0+2cGSGRDgxzZ75z5p+ZO/fMLZFExFoBdAMoA/ho8DYAnfL7BuDYHYlksVwhOUnb6iT7SFZJLhl8j+S0MeZfQh0kG0HgokTbSY4ZA48qbkh8N5iQKzQYiDwjec2YGUmukXyu5xHDZyKYyD1LKBd5ZC2dZFM8FP3s+I4HYn8I5dsy4QT2i98N+lrUt5EQq+VCt9TxwwloE98x2BOxYSd2Jt9ikHyvxn3H+al4u8E6xGac2HyLtxEuzynfC++mWGokDyJ8n2QzA7CvD8+zRQCfIvwdgKMIrwHIMjWOI45XAZxGeAlAb4SvA7gMkh+0NX3O0t+It0bewcuzvKOqGnOOY6/4C4P1iHU7sdXw1IXHcNwJeCB+xzj2q05Ml/jrYmbIbcAJPCF5GLTXIqex08sM+QzqgpNG8HWxWZIP9Txk+I0EIje97B2urKGPuKJ0UzKyd79iKjosuX1NXRMgWSZ5Qx9a0WZ1X1VIrqgv9DsiOXWW+8jLZZsOf5zI4r9LhrgtqJ53+CvV9cQ4SaEvqisOb6huSQmVEj8n52YZLsj+G6FpAASw6/Ap8Z//KrSl+tDhy6ovpYTKCd4EcKI7xbJTrebteZy62wC2I7wLwEFqkF/DFIjd0cKd1gAAAABJRU5ErkJggg==","aspect":0.9285714285714286},"81":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAABnElEQVR42rWVzytEURTHvzMkoaixVJIfK2UxkizIhpVZKSVLGyv8BUq2FkopTbGgJLL0F0iJlcWUn2VpQzRMoY+FO7meee/d92bm1O103zn3fO4599z7BChkTAOn/MgLcAtkHNb9GWEOWX5lBdi35keVAq2bgFdAwmNbM7bdckEZEygbsHjS+PSGQPqAdj/jvQkStlOAgo+t1Sr1ZVCALQfQjM+GssCHdZ5LQaBZx/rboG3+Sg5IB50RwLEDZB7IAwfAiQXYBzpdmmHDLEiFgB48GbwDy0BzlPYGeAyw54xPHrgGhuPeo5S101Hr+7jn4gL0lPsyDFjBzoAda34ODFXqCSqOL08Gu5V+6wQcAs/Ak4EsRoWEgaaAVyuLYlYdcUBJ/ZeEpFVJe5KaJC1IapBK+rpLwG9hs0S7472IUUs35jnsuYCG6IoDqpX0JKnFJHghaVDSZ4nkC6aENXEql5R0J+lG0oikfh+IJH0YXR8HVCsp7XqcRjfGzchVEuVkFAX0aHRbtUHdRr9VG1SUurjN4CoTkr4kHccBfQNOSJp5Em9yMAAAAABJRU5ErkJggg==","aspect":1.0},"93":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABQAAAAcCAYAAABh2p9gAAABX0lEQVR42q2UoUsEQRTGvzVo8zgwaLF5IAoWQTQaTHbbRYUDMfkHaDkEQRSLIFhtl4zCcbBo3yBYTIJoUBDhOMNn8C0+x52ddzt+MOzwzZvfvtn3dkAShtHht4KxFtgSf/QWC8wU7EXNV6oAUwWYE+9WebvDAF/Vxpaz1lNrhxZgajjaFsm+xGyXAbUmAt93XMXuu8AmyUdZ/DDA8tFQ0HYOrCvz2dpvMladU/1aPFP+uQE2S/JT4p9ILhR9wwMFvSyBzau4LFTlTZJ3EtwJ/Dm9YRr7QjYdK29KwXaq/HonsjkluaFgzZjL4dQp5F7sbaMb/ug/ri+QvLb25wjCmgZQk/laKDghWeTfA5gxvCxxDV+GDQkeAzCp/K74iW+vL0NXLMvKkqFWX54tAJnA1/2vtrXLcoFXqcpX8ryBVYbeepCMaiS7Ml+Mbex3z/H/DGuVc40CGMRWWWsgvenVFxiaIBPM90AfAAAAAElFTkSuQmCC","aspect":0.7142857142857143},"97":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAB4AAAAXCAYAAAAcP/9qAAACWElEQVR42q2WPWhUQRDHf3ckajAak/gFQREMSiJGjigxFoofIH4UVorWGhBttBFEUVEQrCzEQjhM4QcWEi0klSJioZUQhINoIQQxSgIihkguZmz+71geu/f2YQaW2Zn/7O6bmZ15WzAzgMPAKDAJNAMTwB9gMVAAfgN/gSagA5gCfgCLgLXCRslDZnbW5od2mRmxo2BmC4FxYJm+5SNQAWaADfLym7B18rQK9CoiReA7sDqPwwWFukGbzQKNeQKW7ENOKorPAs/1Af2Ra6+IH0npVwLHPPY7tX8tx+74oHx1ZuTokuxee7AZYVsd3UvpWhKdb1Mzs2qdQ9tlMxbAO4Xvl7zKuYA1u6Iv7wqJBUI8Ib4mgH8W7xUfF7/oy3GadohfS+mTxdsj7sAK1TzAC+Bmuo6z8nhS8lPJxyPqNE0daRsiL9Gw+LPIBuHSdKiB1AtXUt84+bqtWm8H3gC7gSUKa0VNZ59TOlVgQaiBxDSJ/6EW4FfM5Upo2KO7DvQBZ4BDwF5gI3AK2AI8kd0r4K7mF3w/idC4pRxNSe6XPBiZ4wFnPh17uc75it7Mzkt3OuLgO5o/lnw/6+AmGb4NbFoW3hXA1wsfktzsOHEgq2VahEcjAeyop/TKzr4PzayUXjQk8GDGwXtkV/Zgl1ONJxmDzuEPXKAq5b3IJtFTx/PlgTVdZlYys1qR33AKflJNYKneUj+BNvFW1WMPsAmYAzYDJ4BHnh9JmipuOfXN05urlOfN1QC8B67q/bQN+CRP54Cvao1twJjeZd3AO7XJL2qJjcBInlb2D9dd9Wu0sFfkAAAAAElFTkSuQmCC","aspect":1.3043478260869565},"100":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABkAAAAhCAYAAAAswACjAAACr0lEQVR42qWWTUiVQRSGH39apCWIP2WaIVcKuYGGFChRUJZUUkSLoEUhRD9QRNAmwU0baRGuWhQuW0QURVi26AeKKIgIXBVlRJtKk6xbYYq9bY40ffebud/tHhhm7jnvzHtn5nzvGSQRadv118YlDUqqiMElbr7ARSMZkZQqhEASxcTbGeufAWMUaMVAM5CK+MusVx5rrQLWxwVKgZPAEWAUeAssA1osvguoAGaARhtngEmgHqgB5oAmoAGYADqBN1GSz7ajNmuutVpLaguBH1leSXWS0s5FlUs6aBc/mPByF0mqktSbT3Y1GsnRQjMrlF1frS84s+bvJM6WWp+KiVUB7cA08DARi2eLRXZclx3fgKRR/Wt3JLX/7xefskVeSzol6a6z8BeTm3HHdy4kPbl24i58QFJJBDcQwfXkQ7LaJs1Kykg6FDiOtEMyIelwEpJNkqaUbU8krQjsfNDBduciaXHOe0pSn6PKs3H/1Gn3DPchyXF1Gvi949vq/NPjnnkVkq4Y5kLSOzkd8bc6RGnP3JWSxgyzIURSb6C9MbGNFrsUOLZewwyHSJYYaMATH5I0aeIaF6+0tJekLp921Vg/7Yn/BspjSsO8ZYD7Nu7wkdRav9gTXwssAGYDilXilt+Q1XkEsg14CjzyzCsD0jb+5CP5bv3ViH8NcM3G54FfnvnL7e2QAX7myq79kbTOJKyYQ4Z7LCmrntQCe4DN9rvfjqca6DPfDuB24IjXAbttPBJXT5okXVe8vZC0LccOeiR9NPwtSdW+7+SEgeZMw4ZNhStzEDRLeu5oXEdIVkojitqf4LFQL+mdM2dnEoFE0rdImY2T+QZJXZJeOth9SYvWfBuO3Isr82dj7qw1n8rotpvKbcdCaxRJid7UKaAb2GJv4Bn7YF8BN4AHocl/AKbt3QWQVjClAAAAAElFTkSuQmCC","aspect":0.7575757575757576},"103":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAADwAAAAlCAYAAAAeJYohAAACoUlEQVR42u2ZTWxMURTHf286QrSCEPEVIhZdoCMxEZow0gUrpY3QijSx6oZMYkFIbNnoShciFiJqopuGBSJEhaZJF6KKSkVILSo+ElFfmQl/C+fF9YyydO84yc3c+3/nLn7z7j3n3PsiSQRim4DpQPdETlEgwHOAM0AGmBezAb/ApTyEawJOAdsdbQawBpjraLI/ogB0ALO/q5Jv7bJ+WJOjP5P0NOHbZ37jkuoleQlcL+mRA90gKeuMY7+TjpaPdR+B43ZAP1tJ0qikg5L6Hb3NneczMJJykoqSCpKqJWUkdTuwO5JzooDS0iogC4wAnUAeuFYuLZUN3/+gLQC2AVNtXAIeApeAOmDQ9A3Aa2A1sBYYBWYCReAskiJPlm+ns1QflwlSsWVsfNfZ25L0WVJ72nLxFw/e8AlgKfAWuGU5d6W93XvAZqAFeGnabdN7bVUUgS4kVXkctBrt7Z228SxLQZJ0xQIZySgdeQq7XNKnRGoaltQs6aqjrQ8hLbU7QK2S6iQNJPb0UWe/L/Ed+LrBdJQBdP0eSHohaaHvebgZmGwHg9j6LQ9PcrRaC2znQzseArwCpgDTJnJKBQJba2lnzDkPBwect5xbAM4B860aGwZ6gItAQ3JS2mPgkpWMLY4Wl51bgfeJPR7EHl5sbQuwD/gK7AGGgCrgZqh3WsuA+8BzYFElBK3IlvDHPzmGArwCqLFoXRc68DGL0rENAq2/9fb4pFQjaciueA7bOCfpht1gHio3z2fgLqudexN6taQxe7YrOc/XJZ0FdjpXOq59AO5Yf10oe3jE6TeWeb7RfsdDAX4H7Lf+BSs8YmtzKsjjIQUtJO12LgIGJPVYv8899Id2L50G9gI54A1wBHgS+ufSv7YUFWb/gSsBOKok4G94MBx28tUq+QAAAABJRU5ErkJggg==","aspect":1.6216216216216217},"105":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABoAAAAiCAYAAABBY8kOAAAChklEQVR42rWWT0hVQRSHfy/NR1iLQApTqKAwMRBXbsKyohCkUshlf6VF6U6KAgmEt4hy8xCCNm0KgiiijRII7mpRFBgUgW1qkURUPCwrXp+buXAa79x3r74GhnvOzJnzzRxmzj0CTgDPgEFA/6vXSvorqdP1nZJmJE2q2s0Rz/FvewtcBuqqdaJIqAOKHmwRuAf0ATXVAgmoB34S32aBrmqBNgJl5/glcBN47gGHqwFqNA5Pu7EGYMSMvwP6VwtqNg57zHgeGPVOtmc1oCbjKB9jbGGvgB1ZQGvMTc8Z+VfMS7glad7J7ZKOZXlGFrTWyPkY23lJ14x+sBqgLQH7+5J+OHmfpNaVgNYZeSFg/1HSbXPqsysBWeeLCWseGrk7LSgHRPJ2Se/NBkhY90FSc0rbZSfaYHNthXULWZO3BW3KsG5bhk0tA9VnANUYuTYr6HdKSJtx/t3zkQpUCuzYb71Gfu1tsCMUGQtqMnI5AGmQdNzo1418SNJTSUNJv3IBAyZphpJjwdgUvblpN/6lUvY+6gz/BCCHgZLJ3psDvxiAlqTsXUoIW7OkG5LWO33CZHJJuujZn0oKXVcgdO3AIzN3yZvvMXMv3PdzUui6Y0BbgTdmfCImpFNubsqF87HT+9P8+Nrcd1TSLifPSip4AclLOuDkORfOWadfCIVurxeCO0afcif2T3PG2HxzRecnM9YYF7r9xqBs5CGgNnATn3i3rezp43GgYc/oqyuVQ29q0NgW3PMYAM6b8bk40IwHGqtQ2UQ3bDpm7qrx02pBfV75ezJQckW9N6bYtL3TzD+IQDlg0gGupKzTRkzlGrIZc++pBHRE6WM8Y0G4G7gLHElhVwRalgCTw4cZOlzEmgAAAABJRU5ErkJggg==","aspect":0.7647058823529411},"114":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACAAAAAYCAYAAACbU/80AAAByElEQVR42r2WzStFQRTAx0dZqCeUjZKFkt5fYC8L2SgpkrBQokTJxkaRDSmxsCJZyUKiLJQNkYhsyFLpyephgYV+Nmc4jXtvc++td+p27jsfc37vzpyZMcAuMAOYAj5ZIA9kjBQHWC5Q8U7+xFijhaguAMBvcQ1gHcceA6wD3/yXFY/cZYltCwJYEudZSPIA8KYKXgDjwDDwouxh66ld/Pfa7gZdSVClY99XBW6AsoAC3cCJxDxFfPrSKAAbeKt+74itN+k8CxxAhxsblJxXyUPy3hNzodWoaQoCigRoVHMVmujxbEjupegJXwCjkgC6UrRcXo2TiQNgP/1Byp7vk3HOw2KKTbB8iV416WRT9FtYQBjAo+hsSoAi0c9xAcpFkxKgyhnPG8B+spGUAAui3+MC1ImuN8a0JizeYozpd9bUfwlZnVeqfT4TdsC1c1iV+rbhlCRsA2sJN6NZdSaMxtkJbd9uKtuY2B6AJo/i8xK/qmz2vrERBXAXQdqjfFtAreNvAE5VzGLErngXBDApzo+If1YC7KkiOeceYKXZ40KyrgFyCeb5CDhU5/83MOeZO+3eCfNyySjkrXhQAGqLIO1ml1gqjDGvP7vpVhO86I1uAAAAAElFTkSuQmCC","aspect":1.3333333333333333},"120":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAB0AAAAXCAYAAAD3CERpAAACEklEQVR42qWVz4tPURjGP3d8myGaUcNMsjMlk8iUSaKRYcN/QLJUlnYsbKRkw0bZUEr2k0hNJiymLPyYSEoWEikjCmO+04weC883x+nce8/lqbdz3t/n3Pe97ykkUYNlprXA+4SuBfwElshEFzAICGh7jWkJWADelejawCJwoknSee977PyvmM22lISkg/qNt+Zj6o74fknr9Qc7SvySFDIdjGc6d9t+JqELD3Q61ncFly6ACWAK2FjzgYZc59fAtoT+W7D/FCuLqHtXAD+CQ5RWxetyJy+zmQUGUo0UYh7Y5f3lkmAvva6uSNjB56pGiumc63Eskh+yfCyj5pI0XddIMV2043Hze8zfzmw0SXrWNCmSbtj5blWQiqQPU7pWTU2OAoeBfeYfe/Rtdb2+u+H6PNkWgOfAmO37UkGLjNmr/5hS133wv1B303UJ2RNgEpgDeoGnlg8DG4CVlo8n/o7K7o2n1GZJV72/36Cmr5o0Un+QMJTfs6wnM+lcSldWU1VMpY9+W4vMXjgJTAOjwAXgQeqEkxmDX5K+1Nz0ktK4EhueseJmTcD9trtTY7fdU2yNpF5Jrbim5x1oKrNRTtn+VpO3tJP0gKQJB2hLOitpp6S9kgYkDQYOPZJWeT8SfLLhJkkLZUyHTIwCj3IMW8A1/+ht4AjwBvgKbPIQWAR2Ax+AGWALMOIH/IXf4CH7Z+EXodVQ3TE/hwIAAAAASUVORK5CYII=","aspect":1.2608695652173914},"128":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACEAAAAZCAYAAAC/zUevAAAB+ElEQVR42q2WP0iVYRTGf981vVaGmEpNgmmQQ4pDJS6iCAWBk4sROCg4Bk0GuQQiiOAQtQURVEOrgyIOgoOiLkUQhRg0SE6miIrE4+AR327fv/ve78DhfPc9f97n+95znvsGkkiQMuAv2UgA/LdhLiHpKbCfEYDPwJ8wRxKIO0A+IxC3gd8+IK6QnRwDiz4gjjIEUQ7c8gFxQLbyK2zxQkLSXoJ/EGgCdoHLwA/gQ0x8ow+InyFrFcBrYCgi5z3wDWgpWN8Btn2OoxBEL7BlAFaBOpv9My0HXgLNxge1BflXQ3eRFKddOhUk1ehcGhLykDRtscP2+1jSbFhsUqFaK3TX7LsUm7vab3nPzb7wAdGpfwUPdeVZWExST1x3nh94juUN53nBpzFXzK4Dc54gNp2xvecDotfspxJJ6o3ZnqjpuCjpo6JlV36yZ3bTWTsMidsI7D7RBjwELhnz3QS+AvfNB/DIeKEaWAbagSrTvPFEDqg0Qrvm9EAf0AEcAuNAveV9B/bTdveS52Sc6VTcdFEE6ZQCQpLGovxBiutd3j7jF6DVoykP7IiCqIBciiJHwLzdjLqLBDBgAEZjozyY73HK+JG0TFvs2a5Z0VcxMe2SZixuIk1dnyZ767zhtqRJSYM2AVuObzxtzVI6/omk5QLi2Yn6k4rTE9lvY+eSKamHAAAAAElFTkSuQmCC","aspect":1.32},"221":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACMAAAAYCAYAAABwZEQ3AAACLUlEQVR42sWWP0hVURjAf5rUEEhFS9hiWQ0KDoqhRSA1SRE1ZEQEGQgFLREI0VSCRC5BLYJbUjS1tBlJBEkQSBDVUIohtoghRGDFr6FjnA7vvut7XXgfXN55359zfnz3+75z61QKlH5gEXheVbRa1HPRP/JNvVzNHkWBDPqvfFR7awFzImQjlR/q+YyYRvVI0TDH1flw+Ko6qg6p74NuWe0pEXdUnSsS5qw6G2ViOLJ1qJ+Dfk7tS2KvBVtTHkx7KMCeMiDdoS7WZCykPvY5o64E+0t1e2R7EPSn8mAeBse3amsGzFAEslQGPPYbV+vUzepM0N3Jg1mKNphSWxJ7b1Swr9S2nNd5PdpvRO2Psrqsbi0HcyvpisdRilsDwFrm1tu+cYYWk/0PloNpVieTgLvqDXUh/P+i7q+g2DdEBZ3KcF437VOfZAS/U7sq7LxNUUZTmVd35rV2c0ZwXxVjYED9ZbYMqNSXubZmga+J7iewUMHV1wm8AMah7FnHyHEYBLYkugbgdAUwu4AD6/A7DDTUZXxCXALuhfUnYAoYiOw3gVFgZR0HtQNN4XcO2A1sBLYBF8IaoKXUBTYRvctH6t4wC0bU7xktX+3THebQybSAO9TX0WHPAkjsM5EU3tUCv4f+wnSp09EhkyVAUHeEuTBf4nIsBKYxmSkzamdOYJt6rsRV8d8wV0r1fC2eeuBQVPm3gfvUSOqBN2E9HYbTaq1gGoAxYA/wFPhADeU3AgGoZEPZnqAAAAAASUVORK5CYII=","aspect":1.4583333333333333},"432":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABwAAAAkCAYAAACaJFpUAAADgElEQVR42qWXX4iWRRTGf9/u56ZYu0niHxQDN7ZCsQJBUUgwEZJsoyBaBUXoD4YELXXTRaLohaIsSNGfm0QvkmjTi6hIZCssqRTTCFIJYVcjW0zF1l1Nfbp5XhhfZ973/dwDHzPfzDPnmTNzzpnz1iRxh/IgsBh4HJgCDADfAUeAo8lVkqr+tko6rXL5T9LelJ5aRQvHAaeBfuAKsAj4DPgIOA9cBpqA1UC310wHzt6pheMkDUpaJOkxWzopgf3GlkZ1NQH3AUtLLLzh9qDvaxrwdwJ7b5GiJmAV8HYJ4T3AXSbuAsYA9QT2frctufEVQGsdeAhYWEI4IbByitudwDHgjJXPBDps4ZUAD9AJbAHOIqnbZz634A4XGPOApN8reOrB3PqdkoYltdWB495FF3A4YeE54E9gCPjLMQiwDxixH7R6/CrwYW79AuAf4BKS6pJOemedCQsnSzoqqcOtJHVFcDVJzbmxduN3ZV56HejxTt4EpkYs/NexOMOxdQ74KpZHcnfXDLzi/s/5OPzeO9kU2XmbpMuSPjXmVIXYbZG0xfhDPqVbCNcEl/5yJPCHnbYk6dcSsumSvg70LcvmQlCrpN8C0LpgbrwJMxlIEE2VtFpSX4B9J8TkFyyT9FMAPizpVUkbc25/UdIMSRNtzSxJL0o6kMN1550otst2n3mY/WNysSAO/0h4cWHynifpLUl7AkU3KgT9IUlPjfZ52gG8BIwNxq46v54C9jskfgA+dn/UD/AHgRU9kh6xJdMa0JHM+DFpC/p7nLiPNVqXVDnSDuAJH2u2wW/9GwB6gQuVGROmPy3piKSRAk/NHOi8M9DsKkcaG9wcKB3007LG2UWS+iUtcbmxIRdC2xolfEPSkBevlTQhmNvu8b6Iom0B6XpnplLCJZIueNHzEfBazx1IKHtS0jVjFhcVUZnMd3nwC/BJ5LpnuR1MuMOXwG73XysqogDGA8+535PAjsmtiUkfcNM1THsRYSfwKHAC2JVQ1uz2WgHhXlsK8GyKsAa84P/vFSjLCEcKMEO+EoBngmu4hXAmsNyK3i9QNrZiaPe7nePi6jbCie7vd0IuI2wpIczS3d2xYrnJRU+stLstDbq9WYL7EfgiVfbX/eXTC3xeouh6BafJ5HVfVX+M8ASwsoKSzGmGK2BPAg/HJhp5nt71/fUyCqk1+MndBlwaDeH/n/zyCtFa1jEAAAAASUVORK5CYII=","aspect":0.7777777777777778},"763":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABMAAAAcCAYAAACDBoQZAAACAUlEQVR42pWVPWhVQRCFv9z3QFFUBBUlGJQUQfCHELFIYSFBEUSxEqwFidhYCSFWIukEFRt7C8WAhWBjYSNWkkoMpkggKEks1IcP1CjH5lwY1937ngPLzN2ZPXd+dwck0YMOAvuACpgHhoHnWUtJpXVO0qz+pq75aO5Mu+DNNHDT8gLQtdwCDgFjwFwvzwYlzfvvy5JOJvrt1l3t5VkbeAyMAKvA3ozHn80/5sKpgnwPGAceAbsL4Q+ajzQV4KjdX5S0q1CQ86EQXyTdSm1q4YGNLheARgPQgsEk6VIKNmnFQyc4BZqS9Ns2k5LGJU0E8GsRrKYjGaDr1n2SdCLRnQpnZyLYciFXPyWtSTpQCH/AZzuShirgl9fmTH2+A0vAu0J1BcwAW4AfFfAN2AgsZoy7NmyiNfNVnNx1Se1MGCtOQynM49Z3JLWQ9MobFwrDXlOa08OhylfqAuy3Z/JspoBjAXDCexfD3pm0aZ9YMVUI56zyNJ2bgGMh9nYBcI8bW75ZKI0Tku7b8IWkoQLgjqaxSzdmQ8eX5jTmDkmn6++c8cuQk2ces+EQqiTdcTWf+vtGCazlUr8NoEu+Weq99aB77Y5ofFA2OIROUsGVIM/FkJvA0rXNYcuNvjW1qeifvgK3Lb8BOk1vQD/03vxDrwelH9pkvvN/X/TSuuur+x/dH7QEy+oynRw/AAAAAElFTkSuQmCC","aspect":0.6785714285714286},"944":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAfCAYAAADupU20AAABxElEQVR42qWVT4hOYRTGf8wnf9I3ymY0SqRYoCZlOQsbJcUUIxtLolmysBIba0kZ2VqYlJWdhRU7zUI2Qv5MFkOEaTA+PwvncuZ25/vej1O3857nvefpnnOe972oFD4r1Wf+tsMVvpwyuw48B7ZEvKbaaPVIPAmMAfsS9hQYqIJuX3AOuAasAE4DV4AFYBj4/OetJeo9H7VOJ2xEnQ18b4Wj7lBvqi/Ur/61h+pwItigvoq90QpvATuB8YZ+HAFmUtwB1sW6nXvQSckfo0lDwJsa4SjwM9br8xSmgCfAHuAd8CB83WaAwVjP1cf4OJ5uNgC8BDYB30vGWLc2MF8voR+CQ8DWWA+VKhFgF3AL2J6w172EhLpavap2YvZv1RvqUbWdhbSUErOobqutpnebkg+mxGl1vNsxrwPH1YVInlQ39roncrA5HRbVAyUXTQ7OpOSx0psq62BV+PvAnVJxZIJv4R/1Ia5FBF/Cb+uHINezO+qfU9eW9qAOfAqSi/9KsP9/xog6qN4LgvclJE3giIttol8C1Es1kgu1/VPqlDrR7fNOqB8SyWRgdxN2tleTjsX/Yjb8fEq+rLJMLZFLC/jRFP8C14uYsLCyxVsAAAAASUVORK5CYII=","aspect":0.5161290322580645},"1566":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACMAAAAaCAYAAAA9rOU8AAACeElEQVR42sWWP2hUQRDGf3fGUxQ1SNAiRUBtBCXFVYE0YqXYiWJOCYQUipWCoFxlEyy0EEy0EgRBNJ1pBAkomCAIh2ChggYV8U/EaMwZEnO5fDbfg+fx7u69yx0OLPvezsw3s7Ozs5OSRARtAXYAr/2/BlgPbAAy/k8Dn81Pe6Qq5jKwCBQBAR1AO/AV+F1ptI1oygHXgUkb3m3gdhsJ6JeNpIC1HmVg2et/vIEVYAl4BWSB+8AgMP+PVUlRo1fVaUb1aVHSrKSipHlJXySVQ/xnkror7VZzBkl5K76TlKohl2QUjHkuip+qkjPBEZY8MjSHAmPHgTuVzHQNxWVgyHnQ1wRHTnq+HOVIOIHzwE5gxrfmI7AL6De/z4k5C2y27Jy/N9rhUugmLQA/gE3AG2ArcNFYR4Gfxl/yKAD3UpK6gPdVdrNSJ3rNoifA+SBnhoFph6/HUfjkunAEOGalx8AosM2OLjif5l07iqEIfgM6gTPAYesPAS8dfYB1xnkBPI17C8Z9C3IN3KAT1h2pJxsXsMf14kFCRzKSntuZbLOcQdJdg+5JoNMbKnJ15ZMk54TnCwl0Bj3fjFeF4u9yu6QJ7/RgDPkDoecjlo2kyRiEfTyG7JhlB1rlDJIe2si+GjI5yzxKgt1IQbvqeaCGzGnPk8leruSR6XCLIEmdEfxDkuYklSR1tToy34Er/h6N4J/ym3QJ+NDqyATFTBG50+21Kd8+Wh0Z/NJe83d/aP1sKGLTSUFrNVdxaMqN+34fydsAtxGwtlU+/QU7czvUXOcb7wNX19Nm3XgHVJDU1iheugmRuRH6H3O7yv84JoARYK/bz1urAfoLmSApZyT3s7QAAAAASUVORK5CYII=","aspect":1.3461538461538463},"aries":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAB4AAAAVCAYAAABR915hAAAB/0lEQVR42r2UPWhUQRSFv32YKBaKuK4Wq4gKQQuRNP4FBAkWdoJgoYVYCBIsRCwtFLEQLUWs7FIIdpaWahHiDxoTonZGskajaSSaEI9Fzsp1M2/je8IeGO6dM3PPnTf3vkFSj6S7WorPkg5LIjGqkuYkTUmq5+x5oTQeSAJJLwN5SVLNYrfMpUR3h5hTifV3XjsauOMhZgxJjz15LanSInAuJ3mf+XlJZwJfkXTea7cTcfItja0AJljEM0D8jTvAD/OVwM/ZTgHDgRdwGTgJDLIUE0AdaGTAZpObSOMe8BPYHrivIaYr8BeAjzlJASZtZzJgtSdryccq4GaYz9ouAKOBPwEcaKOzp3ngLEymaY9+4Kz9NbZdwHr7N1yu2TYazduZQdI3F/1DTgc3R39otEOhQ5sNObxM/P4QM5QBp32KuptDwKuWmgI8st0IzNv/BfQCfcDznK+8CgwBTz3/BLytSH8auRs4CKyz2DFgl9dGXedtwEXgITDutQGX6wgwAlSBvS2dfB144oOOLPZ/++tpHTVJ05KuJF6kmvd0/4tW0cT4KZWkyfC0Xiuqky3TySsT3IbgN3y1WyiIWOMiiEFfgFri1WuLjPJ4b1stmvR/Eg8AO+wPlhEom3gh8eUdSdwI/ngnE/cG/00nE/cEf2sZgbK/005gH/AduF9G4DevjZ7keQyvyQAAAABJRU5ErkJggg==","aspect":1.4285714285714286},"151":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAJCAYAAADtj3ZXAAAA4ElEQVR4nH3Qr0tDcRQF8M8bzyYGUQQNNi0LNrGZNjHarEtise8/WBSWxDZ/oGaTGsRoMMxkcYJDUPyBiEXlWe4XHgs76Z7LPYd7TlYUhRKquDUcGxhDN49FHWuYxBvucI4fdMN0AYvYxD2aSVzDLDoxt3CBT3yjgnFMBD/DcR7HUzjAPj6wihx9ZHiNV+fRw444GA3XfnzxhEfsYq8UawnPOMJNEr/gLwxgJvhX8C0sRxediAOyaLuNaRxiBQ2cYAQFLrFtAElcxzrmopQKTvGAa1wNCsvihBp+8Z5yDcM/fQw9BsvgJ9sAAAAASUVORK5CYII=","aspect":1.6666666666666667},"588":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAYAAAAmlE46AAABWElEQVR42nXSz4tPYRgF8M+MGzWUUiNZK18LZTH5FUXTsGE1C5bKzsLGvzAL2SqWFspWWYwNpSymkfEjkpQSEmrUIL+KY/N86/3eaU693ee9zznPee+571gSPezBNAaYwCJe4M4IK0m7LiRZyChWkrxNMtdyxxrHOZwvl/t4jE/YgMPYXs4XsTScMJtkuRyuJBn0TjKd5GaSL0luJCHJTJLFEt3qCdo1lWS+xLPj2IW9ddzv1sZDLGEjBkPhEF2PfKC3/4j12NlhR9OYbOrj+NcTbqvnzw6/msYEzlSCk7jX9GZwqOrXHZ7iRMX/uwj763uD95jCaRzBX7zqauo+fC7CQazDD7zEWZzClqEbng+jvprka1ZjIcmT3rtLSYzXlAd4U/UK/lS9tZf0bVxv47+GdziGzfUbdlfvETbhLi7jGUbuaotzOIkPmMdyL+E1hXAU3+rGrMJ/BVUCqtPRUIcAAAAASUVORK5CYII=","aspect":0.875},"1027":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAYAAAAmlE46AAABb0lEQVR42m3TO2tQQRAF4C+X4IvEQhAsFGwsDBqxEsXSShDFJigpLASxtREtRPAHiI3+ghiwEBurKEbwgakMYmUaC9H4AGMgSkI4Fk7ievHAwt25Z3bmnNkdSKJwAyu4izn/4ijG8AKT0NWPS7iIoSZ2qtYaRnAW4yDJiSRPk9xJsj+JWveS3Gz2x5I8TDKVZLTDXmzHBN40FXZgZ7N/hCfFPdhhA+bxrKdrAb96seniDnf4ieEeYQ+WsakX310VFzt8wCpuVwK8w2YMNkmHcKYKzQ1iFvdxupx9Wx2M1KEnsQ9HqoNJPNe4dj3JfP7gU/7idZIfSV4mGV/jt4mSzCZZKlKSLCeZqQMnWm6rYay03sIrXMbH0n4cB1qXuub7cGm4ggdlztea30zN9dz/ErfhS8/+1WamK1i/2G2rj3EBV/EZuyrhPEaxhPfr7J45U0m+JfneuLpQzl5ruQPNs1rTOYSt2IKNWKxrNt0SfwN2p/+UqO1UnwAAAABJRU5ErkJggg==","aspect":0.875},"15760":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA0AAAAQCAYAAADNo/U5AAABPElEQVR4nI3TsUvVURjG8c/9IUKLuEURSo5CBJaWuARCd5GCwKlRaEjoL2hob42IpmppsMVBRFIwHFOagoYQm4yKwEpa0qfhnp/8unTLB14OnPN+X3iel9NKokvzuIrTOMRrrOPFUUeSuu4l2UlHh0neJdlI8jXJtyQP6t4auFmA+0mmG4PqmkuyneRJDU0l2WpO6lG3k7xMcrcPIziLC93muvQQZ3C+QoXd/wC1vmO0wlsMYPoY0DW8qrCJ55hDu0fzZSzjM5ZbjT2tIviADTwt97cwgxNYwOMmNI5ZnMMQhnGAN9jBUoH0ivdOkt0S8cXu96qHhxbe41nx/If6yjmGSVzBns7uJrH4l0AGa6hdvOzhI/rxCTdwEj+xjQns19CvktZKY+p1XMKpEsosvuBRM71/aVznq/zA2m/vveRasLLTqwAAAABJRU5ErkJggg==","aspect":0.8125},"916":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAPCAYAAADUFP50AAABFUlEQVR42pXSSyvEURgG8J9pMpLCDikbg2JMMw2SDUtJs5JPYDMfwgfxWawUJZfNlIXLwkZsJqPcwvxtXqV/MxOnnnpP533ey/McSZLogEKXNxntTx472O3w3pFYDKxj6T/EORzjFKt/JW6hH3s4xCwK6aRs6l7BGo5wHRjHNurdOs5gBG9xn8QjPjHVreMayhHX8IFR5HCPy3bEWhAn0MAQetETqOIAF+lRNzAYcR+u8ISx6FrCcnrHalQ9x2sQb0LVZgjTCJsKP6POYwH7IUorEmZj1BZOomgRi6hngrgS3n3hIcQoYTqKPQdy8R1lQ/4WBoLcDBEqseNt2FHGcKy22ZMkST5M7sV7yp5ckF5+WXOHs29ZF2VKwdKVJQAAAABJRU5ErkJggg==","aspect":0.9333333333333333},"1388":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAARCAYAAADtyJ2fAAABSUlEQVR42o3Tv0uWURQH8M/79FRUg0mDEekSiRaiQiCCQw3iGtrSEpGj4B+hk1truLSLg5uCFIHo5g8cIqFAUmgVXoQQPA4d6fF9X9QvHM7h3Pu933PuPbcWERIv8AA3sY/dzI+gEyf4gzWoRUQ33mEQp7iHI9QzruN+etjBXIlXaTOpdAujeIs7mE+V2xjCMF6XeI5NrPiPG2hP/7GSP0YfHpXowKGL2ErTIl+gKLL2x66H7vRHBX6l6nXwDA9xXGAhL2X2ClIPJvEdiwX28CVPe38J8QN+Y0k2Cp/xE+OYaEGaTsWvaWqVyYFPKLGcLcAUXmI111UVVZRP8/GfYgxvcFAltSJu4FtOyQD6cwiWGmsvW/TTlaRB3MUTtDXtioiqjUbEdvzDekRsZDzfsK9JsZ7l7uEvAtv40SjYeKvn6M3/d/7OTTgDDvR3bsmmJW4AAAAASUVORK5CYII=","aspect":0.8235294117647058},"1862":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAMCAYAAABr5z2BAAABMElEQVR42n3Sv0vXcRAG8Jei0VRTiNCPQQxbRHFQJIKQiNYyCP8BF5ccHPoP3KRVnKLBOYwyGoyCBgPTCMVVm9wkw8WnwVM+fLPvAwfv9929n7t73teRRBsMYLtdQhee4Sa+4335Z/EUt/EHO1jFfCtBR5IFzOAH3mAMV/Ebe+jEjSq2jkVsnTMkWc4pviQ5rvN6kskkygaSvEiykeRJw68Tv/ANb3GpeIcwh5d4WDqsVmwC/c0RljCKDxV8V+3ew0jlHeIIPXXfxDI+ddXDa3iA3upooRKHMYi7uI5xXMFBEdKYp790WGnO2KLDxySvkow1NTjDbn3jLUxf8OWPcQef8bWpQWviWmnwukhPcL802a7xfrYjeIQp9JVo3divqs8vWqT/belQrfJlbJT9g7/hYqwU7tt9dwAAAABJRU5ErkJggg==","aspect":1.3333333333333333},"99942":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAPCAYAAADUFP50AAABUElEQVR42m3STUuVURQF4Ode38iPcFIYl1SMpEZJ0OAWQdFECapZYki/pJ/goD/RwI+REydOtJo4K0FzlIUDA7mioFaW3SbrhZebZ3TOPmuvvfbeq9Zut51zxtCHOlrY6gTUOhJv4y7a+IUfaCR5oQqsdxCN4wY2MItFfMRlvKwCi8r9BZr4GmB5HqRqA114W634GJP4je/oxp3I7sI2zvAkMXWM4j4GInEdtRD2RNUGvoXsUZl4CYM4xS5+5n0Rx8GsYDMkw7hZZHqNVNzDB9zDU1wIgcg/QC+uFdnX3/QwHNAJZnJ/Xdltd/lfRM4OhvAK++lnKX/rmfhYyI+wVuBznNFMP9P4hOW8B/EQ11OgVd3jOzzHrfR7JXJ70J/YYdSsVve4iTeReFraMeBW4luYy/D+8+ozTGEEV1P1T9qZjwXPNXl5JuLZY3zB+07AP2uWWD3jkNTqAAAAAElFTkSuQmCC","aspect":0.9333333333333333},"407":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAQCAYAAADJViUEAAABfUlEQVR42oXTvUvVcRgF8M+1W1lhZi/YHRQrSkS0lsAlMggicAmhRZpaBPf+iMamlgjc2mtoEFyMGiyLXiBviOjYC9U1e7Fuy/lCXW70XX78+D7nPOc55/lWms2mf5xxHEITbzHfWlBpA76KYfShFz+xFIIl3CuF1Rbg9QBe4A3GcADL+IXLOIxbreArGMEXdGEHBrE78nswgK0Q3S7gMZzBU5xDDR8ieS3dL+A1VkM63hHwEPZgEe/xFd+wjk+RupG7R1FXK51HI2cInahH4jD24SEWsBfH8u2u4gROoSPgo+lwGt34kZpSO4IGvlczRx0fY8Q7zGJ/st6K+6vYxMtk3ygzr8XhhfxPxeVXWImqvmR9t/hSZl7EQezKjIMBPUAlZp5N5xp2Yr5s2CguZrsakdmJS4lrNo5XQ1DHtdL5WYw5mZlvYHuIPuMmjmAm3txvt9sTmMS2sB+P5MeJaBlzybrtw4Dp5NwfohU8wZ3/vao/z/ns9PM4/9f5DXa1b+TppZjOAAAAAElFTkSuQmCC","aspect":0.9375},"43":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAJCAYAAADtj3ZXAAAA6UlEQVR4nIXRvStGARTH8c+9HuSdJKRnUpS6Jq+L6bFYqMfgr/A3WCwGf4nBpMRiMHiiLAZFRlGeLJS3rsFR11381nN+53zP+SV5ngsto4kLf7WGCfTiE5fYh0o01LCOvZJxAysYQz++MBfDdn7N82jFUcG4GjRTSNCBToyiD7cV1FHFQWnrLIbC2MQHujGDAWQp2jFeQt7EIM6i8TnQW/CCLlRTPAVOUYt4RANvSDEduK94R1sFh/GwBk4wjGtsIcM5lqLegxHc4yqJqBbilkncYbdAUfeTRBYEDzjGdlLI+T/V4u4bnMI3ysMx8fdz0gsAAAAASUVORK5CYII=","aspect":1.6666666666666667},"8405":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAAQCAYAAAAiYZ4HAAABMElEQVR4nH3SP0tcURAF8N9bH6toSJHCRq0sgq0GSRcC6QSRreyEFJbpLKL9NvsVtAwGAhY2IVUSEr+Aik0aQRLE4MJiXBeNjMW7T5bl6YELd+ae+XNmbhYRKvACPRwOPuQV5BUspvsH7DwWsIoG5tFBoI6P94yIKE8rIn5FRDcKtCPiICL2IqJR8rKkYR0TKUcds8iwj0sM4ws+5VjCk+TYTUGb+Iv3yV7DHG5yXOEHPvdpOcVZn93Ca4zkKfMguklwP75CrYJcYrTKWbUHGHooS3/Ac7zENBZwjmP8xveSlEXEPN4qJjWDC8WIhxRjfYZ/+IlmjmVMYRtNHFV08i5VjRpucZ1EjleQ36TWb9ErN72ByVRpCk/Rxn/Fnk7wDVvZwPd+lUSPJXIHfxIZ3AGSSm51zEL7zAAAAABJRU5ErkJggg==","aspect":0.75},"672":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAsAAAAQCAYAAADAvYV+AAABKUlEQVR42oXRv0vVYRTH8ZfXG4iCOhgE+QssaLlSgwQuXsRFqEurg7soNES0tjiL+Ac09U84OSjYINzIIeULglwuBEGli/fWcBx8HvjyhfDAWQ6f53l/zueIiKcR4Z5+GRFqmMcH/68NPIeBiIB3mMAxLvENbzCHwAHaWQzbWMQNehjGV3xCAfUKskAXQ0ncy0LICzQjYiciGqWlnkXEZkSs5lktvZnBFU5LlDN0MJoHWdzFNF6VxE00cJ0H5QXXUoyP8DORTrBf9Zx7K+7qR0S8rR6nVsKupPAL/MLDRFK18QItPMBYiq6T/O5WxR/xG4fptx6+YwF9fM5pvMdjXKCNKUxiEH+whPV8wRb+4XXqJ4k6i3EsJ9KXOo7SsJ9E5/iLkWRtLxGKW0Ygq4sKp9UaAAAAAElFTkSuQmCC","aspect":0.6875},"658":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAALCAYAAABLcGxfAAAA20lEQVR42m3RzSrFURQF8N/Vn4ESMlJmpPAAFBNf5eOdPIL3UKa+uhNlcFOiuFGMJTOJAZNlcm6de3PqdNbe++zdWmu3kvjnrGIYl4OFoQovV3gFs1W82ANNldzCLu5K8ys2C77GI0jSu9tJLpJ0k/wk+U7STnJY/emjlMJ7CSMYLdPHa7oN1rCHOawPaBzDPibQwVWDT5yW5BQ2qoZfnOG8aHhocD/g0humC34p71FvQqvawwEm0cUOvnBSLO2gXdu6UGjdlHgG7zjGfDGgbw9PA2Jv8VHwc134A971T4uZ0AR3AAAAAElFTkSuQmCC","aspect":1.0909090909090908},"2063":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAARCAYAAADtyJ2fAAABI0lEQVR42o2Sr0tEURCFP58bFASLZovIIiiYZIMgiCxiMGhf22KwWOxG2bDNP0AtRk0aRMGiGLRsEjEoatwg4i8+y3tyXd7d3YHL5Z4zh5k7c1CLakmlyzOpkgBFYAuYoXMsAGvAUgJ8AN/AYgfRBLAKDAFPWfmqepXesRZr6rVaUQmJQ/VIHc0RLaei7QwLyVm1oe60iMbUA3VXHc/wJPjDGXAClIFqgM8DwynX+ENz2jpWb9JKc+qput+aV8iZ3h6wDtSBwQD7H5EJbqqvalPdyMuJCafVB/U8tp5CZNmXwD3wHHND0sYpfUB/jCy0Ed4B790Iy0AJGAEGgBWgCXwCP8AjUMubal19MR63qbtQ6VHDDqZS93+l796gszfgIkv8BU1qhYC1tpj0AAAAAElFTkSuQmCC","aspect":0.8235294117647058},"19521":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAOCAYAAAAfSC3RAAABEUlEQVR42o3SQSvtYRAG8N/hdHVthBvdiNKlu1AKaxayU5Y2pyzsfAFryhdgZ22hLH2Auz42FixuxIKUpC5JiZi7mVP/jvOXqemd6ZlneuadqUSEEpvCI05bgVXltoC7MmJbIZ5Pb1g3fhTyJcy1Io5gpgA+4zrjGmbR0yiuNM24ijGc5AvHmEQde2Uz/sE4FlPNT/TjokhqEEcxjV484A1D+I1v+IcrrOA77rFbzY4D6MR7kitJgi60Z10VT/glIpp9LSLqEXETEQ8RsR8Ry811zTPOpcTD9NeUNvHZHmtYxhG2k3CJjZS/k00/EIfzy7fyWjrwktg6/mKw1To2W5xjXyE/wNlXbvUct4X8rAj+B+aOYVoIG/PqAAAAAElFTkSuQmCC","aspect":1.0},"10199":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAARCAYAAADpPU2iAAABPUlEQVR42nXRvUuVYRgG8N97PCfNFJtaRBeF8GsyOIjUYuBg4RREbf0dgYEQjeLYH2DkJITujg5BU+qgU2lCnaFDJpXdLfeBl+PbDQ88z3Nf98d1XUVEqIi7+IaP3YlaBXgWT/CoqlO96/0YD7MApnCBwBnelQtWEnxe+ruBYTRQ4Fa5YBGXeJuTP+EFfqMHB90r9eMzWmjn3xXSRUmlFTzFF0xiAK/RlxwusVmesJ3J8ZQVRjCEn/iKRlHhwzJe4gPW8Qs/ksd+vULqVprWwN7/OMxgDNNoYi7138ERDrHVKbiPZ+jF3xzdzvsf3Exup3hTx4M0ZwO7Hb1LcQdL6dO9Wnaewu0KsJR0HKMoiohYwPNMXkszr+dagylpgX2siQgRMR8RryLiJK7GcUSsJk63D01MpKvfS+d9B/APTo59E0sZUoIAAAAASUVORK5CYII=","aspect":0.7058823529411765},"60":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAsAAAAQCAYAAADAvYV+AAABD0lEQVR42n3STSvEURQG8N9MgyyE8lKSl5rFCCELURaTD0DZiK9jw5dQFmwslIWUkmJhJaywmoUFodkQC67NnX/XX3nqLO55znnuc869hRCCHGbxgcs8IYSQxkII4TCEsB1CqOQ4JX8xiGYU80QR5eTcgWe8oi3Jl6GEDdRj4xDmE6EXdOIWByUsR3IEVYQYu9hLbaSeZzCFUbxhLuazhkJc3RYGcIRHtGMMwzjFekN5CRXcYDO5qYK1uPdsiH3cxyFTtKILtbyNalSo4xot6EM3jmMuG/AE/ZiOir1owlmjMFVexCQecIEeTOAbV1EsU17FF3aif/EzrcRX/VVcw1NSCOdx9+95G+P4xJ1/8AOb3WJm9HwUogAAAABJRU5ErkJggg==","aspect":0.6875},"8":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAAQCAYAAAAiYZ4HAAABJUlEQVR42oXSMUvWURQG8N+rf4WW4AUhQ1y0JINAsCmSxhAJ3sXFLT9Ag34Fv4I1SW0uDoJDgyBiLgotQhKCTS+BNAgtEa9wHDx/vP5BfeDA4Z7nuc9zL6cVEe7Ac7zCOHaw3SoE77DVEHzAU/zEEM77crCE6Qb5JZ5gD6v4hbEqh210C/IMZjNOF1MZ76J2eITf2U9iAYM4xONM8AC7VRLaRf459LCO7+kGZzip8gfqOG/zgi9Jhm/lw/rS6n8h+NskNQUP8Q+vMYyjYv6iKajSoYdRDOAPlvEG/RjBBlZqwSkW0cIE5lO0huMUdDLBvoh4FhHbEfEjrvA5IuYiQlETdV8ffIxrvG+Qb1TddJJ8cBc5ItSrsYmv2HUPqqL/VKzHrbgE0cCmu57+Z9gAAAAASUVORK5CYII=","aspect":0.75},"19":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABbElEQVR42pXTy4vPYRQG8M/PaHJJatSUkVhQ1GQjxUIWNspGclkqCwsrpfwHSjb2s0XJglKalcXY0RRmEsklCaPGxCzmgjw256uv+f1GnDr1nvfcnvc55+0k8RcZwVtcXC5g5TL3+3AQR8v+jPHSbXjZBHZaCPbjHPpLhzFUvqd4jXksFKIXSxGsqq7r8QjXcQiv8AQXsBqT+NkkrWgVGECnzvP4gWl8wXd8azXa0IuD3XiH2zhQHfvK9wETeIM9hfRBg2AHzuM0PmKqEvtaxYcKzQw24QROgiRnkzzMn7KYbvmUZK5l30qyVxJJdia5n2Ss7EtLkqeq0akkM0muVtxvEp9hrAi6Wey/L99cPesMDmMW93pNYRybcRzrcAWjVfAaBsunRtk1hQWsaRYMW1rj+oq1dV6sResqMIs7CLYXy4Pl21oLNVlPm+61ym3ZhSM4Vgt1GY/x/F8/00TpxiLwxv/+xkbutuH2kl+sfsMdhn3ojgAAAABJRU5ErkJggg==","aspect":1.0},"1184":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAABDklEQVR42o3RvyvFYRTH8ReuUhYhTAzkRxZFkfxIJkpZ72az8yfYjTaDshKbf4BMbBIyGRgkSpR0LEfp9r33OvV0ns457+c5n3NEhBpnLSImquUbVbcBLKQvtFJBbCqBvvRLaMUzjurBQ5hDO0YSfMJbJVxL73BE7EbEZrWaUg3Nw5hBS7Z/V1nQEBFF4E5q/8RX6j3G3t+iommXMYZtTGMe9/mYevASbrH/J3ae7Y8XTXsF/RjFJD6wjmZ0ohuzaMMpXvBYynUMZdFD+vZs8xUdCXXlvQdNeC9az1ZEnEXEasYGImIjIg4iYqrWqq5xku0v4jt/7MVlaq+7qjKWE3zHBQ5x9R/41wZxUy35A3dFucjXJIFzAAAAAElFTkSuQmCC","aspect":1.0},"225088":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAAPCAYAAADQ4S5JAAABHElEQVR42oXRz0rUURwF8I81YK1aZAutwI2lopIFMoSbfAH/PIAPIBE+SSufYQQhcaXLNgOJLWajIglCuxYFmrgQkeNi7sSvYQYPHO7l3O/3e889VxI9ONlHN5AE6niN53iM88IhPEMTO1DDGFbxF0c4RAvTeIo3WMYLbEiylORbkk/9bCTZTrKbpF7DZZk+ikUc41Qbr/AWN/iN/c4bPuA93uEWv/CnFD7BWbHarF47m2QvbfxIsp5kPslE1V6310aSqyRfKtpYoSRq/sc1BjGMjxgpaX3F506s3XiISaxgHI+w1znsbjjEAU7wHTN4iZ//KnpkPl7ZryXZKoFI4kEPSydlrWMeU5jrZ6mKhcKB8rH3NrTQwAU2O+IdfZDqz3Mc7RIAAAAASUVORK5CYII=","aspect":0.8},"136108":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABa0lEQVR42pXSz4vNYRQG8M+dSOTHhixQLIws/KhRbjJZWKAoZUV2ZkezIX+C7OxslbLQpJRmQUoWFhaSrIYbkhkzGT+yEZkem3PrO9O9Lm89dc7pPM857/O+rST6nHFsxTc8w2SvpmV9yCdxGjPYiUN4j5dLG4f6COzAGkzgbm0y+j8b/MAGHMA6rMDnQQLDeFXxHH7jLIIpLPQSaCU5gmPYg19Yi5XYVjG8xifMVr5Qxj4Yqkkz6OAD2iXwEB9rqxfYghNo4Sum8by15BlHcLPUv5QHc3iLTfiJM38zcX2hXfksVmOs4qlBr7AZy7EK87hcq49iI74P+gftMuxJeXMRR2t6p/rPLWIk6WI4yZskV5LsTXIvyXySd0muVW0yyaMGZ5HAjST3kxxv1A4m2d/ILySZTnKpKbArydUknSTnm+o9sD3JrSRPk4x1BcaTPE5yfQC5i91J7iS5nWSfutupfyR3MZLkcBJ/ADaNP23/3CPOAAAAAElFTkSuQmCC","aspect":1.0},"2212":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA0AAAAPCAYAAAA/I0V3AAABHUlEQVR4nJXRP0vVcRQG8I+3C5JBIElOtd0huYQOlq73HagN4ebUW2hq7Q24ODrVGxAiocWhpTFwcRQH/6QSVpbwOHSu/LjdK3Tg8OV7nvNwnuecsSRGxCqCd4NAe0jzPJbxCD/wAOvNhrGBSSt4gVNsV+05JvHqpitJP9eSfEzyJslso76YZDPJ+yQvk9zIe4slnOEQV3iGVvk6wBo6mGqjhy4usY8nRejiWxGO8QUz6LTxCT8xXpOuysdDfMcW9krRfez05X3GAh7jHu7gbklrYao2/QdzfdJrPK3GX1XrlYLz+l/Uu9vcXjN7ST4k2UjSTTLfxIcdV/lcqk1+HQRbI0gwUZv7J24jjWP6f0kn+D0MGOWJv7c5GgZcA9o2hawa+jkwAAAAAElFTkSuQmCC","aspect":0.8666666666666667},"5143":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA0AAAAQCAYAAADNo/U5AAAA/klEQVR4nJXQvyvEcRzH8ced6yJJUmx+LBQpg2SxmdWVVRarf8NfYLAabjMShlsvIoNkcYOS5XSFDER9DN7q7tvd5d717v3r83z1/rxzKSVNthAx4VYHKzTlu1EXMY5T3OGyE7SDSVzhKfJZTHSD1rCPk6bZBkpYRQPrmEY5jzl8YjQjOBWijVjzMd4sFaJxjC0sYhAfoXoecyhjHsW/9Q7iAMvYxgUOUcn+B3KZk29iDzWc4QUDGMMrZlAttGq4xwOuUcVw9GsRq6hloVxAFRy1Ww3ymXoEX6h3AtpB73gL8N9Qv9+Tf/cCFdGHoV6gOm7w3A2SUsr6Sptei/8AFEpdx78U/eIAAAAASUVORK5CYII=","aspect":0.8125},"69230":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAAQCAYAAAAiYZ4HAAABMklEQVR42n3SP0uWURzG8U96L2XQP1rcNISIgvIZEnSRxpY2h9oafA29jpaimkSICBJEFwUdHFt0KSjH1KJCTSIouFp+D93Po3TB4fz5netc38M5p5J0MIN9fMcT/3QVUxjFAOYbjOEuzuMIf/C8DHdwH5fwGxsNvuEZJtHBcCvhXM1f4wc+NlipdgbjhdXVPr5iAwvQVOEWJor1Gh7iQuGOFFqPYRBDNX5QB1zGlVq73o0cqP4tFmu8h3W8wrtCfNo1NC3eXWxjFY9q7Sxu4mV/AnzBDk633gAOWnt6EtaKv4M5XKyEzbZBknabTDKf5FeSgySP++o9CfATnwrvEO/1q+WeTvKmTu5qL8lcO6Ef6XaS2SSfk2wluZfkxv8MkowlWU7y4oTasTvAByzVzz2mv37tzkodBJpXAAAAAElFTkSuQmCC","aspect":0.75},"1813":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAALCAYAAACgR9dcAAAA90lEQVR4nJXSO0qDURAF4C8hikoK32AhgpXEqEuwsHEL2rsBwSKgbsMduAQ7dyAI1mKhNr5Q8IUaHYvMr+EnFh4Y5jL3zMyZe6cSEUrYxymauEKgjjfcolUQq6XEXayiD9dJfsQTxrCMpR92RHTbRkQclmKFrUTERXes3HkYX+U5Ek847+5cTp5Kyb0wm8WbRaCWfhMTWMECdtCPj+QMYhoNrGMRx5WI2MI2DrLQOI5SxU2qm0jZo+lncFfDJy6x9ofcXmihUcVr2n9wj+ca2ilrLy8eMIS7lD2n8991naUZwTxUcsOKxDZeMIB3v/Oe5XlS5xHh5BteQ2Vd8iMBOgAAAABJRU5ErkJggg==","aspect":1.3636363636363635},"7":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAMCAYAAABr5z2BAAABG0lEQVR4nIXSPSjFYRTH8c+9l1lksCAyKDYZlIGSTF7SzSCDWGSWgdEkq9Fmu2YliqRYXGS/i7e7eYnBLT2G+9z6k3udOp3OOc/zfc759aRCCGrYEJqxV+1A6g/AHCbREPNG3OMW6/8BRrCKFxwjjy9MoA8FLP8ghBCSfhJCWPlVq3g2hHAYQlhP1pMTbKAXu6jHKNpRiuPn0YpBHGA7ucIsZpBDG/qRxmmMw/jEDsbQgmmxWdk9xHwBzxjHFjaxFrVYxBkyWEoCOlDEFC4x/0vsPPbjy614iHekkY2NJ3Ti0N+2g48If0VTBdAVR3qPaxSqAOAC3crCZiqADO6UlX/EUQ3AFd6UNSphoA43yj+tGGMty6EH13Hi828UIHpCuOotBwAAAABJRU5ErkJggg==","aspect":1.3333333333333333},"7088":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAAOCAYAAAAbvf3sAAABCklEQVR4nI3SvUrcURAF8N/+3SewjKSwEKyCiNoIEWIhvoGQSoQ0QfAF0tqLlWUkjYX4BAYsFNHGUkQLUQjxAxtBiOCxcBaWZYUMXO58n5lzbyuJHlnBOE6x2hts8BUzZU/gA37iHutducuYbfAJ38s5UvcuNvBU9jzmMNRgG4NYwg3aWMC3Sv6MRZxjUxJJfiT5VfqXJH+TbCWZTDKf5DDJdBJNdTnAdOm/cdx1D1b3/c7SnZn/1FhwiOfSh3HR2bzdxcJdsRVM4RaX+IizfgV7hTCKyWJoCP+w00lqdT3cWCUPFEPXWCvE434IJ3UUwh2O9EjT6yh5wUO/wHsFN96+xn8XXOGxX+AVsz1d2CzMdJ4AAAAASUVORK5CYII=","aspect":0.8571428571428571},"28978":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAYAAAAmlE46AAABdklEQVR42m3STYjOYRQF8N9Mb/kqCwuyNuUrEyWfm4ntKCWRlUlKTUnZWltZsZA0CyYL+ZiiYTNmoRSZwmZqioXyrsywEEk4Nvc//t5x6um53c557j33uX1JtLAXmzCE1fiB95jDWJsoiSTbklxLMpOkm2Q2fzGT5G3lzhefJENJHiSZS3IpyZYkA0keJ7lSxD1JHiaZTzKRRAff8RNP8RKz1cwGfKn4OW5X/Ambm1a3J7mQ5FaSk5W7keR6xaNJHiU51rTaqVdeYzl24CIOYX1VHMNOvMGr3uE0ZzDJeJJvreEsJLncw1sibM50SzjxP06/pdhdf9hgGfb3knqFp3ATK1q5tThXPhfR19qcMzha23IXR/ALkzhYRa5iqi08jgGsxJ2a3jTe4XQJh6vAFCb7y9NZDKLbGnlfy+tHfMUBHIYOXuA+RrAKG7GAdViDUWzFPszjWa/H4XrxBH7XAqh2u1XgXt3/CBuMYFd5/owPeFJDWsQfN0swUYmajhUAAAAASUVORK5CYII=","aspect":0.875},"3811":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAABV0lEQVR4nI3TPUiVYRQH8J8vN8WPhATvFTSRArVUjEqioKXuIBStNhQY6uza3KSrq1tz4mDRcqGlLYhMiYooirqG0K2kS6XgbXiPdBFf8EzPA+f/cf7neRpqtZqMuoMCaniFlf0NDRngWYzhMxL04Tnm6puSDNUiPuBFEDxGNwYPAz6BFpzCNIZRxbXDgN9iEznsBtEfvKtvymWA34RiIx5IAzuL5vqm/YFdQRlHw3IFW7iBHtw8SHk0mK+iFd+DIIl7FY9wGkewWq+8gHbpOtqwjX7M4BfuoxNd+IJPeJjgEvIRUjfuYQLreBozP0ET5uNcQDEJe/3YwHksBmgSP3E8XP3FdVwOwo5cgMoYwDJ+41iM8CNU8mF/QLquXlQTvMRrnJHu8xwu4BtK2MEQPmIp0j+J8l5gI7iI22Gv5P87HsdUuPkq3f173M36GAfVrUi7gmdY+wdt/lzAFQDKxQAAAABJRU5ErkJggg==","aspect":1.0},"541132":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAMCAYAAAC9QufkAAABJ0lEQVR42oXSP0jVURwF8I/5Cg3xtZVLSCJILk5aU4tLS5N/INoE997SJDo1Nopba/iGwKWGIAKXwkANQwgDh0QHeS0tYZwG74PHr/fowOFe7v2eL997zu1LooJnmMYw3uET3uuCWsd+HpO4iwmM4BruYBQve4nvY6EIf2KsnB/jOmbxDdvdxI/QjwYGMIeHmMEJ6liuiiUZT7KVpJFEBxtJzpKcJDkoXE3yJMlUEjUM4io+Vp70ArdxBX/wGGvl7jXWa9gvzt6qiCfKWsdFaXBe6vfQao/YTPK8MvZSkp1c4leS3SSznTVtwzaxglMMYRHj+I63JbJmyf0ftw/xCg9wAzdLZD/Qwmds9Mr5S+EUnuJeybeFI3z93w+DvtLkdzHnA97ogb8FbZXpF41ragAAAABJRU5ErkJggg==","aspect":1.25},"1930":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAAQCAYAAAAiYZ4HAAABFUlEQVR42oXSr0veURQG8M+rpgWNsjZ/rmiw6MLSDMOgW3DBOLBZ/FMsJnFlxpkUTMKEhQVtKvLCkNnHC0OWZI/lKtevX/HC4Z5fzz3nOfd0kmg5k+XuNgMDDfsD5jGODs7wDT+fAkxgGS+LPYzTGtDXAByjV9k9XNQJTcASXlf2CD5i+s7RqUh/xhiGsIDfOCiP/sJuk8MMrvEF+0X/j/f410b6Dz6VCZ3iRRnvEL7fZyV5m2QjyWHaz02SvSRrSfSVKjN4VVU7wWXR+zGKObyR5E4Wk2wnOU+ykmQ1STfJ1yrnAYe9QnIasxjEX2w+GHyNLrJV9b/ejA+0LN4R3pVfPn5u+WAHU7jCj0fRlpYkGX/C7xafC8h/CkPgNgAAAABJRU5ErkJggg==","aspect":0.75},"136472":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABAAAAARCAYAAADUryzEAAABVUlEQVR4nMXSO0ucYRAF4Gc/N96yogsGL0iKQLygxEIxXYr0KVJoYWFj4R/If0mVgF0srROiooKNBu8sCsGEJJAorNqIBtfiG3FZstnS07yXmffMmfdMplQqKUN/rK1oQAuKOMNDrKlAtmz/CuPoQn3cDeMUe3iEYxxhDp/LCWYwiUvk8RMnGMMF9pGgDX2h7BqLCZ7jNQYiaRid+BsV/wTxY3RgE72YvlXQgxf4gm58xVM0IhfJzUF6gRHsoF1UfBI9F1AXlXORkIve80H4AL9CVQcGkzgUI7EQqg6wjXN8xyd8w++IZUPNbhZb2I3e3+Mwzkd4E4/eYSU+sA7PsH7bwgY+BPMEXuIKH6NSIvX/LGJT8SfL5Ta+DSWjyGA27rvcoYj5aHlVaq1MxSRWYgk/pDPyTyT/e40m6dBURS2Cmrh/gmyN+ILU0qqo5cJQEBSqJdwAhGxR1WcVA9QAAAAASUVORK5CYII=","aspect":0.9411764705882353},"212":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAsAAAAPCAYAAAAyPTUwAAAA10lEQVR4nL3SPUpDYRCF4eeaK9qISMDOLWih4E+lTao0aewkheAaBFfgClyDSRVERCwsBEELTaUuwEYUJKQwVcbC+2G4BEnlgYHhzMsMM0wWEUqqYxUD3OA2FbIReBc7WMQGhrjAO44gxwqOi/wZp+jhE3fYxgvOc1RxjS4uiylreEWriH0siYhxcRIRzbI/Vd7uL/0/POPnOhPB85ieFH7DR9lMow7x6PfOqXtSE3mCAwfYQwVzhbeAdcyiPfobW1hGAzX0cYV7nOEpG/N1DWziCx08pMI3rTNRFUqCJ7cAAAAASUVORK5CYII=","aspect":0.7333333333333333},"149":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAsAAAAPCAYAAAAyPTUwAAAA6ElEQVR4nI3RsUoDQRDG8d+dZ8RCEERRLKy0ihapBVvBShB8DhsrX8zGwgewsRS00DZphCMGvbG4CTmvCA4sOzP73/lmdouIkDbCEFsY4wATPOMRSgu7whSv2MMOznGDS6gSvMZnVjnGbl7cwFmq1vPKQ9zjJ+Xf8IEBXtBgv8IhNvGEU2zjNqXfcZcd1FVKTVJhkNVhNdfDfKgSaygyLjBL/zvn0IX/bcvg6Cf68FKlEuva/uZxk36jHfgPXGk/QPpd+Vkfri2ea6WjAl99eJwQ7dNF52zahUWEiDjJXUQc5T6KiItO3i9u5k7Cee5I0QAAAABJRU5ErkJggg==","aspect":0.7333333333333333},"2598":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAICAYAAAAm06XyAAAA1UlEQVR4nG3QLUuEURDF8Z/rYhabJj+CQdCyUUStGjUJNrMghjWsVZRtfgbDgkHBJL5Uo2AwaRHElyDCcgzeB9aHPTBh7pk53P9IYqB2a/2wWknSS9IeSQIbWMATpv1p3X+1sFbmxnDYLMYsXrGHA+ygj080MIofvOMFjzhuYq6Y2yWohxk84A7fuC1eB/c4BUk2k3RrXJ0hrFtJLpO0qrcGTkp6pWVMFEZYRBeT2MdVNVgxf+GofH21BPQxj6mCdYGbwQtWy+dYwhnG8YwPvOG6vlTpFwFohKLkCujxAAAAAElFTkSuQmCC","aspect":1.875},"9":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA0AAAAQCAYAAADNo/U5AAABNUlEQVR42n3Sv0vVYRQG8M8VMUWhwaHBQAdTQ3QKFCQVKQt1EKJ/pX/Avd1BNFoiwcVBRC4IFoQN/qRoDUIIBBcRETot5wsvl3s98C7nPM97znmeU4sILeI5Al8aC+1NwCOYwjxqeIL1ElBr6PQSE3iAC3TiMS6xjdOSNIgl9OAKR/hafPQK/7CHvYq0ggHsY63Fju8wht02PMWz/Olc6/iR2Omq0xuM5g6fcdxAWMwR/6JeCjGJ1ynCL2xkfgXdOMGHZuqN4EXKfYcO3GALn5pJPpngvhy3N/OH2EkLVqGt6HKdfkjZq+jGQ/xpdhFnGMIcfuZIj1IcJUlEVG88IjYjYiciJor824j4GBHvq1zZ6TSX7k/foAvD6c/3VrcHy1jADH7nOR2gfh8JZlP+29zvW1n8D1IJfme1Qk2zAAAAAElFTkSuQmCC","aspect":0.8125},"7066":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAPCAYAAADUFP50AAABH0lEQVR42o3RP0vbURTG8U/Mb6mkpJaiEQqKS1062DgEfAXODrplcRBx8IU4uLi5SF+A6Fhcg4tt6VKqc4VSHEQ0tNXmuJxACD+JBy73nsvz5Tl/RISSsx0RpxGxnPlSRBxHRKuvKZTHK7SwhWr+1TDRFzwFPuS9iFX8w4tBwVPgFS7wCR/QxM/ngG8TPMA9Fp7rWMM4zvA/e5vBzSgwUMn3V+yjgc4osIq/A3lnWDAItlDPiTbToY0feI1bdPEZKhEB61hBLye6iGl8w3UCRcJfsFeJiDY2spw/OE/nMdxlNXW8wXz2vlNgFlM4LOtlKDaxhrmxdOkO76kk3mMyB/eryObPsYvfJdOt5Hp6eJnaywJHueAG3o0AT/AR3x8Bc6hpTl886pQAAAAASUVORK5CYII=","aspect":0.9333333333333333},"3908":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAYAAAAmlE46AAAA9ElEQVR4nJXTvSvFYRTA8Q/uYjFQIhYW8pKr7sQgiUEG2Sw2w/0DjHb5C7xk9w/YmXTLcLNapO4oGXTLcgy/n9LteX449SznPN/zfkSEzKtX2PRLSwNHOMvYs+AcxjCBZupDLaFbwAauMYLZv0ZcxysucYJBHP4G1rGNgR+6Z2z2gn0RAasYxS4O8Ij70sEkVnCOG9xR1LiPHQxjCB9oKzq6WELT2MIU9nBbQ7f0clFm0cQaxvGp6O4VTrGEeXS/U+2VYyzjHS2peWY2oxERnYho5zYnNUd4wBM6GXsWhJcqMLdy8Kbo8L8jtko4LRWnM1N1Vl8BwalL1fnYeQAAAABJRU5ErkJggg==","aspect":0.875},"2736":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAYAAAAmlE46AAABdUlEQVR42nXSTYiPURQG8N/wFjElEsqCmEKZfBZJ2U6iFLFRsxELGzYs7OysrdkICx9LUrbCNEosaEJjijI+MqOGyZ/Hwn3N7Y+nTu89p+fc+7znPJIoMZjkcJWvq879SY4k6WtrjRmsxVFsxGWcxEfcKOfFuPeHXd0qycMkb5PcSfI5yUiS20k6SU7V3PrFY5iLOViPBSXgA7ZjCx7BrKpxCiNF3uyqPr/U32Hyf1L3JRnOb3TK91OS8128vxolOZ5kMjN4kmRbN6+V2l9JC77ie8l/4ocu9CTZg804W1ZxEa9xBUuwAw0OleEM4G6DVRjELSwvEz2Ha9VwDmArVuIgXjUYxzRWlCl/KWZosbDI7sVqvMFog8d4hv14gBdYgzP4Vl4aRx92YRT3GzzHdZzGRMkXYXdpnML7crHWAK1zrmIDNmEZxtDB0rL0lLiJC/8ywInizeEkE0mmk4wluZRkb83tSdK9op3lv3oxD0N4iac16Rdk2Cvki3uFcwAAAABJRU5ErkJggg==","aspect":0.875},"90482":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAARCAYAAADpPU2iAAABIklEQVR42o3STSvmURgG8B9JTMkGU1ZqRtl4iI0yG+lZoWxG+QyymLL1OSx8gYmN/YyZKISsvXwCMt6KEpp7NvfD3zN/5apT55y767rOfZ1bRChZg2/ca/Q/JjGH2ZJaKeEWFQy/h1BBZ+6HMVJPaIgIGMc0xnBfUP+FVqxjEZqysI5mXCDQjXMs5/7q2aIkid6I+B0RK+9J6TOq6EJHPvU1Cuxqqu7GC/Yi4kdEjJY5zKfDcZ5vsInT/BvFpifwhH1c4gwfM/Z7DNQTBjOJCtpSuQ1f8JgCX7HaiN60/4sP2MEMvuEwRbfRjr4mtGAD1+gpuB7hDn/wMyegufbTNSxhCFtowCecYKG+hxpWMv9JPORofC+bpSL6MZUztIaDYvEfuy+rQux3FHgAAAAASUVORK5CYII=","aspect":0.7058823529411765},"4450":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAAQCAYAAAAiYZ4HAAABE0lEQVR42o3RyyrFQRwH8M9xT1E6UiJZnCyUkKxQrJQspLyHhYVnkI0H8AAWspCdXMpOcl3JRm5JKZF0yFiYf6bjKL+axXwv8535Ti6EMIkJ3KISu9jxPYXINaIW5xUI2MJRBLv9zCD6cYczXFVhIxGMoj3ZV+IdyxlQkZCL8bSTBLtHMxYipyoR92IYn5hGE4roQyf2cZglzOEYNXjDGlZjEU/Yw2GaANdYwmyCdeEKl7gofUMReYwkWB7VeMmANGEbA5hBD1rQilecZqJcCCHxGMMQpmK961jBZrkE+MBjrPM1fuhNKig1jKMedehAW1z1OCh3payZGTRgvpQsTYBzPMd2/McAD9H0e0IIf61COfwL7zFih8ZEq/4AAAAASUVORK5CYII=","aspect":0.75},"2878":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAARCAYAAADpPU2iAAABUklEQVR42n3SPUjWYRQF8N/7kpSTQUEktFQ4NDkILn0NFrRE0CK0RVNFa6BBDW1tLUHQ3lRQEEEQQUQIImIQFNokZIOYIWQWnIbuH/69vXbhGZ57zrnfnST62FEcwAaetoEdPcRzGMcwtvC8N1IjGMFFnMBnPMM7zPyTO8mRJI+SLCa5mUSS8SSfkswXNlV+klxNspTkcuNMcj5/7EsF+lWciS5OV3OvWonXq6QpHMZ9HMREF7vxEe9bgv1F3FP/b/iJ75I8SLKcZLJV0qkkX5N8SDKXZDPJyyRjXTxEBxdwpiLuwhD2Yg13cAWznVrcdZyt1G9q3NdwF7d6x9qezJMkC0lWakqPk5xscf4SNO9YkhclWK3+phu8s80tTeIGFjCAfTgOXf1tvRrfWTs6hNF+x9fYUJGG8Rr3MP8/wSqWMIhl3G6A7XqAS/iBRbxtnL8B/8sC5vEdmeUAAAAASUVORK5CYII=","aspect":0.7058823529411765},"2202":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAQCAYAAAAmlE46AAABSElEQVR4nIXTv0vWURQG8I+mIKKpk/gmUgT+GBUxXYREhGgoJILQUcFVcXDzn3D1H3BUAgNFcXIRCwd1ajBIogaljCI4Dh7h9etrXjjce597nvM8l3uuiFAhZiJiOyLWI2K6Uk6122MOQ/iCczzC62JSkTiAZ/iISbzFBcaKxJrCvirjvAzbq+DqlmI1mvCwDOvF4/sUO9LqE3SiFYM4yAL7lRTn8RI/0YaeVG/M9UKSbxBHMYI+1KEWXWhBfeZ1Yxbj11an8AYbeJGFWvOsIUnHGfAKxzX4m+AFvrp6v+5MOsEZvuEB1vAUnVURcW17BZ9TqT0tHubcjF84xWL5HXtTcRcl/MaPVPqEfzjCcwyXE8exmuRSVj5J4ndXTbGVhfuh2LwTEfEhIoYjYjki3iW+dF+TH+I9dlL1T+KbiuOObyUiRv5z5hINPrxyjxwgOgAAAABJRU5ErkJggg==","aspect":0.875},"399":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAsAAAAPCAYAAAAyPTUwAAABFElEQVR4nI3SsUvWURjF8Y8viigozRGCICI4KJRGNETo7KiIODq7uTgJLu6+IPUXFK0RDlKLIIWDTiIOLjkIBQqVIXEcfvcHP+Md/MLD5Xk4XM65z+1KAtN4ghE8Ri9usY93Cl1JprCKfhwX0SUmy+wcGyDJZpIPSWaSaNTTJAtJdpPMJdHCBE6w5z6HxcIvPIcWrtCnMxMIftTisxJuvYN4sQQ+rQPCDsbwG//K2YNBvMH7OmBdKyVoklwnaSeZb4aub26yi3Ec4Bt+4m3TRpMlzGK09I/wEWudxP+zhRm0HyKGT/jSXZopDKves7mcV1jGAD7X4kG8xgv8LbM/qoXdYBtfmzZe4hmGVJ/pu2phFziCO62kjujd8CM2AAAAAElFTkSuQmCC","aspect":0.7333333333333333},"5145":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAkAAAARCAYAAAAPFIbmAAABBElEQVR42n3RMSjFURTH8c97/TeDl8FgUJQQZaAsBqW3WekNirKbjFajbAZlVuptDFJSilLyFnqeGGRjoBQLx3L/+veSU7fbPX3vOb/fOaWIUIhJ9OEWV3kyS/diAkrowjuecYedDFUs4wOnuEcFwxhBK8N8ArZRL7SuYgEzZYzhoQ2AI9ygp4wGhjDXBk1jFK+liJjCenJVRxMDCXrDWimNYDw5nEi/L3GOPTRERPGsRsRFRKwU8+U2HU1cp0q/0Q59oh+9/0GdqdJ3MZkLX0pD7U7AEx7RwlYu7jD+joNceC3NZSPtDs6wiS/UMgympe5iv/B+wSwqGY6T9dz2SVEzOn4AATl9Gahc1+MAAAAASUVORK5CYII=","aspect":0.5294117647058824},"50000":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAABYElEQVR42oXTwUtUURTH8c+MGk4hJAS5CGsREUrCoNiqCIYKqU0I0kIi2gVuW7X3TxBcDeI2AiWTiNpUFNEi2uRaG6ggQhCyyE6b8+TxGPEHl8u7937fOfec361FhIpu4xSO4w/+4SOeVA/WSvAlzGIQPfiLXfRhAFtYwbMC6M35Jmawhxf4hLe5N4HLuII72MY7EBEioh0RHyLiRn53G1MRsRYRixFxNiLUMY0zeIU1B2sdjzCGJtRxEaex6HC1sVmGz2MjR1nzWECrsv4GJwr4N3a6RBnEfSzhIa7m+h6+FdXuYLIL/BhTeaVbaGAoq98pIm+mIe5W4OdYzf72YhgPMIKfBbyOr1n1qhay779wMrvSwJcC/oxlHM3DzRK8gdfpsGs5X0j77jusjWO4lxudTHcrIx6pZNTC01rlYVxPf4/iR95zGy+zNuMZ4Dvmal1eFZzLFPuzr2VN50/e/wcY5XytPPBTZAAAAABJRU5ErkJggg==","aspect":1.0},"120347":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAARCAYAAAACCvahAAABnElEQVR42nXTS4jOYRQG8N9M7hqSXGqWgzQLRNKYhWwsRKNYko2VxZRSFiysJEkWspFiJ8SGJqSMsqChXCZDVjIZJbkMNVKPzfmmmc/n1On/P+d9nnPec3nbkviPrMZi/MHjVoC2FuTd2IaOsifwA2MYxKMGcEYT8SQ24B2eYTbmY1H5l1ewIZCkoUeSfEsylGTHFH9DTyT5kOR8khVJtFfGXvRhQd3mY4sSJ+p8XekkeW8dXMVPrGwidmMhBvASXQ1yT2W9huMF3tlE7sJcXML1CtbXXo2Yhbt4jRvYiD1TyD117QHcq/8l7RV1HHMKeBvfsbnsTViLV1OCjWNpO4bxCQexCiN4UHV3VzPn4UkR+6v+0cYYjiZ5k+Rs2b1JHia5mOROklPl35/keZJjSabN+XCS4fp2J7mZ5EuSF0kOJOlLMpjkcpI1SaZt2Gl0Yh9+1Rpuxyi+Ygve4kw1dnLODTmE99hapKf1KGbW8lxpEFvttiL04zOW1TQ6q0n3pyFb7PCuJGP5Vy40Y1tlHsE5rK8SOvAbt5qBfwHegg6JQIS55gAAAABJRU5ErkJggg==","aspect":0.8823529411764706},"1170":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA0AAAAOCAYAAAD0f5bSAAABEklEQVR4nH3SvSsGUBTH8Y+XHoNISYkySqQkk0EZZGWwMMnAv6KsdgMpDEZRMhgwKLEYEGWQDPJS3jqG5zzi6cmp26/fuX3PveeeWxURymIUg+jAI/awmXsTWK8tJzCNThyhC22Zb0MPHqvLgH60Yg1zmMcLhnLdYLscKuA1wYHUAqrxgDNpfscBdtGLZczgCoeoQWMlCBZwkj3c5COs4hnDUHqIRdTjPKt1owEtmMQsRvK6F7UYz40nNOM6C70h0IQvbKEddyJCRCxFxEZEjKafSD+V/s8q9bSSep96ibtfp/6JErST2pz6nlfb/w8aRh0+0p8qzqvvP2gMt4r/jOKcPlUeyU8yFGdTikKeelwJ+gazaGIA3N2FJQAAAABJRU5ErkJggg==","aspect":0.9285714285714286},"20000":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAPCAYAAAA71pVKAAABOElEQVR42o3STUvUURQG8N/UGPjSJkkMF4JML7QSDEkUzIUI4dIWLVyE38cPIbiICNq4cuFGA0kaDNIwBV0JMSCWhkZ52pzRvyPZPHA4l/uc595zn3tKETGGcbTiD365QKkhw2+cYLWMXtxFN/Yz30YNbVl4H5Xk13GMWikiJHkTX/AYG3nLME7Rjxf4gLfJVcu5+Fpo6w6e4CdWcu8RvuEdqvXCckE0gml04Cxb3kyuD3tYK9RfEo9iCPP4mG2+TOF3zGhAUdyDwHYWt6YxO9nJw+vEb/Jtz/PLbuF1uvs0uUoefkW8lI63owWfsFXgBzLOxSKimZiNiN2IWIyIqfr+Df/HKzzDZxxhImehKfGDzHNYTuM6G9/8LxynFyPowg8cNnvzQn7XIO7hfZqpPtvNYBIHhZH1F/VxdJiv6W9XAAAAAElFTkSuQmCC","aspect":1.0},"4464":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAQCAYAAADJViUEAAABZUlEQVR42n3TO2tVQRQF4O8eHxB8gEFQm1spiOAjIaCChalEBLXTwv9i4a/QRmwsFG0SAhaKpAhEVHyhxkJUCGijBnyQQpaF+8ghnuuGYZjZe62Z2WvNIImeOIA92Ih1eI2Ha4sGPeDbmMRjLONT7TdYxJ22cH0HdALXsYormMW3OnUvJnASm3ELJJFkX5K5/Imrtdc3Lia5lmQqiaZOnS7WB7hhdNys659q36Fd4APe/Qf8Ei8wbMFTOFjJH3jVKd7fQ/Ad23CswQZsr8SwGqNID5Vs3ZjADvxqqqNfK3G4indjF77gWQd4AWexCT8bPP/besZwGueLaHWNlOcwjrd40ur8FO8rMVYmGVZuvHoyjSN1m4WuzpJcSrKcZCbJQpLPSZZqdONyi+k6bBY7S4HJ6ujW8jasYKbc9489F2s+Xu9Tvl7CR8zjHt70gVuCFWzBUTzCHO73OWYw4kvCmZLx7qiC37KoqeOkShu1AAAAAElFTkSuQmCC","aspect":0.9375},"3206":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAAwAAAANCAYAAACdKY9CAAAA+ElEQVR4nHXRvyvFURjH8ZebsjJZZFAGWaibUhYLme7mD2AyWs1IGUwyKJnMsjBYSe7dpPwHfg1+xKL0MdzvV9cXnzqd8zw97+fznHMkkWQzyXJxrq7VJItlXNPWPF79rSaGyqAEnnH7D9CDwSrwiol/gC58VoEDzGC/UjyBWdyUie5i38EAhjGFD4yhgT7sfreovMhKkq0k52nrKslcZ03pUC9GauAF93jEA45/DFmQa0mekuwlqRe5pSSnSSY7HWrFxcaxjQW0il4tvGG606CGXvTjqPJCTVxgFGudwDvucOm3NnBduByi3o0znPxRXGpd++NG0PoCBZqXJU+tj5oAAAAASUVORK5CYII=","aspect":0.9230769230769231},"1221":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABEAAAAgCAYAAAD0S5PyAAACOUlEQVR42pWVT4hNURzHP+7MPIMxGyPRW5KEmsJO6b2NjUh2Ymc5S3tZWUk2FrPxJ2pSGimRBTaaZxrUCCXGKHqap8gzjPdmfC18r47rnvu8X91O5/v93e/5nnvP/V4kUXCdlHSvQw8x4oCkmqRP+l2XJFW7ETmjeF2RtKNIZLmkSTc3fUNd0pykcUkXzC1IOpEnslnSZTddlzQkaaek75LmzSPpSOBqX1bklomzwQpbJLXtajDAK+6dDEVGDE5k9rpC0ntJnyX1ZrjjvmckFakZWJ9p3GqRVs7DLNvlE0kkwBrgMVDn71oAmkAPMJPh3gE3gWGABFgNzPFv/QQEtIBvOfxbj6UE6APmya8eO/qRwzWARaCdAB+AckSg347yuGHvRAnwAtgFDGYa+4BVEYcV4JBFSIBZj5UckZURkU0eH6YibQPbcyz3Aks5Iil2MRUpGVib0xwuEtZXj3cA0oMjSdOZA1WR1JD0JedLn5K0lH4OKThmcCho3OYjX88IHPai91Mssa1Ttn43sNzvrTQzWznq8dwfJFhh3CukbvbaXUNSyVjJ85exUNqdiYOq57NBz3lj1aJ4TKsciEyZW+f5o04Ze8yNVyWd9uded+pPOzb2/E9QjwaO6k62tA5288uo+6anDup2zqsm+4pjWTHgvFkEHkR6oyJv0sDxeZkBRrsVee1DtsHzZ0AtJhJ7Jhsl3fZzaUnaX/Qvjjl55cQDeA7coKCSAm4C+Ahco0Mtk1TEDwTZEa1fQbn5D6Duh7wAAAAASUVORK5CYII=","aspect":0.53125},"1198":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACUAAAAbCAYAAAD77kbeAAADF0lEQVR42q2XvU9UQRTFf/tYYBEWWMEooGgwIkaNNhYmRhMrGqOFhYm1iXbGAmOsLfwDbLCytySaWGqijUYbNCEYjLiwonwILuyyH2PhGTNZd96+t3qTl/s2O3fmvDPn3juTMMYQwZLADeA8kAAqQLvzXxIoAgWgE+gB8kBOvh+YASaBuUaLJSKC6gYWgR1AWSCasXPA8ygMRLENffWI2FgE3gFvgRKwABhgQCylgMPAKWDQmacYaTVjTNRnxvy2SWPMkYgxGWPMlOLyxphjUeICYRsGzoRgzwBDen8GfIjI8CpwD1gBtoHWkLEngDbgD6g7wEPgoCegF1jT+0pMHb0CljXHLs+YAWAKuO+COgmMAV2eoKq0VG5S4KUGGm4B9gJHXVAb8jlPUA/Qp0m7YgJqd+bNh4Cu2t0IhNLudcETlAfmaz4gqgVAtoaxWhvUuBEgGagQvtSf/b56phQvNaGpEnC2AVNZR69lu33r8n2eoD1itKIaFMc6nR045BljM3veFd5n+YvyPyTqNWAUuCl6PzntJc72zYrpcS28DGzpQzPAdY2dc0Fl5C8A+/U7JYG+VnsA+NZE5hUcLV3WbpQcBsfVvv5iaqf8beCpp7BdAdLKkji2JU0CPADu1hkzCVyzLSmo0dJ7z8RPRHlHE0wlVDgJacbT8gdcUCkxsOoJyqlspNUu4phNkKoaeD2bkt/tbt+oACY8QfNOi8jHBFUWU4E+aqnOmO/S2bZlqhs4DnwNmXhMfjakwBKS7vv0vuAZsy0mK5apdWkqCOlNVadlbDSRfUXnsLhVZ8yw5k5bpoYdbXWFHEEKCuqNCSplGQipcWn5n5apPPBGmeVryJtiKOVMEEfogRYshWTfI5udSaX6JRUz33G1ouyzl4I4lnNY6gypZRO2r1oNfYlwceiQtlqb6H1pxfUpWerZUtyLw5C2IalrVhb46CzW4TTqgrKpRcfbq9JhMepXRAUV6LaCaJ6QxtpiNOisc6T+L6AeA6eBW2JiU010WiykBHxTiVPRY0+UBngR0jGauoy6B/zFBu3kn+0XUnkpFLrJj3kAAAAASUVORK5CYII=","aspect":1.3703703703703705},"273":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACIAAAAcCAYAAAAEN20fAAADZUlEQVR42q2XX2iXVRjHPz/3E5s4NQunKRU6J2s1sclk4B9WMbqQiZmuQAoqGlIiBl54FQjdiAoF3UYXdTMURDMtaBeiINGNf35mq7CIWTLX/NPc2ty+3nxfPL68/37WgYf3nOf5Pud83+c953neU5IE8CgwzH9rDcAN4PrDOJeBFcBp4B/gDvAr8DTwt213gEmgxjIB3AWmgEFgup9zgSHgF+ADYKRaIo8BsywAS2KYRzL8n0jQLamWBEDJn+YIsNFvfww4BywFrgJ/WUYdBdm3BlgHNJtQq/2fB35KWGuVo3kukYkkJNXrfttkXVFplDRi390pmHck9Us6L6klCTPNfK4BB91/zxuvaHsdmAn0AftTMI3AMuA5YH5WRCL5zW92oGA03jL+lqTODFyPceOSnkrCJDlFYd6eQ6I2+Jx7crBnJY1JmpDUUZRIh6SKFyhnTH7GmJ4CkTts7KSktqJEkPS+HT9Jse+xfX8BEiVJJ4PobauGyCJJP9jx3Zit0/rzBffRC8ZHn/zTaohE8r2dX/F4hcMrSc0FiXQZ3ytpWNIfktbEceWco9nmBPaZj2gXMA3oBioFj/diPz8HbgFvA5tdVlKPb5K8FHzfIW/kFkk1ts+QNMcbuzbQI+kjSX9KuuLxUkfl2/g6UYrPa6eAte7/7qj8C9QDl4Ax9wFuuhDWOYkB7AU+dL/ioroF+DosenntWaA9GNfHiuHqHP9B4FXj24FnrGsNiRSJyIQJXwPm+W3vmuBMYAHQAQzYVgNcBt4AXgTmpMz7DfBy0T2y03ujImm2k92oS0Ge7+OSBl3sFlq3MkhuF4oe3yipTUh6MuE4nsghUpZ0SNLeBNuBeKVPm6TdwBteOG7/wvaPM4hsN2ZXgm2jbV9mEWmQ9LOBqzMWGjNmfUYtui1pXYJtjX37JTWlETlt0Hc5oX/TuIGM0I+nFM6GIDedktScNsFQzv9FJL3GH44t+KP1R2MJLpSVAZndoWFfsC/aqvhVjCrr8UB3yLruDL8ZPlVnJe2IlE1OxZL0lY9qUSIbTH4kKI5VS0lSC3A8KE5XfadZ7AvTlO81k1ESdNKKktyos2QdcBF4rYqC+EDR26r/r01m/MlnShnoBZa7kOE0fdPj8KJUchQiKbnulHzvGXek+h7mynkP4Zq2P1V0OasAAAAASUVORK5CYII=","aspect":1.2142857142857142},"4580":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAYAAAByDd+UAAACcklEQVR42q2WTUiUURSG33FIKUUXiRsXEQYVREPMUBihiwLRTeQmECkKaVdtAhGCoFXGrMI2gcymoIULkaIfBKUf2gRGPySK2CYyIzAlXMXT5nxw+Bjn3q+8cDjMN+9538u99/zkAEWsoqQuSe2SdpvPS1py9lLS9yATUMvqgbvErXVgOMBXU7AbWHOE08AY0O4wfcBMSvgT0J9VcMARzAMtoZ0Doynh3ljBQRdUjhDy1gKMW+wasCckOOTERjKKeTvjeM5uJdgLbBho9D/EErthXJtAsZrgsgHubINYYm+Mcywt2OUeSH4bBS8Y72+gBKjO0rHTfFnSH23fqki6JWmXpJOSVCepQdJRA7xPBQxJuidpUtLIP4o+Nn9FUk72dNeBFZdvBWC2SjXZAK4CbRmOtR5YtfiCgP32450BjjuBOeC25eZN970C5DKIPrS4PgF73YM5HcjDTvf/ZAbBZLNdyZFuOKLNiCJ837CDkYJJAzgsoNUKc7LGIwgOGfYp0BzANgCvDV9K6t8j+/ADOBK567LFDARwre4EO+ok/ZK06NJiLvK5z5r/GcAdkNQk6aOkpSTxX5jPZ8ivDvOrAdwl8898xy+4O+yOOM5G4EsEftgw34B96eI97zr2zoDgCcM+D+CW0301DXgV0QvzViRCD2bKMAuW61UFfeN8Cxyr0aBnIsQAzodGjGupgegicAqYcN8nknZT5W4T3DLQEztE9WwxCi7Y/XlszjZUAb4abgVoyjom9ru7StaizShFq6sl4EEKM1WreMRUlIP2vD8EBuFp4HKILxc56ktSo6Rz1pQ/S2qT1Cxph6Trkp7EkPwFAboDJLcUpzYAAAAASUVORK5CYII=","aspect":1.0},"1864":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABMAAAAfCAYAAAAFkva3AAACRElEQVR42p2VS0hVURSGPx+Joj2NbNADi4pISkiCCIImRSCBFlEQQdAsIogm0UAaOSsKmlfQsFEUQog2yYomFXGhEG1QShJGr4FoX4PWwd3tds61BYe1z9r//vbe9661DirqTXVaPRnv1T4n1ZI6oDZkwZK/7YnaViXogDoV6z6qrdnEQeftqtpeAGpQB0P/TO1SSQW3E2BfASzd/GwWr2Xe+oHHMd5KvnWHvw88yIIprAQMxLixALYn/Gg8f8EANiWiPBsLvyQNlsNWhH9TAFtUSVcOmy2DAiwHuoC6JNYUvjkPVgq/Jll0BXgInE90n8PX5cF2h38UvhPoAZYBvYluaSVYmjsXIm9GkthG9W3EBytov6gd5Xm2HzgT4/Fkr11AfdnVAO4C94DFwCVgZXayligJ1Tl1TL2hHo9azey9elm9qF6PxqA6qfarLTXqBLA6Jw1+AF+BtoJ0uVUfJdEZi5ojhxqBT0AH0AI0JFd9DbQDM5HcW0I7UtRmhpNrvlLr8/S1BUd/CvxMsn02T1wEW5doNgA1ueqCa076p/Xn6fNAfQEYDojRpjcvFNabLM5i1yJWWijseyzcXhbP+v7eamGHYsFAhbnlUQlD1cBWhVi15x+nzkrvdB6sTr0Twuc5f8x69WXojv4L1h2CiSo+wNsqbZom7eGyxphn74AXwE5gXxbMetVG4FjSXc8Ba4EpYBpojc4xHvETwI7QHwGG0go45f/baPyO1Kjp8Vuie84A35Iv1lzS85uiVTXG3AdAgF+NMioe09b3oAAAAABJRU5ErkJggg==","aspect":0.6129032258064516},"1108":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABAAAAAgCAYAAAAbifjMAAABzElEQVR42p2VPWhUQRDHfxdjIniKIX5EAoKN2PhRWKUREYUDsbDQzsLOIgQbsVBELFTULmArEjCFjZJGLAJpRFBSpIiaSkWwsUgVjcjPZp4sy9t7dzcwzO7bmf+++dyWSkangLPAYeA38Am4D2xQRypqW51RF62nTfW22gn9/4w6oi4lyn/VWfW8ek59moFdzAEeJIeP1NH8FnVcnUv0TqYAC/Hxao1hzvOh+0GdrACm1Zs9GFe8EiDXVFo1WWiiEeA7sA3YO0T/tAm8BtrAmUEAAN6FPDQoQDvk1kEBjobcMijA8ZAr9JG+ii9FGherOuiHh9W1ALjSL8BB9WMYP0lLuRfD50kfLKvHmgAuFNp6OtcdLkT5dLJ+CSwAb4AvuWIJ4EfIh8D1bvlM6+BAyDFgd6xXk4tadQBVN04BN4A/wARwBNgBrAFfgf3APHC35MJEDNLR5Gw9DPcAO2PIFodqzs8i6nea0jxUGBiTSTy6U4Y4pq5muX+s7iv9Qbppqb/C6JY6pb6N/ateAGZCeSlTehHfO00x2BXyW+blenZejMGJxO+89zfU7U0uEG1a0ftkfbmXGFR8LzH8mb+FOZcelk5U3zLwuVsZ/AP6cqCmeDqq4gAAAABJRU5ErkJggg==","aspect":0.5},"6":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABkAAAAYCAYAAAAPtVbGAAABeElEQVR42r2Uu0oDURCGv2gKMRgSBC00qbyAghaWCqb1DSx8AX0BsbC0EyRgL9gIgo2NYhOLIHbeiFqKwVIURQlB+G1m8bhmN7uEdeCww9y+M2fOWSSlJVX1I0+S5iTRwVp26q17xilJp45jswNAXlLN6mxIwh9w6IAOJI3EBPRLalr+mmdvFVh3QBcxIRXLO3HtQcF3DmjP5hZWvCjp3OJX/f6wRK/tpq2guBlJ9xa73yomDJKRdOR0dCkp64uZdDazFVQryjmXHdCupHGzz9vM2t7GqAOtOaCKDdaT7Xb5cW7OsX7Lq6SFKLlxH9qj7+gi5XURTxaBB9NrUZPiQs6c4pmkIAB5+/YkBUk7HTSSgnwBMv0jKUg3MPAfkGfTh5KCFIGc6W9JQcaAFPAOfCYFmQCGgT5gNs6VDJJpoGSPr24bWnL8JWAFeDF/AbgFrv5UCvnn7Ci+lCUN+mulJNGmmwbQC2TtmAqmN4Brm08OGAVugKq/yDepCexCCSrnswAAAABJRU5ErkJggg==","aspect":1.0416666666666667},"2938":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAlCAYAAABYkymLAAACoElEQVR42rWWS0iUURTHf9XkUFFTOCmlPeix6AkRKC0KinBRQdgmlDaVFFYQSRCtqkW72kQkQZuCCbEWEkIElRGKPUmQKARRzKiNOhSCPeTfojPD7eu7wzjzeeByvnvOuef/3XvP486QxDRQFXAJeB2bBueVQApYA3yeGbHzRcB9cw7wLCqAcuAC8A6oBn6YfFMUR1QC3AO227wXeA40AguRVOhISGrUv3TcdBtt3l6I41OShvQ/HXBsVpusI98jqrOxF3Dv7SnQDHwFOkPWTcTyuLwXwEpH1gZ0AX3AA8+6pPHRXABbgBvmfAK4C7QCj/LY8Q7j/b5zLpM0aOfYI6lyivfUbWsP+/LgGLACSANHgeEQmwRwGqjwlAqAtO8P2uwP6jz6BklvzWZnQJcy+QdJy30AHWaU9DjPUEpS3NFtc3QnJOED+CLpfYi8wnFwKKCLS2oxXbekJbkA+my4soOO8+aQNdWOviYj9wEMSfpu0ZOUdMVZfEfSnBxR99jV+QBeOQ77jY+FXCiS5kkaMZsWSaX5ALQG6sw3SbsDNjWOY0l6ExYUQcd7JPWGFLJPkpok1Uu6KWkgoL/mibgswGZJlyWNO9nbIOm8ctNHSVW5sjoGbAAeAkudTOwBbtn3b2CVZfViy9y0FcHrwGTOquREyM/A1s8W0Yyyw61Fs61yvrT5yUi6tYNWb39+RFKnfW+NcgdjxkesoQxbHyiKXIBR48us3JYDpVECzDdeC6wDfkW9g1nZJvG3384FyqIE2GX8tgEArI0yipoCkZN5++yPKooSxuPG1wMX7ZkyDlwFFhSzg6Tb6pxxzsnuJ5JKprKDoECSukIMa63/nrH6XzBA5jE7UMBbKC8AJLUbyGBIayzqkjO0zwrdZKCEF0R/AHq4CSg+hjJ2AAAAAElFTkSuQmCC","aspect":0.6486486486486487},"4950":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAB8AAAAeCAYAAADU8sWcAAADN0lEQVR42q2XW4hPURTGf/7GjLvBkFsYpvEwgzQklyml5FaDN5cSKZQHiniRFCG8efHgUqa8KCNJ8YJMg3ErI2po3GlGZlzGfebzsnZtx9nnnLDqtPbZ67b3Onut/Z0ukviP1BXoyKqcl0FnBFAJlAKFQDVwKxD4CPANuAvUAK8TPUtKeqZLuqHfaXdAd0lE756kyUn+cwnr2gHUAlOAh0C9zRcG9Lt749tAudlcAoZm3fkcSVe9HWyR1MP4G0mnUna+R9IISQslfbG5WknFUZs4J+fNoElSlTc/QVKLpJpA8BVm56d6sqR2m7+Wlvb5wFw7NFOBM56sG1AEhMqjp6fn6CYwDLhn/qp8Az/4SOCEjdcAzRHn/Y3nB4L/jOg5eg8ss3ENsDAu+CZggClUxzhvMv49w4GLUgOw2sYngUl+8BJgI/AJWBxw8M54Z0rwUG0fA64DvYEJfvAK44cSVj8G+AgMDMi/GL+f4MNltMAPvtz42QTDR9bFmgPyb8aHJPhwm1vrghcDM2zyaYJhN/veobS7jfRJadcNwHhgas66zwDgOfAywagA+GrnY3iMfHQkAyF6bBspy/NWXJ9ilG9prwCeAe1AG/DKbrLppvcxxY/LTGueV7etKUbdvRrO2ep7WNZ+eLWeS/HjDmynrzg2w12dZ+eixAIPtc5VBuw1eX6KH9cBB+WAB1Z/s8xpiFw679h3czt1GWvMiBEGG3+Zs6ZwziYWJRi1Ai1Al4C8X0r7dVQEvAGuuLRfMD4twagT6Bu5OKJyvxPG0VYPK7S74G+NLwiUkWseHRkw2ocE2V7jL/zG8Bi4aLW8NIS47NrsTNl56OI5YPwocDmKZKZ56GVTDFgokNQh6XQATGww23kxsokeQCmKAxN1wDYbrwog3ZYMaS+OmVtnfL/3iWNh1BNb5U1Dr25+lM1XB3a+2eQ+9CqzTEnSpSzo9ZB3zdYCK+19dkr77GW80oNkDVa+t6yPZMLt4wx3OzrlvR8M2OwzeZukOs+2KoTb034aDutP2hXQ3RnRa7RD/Fc/De7SL7eD2BZpj1H67P0wbLeGVfcvv0v+UyxpvaSZAXmppOOSSrL6/AVWM6VdxwwB8gAAAABJRU5ErkJggg==","aspect":1.0333333333333334},"430":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABQAAAATCAYAAACQjC21AAABXklEQVR42pWUTytEURjGf2ryCUbYmDQLKbJTilE+hFJTs5myYSVJKSVfgJqlsmNhISk2NpMae2FiQxZEjGaSGuqx8N7muN2/T93u7X3+nPecc3uRNKs/1CSR8lk1771X84htI65ShG06noI/cFBS3QSHknpjwtZN+yqp6HJ+YcWEOzGBT6Yr+Tm/sFsdhIXtGb8bxAcZ5s1wG8CVjGtKyiYNRNKaGQ+c8yxKepG0L2k4bAdR51S20KqdqSR9xd1+FJmV9Kj/2EgSeKZotOzdjtF9SJrMACvAEjACtIEG0AL6gT4gRwc/QBXoAb6BJvAAZIA74DKq/Qln9U/nuxy15S5JBGDAOskBFeAaKABTwDswShhCVqpZNwu++pjVj9Pc8pyZTkNMN8ZPJwnMOoZ8SGBe0rNphqICZyS9JRwO3tYbksbDAr2feCvhPFw0/YU77jxy2cjzlBP7xHxHXu0XHcdm+ya2UH4AAAAASUVORK5CYII=","aspect":1.0526315789473684},"389":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABQAAAAkCAYAAACJ8xqgAAACCklEQVR42q2VPWgUQRTHf3vxKyCRGIko4tlFBQkiaCfYCImFmMJASGUXESwtxc7Kq8QuRapDUqUxKKgIVwgREzCYQlRSCYn4RcxpSP42b+W5zm3m9vbBY97Ozvzm431MIgmTLmAcOAU0gQQ4bN8J8Bn4DtwF5mglklIdU5xcc3P+0x2OfdLZT0yXgT1ABVgBFoEP5IgHJs6uAY8oIBVnrzn7EwXFA3dauwVslgHcH+jrCLjl7F1lAPuc/aVTYD9w2vVXiwITSQeBe8CY658HZoBfwDrwDZiMIkq6HZkhV/IyJNUK0ABmgXeZtd4AC2a/BzZid5jqZbebWmblvpjdSfoHuM8Bh2IBoSOH8rq7qJc9xN/RCPDbauQ0IOCref0lUAeeA6t5d0jGqxvbeP2FpIt5d7g7MOmxpFFJA5JOSLop6bX7vyzpTivggQBssMXlD0t6ZeN+SBoJAY9mgFe38egFSW9t7Kykat4OVyTtjQiTczZ+XdKNLLDXAettxF7D5sxL6vJx2OPsZ22E3kNrB4Gh7Gr3JU3Z8WN3WPUpm7iHPpXeAgV2CRgAnobejyLVOq1UzY4eJCdNa4+XBfzr2LKAx6xthJzSrnQDP82+RNFC6vS6hcxiNlOK6CFJSwacKAN4y2AfJfXEAPutCoX+1VwOnwmVr6yetcFzksYlHbE0Oy/pgaTN0Hv9Bw85VLa/iN7VAAAAAElFTkSuQmCC","aspect":0.5555555555555556},"3162":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABIAAAAZCAYAAAA8CX6UAAABeElEQVR42p2ULUjDQRjGn42BYUFE0WQQLYJtworF6LAMLEsWWRBsJmEIgsFgMCxbFEGwKShoFEQQZWXGocEPrLIlfwbfg9v83+3PXni5432ee+7rucsAisS4pE+liGygXpaEpA9r/awnjgB6s8ZfvHq1HLAINA1rA6P+OF9gle7oJEwiYMjjbCcJ3Rl4DhxbvxEQE/BinC6hhhUPPeKy1R4DQrP+ZAIWrLAXGNAGngJY0cauC6j7S0zIjOH1AH4NkE1hESR1JFUD+JXzUUfSTx+xkqRcAPtyQpMRY7qoRLCCM+SmncFw5Jwwe4TOr4vYDIg8RC7D+S3vChtWOPFI856DRyJXf9Dr7DMDasCa9S+AfILItDfJvyci4NQj3AS2497kNzAREhKw64mtePUS8OZvJ/T6e3OH5JhJ4seEXG6ZwFGMl0bI3U5xEKEKMAdMAbcmdG9fRxkopBVqEY/nQba238cOApTmG3m3thX/bPqvaAm4BMZivF/HtHEsRCdIxAAAAABJRU5ErkJggg==","aspect":0.72},"1143":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABcAAAATCAYAAAB7u5a2AAABdklEQVR42p2VTyhEURTGT2gsTFnYSYoFG1spqdmInVJKWVgppWxkM1MSZaNZWZuyYCMiEUsphSVJVqRIY2lB/v1svsnt9OaZN6du557vfue7790/5xpgaoPANvAAvMrvA6mAk6iVOqf82QVwANwE2Fy14jOBSFME6TkY700qfqjES6AWSMuHxAagKF6jG+uME5+mvPmEtwgcYDxuzQe0riOKO4DrCKF6YRsBlhe3rHi5BrDpsLzwtOPtJBXfK7M8AIUgXhU2mkQ8paQhh4+5SVuDfboCMoDVWbx9yH85PC1/b2ZFM+tW/GRmXWZ2bGbnNVaZtbv4Vn7dzCYkZmbWbGY/6vf8tyyT+tUWh58Bj0GcFe8IyOm0VXRa/IZmhLUp7lf8meS0rEQcudJF+o74gNpKxU+UsOzwnPCME9+Nu0R3wKJKbMnmHXlK+ILDl+Jqy6yrJwVH6lN9B1irpp6/K/kF2AKGVWdOgkmz1T4WppIbZQ/VvkS/OhMEf2td9DkAAAAASUVORK5CYII=","aspect":1.2105263157894737},"171":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABkAAAAdCAYAAABfeMd1AAABzklEQVR42rWWv0scQRTHv3deBNEmXJmAgoIIgsUVwhVCQCI2io0HIgb8B0Qb4YiFdieCpAoRBQsbOxE7EWwsRbANQVBUiCCCiL8InxS+w/Gcvd1b3QePnZ3vznx29715MymgTtI/JWhpSUVJH5OEiCdbA5SUC/hjoNUkIQJ+Geh7khABFzzbTMwJS0CmGkTATwd0CswCfREBCzYuFwYR0Ams8NK2QgBN9tw5UB8F4vqEAypF+IovYTEJ8oIDGvTozY7unSMdYSmtS9q2dtajd9t1qtpijOI39qY9Hu0O+Bs1hYN82AA7Hm3UtHzA2HmgNQyQd/73Z49eLRY/TOsNg2zag9Merd+0OY/WbtoSoBRQtX7aNeXRHiSdSWqp6M9IenTHpWMW73FJHySNVvR3SDq3diFqdu0G/HNfLAaCYhQGydqgO6DB+iYrFuZX4ND6DoCuOCksYNEmuXLe9tZpr/kKY62Qsj84gGVfMfR5poZgt0m6t4C3STqt5SARZkVJ+5J+S2qSdFkLIEp2lXhtJ0Bj3O230j85O92Gs3kFFcpYkCEn5xudIF/bzvkukPKi23Pue61v7D0h35xCVy75x285EgV5DjiyeIzEOSr9B7/g5hy6lpzKAAAAAElFTkSuQmCC","aspect":0.8620689655172413},"3361":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABMAAAAbCAYAAACeA7ShAAABSUlEQVR42q2Uu0pDQRCG/0S8gNdKCb6DjTb21oqNvoE2scgriJAnEFsRbERIGvUV7GJjIRZqGsEyiAYUPptZGNacsxuSgWGZnX/+MzuXI0AJrQMdoJbCVgAlJAB+JE2VAavKkzdJkylQLtlMDmiYZ35Jmh01s76d3XFmJkmVUTP7tfNzHA2o5mJzyHq5NcshW5D0JGlp3A2YL6tdKrOryL4t/2zx4gbZBRaBU7M/imIGXa4ATQtci3wbdn+fS3ZuATsFGWyavzOIDGA/el4j8e9qGS7Yh7jgV2Dd1WU1QbZluLrVtBfI2ubou6IrQwG+XUw7TjvIcoJoOsKfxA1oOudNguzAYbtF3Ww4UKuAqGazBvAMzJWNxoUjPCsZZoDt1JwJOHYBYZ4mIqKHnKENeu0CH4F3Z1/mboDXO/7LyzC7Geuey+qoDPsHQTHFPLdt/q8AAAAASUVORK5CYII=","aspect":0.7037037037037037},"3200":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAaCAYAAACHD21cAAABh0lEQVR42p2TQUtVURSFv/sQHtUgeAMfEjR04MBJTSKwYTSVJjUoEFH8AeEkEJo0SUSwSeAfMAJnPYQQHEkTf0EoOvClSIigGcTnoHNzv+s9+WjB4e6791r73LvOPoUKMA+0gR3gNVcxBzwEtoFpAFTUF15iP+XKNRFqm2U+Eu6o3URYU8fV9+m9qz6NDal0v2s9Hld4PcJn6mEivlOfqJNBvFwnXA6E2Ur3dqitReFQ2KlT/aS0OkH8V7gXkvczwnvqr8RZVyn8c5DnQBMoyMMQ32ykoEt/OE7PVrljiX53bDeALyExnhHdDvEqcFDa/SP9+OeMOZ9S/ad6I57jh+Ds24roVait1E3Oc3U3EebV0TQ9qifqgtrMzSrqy8qc/lYf/WtW43qgHsVJqa6i9zSu2H8K3KorDlQs/wicABvlhAArwFbKL1227TVH9cw8hvv91Ow0NfhP5ISD1wmjOW1gJMVTIf8G+AZ0gO915iyGy1qHM3UmZ85AMqUAxoAW8DXdw+NIvAAdpsxff0teIwAAAABJRU5ErkJggg==","aspect":0.5384615384615384},"443":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAB4AAAAiCAYAAABIiGl0AAACiElEQVR42q2Xy2sUQRDGf/vQjRISMXGTYCDkEEFyCgqCxHjJWc3Jk4ggCJ49qP+CJ8Ggl0AUDxJUJBdJQNBgxMvCIj7QiLsEJfgI6OIqMa6flxpph93Z2e0pKKpm+pv+unu6q6pTkmhRBoBLwGGgAFSBTWDQbA/wCfgGFIHr9vy/SGpV90v6qvhSlnRL0qTbTzvEKUmnJS3XIalEDGBN0rgPcaB7JJWcjs+E2vskHZU07WDmkiBG0j3rcFZSJgJ3w3A1SfskkcZPKmbfArUI3B2zaWA0cHxkh9kfTXAPgLL5e5Mg/nc4mrTvBjrMryVJ/Cei7TgwC/QbbhEgmxDxFFCygJEC3gN5YAy4AvQabhpYajeAuDrf4MyuS1qR9MF5t2RHDEneM840eL/TFOA38Bg4D3wMAL7E4T3yxZZ1A1gH1ixWP7G4TlLEGeecXgTetDvidme83AppEsRdZl+H3g8DE1Er6kOcB0ZCv2wAmAHeAY8sP78CLiSRj93sFEhR0k1Jq6FjtSKpav6MpOHg+1QbFUggQ078DWQBeG5VSRF4aKuyYHG9AJwEXvjMuC+U+BcldTfAnnVw53zTYtbCIxYir1mdVU/uO6sz4ru5skCn+VeBuxHYEvDUSYvbfIjdzbEaAz9n9hCwPe0ZtT6bX46BDzAbQK8PcT+wy/xfMfBbzOYA+RB3tDHQQKo+xBXH3xoDP+r4332IUzHyshteD7ih2oe4x/E3m2DHgYPmvwRqSf3jWhPsCWcj3gYqPsQ/Y5a3k8AxpxqdT6LYG5N0xC5y9doHJT1z4vSppO5OUTok6bJDOisp6xLnJPVIykvqktRpz911LmI50/C1NTzjKUmFUF6ecDF/Af5hKcHm2L8wAAAAAElFTkSuQmCC","aspect":0.8823529411764706},"2254":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAgCAYAAAAIXrg4AAACJklEQVR42rWWvWtUQRTFfxvXFT9AQ9RCTaH4gRAEOxU7QVGC9kFQUCwUESwErVMKQgo7wf/AIBZBiKCFprAyhTaLEgnEJRERQ9ZEPTZnZfL25b2ZtzgwzMyduffMnXtm7tQkkVBqwCCwHqi7/gFWgGW3B4GX/zQkpdRniiv3Ozp9pJWTbm/Ym07dZflPt4tVPWh7h1sy8pvB7i+Ec6kAszYSyr5JWpY0kqdTTzyij8FxAAiYBxprKaTG4BfwFWjZ+ENgRyHtEmnaBPaZmn0OcGFJ9WCb20ngBbAAjBRqJAb5s4N8xOMzAXtu5+lUBWhk5E8sb0m62wvA+xyadupE4M31qgAqAEDSVkkPJA10ZKksegMci2FPFRYN2TjA1WityKM5l/NivorRjTF+QtJvSc1Att8g470C7Lahds7c4YigdwGczmHNUoGB414zGsjqZlMXwF4vPuvxkMfDEdSdy4wn8gA6x9H0zqbK3HdtSJoMbve4pFtrHdFohinPI1n2NPC8NMiPAoCZCOMXAyJMZ+fzLtoVYAz44i/KvZKrdNTtBme3VaUO9Lu/Avxw/w7wGlgHHCgBGAj6lzPPiGqSDgFLweIFL5oHtgNTzmCPge/ALDAHzACf/IX5YL1p22kDm4DF2JusgH57JF2S9NbskXPAzhx29ce+Recz7GoF/fCSbewlow1LepcBulaml5oPcCwGgVNRv+UKAJtX/T3/A0DR177L2F/NJbAoObhzQwAAAABJRU5ErkJggg==","aspect":0.75},"1866":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAWCAYAAADafVyIAAABmklEQVR42q2WQShEURSG/xdLkWZB0VgoNZFZk5Ka5URJWZOs7O2VjazExkaJkijZ2FhYKGU5ZSWKkskkNRIpfTbn1fV69817k1un17vnv+e7575zz0wAqMlRkNQt6V7Sg1cFZLUO4Im/4wbIxekFtAKDKYMXnKAlW/to77s+wJIJVhsE7wU+TdsV8a3Y/GkcQMCVs7NlD+DW/L4NTJj/KA4Q7nDfRM9APhLgDdhIALTY2hMfILRpJ5srZx77BknH+AJcNgII6Ldv8gG8AzvAF7CVELzTNpEKEFqPnSnAqz3XPcdTNf9wFkBo7ZZBOM4cX96yrAFjvipKYzng2oFUncoCGPDdg6xWcoK+Az/AlE/fDEDAkAG+HdjmfwIEHFrgeeDAsqkAo/8FaIvc7LKTTcWOUtFSywIY9rSOJaBuvi3XMWsXK0gJOE7oTYH1tMXopQLYSxG8z7QXjbTRibJT475FXaapp8k0bnLSaXTFiG/BGhrASLMAAWtORXw5JRmOmbTFECT86I9LmpNUlJSTVJN0Lmlb0l3afwa/ERcR6LU5pQMAAAAASUVORK5CYII=","aspect":1.0909090909090908},"140":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABkAAAAXCAYAAAD+4+QTAAAB10lEQVR42rWVP0hWURjGf6ZD+CcKlYTERREyxQKnaA+kpVVEF0FoS4pAWhQdlMKlxRYHEWwQ17aGHBwMEbFERMFBw8L+DYmgT8tz4Xi49/vs9vXC4T3Pc957nvOe855zyyTxn63q0gWCOoHrQHOBmDuA3BJbMP6JpEJtROetLyNOkr5JajIeNTcqiUICiw58brxh3BPFLZgnEphOuCyBSa9sMOJnPMEN42rjhylZUUxEko4LjK1EuNr9LuOl8Jusg/8F7GaMvQeuRFyl/Yp97bnRjNXORPscZzIQ4YkAPzA3Vmy7qiTtSpqP+E1JbyPuScqCpsw9LlZdSFqVdCJpyx/NZ8R9SBEaN/e0Iti5YWAOOAVagU/uHwP1jmkE+oEG4BA48iVt8/ghsAisA7fNTZYFz0r8vuz7QK8G3A7w2YVxP+B/AL8tntgasA3ci9N+5RRHAu7EXHeRrc1saeR3SQcBfmGR9rwiafekxWm3G28mr2neZzhN5CvwEbhrfMv+tJQiuFpa3L9mX1NKkV77bfsko9ZSisy6/l8bn2WUeC6RoWCiRwG/bP/lX0TKgQngpbkO4E0Qc9n+Zl6RClfNM1fUO2Av5R+Pb3Q+u8BlqpM0HPyY/rr9AYoSXpDr0A9LAAAAAElFTkSuQmCC","aspect":1.0869565217391304},"896":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA8AAAAaCAYAAABozQZiAAABXElEQVR42p2UoUuDYRDGf9+cgzGXNFosYrJosog2q4hBZGJRMNqs/hGumAQNFvuS6KJDTBNkRYsgLGhwDsdjucH5+b7f3A4eDu6e+56Xu/sukUTEZoEFoA3UgL9ESWnsSnrUb+tKOkhzkfQsadMCdSN3JG1IKpp/sngzXXyZUtmSVAi86Njy+5JK/eJpV9gIFHnsGe9cEok1bA0Ys8Z0ybZ3oAwkDFAKYcXUZ5KMUcWsAHwBSzmGtyPz7VGUu8A4kAyr3LLC9diGxXBnjTr0SxJCVWG79rx85Hn35jvACfAAXADfnhQrXjZfzGpArGFloDGoezHlOaA3qDimfGUfGKm49J+h54BtOzfeJoHbAH8eWPVn6NNmWHczPJPUSs3+1Xg3kib8klTcIuRtGT4sNyWpZrlq+gz1seM+0LMXvbjYaegAelRMUZLe/MkJIRRcdGrNrJ8lliiF7nQaP9tkpuIRq09mAAAAAElFTkSuQmCC","aspect":0.5769230769230769},"2102":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAA4AAAAaCAYAAACHD21cAAABdUlEQVR42p2TsUuWURTGf6+ILSmC0JIQgotIk4OjTYG74BJBYKO0O/oPRKObg+LWIIhrQ2JLFEQ0RCBBITQooSh+1a/hO6+eru/3ah44vO8553nOPffe56JS+DP1txf2Xq1KXA6m1Y8B3lOX1bXUYKmJuJAAb4vuk/5rVSaqnqm7DaOjziTifE18kvZCi88G7lVN/KKeqptXEEmrjleqwGn4ENAH7AGfgWNgGHhA1/5E/SkxorHyXIy+mLq/U6fUlZSbIsCqB8VYHyJfx2MR75SnqrqVgLsFcTXi6UycTeR1tV/t1GOp26k+VCrnofomAb6phyneUO81Sa72x+on9SQdziWtduXTbD+BQaBqKvbR2zrAUa9iG/EHcPsmxK8ttXPiHWAg5SeA+yGxeeBWqnX3XNxhafs98nOVOgI8Ag6Aw+g6CryI/+fA63gEo4F52faE6su/21S/6lQBvv/vqf6Kb6NC2pTTAfpvohyvc49NttNG/AsBn8ibBVLMQwAAAABJRU5ErkJggg==","aspect":0.5384615384615384},"466":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABcAAAAcCAYAAACK7SRjAAACEUlEQVR42qWWMWtUQRSFv9WNQTQqJkYEKxEVrIISiGCCQZA0iiJIQLFQFFLaWVhYCTaSRglYBIkIixgsxMZfIIJBELEICQElmgQ0QUTDciw8C+O4M7v79sLjzsw5c959M3fuvJIk2rASUBPYDnwPwQ1tCHcD94Eq8BX4DIz+w5DUztMraU1/7UWMtxM5jvil249isIh4FbgX9A/Zb7Evex/ulAps6BLQA3wEurz2ncaWHfBO4FLRyAFeAw+A1UD4tscArpQzIr3Arzi9gHFgHnji/gVgF3AVeB583Y9UFoypvo1L2hhxK8a2xjqx6IikBZM/SDop6YCxW8FLhoI5Tz1GTnwymDyZ+KL+gDPlsSX3O1PiE3WW4Frm8EyZMyfpk9unY14tFU8Bh4EdwALQB4wF9aOerTjl1oEOb+pys8d/VNK6o9qb4DyWVE1xGtWOIU+sJPCDwTIeaVUcSec8eTiBrxgfKFK4ntkfT+Az9mtFCle/fSWBd9l3/Ic0sSyzqUPiZzW15o0ivwzsA85kOJvsv7QS+UNHdD3DGTHnRur4z0ialzQt6Y2kV0F6HcsI75a0aN7RlPhwdOzfSzrfYB/2B/ybKV6t0W1i1dUvJ1yW9M78uzlu2OkLovmWKQk1e9so0+KBQUk/PXlR0glJmyVdlPS7TrltSRxJJUlnEzfRtDeyqf+aZm7/PcA23/Yt2R/51OAD+9bSwAAAAABJRU5ErkJggg==","aspect":0.8214285714285714},"1685":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABEAAAAbCAYAAACa9mScAAABrUlEQVR42p2UP0hXURTHP6bgEAktRg1Bi0uDhBG4NLT8cGk0cv4RODSHaxCi0NBSJNQQOAoNihFNYfAjlMIt+jdHQ5KIEsSnofPq9Hrv/Xx+4XLvPfec77nnvO99qJTGoDqiLvoXP2JeqvCnbLjuv/iszqs31Rdhe6NO1pHsp+BrVRnVqeT3QD2VSWbjYLomuDzehv9iJvkexqqAjvotlTKv3km3Hh3iN04AM/yPZ0AHeA/cBfaAL8Ar4APwGLhQfA3Viyn7Rsr0U52ouaXqTN5spsPT6m31SkNf5iJuvDB0w/D0kI0tEm+XP/FBHDzqE9xRe+E7VSW27TjcidsV9nPqWkmIN+oUi3pZXU/Ou4n4oXq+n+zzGFK3gmCyqcR+zes2iPDPOEYzehwCVSSDaT0a80jMw5Us6Von4+n3w666nMsZUDPnNHAp3spLYBU4A9wHNoCvQBeYBfaLoDJJGWPAO2CgbU8yjh+1sbmpr2P9vJGl5ttfjSZ+VO/FutdWbAclkU3EfqWN2Ibjz1XgU8w7bcpZjcxjsV+KfadNOWcrRLZw1Af4JAhuNfn9Aqh3QbHTs2jRAAAAAElFTkSuQmCC","aspect":0.6296296296296297},"398":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAEUAAAAnCAYAAABZsYV4AAADvklEQVR42u2ZX4hXVRDHP79dUbc1t7XSZC0MF2vJKHGxFFTIerCiYDMffCh6saTNMvAhKiFKwsAX0aIosCIoK5L+EPkglQ+K/cWIZPuz+LBkWliGrOtW3x76/nA43Lu74kae2w4c5pw5c+dyvnfOmblzapIWAJ8AfzBGADQA7wL3jqLNLmBu1qhIOinphKQlkjjDtkr/0PujYOs/aw3Ak8AEYBew7gzwnQV0u9+Xu6cg6VFJx/2Vn5PUMUJUWyXNl/SSTtEeSdNz9pQ46JLU64X1S7pf0o1eeFvQu1TS9ZI2SToQwNgvqVtSY86ApKAgaZqkF1RMx1ROG3IHIj1TIv0EHHV/EHgNeNzjc81/BbYBA5WNyQlKz/rLfy+pM8i3W37I3oSkdkkbg7c8VRVPiYOpYYHrEsW1lm8pMLIiPLekattnuflHwNOJQ31rPrvA2bYDH7h/S1UyWoDJwB3u7wSOJ3pt5r+U2HnR/EGgpSqgzAOucb+nQO82884SO+8AR9y/NndQxplfHGRrgMuBDuAb4BLgBs+1AzuAg0CTI9UAsAi40DqLw3bKGpTmIFsEXAFMKXnm1oIwPi2Mp1Rl+1wQZPcA5wM1tznAl547AlxlEJYCtwPLgA3h+cNV2T6fBtnHic7XwOvA1cDnwH7LdwWdv4CH3T9QFU+JX/dYgd5J8/4SO/PMfwb2VgWU74DdIbzWEr3zQoqf0qRQctgD9FYFlN+At91fCjyQ6E00byqwsdbRCuCVkvfMyfXfZ1JSF7k7zL1n2Y4gW+jaS53eKkmbr/P88lxLB+NdSqzTTkmPhXG/pPskbZb0Z5BvljS55CWbrPNMrqAgaa4X2auhqc+etWqIF1wm6aj1v3CBKktQYqlxhaRtCRhbJK2U1DKCF7zpZ7ZK+lHS87mDEtuHXtwbp2F8fnLWbJXUk2PlrYzq0eez0zjDbzJ/2XwfMB2YmktIHo56knxlOGoF1jvUH7RspnOaR3JJ84ejmebjR6hfLza1ABv9q3CXZct8zzSQu6eck/Ch6GbgiTDuBO4Mf+LtwJVV2D6zzDtGoLsGmOH+Sm+5VpcUXrV8dU7V/DZX6Tt9Szhb0uoQjg97rtkhudk6RUXshwpO9q4w35hDSF7oi/Y6DZYkbYOSfk9kC2wjJnxFGW7N1ySStPhsBWVcUhza5xprn9tE4JDd/4QPzkEXui/yOTEhnBdfAY3eJkUlCDn6dNvOWUk1SaNpr8lgDVc+aHG4/l+AUglqGINgDJQxUP7tNL/qVL/qnQH88Dc5XmEmH6FzqwAAAABJRU5ErkJggg==","aspect":1.7692307692307692},"358":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAACgAAAAlCAYAAAAwYKuzAAADGElEQVR42u2YXWjNYRzHP2cvZ5g2tGJecjGtXHhfQpm3lQvyUt7mYrFkVrRMGkkuXLghZLkQKSlaJISUcKGIkualRiJTViOzlzbNfN38pqe///+cHeecnZN86+n3//2f39P/e57n9/ackCQ8yAG+kybIMLkAuAe8A14AR4HlacFQEpJO6U80S1ps8ykbSJqhYLyRVJJKglm2kc+AJqAR6ABmAhuAScA+YHWqj9hvlNsudkkqStUOZkTg3mhyGJCX6ij2w3jnucdkAfx2Cz/kANuBqsEgmO08jwEWAU+A48BKoNhjXwbcBE4A2wbDB8+YD7ZLKpa01RPhfZKuSaqX9NozV5XINOM3JkrqsI89d97XWH4MwkNJmxOdB/3GRuejRzxzNc4O7pf02PRnkvIHI4oLHB/6aWXPxVsnyg8CLaZ/Br4lO4rDwElgvul1wEePTavJQpOTnR+T9DSzC1hrz0+BBp81I0x2ASHglulDkl1Jan2cvlZSmaRCSaWSZks658wftkrTj7mSsqL41QpJ82INkmmSuhU7en1SzxVJwwM+WGJ2dbE2C9nAbWA68MmOrtMcv8B8MwwImOMcQDswytFbLJl3BhzYupj99S9C/4CzY2ed55eSpkZYlyepxWxbJQ2Nt1kIQofJZqAeuGz6I6fB8EMVMNpJZaXx1uIgtDlR3OQ0D/kR1hQCezzvypNF0G0iupy0E4qwpsJ89RVw1d6tShbBDCcf5gHjTB8bYc0WkzuMWLPteFkyCGaa7LUo/mr6lwD7Irs6ANw1udvkpkQTDFsqAphgd5Vcp5LkBRyvX2MLMCuRaabWOps2J7Xc9yTqamvV+tfkSOpx5j9IapD03vSeaPedgZI7FGOF2WtE3ft2u+W/O1ZxXNuolSQa+u8k183Bf1g16LG0M8WJ5mVApf1bsdRpPKrtejsSWAhctLklwDGgO54jzrV6PRDbEknnPTu63sfuhjO/M94jjnUUO756SVLYx2aNQ/DCYBNEUqWk00Y2Ul1/IKkiyCbk8/dbWiGDNMd/gv88wawUfTcT6BtA3c/+BfVTbEidoL7uAAAAAElFTkSuQmCC","aspect":1.0810810810810811},"4581":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAD0AAAAfCAYAAABUBsXUAAAElUlEQVR42tWZbWiWZRTHf898NEvToKloFlSzIYuE1A0jMmsoi8gvlmT0MjBtQW8ifQgqNEWKJLIXaCwsK7Iy7INSKcsIamUaYzIWU9OSMdkalmu2tua/L/+bru7uZy8+L7UDF+d+zst173/d57rOdc5SkgjoCeBC4Gmgj6GpGJgP1A/T/v9BkqLxiP6mjYF8sLHS9m9IKhmmT65HtaRaSbsltUpql9QiaZuk8sBusqTLJZEO8N9m3gs0DHPNvja/F+gAHi/QtyoDngSuBWYBnwOHgFZgHJAGyh2Bx41nBvAN8Ey0CndI6pPUI2lRwmoukbRV0ooE3Wp/7UMF+KoTJFVIagyislbSzATbUn/tvsB2gySQVCzpsIXPZXjZu9Y3J+gukdRh/YI8g347ANDqjzGUz1RJbfZZI4kih0GJw6Y2Qzj9YX44QdcGbPJzeR5D+lngLj93A48Cnw7DrwN4IdjC6aJA+SFwJIPjafPmDPrPzKfmCfD5wFI/dxrEnhH4fwycARYCDxQBx6yoGMSpP0hRSTRgPj5PoHcCpT5kfwHeAv4cgX+z0zFAVRpoAb51vl0J1CU4XWD+a4ZJN5jvyAPgecASL/x4YCvQdQ7zfAScBY5EKWuvQc/K4HA29sXj6WMp8LMXL9dUZd7jMK8HTp3DPD8CLwFEe/rNIN9eNsieHpuge9h89whDbrg033yMD6XGbCeMQLc65qcBTQnAe8yviMnvAVY5Al7N035uCxY85ZET0DjtbAYm+wYTHlrd5hcFsm1BhNwO7M8T6KYgbQqYmO2E6djvtV7JNd4DrwBfAnOtLwU2uii524txE3Agj/k5ygjy2ZLOZcERjhpJJyX1+ybTr3/SKUkNkm7I4na1SNKtkuZImmTZ3IRb3Yt+Z7eLiWnZ3uyGMng+ANpj8D9JuiXLF9cEV9c2SfskbbfscKxiey0A3eFrc1agi4YIhL3Ab34+44plEvB7DsJ2ivkM4EZguWUlwFWB3VfBYToFuD9f4Z2SVB8LZ0kaCGSv2+5cVnu2pJ2uluokrXWV1itpV4Lt+8F7d0V1cS7De6KkA37BHknXSfrEv49JWh/ss+0FahQsCEAfzFD+ZgV6gyc/GciWWdYSyNotqy4A6HQs8t6RNG+Ecyx2xDwYV5QEE1cG8umSvpDUFMjutF1XhiI+1+PKWAbZPALflKRO+9XElQ9ZsT8mX+iTO94dWWf7dQUK86qgISBJL7uJMZjP9ZKO235LUng/FjT6QvmK4KvG99qAQ69QjcDl3nohLZN0jSNyprslZcHZI6c+4o3BsJpqyHBdPQpMB9r9e1zsKlsIes9jPXAfcCnwQVAFjg2wfO+qbLX/9n/dvaNKBmBxTH7CfEJgA3CzeSOFp6dcGKWAH9xciLqz3znXXw1UhoCT8vRsSUcdsmWxk09OZZFsTtBQrPiPet7RGCPpYj8XSzpvpCmr2kBOB7LKYG9EF4O6AufqnI0k4bggJx40yC1ehBM+HKL7cKcPjVEPOhqbNDjtcO5ktI1U7B94cdrnYiCkXncjVzFKaSjQUeNghlNAl9upYhTTX2kR6TZpG+AHAAAAAElFTkSuQmCC","aspect":1.967741935483871},"4946":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAD8AAAAfCAYAAABQ8xXpAAAEf0lEQVR42tWYf2hWZRTHP++yDeeara3ZmFhkv1ahiFqsaGHIyAhJKGUk1cSKFVIEBYFBf6xEKQKxAqkW4ioEQWShSOYfFRr9UBBqJGu1OTVlWY5huda3f76Xni73vrtr7J3vgYfnuec85957znOe8ysniQDKgKuAn8kGlcBlwBngAkUGJbHnz4AfgfUZ+d8BjgNtQK6Yhd8NLAb+Br7NyD/k+QXggSmW5X3gXaAmM4ckJD2qf+E548LRLGmvpJUx/DxJB83XmcBXqHFb8P+rsvIhaY6kYTNuStl4wPQNCbR7TDs8hcJvD4Rvz8pXAlQB5cCXwMYUA6n1fC6B9inwFVAPzJgCc28CHvYVPA7cCczOeucjd78HGEzZ1+u5LoW+F7jSkaLQ0Oa51NFqEbAiq/CXel0+RkgDGE6hL/T8R4EFbwSaHZqP+D8rgIeA+VmELw1elAaRgvoSaBXATV7/UmDhlwFXAE8BXbbiIeAu4LGs3n7UzqI+xTl0mb42gdZo2rYCO7kH/d0PA1y/ccck7c7i8AB2eG5N0VF0lw8n0J4A/gzeUShY4lNuD3AHPF/nf85lOfkGSWettTsStLTftBUx/Cbj9xf41BdIOiNpZwx/u6Tv/U8nJbWMFeej8UgQK5fFNu4xfl2A22zcN5LKCix8p3OTxgTaukCOXZJmZBEeSW0B45uSKo3vMW6rpFslvebnXidJhRT8fknnJb09hnIieD2r8EhaGjDulLTPV2JQ0kBA2zZF2VynpHNWQtqeFyVdkNQt6XNJlyTty8VK2gjuBp53KClx5lRhB9ILbAY6JuCstgBPe30EOAqctpPqdMKVBHXACa+7nVH+Csw0XsB04BYnPCecfL0MvJrm8JJGtaRPAuchSX2S1kzw5O7ze9IgX4han7B/UNJPkk77evYGoXvI80eSSrOYfVSthSbeYxOSTa59AsJXB9HjpON0h6vGNkmL8vxTBE86J6mXNFdSzutKr28MIlG//31O1jsfaWyLHV9foOVovXECCmiQtNxzlv2Vkn4Yo/KMjxsCZY0mhb04w/zAs0fmXRvU7Bv80ignWFIgJ/eMv3cwyXxTxjQ7O/l/uyTV5BM+EvKlAFcbmHyrcbP93C2papIFLwsOZO04eVuCkx+JN2rCjXWBmcwK8FXOpuQTiDcQ1kyy8K3+ziFJV4+TNxc0aiTpazdf/pPbhyXtB7Hq7KwHQE+AX+35mknM37cC73m9GFg5jobJNODxWKm+EHgLaIk2hJtJaEHXOXYCDCTsn6wGRlvQlPjL37sX+N1KyQfVLriagH631s8DDVbGamAoFD5qRFQlNDJqXEGVBvhXPI9MkvDHgFXuIVzvZObyjA2T6bbSfcB3TnRGrcRyYAHQE78jv/luzA1wFcafktQU3KVT/9MJXTSjJCHtJGZW17q3N8tNSoBn/XwI+JhihQSNdPhEvwhCzQ7jtgdefmAcScpFOZKQM92Dj+CoK6SRWLrbXMyC58vtcWobh2FJbzg/p9hHWkkbwTxgqT3lzcCuPOVm0cE/hG2/Atm7hGsAAAAASUVORK5CYII=","aspect":2.032258064516129},"350":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAABQAAAAlCAYAAABCr8kFAAADUElEQVR42p2WXW9UVRSGn5k5FBgLBR0qqEUdlFKsihIIkqAC4cKvhDsTL/gD/gAT/4D/gWuuCQkYQ/yIqBi/mqZaI0YwRWilRTClIwy0ZXnzbHMY5kynrmSnnXPOfvda737Xu3cpIugQ64E9wA3gGjAL/A00iyZkdI7dwHuCXQT+Ar4CRoB/2k0otcnwWeBl4DlgHzDk8xuOC8AZQa8A390zOyLyY3dEnIqIuVg6RiLiWES8k8fIl1wCBoAa0APcBX41kwrwKFAHNsrhDuAp4Cbwk+MewLpgTYF+A04Dx4EqsBUYlIa6lPQCw8DrwAQwV4qIFcBm4BlXrwAN4Dxwzl1NUc2B7QHeBGYE+wAYyyxvANjk5N+BXwp28SYw7mgoq43A85Y/VhawF7gOTAJjRZJoiW+Aj/z/SaukLG9PAHdMf57uYgb41M0oAYvAqgRYB1b6cDkxDZy1sotAsyzQrIT3sPy4JOdZKnk10CePq7sAqLT8XitNtxJgxYcDwNNm2ilaaXkQCBVA2XLLwCM5LXYTPcBjJrCQADNgCrisWA+5e18DP3bYpKrCfs1S/zQpMuAPYNSdHrKNBhTtt8opL6WHBXsR6HdDztlZZH58FnhBtb8k8LDe92FqfBd9FXjF97PA98AXeuV/5jADfGaJ8668XcL3qrNJnw3Zptc1kXEpu8+xPzfthtwctKWKYgL4MpXaybH7gAPAfrPb2fL+Z8s8BXxi2R0Bk3iHBd4BHMmBHdMnR5dzSC3qOg152mf56QwZ/b+n3gUd/La/x9zAwigvAVgFtthaKOKpThPaZVhXFjXF/YDGgd30htKako7pToBr7JTDcjatM2/y/VvALg31B+CkTTFeBPi4UtmlA9XtnNbrSUWX36kex9tx2KfZNpO3FURylkUXvbuUDrdYbj+wwgP+Xe3tjGXOKaF057lcdBVpN6oR8bHXj/cjYjAiahFRavd91oWR1qQj0TKfnKUb2azSC/sV8wbJ3+z7Qa94tZweJ3M6vY/DbcDb8pYpl2GtHs12VEO45N+j6rFtp6xzI6qWt8ENaPh+RBWkw+2Wi64pKvmqABPAQ07IgBOWtuAhtt7v5x23i0quaFcL6ixp7JoTe81upd3SlMs7CeBf7yFsHdm2E8kAAAAASUVORK5CYII=","aspect":0.5405405405405406},"447":{"alpha":"iVBORw0KGgoAAAANSUhEUgAAAEsAAAAwCAYAAABZq4foAAADX0lEQVR42u2bT4hVVRjAf2NTg41JNGJ/RgUpCDe2MAo3RiBNixgphFmatjAqkchNIUiLEKRNUdSikIYoCUQJLShxIYggWSKaomV/TC0ICkuKkenX5ntwusy8d+/Lic7zHDicv9933vm98917znfv7VMpoVbo7yuw6odZBUGBVWAVWAVWgVVgFQQFVoFVYBVYBVaBVRAUWDMS+tu0DQNzgN+BH4HJLvTPAxYCZ0JPz62se4F9wBfAKeAEsB1Y0UDvY8A4cAH4HNgNjGS/tNQ0rlVPOnU4o76gLqjIpHG2+so08r+qz7aR/d/HtLBO/TqZ3CF1p3quMumD6vAUyq5TP6j0PanuUS8ndcfU0ZxhLVePJhN6Vb092u5W11egPT+FsheT9kl1tzqizlXvU9+OetVv1aW5wvo4JnFa3TxN5+WxKlomtTppG0tWz8VoG5hCx1gC9JkcYS1OJvBSB4GH1N+i74EAsihMU/Wz0NdOx7bouzNHWKsTWItrCG1M+m9Sx5Py1hryo9H3F3VJbrDWxY8/1UDwrZC5lIA6ot5VQ3ZpsjpX5QRrFvBH7CKabDrfi/SmSC8AW4CvasieSPrdkdumdCjy1zeQ2w98l5TfB/Y0kL9SSbOBdVuXP3xXpD8DbzaQGwLmR/5sbmfDPyM/t6Hsu8AS4HhN82uFmxPz+yk3WK1/d0EAu1RT9gjwcBdjPh0mfzauX1mZ4fGk/MR/MOb6SA/n6HU4BhyM8magbwbHexAYiPwnubpoXo8L9S3AkzM01hDwXOR/AD7K2UWzIdlZz8RmcWWygd2Yu4tmdnJQ/v4qewWG1cPJmXAwd1hVr8CHNc+KneKguiPR+0AvOP+q7hrDR/VvBliUHLQncjW/drCWJQfdSfWRLpWvSFw3qi/nDGo6WISp7E0mOq7Oa6B4LByEqufVNbmDagcLdb66qwtgqxJQE+qjvQCqEyzCE5o+rdnRof9I3Elbd9SRXgFVBxZqf3hAOwF7KnEGngtT5FqD1br9b0+AvVFp35S07VXv7DVQTWChDqmvVR5u3BM+9StRt60XIbVi089RBoGtwIYo/xVOwwHgHeDxXn4xpJtvd24ADgD3J3VfAiuBi+WVo3+GCWAUOBrlT4G1vQ6q25XVCrcCNwLfXCvvZ/0N/GKy7aWkjCoAAAAASUVORK5CYII=","aspect":1.5625}}; const g=data[id]; if(!g)return '';
 const w=size*Math.min(1,g.aspect),h=size/Math.max(1,g.aspect), mid='ugmask'+key;
 return '<defs><mask id="'+mid+'" maskUnits="userSpaceOnUse" x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'"><image href="data:image/png;base64,'+g.alpha+'" x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'"/></mask></defs><rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" fill="'+col+'" mask="url(#'+mid+')"/>';
}


function renderUranianDialCore({list,q,d,clockwise,z,hits,visible,minorInfo}) {
  let xy = (x, r2) => uranianDialXY(x,r2,d,clockwise), svg = '<svg viewBox="0 0 640 640" aria-label="Uranyen ' + scaleName(d) + ' kadranı"><circle cx="320" cy="320" r="314" fill="#f6f9fe" stroke="#193559" stroke-width="2"/>';
  function ln(x, r2, y, t2, c, w = 1) {
    let [a2, b] = xy(x, r2), [u, v] = xy(y, t2);
    svg += '<line x1="' + a2 + '" y1="' + b + '" x2="' + u + '" y2="' + v + '" stroke="' + c + '" stroke-width="' + w + '"/>';
  }
  function txt(x, r2, label, c, size) {
    let [a2, b] = xy(x, r2);
    svg += '<text x="' + a2 + '" y="' + (b + size * 0.32) + '" text-anchor="middle" font-size="' + size + '" fill="' + c + '">' + esc(label) + "</text>";
  }
  for (let r2 of [278, 257, 121, 93])
    svg += '<circle cx="320" cy="320" r="' + r2 + '" fill="white" stroke="#b3c3d6"/>';
  if (visible("ticks")) for (let i2 = 0; i2 < 360; i2++) {
    let x = i2 * d / 360;
    ln(
      x,
      278,
      x,
      i2 % 5 ? 272 : i2 % 10 ? 267 : 259,
      "#37557a",
      i2 % 5 ? 0.7 : 1.3
    );
  }
  if (visible("ruler")) for (let i2 = 0; i2 < (d === 22.5 ? 15 : 18); i2++) {
    let x = i2 * d / (d === 22.5 ? 15 : 18);
    txt(x, 296, scaleName(x), "#223e66", 15);
  }
  ln(0, 279, 0, 286, "#21456b", 3);
  svg += '<path data-north="0" d="M320 5 l-6 11 h12 Z" fill="#193559"/>';
  if (visible("focus")) ln(z, 258, z + d / 2, 258, "#d69c35", 2);
  if (visible("hits")) for (let r2 of hits.slice(0, 12)) ln(r2.mid, 94, r2.mid, 121, "#cd7941", 2);
  const layout=uranianDialLayout(list,q,d,clockwise);
  layout.placed.forEach(({o:o2,a:a2,r:r2}) => {
    if (visible("link")) ln(o2.x, 257, a2, r2, o2.col);
    let [x, y] = xy(a2, r2);
    svg += '<g data-point="' + list.indexOf(o2) + '" role="button" tabindex="0" style="cursor:pointer"><title>' + esc(o2.n + " · " + deg(o2.x % d)) + '</title><circle cx="' + x + '" cy="' + y + '" r="' + layout.radius + '" stroke="' + (o2 === q ? "#d89c38" : "#e1e8f1") + '" stroke-width="2" fill="' + (o2 === q ? "#fff2d5" : "white") + '"/>';
    const m = Math.floor(mod2(o2.x, d) * 60 + 1e-8);
    const caption = (visible("degree") ? Math.floor(m / 60) + "°" : "") + (visible("minute") ? pad(m % 60) + "′" : "");
    const metrics=uranianDialLabelMetrics(o2.sym,caption,visible("sym"));
    if(layout.radius<19)for(const key of Object.keys(metrics))metrics[key]*=layout.radius/19;
    const sourceGlyph=visible("sym")?uranianSourceGlyph(Number.isInteger(o2.minor)?minorInfo(o2.minor)?.id:(o2.n==="Koç noktası"?"aries":null),x,y+metrics.glyphOffset,metrics.glyphSize,o2.col,list.indexOf(o2)):"";
    if(sourceGlyph)svg+=sourceGlyph;
    else if(visible("sym"))svg+='<text x="'+x+'" y="'+(y+metrics.glyphOffset+metrics.textSize*.34)+'" fill="'+o2.col+'" font-size="'+metrics.textSize+'" text-anchor="middle">'+esc(o2.sym)+'︎</text>';
    if(caption)svg+='<text data-dial-value="" x="'+x+'" y="'+(y+metrics.captionOffset)+'" fill="#173956" font-size="'+metrics.captionSize+'" text-anchor="middle">'+caption+'</text>';
    svg += "</g>";
  });
  svg += '<circle cx="320" cy="320" r="91" fill="white"/>';
  if (visible("center")) {
    txt(0, 34, scaleName(d), "#234d99", 22);
    txt(z, 0, q.n.slice(0, 17), "#162f53", 16);
    txt(d / 2, 32, deg(z % d), "#83521c", 15);
  }
  return {svg:svg+"</svg>",layout};
}


function renderUranianDial({d,list,q,hits=[],uv={},minorId=()=>null}) {
  return renderUranianDialCore({d,list,q,hits,z:q.x,clockwise:uv.clockwise===true,visible:k=>uv[k] ?? !["degree","minute"].includes(k),minorInfo:i=>({id:minorId(i)})});
}

// R63: export policy independent of DOM. Serializer is a platform port.
function chartExportSpec(mode, modes) {
  return {namespace:'http://www.w3.org/2000/svg',width:'1200px',height:'1200px',maxHeight:'none',mime:'image/svg+xml',filename:'AstroNova-'+modes[mode===4?3:mode]+'.svg'};
}
function chartExportPayload(svgMarkup,spec) {
  return {content:svgMarkup,mime:spec.mime,filename:spec.filename};
}
function prepareChartExport(mode,modes,serialize) {
  const spec=chartExportSpec(mode,modes);
  const markup=serialize(spec);
  return markup==null?null:chartExportPayload(markup,spec);
}

// R59: UI-independent selection, inspector formatting and export metadata.
function chartPointSelection(index, currentFocus, mode) {
  return {focus:index<17?index:currentFocus, minorIndex:index>=11&&index<17?index-11:null, redraw:mode===3&&index<17, selectedBody:String(index)};
}
function describeChartPoint(index, values, label, base, formatPosition, formatHouse) {
  if (!values[index]) return label+' · Veri eksik';
  const [x,v]=values[index];
  return label+' · '+formatPosition(x)+(index>=17?'':' · '+formatHouse(x,base)+' · '+(v==null?'Hız uygulanmaz':v.toFixed(4)+'°/gün')+(v<0?' ℞':''));
}


// R60: pure viewport and dial commands; DOM effects remain in adapters.
function chartViewportCommand(zoom, fullscreen, command) {
  return {zoom:command==='reset'?1:command==='in'||command==='out'?Math.max(0.7,Math.min(3,zoom+(command==='in'?0.25:-0.25))):zoom,fullscreen:command==='toggle'?!fullscreen:command==='exit'?false:fullscreen};
}
function chartScrubMove(drag,x,y) {
  const dx=x-drag.x,dy=y-drag.y;
  if(!drag.active && Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx)*1.3)return {status:'cancel',drag};
  if(!drag.active && (Math.abs(dx)<5 || Math.abs(dx)<Math.abs(dy)))return {status:'wait',drag};
  return {status:'move',drag:{...drag,active:true,next:Math.max(-180,Math.min(180,drag.k+Math.round(dx/drag.step)))}};
}
function uranianViewChange(view,id,key,value,checked) {
  return id==='uDialDirection'?{...view,clockwise:value==='cw'}:{...view,[key]:checked};
}


// R62: interaction decisions independent of browser events and DOM nodes.
function chartHighlight(index, rowBody, glyphBody) {
  return {row:Number(rowBody)===index,glyph:glyphBody===String(index)};
}
function chartScrubStart(id,x,y,frame,width) {
  return {id,x,y,k:frame||0,next:frame||0,step:Math.max(8,Math.min(16,width/30)),active:false};
}
function chartScrubFinish(drag,commit,frame,now) {
  return {ignoreUntil:drag.active?now+350:null,commitFrame:drag.active&&commit&&drag.next!==frame?drag.next:null};
}
function uranianPointAction(list,index) {
  const point=list[index];
  return {index,minor:point.minor??null,point};
}

function davisonInputs(ja,jb,a,b,c,d,model=0){
 if(![ja,jb,a,b,c,d].every(Number.isFinite)||Math.abs(a)>=90||Math.abs(c)>=90||Math.abs(b)>180||Math.abs(d)>180)throw Error("Davison: geçersiz tarih veya koordinat.");
 const wrap=x=>((x+180)%360+360)%360-180;
 let lat,lon;
 if(model===0){const delta=wrap(d-b);if(Math.abs(Math.abs(delta)-180)<1e-9)throw Error("180° boylam farkında koordinat ortası belirsiz; başka konum modeli seçin.");lat=(a+c)/2;lon=wrap(b+delta/2);}
 else if(model===1){[lat,lon]=sphereMid(a,b,c,d);if(Math.abs(lat)>=89.999999999)throw Error("Kutup orta noktasında ev hesaplanamaz; başka konum modeli seçin.");lon=wrap(lon);}
 else if(model===2){lat=a;lon=wrap(b);}
 else if(model===3){lat=c;lon=wrap(d);}
 else throw Error("Geçersiz Davison konum modeli.");
 return {jd:ja+(jb-ja)/2,lat,lon};
}
function sphereMid(a2, b, c, d) {
  const R = Math.PI / 180, x = Math.cos(a2 * R) * Math.cos(b * R) + Math.cos(c * R) * Math.cos(d * R), y = Math.cos(a2 * R) * Math.sin(b * R) + Math.cos(c * R) * Math.sin(d * R), z = Math.sin(a2 * R) + Math.sin(c * R);
  if (Math.hypot(x, y, z) < 1e-10) throw Error("Karşıt konumlarda tek bir orta nokta yok.");
  return [Math.atan2(z, Math.hypot(x, y)) / R, Math.atan2(y, x) / R];
}
function compositeChart(A,B,model=0){
 const norm=x=>((x%360)+360)%360;
 const mid=(a,b)=>{if(!Number.isFinite(a)||!Number.isFinite(b))return null;const d=norm(b-a+180)-180;return Math.abs(Math.abs(d)-180)<1e-9?null:norm(a+d/2)};
 const C=A.map((a,i)=>mid(a,B[i]));
 if(model===1||model===2){const asc=C[29];for(let i=0;i<12;i++)C[17+i]=Number.isFinite(asc)?norm((model===2?Math.floor(asc/30)*30:asc)+30*i):null;}
 const h=C.slice(17,29);const gaps=h.map((v,i)=>norm(h[(i+1)%12]-v));
 const valid=h.length===12&&h.every(Number.isFinite)&&gaps.every(v=>v>1e-8)&&Math.abs(gaps.reduce((a,b)=>a+b,0)-360)<1e-6;
 if(!valid)C.fill(null,17,29);
 return {positions:C,valid,ambiguous:A.map((a,i)=>Number.isFinite(a)&&Number.isFinite(B[i])&&Math.abs(norm(B[i]-a)-180)<1e-9?i:null).filter(i=>i!==null)};
}
function relationshipAspects(A,V,indices,limit){
 const rows=[];
 for(const i of indices)for(const j of indices){
  if(!Number.isFinite(A[i])||!Number.isFinite(V[j]))continue;
  const d=Math.abs(((A[i]-V[j]+180)%360+360)%360-180);
  for(const angle of [0,60,90,120,180]){const residual=d-angle;if(Math.abs(residual)<=limit)rows.push({i,j,angle,residual});}
 }
 return rows.sort((a,b)=>Math.abs(a.residual)-Math.abs(b.residual)||a.i-b.i||a.j-b.j||a.angle-b.angle);
}

function relationshipForecastRows(base,moving,limit,angles=[0,60,90,120,180]){
 const rows=[];for(let i=0;i<11;i++)for(const j of [0,1,2,3,4,5,6,7,8,9,10,29,30]){
 if(!Number.isFinite(moving[i])||!Number.isFinite(base[j]))continue;
 const d=Math.abs(((moving[i]-base[j]+180)%360+360)%360-180);
 for(const a of angles)if(Math.abs(d-a)<=limit)rows.push({i,j,a,orb:d-a});}
 return rows.sort((a,b)=>Math.abs(a.orb)-Math.abs(b.orb));
}

function relationshipExactRowsCore(scan,base,movers,from,to,step=0.125){
 const targets=new Map(),events=[],missing=[];
 const norm=x=>((x%360)+360)%360;
 for(const j of [0,1,2,3,4,5,6,7,8,9,10,29,30])if(Number.isFinite(base[j]))for(const a of [0,60,90,120,180])for(const sign of (a===0||a===180?[1]:[1,-1])){const k=norm(base[j]+sign*a);if(!targets.has(k))targets.set(k,[]);targets.get(k).push({j,a});}
 for(const m of movers){try{const staged=[];for(const h of scan(m.read,[...targets.keys()],from,to,step)){const v=m.read(h.t);if(!v||!v.every(Number.isFinite))throw Error('Konum veya hız eksik');if(Math.abs(norm(v[0]-h.angle+180)-180)>1e-6)throw Error('Kesin temas kalıntısı toleransı aştı');for(const r of targets.get(h.angle))staged.push({...r,i:m.i,t:h.t,speed:v[1]});}events.push(...staged);}catch(e){missing.push(m.i);}}
 return {events:events.sort((a,b)=>a.t-b.t),missing};
}

function relationshipExtraTargets(base,extras,dial,axes){
 const norm=x=>((x%360)+360)%360, targets=new Map();
 const add=(x,n,a)=>{const k=norm(x);if(!targets.has(k))targets.set(k,[]);if(!targets.get(k).some(r=>r.n===n&&r.a===a))targets.get(k).push({n,a});};
 const points=[0,1,2,3,4,5,6,7,8,9,10,29,30].filter(i=>uValid(base[i])).map(i=>({n:String(i),x:base[i]})).concat(extras.filter(e=>uValid(e.x)));
 if(axes){
  if(!uDial(dial))return targets;
  for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
    const a=points[i],b=points[j],g=uMidpointGeometry(a.x,b.x,dial);
    if(!g)continue;
    for(const m of g.axes)for(const t of uAxisTargets(m,dial))add(t,a.n+' / '+b.n+(g.equal?' (eşit eksen)':''),g.equal?0:uNorm(t-g.base));
  }
 }
 else for(const e of points)for(const a of [0,60,90,120,180])for(const sign of a===0||a===180?[1]:[1,-1])add(e.x+sign*a,e.n,a);
 return targets;
}

function relationshipExtraScanCore(scan,targets,movers,from,to,step=0.125){
 const events=[],missing=[],angles=[...targets.keys()];
 const seen=new Set();
 for(const m of movers){try{const staged=[];for(const h of scan(m.read,angles,from,to,step)){const v=m.read(h.t);if(!v||!v.every(Number.isFinite))throw Error('Konum veya hız eksik');if(Math.abs(((v[0]-h.angle+180)%360+360)%360-180)>1e-6)throw Error('Kesin temas kalıntısı toleransı aştı');for(const r of targets.get(h.angle)){const key=JSON.stringify([m.n,r.n,r.a,h.t]);if(!seen.has(key)){seen.add(key);staged.push({...r,m:m.n,t:h.t,speed:v[1]});}}}events.push(...staged);}catch{missing.push(m.n);}}return {events:events.sort((a,b)=>a.t-b.t),missing};
}

function relationshipCompositeExtras(a,b){
 const lookup=new Map(b.map(e=>[e.n,e.x]));
 return a.map(e=>{const y=lookup.get(e.n),d=((y-e.x+180)%360+360)%360-180;return {n:e.n,x:Number.isFinite(e.x)&&Number.isFinite(y)&&Math.abs(Math.abs(d)-180)>1e-9?((e.x+d/2)%360+360)%360:null};});
}

function compositeProgressMover(a,b){
 return t=>{const x=a(t),y=b(t);if(!x||!y||![...x,...y].every(Number.isFinite))return null;
 const d=((y[0]-x[0]+180)%360+360)%360-180;
 if(Math.abs(Math.abs(d)-180)<1e-9)return null;
 return [((x[0]+d/2)%360+360)%360,(x[1]+y[1])/2];};
}

function compositeForecastMoversCore(pair,engine,mode,read,uranianSolarMover,uranianProgressMover){
 return Array.from({length:11},(_,i)=>{const individual=(epoch,natal)=>mode===1?uranianSolarMover(natal[i],read(epoch,0,engine)?.[0],epoch,t=>read(t,0,engine)):uranianProgressMover(epoch,t=>read(t,i,engine));return {i,read:compositeProgressMover(individual(pair.J,pair.A),individual(pair.K,pair.B))};});
}

function relationshipMinorRows(A,B,entries,limit){
 const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30], minor=new Set(entries.map(e=>e.i));
 return relationshipAspects(A,B,[...new Set([...ids,...minor])],limit).filter(r=>minor.has(r.i)||minor.has(r.j));
}

// R82: shared forecast preparation; readers are explicit dependencies.
function relationshipForecastData(base,T,engine,epoch,mode,limit,pair,read,solarMover,progressMover){
 if(pair&&mode!==0){const movers=compositeForecastMoversCore(pair,engine,mode,read,solarMover,progressMover),moving=movers.map(m=>m.read(T)?.[0]??null);return {moving,rows:relationshipForecastRows(base,moving,limit),movers};}
 const j=mode===0?T:epoch+(T-epoch)/365.2422;
 let moving=Array.from({length:11},(_,i)=>read(j,i,engine)?.[0]??null);
 if(mode===1){const sun=read(epoch,0,engine)?.[0];moving=solarArcShift(base.slice(0,11),solarArcSigned(sun,moving[0]));}
 return {moving,rows:relationshipForecastRows(base,moving,limit),movers:null};
}
function relationshipExactMovers(base,engine,epoch,mode,customMovers,read,solarMover,progressMover,nodeBlocked){
 const sun=!customMovers&&mode===1?read(epoch,0,engine)?.[0]:null;
 const movers=customMovers??Array.from({length:11},(_,i)=>({i,read:mode===0?t=>read(t,i,engine):mode===1?solarMover(base[i],sun,epoch,t=>read(t,0,engine)):progressMover(epoch,t=>read(t,i,engine))}));
 return movers.map(m=>nodeBlocked(m.i,engine)?{...m,read:()=>null}:m);
}

// R83: reciprocal houses and minor-body data, without UI state.
function relationshipHouseRows(A,B,indices,home){return indices.map(i=>({i,a:home(A[i],B),b:home(B[i],A)}));}
function relationshipMinorData(A,B,J,K,entries,limit,read,home){
 const a=A.slice(),b=B.slice();
 for(const e of entries){a[e.i]=read(J,e.j+11)?.[0]??null;b[e.i]=read(K,e.j+11)?.[0]??null;}
 const rows=relationshipMinorRows(a,b,entries,limit);
 const missing=entries.filter(e=>!Number.isFinite(a[e.i])||!Number.isFinite(b[e.i]));
 const houses=entries.map(e=>({e,a:home(a[e.i],B),b:home(b[e.i],A)}));
 return {a,b,rows,missing,houses};
}

// R84: Ebertin contact calculations, unchanged.
function contactIds(){return [0,1,2,3,4,5,6,7,8,9,10,29,30];}

function contactCheck(limit,period){
 if(!Number.isFinite(limit)||limit<0||limit>1)throw Error('Orb 0–1° olmalıdır.');
 if(![45,90].includes(period))throw Error('Temas ailesi 45° veya 90° olmalıdır.');
}

function contactTargets(V,onlyMid=false){
 const p=contactIds().filter(i=>uValid(V?.[i])).map(i=>({j:i,k:null,x:V[i],equal:false})),out=onlyMid?[]:p.slice();
 for(let a=0;a<p.length;a++)for(let b=a+1;b<p.length;b++){
  const g=uMidpointGeometry(p[a].x,p[b].x,90);
  out.push({j:p[a].j,k:p[b].j,x:g.base,equal:g.equal});
 }
 return out;
}

function contactHit(x,y,limit,period){
 if(!uValid(x)||!uValid(y))return null;
 const sep=Math.abs(uGap(x,y,360)),angle=Math.round(sep/period)*period,error=Math.abs(sep-angle);
 return error<=limit+1e-10?{angle,error}:null;
}

function contactAxisLabel(r){
 return (r.k===null?r.angle:r.angle%180)+'°'+(r.k===null?'':r.equal?' · eşit eksen':' eksen');
}

function contactCosmogramRows(A,B,limit=1,period=45){
 contactCheck(limit,period);
 const a=contactTargets(A),b=contactTargets(B),aa=a.filter(p=>p.k===null),bb=b.filter(p=>p.k===null),rows=[];
 const add=(side,src,dst)=>{const h=contactHit(src.x,dst.x,limit,period);if(h)rows.push({side,i:src.j,j:dst.j,k:dst.k,equal:dst.equal,...h});};
 for(const x of aa)for(const y of b)add('AB',x,y);
 for(const x of bb)for(const y of a)if(y.k!==null)add('BA',x,y);
 return rows.sort((a,b)=>a.error-b.error||a.side.localeCompare(b.side)||a.i-b.i||a.j-b.j||(a.k??-1)-(b.k??-1));
}

function contactPersonalRows(V,limit=1,period=45){
 return contactCosmogramRows(V,V,limit,period).filter(r=>r.side==='AB'&&r.k!==null&&r.i!==r.j&&r.i!==r.k);
}

function contactTransitRows(A,B,moving,limit=1,period=45){
 contactCheck(limit,period);const [a,b]=[contactTargets(A),contactTargets(B)],rows=[];
 for(let i=0;i<11;i++){
  if(!uValid(moving?.[i]))continue;
  const hits=ts=>ts.flatMap(t=>{const h=contactHit(moving[i],t.x,limit,period);return h?[{...t,...h}]:[]});
  const aa=hits(a),bb=hits(b);if(aa.length&&bb.length)rows.push({i,a:aa,b:bb});
 }
 return rows;
}

function contactSolarArc(V,epoch,T,readSun,method=0){
 if(!Number.isFinite(epoch)||!Number.isFinite(T)||T<epoch||![0,1].includes(method))return null;
 const age=(T-epoch)/365.2422;
 let arc;
 if(method===1)arc=age*(3548.33/3600);
 else {
  // For standard human lifetimes one sample pair suffices; unwrap physically
  // compatible forward Sun motion in <= 90 progressed-day chunks for longer spans.
  const a=readSun(epoch)?.[0];if(!uValid(a))return null;
  let prev=a;arc=0;
  const steps=Math.max(1,Math.ceil(age/90));if(steps>100)return null;
  for(let i=1;i<=steps;i++){const x=readSun(epoch+age*i/steps)?.[0];if(!uValid(x))return null;
   const d=solarArcSigned(prev,x);if(d< -1e-10)return null;arc+=d;prev=x;}
 }
 if(!Number.isFinite(arc))return null;
 return {arc,positions:solarArcShift(V,arc)};
}

function contactGraphSamples(T,days,read){
 if(!Number.isFinite(T)||![30,90,180].includes(days))throw Error('Grafik aralığı geçersiz');
 return Array.from({length:days+1},(_,d)=>({t:T+d,positions:Array.from({length:11},(_,i)=>{const x=read(T+d,i)?.[0];return uValid(x)?uNorm(x,45):null;})}));
}

function contactGraphSegments(samples,i){
 const out=[];let prev=null;
 for(let d=0;d<samples.length;d++){const y=samples[d].positions[i];if(!Number.isFinite(y)||y<0||y>=45){prev=null;continue;}if(prev){const delta=y-prev.y;if(Math.abs(delta)<=22.5)out.push([prev.d,prev.y,d,y]);else{const end=delta>0?0:45,other=45-end,dy=delta>0?delta-45:delta+45,f=(end-prev.y)/dy;if(Number.isFinite(f)&&f>=0&&f<=1){out.push([prev.d,prev.y,prev.d+f,end],[prev.d+f,other,d,y]);}}}prev={d,y};}return out;
}

function contactGraphMovingPoint(t,i,k,read){
 const a=read(t,i)?.[0];if(!uValid(a))return null;
 if(k===null)return [a];if(i===k)return null;
 const b=read(t,k)?.[0],g=uMidpointGeometry(a,b,45);return g?[g.base]:null;
}

function contactMidpointPairs(A,B,limit=1,period=45){
 contactCheck(limit,period);
 const rows=[];for(const a of contactTargets(A,true))for(const b of contactTargets(B,true)){const h=contactHit(a.x,b.x,limit,period);if(h)rows.push({a,b,...h});}return rows.sort((a,b)=>a.error-b.error||a.a.j-b.a.j||a.a.k-b.a.k||a.b.j-b.b.j||a.b.k-b.b.k);
}

function contactJointPairs(row,limit=1,period=45){
 contactCheck(limit,period);
 const out=[];for(const a of row.a)for(const b of row.b){const h=contactHit(a.x,b.x,limit,period);if(h)out.push({a,b,...h});}return out;
}

function contactBirthTimeFilter(V,unknown){
 const out=V.slice(); if(unknown){out[29]=null;out[30]=null;} return out;
}

function contactDialRender(A,B,relationshipPersonName,names,body,esc){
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
 return {svg,rows};
}
function contactGraphRender(A,B,T,days,i,mode,movingMode,k,read,relationshipPersonName,names,esc){
 const samples=contactGraphSamples(T,days,(t,j)=>j===i?contactGraphMovingPoint(t,i,movingMode===1?k:null,read):null),segments=contactGraphSegments(samples,i),X=d=>55+d/days*650,Y=y=>250-y/45*220;
 let svg='<svg viewBox="0 0 740 285" role="img" aria-label="45 derece grafik efemeris" style="width:100%;height:auto">';
 const line=(x,y,u,v,c,w=1,opacity=1)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" opacity="${opacity}"/>`;
 for(let y=0;y<=45;y+=5){svg+=line(55,Y(y),705,Y(y),'currentColor',.5,.35)+`<text x="48" y="${Y(y)+4}" text-anchor="end" fill="currentColor" font-size="11">${y}°</text>`;}
 for(let d=0;d<=days;d+=days/6){svg+=line(X(d),30,X(d),250,'currentColor',.5,.3)+`<text x="${X(d)}" y="268" text-anchor="middle" fill="currentColor" font-size="10">+${d}g</text>`;}
 const ids=contactIds();
 for(const [side,v] of [A,B].entries()){const color=side?'#c2410c':'#2563eb',pts=ids.filter(j=>uValid(v[j]));const target=(x,label)=>{const y=((x%45)+45)%45;svg+=`<g><title>${esc(relationshipPersonName(side+1))} · ${esc(label)}</title>`+line(55,Y(y),705,Y(y),color,.7,.45)+'</g>';};for(const j of pts)target(v[j],String(names[j]));if(mode===1)for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const j=pts[a],k=pts[b];target(uMidpointGeometry(v[j],v[k],45).base,names[j]+' / '+names[k]);}}
 for(const [d,y,e,z] of segments)svg+=line(X(d),Y(y),X(e),Y(z),'#16834b',2);
 return {svg,samples};
}

function relationshipExtraExactData({base,T,engine,epoch,days,pair,choice,dialIndex,entriesInput,names,skyPoint,uranianExtraPoints,precisionNatal,uranianSelectedScanBodies,uranianScanRead,precisionPoint,scan}){
 const entries=entriesInput,readExtras=j=>entries.map(e=>({n:e.n,x:skyPoint(j,e.j+11)?.[0]})),extras=pair?relationshipCompositeExtras(readExtras(pair.J),readExtras(pair.K)):readExtras(epoch);
 const dial=[360,90,45,22.5][dialIndex]??90;
 if(choice===2){extras.length=0;extras.push(...(pair?relationshipCompositeExtras(uranianExtraPoints(pair.J,engine),uranianExtraPoints(pair.K,engine)):uranianExtraPoints(epoch,engine)));}
 const targets=relationshipExtraTargets(precisionNatal(base,engine),extras,dial,choice===2);
 const movers=choice===1?entries.map(e=>({n:e.n,read:t=>skyPoint(t,e.j+11)})):uranianSelectedScanBodies({ids:Array.from({length:11},(_,i)=>i)}).map(b=>({n:b.n,read:t=>uranianScanRead(t,b,engine)}));
 if(days>7||targets.size>4000||movers.length>40||targets.size*movers.length>80000)return {limited:true};
 const r=relationshipExtraScanCore(scan,targets,movers,T,T+days);
 if(choice===1){
 const asteroidTargets=relationshipExtraTargets([],extras,dial,false);
 const planets=Array.from({length:11},(_,i)=>({n:names[i],read:t=>precisionPoint(t,i,engine)}));
 const reverse=relationshipExtraScanCore(scan,asteroidTargets,planets,T,T+days);
 r.events.push(...reverse.events);r.events.sort((a,b)=>a.t-b.t);r.missing.push(...reverse.missing);
 }
 return {r,targets,extras};
}

// R87: shared orchestration, no UI state.
function relationshipTimeFlagsCore(a,b,unknownA,unknownB){return [birthTimeUncertain(a)||Number(unknownA||0)===1,birthTimeUncertain(b)||Number(unknownB||0)===1];}
function relationshipExactData({base,T,engine,epoch,mode,days,customMovers,read,solarMover,progressMover,nodeBlocked,precisionNatal,scan}){
 const safeMovers=relationshipExactMovers(base,engine,epoch,mode,customMovers,read,solarMover,progressMover,nodeBlocked);
 return relationshipExactRowsCore(scan,precisionNatal(base,engine),safeMovers,T,T+days,mode===0?0.125:1);
}
function contactTransitData(A,B,T,engine,limit,period,read){
 return contactTransitResult(A,B,T,engine,limit,period,read).rows;
}

// R88: relationship result data shared by UI and independent clients.
function relationshipSynastryData(A,B,limit,home){
 const indices=[0,1,2,3,4,5,6,7,8,9,10,29,30];
 return {rows:relationshipAspects(A,B,indices,limit),houses:relationshipHouseRows(A,B,indices,home)};
}
function relationshipDavisonData(ja,jb,a,b,c,d,model,uncertain,coords){
 const q=davisonInputs(ja,jb,a,b,c,d,model);
 const raw=coords(q.lat,q.lon,q.jd);
 return {...q,positions:uncertain?chartTimeFilter(raw,'Bilinmiyor'):raw};
}

// R89: existing Uranyen relationship calculations, independent of UI.
function uranianLayerMatches(mid,points,d,orb){
  if(![360,90,45,22.5].includes(d)||!Number.isFinite(mid)||!Number.isFinite(orb)||orb<0)return [];
  return points.filter(o=>Number.isFinite(o.y)&&o.y>=0&&o.y<360).map(o=>({n:o.n,gap:uGap(o.y,mid,d)})).filter(o=>Math.abs(o.gap)<=orb+1e-10).sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
function uranianCombinedAxisData(rows,layers,d,orb){
  return rows.map(r=>({...r,directed:uranianLayerMatches(r.mid,layers.directed,d,orb),progressed:uranianLayerMatches(r.mid,layers.progressed,d,orb)})).filter(r=>r.natalDetail.length||r.transitDetail.length||r.directed.length||r.progressed.length);
}
function uranianAxisRequest(request){
  const fail=message=>({success:false,data:null,warnings:[],errors:[message]});
  if(!request||!Array.isArray(request.points)||!Array.isArray(request.natal)||!Array.isArray(request.progressed)||!Array.isArray(request.labels)||!uDial(request.dial)||!Number.isFinite(request.orb)||request.orb<0)return fail('Geçersiz eksen isteği');
  const {points,focus,dial,orb,natal,progressed,labels,extraNatal=[],extraProgressed=[]}=request;
  if(!Array.isArray(extraNatal)||!Array.isArray(extraProgressed)||points.some(o=>!o||typeof o.n!=='string'))return fail('Geçersiz gösterge listesi');
  const prepared=uranianNatalTargets(points,focus,dial,orb);
  if(!prepared.q)return fail('Geçerli natal konum yok.');
  const layers=uranianTimedLayers(natal,progressed,labels,extraNatal,extraProgressed);
  const hits=prepared.rows.filter(r=>Math.abs(r.gap)<=orb+1e-10);
  return {success:true,data:{...prepared,hits,layers,combined:uranianCombinedAxisData(hits,layers,dial,orb)},warnings:layers.arc===null?['Solar Arc verisi eksik']:[],errors:[]};
}
function uranianCrossPictures(A,B,labels,d,orb,options={}) {
  if(![22.5,45,90,360].includes(d)||!Number.isFinite(orb)||orb<0) return [];
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=uNorm;
  const gap=(x,y)=>Math.abs(uGap(x,y,d));
  const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30,...(options.asteroids?[11,12,13,14,15,16]:[])];
  const points=(v,p)=>ids.filter(i=>valid(v?.[i])).map(i=>({n:p+' · '+labels[i],x:v[i]}));
  const extras=(v,p)=>(v||[]).filter(o=>o&&typeof o.n==='string'&&valid(o.x)).map(o=>({n:p+' · '+o.n,x:o.x}));
  const a=points(A,'A').concat(extras(options.extraA,'A')),b=points(B,'B').concat(extras(options.extraB,'B'));
  const pairs=(v,w)=>v.flatMap((x,i)=>(w||v.slice(i+1)).flatMap(y=>{
    const g=uMidpointGeometry(x.x,y.x,d);
    return g.axes.map((m,branch)=>({n:x.n+' / '+y.n+(g.equal?' (eşit eksen '+(branch+1)+')':branch?' (karşı eksen)':''),x:m,parts:[x.n,y.n],branch,geometry:g}));
  }));
  const ap=pairs(a),bp=pairs(b),out=[];
  const primary=rows=>rows.filter(r=>r.branch===0);
  const limit=Number.isInteger(options.limit)&&options.limit>0?options.limit:Infinity;
  let total=0;
  const worse=(a,b)=>a.orb>b.orb||(a.orb===b.orb&&a.seq>b.seq);
  const keep=(r)=>{const seq=total++;if(limit===Infinity){out.push(r);return;}r.seq=seq;
    if(out.length<limit){let i=out.push(r)-1;while(i>0){const p=(i-1)>>1;if(!worse(out[i],out[p]))break;[out[i],out[p]]=[out[p],out[i]];i=p;}return;}
    if(!worse(out[0],r))return;out[0]=r;let i=0;while(true){let j=i*2+1;if(j>=out.length)break;if(j+1<out.length&&worse(out[j+1],out[j]))j++;if(!worse(out[j],out[i]))break;[out[i],out[j]]=[out[j],out[i]];i=j;}
  };
  const match=(left,right,type)=>{
    const index=right.map((y,i)=>({y,i,k:norm(y.x,d)})).sort((a,b)=>a.k-b.k);
    const lower=k=>{let l=0,h=index.length;while(l<h){const m=(l+h)>>>1;if(index[m].k<k)l=m+1;else h=m;}return l;};
    for(const x of left){
      const k=norm(x.x,d), candidates=[];
      const collect=(lo,hi)=>{for(let i=lower(lo);i<index.length&&index[i].k<=hi;i++)candidates.push(index[i]);};
      const pad=1e-10;
      if(orb+pad>=d/2)collect(0,d);
      else {const lo=k-orb-pad,hi=k+orb+pad;collect(Math.max(0,lo),Math.min(d,hi));if(lo<0)collect(d+lo,d);if(hi>=d)collect(0,hi-d);}
      candidates.sort((a,b)=>a.i-b.i);
      for(const {y} of candidates){const g=gap(x.x,y.x);if(g>orb+1e-10)continue;if((x.parts||[x.n]).some(n=>(y.parts||[y.n]).includes(n)))continue;const axis=x.geometry&&y.geometry?(x.geometry.equal||y.geometry.equal?'Eşit eksen':uAxisKind(y.geometry.base,x.geometry,d)):x.geometry?uAxisKind(y.x,x.geometry,d):y.geometry?uAxisKind(x.x,y.geometry,d):relationshipAxisKind(x.x,y.x,d);keep({type,left:x.n,right:y.n,a:x.x,b:y.x,orb:g,axis});}
    }
  };
  match(ap,b,'A/A = B');match(a,bp,'A = B/B');match(primary(ap),bp,'A/A = B/B');
  if(options.mixed){const ab=pairs(a,b);match(ab,a,"A/B = A");match(ab,b,"A/B = B");match(primary(ap),ab,"A/A = A/B");match(primary(ab),bp,"A/B = B/B");}
  out.sort((x,y)=>x.orb-y.orb||(x.seq??0)-(y.seq??0));
  if(limit!==Infinity){for(const r of out)delete r.seq;Object.defineProperty(out,"total",{value:total});}
  return out;
}
function relationshipAxisKind(a,b,d){
 const norm=uNorm;
 const residual=uGap(b,a,d);
 const axis=norm(b-a-residual,360);
 return Math.min(axis,360-axis)<1e-8?'Doğrudan':Math.abs(axis-180)<1e-8?'Karşı eksen':'Dolaylı '+axis.toFixed(1)+'°';
}

// R90: explicit ephemeris dependencies.
function uranianRelationshipIndicators(j,{cfg,names,builtNames,userBodies},providers) {
  const out=[];
  const add=(n,x)=>{if(Number.isFinite(x)&&x>=0&&x<360)out.push({n,x});};
  const labels=names.slice(11,17).concat(builtNames,userBodies.map(v=>v.n));
  for(const i of uranianAsteroidSelection(cfg,labels.length)) {
    const id=providers.minorId(i);
    add('Asteroid '+id+' · '+labels[i],providers.minorPoint(j,i+11)?.[0]);
  }
  if(cfg.uh!==false) ['Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].forEach((n,i)=>{
    add('Uranyen · '+n,providers.hypothetical(j,i));
  });
  return out;
}
function uranianExtraPointsCore(j,engine,{cfg,names,builtNames,userBodies,minorIds,skyPoint,sw,sid}) {
 return uranianRelationshipIndicators(j,{cfg,names,builtNames,userBodies},{minorId:i=>[1,2,3,4,2060,5145][i]??minorIds[i-6]??userBodies[i-6-minorIds.length]?.id,minorPoint:(j,i)=>skyPoint(j,i,engine),hypothetical:(j,i)=>{try{const flag=engine?4:2,r=sw.swe_calc_ut(j,40+i,flag+sid());return (r[6]&7)===flag&&(r[6]&65536)===sid()?r[0]:null;}catch{return null;}}});
}
function uranianAriesCore(j,engine,{sid,sw}) {
  if(!sid()) return 0;
  try {const flag=engine?4:2,a=sw.swe_get_ayanamsa_ex_checked_ut(j,flag);return (a.flags&7)===flag&&Number.isFinite(a.value)?uNorm(-a.value,360):null;}catch{return null;}
}

// R91: retain missing-data metadata for UI and independent clients.
function contactTransitResult(A,B,T,engine,limit,period,read){
 const moving=Array.from({length:11},(_,i)=>read(T,i,engine)?.[0]??null);
 return {rows:contactTransitRows(A,B,moving,limit,period),missing:moving.map((x,i)=>Number.isFinite(x)?null:i).filter(i=>i!==null)};
}

// R92: prepare both directions of Ebertin Solar Arc without UI state.
function contactSolarData(A,B,J,K,T,read,method,limit,period){
 const aa=contactSolarArc(A,J,T,read,method),bb=contactSolarArc(B,K,T,read,method);
 return [aa,bb].map(d=>d?{...d,rows:[A,B].map(natal=>contactCosmogramRows(d.positions,natal,limit,period).filter(r=>r.side==='AB'))}:null);
}

// R93: independent Contact Cosmogram input and result preparation.
function contactCosmogramData(A,B,unknownA,unknownB,rawOrb=1,family=0){
 A=contactBirthTimeFilter(A,unknownA); B=contactBirthTimeFilter(B,unknownB);
 const raw=String(rawOrb??1).trim().replace(',','.');const limit=Number(raw),period=Number(family??0)===1?90:45;
 const valid=!!raw&&Number.isFinite(limit)&&limit>=0&&limit<=1;
 const missing=[A,B].map((v,i)=>({i,missing:contactIds().filter(j=>!uValid(v?.[j]))})).filter(r=>r.missing.length);
 const rows=valid?contactCosmogramRows(A,B,limit,period):[];
 return {A,B,limit,period,valid,missing,rows};
}

function birthTimeStatus(value){return ['Belirtilmemiş','Biliniyor','Yaklaşık','Bilinmiyor'].includes(value)?value:'Belirtilmemiş';}
function birthTimeUncertain(value){return birthTimeStatus(value)!=='Biliniyor';}
function chartDisplayTimeFilter(raw,status){return birthTimeStatus(status)==='Bilinmiyor'?chartTimeFilter(raw,status):raw;}
function chartTimeNotice(status){const t=birthTimeStatus(status);return t==='Bilinmiyor'?' | Doğum saati bilinmiyor: evler ve eksenler gizli.':t==='Biliniyor'?'':' | Evler ve eksenler geçici: doğum saati '+t.toLowerCase()+'.';}
function chartTimeFilter(raw,status){if(!birthTimeUncertain(status))return raw;const out=raw.slice();for(let i=17;i<=30;i++)out[i]=null;return out;}

// Independent spherical geometry used by the primary-directions audit.
function poleArc(prom, target2, ramc, latitude) {
  const r2 = Math.PI / 180, H = (ramc - target2[0]) * r2, phi = latitude * r2, d = target2[1] * r2;
  const y = Math.cos(d) * Math.sin(H) * Math.sin(phi);
  const x = Math.cos(d) * Math.cos(phi) * Math.cos(H) + Math.sin(d) * Math.sin(phi);
  const pole = Math.asin(Math.max(-1, Math.min(1, y / Math.hypot(x, y))));
  const arc = oblique(prom[0], prom[1], pole / r2) - oblique(target2[0], target2[1], pole / r2);
  return Number.isFinite(arc) ? arc : null;
}
function oblique(ra, dec, pole) {
  const r2 = Math.PI / 180;
  return ra + Math.asin(Math.tan(dec * r2) * Math.tan(pole * r2)) / r2;
}


// R32: fixed natal significator; rotate promissor with the apparent diurnal
// motion (H increases westwards). All arguments degrees, tropical of date.
const R32_RAD=Math.PI/180,R32_NAIBOD=3548.33/3600,R32_YEAR=365.2422;
const r32Norm=x=>((x%360)+360)%360;
const r32Signed=x=>r32Norm(x+180)-180;
const r32Sin=x=>Math.sin(x*R32_RAD),r32Cos=x=>Math.cos(x*R32_RAD),r32Tan=x=>Math.tan(x*R32_RAD);
const r32Asin=x=>Math.asin(Math.max(-1,Math.min(1,x)))/R32_RAD;
function r32EQok(q){return Array.isArray(q)&&q.length>=2&&q.slice(0,2).every(Number.isFinite)&&Math.abs(q[1])<90;}
function r32Obliquity(eq){return Number.isFinite(eq)&&eq>0&&eq<90;}
function r32Eq(lon,lat,eps){
  if(![lon,lat,eps].every(Number.isFinite)||Math.abs(lat)>=90||!r32Obliquity(eps))return null;
  const x=r32Cos(lat)*r32Cos(lon),y=r32Cos(lat)*r32Sin(lon),z=r32Sin(lat);
  return [r32Norm(Math.atan2(y*r32Cos(eps)-z*r32Sin(eps),x)/R32_RAD),r32Asin(y*r32Sin(eps)+z*r32Cos(eps))];
}
function r32Semi(dec,phi){
  if(![dec,phi].every(Number.isFinite)||Math.abs(dec)>=90||Math.abs(phi)>=90)return null;
  const u=r32Tan(phi)*r32Tan(dec);
  // Tangency is not a distinct rise and set. No artificial arc.
  return Math.abs(u)<1-1e-12?90+r32Asin(u):null;
}
function r32Axes(q,ramc,phi){
  if(!r32EQok(q)||!Number.isFinite(ramc)||!Number.isFinite(phi)||Math.abs(phi)>=90)return [null,null,null,null];
  const [ra,d]=q,S=r32Semi(d,phi);
  return [S===null?null:ra-S-ramc,ra-ramc,S===null?null:ra+S-ramc,ra+180-ramc];
}
// Placidus-classic / proportional semi-arcs. On each quadrant, preserve
// the significator's fraction of the relevant diurnal/nocturnal semi-arc.
function r32PlacArc(q,s,ramc,phi){
  if(!r32EQok(q)||!r32EQok(s)||!Number.isFinite(ramc))return null;
  const P=r32Semi(q[1],phi),S=r32Semi(s[1],phi);if(P===null||S===null)return null;
  const H=r32Signed(ramc-s[0]),h=Math.abs(H),f=h<=S?h/S:(180-h)/(180-S);
  const targetH=(H<0?-1:1)*(h<=S?f*P:180-f*(180-P));
  return q[0]+targetH-ramc;
}
// Regiomontanus: local coordinates (west, up). The circle through the
// fixed target and North/South horizon points is the plane spanned by
// that target and the N-S axis. Select the SAME oriented semicircle.
// Conservative domain: bodies with distinct rise/set; polar branches
// (which can have zero or multiple solutions) are not presented as precise.
function r32RegioArc(q,s,ramc,phi){
  if(!r32EQok(q)||!r32EQok(s)||!Number.isFinite(ramc)||r32Semi(q[1],phi)===null||r32Semi(s[1],phi)===null)return null;
  const H=ramc-s[0],W=r32Cos(s[1])*r32Sin(H),U=r32Cos(phi)*r32Cos(s[1])*r32Cos(H)+r32Sin(phi)*r32Sin(s[1]);
  if(Math.hypot(W,U)<1e-10)return null;
  // U*west_p - W*up_p = 0, a sin H + b cos H = c.
  const a=U*r32Cos(q[1]),b=-W*r32Cos(phi)*r32Cos(q[1]),c=W*r32Sin(phi)*r32Sin(q[1]),m=Math.hypot(a,b);
  if(m<1e-12||Math.abs(c)>=m*(1-1e-12))return null;
  const alpha=Math.atan2(b,a)/R32_RAD,x=r32Asin(c/m);
  const candidates=[x-alpha,180-x-alpha].filter(h=>{
    const w=r32Cos(q[1])*r32Sin(h),u=r32Cos(phi)*r32Cos(q[1])*r32Cos(h)+r32Sin(phi)*r32Sin(q[1]);
    return W*w+U*u>1e-10;
  });
  return candidates.length===1?q[0]+candidates[0]-ramc:null;
}
function r32Arc(q,s,ramc,phi,method){
  if(method===0)return r32RegioArc(q,s,ramc,phi);
  if(method===1)return r32PlacArc(q,s,ramc,phi);
  // Declination-free diagnostic only, not a full planetary primary method.
  if(method===2&&r32EQok(q)&&r32EQok(s))return q[0]-s[0];
  return null;
}
function r32Sense(raw,sense){
  if(!Number.isFinite(raw)||![1,-1].includes(sense))return null;
  const a=r32Norm(sense*raw);
  return a<1e-10||360-a<1e-10?0:a;
}
function r32Key(which){return which===0?R32_NAIBOD:which===1?1:null;}
function r32Projection(J,arc,key){
  const k=r32Key(key);if(![J,arc].every(Number.isFinite)||arc<0||arc>=360||!k)return null;
  const age=arc/k;return {age,date:J+age*R32_YEAR};
}
function r32Coordinates(j,read,epsilon,mode,aspect=0){
  // Zodiacal: ecliptic ray in longitude. Body latitude retained only for
  // conjunction in mode 2; all non-conjunction rays zero latitude.
  // Mundane conjunction uses real equatorial RA/Dec, no zodiac rays.
  if(mode===1&&aspect!==0)return null;
  const a=read(j,mode===1?2048:0);
  if(!r32EQok(a))return null;
  if(mode===1)return [r32Norm(a[0]),a[1]];
  if(mode!==0&&mode!==2)return null;
  return r32Eq(a[0]+aspect,mode===2&&aspect===0?a[1]:0,epsilon);
}
function r32Model(J,read,ramc,eps,phi,opt){
  if(![J,ramc,eps,phi].every(Number.isFinite)||!r32Obliquity(eps)||Math.abs(phi)>=90)throw Error("Primer direksiyon: koordinat / derece verisi eksik.");
  const {method=0,mode=0,key=0,target=0,aspects=0,sense=0,limit=90,prom=0}=opt;
  if(![0,1,2].includes(method)||![0,1,2].includes(mode)||!r32Key(key)||!Number.isInteger(target)||target<0||target>11||!Number.isInteger(prom)||prom<0||prom>11||![0,1,2].includes(sense)||![60,90,120].includes(limit))throw Error("Primer direksiyon: geçersiz seçenek.");
  const missing=new Set(),all=[];
  const get=(i,a)=>{try{const q=r32Coordinates(J,(t,f)=>read(t,i,f),eps,mode,a);if(q)return q;}catch{} missing.add(i);return null;};
  const s=target?get(target-1,0):null;
  const aa=mode===1||!aspects?[0]:[0,60,-60,90,-90,120,-120,180];
  const add=(i,a,t,raw)=>{
    if(!Number.isFinite(raw)){missing.add(i+":"+t);return;}
    for(const v of [1,-1]){
      if(sense&&sense!==(v===1?1:2))continue;
      const arc=r32Sense(raw,v),projection=r32Projection(J,arc,key);
      if(projection)all.push({id:[i,a,t,v].join(':'),i,a,t,v,arc,...projection});
    }
  };
  if(!target||s)for(let i=0;i<11;i++){
    if((prom&&i!==prom-1)||(target&&i===target-1))continue;
    for(const a of aa){
      const q=get(i,a);if(!q)continue;
      if(target)add(i,a,target+3,r32Arc(q,s,ramc,phi,method));
      else r32Axes(q,ramc,phi).forEach((v,t)=>add(i,a,t,v));
    }
  }
  const rows=all.filter(q=>q.age<=limit+1e-10).sort((a,b)=>a.age-b.age||a.id.localeCompare(b.id));
  return {rows,all,missing:[...missing],ramc,eps,opt:{method,mode,key,target,aspects,sense,limit,prom}};
}


// Pure comparison data model; callers supply calculated positions and archive resolver.
function comparisonLayers(views, order, resolveArchive) {
  if (!Array.isArray(order) || order.length < 1 || order.length > 4 || new Set(order).size !== order.length) throw new RangeError('Invalid ring order');
  return order.map(i => {
    if (!Number.isInteger(i) || i < 0) throw new RangeError('Invalid ring index');
    const layer = views[i] || (resolveArchive && resolveArchive(i));
    if (!layer || !Array.isArray(layer.v)) throw new RangeError('Missing ring data');
    return layer;
  });
}
function comparisonRows(layers, list) {
  return list.map(i => ({ index:i, cells:layers.map(layer => ({ longitude:layer.v[i], retrograde:layer.speed?.[i]<0 })) }));
}
function comparisonSelection(order, slot, index, available) {
  if (!Number.isInteger(slot)||slot<0||slot>=order.length||!Number.isInteger(index)||index<0||index>=available) throw new RangeError('Invalid ring selection');
  const next=order.slice(), old=next.indexOf(index);
  if(old>=0) next[old]=next[slot];
  next[slot]=index;
  return next;
}

function comparisonMainLayers({natal,transit,dates,names,notice,calculate,filter,extendRing,uValid,uNorm,solarArcSigned}) {
  const a2 = natal, b = transit;
  const prog = calculate(dates[0] + (dates[1] - dates[0]) / 365.2422);
  function shift(delta) {
    return a2.map((q) => uValid(q?.[0]) && Number.isFinite(delta) ? [uNorm(q[0] + delta), null] : null);
  }
  return [a2, b, prog, shift(solarArcSigned(a2[0]?.[0],prog[0]?.[0])), shift(a2[10] ? -a2[10][0] : null)].map((raw,i2)=>i2===1?raw:filter(raw)).map((raw, i2) => ({ name: names[i2]+(i2===1?"":notice), raw, v: raw.map((q) => q?.[0]), speed: raw.map((q) => q?.[1]) })).map((v,i)=>extendRing(v,[dates[0],dates[1],dates[0]+(dates[1]-dates[0])/365.2422,dates[0],dates[0]][i],i===3?(prog[0]&&a2[0]?prog[0][0]-a2[0][0]:NaN):i===4?(a2[10]?-a2[10][0]:NaN):null))
}

// Archive profile preparation and calculation orchestration, without UI state.
function comparisonProfileLayer(profile, {settings, julianDay, calculate, filter, extend, escape, notice}) {
  const context = {...settings, lat:profile.lat, lon:profile.lon};
  const date = julianDay(profile.date, profile.time, profile.zone);
  const raw = filter(calculate(date, context), profile.birthTimeStatus, context).slice();
  return extend({name:escape(profile.name)+notice(profile.birthTimeStatus), raw, v:raw.map(x=>x?.[0]), speed:raw.map(x=>x?.[1])}, date, context);
}
function comparisonProfiles(existing, cases, normalizeStatus) {
  const next=existing.slice();
  for(const {p:q,name} of cases){
    const profile={name,date:q.date,time:q.time,zone:q.zone,lat:q.lat,lon:q.lon,birthTimeStatus:normalizeStatus(q.birthTimeStatus)};
    if(!next.some(x=>Object.keys(profile).every(k=>x[k]===profile[k]))) next.push(profile);
  }
  return next;
}

// True solar arc = ecliptic motion of the secondary progressed Sun;
// Naibod is a different, fixed mean key. Both preserve all angular separations.
function solarArcSigned(natal,progressed){return uValid(natal)&&uValid(progressed)?uGap(progressed,natal,360):null;}
function solarArcShift(V,arc){return V.map(x=>uValid(x)&&Number.isFinite(arc)?uNorm(x+arc):null);}

// Select the existing six built-in minor bodies, catalog and user additions.
// The ring indexes intentionally skip the twelve house cusps and two axes.
function comparisonMinorEntries({names,builtNames,minorIds,userBodies,layerKeys}) {
  const seen=new Set();
  return names.slice(11,17).concat(builtNames,userBodies.map(o=>o.n)).flatMap((n,j)=>{
    const id=[1,2,3,4,2060,5145][j]??minorIds[j-6]??userBodies[j-6-minorIds.length]?.id;
    if(!layerKeys.includes('minor:'+n)||!Number.isInteger(id)||seen.has(id))return [];
    seen.add(id);
    return [{id,n,j,i:j<6?j+11:j+25}];
  });
}

// Data-only extension. readMinor(epoch,id) supplies a Swiss-validated point.
function comparisonExtendRing(view,epoch,delta,entries,readMinor) {
  const v=view.v.slice(),speed=(view.speed||[]).slice(),raw=(view.raw||[]).slice();
  for(const e of entries)if(e.j>=6){
    const q=Number.isFinite(epoch)?readMinor(epoch,e.id):null;
    const x=q&&Number.isFinite(q[0])&&(delta===null||Number.isFinite(delta))?(delta===null?q[0]:((q[0]+delta)%360+360)%360):null;
    v[e.i]=x;
    speed[e.i]=x===null||delta!==null?null:q[1];
    raw[e.i]=x===null?null:[x,speed[e.i]];
  }
  return {...view,v,speed,raw};
}

// A synchronous, explicit comparison context. The caller owns the backend
// and supplies its previous zodiac configuration for restoration.
function comparisonSession({ephemeris,backend,settings,restoreSettings=settings,engine,entries,julianDay,escape=name=>name,displayOnly=false}) {
  const context={...settings},restore={...restoreSettings},selected=entries.map(entry=>({...entry}));
  const filter=displayOnly?chartDisplayTimeFilter:chartTimeFilter;
  const extend=(view,date,delta,config)=>comparisonExtendRing(view,date,delta,selected,
    (epoch,id)=>ephemeris.minorPoint(backend,epoch,id,config));
  return Object.freeze({
    profileLayer(profile){
      return ephemeris.withSettings(backend,context,restore,()=>comparisonProfileLayer(profile,{
        settings:context,julianDay,
        calculate:(date,config)=>ephemeris.calculate(backend,date,engine,config),
        filter,extend:(view,date,config)=>extend(view,date,null,config),
        escape,notice:chartTimeNotice
      }));
    },
    mainLayers({natal,transit,dates,names}){
      return ephemeris.withSettings(backend,context,restore,()=>comparisonMainLayers({
        natal,transit,dates,names,notice:chartTimeNotice(context.birthTimeStatus),
        calculate:date=>ephemeris.calculate(backend,date,engine,context),
        filter:raw=>filter(raw,context.birthTimeStatus),
        extendRing:(view,date,delta)=>extend(view,date,delta,context),
        uValid,uNorm,solarArcSigned
      }));
    }
  });
}

function chartPairRows(A2,V,aspect,diff,body){
  let rows = [];
  for (let i2 of Array.from({length:11},(_,i)=>i))
    for (let j of Array.from({length:11},(_,i)=>i)) {
      let a2 = aspect(A2[i2], V[j]);
      if (a2)
        rows.push([
          body(i2),
          body(j),
          a2,
          Math.abs(Math.abs(diff(A2[i2], V[j])) - parseInt(a2))
        ]);
    }
  return rows.sort((a2,b)=>a2[3]-b[3]);
}

// R95: harmonic and lunar phase data, independent of UI state.
function harmonicChartData(A2,J,T,ageH,harmOrigin,status,factor){
  const k=ageH===1?(T-J)/365.2422:ageH===2?Math.floor((T-J)/365.2422):factor;
  if(!(k>0&&k<=1e4))throw Error("Katsayı 0–10000 arasında olmalı.");
  const origin=[0,A2[29],A2[0]][harmOrigin||0];
  if(!Number.isFinite(origin)||(Number(harmOrigin||0)===1&&birthTimeUncertain(status)))throw Error("Harmonik: seçilen başlangıç noktası güvenilir değil veya eksik.");
  const v=chartTimeFilter(A2,status).map((x,i2)=>!Number.isFinite(x)||i2>=17&&i2<=28?null:mod2(mod2(x-origin)*k));
  return {k,v};
}
function lunarPhaseEvents(fn,l2,h2,step,scan){return scan(x=>diff(fn(x),0),l2,h2,step);}
function prenatalPhaseOrder(events,J){return events.filter(x=>x<J-1e-7).reverse();}

// R96: return event search and numeric result data.
function planetReturnEvents(natal,i,lo,hi,step,direction,precisionRead,read,crossings){
  let events=crossings(x=>{const v=precisionRead(x,i);return v?[v[0]-natal[0],v[1]]:null;},[0],lo,hi,step).map(r=>r.t);
  if(direction)events=events.filter(x=>(read(x,i)[1]<0?2:1)===direction);
  return events;
}
function planetReturnRows(events,i,natal,read){return events.map(j=>{const v=read(j,i);return {j,longitude:v[0],difference:(3600*Math.abs(diff(v[0],natal[0]))).toFixed(5),motion:Math.abs(v[1])<1e-7?"Durağan":v[1]<0?"Retro":"İleri"};});}
function prenatalPhaseRows(events,J,base,read,home,trig){return events.map(j=>{const v=read(j,1);return {j,days:(J-j).toFixed(3),longitude:v,house:home(v,base),aspect:trig(v,base)};});}
// R97: return search plans and existing solar/lunar search policy.
function returnSearchPlan(type,J,T,A,cfg,jan,long){
  const i=cfg.rplanet??3;
  let lo=T,hi=T+[31,366,1100,4500][cfg.rdays??1],step=i===1?0.125:0.5,fn=x=>long(x,i)-A[i];
  if(type!==54){const phases=[mod2(A[1]-A[0]),0,90,180,270,45,135,225,315];fn=x=>long(x,1)-long(x,0)-phases[cfg.phaseR||0];if(type===56){lo=J-[32,90,180,365][cfg.preDays||0];hi=J;}else hi=T+32;step=0.25;}
  if(hi>jan(2399))hi=jan(2399);
  return {i,lo,hi,step,fn};
}
function solarLunarReturn(i,T,year,birthDate,A,jan,long,scan){
  let j=scan(x=>diff(long(x,i),A[i]),i?T:jan(year),i?T+31:jan(year+1),i?0.5:2)[0],fallback=false;
  if(!j&&!i){const birthday=Date.UTC(year,+birthDate.slice(3,5)-1,+birthDate.slice(0,2))/864e5+24405875e-1;j=scan(x=>diff(long(x,0),A[0]),birthday-4,birthday+4,0.25)[0];fallback=!!j;}
  if(!j)throw Error('Dönüş bulunmadı');return {j,fallback};
}

// R98: existing progression and symbolic direction time scales.
function secondaryProgressDate(J,T){return J+(T-J)/365.2422;}
function progressionDatePlan(type,J,progress,cfg){
  const years=cfg.ageMode?Number((cfg.age??"30").replace(",",".")):progress-J;
  if(!Number.isFinite(years))throw Error("Yaş geçersiz");
  const j=J+years*(type===24?1:cfg.minorMonth?29.530589:27.321661);
  if(j<2378862||j>2597275)throw Error("İlerletilmiş tarih efemeris dışında");
  return {j,years};
}
function tertiaryProgressDate(J,T){return J+(T-J)/27.321661;}
function symbolicDirectionArc(J,T,sense,key,custom){
  const delta=(T-J)/365.2422*(sense?-1:1)*[1,3548.33/3600,custom][key||0];
  if(!Number.isFinite(delta))throw Error("Anahtar geçersiz");
  return delta;
}

function r33InputCoord(v){
 if(typeof v==="string"&&!v.trim())return null;
 const n=Number(String(v).replace(",","."));return Number.isFinite(n)?n:null;
}
function r33Location(lat,lon){return Number.isFinite(lat)&&Math.abs(lat)<90&&Number.isFinite(lon)&&Math.abs(lon)<=180;}
function relocationCoordinates(rawLat,rawLon){const lat=r33InputCoord(rawLat),lon=r33InputCoord(rawLon);return r33Location(lat,lon)?{lat,lon}:null;}
function relocationView(v,filter){const good=v.slice(17,31).every(Number.isFinite)&&houseIndex(0,v)!==null;return {good,shown:good?v:filter(v,"Bilinmiyor")};}
function horarySolarRows(V,seven,valid,sign,delta){return seven.slice(1).map(i=>{const sep=Math.abs(delta(V[i],V[0]));return {i,sep,status:!valid(V[i])||!valid(V[0])?"Eksik":sep<=17/60?"Cazimi":sep<8.5&&sign(V[i])===sign(V[0])?"Yanık":sep<=17?"Işın altında":"Serbest"};});}

// R174: serializable search plan; event scanning is a separate operation.
function returnPlanContractData(id,input){
 const {J,T,positions}=input;
 const jan=y=>Date.UTC(y,0,1)/864e5+2440587.5;
 const {i,lo,hi,step}=returnSearchPlan(id,J,T,positions,input,jan,()=>{throw Error('Unexpected ephemeris read');});
 if(hi<=lo)throw Error('Empty search interval');
 const target=id===54?positions[i]:[mod2(positions[1]-positions[0]),0,90,180,270,45,135,225,315][input.phaseR??0];
 return {i,lo,hi,step,target,kind:id===54?'planet-return':'lunar-phase'};
}

// R179: preserve the plan-only contract; explicit ephemeris settings request real events.
function returnEventContractData(id,input,read){
 const plan=returnPlanContractData(id,input);
 const {i,lo,hi,step,target}=plan;
 const point=(t,k)=>{const p=read(t,k);if(!p||!p.every(Number.isFinite))throw Error('Missing ephemeris point');return p;};
 const sample=t=>{const a=point(t,id===54?i:1);if(id===54)return [a[0]-target,a[1]];const b=point(t,0);return [a[0]-b[0]-target,a[1]-b[1]];};
 let events=crossings(sample,[0],lo,hi,step).map(r=>r.t);
 if(id===54&&input.returnDir)events=events.filter(t=>(point(t,i)[1]<0?2:1)===input.returnDir);
 if(id===56)events=prenatalPhaseOrder(events,input.J);
 return {...plan,events:events.map(j=>{const p=point(j,id===54?i:1);return {j,longitude:p[0],differenceArcsec:Math.abs(diff(sample(j)[0],0))*3600,speed:p[1],...(id===56?{daysBeforeBirth:input.J-j}:{})};})};
}

function crossings(sample, targets, from, to, step = 1/8, onWarning, precomputedStations) {
  if(typeof onWarning==='function')onWarning();
  if(![from,to,step].every(Number.isFinite)||!(from<to)||!(step>0))throw Error("Geçersiz zaman aralığı");
  if(!Array.isArray(targets)||!targets.every(Number.isFinite))throw Error("Geçersiz hedef açısı");
  const wrap=x=>{const r=x%360;return r>=180?r-360:r< -180?r+360:r===0?0:r;};
  const norm=x=>{const r=x%360;return r<0?(r+360)%360:r===0?0:r;};
  const unique=new Map();
  for(const angle of targets)if(!unique.has(norm(angle)))unique.set(norm(angle),angle);
  const list=[...unique.values()];
  if(!list.length)return [];
  const delta=Math.min(step/256,1/256);
  const read=t=>{
    const r=sample(t);
    if(!r||r.length<2||!Number.isFinite(r[0])||!Number.isFinite(r[1]))throw Error("Konum veya hız verisi eksik");
    return r;
  };
  const solve=(a,b,f,tol)=>{
    let u=f(a),v=f(b);
    if(!Number.isFinite(u)||!Number.isFinite(v))throw Error("Kök verisi eksik");
    if(u===0)return a;if(v===0)return b;
    if(Math.sign(u)===Math.sign(v))throw Error("Kök işaret değişimi yok");
    for(let i=0;i<64;i++){
      const m=a+(b-a)/2;if(m===a||m===b)break;
      const w=f(m);if(!Number.isFinite(w))throw Error("Kök verisi eksik");
      if(w===0)return m;
      if(Math.sign(w)===Math.sign(u)){a=m;u=w;}else{b=m;v=w;}
    }
    const t=Math.abs(u)<=Math.abs(v)?a:b;
    if(Math.abs(f(t))>tol)throw Error("Kök kalıntısı toleransı aşıyor; süreksiz veya belirsiz olay");
    return t;
  };
  const out=[],last=new Map(),flat=new Set();
  const emit=(t,angle,direction)=>{
    if(t<from||!(t<to))return;
    if(Math.abs(wrap(read(t)[0]-angle))>1e-6)throw Error("Kesin temas kalıntısı toleransı aşıyor");
    const prev=last.get(angle),eps=2*Number.EPSILON*Math.max(1,Math.abs(t));
    if(prev&&Math.abs(t-prev.t)<=eps)return;
    const event={t,angle,direction};last.set(angle,event);out.push(event);
  };
  let prior=null;
  function segment(a,b,u,v,stationStart=false){
    if(!(b>a))return;
    const movement=wrap(v[0]-u[0]);
    if(Math.abs(movement)>=179.999999||Math.max(Math.abs(u[1]),Math.abs(v[1]))*(b-a)>=180)throw Error("Açısal örnekleme belirsiz; adımı küçültün");
    for(const angle of list){
      const x=wrap(u[0]-angle),y=wrap(v[0]-angle);
      // A plateau is one exact interval, not a series of new events.
      if(x===0&&y===0&&u[1]===0&&v[1]===0){
        if(!flat.has(angle))emit(a,angle,0);flat.add(angle);continue;
      }
      const wasFlat=flat.delete(angle);
      if(!wasFlat&&x===0){
        let direction=stationStart?0:Math.sign(u[1]);
        if(!stationStart&&!direction&&prior!==null){
          const old=wrap(prior[0]-angle);
          if(old*y<0&&Math.abs(old-y)<180)direction=Math.sign(y-old);
        }
        emit(a,angle,direction);
      }
      // The +/-180 branch cut is not a conjunction.
      if(x!==0&&y!==0&&Math.sign(x)!==Math.sign(y)&&Math.abs(x-y)<180){
        const t=solve(a,b,q=>wrap(read(q)[0]-angle),1e-6);
        emit(t,angle,Math.sign(y-x));
      }
      // Right endpoint belongs to the next segment / next requested interval.
    }
    prior=u;
  }
  // Split at independently searched velocity reversals, including sub-grid pairs.
  const stations=precomputedStations??motionStations(t=>read(t)[1],from,to,step);
  if(stations.missing)throw Error("Kesin temas taraması belirsiz: durağanlık veya efemeris verisi doğrulanamadı");
  const cuts=stations.events.map(e=>e.t).filter(t=>t>from&&t<to).sort((a,b)=>a-b);
  let ci=0;
  let a=from,u=read(a);
  while(a<to){
    while(ci<cuts.length&&cuts[ci]<=a)ci++;
    const b=Math.min(to,a+delta,cuts[ci]??Infinity);if(!(b>a))throw Error("Zaman adımı sayısal çözünürlükten küçük");
    const v=read(b);
    if(u[1]!==0&&v[1]!==0&&Math.sign(u[1])!==Math.sign(v[1])){
      const m=solve(a,b,t=>read(t)[1],1e-7),z=read(m);
      // When the extremum is genuinely at the target to floating point precision,
      // represent a tangent once; do not turn a nonzero near miss into a contact.
      segment(a,m,u,z);
      if(m>a&&m<b) {
        for(const angle of list){
          const x=wrap(u[0]-angle),y=wrap(v[0]-angle),w=wrap(z[0]-angle);
          if(Math.abs(w)<=1e-10&&x!==0&&y!==0&&Math.sign(x)===Math.sign(y)&&(w===0||Math.sign(w)===Math.sign(x)))emit(m,angle,0);
        }
      }
      segment(m,b,z,v,true);
    }else segment(a,b,u,v);
    a=b;u=v;
  }
  out.sort((a,b)=>a.t-b.t||a.angle-b.angle);
  // A sampled search cannot certify absence of arbitrary sub-grid contacts.
  Object.defineProperty(out,"completenessCertified",{value:false,enumerable:false});
  return out;
}
function motionStations(read,from,to,step=.25,onWarning){
  if(typeof onWarning==='function')onWarning();
  if(![from,to,step].every(Number.isFinite)||!(from<to)||!(step>0))throw Error("Geçersiz tarama aralığı");
  const delta=Math.min(step/256,1/256),events=[];
  let missing=false,prev=null,zeroStart=null,zeroEnd=null;
  const unresolved=[];
  const diagnostics={missingData:0,rootFailure:0,zeroPlateau:0,examples:[]};
  const issue=(kind,t)=>{diagnostics[kind]++;if(diagnostics.examples.length<30)diagnostics.examples.push({kind,t});};
  const safe=t=>{try{const v=read(t);return Number.isFinite(v)?v:null;}catch{return null;}};
  const solve=(a,b,u,v)=>{
    for(let i=0;i<64;i++){
      const m=a+(b-a)/2;if(m===a||m===b)break;
      const w=safe(m);if(w===null){unresolved.push({kind:"missingDuringRoot",lower:a,upper:b,leftSpeed:u,rightSpeed:v});return null;}if(w===0)return m;
      if(Math.sign(w)===Math.sign(u)){a=m;u=w;}else{b=m;v=w;}
    }
    const t=Math.abs(u)<=Math.abs(v)?a:b;const w=safe(t);
    if(w!==null&&Math.abs(w)<=1e-7)return t;
    unresolved.push({kind:w===null?"missingDuringRoot":"suspectedDiscontinuity",lower:a,upper:b,leftSpeed:u,rightSpeed:v,residual:w});return null;
  };
  // Quadratic extremum probe between regular samples; heuristic, not a proof.
  const extra=[];
  for(let a=from;a<to;){
    const b=Math.min(to,a+delta),m=a+(b-a)/2;
    const u=safe(a),v=safe(m),w=safe(b);
    if(v===null)extra.push(m);
    if(u!==null&&v!==null&&w!==null){
      const d=u-2*v+w;
      if(d!==0&&Math.sign(u)===Math.sign(w)){
        const x=(u-w)/(2*d);
        if(Math.abs(x)<1){const t=m+x*(b-a)/2;if(t>a&&t<b){const q=safe(t);if(q===null||q===0||Math.sign(q)!==Math.sign(u))extra.push(t);}}
      }
    }
    if(!(b>a))throw Error("Invalid step");a=b;
  }
  let ei=0;
  for(let t=from;;){
    const v=safe(t);
    if(v===null){issue("missingData",t);missing=true;prev=null;zeroStart=zeroEnd=null;}
    else if(v===0){
      // A left-boundary zero can be classified only using a valid preceding sign.
      if(t===from){const w=safe(from-delta);if(w!==null&&w!==0)prev={t:from-delta,v:w};else if(w===null){issue("missingData",from-delta);missing=true;}}
      if(zeroStart===null)zeroStart=t;zeroEnd=t;
    }else{
      if(prev&&Math.sign(prev.v)!==Math.sign(v)){
        let root=null;
        if(zeroStart!==null){
          if(zeroStart===zeroEnd)root=zeroStart;
          else {issue("zeroPlateau",zeroStart);missing=true;} // interval of exact zero, unique time is undetermined
        }else root=solve(prev.t,t,prev.v,v);
        if(root===null){if(zeroStart===null)issue("rootFailure",t);missing=true;}
        else if(root>=from&&root<to)events.push({t:root,retro:v<0});
      }
      prev={t,v};zeroStart=zeroEnd=null;
    }
    if(t===to)break;
    while(ei<extra.length&&extra[ei]<=t)ei++;
    const next=Math.min(to,from+(Math.floor((t-from)/delta+1e-7)+1)*delta,extra[ei]??Infinity);if(!(next>t))throw Error("Zaman adımı sayısal çözünürlükten küçük");t=next;
  }
  return {events,missing,resolutionDays:delta,diagnostics,extraProbes:extra.length,unresolved,completenessCertified:false};
}
// Reuse the exact event solver for actual sign and natal-house boundary crossings.
// A tangent (direction zero) is not an ingress. Invalid/missing natal cusps do not
// produce a guessed house number. Each object is a separate transaction.
function transitBoundaryEvents(read,from,to,step,cusps=null,stationBody=null,stationEngine=null){
  const signs=Array.from({length:12},(_,i)=>i*30);
  const norm=x=>{const r=x%360;return r<0?(r+360)%360:r===0?0:r;};
  let valid=Array.isArray(cusps)&&cusps.length===12&&cusps.every(Number.isFinite);
  if(valid){const gaps=cusps.map((x,i)=>norm(cusps[(i+1)%12]-x));valid=gaps.every(x=>x>0)&&Math.abs(gaps.reduce((a,b)=>a+b,0)-360)<1e-6;}
  const out=[];
  // Both reports share a single position cache; station evaluations use same samples.
  const memo=new Map(),sample=t=>{if(!memo.has(t))memo.set(t,read(t));return memo.get(t);};
  for(const h of crossings(sample,signs,from,to,step))if(h.direction!==0){
    const i=Math.round(norm(h.angle)/30)%12;
    out.push({t:h.t,type:"sign",index:h.direction>0?i:(i+11)%12,direction:h.direction});
  }
  if(valid)for(const h of crossings(sample,cusps,from,to,step))if(h.direction!==0){
    const i=cusps.indexOf(h.angle);
    out.push({t:h.t,type:"house",index:(h.direction>0?i:(i+11)%12)+1,direction:h.direction});
  }
  const stations=stationBody===null?motionStations(t=>sample(t)?.[1],from,to,step):qualifiedMotionStationsCore(t=>sample(t)?.[1],from,to,step,stationBody,stationEngine);
  for(const h of stations.events)out.push({...h,type:"station"});
  return {events:out.sort((a,b)=>a.t-b.t),missing:stations.missing,houseMissing:cusps!==null&&!valid};
}


const R29_MAJOR=Object.freeze([0,60,90,120,180]);
const R29_SIGNED=Object.freeze([0,60,-60,90,-90,120,-120,180]);
const R29_LILLY=Object.freeze([[15,12,7,7,7,9,9],[17,12.5,7,8,7.5,12,10]]);
const r29Norm=x=>((x%360)+360)%360;
const r29Wrap=x=>r29Norm(x+180)-180;
const r29Dist=(a,b)=>Math.abs(r29Wrap(a-b));
const r29Valid=x=>Number.isFinite(x)&&x>=0&&x<360;
function r29Orb(i,j,policy,fixed){
  if(policy===0||i>6||j>6)return Number.isFinite(fixed)&&fixed>=0&&fixed<=30?fixed:null;
  if(![1,2].includes(policy)||![i,j].every(v=>Number.isInteger(v)&&v>=0&&v<7))return null;
  return (R29_LILLY[policy-1][i]+R29_LILLY[policy-1][j])/2;
}
function r29AspectState(a,b,angle){
  if(!a||!b||!r29Valid(a[0])||!r29Valid(b[0])||![a[1],b[1],angle].every(Number.isFinite)||angle<0||angle>180)return null;
  const d=r29Wrap(a[0]-b[0]),rate=a[1]-b[1],gaps=angle===0||angle===180?[r29Wrap(d-angle)]:[r29Wrap(d-angle),r29Wrap(d+angle)];
  gaps.sort((x,y)=>Math.abs(x)-Math.abs(y));
  const gap=gaps[0],error=Math.abs(gap),ambiguous=Math.abs(error-180)<1e-8||(gaps.length>1&&Math.abs(error-Math.abs(gaps[1]))<1e-8);
  const phase=error<=1e-6?'Kesin':ambiguous?'Belirsiz':Math.abs(rate)<=1e-7?'Bağıl durağan':gap*rate<0?'Yaklaşan':'Uzaklaşan';
  const signAngle=r29Dist(Math.floor(a[0]/30)*30,Math.floor(b[0]/30)*30);
  return {angle,gap,error,rate,phase,sameSignRelation:signAngle===angle};
}
function r29Closest(a,b,limit,angles=R29_MAJOR){
  if(!Number.isFinite(limit)||limit<0)return null;
  return angles.map(k=>r29AspectState(a,b,k)).filter(v=>v&&v.error<=limit).sort((x,y)=>x.error-y.error||x.angle-y.angle)[0]??null;
}
function r29Pairs(read,J,ids,policy,fixed){
  const p=new Map(ids.map(i=>[i,read(J,i)])),rows=[],missing=[];
  for(const i of ids)if(!p.get(i)||!r29Valid(p.get(i)[0])||!Number.isFinite(p.get(i)[1]))missing.push(i);
  for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){
    const i=ids[a],j=ids[b],limit=r29Orb(i,j,policy,fixed),hit=r29Closest(p.get(i),p.get(j),limit);
    if(hit)rows.push({i,j,limit,...hit});
  }
  return {rows,missing};
}
// Modern *exact perfection* calendar. All windows are actual full sign transits, no clipped starts.
function r29VocCalendar(read,from,to,ids){
  if(![from,to].every(Number.isFinite)||!(to>from)||to-from>93||!Array.isArray(ids)||!ids.length||ids.includes(1)||new Set(ids).size!==ids.length)throw Error("Ay takvimi aralığı geçersiz.");
  const memo=new Map(),get=(t,i)=>{
    let k=t+":"+i;if(!memo.has(k)){const p=read(t,i);if(!p||!r29Valid(p[0])||!Number.isFinite(p[1]))throw Error("Ay takvimi: konum/hız eksik ("+i+").");memo.set(k,p);}
    return memo.get(k);
  };
  const moon=t=>{const p=get(t,1);if(p[1]<=0||p[1]>=24)throw Error("Ay burç hareketi beklenen sınır dışında.");return p;};
  const ingress=crossings(moon,Array.from({length:12},(_,i)=>30*i),from-4,to+4,1).filter(v=>v.direction===1);
  if(ingress.length<2||ingress[0].t>from||ingress.at(-1).t<to)throw Error("Ay giriş/çıkış sınırları eksik.");
  const periods=[];
  for(let i=0;i<ingress.length-1;i++){
    const a=ingress[i],b=ingress[i+1];
    if(b.t<=from||a.t>=to)continue;
    const sign=Math.round(r29Norm(a.angle)/30)%12;
    if(Math.round(r29Norm(b.angle)/30)%12!==(sign+1)%12)throw Error("Ay burç sırası eksik.");
    const events=[];
    for(const j of ids){
      const sample=t=>{const m=moon(t),v=get(t,j);const speed=m[1]-v[1];if(speed<=0||speed>=30)throw Error("Ay bağıl hareketi beklenen sınır dışında.");return [m[0]-v[0],speed];};
      for(const e of crossings(sample,R29_SIGNED,a.t,b.t,1)){
        // The solver's own half-open interval assigns ingress-boundary events to next sign.
        events.push({t:e.t,angle:Math.abs(e.angle),i:j});
      }
    }
    events.sort((x,y)=>x.t-y.t||x.i-y.i||x.angle-y.angle);
    const last=events.at(-1)??null;
    periods.push({sign,ingress:a.t,end:b.t,start:last?.t??a.t,last,events});
  }
  if(!periods.length)throw Error("Ay burç dönemleri bulunamadı.");
  return periods;
}
function r29VocState(periods,T){
  const p=periods.find(v=>v.ingress<=T&&T<v.end);
  return p?{period:p,void:T>=p.start,next:p.events.find(v=>v.t>T)??null}:null;
}

var rulers = [4, 3, 2, 1, 0, 2, 3, 4, 5, 6, 6, 5];
// R30: Lilly CA I, XVIII–XIX (pp. 101–113), XXI (pp.124–127).
// Mathematical contact chronology is independent of the traditional candidate rule.
const R30_IDS=[0,1,2,3,4,5,6],R30_EPS=1/86400;
const R30_DIGNITY=["Yönetim","Yücelim","Üçlü","Terim","Yüz"];
// Lilly printed Ptolemaic terms; not the Egyptian table used elsewhere.
const R30_TERMS=[
 [[5,6],[3,14],[2,21],[4,26],[6,30]],[[3,8],[2,15],[5,22],[6,26],[4,30]],
 [[2,7],[5,14],[3,21],[6,25],[4,30]],[[4,6],[5,13],[2,20],[3,27],[6,30]],
 [[6,6],[2,13],[3,19],[5,25],[4,30]],[[2,7],[3,13],[5,18],[6,24],[4,30]],
 [[6,6],[3,11],[5,19],[2,24],[4,30]],[[4,6],[5,14],[3,21],[2,27],[6,30]],
 [[5,8],[3,14],[2,19],[6,25],[4,30]],[[3,6],[2,12],[5,19],[4,25],[6,30]],
 [[6,6],[2,12],[3,20],[5,25],[4,30]],[[3,8],[5,14],[2,20],[4,26],[6,30]]
];
function r30Dignities(x,sect){
  if(!r29Valid(x)||![0,1,null].includes(sect))throw Error("Resepsiyon konumu / sekt bilgisi geçersiz.");
  const k=Math.floor(x/30),ex=[0,1,-1,5,-1,2,6,-1,-1,4,-1,3][k];
  const tri=[[5,1,2,4],[0,3,6,4]];
  return [rulers[k],ex<0?null:ex,sect===null?(k%4===3?4:null):tri[sect][k%4],R30_TERMS[k].find(v=>x-k*30<v[1])[0],[4,0,3,2,1,6,5][Math.floor(x/10)%7]];
}
function r30Reception(receiver,visitor,sect){
  return r30Dignities(visitor,sect).flatMap((id,k)=>id===receiver?[R30_DIGNITY[k]]:[]);
}
function r30Timeline(read,T,days=7,policy=1,fixed=6){
  if(!Number.isFinite(T)||!Number.isFinite(days)||days<=0||days>30||r29Orb(0,1,policy,fixed)===null)throw Error("Horary tarama girdisi geçersiz.");
  const from=T-7,to=T+days,cache=new Map(),pairCache=new Map(),bodyCache=new Map(),planCache=new Map();
  const get=(t,i)=>{
    const k=t+":"+i;if(!cache.has(k)){
      const p=read(t,i);if(!p||!r29Valid(p[0])||!Number.isFinite(p[1])||Math.abs(p[1])>30)throw Error("Horary konum/hız eksik · "+i);
      cache.set(k,p);
    }return cache.get(k);
  };
  const p=R30_IDS.map(i=>get(T,i)),speed=i=>Math.abs(p[i][1]);
  const sample=(i,j)=>t=>{const a=get(t,i),b=get(t,j);return [a[0]-b[0],a[1]-b[1]];};
  const key=(i,j)=>i<j?i+":"+j:j+":"+i;
  function contacts(i,j){
    if(i===j)return [];
    const k=key(i,j),a=Math.min(i,j),b=Math.max(i,j);
    if(!pairCache.has(k))pairCache.set(k,crossings(sample(a,b),R29_SIGNED,from,to,1).map(q=>({...q,i:a,j:b})));
    // Normalize target relative to the order of the requested bodies.
    return i===a?pairCache.get(k):pairCache.get(k).map(q=>({...q,i,j,angle:-q.angle,direction:-q.direction}));
  }
  function bounds(i){
    if(!bodyCache.has(i)){
      const ing=crossings(t=>get(t,i),Array.from({length:12},(_,k)=>k*30),from,to,1).filter(e=>e.direction!==0);
      const st=motionStations(t=>get(t,i)[1],T,to,1);
      if(st.missing)throw Error("Gezegen yön değişimi doğrulanamadı · "+i);
      bodyCache.set(i,{ing,stations:st.events});
    }return bodyCache.get(i);
  }
  const state=(i,j)=>i===j?null:r29Closest(p[i],p[j],r29Orb(i,j,policy,fixed));
  function plan(i,j){
    const k=i+":"+j;if(planCache.has(k))return planCache.get(k);
    const h=state(i,j),events=contacts(i,j).filter(e=>e.t>T);
    let out={i,j,state:h,events,status:"Orb içinde yaklaşan bağlantı yok",exact:null,break:null,complete:false};
    if(h?.phase==="Kesin")out={...out,status:"Hedef an kesin temas",exact:{t:T,angle:h.angle,i,j},complete:h.sameSignRelation};
    else if(h?.phase==="Yaklaşan"){
      const branch=r29Wrap(p[i][0]-p[j][0]-h.gap),exact=events.find(e=>r29Dist(e.angle,branch)<1e-5)??null;
      out.exact=exact;
      if(!h.sameSignRelation)out.status="Burç ilişkisi ayrışık";
      else{
        const ingress=[...bounds(i).ing.map(e=>({...e,i,kind:"Burç değişimi"})),...bounds(j).ing.map(e=>({...e,i:j,kind:"Burç değişimi"}))].filter(e=>e.t>T).sort((a,b)=>a.t-b.t)[0];
        // Relative-speed reversal, not an individual station alone, breaks applying continuity.
        const rel=motionStations(t=>sample(i,j)(t)[1],T,to,1);
        if(rel.missing)throw Error("Bağıl yön değişimi doğrulanamadı.");
        const turn=rel.events.find(e=>e.t>T);
        let reversal=null;
        if(turn){
          // E.g. Mars slows below Saturn before Mars itself becomes retrograde.
          // Link only a retro station of a body which initially contributed to closure, during the same
          // uninterrupted relative reversal (before next turn, sign ingress, or exact touch).
          const nextTurn=rel.events.find(e=>e.t>turn.t+R30_EPS)?.t??to;
          const stop=Math.min(nextTurn,ingress?.t??to,exact?.t??to);
          const linked=[i,j].filter(a=>h.gap*(a===i?p[i][1]:-p[j][1])<0).flatMap(a=>bounds(a).stations
            .filter(e=>e.t>T&&e.t<stop&&e.retro).map(e=>({...e,i:a}))).sort((a,b)=>Math.abs(a.t-turn.t)-Math.abs(b.t-turn.t))[0];
          reversal={...turn,kind:linked?"Retro dönüş / refranation adayı":"Bağıl yön dönüşü",station:linked??null};
        }
        out.break=[ingress,reversal].filter(Boolean).sort((a,b)=>a.t-b.t)[0]??null;
        if(exact&&exact.t-T<=R30_EPS)out.status="Temas hedef ana 1 saniyeden yakın · sıra belirsiz";
        else if(exact&&out.break&&Math.abs(exact.t-out.break.t)<=R30_EPS)out.status="Eşzamanlı sınır · belirsiz";
        else if(out.break&&(!exact||out.break.t<exact.t))out.status=out.break.kind+" önce";
        else if(exact){out.status="Mevcut uygulama geometrik olarak kesinleşiyor";out.complete=true;}
        else out.status="Tarama süresinde kesinleşme bulunmadı";
      }
    }
    planCache.set(k,out);return out;
  }
  return {T,days,from,to,p,get,speed,contacts,bounds,state,plan};
}
function r30Horary(read,T,A,B,sect,days=7,policy=1,fixed=6){
  if(!R30_IDS.includes(A)||!R30_IDS.includes(B))throw Error("Klasik gösterge seçimi geçersiz.");
  const c=r30Timeline(read,T,days,policy,fixed),p=c.p;
  if(A===B)return {same:true,A,B};
  const direct=c.plan(A,B),other=R30_IDS.filter(i=>i!==A&&i!==B),earlier=[],blocks=[],light=[];
  const recept=(a,b)=>r30Reception(a,p[b][0],sect),speed=c.speed;
  const reception={ab:recept(A,B),ba:recept(B,A)};
  // All exact contacts earlier than the direct exact are listed, regardless of traditional status.
  if(direct.exact&&direct.exact.t>T+R30_EPS){
    for(const x of other)for(const i of [A,B])for(const e of c.contacts(i,x))if(e.t>T+R30_EPS&&e.t<=direct.exact.t+R30_EPS)earlier.push({...e,tie:Math.abs(e.t-direct.exact.t)<=R30_EPS});
    earlier.sort((a,b)=>a.t-b.t);
  }
  const [fast,slow]=speed(A)>speed(B)?[A,B]:[B,A];
  const before=(x,y)=>x&&y&&x.t<y.t-R30_EPS;
  const applying=q=>q?.state?.phase==="Yaklaşan"&&q.complete;
  if(direct.complete&&direct.state?.phase==="Yaklaşan"&&direct.state.angle===0&&speed(fast)>speed(slow)){
    for(const x of other){
      const f=c.plan(x,fast),s=c.plan(x,slow);
      // Ch.XIX printed conjunctional and aspectual cases: faster third catches the first then second.
      if(speed(x)>speed(fast)&&applying(f)&&applying(s)&&f.state.angle===s.state.angle&&before(f.exact,s.exact)&&before(s.exact,direct.exact))
        blocks.push({type:f.state.angle===0?"Bedensel engelleme (prohibition)":"Açısal engelleme (prohibition)",x,events:[f.exact,s.exact]});
      if(speed(x)<speed(slow)&&applying(s)&&s.state.angle===0&&before(s.exact,direct.exact))
        blocks.push({type:"Frustrasyon (frustration)",x,events:[s.exact]});
    }
  }
  for(const x of other){
    for(const [i,j] of [[A,B],[B,A]]){
      const a=c.state(x,i),b=c.state(x,j);
      if(a?.phase!=="Uzaklaşan"||!a.sameSignRelation||b?.phase!=="Yaklaşan"||!b.sameSignRelation||speed(x)<=Math.max(speed(i),speed(j)))continue;
      const q=c.plan(x,j),branch=r29Wrap(p[x][0]-p[i][0]-a.gap),past=c.contacts(x,i).filter(e=>e.t<T-R30_EPS&&r29Dist(e.angle,branch)<1e-5).at(-1)??null;
      const received=recept(i,x).filter(v=>["Yönetim","Üçlü","Terim"].includes(v));
      const interposed=past&&q.exact?R30_IDS.filter(k=>k!==x).flatMap(k=>c.contacts(x,k)).filter(e=>e.t>past.t+R30_EPS&&e.t<=q.exact.t+R30_EPS&&!(e.j===j&&Math.abs(e.t-q.exact.t)<=R30_EPS)).sort((a,b)=>a.t-b.t):[];
      const signBreak=past&&[x,i].some(k=>c.bounds(k).ing.some(e=>e.t>past.t+R30_EPS&&e.t<T));
      const pastMotion=past?motionStations(t=>c.get(t,x)[1]-c.get(t,i)[1],past.t,T,1):null;
      const sourceClean=past&&!signBreak&&pastMotion&&!pastMotion.missing&&!pastMotion.events.some(e=>e.t>past.t+R30_EPS);
      // Simultaneous third contact at source or target is not a clean source-to-target chain.
      if(past&&q.exact)for(const e of R30_IDS.filter(k=>k!==x&&k!==i).flatMap(k=>c.contacts(x,k)))
        if(Math.abs(e.t-past.t)<=R30_EPS)interposed.push(e);
      const separated=direct.state?.phase==="Uzaklaşan"&&direct.state.sameSignRelation&&[0,60,120].includes(direct.state.angle);
      const ok=!!(sourceClean&&applying(q)&&received.length&&!interposed.length&&separated);
      light.push({kind:"Işık aktarımı",i,j,x,ok,past,future:q.exact,received,interposed,reason:[!sourceClean?"Önceki aynı dal teması / süreklilik doğrulanmadı":null,!applying(q)?q.status:null,!received.length?"Kaynak aracı gezegeni yönetim/üçlü/terimle almıyor":null,interposed.length?"Araya kesin temas giriyor":null,!separated?"Ana göstergeler 0°/60°/120° uzaklaşması koşulunda değil":null].filter(Boolean)});
    }
    const a=c.state(A,x),b=c.state(B,x);
    if(a?.phase==="Yaklaşan"&&a.sameSignRelation&&b?.phase==="Yaklaşan"&&b.sameSignRelation&&speed(x)<Math.min(speed(A),speed(B))){
      const f=c.plan(A,x),s=c.plan(B,x),ra=recept(A,x),rb=recept(B,x);
      // Strict "do not behold": no Ptolemaic aspect between their signs (including conjunction).
      const behold=R29_MAJOR.includes(r29Dist(Math.floor(p[A][0]/30)*30,Math.floor(p[B][0]/30)*30));
      const ok=!behold&&!direct.state&&applying(f)&&applying(s)&&ra.length>0&&rb.length>0;
      light.push({kind:"Işık toplanması",i:A,j:B,x,ok,past:null,future:f.exact,second:s.exact,received:ra,receivedB:rb,interposed:[],reason:[behold||direct.state?"Ana göstergeler arasında burç/açı bağlantısı var":null,!applying(f)?f.status:null,!applying(s)?s.status:null,!ra.length||!rb.length?"İki ana gösterge de aracıyı asaletinde almıyor":null].filter(Boolean)});
    }
  }
  return {same:false,A,B,direct,reception,earlier,blocks,light,sect};
}
// Exact thresholds for current lunar sign. Distinct from modern last-exact calendar and full historical judgment.
function r30MoonOrbs(read,T,policy=1,fixed=6){
  const c=r30Timeline(read,T,4,policy,fixed);
  const ing=c.bounds(1).ing.filter(e=>e.direction===1),start=ing.filter(e=>e.t<=T).at(-1)?.t,end=ing.find(e=>e.t>T)?.t;
  if(!Number.isFinite(start)||!Number.isFinite(end))throw Error("Ay burç sınırları eksik.");
  const cuts=[start,end],ids=R30_IDS.filter(i=>i!==1);
  for(const i of ids){
    const lim=r29Orb(1,i,policy,fixed),sample=t=>{const a=c.get(t,1),b=c.get(t,i);if(a[1]-b[1]<=0)throw Error("Ay bağıl hareketi doğrulanamadı.");return [a[0]-b[0],a[1]-b[1]];};
    cuts.push(...crossings(sample,R29_SIGNED.flatMap(x=>[x,x-lim,x+lim]),start,end,1).map(e=>e.t));
    cuts.push(...c.bounds(i).ing.filter(e=>e.t>start&&e.t<end).map(e=>e.t));
  }
  const state=t=>{
    const a=c.get(t,1);let apply=0,sep=0,exact=0;
    for(const i of ids){const b=c.get(t,i),h=r29Closest(a,b,r29Orb(1,i,policy,fixed));if(!h?.sameSignRelation)continue;
      if(h.phase==="Yaklaşan")apply++;else if(h.phase==="Uzaklaşan")sep++;else if(h.phase==="Kesin")exact++;
    }return {apply,sep,exact,kind:apply||exact?"Yaklaşan/kesin orb":sep?"Yalnız ayrılan orb":"Hiç orb bağlantısı yok"};
  };
  const ts=[...new Set(cuts)].sort((a,b)=>a-b),periods=[];
  for(let k=0;k<ts.length-1;k++){
    const a=ts[k],b=ts[k+1];if(b-a<1e-9)continue;
    const kind=state((a+b)/2).kind,prev=periods.at(-1);
    if(prev?.kind===kind)prev.end=b;else periods.push({start:a,end:b,kind});
  }
  return {start,end,periods,current:state(T)};
}


// R27: explicit, independently testable traditional calculation policies.
function classicalTriplicity(x,sect,mode=0){
  if(!uValid(x)||![0,1].includes(sect)||![0,1,2,3].includes(mode))return null;
  const e=Math.floor(x/30)%4;
  // Day principal, night principal, participating (Dorothean).
  const d=[[0,5,6],[3,1,4],[6,2,5],[3,4,1]][e];
  if(mode===1)return sect?[...d]:[d[1],d[0],d[2]];
  if((mode===2||mode===3)&&e===3)return mode===2?[4]:[4,sect?3:1];
  return [d[sect?0:1]];
}
function classicalDignities(x,sect,mode=0){
  const tri=classicalTriplicity(x,sect,mode);
  if(!tri)return null;
  const k=Math.floor(x/30), exalt=[0,1,-1,5,-1,2,6,-1,-1,4,-1,3][k];
  const bounds=[
    [[5,6],[3,12],[2,20],[4,25],[6,30]],[[3,8],[2,14],[5,22],[6,27],[4,30]],
    [[2,6],[5,12],[3,17],[4,24],[6,30]],[[4,7],[3,13],[2,19],[5,26],[6,30]],
    [[5,6],[3,11],[6,18],[2,24],[4,30]],[[2,7],[3,17],[5,21],[4,28],[6,30]],
    [[6,6],[2,14],[5,21],[3,28],[4,30]],[[4,7],[3,11],[2,19],[5,24],[6,30]],
    [[5,12],[3,17],[2,21],[6,26],[4,30]],[[2,7],[5,14],[3,22],[6,26],[4,30]],
    [[2,7],[3,13],[5,20],[4,25],[6,30]],[[3,12],[5,16],[2,19],[4,28],[6,30]]
  ];
  return [[rulers[k]],exalt<0?[]:[exalt],tri,[bounds[k].find(v=>x-k*30<v[1])[0]],[[4,0,3,2,1,6,5][Math.floor(x/10)%7]]];
}
function classicalWeights(v,n){return Array.isArray(v)&&v.length===n&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=99);}
function classicalDignityScore(x,sect,mode,w){
  const d=classicalDignities(x,sect,mode);
  if(!d||!classicalWeights(w,5))return null;
  return Array.from({length:7},(_,i)=>d.reduce((s,rs,k)=>s+(rs.includes(i)?w[k]:0),0));
}

function classicalHousePoints(a,w){
  if(!classicalWeights(w,14)||!a||!Array.from(a.slice(0,7)).every(uValid)||a.length<29||!Array.from(a.slice(17,29)).every(uValid))return null;
  const houses=Array.from({length:7},(_,i)=>houseIndex(a[i],a));
  return houses.every(h=>Number.isInteger(h)&&h>=1&&h<=12)?{houses,points:houses.map(h=>w[h-1])}:null;
}
// MED51U: partial Lord of Geniture candidate; shared Egyptian bounds, not verified Lilly profile.
// MED51V: provisional motion and solar dignity components, degrees/day.
function classicalAccidentalV(i,a,speeds){
 const speed=speeds?.[i], mean=[3548,47436,3548,3548,1887,299,121][i]/3600;
 const motion=i<2?0:Number.isFinite(speed)?(speed>0?4:speed<0?-5:0):null;
 const pace=Number.isFinite(speed)?(Math.abs(speed)>mean?2:Math.abs(speed)<mean?-2:0):null;
 const d=((a[0]-a[i])%360+360)%360, distance=Math.min(d,360-d);
 const orientation=i===0?0:i===1?(d===0||d===180?0:d>180?2:-2):d===0||d===180?0:((i>=4)===(d<180)?2:-2);
 const solar=i===0?0:distance<=17/60+1e-10?5:distance<=8.5&&Math.floor(a[0]/30)===Math.floor(a[i]/30)?-5:distance<17?-4:5;
 return {motion,pace,orientation,solar,complete:motion!==null&&pace!==null};
}
// MED51W: provisional longitude-only aspect and star scoring; 1 degree tolerance is an implementation choice.
function classicalContactsW(i,a,stars){
 const dist=(x,y)=>Math.abs(((x-y+540)%360)-180), near=(x,y,t=0)=>Math.abs(dist(x,y)-t)<=1;
 let aspects=0,nodes=0,fixed=0;const details=[];
 for(const j of [3,5,4,6]){if(i===j)continue;const good=j===3||j===5;for(const [angle,points] of (good?[[0,5],[120,4],[60,3]]:[[0,-5],[180,-4],[90,-3]])){if(near(a[i],a[j],angle)){aspects+=points;details.push([j,angle,points]);}}}
 const node=a[10];if(Number.isFinite(node)){if(near(a[i],node))nodes+=4;if(near(a[i],(node+180)%360))nodes-=4;}
 for(const [name,points] of [['Regulus',6],['Spica',5],['Algol',-5]])if(Number.isFinite(stars?.[name])&&near(a[i],stars[name]))fixed+=points;
 return {aspects,nodes,fixed,details,contactsComplete:Number.isFinite(node)&&['Regulus','Spica','Algol'].every(n=>Number.isFinite(stars?.[n]))};
}
// MED51Y: provisional longitude enclosure and mutual domicile/exaltation reception.
function classicalRelationsY(i,a,sect,dignities=r30Dignities){
 if(!Number.isInteger(i)||i<0||i>6||a.length<7||!Array.from(a.slice(0,7)).every(x=>Number.isFinite(x)&&x>=0&&x<360))return {enclosure:null,reception:null,receptionPairs:[],enclosureCandidate:null};
 const others=Array.from({length:7},(_,j)=>j).filter(j=>j!==i).map(j=>({j,d:((a[j]-a[i])%360+360)%360})).sort((x,y)=>x.d-y.d);
 const tied=others.some((x,k)=>x.d===0||(k>0&&x.d===others[k-1].d));
 const enclosureCandidate=tied?null:([others[0].j,others[others.length-1].j].sort().join(',')==='4,6');
 // Longitude neighbours alone do not establish historical besiegement.
 const enclosure=enclosureCandidate===false?0:null;
 const own=dignities(a[i],sect), receptionPairs=[];
 for(const {j} of others){const other=dignities(a[j],sect);
 const domicile=own[0]===j&&other[0]===i, exaltation=own[1]===j&&other[1]===i;
 const mixed=(own[0]===j&&other[1]===i)||(own[1]===j&&other[0]===i);
 if(domicile||exaltation||mixed)receptionPairs.push({j,domicile,exaltation,mixed,points:domicile?5:exaltation?4:null});
 }
 const reception=receptionPairs.some(p=>p.points===5)?5:receptionPairs.some(p=>p.points===4)?4:receptionPairs.length?null:0;
 return {enclosure,reception,receptionPairs,enclosureCandidate};
}
function classicalLordCandidateU(a,sect,speeds,stars){
  const hp=classicalHousePoints(a,[5,3,1,4,3,0,4,0,2,5,4,0,0,0]);
  if(!hp||![0,1].includes(sect))return null;
  const rows=Array.from({length:7},(_,i)=>{
    const x=a[i],k=Math.floor(x/30),d=r30Dignities(x,sect).map(v=>v===null?[]:[v]);
    const positive=d.reduce((s,rs,j)=>s+(rs.includes(i)?[5,4,3,2,1][j]:0),0);
    const opposite=r30Dignities((x+180)%360,sect).map(v=>v===null?[]:[v]);
    const essential=positive-(opposite[0].includes(i)?5:0)-(opposite[1].includes(i)?4:0)-(positive===0?5:0);
    const house=[5,3,1,4,3,-2,4,-2,2,5,4,-5][hp.houses[i]-1];
    const extra=classicalAccidentalV(i,a,speeds), contacts=classicalContactsW(i,a,stars); const relations=classicalRelationsY(i,a,sect); return {i,essential,house,...extra,...contacts,...relations,total:essential+house+(extra.motion??0)+(extra.pace??0)+extra.orientation+extra.solar+contacts.aspects+contacts.nodes+contacts.fixed};
  });
  const max=Math.max(...rows.map(r=>r.total)), candidates=rows.filter(r=>r.total===max).map(r=>r.i);
  const complete=rows.every(r=>r.complete&&r.contactsComplete);
  const ranked=rows.slice().sort((a,b)=>b.total-a.total);
  return {rows,candidates,complete,scoreGap:complete?ranked[0].total-ranked[1].total:null,selected:complete&&candidates.length===1?candidates[0]:-1};
}
function classicalMatrixTotals(rows,edits={},manual=false){
  const totals=Array(7).fill(0);
  let complete=true;
  const values=rows.map(r=>Array.from({length:7},(_,k)=>{
    const base=r.auto?.[k],id=r.id+"_"+k;
    const custom=manual&&Object.hasOwn(edits,id);
    const v=custom?edits[id]:base;
    if(!Number.isInteger(base)||base<0||!Number.isInteger(v)||v<0||v>999)complete=false;
    if(!Number.isInteger(v)||v<0||v>999)return null;
    totals[k]+=v;return v;
  }));
  return {totals,complete,values};
}
function classicalDefaultBonus(){return [12,6,3,9,7,1,10,5,4,11,8,2,7,6];}
function classicalWinners(xs){return Math.max(...xs)>0?Array.from({length:7},(_,i)=>i).filter(i=>xs[i]===Math.max(...xs)):[];}
function classicalRulerPoints(k,w){return Number.isInteger(k)&&k>=0&&k<7?Array.from({length:7},(_,i)=>i===k?w:0):null;}

function lotSectCore(J,engine,lon,lat,sw){
  if(![J,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{
    const flag=engine?4:2,sun=sw.swe_calc_ut(J,0,flag);
    if(!sun||!Number.isInteger(sun[6])||(sun[6]&7)!==flag||!sun.slice(0,3).every(Number.isFinite)||sun[0]<0||sun[0]>=360)return null;
    // True (not refracted) altitude of the solar centre; tropical ecliptic input.
    const alt=sw.swe_azalt(J,0,[lon,lat,0],0,15,sun.slice(0,3))?.[1];
    return sectFromAltitude(alt);
  }catch{return null;}
}

function prenatalLunarPhase(J,targets,read,scan){
  if(!Number.isFinite(J)||!Array.isArray(targets)||!targets.length||!targets.every(t=>[0,90,180,270].includes(t))||typeof read!=="function")return null;
  try{
    const cache=new Map();
    const sample=t=>{
      if(!cache.has(t)){
        const sun=read(t,0),moon=read(t,1);
        if(!uValid(sun)||!uValid(moon))throw Error("Eksik Güneş/Ay efemerisi");
        cache.set(t,{sun,moon});
      }
      return cache.get(t);
    };
    const hits=[];
    for(const phase of targets){
      const f=t=>{const {sun,moon}=sample(t);return diff(moon-sun,phase);};
      for(const t of scan(f,J-33,J,.25)){
        if(t<J&&Math.abs(f(t))<=1e-5)hits.push({t,phase,...sample(t)});
      }
    }
    return hits.sort((a,b)=>b.t-a.t)[0]??null;
  }catch{return null;}
}



// A syzygy and its selected individual new/full phase are the same physical point.
function syzygyPhaseAlias(keys,event){
  if(!keys.has("preSyzygy")||!event)return null;
  const k=event.phase===0?"pre0":event.phase===180?"pre2":null;
  return k&&keys.has(k)?k:null;
}

function lotDisplayIndices(length,kind="standard"){
  const canonical=[0,1,2,4,5,6,7].filter(i=>i<length);
  const personal=Array.from({length:Math.max(0,length-8)},(_,i)=>8+i);
  return kind==="personal"?personal:canonical;
}
function lotSolarArcRows(lots,labels,indices,arcValue,renderName,renderPosition,renderContacts){
  return indices.map(i=>{
    if(!uValid(lots[i])||!Number.isFinite(arcValue))return [renderName(labels[i]),"Eksik","—"];
    const value=((lots[i]+arcValue)%360+360)%360;
    return [renderName(labels[i]),renderPosition(value),renderContacts(value)];
  });
}
function appendStandardLots(N,X,F){
  const day=F===1,known=F===0||F===1;
  const combine=(a,b,c)=>(((a+b-c)%360)+360)%360;
  // Stable indices 31–38: 34 is retained only for legacy formula references.
  const entries=[
    ["Şans",29,day?1:0,day?0:1],
    ["Ruh",29,day?0:1,day?1:0],
    ["Eros",29,day?3:32,day?32:3],
    ["Evlilik • Venüs / Satürn",29,3,6],
    ["Cesaret",29,day?31:4,day?4:31],
    ["Zafer",29,day?5:32,day?32:5],
    ["Nemesis",29,day?31:6,day?6:31],
    ["Zorunluluk",29,day?31:2,day?2:31]
  ];
  for(const [idx,[n,i,j,k]] of entries.entries()){
    N.push(n);
    X.push((known||idx===3)&&[i,j,k].every(q=>uValid(X[q]))?combine(X[i],X[j],X[k]):null);
  }
}

// R31 · local solar days, unequal hours, selected Dorothean inception diagnostics.
const R31_ORDER=[6,5,4,0,3,2,1],R31_WEEK=[0,1,4,2,5,3,6],R31_EPOCH=2440587.5;
const R31_TOPICS=[[],[2],[3],[6,5],[5],[0,5]];
const R31_BEAM=17; // explicit Lilly-style longitude convention, not Dorotheus' exact visibility model.
const R31_SEC=1/86400;
function r31CivilDay(T,off){
  if(![T,off].every(Number.isFinite)||Math.abs(off)>14/24+1e-9)throw Error("Yerel UTC farkı veya tarih geçersiz.");
  // Snap the civil midnight at sub-millisecond numerical error, not an entire second.
  const d=T+off-R31_EPOCH,n=Math.round(d),day=Math.abs(d-n)<1e-9?n:Math.floor(d);
  return R31_EPOCH+day-off;
}
function r31Weekday(T,off){
  const d=r31CivilDay(T,off)+off-R31_EPOCH;
  return ((Math.round(d)+4)%7+7)%7;
}
function r31Rise(sw,T,i,engine,lon,lat,kind,center=false){
  if(![T,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90||![0,1].includes(engine)||!Number.isInteger(i)||i<0||i>9||![1,2,4,8].includes(kind))return null;
  const ef=engine?4:2;
  try{
    // rise_trans returns a time, not its calculation flags; check selected ephemeris on both ends.
    const valid=t=>{const a=sw.swe_calc_ut(t,i,ef);return a&&Number.isInteger(a[6])&&(a[6]&7)===ef&&a.slice(0,3).every(Number.isFinite);};
    if(!valid(T))return null;
    const j=sw.swe_rise_trans(T,i,null,ef,kind+(center&&kind<=2?768:0),[lon,lat,0],0,15);
    return Number.isFinite(j)&&j>=T&&j<T+2&&valid(j)?j:null;
  }catch{return null;}
}
function r31SolarDay(riseFn,day0,offset){
  if(![day0,offset].every(Number.isFinite))return null;
  const rise=riseFn(day0,1);
  if(!Number.isFinite(rise)||rise<day0||rise>=day0+1)return null;
  // One-second offset avoids returning the identical event. A pathological missing
  // daily rise, or no intervening sunset, must never manufacture planetary hours.
  const set=riseFn(rise+R31_SEC,2),adjacent=riseFn(rise+R31_SEC,1),next=riseFn(day0+1,1);
  // Canonical next civil day's sunrise makes adjoining tables share the identical
  // floating point boundary (the search start otherwise shifts roots by milliseconds).
  if(![set,next,adjacent].every(Number.isFinite)||next<day0+1||next>=day0+2||
     Math.abs(next-adjacent)>R31_SEC||!(rise<set&&set<next&&next-rise>.8&&next-rise<1.2))return null;
  const weekday=r31Weekday(rise,offset),lord=R31_WEEK[weekday],first=R31_ORDER.indexOf(lord);
  const rows=Array.from({length:24},(_,k)=>{
    const a=k<12?rise:set,b=k<12?set:next,n=k%12;
    return {index:k,start:n===0?a:a+(b-a)*n/12,end:n===11?b:a+(b-a)*(n+1)/12,ruler:R31_ORDER[(first+k)%7],night:k>=12};
  });
  return {rise,set,next,weekday,lord,rows,day0};
}
function r31HourEngine(sw,engine,lon,lat,offset){
  const memo=new Map(),get=day0=>{
    const k=Math.round(day0+offset-R31_EPOCH);
    if(!memo.has(k))memo.set(k,r31SolarDay((t,kind)=>r31Rise(sw,t,0,engine,lon,lat,kind),R31_EPOCH+k-offset,offset));
    return memo.get(k);
  };
  const at=T=>{
    const day0=r31CivilDay(T,offset);
    for(const d of [day0,day0-1]){
      const day=get(d);
      if(day&&day.rise<=T&&T<day.next){
        const row=day.rows.find(x=>x.start<=T&&T<x.end);
        if(row)return {...row,lord:day.lord,hour:row.index,day};
      }
    }return null;
  };
  return {get,at};
}
// Zodiacal elongation is directed from the Sun to the Moon, not circular absolute distance.
function r31Lunar(read,T,policy=1,fixed=6){
  const q=R30_IDS.map(i=>read(T,i)),prev=read(T-1,1),next=read(T+1,1);
  if([...q,prev,next].some(v=>!v||!r29Valid(v[0])||!Number.isFinite(v[1])))throw Error("Klasik seçim konum/hız verisi eksik.");
  const elong=r29Norm(q[1][0]-q[0][0]),arc= r29Norm(next[0]-q[1][0]),pastArc=r29Norm(q[1][0]-prev[0]);
  if(!(arc>0&&arc<24&&pastArc>0&&pastArc<24&&q[1][1]>0&&q[1][1]<24))throw Error("Ay günlük hareket sınırı doğrulanamadı.");
  const moon=q[1][0],sign=Math.floor(moon/30),twelfth=r29Norm(sign*30+(moon-sign*30)*12);
  const atPhase=elong<1e-6||360-elong<1e-6?"Yeniay":Math.abs(elong-180)<1e-6?"Dolunay":elong<180?"Büyüyen":"Küçülen";
  const links=R30_IDS.filter(i=>i!==1).map(i=>{
    const limit=r29Orb(1,i,policy,fixed),h=r29Closest(q[1],q[i],limit);
    return h&&h.sameSignRelation?{...h,i,limit}:null;
  }).filter(Boolean);
  return {q,elong,phase:atPhase,arc,pastArc,slow:arc<12,slowing:arc<pastArc,underRays:r29Dist(q[0][0],moon)<=R31_BEAM,
    burnt:sign===6||sign===7,twelfth,twelfthLord:rulers[Math.floor(twelfth/30)],moonLord:rulers[sign],links,
    applying:links.filter(h=>h.phase==="Yaklaşan"||h.phase==="Kesin"),malefics:links.filter(h=>[4,6].includes(h.i))};
}
// Exact event selection uses the common signed root solver, not a sampled position tolerance.
function r31ExactCandidates(read,T,days,A,B,angle){
  if(![T,days,angle].every(Number.isFinite)||days<=0||days>30||A===B||angle<0||angle>180)throw Error("Kesin seçim taraması geçersiz.");
  return crossings(t=>{const a=read(t,A),b=read(t,B);if(!a||!b||!r29Valid(a[0])||!r29Valid(b[0])||![a[1],b[1]].every(Number.isFinite))throw Error("Kesin seçim verisi eksik.");return [a[0]-b[0],a[1]-b[1]];},angle===0||angle===180?[angle]:[angle,-angle],T,T+days,1).map(q=>q.t);
}
function r31MoonCalendar(read,T,days){
  const periods=r29VocCalendar(read,T-4,T+days,R30_IDS.filter(i=>i!==1));
  const events=periods.flatMap(q=>q.events).sort((a,b)=>a.t-b.t);
  const ing=new Map();
  const getIng=i=>{
    if(!ing.has(i))ing.set(i,crossings(t=>read(t,i),Array.from({length:12},(_,k)=>30*k),T-4,T+days+4,1).filter(e=>e.direction!==0));return ing.get(i);
  };
  const at=(t,luna)=>{
    const state=r29VocState(periods,t);if(!state)throw Error("Ay burç dönem sınırı eksik.");
    const prev=events.filter(e=>e.t<t-R31_SEC).at(-1)??null,now=state.period.events.find(e=>Math.abs(e.t-t)<=R31_SEC)??null;
    const next=state.period.events.find(e=>e.t>t+R31_SEC)??null;
    // Moon's relative rate is continuously positive by the calendar solver. Check target sign ingress
    // and the active angle branch/physical orb; the mere fact a future contact exists is insufficient.
    let continuous=false;
    if(next&&!now){
      const h=luna?.links?.find(v=>v.i===next.i&&v.angle===next.angle&&v.phase==="Yaklaşan");
      if(h){
        const target=getIng(next.i);
        continuous=!target.some(e=>e.t>t&&e.t<=next.t+R31_SEC)&&next.t<state.period.end-R31_SEC;
      }
    }
    return {prev,now,next,continuous,void:state.void,period:state.period};
  };
  return {periods,at};
}
function r31DignityAt(i,pos,sect){
  if(!r29Valid(pos)||!R30_IDS.includes(i))return [];
  // Dorothean primary day/night triplicity; Egyptian terms, not Lilly Ptolemaic bounds.
  const k=Math.floor(pos/30),d=classicalDignities(pos,sect===null?1:sect,0);
  return d.flatMap((v,n)=>v.includes(i)&&(n!==2||sect!==null)?[R30_DIGNITY[n]]:[]);
}
function r31HouseInfo(cusps,ac,pos){
  if(!r29Valid(ac)||!Array.isArray(cusps)||cusps.length!==12||!cusps.every(r29Valid))return null;
  const hs=houseIndex(pos,[...Array(17),...cusps]);if(!Number.isInteger(hs)||hs<1||hs>12)return null;
  return {selected:hs,whole:(Math.floor(pos/30)-Math.floor(ac/30)+12)%12+1,angular:[1,4,7,10].includes(hs)};
}
function r31TopicState(q,topic,sect,ac,cusps){
  if(!Array.isArray(R31_TOPICS[topic]))throw Error("Seçim konusu geçersiz.");
  return R31_TOPICS[topic].map(i=>{
    const [pos,v]=q[i],under=i!==0&&r29Dist(pos,q[0][0])<=R31_BEAM;
    const house=r31HouseInfo(cusps,ac,pos),dignities=r31DignityAt(i,pos,sect);
    return {i,under,direct:v>1e-7,retro:v< -1e-7,house,dignities};
  });
}
function r31AltitudeCore(sw,t,i,engine,lon,lat){
  if(![t,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{const f=engine?4:2,a=sw.swe_calc_ut(t,i,f);if((a[6]&7)!==f||!a.slice(0,3).every(Number.isFinite))return null;const v=sw.swe_azalt(t,0,[lon,lat,0],0,15,a.slice(0,3))[1];return Number.isFinite(v)&&Math.abs(v)<=90?v:null;}catch{return null;}
}

function r31ElectionScan({cfg,T,days,step,i2,j,angle,read,orb,off,policy,hours,moonCalendar,voc,houses,sectAt,topic,topicGate}){
  // Preserve the sample scan; the exact mode enumerates roots independent of the sample grid.
  const exact=cfg.approach===3,ts=exact?r31ExactCandidates(read,T,days,i2,j,angle):Array.from({length:Math.round(days/step)},(_,k)=>T+k*step);
  let count=0,rows=[],missingHours=0,missingSect=0,missingHouses=0;
  const needsLunar=cfg.r31Phase||cfg.r31Speed||cfg.r31Beam||cfg.r31Burnt||cfg.r31MoonMal||cfg.r31Next||cfg.r31HouseGate||topicGate;
  const needsHour=cfg.r31Hour||cfg.r31DayLord;
  for(const x of ts){
    if(voc){const state=r29VocState(voc,x);if(!state)throw Error("Ay boşlukta sınırı eksik.");if(state.void!==(cfg.eVoc>=3))continue;}
    const m=read(x,1),a=read(x,i2),b=read(x,j),mer=read(x,2);
    if([m,a,b,mer].some(v=>!v||!r29Valid(v[0])||!Number.isFinite(v[1])))throw Error("Seçim gezegen konumu/hızı eksik; tarama durduruldu.");
    if(cfg.moonS&&Math.floor(m[0]/30)!==cfg.moonS-1)continue;
    const sep=r29Dist(a[0],b[0]);if(!exact&&angle!==null&&Math.abs(sep-angle)>orb)continue;
    if(cfg.weekday&&(r31Weekday(x,off)||7)!==cfg.weekday)continue;
    const phase=angle===null?null:r29AspectState(a,b,angle);
    if(cfg.approach&&phase?.phase!==["","Yaklaşan","Uzaklaşan","Kesin","Bağıl durağan"][cfg.approach]){if(exact)throw Error("Kesin açı kökü doğrulanamadı.");continue;}
    if(cfg.retroE&&(cfg.retroE===1?mer[1]<=1e-7:mer[1]>=-1e-7))continue;
    let h=needsHour?hours.at(x):null;if(needsHour&&!h){missingHours++;continue;}
    if(cfg.r31Hour&&h.ruler!==cfg.r31Hour-1||cfg.r31DayLord&&h.lord!==cfg.r31DayLord-1)continue;
    let l=needsLunar?r31Lunar(read,x,policy,orb):null;
    if(cfg.r31Phase&&l.phase!==["","Büyüyen","Küçülen"][cfg.r31Phase])continue;
    if(cfg.r31Speed&&(cfg.r31Speed===1?l.slow:!(l.slow&&l.slowing)))continue;
    if(cfg.r31Beam&&l.underRays!==(cfg.r31Beam===2)||cfg.r31Burnt&&l.burnt)continue;
    if(cfg.r31MoonMal&&(cfg.r31MoonMal===1?l.malefics.length:l.malefics.some(v=>v.phase==="Yaklaşan"||v.phase==="Kesin")))continue;
    const nxt=cfg.r31Next?moonCalendar.at(x,l):null;
    if(nxt){
      const e=nxt.next,benef=e&&[3,5].includes(e.i)&&[0,60,120].includes(e.angle),mal=e&&[4,6].includes(e.i)&&[0,90,180].includes(e.angle);
      if(cfg.r31Next===1&&!benef||cfg.r31Next===2&&!(benef&&nxt.continuous)||cfg.r31Next===3&&(!e||mal)||cfg.r31Next===4&&!nxt.continuous)continue;
    }
    let anglesH;try{anglesH=houses(x);}catch{missingHouses++;continue;}
    const {ac,cusps}=anglesH;
    if(cfg.ascS&&Math.floor(ac/30)!==cfg.ascS-1)continue;
    const ah=r31HouseInfo(cusps,ac,a[0]);if(!ah){missingHouses++;continue;}if(cfg.houseE&&ah.selected!==cfg.houseE)continue;
    const se=cfg.sunE||topicGate?sectAt(x):null;
    if((cfg.sunE||topicGate)&&se===null){missingSect++;continue;}
    if(cfg.sunE&&se!==(cfg.sunE===1?1:0))continue;
    if(cfg.r31HouseGate){
      const ang=i=>{const z=r31HouseInfo(cusps,ac,l.q[i][0]);return z&&[1,4,7,10].includes(cfg.r31Home===1?z.whole:z.selected);};
      if(cfg.r31HouseGate===1&&!ang(1)||cfg.r31HouseGate===2&&!ang(rulers[Math.floor(ac/30)])||cfg.r31HouseGate===3&&!(ang(1)&&ang(l.moonLord)))continue;
    }
    if(topicGate){const q=r31TopicState(l.q,topic,se,ac,cusps);if(!q.every(v=>v.direct&&!v.under&&(topicGate!==2||v.dignities.length)))continue;}
    count++;
    if(rows.length<250){h=h??hours.at(x);rows.push({x,moon:m[0],ac,sep,phase:phase?.phase??"—",mercury:mer[1]>1e-7?"İleri":mer[1]<-1e-7?"Retro":"Durağan",hour:h,next:nxt});}
  }
  return {exact,count,rows,missingHours,missingSect,missingHouses};
}

// formulas.js
var key = (x) => x.trim().toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i").replace(/\s+/g, " ");
function calcExpression(source, names2, values) {
  if (typeof source !== "string" || !source.trim() || source.length > 360) throw Error("1–360 karakterlik bir ifade girin.");
  if (!Array.isArray(names2) || !Array.isArray(values) || names2.length !== values.length) throw Error("Gösterge verileri uyumsuz.");
  const table2 = new Map();
  names2.forEach((name, idx) => {
    const k = key(name);
    if (table2.has(k)) throw Error("Belirsiz gösterge adı · " + name);
    table2.set(k, values[idx]);
  });
  const tokens = source.replace(/[−–]/g, "-").replaceAll("×", "*").replaceAll("÷", "/").match(/\[[^\]]+\]|\d+(?:[.,]\d+)?°?|[\p{L}_][\p{L}_\d]*|[^\s]/gu) || [];
  let i2 = 0, missing = false;
  function requireToken(t2) {
    if (tokens[i2++] !== t2) throw Error("Beklenen işaret " + t2);
  }
  function atom() {
    const t2 = tokens[i2++];
    if (!t2) throw Error("İfade eksik. Bir gösterge veya sayı ekleyin.");
    if (t2 === "-" || t2 === "+") return (t2 === "-" ? -1 : 1) * atom();
    if (t2 === "(") {
      const x = sum();
      requireToken(")");
      return x;
    }
    if (/^\d/.test(t2)) return Number(t2.replace(",", ".").replace("°", ""));
    if (["antisya", "kontraantisya"].includes(key(t2)) && tokens[i2] === "(") {
      i2++;
      const x = sum();
      requireToken(")");
      return (((key(t2) === "antisya" ? 180 : 0) - x) % 360 + 360) % 360;
    }
    if (key(t2) === "orta" && tokens[i2] === "(") {
      i2++;
      const x = sum();
      requireToken(";");
      const y = sum();
      requireToken(")");
      const d = ((y - x) % 360 + 540) % 360 - 180;
      if (Math.abs(Math.abs(d) - 180) <= 1e-10) throw Error("Tam karşıtlıkta iki orta nokta vardır.");
      return ((x + d / 2) % 360 + 360) % 360;
    }
    const k = key(t2.startsWith("[") ? t2.slice(1, -1) : t2);
    if (!table2.has(k)) throw Error("Tanınmayan gösterge veya işaret " + t2);
    const raw = table2.get(k), v = typeof raw === "function" ? raw() : raw;
    if (!Number.isFinite(v)) {
      missing = true;
      return NaN;
    }
    return v;
  }
  function product() {
    let x = atom();
    while (["*", "/"].includes(tokens[i2])) {
      const op = tokens[i2++], y = atom();
      if (op === "/" && y === 0) throw Error("Sıfıra bölme yapılamaz.");
      x = op === "*" ? x * y : x / y;
    }
    return x;
  }
  function sum() {
    let x = product();
    while (["+", "-"].includes(tokens[i2])) {
      const op = tokens[i2++], y = product();
      x = op === "+" ? x + y : x - y;
    }
    return x;
  }
  const result = sum();
  if (i2 !== tokens.length) throw Error("İşlemi kontrol edin · " + tokens[i2]);
  if (missing) return null;
  if (!Number.isFinite(result) || Math.abs(result) > 1e10) throw Error("Sonuç hesaplama sınırını aşıyor.");
  return (result % 360 + 360) % 360;
}
function evaluateList(items, names2, values) {
  if (!Array.isArray(items) || items.length > 100) throw Error("En fazla 100 formül kullanılabilir.");
  const N = names2.slice(), X = values.slice();
  return items.map((row, i2) => {
    if (!Array.isArray(row) || ![2, 4].includes(row.length) || typeof row[0] !== "string") throw Error("Geçersiz formül dosyası.");
    let name = row[0].trim();
    if (row.length === 4) {
      const base = name.replace(/[<>\[\]\r\n]/g, " ").trim().slice(0, 52) || "Formül";
      name = base;
      for (let j = 2; N.some((n2) => key(n2) === key(name)); j++) name = base + " " + j;
    }
    if (!name || name.length > 60 || /[<>\[\]\r\n]/.test(name)) throw Error("Geçerli bir formül adı girin.");
    if (N.some((n2) => key(n2) === key(name))) throw Error("Bu ad zaten kullanılıyor · " + name);
    const expr = row.length === 2 ? row[1] : row.slice(1).map((k) => {
      if (!Number.isInteger(k) || k < 0 || k >= 39 + i2) throw Error("Geçersiz eski formül.");
      return "[" + N[k < 39 ? k : names2.length + k - 39] + "]";
    }).reduce((a2, b, j) => a2 + (j === 1 ? " + " : " - ") + b);
    const x = calcExpression(expr, N, X);
    N.push(name);
    X.push(x);
    return { name, expr, x };
  });
}


function formulaSourceData(N, X, names, transit, minorIds, natalMinor) {
  const labels = N.slice(0, 39), values = X.slice(0, 39);
  for (let i2 = 0; i2 < 11; i2++) {
    labels.push("Transit " + names[i2]);
    values.push(transit[i2]?.[0]);
  }
  for (let i2 = 0; i2 < minorIds.length; i2++) {
    labels.push("Ast " + minorIds[i2]);
    values.push(() => natalMinor(17 + i2)?.[0]);
  }
  return [labels, values];
}
function formulaStoreData(arr, sources, rows, layerKeys, editing) {
    const valid = evaluateList(arr, ...sources);
    const keys = new Set(layerKeys);
    for (const [i2, v] of rows.entries()) if (keys.delete("lot:" + (8 + i2) + ":" + v.name)) {
      let j = valid.findIndex((r2) => r2.name === v.name);
      if (j < 0 && i2 === editing && valid.length === rows.length) j = i2;
      if (j >= 0) keys.add("lot:" + (8 + j) + ":" + valid[j].name);
    }
    return {custom: valid.map(v => [v.name, v.expr]), layerKeys: [...keys]};
}
function formulaPreviewData(expression, sources, rows, editing) {
  const before = rows.slice(0, editing < 0 ? rows.length : editing);
  return calcExpression(expression, sources[0].concat(before.map(v => v.name)), sources[1].concat(before.map(v => v.x)));
}

const medLillyR=(()=>{
/* MED51Q: provisional historical rule primitives, not a complete Lilly chart engine. */
'use strict';
const norm=x=>((x%360)+360)%360;
const pairs=[[1,-1],[-1,-1],[1,1],[-1,1]];
function longitude(x){if(!Number.isFinite(x))throw new TypeError('Missing longitude');return norm(x);}
function signQuality(x){return pairs[Math.floor(longitude(x)/30)%4].slice();}
function quarterQuality(x){return [[1,1],[1,-1],[-1,-1],[-1,1]][Math.floor(longitude(x)/90)].slice();}
function moonPhase(sun,moon){return quarterQuality(longitude(moon)-longitude(sun));}
function combine(a,b){return a.map((v,i)=>Math.sign(v+b[i]));}
function score(rows){
 const totals=[0,0,0,0];let missing=false,active=0;
 for(const r of rows){const w=r.weight??1;if(!Number.isInteger(w)||w<0||w>1000)throw new RangeError('Invalid weight');if(!w)continue;
 if(!Array.isArray(r.quality)||r.quality.length!==2||r.quality.some(x=>![-1,0,1].includes(x))){missing=true;continue;}
 const [h,m]=r.quality;active+=w*(Math.abs(h)+Math.abs(m));totals[0]+=Math.max(h,0)*w;totals[1]+=Math.max(-h,0)*w;totals[2]+=Math.max(m,0)*w;totals[3]+=Math.max(-m,0)*w;
 }
 const [hot,cold,wet,dry]=totals;const heat=hot-cold,moisture=wet-dry;
 return {hot,cold,wet,dry,heat,moisture,missing,result:missing||!active?'Yetersiz veri':[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']][Math.sign(heat)+1][Math.sign(moisture)+1]};
}
function orientation(sun,planet){const d=norm(longitude(sun)-longitude(planet));return d===0||d===180?null:d<180?'oriental':'occidental';}
function orbLimit(a,b,profile='A'){const profiles={A:[17,12.5,7,8,7.5,12,10],B:[15,12,7,7,7,9,9]};const p=profiles[profile];if(!p||!Number.isInteger(a)||!Number.isInteger(b)||p[a]===undefined||p[b]===undefined)throw new RangeError('Invalid orb input');return (p[a]+p[b])/2;}
function addLordContributors(rows,pos,primary,ids){
 const out=rows.slice();const seen=new Set();
 for(const i of ids){if(!Number.isInteger(i)||i<0||i>6||i===primary||seen.has(i))continue;seen.add(i);
 const row=chartRows(pos,-1,i,'A').find(r=>r.id==='lord');
 out.push({...row,id:`co-lord-${i}`,label:["Güneş","Ay","Merkür","Venüs","Mars","Jüpiter","Satürn"][i]+" / ek hâkim gezegen (manuel)",weight:0});}
 return out;
}
function chartRows(pos,ruler, lord=-1, profile="A", houses=null, ascOrb=1){
 if(!Number.isFinite(ascOrb)||ascOrb<0||ascOrb>15)throw new RangeError("Invalid ASC orb");
 const q=i=>Number.isFinite(pos[i])?signQuality(pos[i]):null;
 const pq=i=>{if(!q(i)||!q(0))return null;if(i===0)return quarterQuality(pos[0]);if(i===1)return moonPhase(pos[0],pos[1]);const o=orientation(pos[0],pos[i]);return o?({2:[[1,0],[0,-1]],3:[[1,1],[0,1]],4:[[1,-1],[0,-1]],5:[[1,1],[0,1]],6:[[-1,1],[0,-1]]}[i]||[])[o==="oriental"?0:1]||null:null;};
 const combined=i=>q(i)&&pq(i)?combine(q(i),pq(i)):null;
 const rows=[{id:"asc",label:"Yükselen",quality:q(29)},{id:"ruler",label:"ASC yöneticisi",quality:combined(ruler),weight:ruler===lord&&lord>=0?3:1},{id:"moon",label:"Ay ve fazı",quality:combined(1),weight:houses?.[1]===1?2:1},{id:"sun",label:"Güneş / mevsim",quality:pq(0)},{id:"lord",label:"Hâkim gezegen",quality:lord===ruler&&lord>=0?[0,0]:combined(lord),weight:lord===ruler&&lord>=0?0:1}];
 if(houses!==null){
 const labels=["Güneş","Ay","Merkür","Venüs","Mars","Jüpiter","Satürn"];
 for(let i=0;i<7;i++){
 if(!Number.isInteger(houses[i])||houses[i]<1||houses[i]>12){rows.push({id:`house-missing-${i}`,label:labels[i]+" / ev eksik",quality:null});continue;}
 if(houses[i]===1&&i!==1)rows.push({id:`house1-${i}`,label:labels[i]+" / 1. ev",quality:combined(i)});
 }
 for(const [i,label,nature] of [[7,"Kuzey Ay Düğümü",[1,1]],[8,"Güney Ay Düğümü",[0,-1]]]){
 if(!Number.isInteger(houses[i])||houses[i]<1||houses[i]>12)rows.push({id:`node-missing-${i}`,label:label+" / ev eksik",quality:null});
 else if(houses[i]===1){const nodeLongitude=Number.isFinite(pos[10])?norm(pos[10]+(i===8?180:0)):null;rows.push({id:`house1-node-${i}`,label:label+" / 1. ev"+(i===8?" (Satürn–Mars ortak kuruluk; deneysel)":" (deneysel)"),longitude:nodeLongitude,signQuality:nodeLongitude===null?null:signQuality(nodeLongitude),quality:nature&&nodeLongitude!==null?combine(signQuality(nodeLongitude),nature):null});}
 }
 }
 for(let i=0;i<7;i++)if(!q(i))rows.push({id:`planet-missing-${i}`,label:`Gezegen ${i} / konum eksik`,quality:null});
 const distance=(a,b)=>Math.abs(norm(a-b+180)-180);
 for(let i=0;i<7;i++){if(!q(i))continue;for(const target of [29,1]){if(i===target||!q(target))continue;const d=distance(pos[i],pos[target]);const angle=[0,60,90,120,180].find(a=>Math.abs(d-a)<=(target===29?ascOrb:orbLimit(i,1,profile)));if(angle===undefined)continue;rows.push({id:`aspect-${target}-${i}`,label:`${["Güneş","Ay","Merkür","Venüs","Mars","Jüpiter","Satürn"][i]} / ${target===29?"ASC":"Ay"} ${angle}°${[4,6].includes(i)&&[90,180].includes(angle)?" / olumsuz açı":""}`,quality:i===0?pq(0):combined(i),malefic:[4,6].includes(i)&&[90,180].includes(angle)});}}
 // The worked example includes the Moon's sign ruler; the general list does not.
 const moonRuler=Number.isFinite(pos[1])?[4,3,2,1,0,2,3,4,5,6,6,5][Math.floor(norm(pos[1])/30)]:-1;
 rows.push({id:"moon-ruler-example",label:"Ay burcu yöneticisi (örnek harita; isteğe bağlı)",quality:combined(moonRuler),weight:0});
 return rows;
}
// Explicit worked-example convention, not the general phase-based method.
function workedExampleRows(pos,ruler,lord,profile="A",houses=null,ascOrb=3.1){
 const rows=chartRows(pos,ruler,lord,profile,houses,ascOrb);
 const saturn=Number.isFinite(pos[6])?combine(signQuality(pos[6]),[-1,-1]):null;
 return rows.map(r=>r.id==="moon-ruler-example"?{...r,weight:1}:((r.id==="ruler"&&ruler===6)||r.id==="aspect-29-6")?{...r,quality:saturn}:r);
}
function balanceReview(r){
 if(r.missing||r.result==='Yetersiz veri')return null;
 const axis=(a,b)=>a+b?100*(a-b)/(a+b):null;
 return {heat:axis(r.hot,r.cold),moisture:axis(r.wet,r.dry)};
}
function historicalClass(result){if(result.missing||result.result==='Yetersiz veri')return 'Yetersiz veri';if(!result.heat||!result.moisture)return 'Dört klasik sınıftan biri belirlenemedi';return result.result;}
return {balanceReview,workedExampleRows,historicalClass,addLordContributors,chartRows,signQuality,quarterQuality,moonPhase,combine,score,orientation,orbLimit};

})();
const elementIdsF=[0,1,2,3,4,5,6,7,8,9,29,30,10];
const elementWeightsF=[3,3,2,2,2,1,1,1,1,1,3,3,0];
function elementTallyF(rows){const e=[0,0,0,0],m=[0,0,0];let missing=false;for(const [k,w] of rows){if(!Number.isFinite(w)||w<0){missing=true;continue;}if(!w)continue;if(!Number.isInteger(k)||k<0||k>11){missing=true;continue;}e[k%4]+=w;m[k%3]+=w;}return {e,m,missing,total:e.reduce((a,b)=>a+b,0)};}

function elementStateCore(positions,session,rawWeights,signOf=x=>Math.floor(((x%360)+360)%360/30)){
 const auto=elementIdsF.map(i=>Number.isFinite(positions[i])?signOf(positions[i]):-1);
 const key=JSON.stringify(elementIdsF.map(i=>Number.isFinite(positions[i])?positions[i]:null));
 if(session?.key===key)return session;
 let weights=elementWeightsF.slice();try{const v=JSON.parse(rawWeights);if(Array.isArray(v)&&v.length===weights.length&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=1000))weights=v;}catch(_){}
 return {key,auto,signs:auto.slice(),weights};
}
function elementResultH(state){return elementTallyF(state.signs.map((k,i)=>[k,state.weights[i]]));}
function elementQualityData(r){return {hot:r.e[0]+r.e[2],cold:r.e[1]+r.e[3],wet:r.e[2]+r.e[3],dry:r.e[0]+r.e[1]};}

function elementPieG(title,labels,values,colors){
 const total=values.reduce((a,b)=>a+b,0);let angle=-Math.PI/2;const point=a=>[80+70*Math.cos(a),80+70*Math.sin(a)].map(x=>x.toFixed(5)).join(' ');
 const slices=total?values.map((v,i)=>{if(!v)return '';const start=angle;angle+=2*Math.PI*v/total;return v===total?'<circle cx="80" cy="80" r="70" fill="'+colors[i]+'"/>':'<path fill="'+colors[i]+'" d="M80 80 L'+point(start)+' A70 70 0 '+(v/total>0.5?1:0)+' 1 '+point(angle)+' Z"/>';}).join(''):'<circle cx="80" cy="80" r="70" fill="none" stroke="#888" stroke-width="2"/>';
 return '<section style="flex:1 1 220px;min-width:0;padding:12px;border:1px solid #8885;border-radius:12px"><h3>'+title+'</h3><svg role="img" aria-label="'+title+'" viewBox="0 0 160 160" style="display:block;width:100%;max-width:220px;margin:auto">'+slices+'</svg>'+labels.map((n,i)=>'<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:12px;height:12px;background:'+colors[i]+';border-radius:3px"></span><span style="flex:1">'+n+'</span><b>'+values[i]+' · '+(total?(100*values[i]/total).toFixed(1)+'%':'—')+'</b></div>').join('')+(total?'':'<p>Geçerli puan yok.</p>')+'</section>';
}

// R174: explicit data-only element calculation, no storage or session dependency.
function elementContractData(input){
 const state=elementStateCore(input.positions,null,JSON.stringify(input.weights??elementWeightsF));
 if(input.signs)state.signs=input.signs.slice();
 const result=elementResultH(state);return {state,result,quality:elementQualityData(result)};
}

const medTransfer20=(()=>{
'use strict';
// Versioned calculation-to-interpretation boundary; no medical inference.
const {score,balanceReview}=medLillyR;
function transfer({method,rows,birthTime='unspecified',lord=null,lordMode='unselected',ascOrb=null,example=false}){
 if(!['A','B','C'].includes(method)||!Array.isArray(rows))throw new TypeError('Invalid method or rows');
 if(!['exact','approximate','unknown','unspecified'].includes(birthTime))throw new TypeError('Invalid birth time status');
 if(lord!==null&&(!Number.isInteger(lord)||lord<0||lord>6))throw new RangeError('Invalid lord');
 if(!['manual','numeric-candidate','unselected'].includes(lordMode)||((lord===null)!==(lordMode==='unselected')))throw new TypeError('Invalid lord mode');
 if(ascOrb!==null&&(!Number.isFinite(ascOrb)||ascOrb<0||ascOrb>15))throw new RangeError('Invalid orb');
 if(example&&method==='C')throw new TypeError('Example requires A/B');
 const r=score(rows), warnings=[];
 if(birthTime!=='exact')warnings.push('birth-time-'+birthTime);
 if(r.missing)warnings.push('missing-contributions');
 if(method!=='C')warnings.push('historical-generalization-unverified');
 if(method!=='C'&&lord===null)warnings.push('lord-unselected');
 if(lordMode==='numeric-candidate')warnings.push('lord-not-historical-verdict');
 if(example)warnings.push('worked-example-convention');
 const blocked=birthTime==='unknown'||r.result==='Yetersiz veri';
 return {schema:'astro-nova.temperament/1',method,example,birthTime,lord,lordMode,ascOrb,status:blocked?'unavailable':warnings.length?'provisional':'calculated',scores:{hot:r.hot,cold:r.cold,wet:r.wet,dry:r.dry},balance:blocked?null:balanceReview(r),mathematicalClass:blocked?null:r.result,warnings,medicalInterpretation:null,contributions:rows.map(x=>({id:x.id,weight:x.weight??1,quality:Array.isArray(x.quality)?x.quality.slice():null}))};
}
return {transfer};

})();
function medTemperScore(v){
 if(!Array.isArray(v)||v.length!==4||v.some(x=>!Number.isFinite(x)||x<0))return null;
 const [a,t,h,s]=v,total=a+t+h+s,hot=a+h,cold=t+s,wet=h+s,dry=a+t;
 const x=Math.sign(hot-cold),y=Math.sign(wet-dry);
 const result=!total?'Yetersiz veri':[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']][x+1][y+1];
 return {total,hot,cold,wet,dry,result};
}
const medInterpret52=(()=>{
function interpret(data){
 const {scores:s,balance:b,status,mathematicalClass}=data;
 if(status==='unavailable'||!b||b.heat===null||b.moisture===null)return {available:false,text:'Her iki nitelik ekseninde yeterli veri olmadan yorum yapılamaz.'};
 const axis=(a,c,x,y)=>a===c?x+' ve '+y+' puanları eşit.':(a>c?x:y)+' karşıt niteliğinden '+Math.abs(a-c)+' puan fazla.';
 const heat=Math.abs(b.heat),moist=Math.abs(b.moisture);
 const dominant=heat===moist?(heat===0?'Belirgin matematiksel fark yok.':'İki eksenin oransal farkı eşit.'):(heat>moist?(b.heat>0?'Sıcaklık':'Soğukluk'):(b.moisture>0?'Nemlilik':'Kuruluk'))+' en belirgin matematiksel eğilimdir.';
 const library={Demevî:'Sıcak ve nemli nitelikler birlikte öne çıkıyor; geleneksel hava benzetmesi.',Safravî:'Sıcak ve kuru nitelikler birlikte öne çıkıyor; geleneksel ateş benzetmesi.',Balgamî:'Soğuk ve nemli nitelikler birlikte öne çıkıyor; geleneksel su benzetmesi.',Sevdavî:'Soğuk ve kuru nitelikler birlikte öne çıkıyor; geleneksel toprak benzetmesi.',Sıcak:'Yalnız ısı ekseninde sıcaklık üstün; nem ekseni eşit.',Soğuk:'Yalnız ısı ekseninde soğukluk üstün; nem ekseni eşit.',Nemli:'Yalnız nem ekseninde nemlilik üstün; ısı ekseni eşit.',Kuru:'Yalnız nem ekseninde kuruluk üstün; ısı ekseni eşit.',Mutedil:'Her iki eksende puanlar eşit; bu doğal sağlık dengesi anlamına gelmez.'};
 const hd=b.heat>0?'sıcaklık':'soğukluk',md=b.moisture>0?'nemlilik':'kuruluk';
 const profile=heat===moist?(heat===0?'İki eksen de eşit.':'İki eğilim aynı oransal farkla destekleniyor.'):(heat>moist?'Isı ekseni daha belirgin: '+hd+(moist?' birincil, '+md+' ikincil nitelik eğilimidir.':' öne çıkıyor; nem ekseni eşit.'):'Nem ekseni daha belirgin: '+md+(heat?' birincil, '+hd+' ikincil nitelik eğilimidir.':' öne çıkıyor; ısı ekseni eşit.'));
 const counter='Karşıt puanlar: '+(b.heat>0?'soğuk '+s.cold:b.heat<0?'sıcak '+s.hot:'ısı ekseni eşit')+'; '+(b.moisture>0?'kuru '+s.dry:b.moisture<0?'nemli '+s.wet:'nem ekseni eşit')+'. Bunlar hesap içindeki karşıt katkılardır; ikinci bir hılt veya tıbbi denge kanıtı değildir.';
 const fmt=x=>Math.abs(x).toFixed(2).replace('.',',');
 return {available:true,description:library[mathematicalClass],profile,counter,title:mathematicalClass+' mizaç eğilimi',text:axis(s.hot,s.cold,'Sıcaklık','Soğukluk')+' '+axis(s.wet,s.dry,'Nemlilik','Kuruluk')+' '+dominant,heat:fmt(b.heat),moisture:fmt(b.moisture),heatDirection:b.heat===0?'Eşit':b.heat>0?'Sıcaklık':'Soğukluk',moistureDirection:b.moisture===0?'Eşit':b.moisture>0?'Nemlilik':'Kuruluk',provisional:status==='provisional',historical:'İbn Sînâ, El-Kânûn fi’t-Tıb, I, s. 58–64: doğal denge, niteliklerin sayısal eşitliği değildir. Bu puanlar doğal veya kazanılmış tıbbi mizacı belirlemez.'};
}
function interpretElements(e,data,scope='shared'){
 if(!Array.isArray(e)||e.length!==4||e.some(v=>!Number.isFinite(v)||v<0)||!e.some(v=>v>0))return {available:false,text:'Element yorumu için yeterli veri yok.'};
 const [f,t,a,w]=e,total=f+t+a+w,names=['Ateş','Toprak','Hava','Su'];
 const max=Math.max(...e),leaders=names.filter((_,i)=>e[i]===max);
 const hot=f+a,cold=t+w,wet=a+w,dry=f+t;
 const axis=(x,y,l,r)=>x===y?l+' ve '+r+' eşit ('+x+' / '+y+').':(x>y?l:r)+' önde ('+x+' / '+y+').';
 const pairs=[[0,1,'ortak kuruluk; ısıda karşıtlık'],[0,2,'ortak sıcaklık; nemde karşıtlık'],[1,3,'ortak soğukluk; nemde karşıtlık'],[2,3,'ortak nemlilik; ısıda karşıtlık'],[0,3,'iki eksende karşıtlık'],[1,2,'iki eksende karşıtlık']];
 const relations=pairs.filter(([i,j])=>e[i]>0&&e[j]>0).sort((x,y)=>Math.min(e[y[0]],e[y[1]])-Math.min(e[x[0]],e[x[1]])).map(([i,j,k])=>names[i]+' ('+e[i]+') ve '+names[j]+' ('+e[j]+'): '+k+'.');
 const compare=(x,y,label)=>Math.sign(x)===Math.sign(y)?label+': yönler aynı.':!x||!y?label+': bir hesapta eşitlik var.':label+': yönler karşıt.';
 const comparison=data?.balance&&Number.isFinite(data.balance.heat)&&Number.isFinite(data.balance.moisture)?[compare(hot-cold,data.balance.heat,'Isı'),compare(wet-dry,data.balance.moisture,'Nem')].join(' '):'Mizaç karşılaştırması için yeterli veri yok.';
 return {available:true,title:scope==='C'?'C yönteminin element yorumu':'Bağımsız Element ve Nitelik modülü yorumu',text:'En yüksek element: '+leaders.join(' / ')+' (%'+(100*max/total).toFixed(1).replace('.',',')+'). '+axis(hot,cold,'Sıcaklık','Soğukluk')+' '+axis(wet,dry,'Nemlilik','Kuruluk'),relations,comparison,limitation:scope==='C'?'Aynı C yöntemi puanları kullanılır; bağımsız doğrulama değildir.':'Farklı ağırlık ve göstergeler kullanılır; sonuçlar birleştirilmez. Element ilişkileri geleneksel nitelik eşlemesidir, tıbbi çıkarım değildir.'};
}
function interpretContributions(data,labels={}){
 if(data.status==='unavailable'||!Array.isArray(data.contributions)||!data.balance)return {available:false,rows:[]};
 const totals=[0,0,0,0], rows=[];
 for(const r of data.contributions){
  if(!r.weight)continue;
  if(!Number.isInteger(r.weight)||r.weight<0||!Array.isArray(r.quality)||r.quality.length!==2||r.quality.some(v=>![-1,0,1].includes(v)))return {available:false,rows:[]};
  const [h,m]=r.quality, points=[Math.max(h,0),Math.max(-h,0),Math.max(m,0),Math.max(-m,0)].map(v=>v*r.weight);
  points.forEach((v,i)=>totals[i]+=v);
  const role=(v,b)=>!v?'katkı yok':!b?'eşit eksene katkı':Math.sign(v)===Math.sign(b)?'destekleyici':'karşıt';
  rows.push({id:r.id,label:labels[r.id]||r.id,points,heatRole:role(h,data.balance.heat),moistureRole:role(m,data.balance.moisture)});
 }
 if(totals.some((v,i)=>v!==data.scores[['hot','cold','wet','dry'][i]]))return {available:false,rows:[]};
 return {available:true,rows,totals};
}
function interpretRoles(data,labels={}){
 const c=interpretContributions(data,labels);if(!c.available)return {available:false,sections:[]};
 const groups=[['asc','Yükselen ve yöneticisi'],['ascAspect','Yükselen açıları'],['moon','Ay'],['moonAspect','Ay açıları'],['sun','Güneş'],['lord','Hâkim gezegen'],['other','Diğer göstergeler']];
 const group=id=>data.method==='C'?(/^C-(0|2)-/.test(id)?'asc':/^C-1-/.test(id)?'moon':/^C-3-/.test(id)?'sun':'other'):id==='asc'||id==='ruler'?'asc':id.startsWith('aspect-29-')?'ascAspect':id.startsWith('aspect-1-')?'moonAspect':id==='moon'||id==='moon-ruler-example'?'moon':id==='sun'?'sun':id==='lord'||id.startsWith('co-lord-')?'lord':'other';
 const sections=groups.map(([key,title])=>{const rows=c.rows.filter(r=>group(r.id)===key);const p=[0,0,0,0];rows.forEach(r=>r.points.forEach((v,i)=>p[i]+=v));const axis=(x,y,b,a,z)=>x===y?'net '+a.toLowerCase()+' / '+z.toLowerCase()+' farkı yok':(x>y?a:z)+' yönünde '+Math.abs(x-y)+' net puan'+(!b?' (genel eksen eşit)':Math.sign(x-y)===Math.sign(b)?' (genel eğilimi destekler)':' (genel eğilime karşıt)');return {key,title,points:p,count:rows.length,text:axis(p[0],p[1],data.balance.heat,'Sıcaklık','Soğukluk')+'; '+axis(p[2],p[3],data.balance.moisture,'Nemlilik','Kuruluk')+'.'};}).filter(s=>s.count);
 const planets=['Güneş','Ay','Merkür','Venüs','Mars','Jüpiter','Satürn'];
 const lordText=data.method==='C'?'C yönteminde ayrı hâkim gezegen katkısı yoktur.':data.lord===null?'Hâkim gezegen seçilmemiştir.':planets[data.lord]+' — '+(data.lordMode==='manual'?'manuel seçim':'sayısal ön aday')+'. Hâkim gezegen, baskın nitelikle aynı kavram değildir. Ayrı satır yoksa katkı ASC yöneticisiyle birleşmiş veya devre dışı olabilir.';
 return {available:true,sections,lordText,limitation:data.method==='C'?'C yönteminde burç nitelikleri kullanılır; Ay fazı ve mevsim ayrı hesaplanmaz.':'Gruplar mevcut hesap satırlarını açıklar; yeni puan eklenmez.'};
}
function interpretMixture(data){
 if(!data||data.status==='unavailable'||!data.scores||!data.balance)return {available:false};
 const {hot,cold,wet,dry}=data.scores;
 if([hot,cold,wet,dry].some(v=>!Number.isSafeInteger(v)||v<0)||!hot&&!cold||!wet&&!dry)return {available:false};
 const axes=[[hot,cold,'Sıcaklık','Soğukluk'],[wet,dry,'Nemlilik','Kuruluk']].map(([a,b,x,y])=>({difference:Math.abs(a-b),total:a+b,opposition:Math.min(a,b),text:a===b?x+' ve '+y+' eşit: '+a+' / '+b+'.':(a>b?x:y)+' önde: '+Math.max(a,b)+' / '+Math.min(a,b)+'; net fark '+Math.abs(a-b)+' puan. Karşıt katkı %'+(100*Math.min(a,b)/(a+b)).toFixed(2).replace('.',',')+'.'}));
 const h=hot-cold,m=wet-dry;
 const compare=BigInt(axes[0].difference)*BigInt(axes[1].total)-BigInt(axes[1].difference)*BigInt(axes[0].total);
 const shared=h&&m?(compare>0?(h>0?'Sıcaklık':'Soğukluk'):compare<0?(m>0?'Nemlilik':'Kuruluk'):null):null;
 const adjacent=shared?({'Sıcaklık':m>0?'Safravî':'Demevî','Soğukluk':m>0?'Sevdavî':'Balgamî','Nemlilik':h>0?'Balgamî':'Demevî','Kuruluk':h>0?'Sevdavî':'Safravî'}[shared]):null;
 const text=!h&&!m?'İki eksen de sayısal olarak eşit.':!h||!m?'Bir eksen eşit; tek nitelik yönü belirgin.':compare===0n?'İki eksenin oransal farkı eşit; birincil eksen seçilemez.':shared+' daha belirgin; diğer eksen daha düşük oransal fark gösteriyor.';
 return {available:true,axes,text,adjacent,adjacentText:adjacent?adjacent+' sınıfı '+shared.toLowerCase()+' niteliğini paylaşır; ancak bu, ikinci bir mizacın tespit edildiği anlamına gelmez.': 'İkincil bileşik mizaç atanmaz.',limitation:'Yakınlık için keyfî eşik kullanılmaz. Karşıt puanlar ortak gezegen veya hılt dağılımını kanıtlamaz. Sayısal eşitlik fizyolojik denge değildir.'};
}
function compareMethods(inputs){
 const rows=['A','B','C'].map(method=>{const d=inputs.find(x=>x.method===method);const valid=d&&['calculated','provisional'].includes(d.status)&&d.balance&&Number.isFinite(d.balance.heat)&&Number.isFinite(d.balance.moisture)&&d.mathematicalClass;return {method,valid:!!valid,status:d?.status||'unavailable',classification:valid?d.mathematicalClass:'Yetersiz veri',heat:valid?d.balance.heat:null,moisture:valid?d.balance.moisture:null};});
 const pairs=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=rows[i],b=rows[j];const axis=(x,y)=>Math.sign(x)===Math.sign(y)?'aynı yön':!x||!y?'bir eksen eşit':'karşıt yön';pairs.push({pair:a.method+' / '+b.method,text:!a.valid||!b.valid?'Karşılaştırılamaz.':(a.classification===b.classification?'Sınıf aynı.':'Sınıf farklı.')+' Isı: '+axis(a.heat,b.heat)+'; nem: '+axis(a.moisture,b.moisture)+'.'});}
 const complete=rows.every(r=>r.valid), count=new Set(rows.map(r=>r.classification)).size;
 return {rows,pairs,text:!complete?'Üç yöntem için yeterli veri yok.':count===1?'Üç yöntemde sınıf uyumu var.':count===2?'İki yöntemde sınıf uyumu var.':'Üç yöntem farklı sınıflar gösteriyor.',limitation:'A ve B aynı Lilly temelli motorun farklı orb profilleridir; C burç niteliklerine dayanır. Kayıtlı yöntem ağırlıkları kullanılır. Puanlar birleştirilmez; uyum bağımsız veya tıbbi doğrulama değildir.'};
}
function interpretCanon(data){
 const descriptions={Mutedil:'İki eksende sayısal eşitlik vardır. Tarihsel itidal, kişinin veya organın doğasına uygun dağılımdır; eşit puanla belirlenemez.',Sıcak:'Isı ekseninde sıcaklık üstün; tarihsel benzerlik tek nitelikli sıcak sapmadır.',Soğuk:'Isı ekseninde soğukluk üstün; tarihsel benzerlik tek nitelikli soğuk sapmadır.',Kuru:'Nem ekseninde kuruluk üstün; tarihsel benzerlik tek nitelikli kuru sapmadır.',Nemli:'Nem ekseninde nemlilik üstün; tarihsel benzerlik tek nitelikli nemli sapmadır.',Safravî:'Sıcak ve kuru yönler birlikte öne çıkar.',Sevdavî:'Soğuk ve kuru yönler birlikte öne çıkar.',Demevî:'Sıcak ve nemli yönler birlikte öne çıkar.',Balgamî:'Soğuk ve nemli yönler birlikte öne çıkar.'};
 const b=data?.balance;
 if(!['calculated','provisional'].includes(data?.status)||!Number.isFinite(b?.heat)||!Number.isFinite(b?.moisture)||!Object.hasOwn(descriptions,data.mathematicalClass))return {available:false,text:'Tarihsel sınıf benzetmesi için yeterli astrolojik veri yok.'};
 const kind=!b.heat&&!b.moisture?'Sayısal eşitlik':!b.heat||!b.moisture?'Tek nitelik yönü':'İki nitelik yönü';
 return {available:true,kind,text:descriptions[data.mathematicalClass],context:'İbn Sînâ basit sapmaları bir, bileşik sapmaları iki karşıt nitelik ekseninde doğal dengeye göre tanımlar. Doğal denge bireye ve organa göre değişir.',limit:'Astrolojik puanlar doğal veya kazanılmış mizacı, hastalığı ya da tedavi ihtiyacını belirlemez. Bu bölüm tarihsel benzetmedir.',source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 58 §30–31; s. 63 §38–39.'};
}
function canonObservations(){
 const rows=[
 ['Dokunma','Sıcaklık, sertlik, yumuşaklık ve tırnakların durumu.','§465–466','Kaynak, dış ortam ve başka etkenlerin ayırt edilmesini ister; tek özellik yeterli değildir.'],
 ['Kas, et ve yağ','Kas gelişimi ve yağ dokusunun tarihsel değerlendirilmesi.','§467–469','Vücut kompozisyonu tek başına mizaç veya sağlık göstergesi değildir.'],
 ['Saç','Büyüme hızı, miktar, doku, biçim ve renk.','§470–473','Kaynakta sıcaklık ve kurulukla ilişkiler tartışılır; saçtan sağlık sonucu çıkarılmaz.'],
 ['Ten rengi','Tarihsel renk gözlemleri.','IV. grup','Ten rengi üzerinden kişilik veya sağlık sınıflandırması yapılmaz.'],
 ['Vücut yapısı','Beden biçimi ve oranları.','V. grup','Beden biçimi tıbbi mizaç ölçümü değildir.'],
 ['Etkilenme hızı','Dış etkilere verilen tepkiler.','VI. grup','Tepkiler çevre ve koşullardan etkilenebilir.'],
 ['Uyku ve uyanıklık','Uyku ile uyanıklık arasındaki ilişki.','§487','Tarihsel metin uyku baskınlığını soğuk-nemli, uyanıklığı sıcak-kuru ile ilişkilendirir; bu klinik tanı değildir.'],
 ['Bedensel işlevler','İşlevlerin hızı ve düzeni.','§488–490','Kaynak, sıcaklığın her zaman hızlanma anlamına gelmediğini ve yerel nedenleri de tartışır.'],
 ['Boşaltım','Atıkların ve salgıların tarihsel gözlemi.','§491','Metin ısı ekseniyle ilişkiler kurar; modern laboratuvar değerlendirmesinin yerine geçmez.'],
 ['Ruhsal işlevler','Duygular, zihinsel faaliyetler ve hareketler.','§492','Tarihsel ilişkilendirmeler kişilik veya ruh sağlığı testi değildir.']];
 return {title:'On tarihsel mizaç gözlem ölçütü',rows:rows.map(([title,text,locator,limit],i)=>({id:i+1,title,text,locator,limit})),source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 264–273, §465–492, I–X. gruplar.',limit:'Eğitim amaçlı tarihsel kütüphane. Puanlama, tanı, tedavi önerisi veya astrolojik sonuçla birleştirme yapılmaz.'};
}
function interpretAcquired(data){
 const valid=['calculated','provisional'].includes(data?.status)&&typeof data.mathematicalClass==='string';
 return {title:'Doğuştan ve kazanılmış mizaç',astro:valid?'Astrolojik sınıf: '+data.mathematicalClass+'. Bu, doğuştan gelen tıbbi mizacın ölçümü değildir.':'Astrolojik sonuç mevcut değil; tarihsel bilgi yine okunabilir.',innate:'İbn Sînâ, önceki gözlem ölçütlerinin çoğunu doğuştan gelen mizaca bağlar (s. 273).',acquired:'Sonradan kazanılan itidal dışı durumları ayrı inceler (s. 274, §493).',observations:['Bedensel işlevlerde değişimler','Kişinin hissettiği belirtiler','Fiziksel görünümde sonradan oluşan değişimler','Besin ve ilaçlarla ilişki (tarihsel yaklaşım)','Hava ve mevsimle ilişki'],conclusion:'Doğum haritası, kişinin geçmiş ve güncel fizyolojik durumunu karşılaştırmaz. Kazanılmış mizaç değişimi hesaplanamaz; gözlem başlıkları tanı testi değildir.',source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 273–274, §492–493.'};
}
function compareTemperamentShift(from,to){
 const classes={Mutedil:[0,0],Sıcak:[1,0],Soğuk:[-1,0],Nemli:[0,1],Kuru:[0,-1],Safravî:[1,-1],Sevdavî:[-1,-1],Demevî:[1,1],Balgamî:[-1,1]};
 if(!Object.hasOwn(classes,from)||!Object.hasOwn(classes,to))return {available:false,text:'Geçersiz sınıf.'};
 const a=classes[from],b=classes[to],d=b.map((v,i)=>v-a[i]);
 const axis=(i,positive,negative)=>d[i]===0?'Sınıf yönü korunuyor.':(d[i]>0?positive:negative)+' yönüne geçiş. '+(a[i]===0?'Eşitlikten ayrılma.':b[i]===0?'Sayısal eşitliğe dönüş.':'Karşıt yöne geçiş.');
 const count=d.filter(Boolean).length;
 return {available:true,from,to,count,heat:axis(0,'Sıcaklık','Soğukluk'),moisture:axis(1,'Nemlilik','Kuruluk'),text:['Sınıf yönleri aynı; puanların değişmediği söylenemez.','Tek eksende sınıf yönü değişiyor.','İki eksende sınıf yönü değişiyor.'][count],limit:'Bu, seçilen matematiksel sınıfların karşılaştırmasıdır. Değişimin büyüklüğü, nedeni, zamanı veya fizyolojik mizaç kayması belirlenemez.'};
}
function compareTemperamentScores(from,to){
 const keys=['hot','cold','wet','dry'];
 const valid=s=>s&&keys.every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.hot+s.cold>0&&s.wet+s.dry>0&&Number.isSafeInteger(s.hot+s.cold)&&Number.isSafeInteger(s.wet+s.dry);
 if(!valid(from)||!valid(to))return {available:false,text:'Her iki durumda da dört geçerli, negatif olmayan tam sayı puanı ve her eksende en az bir puan gerekli.'};
 const axis=(p,q,positive,negative)=>{
 const x=(from[p]-from[q])/(from[p]+from[q])*100,y=(to[p]-to[q])/(to[p]+to[q])*100;
 const cross=BigInt(to[p]-to[q])*BigInt(from[p]+from[q])-BigInt(from[p]-from[q])*BigInt(to[p]+to[q]);
 const direction=cross===0n?0:cross>0n?1:-1,delta=direction===0?0:y-x;
 const state=Math.sign(x)!==Math.sign(y)?(y===0?'Sayısal eşitliğe dönüş.':x===0?'Sayısal eşitlikten ayrılma.':'Karşıt sınıf yönüne geçiş.'):direction===0?'Oransal fark aynı.':Math.abs(y)>Math.abs(x)?'Mevcut yön güçleniyor.':'Mevcut yön zayıflıyor.';
 return {before:x,after:y,delta,direction,text:(direction===0?'Oransal değişim yok.':(direction>0?positive:negative)+' yönünde değişim. '+state)};
 };
 const heat=axis('hot','cold','Sıcaklık','Soğukluk'),moisture=axis('wet','dry','Nemlilik','Kuruluk');
 const cls=(h,m)=>[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']][Math.sign(h)+1][Math.sign(m)+1];
 const beforeClass=cls(heat.before,moisture.before),afterClass=cls(heat.after,moisture.after);
 return {available:true,heat,moisture,beforeClass,afterClass,text:beforeClass===afterClass?'Sınıf aynı; eksen farkları ayrıca değerlendirilir.':'Matematiksel sınıf değişti.',limit:'Yalnız aynı yöntem ve ağırlıklarla üretilen puanları karşılaştırın. Yüzde puan farkı klinik şiddet, hastalık veya fizyolojik değişim ölçüsü değildir.'};
}
function canonShiftRelations(){
 const source='El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 63–64, §38–43.';
 return {title:'Mizaç değişimlerinin tarihsel ilişkileri',source,rows:[
 {from:'Sıcak',to:'Safravî',text:'Aşırı sıcaklığın kuruluğu artırdığı anlatılır.',locator:'§39, s. 63'},
 {from:'Soğuk',to:'Balgamî',text:'Aşırı soğukluğun dış kaynaklı nem birikimiyle nemliliğe yol açtığı anlatılır.',locator:'§39, s. 63'},
 {from:'Nemli',to:'Balgamî',text:'Aşırı nemlilikte soğukluğun kuruluğa göre daha çabuk ortaya çıktığı belirtilir.',locator:'§39, s. 63'},
 {from:'Kuru',to:'Sevdavî',text:'Kuruluk çok büyük değilse tek nitelikli durum uzun süre kalabilir; metin sonunda soğukluk gelişebileceğini belirtir.',locator:'§39, s. 63–64'}],
 compound:'§40: Dört bileşik sapma iki ayrı eksende tanımlanır; aynı eksenin iki karşıt yönü eşzamanlı sapma olarak kabul edilmez.',
 causes:'§41–43: Tarihsel kuram, maddeden bağımsız nitelik değişimleri ile bedensel sıvılara bağlanan değişimleri ayırır; sekiz tür böylece on altı alt türe ayrılır. Maddeyle ilişkili biçimlerde dışarıdan giriş ve dokuda tutulma tartışılır.',
 limit:'Bu tarihsel açıklamalar modern fizyolojik mekanizma, tanı, tedavi veya kişisel tahmin değildir. Astrolojik puanlardan neden, süre, hılt miktarı veya gelecekteki mizaç çıkarılmaz.'};
}
function canonOrgans(){
 const rows=[['Kalp','Sıcak','Görece kuru','s. 60, 66 §47'],['Beyin','Görece soğuk','Görece nemli','s. 60'],['Karaciğer','Sıcak','Nemli','s. 60, 66 §47'],['Kemik','Soğuk','Kuru','s. 60, 66 §48'],['Kan','Sıcak','Belirtilmedi','s. 66 §47'],['Et dokusu','Sıcak','Belirtilmedi','s. 66 §47'],['Kas','Etten daha serin','Belirtilmedi','s. 66 §47'],['Dalak','Kastan daha serin','Belirtilmedi','s. 66 §47'],['Böbrek','Dalaktan daha serin','Belirtilmedi','s. 66 §47'],['Atardamar duvarı','Sıcaklık sıralamasında','Belirtilmedi','s. 66 §47'],['Toplardamar duvarı','Sıcaklık sıralamasında','Belirtilmedi','s. 66 §47'],['Sinir','Soğukluk sıralamasında','Belirtilmedi','s. 66 §48'],['Akciğer','Doğrulama bekliyor','Doğrulama bekliyor','Bu pasajlarda belirtilmedi'],['Mide','Doğrulama bekliyor','Doğrulama bekliyor','Bu pasajlarda belirtilmedi']];
 return {rows,source:'İbn Sînâ, El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 60 ve 66.',limit:'Nitelikler tarihsel ve görelidir; organ sıcaklığı ölçümü, hastalık tanısı veya astrolojik organ riski değildir. Belirtilmedi ifadesi denge anlamına gelmez.'};
}
function canonOrganRanks(){
 const groups=[
 {quality:'Sıcaklık',source:'s. 66 §47',status:'verified',items:['Pneuma ve kalp','Kan','Karaciğer','Et dokusu','Kaslar','Dalak','Böbrekler','Atardamar duvarı','Toplardamar duvarı','Avuç ve taban derisi']},
 {quality:'Soğukluk',source:'s. 66 §48',status:'verified',items:['Balgam','Saç','Kemik','Kıkırdak','Bağlar','Tendonlar','Zarlar','Sinirler','Omurilik','Beyin','Yağ dokusu','Yağlı sıvı','Deri']},
 {quality:'Nemlilik',source:'s. 67 §49 (Galen)',status:'verified',items:['Balgam','Kan','Yağlı sıvı','Yağ dokusu','Beyin','Omurilik','Meme ve testisler','Akciğer','Karaciğer','Dalak','Böbrekler','Kaslar','Deri']},
 {quality:'Kuruluk',source:'s. 67–68 §50',status:'verified',items:['Saç','Kemik','Kıkırdak','Bağlar','Tendonlar','Seröz zarlar','Atardamarlar','Toplardamarlar','Motor sinirler','Kalp','Duyu sinirleri','Deri']}];
 return {groups,context:'İbn Sînâ §49: Karaciğer zatî olarak akciğerden daha nemlidir; Galen sıralamasındaki akciğer nemi sonradan kazanılan nemle açıklanır. §50 motor ve duyu sinirlerini ayrı değerlendirir.',limit:'Sıra numarası mizaç derecesi veya klinik ölçüm değildir. Eksik kayıt mutedil değildir.'};
}
function searchOrganRanks(query=''){
 const q=String(query).trim().toLocaleLowerCase('tr');
 return canonOrganRanks().groups.map(g=>({...g,rows:g.items.map((name,i)=>({name,rank:i+1})).filter(r=>r.name.toLocaleLowerCase('tr').includes(q))}));
}
function compareOrganClass(cls,organ){
 const classes={Mutedil:[0,0],Sıcak:[1,0],Soğuk:[-1,0],Nemli:[0,1],Kuru:[0,-1],Safravî:[1,-1],Sevdavî:[-1,-1],Demevî:[1,1],Balgamî:[-1,1]};
 const organs={Kalp:[1,-1],Beyin:[-1,1],Karaciğer:[1,1],Kemik:[-1,-1],Kan:[1,null],'Et dokusu':[1,null],Akciğer:[null,null],Mide:[null,null]};
 if(!Object.hasOwn(classes,cls)||!Object.hasOwn(organs,organ))return {available:false,rows:[]};
 const rows=classes[cls].map((v,i)=>{const o=organs[organ][i],names=i?['Kuru','Nemli']:['Soğuk','Sıcak'];return {axis:i?'Nem':'Isı',general:v===0?'Sayısal eşitlik':names[v>0?1:0],organ:o===null?'Doğrulanmadı':names[o>0?1:0],relation:o===null?'Karşılaştırılamaz':v===0?'Genel eksen eşit':v===o?'Ortak yön':'Karşıt yön'};});
 return {available:true,rows,source:'El-Kânûn fi’t-Tıb I, s. 60, 66 §47–48; s. 67 §49.',limit:'Göreli tarihsel organ niteliği ile astrolojik sınıf karşılaştırılır. Ortak veya karşıt yön organ sağlığı, risk, denge veya tedavi ihtiyacı göstermez.'};
}
function compareOrganTransfer(data,organ){
 if(!data||!['A','B','C'].includes(data.method)||!['calculated','provisional'].includes(data.status)||!Number.isFinite(data.balance?.heat)||!Number.isFinite(data.balance?.moisture)||!data.scores||['hot','cold','wet','dry'].some(k=>!Number.isFinite(data.scores[k])||data.scores[k]<0)||data.warnings?.includes('missing-contributions'))return {available:false,text:'Geçerli ve eksiksiz mizaç hesabı gerekli.'};
 const r=compareOrganClass(data.mathematicalClass,organ);if(!r.available)return {available:false,text:'Organ veya sınıf geçersiz.'};
 const i=interpret(data);
 const ranks=canonOrganRanks().groups.flatMap(g=>g.items.map((name,j)=>({name,rank:j+1,quality:g.quality,source:g.source}))).filter(x=>x.name===organ||(organ==='Kalp'&&x.name==='Pneuma ve kalp'));
 const common=r.rows.filter(x=>x.relation==='Ortak yön').map(x=>x.general),opposite=r.rows.filter(x=>x.relation==='Karşıt yön').map(x=>x.general);
 const explanation=(common.length?'Ortak yön: '+common.join(', ')+'. ':'')+(opposite.length?'Karşıt genel yön: '+opposite.join(', ')+'. ':'')+(r.rows.some(x=>x.relation==='Karşılaştırılamaz')?'Eksik doğal nitelik nedeniyle yorum sınırlıdır. ':'')+'Ortak yön aşırılık, karşıt yön eksiklik anlamına gelmez.';
 const context=organ==='Akciğer'||organ==='Karaciğer'?canonOrganRanks().context:'Organın doğal niteliği genel astrolojik puanlarla değiştirilmez.';
 return {...r,method:data.method,classification:data.mathematicalClass,profile:i.profile,provisional:i.provisional,ranks,explanation,context};
}
return {searchOrganRanks,compareOrganTransfer,compareOrganClass,canonOrganRanks,canonOrgans,canonShiftRelations,compareTemperamentScores,compareTemperamentShift,canonObservations,interpretAcquired,interpretCanon,compareMethods,interpret,interpretElements,interpretContributions,interpretRoles,interpretMixture};})();

const medFoodCatalog = {"version":"MED-51-draft","purpose":"Tarihsel kaynak kütüphanesi; klinik veya diyet önerisi değildir.","foods":[{"id":"food-001","name":"Arpa","english":"Barley","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"287","thermal":"Soğuk","thermal_degree":"1","moisture":"Kuru","moisture_degree":"1","status":"retrieved_excerpt"}]},{"id":"food-002","name":"İnci arpa","english":"Pearl barley","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"287","thermal":"Soğuk","thermal_degree":"1","moisture":"Kuru","moisture_degree":"1","status":"retrieved_excerpt"}]},{"id":"food-003","name":"Marul","english":"Lettuce","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Khas","thermal":"Soğuk","thermal_degree":"2","moisture":"Göreceli nemlilik","moisture_degree":null,"status":"retrieved_excerpt"}]},{"id":"food-004","name":"Ayva","english":"Quince","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Safarjal","thermal":"Soğuk","thermal_degree":"1 sonu","moisture":"Kuru","moisture_degree":"2 başlangıcı","status":"retrieved_excerpt"}]},{"id":"food-005","name":"Mercimek","english":"Lentil","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"318","thermal":"Mutedil veya sıcak eğilimli","thermal_degree":null,"moisture":"Mutedil kuruluk","moisture_degree":null,"status":"retrieved_excerpt"}]},{"id":"food-006","name":"Acur","english":"Qiththa","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"357–358","thermal":"Soğuk","thermal_degree":"2 üst sınır","moisture":"Nemli","moisture_degree":"2 üst sınır","status":"retrieved_excerpt"}]},{"id":"food-007","name":"Roka","english":"Rocket","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"141–142","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru ve nemli","moisture_degree":"1 ve 1","status":"retrieved_excerpt"}]},{"id":"food-008","name":"Ceviz","english":"Walnut","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"150","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"2","status":"prior_research_pending_recheck"}]},{"id":"food-009","name":"Susam","english":"Sesame","category":"Tohum","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"271–272","thermal":"Sıcak","thermal_degree":"1 ortası","moisture":"Nemli","moisture_degree":"1 sonu","status":"prior_research_pending_recheck"}]},{"id":"food-010","name":"Çörek otu","english":"Nigella","category":"Tohum","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"292–293","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-011","name":"Kimyon","english":"Cumin","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"398–399","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-012","name":"Sumak","english":"Sumac","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"270","thermal":"Soğuk","thermal_degree":"2","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-013","name":"Karanfil","english":"Clove","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"364","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-014","name":"Kakule","english":"Cardamom","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"356","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-015","name":"Taze balık","english":"Fresh fish","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","thermal":"Soğuk","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-016","name":"Tuzlanmış balık","english":"Salted fish","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-017","name":"Taze peynir","english":"Fresh cheese","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"139","thermal":"Soğuk","thermal_degree":"2","moisture":"Nemli","moisture_degree":"2","status":"prior_research_pending_recheck"}]},{"id":"food-018","name":"Eski tuzlu peynir","english":"Aged salted cheese","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"139","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-019","name":"Tereyağı","english":"Butter","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"233","thermal":"Sıcak","thermal_degree":"1","moisture":"Nemli","moisture_degree":"1","status":"prior_research_pending_recheck"}]},{"id":"food-020","name":"Sade yağ","english":"Ghee","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"274","thermal":"Sıcak","thermal_degree":"1","moisture":"Bir miktar nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-021","name":"Bal","english":"Honey","category":"Tatlandırıcı","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"322","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"prior_research_pending_recheck"}]},{"id":"food-022","name":"Ekşi nar","english":"Sour pomegranate","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"228","thermal":"Soğuk","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"prior_research_pending_recheck"}]},{"id":"food-023","name":"Tatlı nar","english":"Sweet pomegranate","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"228","thermal":"Soğuk","thermal_degree":"1","moisture":"Bir miktar nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-024","name":"Arpa suyu","english":"Barley water","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"287","thermal":"Soğutucu","thermal_degree":null,"moisture":"Nemlendirici","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-025","name":"Keten tohumu","english":"Linseed","category":"Tohum","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"94","thermal":"Sıcak","thermal_degree":"1","moisture":"Mutedil","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-026","name":"Beyaz nohut","english":"White chickpea","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"174","thermal":"Sıcak","thermal_degree":"1","moisture":"Kuru","moisture_degree":"1","status":"prior_research_pending_recheck"}]},{"id":"food-027","name":"Pirinç","english":"Rice","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"52","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru baskın","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-028","name":"Buğday","english":"Wheat","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"177","thermal":"Sıcak","thermal_degree":"1","moisture":"Mutedil","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-029","name":"Yumurta sarısı","english":"Egg yolk","category":"Yumurta","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"118","thermal":"Sıcağa eğilimli","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-030","name":"Yumurta beyazı","english":"Egg white","category":"Yumurta","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"118","thermal":"Soğuğa eğilimli","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-031","name":"Olgunlaşmamış zeytin yağı","english":"Unripe olive oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"250","thermal":"Soğuk","thermal_degree":"1","moisture":"Kuru","moisture_degree":"1","status":"prior_research_pending_recheck"}]},{"id":"food-032","name":"Olgun zeytin yağı","english":"Ripe olive oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"250","thermal":"Ilımlı sıcak","thermal_degree":null,"moisture":"Bir miktar nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-033","name":"Sirke","english":"Vinegar","category":"İçecek bileşeni","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"197–198","thermal":"Soğukluk baskın","thermal_degree":null,"moisture":"Kurutucu","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-034","name":"Kahve","english":"Coffee","category":"İçecek","source_records":[]},{"id":"food-035","name":"Çay","english":"Tea","category":"İçecek","source_records":[]},{"id":"food-036","name":"Yulaf","english":"Oats","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"464","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Nemliliğe eğilimli","moisture_degree":null}]},{"id":"food-037","name":"Buğday nişastası","english":"Wheat starch","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"177","status":"prior_research_pending_recheck","thermal":"Soğuk","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-038","name":"Siyah nohut","english":"Black chickpea","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"174","status":"prior_research_pending_recheck","thermal":"Göreceli","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-039","name":"Siyah maş","english":"Black gram","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"426","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Mutedil","moisture_degree":null}]},{"id":"food-040","name":"Kabuklu siyah maş","english":"Unhulled black gram","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"426","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Kuruluğa eğilimli","moisture_degree":null}]},{"id":"food-041","name":"Börülce","english":"Cowpea","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"419","status":"prior_research_pending_recheck","thermal":"Sıcağa eğilimli","thermal_degree":null,"moisture":"Bileşik","moisture_degree":null}]},{"id":"food-042","name":"Tatlı badem","english":"Sweet almond","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"420","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Ilımlı nemli","moisture_degree":null}]},{"id":"food-043","name":"Fındık","english":"Hazelnut","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"64","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Nemli","moisture_degree":"1"},{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Bunduq","status":"prior_research_pending_recheck","thermal":"Bir miktar sıcak","thermal_degree":null,"moisture":"Az kuru","moisture_degree":null}]},{"id":"food-044","name":"Çam fıstığı (Pinus gerardiana)","english":"Pine nut","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"156","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2"}]},{"id":"food-045","name":"Antep fıstığı","english":"Pistachio","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"347","status":"prior_research_pending_recheck","thermal":"Cevizden daha sıcak","thermal_degree":null,"moisture":"Bir miktar nemli","moisture_degree":null}]},{"id":"food-046","name":"Karabiber","english":"Black pepper","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"351","status":"prior_research_pending_recheck","thermal":"Sıcak 4'e kadar","thermal_degree":null,"moisture":"Kuru 4'e kadar","moisture_degree":null}]},{"id":"food-047","name":"Uzun biber","english":"Long pepper","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"206","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"2"}]},{"id":"food-048","name":"Seylan tarçını","english":"Cinnamon","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Qirfah","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2"}]},{"id":"food-049","name":"Nane","english":"Mint","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"455","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru 2 ve nemlilik","moisture_degree":null}]},{"id":"food-050","name":"Bahçe rezenesi","english":"Fennel","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"222","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-051","name":"Yabani rezene","english":"Wild fennel","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"222","status":"prior_research_pending_recheck","thermal":"Çok sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":"3"}]},{"id":"food-052","name":"Zerdeçal","english":"Turmeric","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"63","status":"prior_research_pending_recheck","thermal":"Sıcak 2'ye yakın","thermal_degree":null,"moisture":"Kuru 2'ye yakın","moisture_degree":null}]},{"id":"food-053","name":"Dereotu","english":"Dill","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"282–283","status":"prior_research_pending_recheck","thermal":"Sıcak 2–3","thermal_degree":null,"moisture":"Kuru 1–2","moisture_degree":null}]},{"id":"food-054","name":"Kişniş","english":"Coriander","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Kuzbara","status":"prior_research_pending_recheck","thermal":"Soğuk","thermal_degree":null,"moisture":"Bileşik","moisture_degree":null}]},{"id":"food-055","name":"Sığır eti","english":"Beef","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Görece kuru","moisture_degree":null}]},{"id":"food-056","name":"Keçi eti","english":"Goat meat","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Kuru","moisture_degree":null}]},{"id":"food-057","name":"Koyun eti","english":"Mutton","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Isıtıcı","thermal_degree":null,"moisture":"Görece nemli","moisture_degree":null}]},{"id":"food-058","name":"Tavşan eti","english":"Rabbit","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":null}]},{"id":"food-059","name":"Tavuk","english":"Chicken","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-060","name":"Ördek","english":"Duck","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"99, 412","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Çok nemli","moisture_degree":null}]},{"id":"food-061","name":"Kaz","english":"Goose","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"99","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-062","name":"Genç güvercin","english":"Young pigeon","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"173","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Aşırı nemli","moisture_degree":null}]},{"id":"food-063","name":"Yumurta","english":"Egg","category":"Yumurta","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"118","status":"prior_research_pending_recheck","thermal":"Mutedil","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-064","name":"Kaz yumurtası","english":"Goose egg","category":"Yumurta","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"118","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Görece kuru","moisture_degree":null}]},{"id":"food-065","name":"Kılıç balığı","english":"Swordfish","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","status":"prior_research_pending_recheck","thermal":"Görece daha sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-066","name":"Yılan balığı","english":"Eel","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","status":"prior_research_pending_recheck","thermal":"Görece daha sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-067","name":"Garum","english":"Fish sauce","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":null}]},{"id":"food-068","name":"Karides","english":"Shrimp","category":"Deniz ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"230","status":"prior_research_pending_recheck","thermal":"Ilımlı sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-069","name":"Süt","english":"Milk","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"406","status":"prior_research_pending_recheck","thermal":"Soğuğa eğilimli","thermal_degree":null,"moisture":"Nemlendirici","moisture_degree":null}]},{"id":"food-070","name":"Süt yağı","english":"Milk fat","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"406","status":"prior_research_pending_recheck","thermal":"Mutedil / sıcak eğilimli","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-071","name":"Peynir altı suyu","english":"Whey","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"406","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-072","name":"Ekşi süt","english":"Sour milk","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"406","status":"prior_research_pending_recheck","thermal":"Soğuk","thermal_degree":null,"moisture":"Kuru","moisture_degree":null}]},{"id":"food-073","name":"Taze tuzlu peynir","english":"Fresh salted cheese","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"139","status":"prior_research_pending_recheck","thermal":"Ilımlı","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-074","name":"Yarı olgun zeytin yağı","english":"Olive oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"250","status":"prior_research_pending_recheck","thermal":"Mutedil etki","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-075","name":"Susam yağı","english":"Sesame oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"271–272","status":"prior_research_pending_recheck","thermal":"Ilımlı ısıtıcı","thermal_degree":null,"moisture":"Nemlendirici","moisture_degree":null}]},{"id":"food-076","name":"Aspir yağı","english":"Safflower oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"217","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"1","moisture":"Nemli","moisture_degree":"2"}]},{"id":"food-077","name":"Tatlı badem yağı","english":"Sweet almond oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"420","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-078","name":"Eski ceviz yağı","english":"Walnut oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"150–151","status":"prior_research_pending_recheck","thermal":"Göreceli nitelik","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-079","name":"Çörek otu yağı","english":"Black seed oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"250","status":"prior_research_pending_recheck","thermal":"Görece daha sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-080","name":"Tavuk yağı","english":"Chicken fat","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"285","status":"prior_research_pending_recheck","thermal":"Göreceli nitelik","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-081","name":"Horoz yağı","english":"Rooster fat","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"285","status":"prior_research_pending_recheck","thermal":"Göreceli nitelik","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-082","name":"Ördek yağı","english":"Duck fat","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"285","status":"prior_research_pending_recheck","thermal":"Daha ısıtıcı","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-083","name":"Deve yağı","english":"Camel fat","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"285","status":"prior_research_pending_recheck","thermal":"Çok ısıtıcı","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-084","name":"Saf su","english":"Water","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"423–424","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Nemlendirici","moisture_degree":null}]},{"id":"food-085","name":"Alkali su","english":"Alkaline water","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"423","status":"prior_research_pending_recheck","thermal":"Isıtıcı","thermal_degree":null,"moisture":"Kurutucu","moisture_degree":null}]},{"id":"food-086","name":"Keskin sirke","english":"Pungent vinegar","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"197","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-087","name":"Az keskin sirke","english":"Mild vinegar","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"197","status":"prior_research_pending_recheck","thermal":"Soğuk","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-088","name":"Keten tohumu suyu","english":"Linseed decoction","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"94","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-089","name":"Kuzu eti","english":"Lamb","category":"Et","source_records":[{"author":"Galen","work":"On the Properties of Foodstuffs","locator":"116","thermal":"Belirtilmemiş","moisture":"Çok nemli","thermal_degree":null,"moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-090","name":"Keklik","english":"Partridge","category":"Et","source_records":[{"author":"Galen","work":"On the Properties of Foodstuffs","locator":"131","thermal":"Belirtilmemiş","moisture":"Belirtilmemiş","thermal_degree":null,"moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-091","name":"Elma suyu","english":"Apple juice","category":"İçecek","source_records":[{"author":"Galen","work":"On the Properties of Foodstuffs","locator":"89–90","thermal":"Soğuk","moisture":"Nemli","thermal_degree":null,"moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-092","name":"Ayva suyu","english":"Quince juice","category":"İçecek","source_records":[{"author":"Galen","work":"On the Properties of Foodstuffs","locator":"89–90","thermal":"Belirtilmemiş","moisture":"Büzücü özellik","thermal_degree":null,"moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-093","name":"Kayısı","english":"Apricot","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"438","thermal":"Soğuk","thermal_degree":"2","moisture":"Nemli","moisture_degree":"2","status":"retrieved_excerpt"}],"latin_source":"Prunus armeniaca"},{"id":"food-094","name":"Havuç","english":"Carrot","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"142","thermal":"Sıcak","thermal_degree":"3 sonu","moisture":"Nemli","moisture_degree":"1","status":"retrieved_excerpt","note":"Madde kök ve tohumları birlikte tartışır; derece köke özgü olarak doğrulanmadı."},{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"s. 246","thermal":"Sıcak","thermal_degree":"2 sonu","moisture":"Nemli","moisture_degree":"1","status":"retrieved_excerpt","edition":"Türkçe tercüme","note":"İngilizce kayıtla derece uyuşmazlığı; çözülmedi."}],"latin_source":"Daucus carota"},{"id":"food-095","name":"Kuru incir","english":"Dried fig","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"130","thermal":"Sıcak","thermal_degree":"1","moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt"}]},{"id":"food-096","name":"Olgunlaşmamış incir","english":"Unripe fig","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"130","thermal":"Soğuğa eğilimli","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt"}]},{"id":"food-097","name":"Şeftali","english":"Peach","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"201","thermal":"Soğuk","thermal_degree":"2 sonu","moisture":"Nemli","moisture_degree":"1 (sonu değil)","status":"retrieved_excerpt"}],"latin_source":"Prunus persica"},{"id":"food-098","name":"Olgun elma","english":"Ripe apple","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"123","thermal":"Çok soğuk","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Pyrus malus"},{"id":"food-099","name":"Tatlı elma","english":"Sweet apple","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"123","thermal":"Sıcağa veya mutedilliğe eğilimli","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Pyrus malus"},{"id":"food-100","name":"Ekşi elma","english":"Sour apple","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"123","thermal":"Soğuk","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Pyrus malus"},{"id":"food-101","name":"Pancar","english":"Beet","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"268","thermal":"Bileşik / görüş farklılığı","thermal_degree":null,"moisture":"Nemli / görüş farklılığı","moisture_degree":null,"status":"identity_pending_recheck","note":"Bazı hekimler sıcak 1 kuru 1, diğerleri soğuk; metin bileşik özellik ve nemlilik bildirir. Sılk maddesinin modern pancar köküne uygulanması doğrulanmadı."}],"latin_source":"Beta vulgaris"},{"id":"food-102","name":"Üzüm kabuğu","english":"Grape peel","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Ginab maddesi","thermal":"Soğuk","thermal_degree":null,"moisture":"Kuru","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Vitis vinifera"},{"id":"food-103","name":"Üzüm eti","english":"Grape pulp","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Ginab maddesi","thermal":"Sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Vitis vinifera"},{"id":"food-104","name":"Üzüm çekirdeği","english":"Grape seed","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Ginab maddesi","thermal":"Soğuk","thermal_degree":null,"moisture":"Kuru","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Vitis vinifera"},{"id":"food-105","name":"Kavılca buğdayı","english":"Emmer wheat","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"201","thermal":"Buğdaydan daha soğuk","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Triticum dicocum"},{"id":"food-106","name":"Havlıcan","english":"Galangal","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"201","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt"}],"latin_source":"Alpinia galanga"},{"id":"food-107","name":"Tatlı beyaz dut","english":"White mulberry","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 141","thermal":"Sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-108","name":"Ekşimsi Suriye dutu","english":"Syrian mulberry","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 141","thermal":"Soğuğa eğilimli","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-109","name":"Çin armudu","english":"Chinese pear","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 412","thermal":"Soğuk","thermal_degree":"1","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-110","name":"Şah armudu","english":"Shah Amrud","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 412","thermal":"Mutedil","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-111","name":"Beyaz incir","english":"White fig","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 144","thermal":"Görece daha az sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-112","name":"Taze incir","english":"Moist fig","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 144","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Çok sulu","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"Kaynak nemli incir ifadesini kullanır; taze ile eşleştirme geçici."}]},{"id":"food-113","name":"Olgunlaşmamış hurma","english":"Unripe date","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 111","thermal":"Soğuk","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-114","name":"Kuru hurma","english":"Dried date","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 379","thermal":"Mutedil","thermal_degree":null,"moisture":"Mutedil kuruluk","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"Alternatif görüş: sıcak 2."}]},{"id":"food-115","name":"Tatlı kavun","english":"Sweet melon","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 113","thermal":"Soğuk","thermal_degree":"1","moisture":"Nemli","moisture_degree":"2 sonu","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-116","name":"Kuru kavun çekirdeği","english":"Dried melon seed","category":"Tohum","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 113","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-117","name":"Patlıcan","english":"Eggplant","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 102","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"İbn Masarjawaih soğuk olarak niteler."}]},{"id":"food-118","name":"Soğan","english":"Onion","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 111","thermal":"Sıcak","thermal_degree":"3","moisture":"Fazla nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-119","name":"Sarımsak","english":"Garlic","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 148","thermal":"Isıtıcı","thermal_degree":"2–4","moisture":"Kurutucu","moisture_degree":"2–4","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"Aralık korunur."}]},{"id":"food-120","name":"Turp kökü","english":"Radish root","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 357","thermal":"Sıcak","thermal_degree":"1","moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-121","name":"Lahana","english":"Cabbage","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 403","thermal":"Sıcak","thermal_degree":"1","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-122","name":"Semizotu","english":"Purslane","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 115","thermal":"Soğuk","thermal_degree":"3","moisture":"Nemli","moisture_degree":"2 sonu","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-123","name":"Beyaz kabak","english":"White pumpkin","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 376","thermal":"Soğuk","thermal_degree":"2","moisture":"Nemli","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-124","name":"Pırasa","english":"Garden leek","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 177","thermal":"Hafif sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-125","name":"Kereviz","english":"Celery","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 400","thermal":"Başlangıçta sıcak","thermal_degree":null,"moisture":"Sonradan kuru","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"Sıralı özellikler."}]},{"id":"food-126","name":"Ispanak","english":"Spinach","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"s. 160","thermal":"Soğuk","thermal_degree":"1 sonu","moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Türkçe tercüme","note":"Nemlilik derecesinin kapsamı belirsiz."}]},{"id":"food-127","name":"Pazı","english":"Chard","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"s. 523","thermal":"Bileşik kuvvetli","thermal_degree":null,"moisture":"Kökü nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Türkçe tercüme","note":"Bazı hekimler sıcak ve kuru 1, diğerleri soğuk; pancar kökü ile özdeşleştirilmedi."}]}],"pending_research":["Erik: madde başlığı doğrulanacak","Şalgam: Lift maddesi","Salatalık: Khiyar maddesi","Pancar kökü: botanik eşleştirme","Havuç: baskılar arası derece farkı","Taze incir: nemli incir eşleştirmesi"]};
function medFoodRows(query='',category='',quality='') {
 const norm=v=>String(v??'').toLocaleLowerCase('tr');
 return medFoodCatalog.foods.filter(f=>(!category||f.category===category)&&norm([f.name,f.english].join(' ')).includes(norm(query.trim()))).flatMap(f=>(f.source_records||[]).filter(r=>!quality||[r.thermal,r.moisture].some(v=>norm(v).includes(norm(quality)))).map(r=>[f.name,f.category,r.thermal,r.thermal_degree,r.moisture,r.moisture_degree,[r.author,r.work,r.edition,r.locator].filter(Boolean).join(' · '),[r.status,r.note].filter(Boolean).join(' · ')]));
}

const medLibrary=[
      ["Güneş","Kalp, sağ göz, büyük beyin","Kalıtım, canlılık, dolaşım, hiperemi",372,"Okunabilir"],
      ["Ay","Mide, mukozalar, beyincik, lenf, kan serumu","Doğurganlık, sıvı dengesi, ruhsal alan",372,"Okunabilir"],
      ["Merkür","Motor sinirler, eller, parmaklar","Konuşma ve işitme",372,"Okunabilir"],
      ["Venüs","Böbrekler, bezler, toplardamarlar, yanaklar, ağız, deri, meme","",372,"Satır adı OCR metninde eksik; görsel teyit gerekli"],
      ["Mars","Kaslar, bağlar, alyuvarlar, safra, burun","Cinsel işlevler",372,"Okunabilir"],
      ["Jüpiter","Karaciğer, safra kesesi, akciğerler","Beslenme, kilo artışı, sıvı artışı, şişlik, glikojen dengesi",373,"Okunabilir"],
      ["Satürn","İskelet, eklemler, dalak, deri, dişler, akyuvarlar","",373,"Okunabilir"],
      ["Uranüs","Beyin ve omurilik zarları, omurga, hipofiz","Yaşamsal ritimler",373,"Okunabilir"],
      ["Neptün","Epifiz, çölyak pleksus","Bilinçaltı",373,"Okunabilir"],
      ["Plüton","Belirli organ belirtilmemiş","Yazar incelemenin tamamlanmadığını belirtir",373,"Kaynak sınırlı"],
      ["Ay düğümleri","Belirli organ belirtilmemiş","Diğer insanlarla ilişkili tarihsel sembolizm",373,"Kaynak sınırlı"]
    ];

const medAuditInventory=[["Sinir sistemi", "Beyin"], ["Sinir sistemi", "Beyincik"], ["Sinir sistemi", "Omurilik"], ["Sinir sistemi", "Sinirler"], ["Sinir sistemi", "Motor sinirler"], ["Sinir sistemi", "Duyu sinirleri"], ["Sinir sistemi", "Beyin ve omurilik zarları"], ["Dolaşım", "Kalp"], ["Dolaşım", "Kan"], ["Dolaşım", "Atardamarlar"], ["Dolaşım", "Toplardamarlar"], ["Dolaşım", "Alyuvarlar"], ["Dolaşım", "Akyuvarlar"], ["Solunum", "Akciğer"], ["Solunum", "Bronşlar"], ["Solunum", "Soluk borusu"], ["Sindirim", "Mide"], ["Sindirim", "İnce bağırsak"], ["Sindirim", "Kalın bağırsak"], ["Sindirim", "Karaciğer"], ["Sindirim", "Safra kesesi"], ["Sindirim", "Pankreas"], ["Sindirim", "Yemek borusu"], ["Boşaltım", "Böbrek"], ["Boşaltım", "Mesane"], ["Boşaltım", "Üreter"], ["Boşaltım", "Üretra"], ["Endokrin", "Hipofiz"], ["Endokrin", "Tiroit"], ["Endokrin", "Paratiroit"], ["Endokrin", "Böbreküstü bezleri"], ["Endokrin", "Epifiz"], ["Üreme", "Rahim"], ["Üreme", "Yumurtalıklar"], ["Üreme", "Testisler"], ["Üreme", "Prostat"], ["Üreme", "Meme"], ["Bağışıklık ve lenf", "Dalak"], ["Bağışıklık ve lenf", "Timüs"], ["Bağışıklık ve lenf", "Lenf düğümleri"], ["Kas ve iskelet", "Kemik"], ["Kas ve iskelet", "Kas"], ["Kas ve iskelet", "Eklemler"], ["Kas ve iskelet", "Tendonlar"], ["Kas ve iskelet", "Kıkırdak"], ["Kas ve iskelet", "Bağlar"], ["Kas ve iskelet", "Omurga"], ["Duyu", "Göz"], ["Duyu", "Kulak"], ["Duyu", "Burun"], ["Duyu", "Dil"], ["Deri", "Deri"], ["Deri", "Saç"], ["Deri", "Tırnaklar"]];

const medNerveAudit=[["Beyin", "Brain", "Encephalon", "Soğukluk 10; nemlilik 5 (Galen sırası); §487 uyku ve uyanıklığı tarihsel gözlem olarak ele alır, doğal mizaç ölçümü değildir", "s. 66–67, §48–49; s. 271, §487", "Güneş: büyük beyin; tüm beyinle eşitlenmez"], ["Beyincik", "Cerebellum", "Cerebellum", "Ayrı mizaç doğrulanmadı", "—", "Ay"], ["Omurilik", "Spinal cord", "Medulla spinalis", "Soğukluk 9; nemlilik 6 (Galen sırası)", "s. 66–67, §48–49", "Ayrı kayıt yok; omurga ile eşitlenmez"], ["Sinirler", "Nerves", "Nervi", "Soğukluk 8", "s. 66, §48", "Genel sinir kaydı yok"], ["Motor sinirler", "Motor nerves", "Nervi motorii", "Kuruluk 9; duyu sinirlerine göre daha soğuk ve kuru; kaynak bunu itidal ile bağdaştırır", "s. 68, §50", "Merkür"], ["Duyu sinirleri", "Sensory nerves", "Nervi sensorii", "Kuruluk 11; motor sinirlerden ayrı değerlendirilir; kaynak oransal kuruluğun motor sinirlerle aynı olmadığını belirtir", "s. 68, §50", "Ayrı kayıt yok"], ["Beyin ve omurilik zarları", "Meninges", "Meninges", "Özel mizaç doğrulanmadı; genel zar kaydıyla eşitlenmez", "—", "Uranüs"]];

const medCirculationAudit=[["Kalp", "Heart", "Cor", "Sıcaklık 1 (pneuma ile); kuruluk 10; üç ana organ arasında görece kuru", "s. 60, 66–68 §47, §50", "Güneş (s. 372)"], ["Kan", "Blood", "Sanguis", "Sıcaklık 2; nemlilik 2 (Galen sırası)", "s. 66–67 §47, §49", "Kan serumu: Ay; tüm kan ile eşitlenmez"], ["Atardamarlar", "Arteries", "Arteriae", "Duvarları sıcaklık 8; atardamarlar kuruluk 7", "s. 66, 68 §47, §50", "Ayrı kayıt yok"], ["Toplardamarlar", "Veins", "Venae", "Duvarları sıcaklık 9; toplardamarlar kuruluk 8", "s. 66, 68 §47, §50", "Venüs (s. 372; görsel teyit gerekli)"], ["Alyuvarlar", "Red blood cells", "Erythrocyti", "Ayrı mizaç doğrulanmadı; kan niteliği aktarılmaz", "—", "Mars (s. 372)"], ["Akyuvarlar", "White blood cells", "Leucocyti", "Ayrı mizaç doğrulanmadı; kan niteliği aktarılmaz", "—", "Satürn (s. 373)"]];

const medNerveExpanded=[["Büyük beyin", "Cerebrum", "Cerebrum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Güneş: mevcut aktarım; kaynak doğrulaması bekliyor"], ["Beyin kabuğu", "Cerebral cortex", "Cortex cerebri", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Beyin sapı", "Brainstem", "Truncus encephali", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Talamus", "Thalamus", "Thalamus", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Hipotalamus", "Hypothalamus", "Hypothalamus", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Bazal çekirdekler", "Basal nuclei", "Nuclei basales", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Hipokampus", "Hippocampus", "Hippocampus", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Amigdala", "Amygdala", "Corpus amygdaloideum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Sert zar", "Dura mater", "Dura mater", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Örümceksi zar", "Arachnoid mater", "Arachnoidea mater", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["İnce zar", "Pia mater", "Pia mater", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Beyin omurilik sıvısı", "Cerebrospinal fluid", "Liquor cerebrospinalis", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Kraniyal sinirler", "Cranial nerves", "Nervi craniales", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Spinal sinirler", "Spinal nerves", "Nervi spinales", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Sinir düğümleri", "Ganglia", "Ganglia", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Somatik sinir sistemi", "Somatic nervous system", "Systema nervosum somaticum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Otonom sinir sistemi", "Autonomic nervous system", "Systema nervosum autonomicum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Sempatik sistem", "Sympathetic nervous system", "Pars sympathica", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Parasempatik sistem", "Parasympathetic nervous system", "Pars parasympathica", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Enterik sinir sistemi", "Enteric nervous system", "Systema nervosum entericum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"]];

const medNerveCanonIII=[['Beyin','Doğal mizaç','Soğuk ve nemli; tarihsel işlevsel gerekçelerle açıklanır.','26'],['Beyin','Anatomik ayrım','Zarlar, beyin cevheri ve boşluklar; sağ-sol ayrımı. Tarihsel boşluk modeli modern ventrikül işleviyle eşitlenmez.','26'],['Beyin, omurilik, sinirler','Göreceli yapı','Ön beyin daha yumuşak, arka bölüm daha sert; omurilik ve hareket sinirleriyle tarihsel bağlantı. Sertlik kuruluk derecesi değildir.','27–28'],['Beyin ve omurilik zarları','Anatomi','İnce ve kalın örtüler tarif edilir; modern üç zarın her birine ayrı mizaç atanmaz.','28'],['Beyin','İtidal','Duyusal, yönetici ve hareket işlevlerinin dengesi; doğal soğuk-nemli nitelikle çelişmez.','59'],['Beyin','Mizaç değişimi','Galen aktarımı ve İbn Sînâ değerlendirmesi; maddeli ve maddesiz değişimler ayrılır.','60'],['Sinirler','Tarihsel sınıflandırma','Mizaç, yapı ve bütünlük bozuklukları ayrı ele alınır; duyu ve hareket işlevleri tartışılır.','241']];

const medNerveParacelsus=[["Beyin / baş","Koç","Baş ve beyin, Koç mührü bağlamında ilişkilendirilir; doğal mizaç veya genel gezegen yöneticiliği olarak aktarılmaz.","138"],["Beyin","Kuruluk","Beyin kuruluğu ayrı bir tarihsel konu olarak listelenir; doğal mizaç derecesi doğrulanmadı.","107–108 (içindekiler)"],["Sinir sistemi","Falling-evil","Metin nöbetlerin zamanlamasını ve ön belirtilerini ayırır; modern epilepsi sınıflandırması değildir.","102"],["Beyin / optik sinirler","Vertigo","Metin mide, beyin ve optik sinirler arasında tarihsel buhar açıklaması kurar; modern fizyoloji değildir.","129"],["Sinir sistemi","Palsy","Felç başlığı ayrı olarak listelenir; organ mizacı çıkarılmaz.","109–110 (içindekiler)"]];

const medAuditAliases={Beyin:['büyük beyin'],Akciğer:['akciğerler'],Böbrek:['böbrekler'],Kemik:['iskelet'],Kas:['kaslar'],Sinirler:['sinir'],Göz:['sağ göz']};

const medOpp=[['Demevî','Sıcak – Nemli','Soğuk – Kuru'],['Safravî','Sıcak – Kuru','Soğuk – Nemli'],['Balgamî','Soğuk – Nemli','Sıcak – Kuru'],['Sevdavî','Soğuk – Kuru','Sıcak – Nemli'],['Sıcak','Sıcak','Soğuk'],['Soğuk','Soğuk','Sıcak'],['Nemli','Nemli','Kuru'],['Kuru','Kuru','Nemli'],['Mutedil','Dengeli','Tek karşıt yok']];

function medSearchRows(rows,q=""){return rows.filter(r=>r.join(" ").toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr")));}
function medLibraryData(){return JSON.parse(JSON.stringify({medLibrary,medAuditInventory,medNerveAudit,medCirculationAudit,medNerveExpanded,medNerveCanonIII,medNerveParacelsus,medAuditAliases,medOpp}));}
function medFoodData(){return JSON.parse(JSON.stringify(medFoodCatalog));}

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

// R34 — source-profiled sidereal geometry and Vimshottari arithmetic.
const R34_MODES=[["Lahiri (IAE 1985+)",1],["Fagan-Bradley",0],["Raman",3],["Krishnamurti",5]];
const R34_YEARS=Object.freeze([7,20,6,10,7,18,16,19,17]);
const R34_LORDS=["Ketu","Venüs","Güneş","Ay","Mars","Rahu","Jüpiter","Satürn","Merkür"];
const R34_NAK="Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushya Ashlesha Magha Purva-Phalguni Uttara-Phalguni Hasta Chitra Swati Vishakha Anuradha Jyeshtha Mula Purva-Ashadha Uttara-Ashadha Shravana Dhanishta Shatabhisha Purva-Bhadrapada Uttara-Bhadrapada Revati".split(" ");
const R34_VARGAS=[[1,"Rashi"],[2,"Hora"],[3,"Drekkana"],[4,"Chaturthamsa"],[5,"Panchamsa · Rao"],[6,"Shashtamsa · Rao"],[7,"Saptamsa"],[8,"Ashtamsa · Rao"],[9,"Navamsa"],[10,"Dasamsa"],[11,"Rudramsa · Rao"],[12,"Dwadasamsa"],[16,"Shodasamsa"],[20,"Vimsamsa"],[24,"Chaturvimsamsa"],[27,"Nakshatramsa"],[30,"Trimsamsa"],[40,"Khavedamsa"],[45,"Akshavedamsa"],[60,"Shashtyamsa"]];
const r34Mod=(x,n=360)=>((x%n)+n)%n;
const r34Valid=x=>Number.isFinite(x)&&x>=0&&x<360;
const r34Sign=x=>r34Valid(x)?Math.floor(x/30):null;
function r34Part(x,origin,width,n){
 if(!Number.isFinite(x)||x<origin||x>=origin+width||!Number.isInteger(n)||n<1)return null;
 // Compare global numeric boundaries, not rounded positions or an arbitrary epsilon.
 let lo=0,hi=n;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(x>=(origin*n+width*mid)/n)lo=mid;else hi=mid;}
 const a=(origin*n+width*lo)/n,b=(origin*n+width*(lo+1))/n;
 return {index:lo,a,b,f:Math.min(1-Number.EPSILON,Math.max(0,(x-a)/(b-a)))};
}
function r34Nak(x){
 if(!r34Valid(x))return null;
 const k=r34Part(x,0,360,27),p=r34Part(x,0,360,108);
 if(!k||!p)return null;
 return {index:k.index,pada:p.index%4+1,lord:k.index%9,name:R34_NAK[k.index],a:k.a,b:k.b,f:k.f,padaIndex:p.index};
}
function r34Varga(x,n,d60=0){
 const s=r34Sign(x);if(s===null||!R34_VARGAS.some(v=>v[0]===n)||![0,1].includes(d60))return null;
 const odd=s%2===0,kind=s%3,el=s%4,base=s*30;
 let part=r34Part(x,base,30,n),out;
 if(n===30){
  const bounds=odd?[0,5,10,18,25,30]:[0,5,12,20,25,30];
  const order=odd?[0,10,8,2,6]:[1,5,11,9,7];
  const k=bounds.findIndex((a,i)=>i<5&&x>=base+a&&x<base+bounds[i+1]);
  if(k<0)return null;
  const a=base+bounds[k],b=base+bounds[k+1];
  part={index:k,a,b,f:Math.min(1-Number.EPSILON,(x-a)/(b-a))};out=order[k];
 }else{
  if(!part)return null;const k=part.index;
  switch(n){
   case 1:out=s;break;
   case 2:out=odd?(k?3:4):(k?4:3);break;
   case 3:out=s+4*k;break;
   case 4:out=s+3*k;break;
   case 5:out=(odd?[0,10,8,2,6]:[1,5,11,9,7])[k];break;
   case 6:out=(odd?0:6)+k;break;
   case 7:out=s+(odd?0:6)+k;break;
   case 8:out=[0,8,4][kind]+k;break;
   case 9:out=s+[0,8,4][kind]+k;break; // BPHS 6.12; equivalent to 9*x modulo 360
   case 10:out=s+(odd?0:8)+k;break;
   case 11:out=-s+k;break; // Rao §6.2.11 reverse-count start
   case 12:out=s+k;break;
   case 16:case 45:out=[0,4,8][kind]+k;break;
   case 20:out=[0,8,4][kind]+k;break;
   case 24:out=(odd?4:3)+k;break;
   case 27:out=[0,3,6,9][el]+k;break;
   case 40:out=(odd?0:6)+k;break;
   case 60:out=(d60?s:0)+k;break; // alternate starting sign, explicitly named
  }
 }
 const sign=r34Mod(out,12),degree=n===1?x-base:Math.min(30-1e-10,part.f*30),longitude=sign*30+degree;
 return {sign,degree,longitude,part:part.index+1,start:part.a,end:part.b,n,profile:n===60?(d60?"Rao natal burç başlangıcı":"BPHS Koç başlangıcı"):[5,6,8,11].includes(n)?"Rao ek bölümleri":"BPHS"};
}
function r34Sidereal(J,engine,mode,profile){
 if(!Number.isFinite(J)||![0,1].includes(engine)||!R34_MODES.some(x=>x[1]===mode))return null;
 const restore={Lahiri:1,Raman:3,Krishnamurti:5}[p.z]||0;
 sw.swe_set_sid_mode(mode,0,0);
 try{
  let mc=null;const V=Array(31).fill(null),speeds=Array(31).fill(null),missing=[],nodes=profile.node==="Gerçek"?11:10;
  for(const i of [0,1,2,3,4,5,6,10]){
   // Higher vargas and exact nakshatra labels cannot rely on approximate Moshier true node.
   if(i===10&&engine===1&&nodes===11){missing.push(i);continue;}
   try{const q=checkedEphemeris(J,i===10?nodes:i,engine,65536);if(r34Valid(q[0])){V[i]=q[0];speeds[i]=q[3];}else missing.push(i);}catch{missing.push(i);}
  }
  V[11]=V[10]===null?null:r34Mod(V[10]+180);
  if(!birthTimeUncertain(profile.birthTimeStatus)){
   try{
    const h=sw.swe_houses_ex(J,65536,+profile.lat,+profile.lon,"W");
    const asc=h.ascmc[0];
    if(r34Valid(asc)&&r34Valid(h.ascmc[1]))mc=h.ascmc[1];
    if(r34Valid(asc)){V[29]=asc;for(let k=0;k<12;k++)V[17+k]=r34Mod(r34Sign(asc)*30+k*30);}
   }catch{}
   if(V[29]===null)missing.push(29);
  }
  let ayan=null;
  try{const a=sw.swe_get_ayanamsa_ex_checked_ut(J,engine?4:2);if(Number.isFinite(a.value)&&(a.flags&7)===(engine?4:2))ayan=a.value;}catch{}
  return {V,speeds,missing,ayan,mode,mc};
 }finally{sw.swe_set_sid_mode(restore,0,0);}
}
// Actual elapsed time in the lunar mansion. The selected reader must return
// sidereal Moon (not tropical), on the same engine at every sample.
function r34LunarFraction(read,J,moon){
 const n=r34Nak(moon);if(!n||!Number.isFinite(J))return null;
 const safe=j=>{try{const q=read(j);return r34Valid(q)?q:null;}catch{return null;}};
 const signed=(a,b)=>r34Mod(a-b+180)-180;
 const rootBoundary=(target,dir)=>{
  const value=t=>{const q=safe(t);return q===null?null:signed(q,target);};
  let prev=J,fp=value(prev);if(fp===null)return null;
  if(fp===0&&dir<0)return J;
  if(dir*fp>=0)return null;
  for(let i=1;i<=24;i++){
   const next=J+dir*i/8,fn=value(next);
   if(fn===null||dir*(fn-fp)<=0||Math.abs(fn-fp)>10)return null;
   if(dir*fn>=0){
    let a=Math.min(prev,next),b=Math.max(prev,next);
    for(let k=0;k<60&&b-a>1e-9;k++){
     const m=a+(b-a)/2;if(m===a||m===b)break;const x=value(m);if(x===null)return null;if(x<0)a=m;else b=m;
    }
    const hit=b,v=value(hit);return v!==null&&Math.abs(v)<1e-6?hit:null;
   }
   prev=next;fp=fn;
  }
  return null;
 };
 const a=rootBoundary(n.a,-1),b=rootBoundary(n.b%360,1);
 if(a===null||b===null||!(a<=J&&J<b)||b-a>3)return null;
 return {a,b,f:(J-a)/(b-a)};
}
function r34MoonTime(J,moon,engine,mode){
 const restore={Lahiri:1,Raman:3,Krishnamurti:5}[p.z]||0;
 sw.swe_set_sid_mode(mode,0,0);
 try{return r34LunarFraction(j=>checkedEphemeris(j,1,engine,65536)[0],J,moon);}
 finally{sw.swe_set_sid_mode(restore,0,0);}
}
function r34Vimshottari(J,moon,T,unit,picks=[],fraction=null){
 const n=r34Nak(moon);
 if(!n||![J,T].every(Number.isFinite)||T<J||T-J>700*366||![365.25,365.2422,360,365.2425].includes(unit)||!Array.isArray(picks))return null;
 const f=fraction===null?n.f:fraction;if(!Number.isFinite(f)||f<0||f>=1)return null;
 const first=n.lord,anchor=J-f*R34_YEARS[first]*unit,period=120*unit;
 let cycle=Math.max(0,Math.floor((T-anchor)/period)),start=anchor+cycle*period;
 if(T<start&&cycle>0){cycle--;start=anchor+cycle*period;}
 if(T>=start+period){cycle++;start=anchor+cycle*period;}
 let end=start+period,lord=first,levels=[];
 for(let level=0;level<5;level++){
  let cumulative=0,len=end-start,rows=[];
  for(let i=0;i<9;i++){
   const k=(lord+i)%9,a=start+len*cumulative/120;cumulative+=R34_YEARS[k];
   const b=i===8?end:start+len*cumulative/120;
   rows.push({k,a,b,active:T>=J&&T>=a&&T<b,prior:b<=J});
  }
  const pick=Number.isInteger(picks[level])&&picks[level]>=1&&picks[level]<=9?picks[level]:0,active=rows.find(v=>v.active);
  const chosen=pick?rows[pick-1]:active??rows[0];
  if(!chosen||!(chosen.b>chosen.a))return null;
  levels.push({rows,chosen,manual:!!pick});
  start=chosen.a;end=chosen.b;lord=chosen.k;
 }
 return {n,first,anchor,balance:(1-f)*R34_YEARS[first],cycle,levels,f};
}

function dashTree(j,moon,t,yrs,picks,unit){return r34Vimshottari(j,moon,t,unit,picks)?.levels??[];}


// Sign/degree based aspect patterns, distinct from modern planetary distribution.
// R40 — shared pattern geometry. All longitudes are genuine chart positions.
const R40_SRC={
 astro:["Astrodienst · Aspect Patterns","https://www.astro.com/astrowiki/en/Aspect_Figure"],
 jones:["Marc Edmund Jones · Temperament Type","https://www.sabianassembly.org/books/essentials_2.html"],
 types:["Astrodienst · Jones Patterns","https://www.astro.com/astrology/in_jonespatterns_e.htm"],
 cafe:["Cafe Astrology · Aspect Patterns (Globa)","https://cafeastrology.com/natal/aspectpatterns.html"],
 theme:["Astrotheme · Planetary patterns","https://www.astrotheme.com/files/figures-composed-aspects.php"],
 townley:["John Townley · Chart Patterns","https://www.astrologysoftware.com/community/learn/articles/article_214.html"],
 stellium:["Astrodienst · Stellium","https://www.astro.com/astrowiki/en/Stellium"],
 thor:["Astrodienst · Thor’s Hammer","https://www.astro.com/astrowiki/en/Thor%27s_Hammer"],
 gold:["Golden Yod · geometry","https://www.augurine.com/learn/aspect-patterns/golden-yod"],
 boomerang:["Evolving Door Astrology · Yod Kite","https://www.evolvingdoorastro.com/glossary/terms/aspect-patterns/yod"],
 quintile:["Astrodienst · Quintile","https://www.astro.com/astrowiki/en/Quintile"],
 modern:["Astrology King · Aspect Patterns","https://astrologyking.com/aspect-patterns/"]
};
const R40_TEMPLATES=[
 ["trine","Büyük üçgen","Büyük Üçgen · Grand Trine",[0,120,240],false,"astro"],
 ["wedge","Kama","Kama · Wedge",[0,60,180],false,"astro"],
 ["minor","Küçük üçgen","Küçük Üçgen · Minor Grand Trine",[0,60,120],false,"astro"],
 ["tsquare","T-kare","T-Kare · T-Square",[0,90,180],false,"astro"],
 ["cross","Büyük kare","Büyük Kare · Grand Cross",[0,90,180,270],false,"astro"],
 ["yod","Yod","Yod",[0,150,210],true,"astro"],
 ["gold","Altın Yod","Altın Yod · Golden Yod",[0,144,216],true,"gold"],
 ["boomerang","Bumerang Yod","Bumerang Yod · Boomerang Yod",[0,150,180,210],true,"boomerang"],
 ["thor","Thor çekici","Thor Çekici · Thor’s Hammer",[0,90,225],true,"thor"],
 ["rectangle","Mistik dikdörtgen","Mistik Dikdörtgen · Mystic Rectangle",[0,60,180,240],false,"astro"],
 ["kite","Uçurtma","Uçurtma · Kite",[0,60,120,240],false,"astro"],
 ["cradle","Beşik","Beşik / Trapez · Cradle / Trapeze",[0,60,120,180],false,"cafe"],
 ["sextile","Büyük altmışlık","Büyük Altıgen / Davud Yıldızı · Grand Sextile",[0,60,120,180,240,300],false,"astro"],
 ["envelope4","Zarf · Globa","Zarf · Globa (4 gezegen)",[0,72,180,252],true,"cafe"],
 ["envelope5","Zarf · Astrotheme","Zarf · Astrotheme (5 gezegen)",[0,60,120,180,240],false,"theme"],
 ["quintile","Büyük Beşgen","Büyük Beşgen · Grand Quintile",[0,72,144,216,288],true,"quintile"]
];
const R40_ANGLES=[0,30,60,72,90,108,120,135,144,150,180],R40_MINOR=new Set([30,72,108,135,144,150]);
const r40Key=p=>p.track+"-"+p.i;
function r40Points(layers,scope,modern){
 const tracks=scope==="mixed"?[0,1]:[+scope];return tracks.flatMap(k=>Array.from({length:modern?10:7},(_,i)=>({track:k,i,x:layers[k]?.v?.[i]}))).filter(p=>r29Valid(p.x));
}
function r40Patterns(points,orbs,modern=true,mixed=false){
 const seen=new Map(),limit=a=>typeof orbs==="number"?orbs:orbs[a],legal=a=>Number.isFinite(limit(a))&&limit(a)>=0&&limit(a)<=15;
 if(!Array.isArray(points)||!R40_ANGLES.every(legal))return [];
 const p=points.filter(q=>r29Valid(q.x)),dist=(a,b)=>r29Dist(a.x,b.x),match=(a,b,t)=>Math.abs(dist(a,b)-t)<=limit(t)+1e-9;
 const save=(id,name,label,ideal,src,ps)=>{
  if(mixed&&new Set(ps.map(q=>q.track)).size<2)return;
  const key=id+":"+ps.map(r40Key).sort().join(","),edges=[];
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
   const angle=r29Dist(ideal[i],ideal[j]),actual=dist(ps[i],ps[j]),orb=Math.abs(actual-angle);edges.push({a:ps[i],b:ps[j],angle,actual,orb,limit:limit(angle)});
  }
  const error=Math.max(0,...edges.map(e=>e.orb)),score=Math.max(0,...edges.map(e=>e.orb/(e.limit||1e-9)));
  const prev=seen.get(key);if(!prev||score<prev.score-1e-10||Math.abs(score-prev.score)<1e-10&&error<prev.error)seen.set(key,{key,id,name,label,ideal,src,points:ps.slice(),ns:ps.map(q=>q.i),error,score,edges});
 };
 for(const [id,name,label,ideal,special,src] of R40_TEMPLATES){
  if(special&&!modern)continue;
  const visit=(chosen,remaining)=>{
   if(chosen.length===ideal.length){save(id,name,label,ideal,src,chosen);return;}
   const k=chosen.length;
   for(const q of remaining)if(chosen.every((a,j)=>match(a,q,r29Dist(ideal[j],ideal[k]))))visit([...chosen,q],remaining.filter(a=>a!==q));
  };visit([],p);
 }
 // Maximal pairwise conjunction cliques; no chained / redundant embedded triples.
 const neighbors=new Map(p.map(q=>[q,p.filter(a=>a!==q&&match(a,q,0))]));
 function clique(R,P,X){
  if(!P.length&&!X.length){if(R.length>=3){
   const n=R.length,name=n===3?"Stelyum · üçlü kavuşum":n===4?"Dörtlü kavuşum":"Stelyum · "+n+"’li kavuşum";
   save("stellium",name,n===4?"Dörtlü Kavuşum · Stelyum":name,Array(n).fill(0),"stellium",R);
  }return;}
  const pivot=[...P,...X].sort((a,b)=>P.filter(q=>neighbors.get(b).includes(q)).length-P.filter(q=>neighbors.get(a).includes(q)).length)[0];
  for(const q of P.filter(q=>!pivot||!neighbors.get(pivot).includes(q))){
   const N=neighbors.get(q);clique([...R,q],P.filter(a=>N.includes(a)),X.filter(a=>N.includes(a)));P=P.filter(a=>a!==q);X=[...X,q];
  }
 }clique([],p,[]);
 return [...seen.values()].sort((a,b)=>b.points.length-a.points.length||a.error-b.error||a.key.localeCompare(b.key));
}
function r29Patterns(v,ids,limit,modern=false){
 if(!Array.isArray(v)||!Array.isArray(ids))return [];
 return r40Patterns([...new Set(ids)].map(i=>({track:0,i,x:v[i]})),limit,modern);
}
function r29ChartTypes(v){
 if(!Array.isArray(v)||!Array.from({length:10},(_,i)=>v[i]).every(r29Valid))return null;
 const eps=1e-10,le=(a,b)=>a<=b+eps,ge=(a,b)=>a>=b-eps;
 const points=Array.from({length:10},(_,i)=>({i,track:0,x:v[i]})).sort((a,b)=>a.x-b.x||a.i-b.i);
 const gapsOf=ps=>ps.map((p,k)=>({k,size:(k===ps.length-1?360:0)+ps[(k+1)%ps.length].x-p.x})).sort((a,b)=>b.size-a.size);
 const arc=ps=>{const g=gapsOf(ps)[0],start=ps[(g.k+1)%ps.length].x,span=360-g.size;return {start,span,points:ps,center:r29Norm(start+span/2)};};
 const gaps=gapsOf(points),whole=arc(points),span=whole.span,candidates=[];
 const add=(id,name,label,reason,groups,handles=[],src="jones",extra={})=>candidates.push({key:id+":"+handles.map(q=>q.i).sort().join(","),id,name,label,reason,groups,handles,handle:handles.length===1?handles[0].i:undefined,src,...extra});
 if(le(span,120))add("bundle","Demet (Bundle)","Demet · Bundle","En küçük dolu yay ≤120°",[whole]);
 else if(le(span,180))add("bowl","Kase (Bowl)","Çanak / Kase · Bowl","120° < en küçük dolu yay ≤180°",[whole]);
 const opposite=(h,g)=>ge(r29Dist(h.x,g.center),120)&&ge(Math.min(...g.points.map(q=>r29Dist(q.x,h.x))),60);
 for(const h of points){const g=arc(points.filter(q=>q!==h));if(le(g.span,180)&&opposite(h,g)){
  const fan=le(g.span,120);add("bucket",fan?"Kova (Bucket) · Yelpaze/Sapan":"Kova (Bucket)",fan?"Yelpaze / Sapan · Fan / Sling (sıkı Kova)":"Kova · Bucket","9 gezegen "+(fan?"≤120°":"≤180°")+" yayda; sap grup merkezinden ≥120°, en yakın gezegenden ≥60°",[g],[h],fan?"townley":"jones");
 }}
 for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){
  const hs=[points[i],points[j]];if(ge(r29Dist(hs[0].x,hs[1].x),30))continue;
  const g=arc(points.filter(q=>!hs.includes(q)));if(le(g.span,180)&&hs.every(h=>opposite(h,g)))add("doublebucket","Çift saplı Kova","Çift Saplı Kova · Two-Handled Bucket (Çift Kova adı)","8 gezegen ≤180°; iki sap <30° ayrık ve ikisi de karşı bölgede",[g],hs,"townley");
 }
 if(ge(span,228)&&le(span,252)&&le(gaps[1].size,60))add("locomotive","Lokomotif","Lokomotif · Locomotive","Dolu yay 240°±12°, ikinci boşluk ≤60°",[whole]);
 const split=threshold=>{
  const cuts=gaps.filter(g=>ge(g.size,threshold)).map(g=>g.k).sort((a,b)=>a-b),out=[];
  for(let k=0;k<cuts.length;k++){let x=(cuts[k]+1)%10,ps=[];for(let q=0;q<10;q++){ps.push(points[x]);if(x===cuts[(k+1)%cuts.length])break;x=(x+1)%10;}out.push({start:ps[0].x,span:r29Norm(ps.at(-1).x-ps[0].x),points:ps,center:r29Norm(ps[0].x+r29Norm(ps.at(-1).x-ps[0].x)/2)});}
  return out;
 };
 const two=split(60);if(two.length===2&&two.every(g=>g.points.length>=2)&&ge(r29Dist(two[0].center,two[1].center),120))add("seesaw","Tahterevalli (See-saw)","Salıncak / Tahterevalli · See-Saw","İki ≥60° boşluk, iki ≥2 gezegenli grup, merkez ayrımı ≥120°",two);
 const three=split(50);if(three.length===3&&three.every(g=>g.points.length>=2)){
  const tripod=three[0].points.some(a=>three[1].points.some(b=>three[2].points.some(c=>[r29Dist(a.x,b.x),r29Dist(a.x,c.x),r29Dist(b.x,c.x)].every(d=>le(Math.abs(d-120),6)))));
  add("splay","Üç kümeli (Splay)","Sıçrama / Tripod · Splay"+(tripod?" (üçgen bağlantılı)":" (gevşek tanım)"),"Üç ≥50° boşluk, her grup ≥2 gezegen"+(tripod?"; üç grubu bağlayan Büyük Üçgen (6°)":"; Tripod için üç grubu bağlayan Büyük Üçgen gerekir"),three,[],"jones",{tripod});
 }
 if(le(gaps[0].size,60)&&new Set(points.map(p=>Math.floor(p.x/30))).size>=7&&!points.some((a,i)=>points.slice(i+1).some((b,j)=>le(r29Dist(a.x,b.x),6)&&points.slice(i+j+2).some(c=>le(r29Dist(c.x,a.x),6)&&le(r29Dist(c.x,b.x),6)))))add("splash","Dağınık (Splash)","Yayılma · Splash","En büyük boşluk ≤60°, en az 7 dolu burç; 6° üçlü kavuşum yok",[],[],"jones");
 return {span,gaps:gaps.map(g=>g.size),candidates,points};
}


const R35_AV_IDS=[0,1,4,2,5,3,6,29];
const R35_AV_TOTAL=[48,49,39,54,56,52,39,49];
const R35_AV_RULES=[
 [[1,2,4,7,8,9,10,11],[3,6,10,11],[1,2,4,7,8,9,10,11],[3,5,6,9,10,11,12],[5,6,9,11],[6,7,12],[1,2,4,7,8,9,10,11],[3,4,6,10,11,12]],
 [[3,6,7,8,10,11],[1,3,6,7,9,10,11],[2,3,5,6,10,11],[1,3,4,5,7,8,10,11],[1,2,4,7,8,10,11],[3,4,5,7,9,10,11],[3,5,6,11],[3,6,10,11]],
 [[3,5,6,10,11],[3,6,11],[1,2,4,7,8,10,11],[3,5,6,11],[6,10,11,12],[6,8,11,12],[1,4,7,8,9,10,11],[1,3,6,10,11]],
 [[5,6,9,11,12],[2,4,6,8,10,11],[1,2,4,7,8,9,10,11],[1,3,5,6,9,10,11,12],[6,8,11,12],[1,2,3,4,5,8,9,11],[1,2,4,7,8,9,10,11],[1,2,4,6,8,10,11]],
 [[1,2,3,4,7,8,9,10,11],[2,5,7,9,11],[1,2,4,7,8,10,11],[1,2,4,5,6,9,10,11],[1,2,3,4,7,8,10,11],[2,5,6,9,10,11],[3,5,6,12],[1,2,4,5,6,7,9,10,11]],
 [[8,11,12],[1,2,3,4,5,8,9,11,12],[3,4,6,9,11,12],[3,5,6,9,11],[5,8,9,10,11],[1,2,3,4,5,8,9,10,11],[3,4,5,8,9,10,11],[1,2,3,4,5,8,9,11]],
 [[1,2,4,7,8,10,11],[3,6,11],[3,5,6,10,11,12],[6,8,9,10,11,12],[5,6,11,12],[6,11,12],[3,5,6,11],[1,3,4,6,10,11]],
 [[3,4,6,10,11,12],[3,6,10,11,12],[1,3,6,10,11],[1,2,4,6,8,10,11],[1,2,4,5,6,7,9,10,11],[1,2,3,4,5,8,9],[1,3,4,6,10,11],[3,6,10,11]]
];
const R35_RASI_MULT=[7,10,8,4,10,6,7,8,9,5,11,12],R35_GRAHA_MULT=[5,5,8,5,10,7,5];
const R35_PAIRS=[[0,7],[1,6],[2,5],[8,11],[9,10]];
const r35Sum=x=>x.reduce((a,b)=>a+b,0);
function r35AVRow(v){return Array.isArray(v)&&v.length===12&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=8);}
function r35Trikona(row){
 if(!r35AVRow(row))return null;
 const v=row.slice();
 for(let i=0;i<4;i++){const ids=[i,i+4,i+8],m=Math.min(...ids.map(j=>v[j]));for(const j of ids)v[j]-=m;}
 return v;
}
function r35CoOwned(row,occupied){
 if(!r35AVRow(row)||!Array.isArray(occupied)||occupied.length!==12||!occupied.every(x=>typeof x==='boolean'))return null;
 const v=row.slice();
 for(const [a,b] of R35_PAIRS){
  if(!v[a]||!v[b]||occupied[a]&&occupied[b])continue;
  if(!occupied[a]&&!occupied[b])v[a]=v[b]=v[a]===v[b]?0:Math.min(v[a],v[b]);
  else{const x=occupied[a]?a:b,y=occupied[a]?b:a;v[y]=v[y]<=v[x]?0:v[x];}
 }
 return v;
}
function r35Pinda(row,signs){
 if(!r35AVRow(row)||!Array.isArray(signs)||signs.length!==7||!signs.every(x=>Number.isInteger(x)&&x>=0&&x<12))return null;
 const rasi=r35Sum(row.map((x,i)=>x*R35_RASI_MULT[i])),graha=r35Sum(signs.map((x,i)=>row[x]*R35_GRAHA_MULT[i]));
 return {rasi,graha,total:rasi+graha};
}
function r35Ashtakavarga(longitudes,occupancy=0){
 if(!Array.isArray(longitudes)||longitudes.length!==8||!longitudes.every(r34Valid)||![0,1].includes(occupancy))return null;
 const signs=longitudes.map(r34Sign),occupied=Array.from({length:12},(_,i)=>signs.slice(0,occupancy?8:7).includes(i));
 const pav=R35_AV_RULES.map(refs=>refs.map((offsets,i)=>Array.from({length:12},(_,j)=>+offsets.includes(r34Mod(j-signs[i],12)+1))));
 const bav=pav.map(refs=>Array.from({length:12},(_,j)=>r35Sum(refs.map(r=>r[j]))));
 const totals=bav.map(r35Sum);
 if(totals.some((x,i)=>x!==R35_AV_TOTAL[i]))return null;
 const sav=Array.from({length:12},(_,j)=>r35Sum(bav.slice(0,7).map(row=>row[j])));
 if(r35Sum(sav)!==337)return null;
 const trikona=bav.map(r35Trikona),reduced=trikona.map(row=>r35CoOwned(row,occupied)),pindas=reduced.map(row=>r35Pinda(row,signs.slice(0,7)));
 return {signs,occupied,occupancy,pav,bav,totals,sav,trikona,reduced,pindas};
}
// Rao §10.2–3 and BPHS 8, 26; only full sign-based planetary aspects.
// Graha IDs use global body IDs, not Rao's order; nodes have no agreed Graha profile here.
function r35GrahaDrishti(i,sign){
 if(!Number.isInteger(sign)||sign<0||sign>11||!Number.isInteger(i)||i<0||i>6)return null;
 return [6,...({4:[3,7],5:[4,8],6:[2,9]}[i]||[])].map(a=>(sign+a)%12).sort((a,b)=>a-b);
}
function r35RashiDrishti(sign){
 if(!Number.isInteger(sign)||sign<0||sign>11)return null;
 return Array.from({length:12},(_,i)=>i).filter(j=>j!==sign&&(sign%3===2?j%3===2:j%3===1-sign%3&&![1,11].includes(r34Mod(j-sign,12))));
}
// BPHS ch.27.1,7 & Raman ex.3,14–15,52. Longitudes are sidereal;
// angular axes are geometric ASC/MC and antipodes, NOT whole-sign cusps.
const R35_EXALT=[10,33,298,165,95,357,200];
const R35_NATURAL_RANK=[7,6,2,3,4,5,1];
function r35VirupaArc(a,b){
 if(!r34Valid(a)||!r34Valid(b))return null;
 const d=Math.abs(a-b);return Math.min(d,360-d)/3;
}
function r35StrengthParts(longitudes,asc,mc){
 if(!Array.isArray(longitudes)||longitudes.length!==7||!longitudes.every(r34Valid))return null;
 const axes=r34Valid(asc)&&r34Valid(mc)?[r34Mod(mc+180),mc,r34Mod(mc+180),r34Mod(asc+180),r34Mod(asc+180),mc,asc]:null;
 return longitudes.map((x,i)=>({uchcha:r35VirupaArc(x,r34Mod(R35_EXALT[i]+180)),naisargika:60*R35_NATURAL_RANK[i]/7,dig:axes?r35VirupaArc(x,axes[i]):null,powerless:axes?.[i]??null}));
}


const R36_D=[1,2,3,7,9,12,30],R36_IDS=R35_AV_IDS.slice(0,7);
const R36_LORD=[2,5,3,1,0,3,5,2,4,6,6,4],R36_MOOL=[4,1,0,5,8,6,10];
const R36_NAT=[
 [null,1,1,0,1,-1,-1],
 [1,null,0,1,0,0,0],
 [1,1,null,-1,1,0,0],
 [1,-1,0,null,0,1,0],
 [1,1,1,-1,null,-1,0],
 [-1,-1,0,1,0,null,1],
 [-1,-1,-1,1,0,1,null]
];
const R36_VALUES=[1.875,3.75,7.5,15,22.5],R36_REL=['Büyük düşman','Düşman','Nötr','Dost','Büyük dost'];
const r36Mod=(x,n=360)=>{const r=x%n;return r<0?r+n:r===0?0:r;};
const r36Valid=v=>Array.isArray(v)&&v.length===7&&v.every(r34Valid);
const r36Signed=x=>r36Mod(x+180)-180;
const r36Array=f=>Array.from({length:7},(_,i)=>f(i));
const r36Sum=x=>x.every(Number.isFinite)?x.reduce((a,b)=>a+b,0):null;

const R38_IDS=Object.freeze([0,1,2,3,4,5,6]);
const R38_LORD=Object.freeze([4,3,2,1,0,2,3,4,5,6,6,5]);
const R38_EX=Object.freeze([0,1,5,11,9,3,6]);
const R38_COMB_D=Object.freeze([null,12,14,10,17,11,16]);
const R38_COMB_R=Object.freeze([null,12,12,8,8,11,16]);
const R38_KENDRA=Object.freeze([0,3,6,9]);
const R38_KAR8=Object.freeze(['AK','AmK','BK','MK','PiK','PK','GK','DK']);
const R38_KAR7=Object.freeze(['AK','AmK','BK','MK/PK','PiK','GK','DK']);
const R38_KARNAME={AK:'Atma · benlik',AmK:'Amatya · danışman',BK:'Bhratri · kardeş',MK:'Matri · anne',PiK:'Pitri · baba',PK:'Putra · çocuk',GK:'Gnati · akraba',DK:'Dara · eş','MK/PK':'Matri/Putra · anne ve çocuk'};
const r38Mod12=x=>((x%12)+12)%12;
const r38Kendra=(a,b)=>R38_KENDRA.includes(r38Mod12(a-b));
const r38Dist=(a,b)=>Math.abs(r36Signed(a-b));
const r38Valid=v=>Array.isArray(v)&&v.length===7&&v.every(r34Valid);
function r38Combust(v,spd,i){
 if(!r38Valid(v)||!R38_IDS.includes(i)||i===0)return null;
 const sep=r38Dist(v[i],v[0]),d=R38_COMB_D[i],r=R38_COMB_R[i],speed=spd?.[i];
 // Santhanam commentary longitude belts; missing or exact stationary velocity
 // with unequal direct/retro limits must not give a false definite result.
 const limit=d===r?d:!Number.isFinite(speed)||speed===0?null:speed<0?r:d;
 const combust=limit!==null?sep<=limit:sep<=Math.min(d,r)?true:sep>Math.max(d,r)?false:null;
 return {sep,limit,combust,direct:d,retro:r};
}
function r38Natural(v,mercury){
 if(!r38Valid(v)||![0,1,2].includes(mercury))return null;
 const d=r34Mod(v[1]-v[0]);
 return [-1,d===0||d===180?null:d<180?1:-1,mercury===0?null:mercury===1?1:-1,1,-1,1,-1];
}
function r38Karaka(v,rahu,mode=0){
 if(!r38Valid(v)||![0,1].includes(mode)||mode===1&&!r34Valid(rahu))return null;
 const ids=mode===1?[...R38_IDS,10]:R38_IDS,roles=mode===1?R38_KAR8:R38_KAR7;
 const rank=ids.map(i=>{const x=i===10?rahu:v[i],inside=x-r34Sign(x)*30;return {i,x,inside,advance:i===10?30-inside:inside,d9:r34Varga(x,9)?.sign??r34Sign(r34Varga(x,9)?.longitude)};}).sort((a,b)=>b.advance-a.advance||a.i-b.i);
 // A 1e-9° numerical equality guard only (3.6 microarcseconds).
 // Full-precision rank, not rounded screen DMS; shared role and following vacancy.
 const rows=roles.map(role=>({role,members:[]}));
 for(let n=0;n<rank.length;){let end=n+1;while(end<rank.length&&Math.abs(rank[end].advance-rank[n].advance)<=1e-9)end++;
  rows[n].members=rank.slice(n,end);n=end;}
 const near=[];for(let k=1;k<rank.length;k++){const d=rank[k-1].advance-rank[k].advance;if(d>1e-9&&d<=1/3600)near.push([rank[k-1].i,rank[k].i]);}
 return {mode,rank,rows,near,ak:rows[0].members.length===1?rows[0].members[0]:null};
}
function r38Yoga(v,asc,spd=[],mercury=0,gajaMode=0,kemaMode=0,labels){
 if(!r38Valid(v)||!r34Valid(asc)||![0,1,2].includes(mercury)||![0,1,2].includes(gajaMode)||![0,1].includes(kemaMode))return null;
 const s=v.map(r34Sign),a=r34Sign(asc),house=i=>r38Mod12(s[i]-a)+1,L=h=>R38_LORD[(a+h-1)%12],same=(i,j)=>s[i]===s[j],look=(i,j)=>i!==j&&r35GrahaDrishti(i,s[i]).includes(s[j]),rel=(i,j)=>i!==j&&(same(i,j)||look(i,j)&&look(j,i)||R38_LORD[s[i]]===j&&R38_LORD[s[j]]===i);
 const aspect=(i,j)=>same(i,j)?'Aynı burç':look(i,j)&&look(j,i)?'Karşılıklı Graha Drishti':'Karşılıklı yönetim';
 const natural=r38Natural(v,mercury),comb=R38_IDS.map(i=>r38Combust(v,spd,i)),dignity=R38_IDS.map(i=>{const ix=R35_AV_IDS.indexOf(i),own=R38_LORD[s[i]]===i,ex=s[i]===R38_EX[i],fall=s[i]===(R38_EX[i]+6)%12;
  return {own,ex,fall,enemy:!own&&!ex&&R36_NAT[ix][R35_AV_IDS.indexOf(R38_LORD[s[i]])]===-1};});
 const rows=[];
 const add=(id,name,family,status,ids,why,source)=>rows.push({id,name,family,status,ids:[...new Set(ids)],why,source});
 const cfg=(ok)=>ok?'Oluşum':'Yok';
 const impair=i=>[comb[i]?.combust===true?'Yanık':comb[i]?.combust===null?'Yanıklık belirsiz':null,dignity[i].fall?'Düşüş':dignity[i].enemy?'Doğal düşman burcu':null].filter(Boolean);
 const afflicted=(i)=>R38_IDS.filter(j=>j!==i&&same(i,j)&&natural[j]===-1);
 const effect=(ids)=>ids.flatMap(i=>[...impair(i),...(afflicted(i).length?['Malefik eşliği']:[])].map(x=>labels.name(i)+': '+x));
 const flank=(center,d)=>R38_IDS.filter(i=>i>1&&r38Mod12(s[i]-s[center])===d);
 // BPHS lunar and solar side combinations; each family mutually exclusive as named here.
 for(const [center,group,labels] of [[1,'Ay',['Sunapha','Anapha','Durudhara']],[0,'Güneş',['Vesi','Vosi','Ubhayachari']]]){
  const left=flank(center,1),right=flank(center,11),cases=[[left.length>0&&!right.length,left,'2. burç tek taraf'],[right.length>0&&!left.length,right,'12. burç tek taraf'],[!!left.length&&!!right.length,[...left,...right],'2. ve 12. burç birlikte']];
  cases.forEach(([ok,ids,rule],n)=>add(labels[n],labels[n],group,cfg(ok),ids,[rule],'BPHS Ay/Güneş yogaları · Rao §11.2–3'));
 }
 const adjacent=[...flank(1,1),...flank(1,11)],join=flank(1,0),ascAngles=R38_IDS.filter(i=>i!==1&&r38Kendra(s[i],a)),moonAngles=R38_IDS.filter(i=>i>1&&r38Kendra(s[i],s[1]));
 const extraKema=kemaMode===1&&(moonAngles.length||r38Kendra(s[1],a));
 const cancel=[...(join.length?['Ay ile klasik gezegen']:[]),...(ascAngles.length?['Lagna açılarında Ay dışında gezegen']:[]),...(kemaMode===1&&moonAngles.length?['Ay açısında klasik gezegen']:[]),...(kemaMode===1&&r38Kendra(s[1],a)?['Ay Lagna açısında']:[])];
 add('Kemadruma','Kemadruma','Ay',adjacent.length?'Yok':cancel.length||extraKema?'İptal':'Oluşum',[...adjacent,...join,...ascAngles,...(kemaMode?moonAngles:[])],adjacent.length?['Ay komşu burcunda gezegen']:cancel.length?cancel:['Ay çevresi ve seçili açı iptal koşulları boş'],kemaMode?'Rao + Phaladeepika 6.5 yorum ek koşulları':'Rao §11.3.4');
 const budha=same(0,2),bw=impair(2);add('BudhaAditya','Budha Aditya','Güneş',!budha?'Yok':comb[2].combust===null?'Belirsiz':bw.length?'Zayıflatıcı var':'Oluşum',[0,2],['Güneş ve Merkür aynı burç',...(budha?bw:[])],'Rao §11.2.4');
 add('ChandraMangala','Chandra Mangala','Ay',cfg(same(1,4)),[1,4],['Ay ve Mars aynı burç'],'Rao §11.3.5');
 add('GuruMangala','Guru Mangala','Diğer',cfg(same(4,5)||r38Mod12(s[4]-s[5])===6),[4,5],['Mars ve Jüpiter aynı veya karşı burç'],'Rao §11.6');
 const angleMoon=r38Kendra(s[5],s[1]),angleAsc=r38Kendra(s[5],a),angle=angleMoon||(gajaMode===1&&angleAsc);
 const supporters=R38_IDS.filter(i=>i!==5&&(same(i,5)||look(i,5))&&natural[i]===1),unknown=R38_IDS.filter(i=>i!==5&&(same(i,5)||look(i,5))&&natural[i]===null),jBad=impair(5);
 let gStatus=!angle?'Yok':comb[5].combust===true||dignity[5].fall||dignity[5].enemy?'İptal':!supporters.length?unknown.length?'Belirsiz':'Yok':comb[5].combust===null?'Belirsiz':'Oluşum';
 if(gajaMode===2){
  const w=effect([1,5]);gStatus=!angleMoon?'Yok':w.length?'Zayıflatıcı var':'Oluşum';
  add('GajaKesari','Gaja Kesari','Diğer',gStatus,[1,5],['Ay ve Jüpiter karşılıklı kendra; Raman geometrik tanımı',...(angleMoon?w:[])],'Raman · 300 Combinations #1, s.13–16');
 }else add('GajaKesari','Gaja Kesari','Diğer',gStatus,[5,...supporters,...unknown],[(angleMoon?'Ay açısı var':'Ay açısı yok')+', '+(angleAsc?'Lagna açısı var':'Lagna açısı yok'),supporters.length?'Olumlu destek: '+supporters.map(labels.name).join(', '):unknown.length?'Destek doğası belirsiz':'Olumlu destek yok',...jBad],gajaMode?'BPHS 36.3–4 (Santhanam)':'Rao §11.6');
 for(const [i,n] of [[4,'Ruchaka'],[2,'Bhadra'],[5,'Hamsa'],[3,'Malavya'],[6,'Sasa']]){
  const ok=r38Kendra(s[i],a)&&(dignity[i].own||dignity[i].ex),warn=effect([i]);
  // Text distinguishes geometric formation from magnitude; not blanket cancellation.
  add(n,n,'Mahapurusha',!ok?'Yok':comb[i].combust===null?'Belirsiz':warn.length?'Zayıflatıcı var':'Oluşum',[i],['Ev '+house(i)+' · '+labels.signs[s[i]],...(ok?warn:[])],'Phaladeepika 6.1; Rao §11.4');
 }
 // Cross-lord associations: de-duplicate by physical planet pair; list all house-pair reasons.
 const pairRows=(g,h)=>{const out=new Map();for(const x of g)for(const y of h){const i=L(x),j=L(y);if(i===j||!rel(i,j))continue;
  const k=[i,j].sort((a,b)=>a-b).join('-'),old=out.get(k)??{ids:[i,j],pairs:new Set(),why:aspect(i,j)};old.pairs.add([x,y].sort((a,b)=>a-b).join('–'));out.set(k,old);}return [...out.values()];};
 const raj=pairRows([1,4,7,10],[1,5,9]);
 for(const x of raj){const hs=[...x.pairs];add('Raja:'+x.ids.slice().sort().join('-'),hs.includes('9–10')?'Raja · Dharma-Karmadhipati':'Raja','Yönetici','Aday',x.ids,[x.why,hs.join(', ')+' ev yöneticileri',...effect(x.ids)],'Rao §11.7.1–2');}
 if(!raj.length)add('Raja','Raja','Yönetici','Yok',[],['Ayrı kendra/trikona yöneticilerinde ilişki yok'],'Rao §11.7.1');
 // Single-lord kendra/trikona identity is displayed separately, not a fabricated pair.
 for(const i of R38_IDS){const k=[4,7,10].filter(h=>L(h)===i),tr=[5,9].filter(h=>L(h)===i);if(k.length&&tr.length)add('Yogakaraka:'+i,'Yogakaraka','Yönetici','Aday',[i],[k.join('/')+' kendra ve '+tr.join('/')+' trikona aynı yönetici',...effect([i])],'Rao §13.2');}
 // Legacy broad Dhana candidate remains labelled, not presented as full canonical Dhana.
 const dhan=pairRows([2,11],[5,9]);
 for(const x of dhan)add('Dhana:'+x.ids.slice().sort().join('-'),'Dhana · yönetici ilişkisi','Yönetici','Aday',x.ids,[x.why,[...x.pairs].join(', ')+' ev yöneticileri','Genel ilişki; özel Dhana hükmü değil',...effect(x.ids)],'Rao §11.9 genel ilke / ANP aday');
 if(!dhan.length)add('Dhana','Dhana · yönetici ilişkisi','Yönetici','Yok',[],['İlgili farklı yöneticiler arasında ilişki yok'],'Rao §11.9 genel ilke / ANP aday');
 const ex2=[1,2,3,5].filter(i=>house(i)===2&&dignity[i].ex);add('DhanaEx2','Dhana · 2. ev yücelim','Yönetici',cfg(ex2.length>0),ex2,['Ay, Merkür, Venüs veya Jüpiter 2. evde yücelim'],'Rao §11.9; BPHS 39.18');
 for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)if(R38_LORD[s[i]]===j&&R38_LORD[s[j]]===i){const x=house(i),y=house(j),type=[6,8,12].some(h=>h===x||h===y)?'Dainya':[x,y].includes(3)?'Khala':'Maha';
  add('Parivartana:'+i+'-'+j,'Parivartana · '+type,'Yönetici','Oluşum',[i,j],[x+' ↔ '+y+'. ev; gerçek karşılıklı yer değişimi'],'Phaladeepika 6.32');}
 for(const [h,n] of [[6,'Harsha'],[8,'Sarala'],[12,'Vimala']])add(n,n,'Yönetici',cfg(house(L(h))===h),[L(h)],[h+'. ev yöneticisi kendi evinde (dar profil)'],'Rao §11.6');
 // Phaladeepika 7.26–30: distinct conditions, NOT replacement of debilitation dignity.
 for(const i of R38_IDS.filter(i=>dignity[i].fall)){const d=R38_LORD[s[i]],e=R38_LORD[R38_EX[i]],u=R38_EX.indexOf(s[i]),k=j=>r38Kendra(s[j],a)||r38Kendra(s[j],s[1]),conditions=[
  [k(d)||u>=0&&k(u),'7.26 · düşüş burcu yöneticisi veya orada yücelen gezegen açısal'],
  [r38Kendra(s[d],s[e]),'7.27 · düşüş ve yücelim yöneticileri karşılıklı kendra'],
  [look(d,i),'7.28 · düşüş burcu yöneticisinin tam Graha Drishti bakışı'],
  [k(d)||k(e),'7.29 · düşüş/yücelim burcu yöneticisi açısal'],
  [k(i),'7.30 · düşüşteki gezegen açısal']];
  const hit=conditions.filter(x=>x[0]).map(x=>x[1]);
  add('Neecha:'+i,'Neecha Bhanga','İptal',hit.length?'Oluşum':'Yok',[i,d,e,...(u>=0?[u]:[])],hit.length?hit:['Beş seçili koşul sağlanmadı'],'Phaladeepika 7.26–30');}
 return {rows,natural,comb,dignity,signs:s,asc:a};
}


function localEclipses(sw2, from, to, engine, lon, lat) {
  const out = [];
  for (const lunar of [false, true]) {
    let cursor = from;
    for (let i2 = 0; i2 < 32 && cursor < to; i2++) {
      const data2 = readLocalEclipse(sw2,cursor,engine,lon,lat,lunar);
      const times = lunar ? data2.data : data2.eclipseContactTimes, attr = lunar ? data2.Array : data2.eclipseAttributes;
      const j = times[0];
      if (!Number.isFinite(j) || j <= cursor) throw Error("Yerel tutulma zamanı alınamadı.");
      if (j >= to) break;
      out.push({ j, lunar, first: lunar ? times[6] || times[8] : times[1] || times[5], last: lunar ? times[7] || times[9] : times[4] || times[6], mag: lunar && attr[0] <= 0 ? attr[1] : attr[0], pen: lunar && attr[0] <= 0, alt: attr[6] });
      cursor = j + 5;
    }
  }
  return out.sort((a2, b) => a2.j - b.j);
}
function dailyEphemerisRows(start,count,ids,read){
  return Array.from({length:count},(_,k)=>({j:start+k,points:ids.map(i=>{const [x,v]=read(start+k,i);return {i,x,v};})}));
}

// R28: explicit source policies; calculations are independent of screen rendering.
// Julian dates are civil UTC instants as in the host; boundaries are half-open.
const TL_FIRDAR_YEAR=365.2422;
const TL_FIRDAR_ORDER=Object.freeze([0,3,2,1,6,5,4]);
const TL_FIRDAR_LENGTH=Object.freeze({0:10,1:9,2:13,3:8,4:7,5:12,6:11,10:3,11:2});
const TL_ZR_YEARS=Object.freeze([15,8,20,25,19,20,8,15,12,27,30,12]);
const TL_ZR_UNIT=Object.freeze([1728,144,12,1]); // 5-hour ticks, L1 through L4
const TL_ZR_CYCLE=211*1728;
function tlSign(x){return Number.isFinite(x)&&x>=0&&x<360?Math.floor(x/30):null;}
function tlMod(x,n=12){return ((x%n)+n)%n;}
function tlDateParts(date){
  const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(date??"");
  if(!m)return null;
  const d=+m[1],mo=+m[2],y=+m[3],ms=Date.UTC(y,mo-1,d);
  const z=new Date(ms);
  return y>=1801&&y<=2398&&z.getUTCFullYear()===y&&z.getUTCMonth()===mo-1&&z.getUTCDate()===d?{d,mo,y,ms}:null;
}
function tlAnniversary(J,birthDate,age){
  const b=tlDateParts(birthDate);
  if(!b||!Number.isFinite(J)||!Number.isInteger(age)||age<0||age>700)return null;
  // Preserve birth offset and time of day: UTC difference is an integer number of days.
  // The historical app convention for Feb 29 in non-leap years (March 1) is retained.
  return J+(Date.UTC(b.y+age,b.mo-1,b.d)-b.ms)/864e5;
}
function tlProfections(J,T,birthDate,asc){
  const origin=tlSign(asc);
  if(origin===null||![J,T].every(Number.isFinite)||T<J||T-J>700*366||!tlDateParts(birthDate))return null;
  let age=Math.max(0,Math.floor((T-J)/365.2425));
  while(age>0&&T<tlAnniversary(J,birthDate,age))age--;
  while(age<699&&T>=tlAnniversary(J,birthDate,age+1))age++;
  const start=tlAnniversary(J,birthDate,age),end=tlAnniversary(J,birthDate,age+1);
  if(!(start<=T&&T<end))return null;
  const i=tlMod(origin+age);
  // Explicit contemporary equal-twelfth convention, not a lunar calendar or solar ingress.
  const months=Array.from({length:12},(_,n)=>({
    num:n+1,i:tlMod(i+n),house:tlMod(age+n)+1,
    start:start+(end-start)*n/12,end:n===11?end:start+(end-start)*(n+1)/12
  }));
  return {age,i,house:tlMod(age)+1,start,end,months,active:months.findIndex(v=>v.start<=T&&T<v.end)};
}
function tlProfectedSign(longitude,age){
  const k=tlSign(longitude);
  return k===null||!Number.isInteger(age)||age<0?null:tlMod(k+age);
}
function tlFirdaria(J,T,sect,nodeOrder=0){
  if(![J,T].every(Number.isFinite)||T<J||T-J>700*366||![0,1].includes(sect)||![0,1].includes(nodeOrder))return null;
  const startAt=age=>J+age*TL_FIRDAR_YEAR;
  let cycle=Math.max(0,Math.floor((T-J)/(75*TL_FIRDAR_YEAR)));
  while(cycle>0&&T<startAt(cycle*75))cycle--;
  while(T>=startAt((cycle+1)*75))cycle++;
  const order=sect===1?[0,3,2,1,6,5,4,10,11]:nodeOrder===1?[1,6,5,4,10,11,0,3,2]:[1,6,5,4,0,3,2,10,11];
  let a=cycle*75;
  const rows=order.map(i=>{
    const age=a,len=TL_FIRDAR_LENGTH[i];a+=len;
    const start=startAt(age),end=startAt(a);
    const parts=i<7?Array.from({length:7},(_,q)=>({
      i:TL_FIRDAR_ORDER[(TL_FIRDAR_ORDER.indexOf(i)+q)%7],
      start:startAt(age+len*q/7),end:q===6?end:startAt(age+len*(q+1)/7)
    })):[];
    return {i,age,endAge:a,start,end,parts};
  });
  const active=rows.findIndex(v=>v.start<=T&&T<v.end);
  if(active<0)return null;
  const selected=rows[active],sub=selected.parts.findIndex(v=>v.start<=T&&T<v.end);
  return {cycle,rows,active,sub};
}
function tlZRRoot(lots,kind=0){
  if(!Array.isArray(lots)||![0,1,2].includes(kind))return null;
  const raw=tlSign(lots[kind]),fortune=tlSign(lots[0]);
  if(raw===null||fortune===null)return null;
  // Valens IV.4: only Daimon is moved when both lots occupy the same sign.
  const shifted=kind===1&&raw===fortune;
  return {kind,raw,fortune,shifted,i:shifted?tlMod(raw+1):raw};
}
function tlZRTick(J,tick){return J+tick*5/24;}
function tlZRPeriods(J,sign,startTick,endTick,level){
  if(!Number.isFinite(J)||!Number.isInteger(sign)||sign<0||sign>11||![1,2,3,4].includes(level)||
     !Number.isSafeInteger(startTick)||!Number.isSafeInteger(endTick)||startTick<0||endTick<=startTick)return null;
  const unit=TL_ZR_UNIT[level-1],out=[];
  // Maximum parent length is 30 x preceding unit; never truncate silently.
  if(endTick-startTick>(level===1?TL_ZR_CYCLE:30*unit*12))return null;
  let t=startTick;
  for(let n=0;t<endTick&&n<100;n++){
    const i=tlMod(sign+n+(n>=12&&level>1?6:0));
    const natural=t+TL_ZR_YEARS[i]*unit,stop=Math.min(natural,endTick);
    out.push({i,startTick:t,endTick:stop,start:tlZRTick(J,t),end:tlZRTick(J,stop),bond:n===12&&level>1,opposite:n===6,cut:stop<natural});
    t=stop;
  }
  return t===endTick?out:null;
}
function tlZRLevels(J,T,root,picks=[]){
  if(![J,T].every(Number.isFinite)||T<J||T-J>700*366||!root||!Number.isInteger(root.i)||root.i<0||root.i>11)return null;
  let cycle=Math.max(0,Math.floor((T-J)/(211*360)));
  while(cycle>0&&T<tlZRTick(J,cycle*TL_ZR_CYCLE))cycle--;
  while(T>=tlZRTick(J,(cycle+1)*TL_ZR_CYCLE))cycle++;
  let start=cycle*TL_ZR_CYCLE,end=start+TL_ZR_CYCLE,i=root.i;
  const levels=[];
  for(let level=1;level<=4;level++){
    const rows=tlZRPeriods(J,i,start,end,level);
    if(!rows?.length)return null;
    const active=rows.findIndex(v=>v.start<=T&&T<v.end),p=picks[level-1];
    const chosen=Number.isInteger(p)&&p>0&&p<=rows.length?p-1:Math.max(active,0);
    levels.push({rows,active,chosen});
    const row=rows[chosen];start=row.startTick;end=row.endTick;i=row.i;
  }
  return {cycle,levels};
}
function tlFortuneHouse(i,fortune){
  if(![i,fortune].every(x=>Number.isInteger(x)&&x>=0&&x<12))return null;
  return tlMod(i-fortune)+1;
}


// R33 geocentric apparent equatorial coordinates of date. East longitude
// and north latitude positive; GAST in degrees, H positive toward west.
const R33_D=Math.PI/180,R33_R=6371.0088;
const r33Norm=x=>{const r=x%360;return r<0?(r+360)%360:r===0?0:r;},r33Signed=x=>{const r=x%360;return r>=180?r-360:r< -180?r+360:r===0?0:r;};
const r33Sin=x=>Math.sin(x*R33_D),r33Cos=x=>Math.cos(x*R33_D);
const r33Clamp=x=>Math.max(-1,Math.min(1,x));
function r33ValidEq(q){return Array.isArray(q)&&q.length>=2&&q.slice(0,2).every(Number.isFinite)&&q[0]>=0&&q[0]<360&&Math.abs(q[1])<90;}

function r33Horizontal(eq,gst,lat,lon){
 if(!r33ValidEq(eq)||!Number.isFinite(gst)||!r33Location(lat,lon))return null;
 const H=r33Signed(gst+lon-eq[0]),d=eq[1],east=-r33Cos(d)*r33Sin(H),north=r33Sin(d)*r33Cos(lat)-r33Cos(d)*r33Cos(H)*r33Sin(lat),up=r33Sin(d)*r33Sin(lat)+r33Cos(d)*r33Cos(H)*r33Cos(lat);
 const alt=Math.asin(r33Clamp(up))/R33_D,az=Math.hypot(east,north)>1e-12?r33Norm(Math.atan2(east,north)/R33_D):null;
 return {H,alt,az};
}
function r33HorizonThreshold(eq,visible){
 if(!visible)return 0;
 if(!Number.isFinite(eq[2])||eq[2]<=6378.137/149597870.7)return null;
 // Topocentric altitude h=-0.56° for the apparent disk center at sea level,
 // spherical observer radius/planet distance q. Solve exact vector geometry.
 const q=6378.137/149597870.7/eq[2],h=-0.56*R33_D,c=Math.cos(h);
 return q*c*c+Math.sin(h)*Math.sqrt(1-q*q*c*c);
}
function r33HourAngle(eq,lat,visible=false){
 if(!r33ValidEq(eq)||!r33Location(lat,0))return null;
 const threshold=r33HorizonThreshold(eq,visible);if(threshold===null)return null;
 const x=(threshold-r33Sin(lat)*r33Sin(eq[1]))/(r33Cos(lat)*r33Cos(eq[1]));
 // Tangency gives no two distinct rising/setting crossings.
 return Math.abs(x)<1-1e-12?Math.acos(x)/R33_D:null;
}
function r33Lines(eq,gst,lat,visible=false){
 if(!r33ValidEq(eq)||!Number.isFinite(gst)||!r33Location(lat,0))return null;
 const mc=r33Signed(eq[0]-gst),H=r33HourAngle(eq,lat,visible);
 return {MC:mc,IC:r33Signed(mc+180),ASC:H===null?null:r33Signed(mc-H),DSC:H===null?null:r33Signed(mc+H)};
}
function r33Parans(a,b,gst){
 if(!r33ValidEq(a)||!r33ValidEq(b)||!Number.isFinite(gst))return [];
 const plane=(q,mer)=>mer?[-r33Sin(q[0]),r33Cos(q[0]),0]:[r33Cos(q[1])*r33Cos(q[0]),r33Cos(q[1])*r33Sin(q[0]),r33Sin(q[1])];
 const pts=[];
 for(const [m,n] of [[false,false],[true,false],[false,true]]){
  const [x,y,z]=plane(a,m),[u,v,w]=plane(b,n),X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,norm=Math.hypot(X,Y,Z);
  // Parallel/identical normals: no discrete intersection. Pole longitude undefined.
  if(norm<1e-11||Math.hypot(X,Y)/norm<1e-10)continue;
  for(const sign of [-1,1]){
   const lst=r33Norm(Math.atan2(sign*Y,sign*X)/R33_D),lat=Math.atan2(sign*Z,Math.hypot(X,Y))/R33_D,lon=r33Signed(lst-gst);
   const axis=(q,mer)=>{
    const h=r33Horizontal(q,gst,lat,lon);if(!h)return null;
    if(mer)return Math.abs(r33Sin(h.H))<1e-8?(r33Cos(h.H)>0?1:3):null;
    // A tangent horizon crossing has no unique ASC/DSC sense.
    return Math.abs(h.alt)<1e-6&&Math.abs(r33Sin(h.H))>1e-9&&r33HourAngle(q,lat)!==null?(r33Sin(h.H)<0?0:2):null;
   };
   const k=axis(a,m),j=axis(b,n);if(k!==null&&j!==null)pts.push({a:k,b:j,latitude:lat,longitude:lon});
  }
 }
 return pts;
}
function r33Distance(lat1,lon1,lat2,lon2){
 if(!r33Location(lat1,lon1)||!r33Location(lat2,lon2))return null;
 const z=r33Sin((lat2-lat1)/2)**2+r33Cos(lat1)*r33Cos(lat2)*r33Sin(r33Signed(lon2-lon1)/2)**2;
 return 2*R33_R*Math.asin(Math.sqrt(Math.max(0,Math.min(1,z))));
}
function r33Separation(a,b){
 if(!r33ValidEq(a)||!r33ValidEq(b))return null;
 const v=q=>[r33Cos(q[1])*r33Cos(q[0]),r33Cos(q[1])*r33Sin(q[0]),r33Sin(q[1])];
 const [x,y,z]=v(a),[u,w,t]=v(b);
 return Math.atan2(Math.hypot(y*t-z*w,z*u-x*t,x*w-y*u),x*u+y*w+z*t)/R33_D;
}
function r33Destination(lat,lon,az,arc){
 if(!r33Location(lat,lon)||!Number.isFinite(az)||!Number.isFinite(arc))return null;
 const p=Math.asin(r33Clamp(r33Sin(lat)*r33Cos(arc)+r33Cos(lat)*r33Sin(arc)*r33Cos(az)))/R33_D;
 if(Math.abs(p)>=90-1e-9)return null;
 const x=r33Signed(lon+Math.atan2(r33Sin(az)*r33Sin(arc)*r33Cos(lat),r33Cos(arc)-r33Sin(lat)*r33Sin(p))/R33_D);
 return [x,p];
}

function astroMapData({eq,gst,lat,lon,visible=false}){
 const loc=r33Horizontal(eq,gst,lat,lon),here=r33Lines(eq,gst,lat,visible);if(!loc||!here)return null;
 const rows=[["MC",here.MC],["IC",here.IC],["ASC",here.ASC],["DSC",here.DSC]];
 const samples=Array.from({length:359},(_,i)=>-89.5+i*.5),paths=[[[here.MC,-89.999],[here.MC,89.999]],[[here.IC,-89.999],[here.IC,89.999]],...["ASC","DSC"].map(k=>samples.map(y=>{const x=r33Lines(eq,gst,y,visible)?.[k];return x==null?null:[x,y];})),...[0,180].map(back=>Number.isFinite(loc.az)?Array.from({length:361},(_,k)=>r33Destination(lat,lon,loc.az+back,k/2)):[])];return {loc,here,rows,paths};
}

var royal = ["Fomalhaut", "Regulus", "Aldebaran", "Antares"];
var behen = "Algol|Alcyone|Aldebaran|Capella|Sirius|Procyon|Regulus|Alkaid|Algorab|Spica|Arcturus|Alphecca|Antares|Vega|Deneb Algedi".split(
  "|"
);
function starCatalogNames(stars_default){return [
  ...new Set(
    stars_default.split("\n").filter((x) => /^[A-Za-z][^,]*,/.test(x)).map((x) => x.split(",")[0].trim())
  )
].sort();}

var themes2 = "Yoğunluk ve özdenetim|Duyarlılık ve kolektif hafıza|Dürüstlük ve kararlılık|Merak ve öğrenme|Görünürlük ve bağlılık|Hızlı fırsatlar|Liderlik ve ölçülülük|Sorumluluk ve kapanış|Strateji ve dikkat|Yetenek ve üretkenlik|Bağımsız bir yol|Yaratıcılık ve itibar|Cesaret ve dönüşüm|Sanat ve ifade|Sınırlar ve adalet".split(
  "|"
);

function starStudyList(id,starNames,search='',extraIndex=0){
 const extra=starNames.filter(n=>!behen.includes(n)),q=search.toLowerCase();
 const list=id===1?royal.slice():id===2?[...behen,...(extraIndex&&extra[extraIndex-1]?[extra[extraIndex-1]]:[])]:starNames.filter(n=>n.toLowerCase().includes(q)).slice(0,20);
 return {extra,list};
}
function starStudyData({id,starNames,search='',extraIndex=0,now,J,blocked,method,positions,ten,orb,readStar,readPlanet,home}){
 const {extra,list}=starStudyList(id,starNames,search,extraIndex);
 const vals=list.map(name=>{const zodiac=readStar(name,now,false),physical=readStar(name,now,true);return zodiac&&physical?{zodiac,physical}:null;});
 const planets=method&&!blocked?ten.map(i=>{try{return readPlanet(J,i);}catch{return null;}}):[];
 const rows=list.map((name,k)=>{const v=vals[k];const dists=ten.map(i=>({i,d:!v||blocked?null:method?r33Separation(v.physical.eq,planets[i]):Number.isFinite(positions[i])?Math.abs(r33Signed(v.zodiac.longitude-positions[i])):null})).filter(z=>Number.isFinite(z.d)).sort((a,b)=>a.d-b.d);return {name,v,dists,best:dists[0],contacts:dists.filter(z=>z.d<=orb),house:v&&!blocked?home(v.zodiac.longitude,positions):null,theme:themes2[behen.indexOf(name)]||(name==='Fomalhaut'?'İdealler ve yaratıcılık':'—')};});
 return {extra,list,vals,rows,missing:vals.filter(x=>!x).length};
}

// R74: storage is injected; existing keys and JSON formats are preserved.
function createSettingsStore(storage) {
  return Object.freeze({
    read(key, fallback = null) { return JSON.parse(storage.getItem(key) || JSON.stringify(fallback)); },
    write(key, value) { storage.setItem(key, JSON.stringify(value)); },
    readRaw(key) { return storage.getItem(key); },
    writeRaw(key, value) { storage.setItem(key, value); }
  });
}
const calculationSettings = Object.freeze({
  engines: Object.freeze(["Swiss Eph.", "Moshier"]),
  houses: Object.freeze(["Placidus", "Koch", "Eşit", "Tam burç", "Regiomontanus", "Campanus"]),
  zodiacs: Object.freeze(["Tropikal", "Lahiri", "Fagan-Bradley", "Raman", "Krishnamurti"]),
  nodes: Object.freeze(["Gerçek", "Ortalama"])
});
function calculationSettingsValid(value) {
  return !!value && calculationSettings.engines.includes(value.engine) && calculationSettings.houses.includes(value.h) && calculationSettings.zodiacs.includes(value.z) && calculationSettings.nodes.includes(value.node);
}

// spk.js
function readKernel(data2) {
  const view = new DataView(data2), text = (i2, n2) => new TextDecoder().decode(new Uint8Array(data2, i2, n2)).trim();
  if (text(0, 8) !== "DAF/SPK" || text(88, 8) !== "LTL-IEEE")
    throw Error("Küçük uçlu DAF/SPK dosyası bekleniyor.");
  const int = (i2) => view.getInt32(i2, true), real = (i2) => view.getFloat64(i2, true), val = (w) => real((w - 1) * 8);
  if (int(8) !== 2 || int(12) !== 6) throw Error("SPK özet yapısı uyumsuz.");
  let record = int(76), seen = /* @__PURE__ */ new Set(), segments = [];
  while (record) {
    if (!Number.isInteger(record) || record < 1 || seen.has(record))
      throw Error("Bozuk özet zinciri");
    seen.add(record);
    let base = (record - 1) * 1024, n2 = real(base + 16);
    if (!Number.isInteger(n2) || n2 < 0 || n2 > 25)
      throw Error("Özet boyutu hatalı");
    for (let i2 = 0; i2 < n2; i2++) {
      let b = base + 24 + 40 * i2, [id, center, frame, type, first, last] = Array.from(
        { length: 6 },
        (_2, j) => int(b + 16 + 4 * j)
      );
      if (type !== 2 || frame !== 1) continue;
      let count = val(last), length = val(last - 1), dt = val(last - 2), epoch = val(last - 3), terms = (length - 2) / 3;
      if (!Number.isInteger(count) || count < 1 || !Number.isInteger(terms) || terms < 1 || terms > 128 || !(dt > 0) || first < 1 || last - first + 1 !== count * length + 4)
        throw Error("Geçersiz Chebyshev kaydı");
      segments.push({
        id,
        center,
        first,
        last,
        epoch,
        count,
        length,
        dt,
        terms,
        from: real(b),
        to: real(b + 8)
      });
    }
    record = real(base);
  }
  if (!segments.some((s2) => s2.id === 399))
    throw Error("Dünya merkezi verisi eksik");
  function coord(id, t2, depth = 0) {
    if (!id) return [0, 0, 0];
    const s2 = segments.findLast((v) => v.id === id && t2 >= v.from && t2 <= v.to);
    if (!s2 || depth > 6) throw Error("Kapsam dışı veya eksik SPK hedefi " + id);
    const offset = Math.min(s2.count - 1, Math.floor((t2 - s2.epoch) / s2.dt)), start = s2.first + offset * s2.length, x = (t2 - val(start)) / val(start + 1);
    if (offset < 0 || !(Math.abs(x) <= 1.0000001))
      throw Error("Zaman kapsam dışında");
    return coord(s2.center, t2, depth + 1).map((center, k) => {
      let a2 = 0, b = 0, base = start + 2 + k * s2.terms;
      for (let i2 = s2.terms - 1; i2 > 0; i2--) {
        let next = 2 * x * a2 - b + val(base + i2);
        b = a2;
        a2 = next;
      }
      return center + x * a2 - b + val(base);
    });
  }
  return { segments, coord };
}
function compareKernel(sw2, kernel2, jd2) {
  const tt = sw2.timeScales ? sw2.timeScales(jd2).tt : jd2 + sw2.swe_deltat(jd2), g = (357.53 + 0.9856003 * (tt - 2451545)) * Math.PI / 180;
  const t2 = (tt - 2451545) * 86400 + 1657e-6 * Math.sin(g) + 22e-6 * Math.sin(2 * g), earth = kernel2.coord(399, t2);
  const eps = 84381.448 * Math.PI / 648e3, lon = ([x, y, z]) => (Math.atan2(y * Math.cos(eps) + z * Math.sin(eps), x) * 180 / Math.PI + 360) % 360;
  return [10, 301, 199, 299, 4, 5, 6, 7, 8, 9].map((id, i2) => {
    try {
      let vector = kernel2.coord(id, t2).map((v, k) => v - earth[k]), a2 = lon(vector);
      let swiss = sw2.swe_calc(
        tt,
        i2,
        2 + 16 + 32 + 64 + 512 + 1024 + 2048 + 4096 + 131072
      );
      if (!(swiss[6] & 2)) throw Error("Swiss verisi eksik");
      let b = lon(swiss), delta = ((a2 - b + 540) % 360 - 180) * 3600;
      if (!Number.isFinite(delta)) throw Error("Geçersiz vektör");
      return { id, a: a2, b, delta };
    } catch (e3) {
      return { id, error: e3.message };
    }
  });
}


function personSearchKey(value){return String(value??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim();}
function personSearchMatch(value,query){const key=personSearchKey(value);return personSearchKey(query).split(/\s+/).every(word=>key.includes(word));}
// Archive scan: each record supplies its own calculation settings.
function scanArchive(cases, cfg, {calculate, julianDay, sign, home}) {
 const matches=[];
 for (const [index,c] of cases.entries()) {
  if (!c.name.toLocaleLowerCase("tr").includes((cfg.findName || "").toLocaleLowerCase("tr"))) continue;
  const q=c.p;
  const v=calculate(julianDay(q.date,q.time,q.zone),q).map(x=>x?.[0]);
  const x=v[cfg.findPlanet||0], house=home(x,v);
  if (cfg.findSign && (x==null || sign(x)!==cfg.findSign-1) || cfg.findHouse && house!==cfg.findHouse) continue;
  matches.push({index,name:c.name,date:q.date,time:q.time,place:q.place,longitude:x,house});
 }
 return matches;
}


function catalogAspectRows(x,natal,orb){
  const rows=[];
  if(!uValid(x))return rows;
  for(let target=0;target<11;target++){
    if(!uValid(natal[target]))continue;
    const separation=Math.abs(diff(x,natal[target]));
    const angle=[0,60,90,120,180].find(a=>Math.abs(separation-a)<=orb);
    if(angle!==undefined)rows.push({target,angle,difference:separation-angle});
  }
  return rows;
}

function minorCatalogStudy(input,service){
  const {J,T,engine,selected,minorIds=[],orb,stations=false}=input;
  const natal=chartDisplayTimeFilter(service.chart(J,engine,input),input.birthTimeStatus).map(p=>p?.[0]??null);
  function calculate(point,minor){
    const warnings=[];
    const rows=selected.map(index=>{
      const read=t=>index<6?point(t,index+11):minor(t,minorIds[index-6]);
      function position(t){
        const p=read(t);
        if(!p)return null;
        return {longitude:p[0],speed:p[1],house:houseIndex(p[0],natal),aspects:catalogAspectRows(p[0],natal,orb)};
      }
      const birth=position(J),transit=position(T);
      if(!birth||!transit)warnings.push({code:'POINT_UNAVAILABLE',index,birth:!birth,transit:!transit});
      const events=[];
      let incomplete=false;
      if(stations){
        const scan=motionStations(t=>read(t)?.[1],T,T+30);
        incomplete=scan.missing;
        for(const hit of scan.events){
          const p=read(hit.t);
          if(!p){incomplete=true;continue;}
          events.push({t:hit.t,retro:hit.retro,longitude:p[0]});
        }
        if(incomplete)warnings.push({code:'STATION_MISSING',index});
      }
      return {index,asteroidId:index<6?null:minorIds[index-6],birth,transit,events,incomplete};
    });
    return {data:{rows},warnings};
  }
  return service.withPoints?service.withPoints(J,engine,input,calculate):
    calculate((t,i)=>service.point(t,i,engine,input),(t,i)=>service.minor(t,i,input));
}

function primaryDirectionStudy(input,service){
  const {J,engine,lat,lon,node,candidateJ}=input;
  const run=j=>{
    const {siderealHours,eps}=service.directionFrame(j);
    const ramc=r32Norm(siderealHours*15+lon);
    return r32Model(j,(t,i,f)=>engine===1&&i===10&&node==='Gerçek'?null:
      service.directionPoint(t,i,engine,node,f),ramc,eps,lat,input);
  };
  const result=run(J);
  if(candidateJ!==undefined){
    const candidate=run(candidateJ);
    const byId=new Map(candidate.all.map(c=>[c.id,c]));
    result.candidateMissing=candidate.missing;
    result.comparison=result.rows.map(row=>{
      const match=byId.get(row.id);
      const days=match&&Math.abs(match.arc-row.arc)<180?(match.age-row.age)*R32_YEAR:null;
      return {row,match:match??null,days,outside:!!match&&match.age>result.opt.limit};
    });
  }
  return result;
}

function validArchiveCases(records){
  return Array.isArray(records)&&Array.from(records).every(record=>{
    const p=record?.p;
    if(typeof record?.name!=='string'||!p||!calculationSettingsValid(p))return false;
    if(![p.lat,p.lon].every(x=>(typeof x==='number'||typeof x==='string'&&x.trim()!=='')&&Number.isFinite(+x))
       ||Math.abs(+p.lat)>=90||Math.abs(+p.lon)>180)return false;
    try{jd(p.date,p.time,p.zone);return true;}catch{return false;}
  });
}
function archiveStudy(input,service){
  return scanArchive(input.cases,input,{
    julianDay:jd,sign:x=>Math.floor(mod2(x)/30),home:houseIndex,
    calculate:(date,p)=>chartDisplayTimeFilter(service.chart(date,calculationSettings.engines.indexOf(p.engine),p),p.birthTimeStatus)
  }).map(row=>({...row,longitude:row.longitude??null,place:row.place??''}));
}
function kernelStudy({J,tolerance},service){
  const rows=service.kernelRows(J).map(v=>({...v,above:!v.error&&Math.abs(v.delta)>tolerance}));
  return {rows,above:rows.filter(v=>v.above).length,missing:rows.filter(v=>v.error).length};
}

// Bracketed, finite root; never report a fabricated event from missing ephemeris.
function root(fn, l2, h2) {
  if(!Number.isFinite(l2)||!Number.isFinite(h2)||!(l2<h2))throw Error("Geçersiz kök aralığı.");
  const read=x=>{const v=fn(x);if(!Number.isFinite(v))throw Error("Kök taramasında konum veya hız eksik.");return v;};
  let a=read(l2),b=read(h2);
  if(a===0)return l2;if(b===0)return h2;
  if(Math.sign(a)===Math.sign(b))throw Error("Kök aralığında işaret değişimi yok.");
  for(let i=0;i<48&&h2-l2>1e-9;i++){
    const m=l2+(h2-l2)/2;
    if(m===l2||m===h2)break;
    const v=read(m);if(v===0)return m;
    if(Math.sign(v)===Math.sign(a)){l2=m;a=v;}else{h2=m;b=v;}
  }
  const t=Math.abs(a)<=Math.abs(b)?l2:h2;
  if(Math.abs(read(t))>1e-5)throw Error("Kök sürekli değil veya toleransa yakınsamadı.");
  return t;
}
function scan(fn,l2,h2,step=0.25){
  if(![l2,h2,step].every(Number.isFinite)||!(l2<h2)||!(step>0))throw Error("Geçersiz tarama aralığı.");
  const read=x=>{const v=fn(x);if(!Number.isFinite(v))throw Error("Tarama sırasında efemeris verisi eksik.");return v;};
  const out=[];let u=read(l2),flat=false;
  const add=t=>{if(t<h2&&(!out.length||t-out.at(-1)>1e-7))out.push(t);};
  for(let x=l2;x<h2;){
    const y=Math.min(h2,x+step);if(!(y>x))throw Error("Zaman adımı sayısal çözünürlükten küçük.");
    const v=read(y);
    if(u===0&&!flat)add(x);
    if(u!==0&&v!==0&&Math.sign(u)!==Math.sign(v)&&Math.abs(u-v)<180)add(root(read,x,y));
    flat=u===0&&v===0;x=y;u=v;
  }
  return out;
}

function studyDateValid(value){
  if(typeof value!=='string'||!/^\d{2}\.\d{2}\.\d{4}$/.test(value))return false;
  const [day,month,year]=value.split('.').map(Number);
  const d=new Date(Date.UTC(year,month-1,day));
  return d.getUTCFullYear()===year&&d.getUTCMonth()===month-1&&d.getUTCDate()===day;
}

// Each request owns its cache. Duplicate panes share the work, not persistent state.
function chartStudy(id,input,service){
  const {J,T,engine,h,z,node,lat,lon,birthTimeStatus:status}=input;
  const settings={h,z,node,lat,lon},cache=new Map();
  function positions(j){
    if(!cache.has(j)){
      const raw=service.chart(j,engine,settings);
      if(!Array.isArray(raw)||raw.length!==31)throw Error('Geçersiz harita sonucu');
      cache.set(j,raw.map(p=>uValid(p?.[0])?p[0]:null));
    }
    return cache.get(j);
  }
  const natal=chartDisplayTimeFilter(positions(J),status);
  const progress=secondaryProgressDate(J,T);
  function returned(body){
    if(natal[body]==null)throw Error('Natal dönüş konumu eksik');
    const jan=y=>Date.UTC(y,0,1)/86400000+2440587.5;
    const read=(j,i)=>service.point(j,i,engine,settings)?.[0];
    const result=solarLunarReturn(body,T,input.year,input.birthDate,natal,jan,read,scan);
    return {...result,positions:positions(result.j)};
  }
  if(id===21||id===23)return returned(id===21?0:1);
  if(id===24||id===25){
    const plan=progressionDatePlan(id,J,progress,{ageMode:input.age!==undefined,age:String(input.age),minorMonth:input.minorMonth});
    return {...plan,positions:positions(plan.j)};
  }
  if(id===61){
    const j=T+input.frame*[1/1440,1/24,1,7][input.step];
    const year=new Date(Math.round((j-2440587.5)*86400)*1000).getUTCFullYear();
    if(!Number.isFinite(year)||year<1801||year>2398)throw Error('Tarih aralık dışında');
    const moving=positions(j);
    const rows=range(11).map(i=>{
      const x=moving[i],aspects=catalogAspectRows(x,natal,input.orb);
      return {index:i,longitude:x,house:houseIndex(x,natal),aspects};
    });
    return {j,natal,positions:moving,rows};
  }
  const layers=new Map();
  function layer(kind){
    if(layers.has(kind))return layers.get(kind);
    let data;
    switch(kind){
      case 0:data={j:J,positions:natal};break;
      case 1:data={j:T,positions:positions(T)};break;
      case 2:data={j:progress,positions:positions(progress)};break;
      case 3:{
        const arc=solarArcSigned(natal[0],positions(progress)[0]);
        if(!Number.isFinite(arc))throw Error('Güneş yayı hesaplanamadı.');
        data={arc,positions:solarArcShift(natal,arc)};break;
      }
      case 4:
        if(natal[10]===null)throw Error('Drakonik harita için düğüm konumu eksik.');
        data={positions:solarArcShift(natal,-natal[10])};break;
      case 5:case 6:data=returned(kind-5);break;
      default:throw Error('Geçersiz harita türü');
    }
    layers.set(kind,{kind,...data});
    return layers.get(kind);
  }
  const views=(id===37?[0,1,2,3,5,6,4]:input.panes).map(layer);
  const rows=range(31).map(index=>({index,values:views.map(v=>v.positions[index])}));
  return {views,rows};
}

function rectEventAxes(c,axes){return c==='career'?[30]:c==='personal'?[29]:axes;}
function rectMidpoints(values, offset=5){const out=[];for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++){if(!Number.isFinite(values[i])||!Number.isFinite(values[j]))continue;const d=((values[j]-values[i]+540)%360)-180;out.push({v:((values[i]+d/2)%360+360)%360,pair:[i+offset,j+offset]});}return out;}
function rectPictureContact(natal, transit, h, axes, aries=0) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=x=>((x%360)+360)%360;
  const gap=(a,b)=>Math.abs(((a-b+11.25)%22.5+22.5)%22.5-11.25);
  let best={gap:Infinity,m:7,i:0,a:0,ax:null,v:NaN,label:"—"};
  const both=axes.includes(29)&&axes.includes(30);
  const targets=axes.map(ax=>({v:h[ax-29],ax,label:ax===29?"ASC":ax===30?"MC":"Vertex"})).filter(t=>valid(t.v));
  if(both) targets.push(...[[0,"Güneş"],[1,"Ay"],[10,"Kuzey Düğümü"]].map(([i,label])=>({v:natal[i],ax:null,label})).filter(t=>valid(t.v)),...(valid(aries)?[{v:aries,ax:null,label:"Koç noktası"}]:[]));
  const check=(v,t,label)=>{if(!valid(v)||!valid(t.v))return;const g=gap(v,t.v);if(g<best.gap)best={gap:g,m:7,i:0,a:Math.round(Math.abs(((v-t.v+540)%360)-180)/22.5)*22.5,ax:t.ax,v:norm(v),label:label+" ↔ "+t.label};};
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++)for(let k=0;k<10;k++)if(k!==i&&k!==j&&[transit[i],transit[j],transit[k]].every(valid))for(const t of targets)check(norm(transit[i]+transit[j]-transit[k]),t,`T${i}+T${j}−T${k}`);
  // A midpoint-to-midpoint model is independent of a specific horizon/meridian.
  // Only include it in the general ASC+MC model, and never label it an ASC contact.
  if(both){
    const np=rectMidpoints(natal.slice(0,10),0),tp=rectMidpoints(transit.slice(0,10),0);
    for(const a of tp)for(const b of np)check(a.v,{v:b.v,ax:null,label:"N"+b.pair.join("/")},"T"+a.pair.join("/"));
  }
  return best;
}
function rectChanceControl(arr,ev) {
  if(arr.length<2||new Set(ev.map(e=>e.j)).size<3)return null;
  const total=ev.reduce((s,e)=>s+e.w,0), n=arr.length;
  if(!(total>0))return null;
  const ordered=arr.slice().sort((a,b)=>a.n-b.n), index=new Map(ev.map((e,i)=>[e,i]));
  const matrix=ordered.map(r=>{const row=new Float64Array(ev.length);for(const d of r.details){const i=index.get(d.e);if(i!==undefined)row[i]+=d.score;}return row;});
  let seed=582026;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const observed=ordered.reduce((m,r)=>Math.max(m,r.score),-Infinity)*100/total;
  let exceed=0,max=-Infinity;const trials=24;
  for(let k=0;k<trials;k++){const shifts=ev.map(()=>Math.floor(random()*n));let peak=-Infinity;
    for(let i=0;i<n;i++){let sum=0;for(let j=0;j<ev.length;j++)sum+=matrix[(i+shifts[j])%n][j];peak=Math.max(peak,sum);}
    peak=100*peak/total;max=Math.max(max,peak);if(peak>=observed-1e-9)exceed++;
  }return {trials,exceed,max,observed};
}
function rectReliability(arr,ev) {
  const unique=new Set(ev.map(e=>e.j)).size;
  const best=Math.max(...arr.map(r=>r.pct));
  const near=arr.filter(r=>best-r.pct<=1);
  const spans=ev.map(e=>{let lo=Infinity,hi=-Infinity;for(const r of arr){const v=100*r.details.reduce((s,d)=>s+(d.e===e?d.score:0),0)/e.w;lo=Math.min(lo,v);hi=Math.max(hi,v);}return {event:e,span:hi-lo};});
  return {unique,near:near.length,range:Math.max(...near.map(r=>r.n))-Math.min(...near.map(r=>r.n)),spans,held:unique>=3?rectCrossValidate(arr,ev):[]};
}
function rectCrossValidate(arr, ev) {
  if(ev.length < 3) return [];
  return ev.map((event,k)=>{
    const scores=r=>r.details.reduce((s,d)=>s+(d.e===event?d.score:0),0);
    const train=r=>r.score-scores(r);
    const best=arr.reduce((a,b)=>train(b)>train(a)+1e-10 || (Math.abs(train(b)-train(a))<=1e-10 && Math.abs(b.n)<Math.abs(a.n))?b:a);
    const ties=arr.filter(r=>Math.abs(train(r)-train(best))<=1e-10).length;
    return {event,k,n:best.n,j:best.j,train:100*train(best)/ev.reduce((s,e)=>s+(e===event?0:e.w),0),held:100*scores(best)/event.w,ties};
  });
}
function rectBodyValid(i) {return Number.isInteger(i)&&(i>=0&&i<=9||i>=40&&i<=47||[29,30,60,61,62].includes(i));}
function rectFixedRule(v) {
  if(!v.ruleMethod || v.ruleMethod==='global') return null;
  const m=Number(v.ruleMethod), i=Number(v.ruleBody), ax=Number(v.ruleAxis), a=Number(v.ruleAngle), other=v.ruleOther==='none'||v.ruleOther==null?null:Number(v.ruleOther);
  if(![0,1,2].includes(m)||!rectBodyValid(i)||![29,30].includes(ax)||![0,22.5,45,60,90,120,135,180].includes(a)||(other!==null&&(!rectBodyValid(other)||other===i && (v.ruleLayerA||'default')===(v.ruleLayerB||'default')))) throw Error('Geçersiz olay modeli.');
  const kind=v.ruleKind||'mid', third=Number(v.ruleThird), fourth=Number(v.ruleFourth);
  if(!['mid','triple','quad'].includes(kind)||kind!=='mid'&&(other===null||!rectBodyValid(third)||kind==='quad'&&(!rectBodyValid(fourth))))throw Error('Geçersiz gezegen modeli.');
  const layers=['A','B','C','D'].map(k=>v['ruleLayer'+k]||'default');
  if(layers.some(x=>!['default','natal','transit','solar','progressed'].includes(x)))throw Error('Geçersiz faktör katmanı.');
  const factors=kind==='quad'?[i,other,third,fourth]:kind==='triple'?[i,other,third]:[i,other];
  factors.forEach((k,n)=>{const mode=layers[n]==='default'?m:({natal:3,transit:0,solar:1,progressed:2})[layers[n]];if([29,30].includes(k)&&![1,3].includes(mode))throw Error("ASC/MC için Natal veya Solar Arc seçin.");if(k===60&&mode!==3)throw Error("Koç noktası için Natal seçin.");});
  return {m,i,ax,a,other,kind,third,fourth,layers};
}
function rectFixedContact(rule,j,t,h,read) {
  const {m,i,ax,a,other}=rule, pr=j+(t-j)/365.2422;
  const wrap=x=>((x%360)+360)%360, delta=(x,y)=>wrap(x-y+180)-180;
  const layers=rule.layers||[];
  let shift;
  const value=(k,index)=>{const layer=layers[index]||'default', mode=layer==='default'?m:({natal:3,transit:0,solar:1,progressed:2})[layer];
    if(mode===1&&shift===undefined){const u=read(pr,0),v=read(j,0);if(!Number.isFinite(u)||!Number.isFinite(v))throw Error("Güneş efemerisi eksik.");shift=delta(u,v);}
    const x=k===29||k===30?h[k-29]:read(mode===0?t:mode===2?pr:j,k), off=mode===1?shift:0;
    if(!Number.isFinite(x)||!Number.isFinite(off))throw Error("Efemeris verisi eksik.");return wrap(x+off);};
  let v=value(i,0); if(other!==null)v=wrap(v+delta(value(other,1),v)/2);
  if(rule.kind==='triple')v=wrap(value(i,0)+value(other,1)-value(rule.third,2));
  if(rule.kind==='quad')v=wrap(value(i,0)+value(other,1)-value(rule.third,2)-value(rule.fourth,3));
  const target=rule.kind==='quad'?0:h[ax-29];
  if(!Number.isFinite(target)||target<0||target>=360)throw Error('Hedef eksen hesaplanamadı.');
  const signed=delta(v,target), gap=Math.abs(Math.abs(signed)-a);
  if(!Number.isFinite(gap))throw Error('Model hesaplanamadı.');
  return {m,i,ax,a,v,gap,signed,pair:other===null?null:[i,other]};
}
function rectCachedRead(read,limit=4096) {
  const cache=new Map();
  return (j,i)=>{const key=j+":"+i;if(cache.has(key))return cache.get(key);const v=read(j,i);if(cache.size>=limit)cache.clear();cache.set(key,v);return v;};
}

function validRectEvents(events){
  if(!Array.isArray(events)||!events.length)return false;
  return Array.from(events).every(e=>{
    if(!e||!Number.isFinite(e.j)||!Number.isFinite(e.w)||e.w<=0||e.w>3||e.eligible===false||
       (e.precision!=null&&e.precision!=='day')||(e.clock!==undefined&&!e.clock)||
       !['general','personal','career',undefined].includes(e.category))return false;
    if(e.rule==null)return true;
    const r=e.rule;
    if((r.kind==='triple'||r.kind==='quad')&&!rectBodyValid(r.third))return false;
    if(r.kind==='quad'&&!rectBodyValid(r.fourth))return false;
    if(![0,1,2].includes(r.m)||!rectBodyValid(r.i)||![29,30].includes(r.ax)||
       !Number.isFinite(r.a)||(r.other!==null&&!rectBodyValid(r.other))||
       (r.layers!=null&&(!Array.isArray(r.layers)||r.layers.length>4)))return false;
    try{
      rectFixedRule({ruleMethod:String(r.m),ruleBody:r.i,ruleAxis:r.ax,ruleAngle:r.a,ruleOther:r.other,
        ruleKind:r.kind,ruleThird:r.third,ruleFourth:r.fourth,
        ...Object.fromEntries((r.layers||[]).map((x,i)=>['ruleLayer'+'ABCD'[i],x]))});
      return true;
    }catch{return false;}
  });
}
function* rectStudySteps(input,service){
  const {J,engine,lat,lon,z,h,node,events:ev,orb,widthMinutes,stepSeconds:step,
         angleRule=0,axisRule=0,method=0}=input;
  const settings={lat,lon,z,h,node},width=widthMinutes*60;
  const read=rectCachedRead((j,i)=>service.point(j,i,engine,settings)?.[0]);
  const modelRead=rectModelReader(service,engine,settings,read);
  if(input.preview){
    const {start,end,rule}=input.preview;
    const axes=service.axes(J,engine,settings);
    if(!axes)throw Error("Eksenler hesaplanamadı.");
    return yield* rectPreviewSteps(J,start,end,rule,axes,modelRead);
  }
  const angles=[[0,90,180],[0,60,90,120,180],[0,45,90,135,180]][angleRule];
  const axes=[[29,30],[29],[30],[29,30,32],[32]][axisRule];
  const total=ev.reduce((s,e)=>s+e.w,0);
  const methods=method===5?[0,1,2,4]:method===3?[0,1,2]:[method];
  const times=ev.map(e=>range(5,5).map(i=>read(e.j,i))),arr=[];
  let skipped=0;
  for(let n2=-width;n2<=width;n2+=step){
    if(((n2+width)/step)%8===0)yield Math.floor(100*(n2+width)/(2*width));
    const j=J+n2/86400;
    if(ev.some(e=>j>e.j)){skipped++;continue;}
    const h2=service.axes(j,engine,settings);
    if(!h2){skipped++;continue;}
      let natal = (methods.includes(1)||methods.includes(6)||methods.includes(7)) ? range(methods.includes(7)?11:10).map((i2) => read(j, i2)) : null;
      const details = ev.flatMap((e3, k) => {
        let best = { gap: Infinity }, methodRows = [], pr = j + (e3.j - j) / 365.2422;
        if(e3.rule){const r=rectFixedContact(e3.rule,j,e3.j,h2,modelRead);return [{...r,e:e3,score:e3.w*(orb===0?+(r.gap===0):Math.max(0,1-r.gap/orb))}];}
        for (let m of methods) {
          const eventAxes = rectEventAxes(e3.category, axes);
          if(m===7){const r=rectPictureContact(natal,range(10).map(i=>read(e3.j,i)),h2,eventAxes,service.aries(j,engine,settings));methodRows.push({...r,score:e3.w/methods.length*(orb===0?+(r.gap===0):Math.max(0,1-r.gap/orb)),e:e3});continue;}
          const arc6=m===6?diff(read(pr,0),natal[0]):0;
          const pairs = m === 4 ? rectMidpoints(times[k]) : m === 6 ? rectMidpoints(natal,0).map(x=>({...x,v:mod(x.v+arc6)})) : null;
          best = { gap: Infinity, m, i: 0, a: 0, ax: eventAxes[0], v: NaN };
          let shift = m === 1 ? diff(read(pr, 0), natal[0]) : 0;
          let values = (m === 4 || m === 6) ? pairs.map(x=>x.v) : m === 0 ? times[k] : m === 1 ? natal.map((x) => uValid(x)&&Number.isFinite(shift)?mod2(x + shift):null) : range(10).map((i2) => read(pr, i2));
          for (let [i2, v] of values.entries())
            for (let ax of eventAxes) {
              if (!Number.isFinite(v)) continue;
              let sep = Math.abs(diff(v, h2[ax - 29]));
              for (let a2 of (m === 6 ? [0,22.5,45,67.5,90,112.5,135,157.5,180] : m === 4 ? [0,45,90,135,180] : angles)) {
                let gap = Math.abs(sep - a2);
                if (gap < best.gap)
                  best = { gap, m, i: i2 + (m === 0 ? 5 : 0), a: a2, ax, v, pair: pairs?.[i2]?.pair??null };
              }
            }
          const contribution = e3.w / methods.length * (orb === 0 ? +(best.gap === 0) : Math.max(0, 1 - best.gap / orb));
          methodRows.push({...best, score: contribution, e: e3});
        }
        return methodRows;
      });

    if(details.some(d=>!Number.isFinite(d.gap)||!Number.isFinite(d.score))){skipped++;continue;}
    const score=details.reduce((s,d)=>s+d.score,0);
    arr.push({j,n:n2,h:h2,details,score,pct:100*score/total});
  }
  if(!arr.length)throw Error("Bu aralıkta geçerli aday hesaplanamadı.");
  const ranked=arr.slice().sort((a,b)=>b.score-a.score||Math.abs(a.n)-Math.abs(b.n));
  const reliability=rectReliability(arr,ev),chance=rectChanceControl(arr,ev);
  return {candidates:arr,ranking:ranked.map(r=>r.n),methods,reliability,chance,skipped};
}
function finishStudySteps(iterator){
  let step=iterator.next();
  while(!step.done)step=iterator.next();
  return step.value;
}
function sensitivityStudy(input,service){
  const {J,engine,widthMinutes,stepMinutes,body,birthTimeStatus}=input;
  const count=Math.floor(widthMinutes/stepMinutes);
  const positions=j=>service.chart(j,engine,input).map(p=>p?.[0]??null);
  const center=positions(J);
  const base=chartDisplayTimeFilter(center,birthTimeStatus);
  return range(2*count+1).map(k=>{
    const offset=(k-count)*stepMinutes,j=J+offset/1440,v=offset===0?center:positions(j);
    const changes=v[17]==null||base[17]==null?null:range(11).flatMap(i=>{
      const from=houseIndex(base[i],base),to=houseIndex(v[i],v);
      return from===to?[]:[{i,from,to}];
    });
    const delta=i=>v[i]==null||base[i]==null?null:diff(v[i],base[i]);
    return {offset,j,asc:v[29],mc:v[30],house:houseIndex(v[body],v),ascDiff:delta(29),mcDiff:delta(30),changes};
  });
}

function rectModelReader(service,engine,settings,read){
  return rectCachedRead((j,i)=>{
    if(i===60)return service.aries(j,engine,settings);
    if(i===61||i===62){
      const x=service.point(j,10,engine,{...settings,node:'Gerçek'})?.[0];
      if(!uValid(x))throw Error('Ay düğümü hesaplanamadı.');
      return (x+(i===62?180:0))%360;
    }
    return i>=40?service.hypothetical(j,i-40,engine,settings)?.[0]:read(j,i);
  });
}
function* rectPreviewSteps(j,start,end,rule,h,read){
  if(start<j||end<start||end-start>366.01)throw Error('Aralık doğumdan sonra ve en fazla 366 gün olmalı.');
  const count=Math.max(1,Math.ceil((end-start)*96));let best=null;const contacts=[],turns=[],points=[];
  const at=t=>({...rectFixedContact(rule,j,t,h,read),t});
  const add=r=>{if(!contacts.some(x=>Math.abs(x.t-r.t)*86400<0.2))contacts.push(r);};
  const delta=(a,b)=>((a-b+540)%360)-180;
  for(let k=0;k<=count;k++){if(k%64===0)yield (40*k/count);points.push(at(start+(end-start)*k/count));}
  // Detect sampled extrema of unwrapped angular motion, then refine locally.
  for(let k=1;k<points.length-1;k++){if(k%64===1)yield (40+30*k/points.length);const a=points[k-1],b=points[k],c=points[k+1],d1=delta(b.signed,a.signed),d2=delta(c.signed,b.signed);if(d1*d2>0 || (d1===0&&d2===0))continue;
    let l=a.t,u=c.t;const sign=Math.sign(d1||-d2),f=t=>sign*delta(at(t).signed,b.signed);
    for(let n=0;n<60&&(u-l)*86400>0.05;n++){const x=l+(u-l)/3,y=u-(u-l)/3;if(f(x)<f(y))l=x;else u=y;}
    turns.push(at((l+u)/2));}
  const nodes=points.concat(turns).sort((a,b)=>a.t-b.t);
  for(let k=0;k<nodes.length;k++){if(k%64===0)yield (70+30*k/nodes.length);const r=nodes[k];if(!best||r.gap<best.gap)best=r;if(r.gap<1e-8 && !(k&&nodes[k-1].gap<1e-8))add(r);if(!k)continue;
    for(const target of new Set([rule.a,-rule.a])){const f=x=>delta(x.signed,target);let l=nodes[k-1],u=r,fl=f(l),fu=f(u);if(fl*fu<0&&Math.abs(fl-fu)<180){for(let n=0;n<50&&(u.t-l.t)*86400>0.1;n++){const mid=at((l.t+u.t)/2),fm=f(mid);if(fl*fm<=0)u=mid;else{l=mid;fl=fm;}}const hit=at((l.t+u.t)/2); if(hit.gap<0.0001){add(hit);if(hit.gap<best.gap)best=hit;}}}}
  yield (100);contacts.sort((a,b)=>a.t-b.t);return {...best,samples:count+1,contacts,turns};
}

// Indices 0–16 use the standard catalog. Additional indices refer to minorIds.
function eventStudy(id,input,service){
  const {start,days,engine,z,node,minorIds=[]}=input;
  const settings={z,node};
  function run(point,minor){
    const read=(t,i)=>i<17?point(t,i):minor(t,minorIds[i-17]);
    const blocked=i=>i===10&&engine===1&&node==='Gerçek';
    return id===48?studyGraph(input,read,blocked):studyContacts(id,input,read,blocked);
  }
  if(service.withPoints)return service.withPoints(start,engine,settings,run);
  return run((t,i)=>service.point(t,i,engine,settings),(t,i)=>service.minor(t,i,settings));
}

function studyGraph({start,days,engine,movers,rate,scale},read,blocked){
  const warnings=[];
  const series=movers.map(body=>{
    let previous=null,missing=false;
    const samples=Array.from({length:days*rate+1},(_,k)=>{
      const t=start+k/rate,point=read(t,body);
      if(!point){previous=null;missing=true;return null;}
      const value=point[0]%scale;
      const segmentStart=previous===null||Math.abs(value-previous)>scale/2;
      previous=value;
      return {t,longitude:point[0],speed:point[1],value,segmentStart};
    });
    if(missing)warnings.push({code:'SAMPLE_MISSING',body});
    const scan=qualifiedMotionStationsCore(t=>read(t,body)?.[1],start,start+days,1/rate,body,engine,blocked(body));
    const stations=[];
    let incomplete=scan.missing;
    for(const event of scan.events){
      const point=read(event.t,body);
      if(!point){incomplete=true;continue;}
      stations.push({...event,longitude:point[0],value:point[0]%scale});
    }
    if(incomplete)warnings.push({code:'STATION_MISSING',body});
    return {body,samples,stations};
  });
  return {data:{series,scale,rate},warnings};
}

function studyContacts(id,input,read,blocked){
  const {start,days,movers,targets,angles,stepHours=3,order=0,method=0,J,natal}=input;
  const sky=id===67,events=[],warnings=[];
  const grid=angles.flatMap(x=>x===0||x===180?[x]:[x,-x]);
  for(const i of movers){
    const cache=new Map();
    function at(t,b){
      const key=b+'@'+t;
      if(cache.has(key))return cache.get(key);
      if(cache.size>=100000)cache.clear();
      const value=blocked(b)?null:read(t,b);
      cache.set(key,value);
      return value;
    }
    const moving=method===2?uranianSolarMover(at(J,i)?.[0],natal[0],J,t=>at(t,0)):
      method===1?uranianProgressMover(J,t=>at(t,i)):t=>at(t,i);
    for(const k of targets){
      if(sky&&i===k){
        if(movers.length===1&&targets.length===1)warnings.push({code:'SAME_BODY',i,k});
        continue;
      }
      if(blocked(i)||blocked(k)||(!sky&&(natal[k]==null||(k>=17&&birthTimeUncertain(input.birthTimeStatus))))){
        warnings.push({code:'POINT_UNAVAILABLE',i,k});continue;
      }
      const relative=t=>{
        const a=moving(t),b=sky?at(t,k):[natal[k],0];
        return a&&b?[a[0]-b[0],a[1]-b[1]]:null;
      };
      try{
        const hits=crossings(relative,grid,start,start+days,stepHours/24);
        for(const hit of hits){
          const j=hit.t,[x,speed]=moving(j);
          events.push({j,i,k,x,angle:Math.abs(hit.angle),speed,error:Math.abs(diff(relative(j)[0],hit.angle))*3600});
        }
      }catch(e){warnings.push({code:'SCAN_INCOMPLETE',i,k,message:String(e.message)});}
    }
  }
  events.sort((a,b)=>(order===1?a.angle-b.angle:order===2?a.i-b.i:0)||a.j-b.j);
  return {data:{events},warnings};
}

// The provider supplies positions and speeds. Times are Julian days, angles are degrees.
function transitStudyEvents(id,input,service){
  const {start,days,engine,z,node,mover=0,stepHours=3,aspectSet=0,natal,targetHouses=false}=input;
  const end=start+days, step=stepHours/24, settings={z,node};
  const ten=Array.from({length:10},(_,i)=>i);
  const sky=id===19, events=[],warnings=[];
  const cusps=sky?null:birthTimeUncertain(input.birthTimeStatus)?Array(12).fill(null):natal.slice(17,29);
  const targets=sky?ten:targetHouses?Array.from({length:12},(_,i)=>17+i):[...ten,10,29,30];
  const blocked=i=>engine===1&&node==='Gerçek'&&i===10;
  const angles=aspectSet===2?Array.from({length:9},(_,i)=>22.5*i):
    aspectSet===1?[0,30,45,60,72,90,120,135,144,150,180]:[0,60,90,120,180];
  const grid=angles.flatMap(x=>x===0||x===180?[x]:[x,-x]);
  function scan(providerPoint){
    // Share exact-time positions across boundaries and aspect scans.
    const shared=Array.from({length:11},()=>new Map());
    function point(t,i){const cache=shared[i];if(cache.has(t))return cache.get(t);const value=providerPoint(t,i);if(cache.size>=50000)cache.delete(cache.keys().next().value);cache.set(t,value);return value;}
    let houseWarning=false;
    for(const body of ten){
      try{
        const result=transitBoundaryEvents(t=>point(t,body),start,end,.25,cusps,body,engine);
        if(result.houseMissing&&!houseWarning){
          warnings.push({code:'HOUSE_MISSING'});houseWarning=true;
        }
        if(result.missing)warnings.push({code:'STATION_MISSING',body});
        for(const event of result.events)events.push({...event,body});
      }catch(e){warnings.push({code:'BOUNDARY_ERROR',body,message:String(e.message)});}
    }
    // Bound memory for long scans; eviction only causes recomputation at the exact time.
    const caches=Array.from({length:11},()=>new Map());
    function read(t,i){
      const cache=caches[i];
      if(cache.has(t))return cache.get(t);
      if(cache.size>=50000)cache.delete(cache.keys().next().value);
      const value=point(t,i);
      cache.set(t,value);
      return value;
    }
    const available=targets.filter(target=>{
      if(sky||(!blocked(target)&&natal[target]!=null&&(target<17||!birthTimeUncertain(input.birthTimeStatus))))return true;
      warnings.push({code:'TARGET_MISSING',target});
      return false;
    });
    for(const body of mover===11?ten:[mover]){
      if(blocked(body)){warnings.push({code:'NODE_BLOCKED',body});continue;}
      let natalStations;
      for(const target of available){
        if(sky&&(body===target||(mover===11&&target<body)))continue;
        const relative=t=>{
          const a=read(t,body),b=sky?read(t,target):[natal[target],0];
          return a&&b?[a[0]-b[0],a[1]-b[1]]:null;
        };
        try{
          if(!sky&&!natalStations)natalStations=motionStations(t=>read(t,body)?.[1],start,end,step);
          for(const hit of crossings(relative,grid,start,end,step,undefined,sky?undefined:natalStations)){
            const longitude=read(hit.t,body)?.[0];
            if(!Number.isFinite(longitude))throw Error('Eksik temas konumu');
            events.push({type:'contact',body,target,t:hit.t,angle:hit.angle,direction:hit.direction,longitude});
          }
        }catch(e){warnings.push({code:'CONTACT_ERROR',body,target,message:String(e.message)});}
      }
    }
    return {events:events.sort((a,b)=>a.t-b.t),warnings};
  }
  return service.withPoints?service.withPoints(start,engine,settings,scan):scan((t,i)=>service.point(t,i,engine,settings));
}

var studyGroups = [
  [
    "Doğum haritası",
    [
      3,
      4,
      5,
      6,
      8,
      9,
      11,
      12,
      16
    ]
  ],
  [
    "Öngörü teknikleri",
    [
      19,
      20,
      61,
      24,
      25,
      64,
      22,
      71,
      65,
      21,
      23,
      54,
      55,
      18,
      56,
      43,
      47
    ]
  ],
  [
    "Uranyen astroloji",
    [
      17
    ]
  ],
  [
    "Klasik astroloji",
    [
      13,
      14,
      15,
      42,
      49,
      58
    ]
  ],
  [
    "Vedik astroloji",
    [
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36
    ]
  ],
  [
    "İlişki astrolojisi",
    [
      26,
      50,
      51
    ]
  ],
  [
    "Asteroidler ve sabit yıldızlar",
    [
      40,
      1,
      2,
      41
    ]
  ],
  [
    "Açılar ve özel haritalar",
    [
      10,
      37,
      38,
      59,
      60,
      66,
      27,
      52
    ]
  ],
  [
    "Rektifikasyon",
    [
      63,
      69
    ]
  ],
  [
    "Coğrafi astroloji",
    [
      44,
      53,
      72
    ]
  ],
  [
    "Efemeris ve takvim",
    [
      39,
      48,
      57,
      62,
      67
    ]
  ],
  [
    "Araçlar ve raporlar",
    [
      7,
      45,
      68,
      46,
      70,
      73,
      74
    ]
  ],
  [
    "Medikal astroloji",
    [
      75
    ]
  ]
];
var titles = "Kraliyet yıldızları|Behennyan yıldızları|Antisya|Deklinasyon dışı|Ay fazı|Arap noktaları|Formül atölyesi|Ev karşılaştırması|Zodyak karşılaştırması|Paralel açılar|Element ve nitelik|Mizaç|Almuten Figuris|Nokta Almuten’i|Karşılıklı ağırlama|Sentez ve gölge|Uranyen kadranlar|Tutulmalar|Transit gökyüzü|Transit ve natal|Güneş dönüşü|Solar Arc|Ay dönüşü|Progres (İkincil İlerletim)|Minör ilerletim|Sinastri|Drakonik harita|D1–D12 Varga|Nakşatra ve Pada|Vimshottari Dasha|Vedik yogalar|Graha ve Rashi Drishti|Ashtakavarga|Shadbala|Atmakaraka|Rahu ve Ketu|Çoklu karşılaştırma|Açı tarayıcı|Günlük efemeris|Küçük gök cisimleri|Yıldız kataloğu|Soru astrolojisi|Zaman lordları|Astrokartografi|Rapor ve arşiv|Araç merkezi ve kapsam|Dinamik olay raporu|Grafik efemeris|Seçim astrolojisi|Kompozit|Davison|Harmonik ve yaş harmoniği|Relokasyon|Gezegen ve asteroit dönüşü|Ay fazı dönüşü|Doğum öncesi faz|Doğuş ve batış|Gezegen saatleri|Açı matrisi|Açı kalıpları ve harita şekilleri|Transit animasyonu|Ay takvimi ve boşlukta saatler|Doğum saati taraması|Tersiyer ilerletim|Sembolik direksiyon|Dört harita|Gökyüzü açı takvimi|Arşiv araması|Olaylarla rektifikasyon|JPL ve Swiss kontrolü|Primer direksiyonlar|Paran kesişimleri|Motor testleri ve kapsam|Nihai kaynaklar|Medikal astroloji · kaynak ve kapsam".split(
  "|"
);
var partial = [
  2,
  12,
  13,
  16,
  17,
  19,
  20,
  25,
  31,
  34,
  38,
  40,
  42,
  43,
  44,
  46,
  47,
  48,
  49,
  50,
  51,
  52,
  54,
  56,
  57,
  59,
  60,
  63,
  67,
  69,
  70,
  71,
  72,
  73
];

function normalizeSearch(s2) {
  return s2.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i").trim();
}
const analysisEnglish = ["Royal Stars", "Behenian Fixed Stars", "Antiscia Contra Antiscia", "Out of Bounds OOB", "Moon Phase Lunar Phase", "Arabic Parts Lots", "Formula Workshop", "House System Comparison", "Zodiac Comparison", "Parallel Contra Parallel Declination", "Elements Modalities", "Temperament", "Almuten Figuris", "Point Almuten", "Mutual Reception", "Synthesis Shadow", "Uranian Dial Midpoints 90 45 22.5", "Eclipses", "Transit Sky", "Transit Natal Chart", "Solar Return SR", "Solar Arc Güneş Yayı", "Lunar Return LR", "Secondary Progressions", "Minor Progressions", "Synastry", "Draconic Chart", "Divisional Charts Varga", "Nakshatra Pada", "Vimshottari Dasha", "Vedic Yogas", "Graha Rashi Drishti", "Ashtakavarga", "Shadbala", "Atmakaraka", "Rahu Ketu", "Multiple Chart Comparison", "Aspect Scanner Exact Contact", "Daily Ephemeris", "Minor Bodies Asteroids Chiron", "Fixed Star Catalog", "Horary Astrology", "Time Lords Profections", "Astrocartography", "Reports Archive", "Tools Center", "Dynamic Event Report", "Graphic Ephemeris", "Electional Astrology", "Composite Chart", "Davison Chart", "Harmonics Age Harmonic", "Relocation", "Planet Asteroid Returns", "Lunar Phase Return", "Prenatal Lunation", "Rising Setting", "Planetary Hours", "Aspect Matrix", "Aspect Patterns Chart Shapes Grand Trine Grand Cross Yod", "Transit Animation", "Lunar Calendar Void of Course Moon VOC", "Birth Time Scan Rectification", "Tertiary Progressions", "Symbolic Directions", "Four Charts", "Sky Aspect Calendar", "Archive Search", "Event Rectification", "JPL Swiss Ephemeris DE440 BSP", "Primary Directions", "Paran Crossings", "Engine Tests", "Sources References Bibliography", "Medical Astrology"];

function studyMenuData(){return studyGroups.map(([category,ids],group)=>({category,group,items:ids.map(id=>({id,title:titles[id-1],english:analysisEnglish[id-1],partial:partial.includes(id)}))}));}
function studySearchRows(rows,q){
  const keys = { 1: "natal", 42: "horary soru", 63: "rektifikasyon doğum saati", 69: "rektifikasyon", 17: "uranian dial 22,5 22.5 90 orta nokta", 21: "solar return", 23: "lunar return", 40: "asteroit asteroid chiron", 70: "de440 bsp", 73: "motor testler cl",74:"nihai kaynak referans bibliyografya kitap pdf" };
  const terms=normalizeSearch(q).split(/\s+/);
  const direct=terms.some(Boolean)&&rows.some(b=>terms.every(t=>normalizeSearch(b.text+" "+(analysisEnglish[b.id-1]||"")).includes(t)));
  return rows.map(b=>terms.every(t=>normalizeSearch([direct?"":b.category,b.text,analysisEnglish[b.id-1],keys[b.id]].join(" ")).includes(t)));
}

// UI-independent navigation metadata; rendering remains an adapter responsibility.
function studyRoute(id){
  if(!Number.isInteger(id)||id<1||id>titles.length)return null;
  const group=studyGroups.findIndex(([,ids])=>ids.includes(id));
  return {id,group,title:titles[id-1],english:analysisEnglish[id-1],screen:id===7?'formula':id===17?'dial':'tools',hash:id===17?null:'#analiz-'+id,uranian:id===17,showOrb:id!==74&&id!==75};
}
function studyRouteFromHash(hash){const m=typeof hash==='string'&&hash.match(/^#analiz-(\d+)$/);return m?studyRoute(Number(m[1])):null;}
function studyLaunchPlan(id,ready){const route=studyRoute(id);return !route?{status:'invalid',route:null}:!ready?{status:'loading',route}:{status:'ready',route};}

// R114: explicit data-only execution for migrated analysis IDs.
function synthesisData({positions,asc,model=0}){
  const indices=model===1?[0,1,29,2,3,4,5,6]:[0,1,29];
  const groups=n=>Array.from({length:n},(_,k)=>indices.filter(i=>{
    const x=i===29?asc:positions[i];
    return Math.floor(x/30)%n===k;
  }));
  const elements=groups(4),modalities=groups(3);
  const scores=Array.from({length:12},(_,i)=>elements[i%4].length+modalities[i%3].length);
  const max=Math.max(...scores);
  const winners=scores.flatMap((score,sign)=>score===max?[{sign,shadow:(sign+6)%12,score}]:[]);
  return {indices,elements,modalities,scores,winners};
}
function vedicNodes({rahu,asc=null}){
  const base=r34Sign(asc);
  return [rahu,rahu===null?null:r34Mod(rahu+180)].map((longitude,k)=>{
    const sign=r34Sign(longitude);
    return {index:k+10,longitude,sign,house:sign===null||base===null?null:r34Mod(sign-base,12)+1};
  });
}
function compareStudyCharts(id,input,service){
  const {J,engine,h,z,node,lat,lon,birthTimeStatus:status}=input;
  const columns=[...(id===8?calculationSettings.houses:calculationSettings.zodiacs)];
  const charts=columns.map(value=>{
    const settings={h,z,node,lat,lon,[id===8?'h':'z']:value};
    const chart=service.chart(J,engine,settings);
    if(!Array.isArray(chart)||chart.length!==31)throw Error('Invalid ephemeris chart');
    return chartDisplayTimeFilter(chart,status);
  });
  const start=id===8?17:0;
  const rows=Array.from({length:31-start},(_,k)=>{
    const index=start+k;
    return {index,values:charts.map(chart=>uValid(chart[index]?.[0])?chart[index][0]:null)};
  });
  return {columns,rows};
}
function scanStudyAspects({positions,left,right,angles,orb}){
  const matches=[];
  for(const i of left)for(const j of right??left){
    if(i===j||(!right&&i>j)||positions[i]==null||positions[j]==null)continue;
    const separation=Math.abs(diff(positions[i],positions[j]));
    const angle=angles.reduce((a,b)=>Math.abs(b-separation)<Math.abs(a-separation)?b:a);
    const difference=angle-separation;
    if(Math.abs(difference)<=orb)matches.push({i,j,angle,separation,difference});
  }
  return matches;
}
function studyCalculate(id,input,service){
  if(!studyRoute(id))throw Error("Geçersiz analiz");
  switch(id){
    case 1:case 2:case 41:return starStudyData({...input,id});
    case 8:case 9:return compareStudyCharts(id,input,service);
    case 19:case 20:return transitStudyEvents(id,input,service);
    case 47:case 48:case 67:return eventStudy(id,input,service);
    case 37:case 61:case 66:return chartStudy(id,input,service);
    case 63:return sensitivityStudy(input,service);
    case 69:return finishStudySteps(rectStudySteps(input,service));
    case 40:return minorCatalogStudy(input,service);
    case 68:return archiveStudy(input,service);
    case 70:return kernelStudy(input,service);
    case 71:return primaryDirectionStudy(input,service);
    case 38:return scanStudyAspects(input);
    case 5:{
      const elongation=mod2(input.moon-input.sun);
      return {elongation,phaseIndex:Math.floor(elongation/45),illuminationPercent:input.illumination==null?null:100*input.illumination};
    }
    case 16:return synthesisData(input);
    case 36:return vedicNodes(input);
    case 4:return reportDeclinationData(input);
    case 59:return reportAspectMatrix({...input,right:input.right??input.left,same:input.right===undefined},(a,b)=>Math.min(Math.abs(a-b),360-Math.abs(a-b)));
    case 3:return Array.from({length:10},(_,i)=>[i,input.positions[i],mod2(180-input.positions[i]),mod2(-input.positions[i])]);
    case 27:return solarArcShift(input.positions,-input.positions[10]);
    case 52:return harmonicChartData(input.positions,input.J,input.T,input.ageH,input.harmOrigin,input.status,input.factor);
    case 21:case 23:return service?chartStudy(id,input,service):solarLunarReturn(id===21?0:1,input.T,input.year,input.birthDate,input.positions,input.jan,input.long,input.scan);
    case 22:return solarArcShift(input.positions,solarArcSigned(input.positions[0],input.progressedSun));
    case 24:case 25:return service?chartStudy(id,input,service):progressionDatePlan(id,input.J,input.progress,input.cfg);
    case 26:return relationshipSynastryData(input.A,input.B,input.limit,input.home);
    case 50:return compositeChart(input.A,input.B,input.model);
    case 51:return relationshipDavisonData(input.ja,input.jb,input.a,input.b,input.c,input.d,input.model,input.uncertain,input.coords);
    case 53:return relocationCoordinates(input.lat,input.lon);
    case 54:case 55:case 56:return returnSearchPlan(id,input.J,input.T,input.positions,input.cfg,input.jan,input.long);
    case 64:return tertiaryProgressDate(input.J,input.T);
    case 65:return symbolicDirectionArc(input.J,input.T,input.sense,input.key,input.custom);
    case 7:return formulaPreviewData(...input.args);
    case 10:return medDeclinationData(input.dc);
    case 11:{const state=elementStateCore(input.positions,input.session,input.rawWeights);const result=elementResultH(state);return {state,result,quality:elementQualityData(result)};}
    case 12:return medTransfer20.transfer(input);
    case 13:{const result=classicalMatrixTotals(input.rows,input.edits,input.manual);return {...result,winners:result.complete?classicalWinners(result.totals):[]};}
    case 14:return classicalDignityScore(input.position,input.sect,input.mode,input.weights);
    case 15:return r30Reception(input.receiver,input.visitor,input.sect);
    case 17:return uranianDialLayout(input.list,input.focus,input.d,input.clockwise);
    case 42:return r30Horary(input.read,input.T,input.A,input.B,input.sect,input.days,input.policy,input.fixed);
    case 49:return r31ElectionScan(input);
    case 58:return r31HourEngine(input.sw,input.engine,input.lon,input.lat,input.offset);
    case 62:return r29VocCalendar(input.read,input.from,input.to,input.ids);
    case 75:return medGeometryData(input.positions,input.known,input.med);
    case 28:return input.positions.map(x=>r34Varga(x,input.division,input.d60));
    case 29:return input.positions.map(r34Nak);
    case 30:return r34Vimshottari(input.J,input.moon,input.T,input.unit,input.picks,input.fraction);
    case 31:return r38Yoga(input.positions,input.asc,input.speeds,input.mercury,input.gajaMode,input.kemaMode,input.labels);
    case 32:return {graha:r35GrahaDrishti(input.body,input.sign),rashi:r35RashiDrishti(input.sign)};
    case 33:return r35Ashtakavarga(input.positions,input.occupancy);
    case 34:return r35StrengthParts(input.positions,input.asc,input.mc);
    case 35:return r38Karaka(input.positions,input.rahu,input.mode);
    case 60:return {patterns:r40Patterns(input.points,input.orbs,input.modern,input.mixed),shapes:r29ChartTypes(input.positions)};
    case 6:{const names=input.names.slice(),positions=input.positions.slice();appendStandardLots(names,positions,input.sect);return {names,positions,indices:lotDisplayIndices(positions.length-31)};}
    case 18:return localEclipses(input.sw,input.from,input.to,input.engine,input.lon,input.lat);
    case 39:{
      const {start,count,ids,engine,z,node}=input;
      return dailyEphemerisRows(start,count,ids,input.read??((j,i)=>service.point(j,i,engine,{z,node})??[null,null]));
    }
    case 43:return {profections:tlProfections(input.J,input.T,input.birthDate,input.asc),firdaria:tlFirdaria(input.J,input.T,input.sect,input.nodeOrder),releasing:tlZRLevels(input.J,input.T,tlZRRoot(input.lots,input.kind),input.picks)};
    case 44:return astroMapData(input);
    case 57:return r31Rise(input.sw,input.T,input.i,input.engine,input.lon,input.lat,input.kind,input.center);
    case 72:return r33Parans(input.a,input.b,input.gst);
    default:throw Error("Bağımsız analiz bağlantısı henüz mevcut değil");
  }
}
function studyCalculationIds(){return [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,75];}

function reportDeclinationData({declinations,indices,names,limit,orb}){
 const rows=indices.map(i=>({index:i,name:names[i],value:declinations[i],outside:Math.abs(declinations[i])>limit}));
 const pairs=[];
 for(const i of indices)for(const j of indices)if(j>i&&Math.abs(Math.abs(declinations[i])-Math.abs(declinations[j]))<=orb)pairs.push({i,j,type:declinations[i]*declinations[j]<0?'Kontra paralel':'Paralel',difference:Math.abs(declinations[i])-Math.abs(declinations[j])});
 return {rows,pairs,limit};
}
function reportAspectMatrix({left,right,indices,angles,orb,same=left===right},distance){
 return indices.map(i=>({index:i,cells:indices.map(j=>{
 if(left[i]==null||right[j]==null)return {status:'missing'};
 if(same&&j>=i)return {status:'hidden'};
 const sep=distance(left[i],right[j]),hit=angles.slice().sort((a,b)=>Math.abs(sep-a)-Math.abs(sep-b))[0];
 return Math.abs(hit-sep)<=orb?{status:'hit',angle:hit,difference:hit-sep,hard:[90,180,45,135].includes(hit)}:{status:'none'};
 })}));
}


// R122: strict, data-only public contract. Legacy studyCalculate remains unchanged.
const studyNumber=(min=-Infinity,max=Infinity,integer=false)=>({type:'number',min,max,integer});
const studyAngle={type:'angle'},studyAngles={type:'angles'},studySeven={type:'angles',length:7};
const studyOptional=rule=>({...rule,optional:true});
// The web bundle initializes calculationSettings after contract definitions.
const studySkyFields={
  engine:{type:'enum',values:[0,1]},
  z:{type:'enum',get values(){return calculationSettings.zodiacs}},
  node:{type:'enum',get values(){return calculationSettings.nodes}}
};
const studyComparisonFields={
  ...studySkyFields,J:studyNumber(),lat:{type:'latitude'},lon:studyNumber(-180,180),
  h:{type:'enum',get values(){return calculationSettings.houses}},
  birthTimeStatus:{type:'enum',values:['Belirtilmemiş','Biliniyor','Yaklaşık','Bilinmiyor']}
};
const transitStudyFields={
  ...studySkyFields,start:studyNumber(-10000000,10000000),days:studyNumber(1,90,true),
  mover:studyOptional(studyNumber(0,11,true)),stepHours:studyOptional({type:'enum',values:[3,1,0.25]}),
  aspectSet:studyOptional(studyNumber(0,2,true))
};
const eventStudyFields={
  ...studySkyFields,start:transitStudyFields.start,days:studyNumber(1,365,true),
  movers:{type:'indices'},minorIds:studyOptional({type:'numbers',integer:true,min:5,max:9999999})
};
const contactStudyFields={
  ...eventStudyFields,targets:{type:'indices'},angles:{type:'numbers',minLength:1,min:0,max:180},
  order:studyOptional(studyNumber(0,2,true)),stepHours:transitStudyFields.stepHours
};
const studyBirthFields={...studySkyFields,J:transitStudyFields.start,lat:studyComparisonFields.lat,lon:studyComparisonFields.lon,h:studyComparisonFields.h};
const studyChartFields={...studyBirthFields,T:transitStudyFields.start,birthTimeStatus:studyComparisonFields.birthTimeStatus};
const studySolarFields={year:studyNumber(1801,2398,true),birthDate:{type:'civilDate'}};
const starContract={engine:studySkyFields.engine,z:studySkyFields.z,now:transitStudyFields.start,J:transitStudyFields.start,blocked:{type:'enum',values:[true,false]},method:{type:'enum',values:[0,1]},positions:{type:'points',length:31},ten:{type:'indices'},orb:studyNumber(0,180),search:studyOptional({type:'text'}),extraIndex:studyOptional(studyNumber(0,10000,true))};
const electionFilters=Object.fromEntries(Object.entries({sunE:2,moonS:12,ascS:12,retroE:2,approach:4,eVoc:4,weekday:7,houseE:12,r31Hour:7,r31DayLord:7,r31Phase:2,r31Speed:2,r31Beam:2,r31Burnt:1,r31MoonMal:2,r31Next:4,r31HouseGate:3,r31Home:1}).map(([k,max])=>[k,studyOptional(studyNumber(0,max,true))]));
const studyContracts=Object.freeze({
 49:{...studySkyFields,T:transitStudyFields.start,lat:studyBirthFields.lat,lon:studyBirthFields.lon,h:studyBirthFields.h,days:studyNumber(1,30,true),minutes:{type:'enum',values:[15,30,60,180]},i2:studyNumber(0,9,true),j:studyNumber(0,9,true),angle:{type:'enum',values:[null,0,30,45,60,72,90,120,135,144,150,180]},orb:studyNumber(0,30),off:studyNumber(-14/24,14/24),policy:studyNumber(0,2,true),topic:studyNumber(0,5,true),topicGate:studyNumber(0,2,true),...electionFilters},
  42:{...studySkyFields,T:transitStudyFields.start,A:studyNumber(0,6,true),B:studyNumber(0,6,true),sect:{type:"enum",values:[0,1,null]},days:studyOptional(studyNumber(1,30,true)),policy:studyOptional(studyNumber(0,2,true)),fixed:studyOptional(studyNumber(0,30))},
  62:{...studySkyFields,from:transitStudyFields.start,to:transitStudyFields.start,ids:{type:"indices"}},
  1:starContract,2:starContract,41:starContract,
  18:{from:transitStudyFields.start,to:transitStudyFields.start,engine:studySkyFields.engine,lon:studyComparisonFields.lon,lat:studyComparisonFields.lat},
  57:{T:transitStudyFields.start,i:studyNumber(0,9,true),engine:studySkyFields.engine,lon:studyComparisonFields.lon,lat:studyComparisonFields.lat,kind:{type:'enum',values:[1,2,4,8]},center:studyOptional({type:'enum',values:[true,false]})},
  58:{T:transitStudyFields.start,engine:studySkyFields.engine,lon:studyComparisonFields.lon,lat:studyComparisonFields.lat,offset:studyNumber(-14/24,14/24)},
  11:{positions:{type:'points',length:31},weights:studyOptional({type:'numbers',length:13,min:0,max:1000,integer:true}),signs:studyOptional({type:'numbers',length:13,min:-1,max:11,integer:true})},
  54:{engine:studyOptional(studySkyFields.engine),z:studyOptional(studySkyFields.z),node:studyOptional(studySkyFields.node),J:transitStudyFields.start,T:transitStudyFields.start,positions:{type:'points',minLength:2},rplanet:studyOptional(studyNumber(0,16,true)),returnDir:studyOptional(studyNumber(0,2,true)),rdays:studyOptional(studyNumber(0,3,true))},
  55:{engine:studyOptional(studySkyFields.engine),z:studyOptional(studySkyFields.z),node:studyOptional(studySkyFields.node),J:transitStudyFields.start,T:transitStudyFields.start,positions:{type:'points',minLength:2},phaseR:studyOptional(studyNumber(0,8,true))},
  56:{engine:studyOptional(studySkyFields.engine),z:studyOptional(studySkyFields.z),node:studyOptional(studySkyFields.node),J:transitStudyFields.start,T:transitStudyFields.start,positions:{type:'points',minLength:2},phaseR:studyOptional(studyNumber(0,8,true)),preDays:studyOptional(studyNumber(0,3,true))},
  12:{method:{type:'enum',values:['A','B','C']},rows:{type:'temperRows'},birthTime:studyOptional({type:'enum',values:['exact','approximate','unknown','unspecified']}),lord:studyOptional({type:'nullableLord'}),lordMode:studyOptional({type:'enum',values:['manual','numeric-candidate','unselected']}),ascOrb:studyOptional({type:'nullableOrb'}),example:studyOptional({type:'enum',values:[true,false]})},
  17:{list:{type:'dialPoints'},focusIndex:studyNumber(0,199,true),d:{type:'enum',values:[360,90,45,22.5]},clockwise:studyOptional({type:'enum',values:[true,false]})},
  7:{expression:{type:'text'},sources:{type:'formulaSources'},rows:{type:'formulaRows'},editing:studyNumber(-1,100,true)},
  13:{rows:{type:'matrixRows'},edits:studyOptional({type:'matrixEdits'}),manual:studyOptional({type:'enum',values:[true,false]})},
  43:{J:transitStudyFields.start,T:transitStudyFields.start,birthDate:{type:'civilDate'},asc:studyAngle,sect:studyNumber(0,1,true),nodeOrder:studyOptional(studyNumber(0,1,true)),lots:{type:'points',length:3},kind:studyOptional(studyNumber(0,2,true)),picks:studyOptional({type:'numbers',min:0,max:100,integer:true,maxLength:4})},
  51:{...studySkyFields,h:studyBirthFields.h,ja:transitStudyFields.start,jb:transitStudyFields.start,a:studyBirthFields.lat,b:studyBirthFields.lon,c:studyBirthFields.lat,d:studyBirthFields.lon,model:studyOptional(studyNumber(0,3,true)),uncertain:{type:'enum',values:[true,false]}},
  31:{positions:studySeven,asc:studyAngle,speeds:studyOptional({type:'nullableNumbers',length:7}),mercury:studyOptional(studyNumber(0,2,true)),gajaMode:studyOptional(studyNumber(0,2,true)),kemaMode:studyOptional(studyNumber(0,1,true)),planetNames:{type:'names',length:7},signNames:{type:'names',length:12}},
  60:{points:{type:'patternPoints'},positions:{type:'angles',minLength:10},orbs:{type:'patternOrbs'},modern:studyOptional({type:'enum',values:[true,false]}),mixed:studyOptional({type:'enum',values:[true,false]})},
  26:{A:{type:'points',length:31},B:{type:'points',length:31},limit:studyNumber(0,180)},
  52:{positions:{type:'points',length:31},J:studyNumber(),T:studyNumber(),ageH:studyNumber(0,2,true),harmOrigin:studyNumber(0,2,true),status:studyComparisonFields.birthTimeStatus,factor:studyOptional(studyNumber(0,10000))},
  40:{...studyChartFields,orb:studyNumber(0,180),selected:{type:'selection'},minorIds:eventStudyFields.minorIds,
      stations:studyOptional({type:'enum',values:[false,true]})},
  68:{cases:{type:'profiles'},findName:studyOptional({type:'text'}),findPlanet:studyOptional(studyNumber(0,30,true)),
      findSign:studyOptional(studyNumber(0,12,true)),findHouse:studyOptional(studyNumber(0,12,true))},
  70:{J:transitStudyFields.start,tolerance:studyNumber(0,Infinity)},
  71:{J:transitStudyFields.start,candidateJ:studyOptional(transitStudyFields.start),lat:studyBirthFields.lat,lon:studyBirthFields.lon,
      engine:studySkyFields.engine,node:studySkyFields.node,birthTimeStatus:studyComparisonFields.birthTimeStatus,
      method:studyOptional(studyNumber(0,2,true)),mode:studyOptional(studyNumber(0,2,true)),key:studyOptional(studyNumber(0,1,true)),
      target:studyOptional(studyNumber(0,11,true)),prom:studyOptional(studyNumber(0,11,true)),aspects:studyOptional(studyNumber(0,1,true)),
      sense:studyOptional(studyNumber(0,2,true)),limit:studyOptional({type:'enum',values:[60,90,120]})},
  21:{...studyChartFields,...studySolarFields},
  23:studyChartFields,
  24:{...studyChartFields,age:studyOptional(studyNumber())},
  25:{...studyChartFields,age:studyOptional(studyNumber()),minorMonth:studyOptional({type:'enum',values:[true,false]})},
  37:{...studyChartFields,...studySolarFields},
  61:{...studyChartFields,frame:studyNumber(-180,180,true),step:studyNumber(0,3,true),orb:studyNumber(0,180)},
  66:{...studyChartFields,panes:{type:'numbers',length:4,min:0,max:6,integer:true},
      year:studyOptional(studySolarFields.year),birthDate:studyOptional(studySolarFields.birthDate)},
  63:{...studyBirthFields,birthTimeStatus:studyComparisonFields.birthTimeStatus,widthMinutes:{type:'enum',values:[15,30,60,120]},
      stepMinutes:{type:'enum',values:[1,2,5,10,.5,.25]},body:studyNumber(0,16,true)},
  69:{...studyBirthFields,preview:studyOptional({type:'rectPreview'}),events:studyOptional({type:'rectEvents'}),
      orb:studyOptional(studyNumber(0,180)),
      widthMinutes:studyOptional({type:'enum',values:[10,30,60,120]}),stepSeconds:studyOptional({type:'enum',values:[15,30,60,120,300,1]}),
      method:studyOptional(studyNumber(0,7,true)),axisRule:studyOptional(studyNumber(0,4,true)),angleRule:studyOptional(studyNumber(0,2,true))},
  47:{...contactStudyFields,J:transitStudyFields.start,method:studyOptional(studyNumber(0,2,true)),
      birthTimeStatus:studyComparisonFields.birthTimeStatus,natal:{type:'points',length:31}},
  48:{...eventStudyFields,rate:{type:'enum',values:[1,4,8,24]},scale:{type:'enum',values:[360,90,45,22.5]}},
  67:contactStudyFields,
  19:transitStudyFields,
  20:{...transitStudyFields,natal:{type:'points',length:31},birthTimeStatus:studyComparisonFields.birthTimeStatus,
      targetHouses:studyOptional({type:'enum',values:[true,false]})},
  8:studyComparisonFields,9:studyComparisonFields,
  38:{positions:{type:'points'},left:{type:'indices'},right:studyOptional({type:'indices'}),angles:{type:'numbers',minLength:1,min:0,max:180},orb:studyNumber(0,180)},
  39:{...studySkyFields,start:studyNumber(),count:studyNumber(1,366,true),ids:{type:'indices'}},
  5:{sun:studyAngle,moon:studyAngle,illumination:studyOptional(studyNumber(0,1))},
  6:{positions:{type:'points',length:31},names:{type:'names',length:31},sect:{type:'enum',values:[0,1,null]}},
  16:{positions:{type:'angles',minLength:2},asc:studyAngle,model:studyOptional({type:'enum',values:[0,1]})},
  36:{rahu:{type:'nullableAngle'},asc:studyOptional({type:'nullableAngle'})},
  75:{positions:{type:'points',minLength:11},known:{type:'enum',values:[true,false]},med:{type:'geometryOrbs',min:0,max:5}},
  4:{declinations:{type:'numbers',min:-90,max:90},indices:{type:'indices'},names:{type:'names'},limit:studyNumber(0,90),orb:studyNumber(0,180)},
  44:{eq:{type:'equatorial'},gst:studyAngle,lat:{type:'latitude'},lon:studyNumber(-180,180),visible:studyOptional({type:'enum',values:[true,false]})},
  50:{A:{type:'points',minLength:30},B:{type:'points',minLength:30},model:studyOptional({type:'enum',values:[0,1,2]})},
  59:{left:{type:'points'},right:studyOptional({type:'points'}),indices:{type:'indices'},angles:{type:'numbers',minLength:1,min:0,max:180},orb:studyNumber(0,180)},
  10:{dc:{type:"declinations"}},
  14:{position:studyAngle,sect:studyNumber(0,1,true),mode:studyOptional(studyNumber(0,3,true)),weights:{type:"numbers",length:5,min:0,max:99,integer:true}},
  15:{receiver:studyNumber(0,6,true),visitor:studyAngle,sect:{type:"enum",values:[0,1,null]}},
  30:{J:studyNumber(),moon:studyAngle,T:studyNumber(),unit:{type:"enum",values:[365.25,365.2422,360,365.2425]},picks:studyOptional({type:"numbers",min:0,max:9,integer:true,maxLength:5}),fraction:studyOptional({type:"fraction"})},
  33:{positions:{type:"angles",length:8},occupancy:studyOptional(studyNumber(0,1,true))},
  35:{positions:studySeven,rahu:studyOptional(studyAngle),mode:studyOptional(studyNumber(0,1,true))},
  72:{a:{type:"equatorial"},b:{type:"equatorial"},gst:studyAngle},
  3:{positions:{type:'angles',minLength:10}},
  22:{positions:studyAngles,progressedSun:studyAngle},
  27:{positions:{type:'points',minLength:11}},
  28:{positions:studyAngles,division:{type:'enum',values:[1,2,3,4,5,6,7,8,9,10,11,12,16,20,24,27,30,40,45,60]},d60:studyOptional(studyNumber(0,1,true))},
  29:{positions:studyAngles},
  32:{body:studyNumber(0,6,true),sign:studyNumber(0,11,true)},
  34:{positions:studySeven,asc:studyAngle,mc:studyAngle},
  53:{lat:{type:'latitude'},lon:studyNumber(-180,180)},
  64:{J:studyNumber(),T:studyNumber()},
  65:{J:studyNumber(),T:studyNumber(),sense:studyOptional(studyNumber(0,1,true)),key:studyOptional(studyNumber(0,2,true)),custom:studyOptional(studyNumber())}
});
function studyContract(id){const rules=studyContracts[id];return Number.isInteger(id)&&rules?JSON.parse(JSON.stringify(rules,(k,v)=>typeof v==='number'&&!Number.isFinite(v)?undefined:v)):null;}
function studyContractIds(){return Object.keys(studyContracts).map(Number);}
function studyValidValue(v,r){switch(r.type){
 case 'nullableLord':return v===null||studyValidValue(v,studyNumber(0,6,true));
 case 'nullableOrb':return v===null||studyValidValue(v,studyNumber(0,15));
 case 'temperRows':return Array.isArray(v)&&v.length<=200&&Array.from(v).every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>['id','quality','weight'].includes(k))&&typeof x.id==='string'&&x.id.length>0&&(x.weight===undefined||studyValidValue(x.weight,studyNumber(0,1000,true)))&&(x.quality===null||Array.isArray(x.quality)&&x.quality.length===2&&Array.from(x.quality).every(n=>[-1,0,1].includes(n))))&&new Set(v.map(x=>x.id)).size===v.length;
 case 'dialPoints':return Array.isArray(v)&&v.length>0&&v.length<=200&&Array.from(v).every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===2&&typeof x.id==='string'&&x.id.length>0&&studyValidValue(x.x,studyAngle))&&new Set(v.map(x=>x.id)).size===v.length;
 case 'formulaSources':return Array.isArray(v)&&v.length===2&&Array.isArray(v[0])&&Array.isArray(v[1])&&v[0].length===v[1].length&&v[0].every(n=>typeof n==='string')&&v[1].every(x=>x===null||Number.isFinite(x));
 case 'formulaRows':return Array.isArray(v)&&v.length<=100&&v.every(x=>x&&Object.keys(x).length===2&&typeof x.name==='string'&&(x.x===null||Number.isFinite(x.x)));
 case 'matrixRows':return Array.isArray(v)&&v.length>0&&v.every(x=>x&&Object.keys(x).length===2&&typeof x.id==='string'&&Array.isArray(x.auto)&&x.auto.length===7&&x.auto.every(n=>n===null||Number.isInteger(n)&&n>=0&&n<=999))&&new Set(v.map(x=>x.id)).size===v.length;
 case 'matrixEdits':return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(n=>Number.isInteger(n)&&n>=0&&n<=999);
 case 'fraction' :return v===null||Number.isFinite(v)&&v>=0&&v<1;case 'indices':return Array.isArray(v)&&v.length>0&&new Set(v).size===v.length&&Array.from(v).every(i=>Number.isSafeInteger(i)&&i>=0);
 case 'nullableNumbers':return Array.isArray(v)&&v.length===r.length&&Array.from(v).every(x=>x===null||Number.isFinite(x));
 case 'patternPoints':return Array.isArray(v)&&v.length<=40&&Array.from(v).every(x=>x&&Object.keys(x).length===3&&Number.isSafeInteger(x.i)&&x.i>=0&&Number.isSafeInteger(x.track)&&x.track>=0&&studyValidValue(x.x,studyAngle))&&new Set(v.map(x=>x.track+':'+x.i)).size===v.length;
 case 'patternOrbs':return studyValidValue(v,studyNumber(0,15))||!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===R40_ANGLES.length&&R40_ANGLES.every(a=>studyValidValue(v[a],studyNumber(0,15)));
 case 'text':return typeof v==='string';
 case 'profiles':return validArchiveCases(v);
 case 'selection':return Array.isArray(v)&&(!v.length||studyValidValue(v,{type:'indices'}));
 case 'civilDate':return studyDateValid(v);
 case 'rectPreview':return !!v&&Number.isFinite(v.start)&&Number.isFinite(v.end)&&v.end>=v.start&&v.end-v.start<=366.01&&!!v.rule&&validRectEvents([{j:v.start,w:1,rule:v.rule}]);
 case 'rectEvents':return validRectEvents(v);
 case 'nullableAngle':return v===null||studyValidValue(v,studyAngle);
 case 'geometryOrbs':return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&
   ['aspect','midpoint'].every(k=>Object.hasOwn(v,k)&&studyValidValue(v[k],studyNumber(r.min,r.max)));
 case 'names':return Array.isArray(v)&&(r.length===undefined||v.length===r.length)&&Array.from(v).every(n=>typeof n==='string');
 case 'points':return Array.isArray(v)&&(r.length===undefined||v.length===r.length)&&v.length>=(r.minLength||1)&&Array.from(v).every(x=>x===null||studyValidValue(x,studyAngle));
 case 'numbers':return Array.isArray(v)&&v.length>=(r.minLength||0)&&(r.length===undefined||v.length===r.length)&&(r.maxLength===undefined||v.length<=r.maxLength)&&Array.from(v).every(x=>studyValidValue(x,{...r,type:'number'}));case 'equatorial':return Array.isArray(v)&&v.length===2&&studyValidValue(v[0],studyAngle)&&Number.isFinite(v[1])&&Math.abs(v[1])<90;case 'declinations':return Array.isArray(v)&&Array.from(v).every(x=>Array.isArray(x)&&x.length===2&&Number.isInteger(x[0])&&x[0]>=0&&Number.isFinite(x[1])&&Math.abs(x[1])<=90)&&new Set(v.map(x=>x[0])).size===v.length;case 'number':return Number.isFinite(v)&&v>=r.min&&v<=r.max&&(!r.integer||Number.isInteger(v));case 'angle':return Number.isFinite(v)&&v>=0&&v<360;case 'angles':return Array.isArray(v)&&v.length>=(r.minLength||1)&&(r.length===undefined||v.length===r.length)&&Array.from(v).every(x=>studyValidValue(x,studyAngle));case 'enum':return r.values.includes(v);case 'latitude':return Number.isFinite(v)&&Math.abs(v)<90;default:return false;}}
function studyExecute(request,service){return finishStudySteps(studySteps(request,service));}
function* studySteps(request,service){
 const fail=(id,code,message,field)=>({success:false,module:id,data:null,warnings:[],errors:[{code,message,...(field?{field}:{})}]});
 if(!request||typeof request!=='object'||Array.isArray(request))return fail(null,'INVALID_REQUEST','Request must be an object');
 const id=request.module;if(!studyRoute(id))return fail(null,'INVALID_MODULE','Unknown module');
 const rules=studyContracts[id];if(!rules)return fail(id,'CONTRACT_PENDING','Strict contract not yet available');
 const input=request.input;if(!input||typeof input!=='object'||Array.isArray(input))return fail(id,'INVALID_INPUT','Input must be an object');
 for(const key of Object.keys(input))if(!Object.hasOwn(rules,key))return fail(id,'UNKNOWN_FIELD','Unknown input field',key);
 for(const [key,rule] of Object.entries(rules)){if(!Object.hasOwn(input,key)){if(rule.optional)continue;return fail(id,'REQUIRED_FIELD','Required input field',key);}if(!studyValidValue(input[key],rule))return fail(id,'INVALID_FIELD','Invalid input value',key);}
 if([21,23,24,25,37,61,66].includes(id)){
   if(id===66&&input.panes.includes(5)){
     for(const field of ['year','birthDate'])if(!Object.hasOwn(input,field))return fail(id,'REQUIRED_FIELD','Required solar return field',field);
   }
   const returns=[21,23,37].includes(id)||(id===66&&input.panes.some(i=>i>=5));
   if(typeof service?.chart!=='function'||(returns&&typeof service?.point!=='function'))return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 }
 if([1,2,41].includes(id)&&input.ten.some(i=>i>9))return fail(id,'INVALID_FIELD','Invalid planet index','ten');
 if([1,2,41].includes(id)&&typeof service?.stars!=='function')return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if(id===49&&(input.i2===input.j||input.approach&&input.angle===null||input.topicGate&&!input.topic))return fail(id,"INVALID_FIELD","Invalid election options");
 if(id===49&&typeof service?.election!=="function")return fail(id,"EPHEMERIS_REQUIRED","Efemeris servisi gerekli");
 if(id===62&&(input.to<=input.from||input.to-input.from>93||input.ids.some(i=>i===1||i>9)))return fail(id,"INVALID_FIELD","Invalid lunar calendar interval or bodies");
 if([42,62].includes(id)&&typeof service?.withPoints!=="function")return fail(id,"EPHEMERIS_REQUIRED","Efemeris servisi gerekli");
 if(id===18&&(input.to<=input.from||input.to-input.from>366*4))return fail(id,'INVALID_FIELD','Invalid eclipse interval','to');
 if([18,57,58].includes(id)&&typeof service?.[id===18?'localEclipses':id===57?'rise':'planetaryHours']!=='function')return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if([54,55,56].includes(id)&&['engine','z','node'].some(k=>Object.hasOwn(input,k))){
   for(const k of ['engine','z','node'])if(!Object.hasOwn(input,k))return fail(id,'REQUIRED_FIELD','Required ephemeris setting',k);
   if(typeof service?.withPoints!=='function')return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 }
 if(id===54&&(input.positions[input.rplanet??3]==null))return fail(id,'INVALID_FIELD','Missing natal body','positions');
 if([55,56].includes(id)&&(input.phaseR??0)===0&&input.positions.slice(0,2).some(x=>x===null))return fail(id,'INVALID_FIELD','Missing natal phase','positions');
 if(id===17&&(input.focusIndex>=input.list.length||input.list.some(p=>p.x>=input.d)))return fail(id,'INVALID_FIELD','Invalid dial focus or position');
 if(id===12&&(((input.lord??null)===null)!==((input.lordMode??'unselected')==='unselected')||input.example&&input.method==='C'))return fail(id,'INVALID_FIELD','Invalid temperament options');
 if(id===7&&input.editing>=input.rows.length)return fail(id,'INVALID_FIELD','Editing index outside rows','editing');
 if(id===13&&Object.keys(input.edits??{}).some(k=>!input.rows.some(r=>Array.from({length:7},(_,i)=>r.id+'_'+i).includes(k))))return fail(id,'INVALID_FIELD','Unknown matrix edit','edits');
 if(id===43&&(!tlDateParts(input.birthDate)||input.T<input.J||input.T-input.J>700*366||input.lots[0]===null||input.lots[input.kind??0]===null))return fail(id,'INVALID_FIELD','Invalid time lord dates or lots');
 if(id===51&&typeof service?.chart!=='function')return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if(id===27&&input.positions[10]===null)return fail(id,'INVALID_FIELD','Missing north node','positions');
 if(id===52&&input.ageH===0&&!(input.factor>0))return fail(id,'INVALID_FIELD','Positive harmonic factor required','factor');
 if(id===40&&input.selected.some(i=>i>=6+(input.minorIds?.length??0)))return fail(id,'INVALID_FIELD','Unknown minor body','selected');
 if(id===71&&birthTimeUncertain(input.birthTimeStatus)&&input.candidateJ===undefined)return fail(id,'TIME_UNCERTAIN','Kesin doğum saati gerekli');
 if(id===70&&typeof service?.kernelRows!=='function')return fail(id,'KERNEL_REQUIRED','SPK dosyası gerekli');
 if(([40,68].includes(id)&&typeof service?.chart!=='function')||
    (id===40&&!service?.withPoints&&(typeof service?.point!=='function'||(input.selected.some(i=>i>=6)&&typeof service?.minor!=='function')))||
    (id===71&&['directionFrame','directionPoint'].some(k=>typeof service?.[k]!=='function')))return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if(id===69){
   if(input.preview){
     if(input.preview.start<input.J||Object.keys(input).some(k=>k!=='preview'&&!Object.hasOwn(studyBirthFields,k)))return fail(id,'INVALID_FIELD','Invalid preview request','preview');
   }else{
     for(const key of ['events','orb','widthMinutes','stepSeconds'])if(!Object.hasOwn(input,key))return fail(id,'REQUIRED_FIELD','Required input field',key);
   }
 }
 if([47,48,67].includes(id)){
   const size=17+(input.minorIds?.length??0);
   if(input.movers.some(i=>i>=size))return fail(id,'INVALID_FIELD','Unknown mover','movers');
   if(input.targets?.some(i=>i>=(id===47?31:size)))return fail(id,'INVALID_FIELD','Unknown target','targets');
   if(typeof service?.withPoints!=='function'&&(typeof service?.point!=='function'||
      ((input.movers.some(i=>i>=17)||(id===67&&input.targets.some(i=>i>=17)))&&typeof service.minor!=='function')))
      return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 }
 if(id===38&&[...input.left,...(input.right??[])].some(i=>i>=input.positions.length))return fail(id,'INVALID_FIELD','Index outside positions','positions');
 if(id===39&&input.ids.some(i=>i>16))return fail(id,'INVALID_FIELD','Unsupported body','ids');
 if((id===69&&['axes','point','aries','hypothetical'].some(key=>typeof service?.[key]!=='function'))||([8,9,63].includes(id)&&typeof service?.chart!=='function')||([19,20,39].includes(id)&&typeof service?.point!=='function'))return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if(id===16&&input.model===1&&input.positions.length<7)return fail(id,'INVALID_FIELD','Seven classical positions required','positions');
 if(id===75&&input.known&&input.positions.length<31)return fail(id,'INVALID_FIELD','ASC and MC slots required','positions');
 if(id===4||id===59){
   const arrays=id===4?[input.declinations,input.names]:[input.left,input.right??input.left];
   if(input.indices.some(i=>arrays.some(a=>i>=a.length)))return fail(id,'INVALID_FIELD','Index outside input arrays','indices');
 }
 if(id===50&&input.A.length!==input.B.length)return fail(id,'INVALID_FIELD','Chart lengths must match','B');
 if(id===35&&input.mode===1&&!Object.hasOwn(input,'rahu'))return fail(id,'REQUIRED_FIELD','Rahu required','rahu');
 if(id===30&&(input.T<input.J||input.T-input.J>700*366))return fail(id,'INVALID_FIELD','Target date outside supported interval','T');
 if(id===65&&input.key===2&&!Object.hasOwn(input,'custom'))return fail(id,'REQUIRED_FIELD','Custom key required','custom');
 try{const data=id===49?service.election(input):[42,62].includes(id)?service.withPoints(input.T??input.from,input.engine,input,read=>studyCalculate(id,{...input,read})): [1,2,41].includes(id)?service.stars(id,input):id===18?service.localEclipses(input):id===57?{time:service.rise(input)}:id===58?{current:service.planetaryHours(input)}:id===69?(yield* rectStudySteps(input,service)):id===11?elementContractData(input):[54,55,56].includes(id)?(input.engine===undefined?returnPlanContractData(id,input):service.withPoints(input.J,input.engine,input,read=>returnEventContractData(id,input,read))):studyCalculate(id,id===17?{...input,focus:input.list[input.focusIndex]}:id===7?{args:[input.expression,input.sources,input.rows,input.editing]}:id===26?{...input,home:(x,base)=>houseIndex(x,base)??'—'}:id===51?{...input,coords:(lat,lon,j)=>{const raw=service.chart(j,input.engine,{lat,lon,h:input.h,z:input.z,node:input.node});if(!Array.isArray(raw)||raw.length!==31)throw Error('Invalid chart result');return raw.map(p=>uValid(p?.[0])?p[0]:null);}}:id===31?{...input,labels:{name:i=>input.planetNames[i],signs:input.signNames}}:input,service);if(data==null)return fail(id,'NO_RESULT','Calculation returned no result');if([40,47,48,67].includes(id))return {success:true,module:id,...data,errors:[]};
 if(id===19||id===20)return {success:true,module:id,data:{events:data.events},warnings:data.warnings,errors:[]};
 return {success:true,module:id,data,warnings:[],errors:[]};}catch(e){return fail(id,'CALCULATION_ERROR',String(e.message||e));}
}

function stationNumericalWindow(read,hit,from,to){
  const band=1e-7,sign=hit.retro?1:-1;
  const safe=t=>{try{const v=read(t);return Number.isFinite(v)?v:null;}catch{return null;}};
  const v=safe(hit.t);
  if(v===null||Math.abs(v)>band)return null;
  const edge=(side,wanted)=>{
    for(const sec of [1,2,4,8,16,32,64,128,256]){
      const t=hit.t+side*sec/86400,checks=[0,2,4].map(k=>t+side*k/86400);
      // Do not infer a direction from missing samples or outside the requested interval.
      if(checks.some(x=>x<from||x>=to))continue;
      const values=checks.map(safe);
      if(values.some(x=>x===null))return null;
      if(values.every(x=>wanted*x>band))return t;
    }
    return null;
  };
  const lower=edge(-1,sign),upper=edge(1,-sign);
  if(lower===null||upper===null||!(lower<hit.t&&hit.t<upper))return null;
  return {lower,upper,kind:"numerical-window"};
}

function qualifiedMotionStationsCore(read,from,to,step=.25,i=null,e,blocked=false){
  if(blocked)return {events:[],missing:true,reason:"Moshier gerçek düğüm hassas durağan taramasına uygun değil."};
  const scan=motionStations(read,from,to,step);
  if(e!==1||i!==9)return scan;
  const events=[];
  let missing=scan.missing;
  for(const h of scan.events){
    const interval=stationNumericalWindow(read,h,from,to);
    if(!interval){missing=true;continue;}
    events.push({...h,window:interval});
  }
  return {events,missing,reason:missing?"Durağan geçiş aralığı doğrulanamadı.":""};
}

// R72: original civil calendar and timezone functions, independent of UI.
function jd(d, t2, z) {
  let a2 = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(d), b = /^(\d\d):(\d\d)(?::(\d\d))?$/.exec(t2), c = /^([+-])(\d\d):(\d\d)(?::(\d\d))?$/.exec(z);
  if (!a2 || !b || !c || b[1] > 23 || b[2] > 59 || b[3] > 59 || c[2] > 14 || c[3] > 59 || +c[4] > 59 || +c[2] === 14 && (+c[3] || +c[4]))
    throw Error("gg.aa.yyyy, ss:dd:ss ve ±ss:dd[:ss] biçimlerini kontrol edin.");
  let u = Date.UTC(+a2[3], a2[2] - 1, +a2[1], +b[1], +b[2], +(b[3] || 0));
  if (new Date(u).toISOString().slice(0, 10) !== [a2[3], a2[2], a2[1]].join("-") || a2[3] < 1801 || a2[3] > 2398)
    throw Error("Geçerli tarih aralığı 1801–2398.");
  return 24405875e-1 + (u / 6e4 - (c[1] == "-" ? -1 : 1) * (60 * c[2] + +c[3] + Number(c[4] || 0) / 60)) / 1440;
}
var stampUTC = (j) => {
  let d = new Date(Math.round((j - 24405875e-1) * 86400) * 1e3).toISOString();
  return d.slice(0, 10).split("-").reverse().join(".") + " " + d.slice(11, 19);
};
function zoneOffsetAt(ms, zone) {
  const formatter = new Intl.DateTimeFormat("en-GB", {timeZone:zone, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23"});
  const v = Object.fromEntries(formatter.formatToParts(ms).map(a=>[a.type,a.value]));
  return Date.UTC(+v.year,+v.month-1,+v.day,+v.hour,+v.minute,+v.second)-ms;
}
function offsetLabel(ms) {
  const s=Math.abs(ms)/1000, p=n=>String(n).padStart(2,"0");
  return (ms<0?"-":"+")+p(Math.floor(s/3600))+":"+p(Math.floor(s/60)%60)+(s%60?":"+p(s%60):"");
}
function timezoneChoices(d,t,zone) {
  const wall=Math.round((jd(d,t,"+00:00")-2440587.5)*86400)*1000;
  const offsets=[...new Set([-48,-24,-12,0,12,24,48].map(h=>zoneOffsetAt(wall+h*3600000,zone)))];
  return offsets.filter(n=>zoneOffsetAt(wall-n,zone)===n).sort((a,b)=>b-a).map(offsetLabel);
}
function timezoneAt(d,t,zone) {
  const choices=timezoneChoices(d,t,zone);
  if(!choices.length) throw Error("Atlanan yerel saat; geçerli bir saat seçin.");
  if(choices.length!==1) throw Error("Çakışan yerel saat; UTC seçenekleri: "+choices.join(" / "));
  return choices[0];
}
function rectLocal(j, zone, fixedOffset) {
  const ms=Math.round((j-2440587.5)*86400)*1000;
  const offset=zone?zoneOffsetAt(ms,zone):Math.round(fixedOffset*86400)*1000;
  return stampUTC(j+offset/86400000)+" UTC"+offsetLabel(offset);
}

function uranianExactContacts(rows, movers, d, from, to, step=1/8) {
  if(![22.5,45,90,360].includes(d)||!Number.isFinite(from)||!Number.isFinite(to)||!(to>from)||!Number.isFinite(step)||step<=0) throw Error('Geçersiz tarama');
  
  const targets=new Map(), events=[], missing=[];
  for(const r of rows) {
    if(!uValid(r.mid)){missing.push({name:r.n,error:'Geçersiz natal orta nokta'});continue;}
    for(const a of uAxisTargets(r.mid,d)){if(!targets.has(a))targets.set(a,new Set());targets.get(a).add(r.n);}
  }
  const samples=Math.ceil((to-from)/Math.min(step/64,1/64))+1;
  const work=samples*targets.size*movers.length;
  if(samples*movers.length>500000||work>250000000)
    return {events:[],missing:[{name:'Tarama',error:'İş yükü sınırı: süreyi kısaltın, odağı/orbu veya hareketli gösterge seçimini azaltın. Kısmi sonuç üretilmedi.'}]};
  for(const mover of movers){
    if(!targets.size)break;
    try{
      const found=crossings(mover.read,[...targets.keys()],from,to,step);
      const staged=[];
      for(const hit of found){
        const v=mover.read(hit.t);
        if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1]))throw Error('Kesin temas konumu veya hızı eksik');
        if(Math.abs(uGap(v[0],hit.angle,360))>1e-6)throw Error('Kesin temas kalıntısı 0,000001° sınırını aştı');
        const speed=v[1], direction=Math.abs(speed)<=1e-7?'Durağan':speed>0?'Direkt':'Retrograd';
        for(const n of targets.get(hit.angle)) staged.push({t:hit.t,angle:hit.angle,mover:mover.n,target:n,speed,direction});
      }
      events.push(...staged);
    }catch(e){missing.push({name:mover.n,error:String(e.message||e)});}
  }
  return {events:events.sort((a,b)=>a.t-b.t),missing};
}
function uranianScanConfig(cfg,T){
  const offset=Number(cfg.uxOffset??0),days=Number(cfg.uxDays??7);
  if(!Number.isFinite(T)||!Number.isInteger(offset)||Math.abs(offset)>36500||!Number.isInteger(days)||days<1||days>366) throw Error('Tarama: başlangıç farkı ±36500 gün, süre 1–366 gün olmalı.');
  const ids=Array.from({length:11},(_,i)=>i).filter(i=>cfg['uxP'+i]!==0);
  return {from:T+offset,to:T+offset+days,ids};
}
function uranianScanBodies(ids,settings,labels,baseIds,custom){
  const out=ids.map(i=>({i,n:labels[i],asteroid:false})),seen=new Set();
  for(const k of uranianAsteroidSelection(settings,Math.max(0,labels.length-11))){
    const i=k+11,id=baseIds[k]??custom[k-baseIds.length]?.id;
    if(!Number.isInteger(id)||seen.has(id))continue;
    seen.add(id);out.push({i,n:'Asteroid '+id+' · '+labels[i],asteroid:true});
  }
  if(settings.uh!==false) ["Cupido","Hades","Zeus","Kronos","Apollon","Admetos","Vulkanus","Poseidon"].forEach((n,i)=>out.push({i,n:"Uranyen · "+n,hypothetical:true}));
  return out;
}
function uranianSolarMover(natal, sun, J, readSun) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  return t=>{
    if(!valid(natal)||!valid(sun)||!Number.isFinite(J)||!Number.isFinite(t))return null;
    const v=readSun(J+(t-J)/365.2422);
    if(!v||!valid(v[0])||!Number.isFinite(v[1]))return null;
    return [uNorm(natal+solarArcSigned(sun,v[0])),v[1]/365.2422];
  };
}
function uranianProgressMover(J, readPoint) {
  return t=>{
    if(!Number.isFinite(J)||!Number.isFinite(t))return null;
    const v=readPoint(J+(t-J)/365.2422);
    if(!v||!Number.isFinite(v[0])||v[0]<0||v[0]>=360||!Number.isFinite(v[1]))return null;
    return [v[0],v[1]/365.2422];
  };
}
function uranianCombinedRows(groups){
  return groups.flatMap(g=>g.events.map(e=>({...e,method:g.method}))).sort((a,b)=>a.t-b.t);
}
function uranianContactPhase(gap,speed,d){
  if(!Number.isFinite(gap)||!Number.isFinite(speed))return 'Belirsiz';
  if(Math.abs(gap)<=1e-8)return 'Kesin';
  if(Math.abs(Math.abs(gap)-d/2)<=1e-8)return 'Belirsiz';
  if(Math.abs(speed)<=1e-7)return 'Durağan';
  return gap*speed<0?'Yaklaşan':'Uzaklaşan';
}

// Explicit ephemeris port, with the existing precision and minor-body policies.
function createUranianScanReader(service,settings,engine,minorIds=[],custom=[]){
  if(!service||['point','minor','hypothetical'].some(k=>typeof service[k]!=='function')||![0,1].includes(engine)||!settings)throw new TypeError('Invalid scan provider');
  const context={...settings}, ids=minorIds.slice(), extras=custom.map(x=>x.id);
  return (j,b)=>{
    if(!Number.isFinite(j)||!b||!Number.isInteger(b.i)||b.i<0)return null;
    if(b.hypothetical)return service.hypothetical(j,b.i,engine,context);
    if(engine===1&&b.i===10&&context.node==='Gerçek')return null;
    if(b.i<17)return service.point(j,b.i,engine,context);
    if(!b.asteroid)return null;
    const id=ids[b.i-17]??extras[b.i-17-ids.length];
    return Number.isInteger(id)?service.minor(j,id,context):null;
  };
}

// Shared request orchestration; the numerical crossing algorithm is unchanged.
function uranianScanRequest(request, service){
  try{
    const {method,rows,bodies,scale,from,to,natalDay,natal,settings,engine,minorIds=[],custom=[]}=request;
    if(!['Transit','Solar Arc','Sekonder progresyon'].includes(method)||!Array.isArray(rows)||!Array.isArray(bodies)||!bodies.every(b=>b&&Number.isInteger(b.i)&&typeof b.n==='string')|| (method!=='Transit'&&!Number.isFinite(natalDay))||(method==='Solar Arc'&&!Array.isArray(natal)))throw Error('Geçersiz tarama isteği');
    const read=createUranianScanReader(service,settings,engine,minorIds,custom),cache=new Map();
    const sun=j=>{if(!cache.has(j))cache.set(j,read(j,{i:0}));return cache.get(j);};
    const movers=bodies.map(b=>({n:b.n,read:method==='Transit'?j=>read(j,b):method==='Sekonder progresyon'?uranianProgressMover(natalDay,j=>read(j,b)):uranianSolarMover(b.asteroid||b.hypothetical?read(natalDay,b)?.[0]:engine===1&&b.i===10&&settings.node==='Gerçek'?null:natal[b.i],natal[0],natalDay,sun)}));
    const data=uranianExactContacts(rows,movers,scale,from,to,method==='Transit'?1/8:1);
    return {success:true,data,warnings:data.missing,errors:[]};
  }catch(e){return {success:false,data:null,warnings:[],errors:[{code:'SCAN_FAILED',message:String(e.message||e)}]};}
}

// Shared batch result boundary; individual failures remain isolated.
function uranianScanBatch(scans, common, service){
  return scans.map(scan=>uranianScanRequest({...scan,...common},service));
}
function uranianScanDisplayResult(method,result){
  return result.success?result.data:{events:[],missing:result.errors.map(e=>({name:method,error:e.message}))};
}

function uranianPhaseData({rows,scale:d,orb,transitDay:T,natalDay:J,bodies,settings,engine,minorIds=[],custom=[]},service){
  const readPoint=createUranianScanReader(service,settings,engine,minorIds,custom),out=[],missing=[];
  const sun=readPoint(J,{i:0})?.[0];
  for(const b of bodies){
    const read=j=>readPoint(j,b);
    const natal=read(J)?.[0];
    for(const [method,v] of [['Transit',read(T)],['Solar Arc',uranianSolarMover(natal,sun,J,j=>readPoint(j,{i:0}))(T)],['Sekonder progresyon',uranianProgressMover(J,read)(T)]]){
      if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1])){missing.push(method+' / '+b.n);continue;}
      for(const r of rows){const g=uGap(v[0],r.mid,d);if(Math.abs(g)<=orb+1e-10)out.push({method,n:b.n,target:r.n,g,speed:v[1],phase:uranianContactPhase(g,v[1],d)});}
    }
  }
  out.sort((a,b)=>Math.abs(a.g)-Math.abs(b.g));
  return {out,missing};
}

// Module orchestration: Julian days and explicit settings, no UI state.
function uranianModuleRequest(request,service){
  try{
    const {engine,settings,preferences={},names,glyph=[],colors=[],minorIds=[],custom=[],minorNames=[],lotNames=[],lotValues=[],dial=90,orb=1,focus,view={},pictureKind=0,pictureFilter=0,scans=[]}=request;
    const resolveDay=(day,civil)=>{
      if(civil==null)return day;
      if(day!=null)throw Error('Julian gün ve yerel tarih birlikte verilemez');
      const {date,time,offset,zone}=civil;
      if(offset!=null&&zone!=null&&!timezoneChoices(date,time,zone).includes(offset))throw Error('UTC farkı saat dilimiyle uyumsuz');
      return jd(date,time,offset??(zone?timezoneAt(date,time,zone):undefined));
    };
    const natalDay=resolveDay(request.natalDay,request.natalCivil),transitDay=resolveDay(request.transitDay,request.transitCivil);
    if(![natalDay,transitDay,orb].every(Number.isFinite)||orb<0||orb>5||!uDial(dial)||!Array.isArray(names)||names.length<31||!Array.isArray(scans))throw Error('Geçersiz modül isteği');
    const chartCache=new Map();
    const read=j=>{if(!chartCache.has(j))chartCache.set(j,service.chart(j,engine,settings).map(v=>v?.[0]));return chartCache.get(j).slice();};
    const natal=read(natalDay),transit=read(transitDay),progressed=read(natalDay+(transitDay-natalDay)/365.2422);
    const providers=uranianIndicatorProviders(service,settings,engine,minorIds,custom);
    const minorVals=minorNames.map((_,i)=>providers.minorPoint(natalDay,17+i)?.[0]);
    let N=lotNames,X=lotValues;
    if(request.calculateLots===true){
      if(lotNames.length||lotValues.length)throw Error('Hazır ve hesaplanan noktalar birlikte verilemez');
      N=names.slice(0,31);X=natal.slice(0,31);
      const sect=request.uncertainBirth!==false?null:request.sect??service.sect?.(natalDay,engine,settings)??null;
      appendStandardLots(N,X,sect);
      const sources=formulaSourceData(N,X,names,transit.map(x=>[x]),minorIds,i=>providers.minorPoint(natalDay,i));
      for(const v of evaluateList(request.formulas??[],...sources)){N.push(v.name);X.push(v.x);}
    }
    const base=uranianPreparedData({natal,transit,natalDay,transitDay,lotNames:N,lotValues:X,minorNames,minorVals,settings:preferences,names,glyph,colors},providers,{focus,dial,orb,nodeBlocked:engine===1&&settings.node==='Gerçek',uncertainBirth:request.uncertainBirth!==false});
    const {points,prepared,hits,safe}=base;
    if(!prepared.q)throw Error('Geçerli natal konum yok');
    const {list,q,trans,rows}=prepared;
    const extraOptions={cfg:preferences,names,builtNames:minorNames.slice(0,minorIds.length),userBodies:custom};
    const layers=uranianPreparedTimedLayers(natal,progressed,natalDay,transitDay,extraOptions,providers);
    const exact=uranianScanBatch(scans,{rows:safe.exactHits,scale:dial,natalDay,natal,settings,engine,minorIds,custom},service);
    return {success:true,data:{natal,transit,progressed,lotNames:N,lotValues:X,layers,points,rows,hits,personal:uranianPersonalPoints(natal,transit,providers.aries(natalDay),providers.aries(transitDay)),pictures:uranianPictureData(list,q,trans,dial,orb,pictureKind,pictureFilter,request.pictureTransit===true),combined:uranianCombinedAxisData(hits,layers,dial,orb),dial:uranianPreparedDial(base,dial,view,providers.minorId),exact},warnings:[...safe.unsafeNames].map(name=>({code:'UNSAFE_TARGET',name})),errors:[]};
  }catch(e){return {success:false,data:null,warnings:[],errors:[{code:'MODULE_FAILED',message:String(e.message||e)}]};}
}

function uranianPreparedData(input,providers,{focus,dial,orb,nodeBlocked,uncertainBirth}){
  const points=uranianIndicatorData(input,providers);
  const prepared=uranianNatalTargets(points,focus,dial,orb);
  const hits=prepared.rows.filter(r=>Math.abs(r.gap)<=orb+1e-10);
  const safe=prepared.q?uranianSafeTargets(points,prepared.q,hits,{nodeBlocked,uncertainBirth,labels:input.names}):null;
  return {points,prepared,hits,safe};
}

// R154: shared drawing boundary for prepared data.
function uranianPreparedDial(base,dial,view={},minorId=()=>null){
  const {list,q}=base.prepared;
  if(!q)throw Error("Geçerli natal konum yok");
  return renderUranianDial({d:dial,list,q,hits:base.hits,uv:view,minorId});
}

function uranianPreparedTimedLayers(natal,progressed,natalDay,transitDay,options,providers){
  const progressDay=natalDay+(transitDay-natalDay)/365.2422;
  return uranianTimedLayers(natal,progressed,options.names,uranianRelationshipIndicators(natalDay,options,providers),uranianRelationshipIndicators(progressDay,options,providers));
}

// One explicit request for dial phase and enabled exact scans.
function uranianDialScans({common,preferences,transitDay,orb,scanNames,scanIds},service){
  const bodiesFor=c=>uranianScanBodies(c.ids,preferences,scanNames,scanIds,common.custom||[]);
  const phaseConfig=uranianScanConfig({...preferences,uxOffset:0,uxDays:1},transitDay);
  const phase=uranianPhaseData({...common,bodies:bodiesFor(phaseConfig),transitDay,orb},service);
  const methods=[['Transit','uxRun'],['Solar Arc','uxSolar'],['Sekonder progresyon','uxProgress']].filter(([,key])=>preferences[key]===1).map(([method])=>method);
  if(!methods.length)return {phase,groups:[],error:null};
  let c;try{c=uranianScanConfig(preferences,transitDay)}catch(e){return {phase,groups:[],error:e.message};}
  const scans=methods.map(method=>({method,from:c.from,to:c.to,bodies:bodiesFor(c)}));
  const results=uranianScanBatch(scans,common,service);
  return {phase,groups:results.map((r,i)=>({method:methods[i],...uranianScanDisplayResult(methods[i],r)})),error:null};
}

// R53: DOM-free chart contract. All chart data and view options are explicit.
const chartEngine = Object.freeze({
  version: 76,
  uranianDialScans, uranianScanBatch, uranianScanDisplayResult, uranianPreparedTimedLayers, uranianPreparedDial, uranianPictureData, uranianPreparedData, uranianModuleRequest, uranianCombinedAxisData, uranianAxisRequest, uranianPersonalPoints, uranianIndicatorProviders, uranianIndicatorData, uranianNatalTargets, uranianSafeTargets, motionStations, uranianPhaseData, uranianScanRequest, createUranianScanReader, uranianExactContacts, uranianScanConfig, uranianScanBodies, uranianSolarMover, uranianProgressMover, uranianCombinedRows, uranianContactPhase, qualifiedMotionStationsCore,
  uranianMidpointData, uranianPictureRows,
  readKernel, compareKernel,
  contractVersion: 1, studyContract, studyContractIds, studyExecute, studySteps,
  r34Varga, r34Nak, r34Vimshottari, r38Yoga, r35GrahaDrishti, r35RashiDrishti, r35Ashtakavarga, r35StrengthParts, r38Karaka, r40Patterns, r29ChartTypes,
  localEclipses, dailyEphemerisRows, tlProfections, tlFirdaria, tlZRRoot, tlZRLevels,
  astroMapData, r33Horizontal, r33Lines, r33Parans, r33Distance, r33Destination,
  starCatalogNames, starStudyList, starStudyData, r33Separation,
  studyMenuData, studySearchRows, studyRoute, studyRouteFromHash, studyLaunchPlan, studyCalculate, studyCalculationIds,
  medNatalData, medDeclinationSamples, medGeometryData, medDeclinationData, medDialSvg, medGraphSamples, medGraphSvg,
  medFoodRows, medFoodData, medLibraryData, medSearchRows,
  elementPieG, elementStateCore, elementResultH, elementTallyF, elementQualityData, medTemperScore,
  get temperament(){return Object.freeze(medLillyR)}, get temperamentTransfer(){return medTransfer20.transfer}, get temperamentInterpretation(){return Object.freeze(medInterpret52)},
  calcExpression, evaluateList, formulaSourceData, formulaStoreData, formulaPreviewData,
  sectFromAltitude, prenatalLunarPhase, syzygyPhaseAlias, lotDisplayIndices, lotSolarArcRows, lotSectCore, appendStandardLots,
  classicalHousePoints, classicalAccidentalV, classicalContactsW, classicalRelationsY, classicalLordCandidateU, classicalMatrixTotals, classicalDefaultBonus, classicalWinners, classicalRulerPoints,
  r31ElectionScan, r31CivilDay, r31Weekday, r31Rise, r31SolarDay, r31HourEngine, r31Lunar, r31ExactCandidates, r31MoonCalendar, r31DignityAt, r31HouseInfo, r31TopicState, r31AltitudeCore, classicalTriplicity, classicalDignities, classicalWeights, classicalDignityScore,
  r30Dignities, r30Reception, r30Timeline, r30Horary, r30MoonOrbs, r29VocCalendar, r29VocState, r29Pairs,
  r32Model, r32Eq, r32Axes, r32Arc, r32Projection, relocationCoordinates, relocationView, horarySolarRows,
  secondaryProgressDate, progressionDatePlan, tertiaryProgressDate, symbolicDirectionArc,
  solarArcSigned, solarArcShift,
  returnSearchPlan, solarLunarReturn, harmonicChartData, lunarPhaseEvents, prenatalPhaseOrder, planetReturnEvents, planetReturnRows, prenatalPhaseRows, chartPairRows, comparisonSession, comparisonMinorEntries, comparisonExtendRing,
  comparisonProfileLayer, comparisonProfiles, comparisonMainLayers, comparisonLayers, comparisonRows, comparisonSelection,
  chartRingOrder,
  davisonInputs, compositeChart, relationshipAspects, relationshipSynastryData, relationshipDavisonData,
  contactDialRender, contactGraphRender, contactIds, contactCheck, contactTargets, contactHit, contactAxisLabel, contactCosmogramRows, contactPersonalRows, contactTransitRows, contactSolarArc, contactSolarData, contactCosmogramData, contactGraphSamples, contactGraphSegments, contactGraphMovingPoint, contactMidpointPairs, contactJointPairs, contactBirthTimeFilter,
  uranianRelationshipIndicators, uranianTimedLayers, uranianExtraPointsCore, uranianAriesCore,
  uranianCrossPictures, relationshipAxisKind, uranianLayerMatches,
  relationshipTimeFlagsCore, relationshipExactData, contactTransitData, contactTransitResult,
  relationshipHouseRows, relationshipMinorData, relationshipForecastData, relationshipExactMovers, relationshipForecastRows, relationshipExactRowsCore, relationshipExtraTargets, relationshipExtraScanCore, relationshipExtraExactData, relationshipCompositeExtras, compositeProgressMover, compositeForecastMoversCore, relationshipMinorRows,
  chartHighlight, chartScrubStart, chartScrubFinish, uranianPointAction,
  createIndicatorCatalog, shortArcMidpoint,
  chartViewportCommand, chartScrubMove, uranianViewChange, chartExportPayload, prepareChartExport,
  chartPointSelection, describeChartPoint, chartExportSpec,
  restoreChartView, syncChartView, chartViewChecked, toggleChartLabels, changeChartView, resetChartView, serializeChartProfile, parseChartProfile,
  renderUranianDial,
  uranianDialXY,
  uranianDialLayout,
  uranianAsteroidSelection,
  selectNatalIndicators,
  paginateNatalIndicators,
  renderNatalIndicators,
  getViewGroups: () => viewGroups.map(([title,options])=>[title,{...options}]),
  toggleKey,
  renderPatternOverlay,
  renderProfectionOverlay,
  renderVedicWheel,
  renderPointWheel,
  renderRings: ringSvg,
  houseIndex,
  placeInHouses,
  distribute,
  minuteLabel,
  bodyLabel
});

export {chartEngine};
