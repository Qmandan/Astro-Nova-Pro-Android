// Generated from canonical renderer sources; transitional compatibility API.
import {mod2, diff, pad, deg} from "./angular-format.mjs";
import {scaleName, esc, range} from "./shared-helpers.mjs";

function uGap(a,b,d=360){const r=(a-b)%d;return r>=d/2?r-d:r< -d/2?r+d:r===0?0:r;}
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

function currentMainAspects({ordinary,indicators,dial,M,A2,gap,aspectColors}){
 let s2='<g data-r40-ordinary="1">';
 const xy=(x,r2)=>[320-r2*Math.cos((dial?-x-M/4:x-A2)*2*Math.PI/M),320+r2*Math.sin((dial?-x-M/4:x-A2)*2*Math.PI/M)];
 const line=(x,r2,y,t2,c,w=1,o2=1)=>{let [u,v]=xy(x,r2),[g,h2]=xy(y,t2);s2+='<line x1="'+u+'" y1="'+v+'" x2="'+g+'" y2="'+h2+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o2+'"/>';};
 const txt=(x,r2,t2,c,size,i2='')=>{let [u,v]=xy(x,r2);s2+='<text x="'+u+'" y="'+(v+size*.33)+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'" font-weight="500" paint-order="stroke" stroke="'+(c==='white'||r2===284+gap?'none':'white')+'" stroke-width="3" data-i="'+i2+'">'+t2+'</text>';};
 const ids={0:'conjunction',60:'sextile',90:'square',120:'trine',180:'opposition'};
 for(const {x,y,angle,aspectId,defaultColor} of ordinary){
  const custom=aspectColors?.[aspectId??ids[angle]];
  const fallback=defaultColor==='#b07d2c'||defaultColor==='#8754c7'
   ?defaultColor:(angle===90||angle===180?'#d85259':'#326bd0');
  const color=typeof custom==='string'&&/^#[0-9a-f]{6}$/i.test(custom)?custom:fallback;
  line(x,126,y,126,color,1.35,.8);
 }
 s2+='</g>';
 for(const q of indicators){if(q.kind==='oob')txt(q.x,234,q.south?'G':'K','#af2440',13,q.i);else if(q.kind==='minor')line(q.x,118,q.y,118,'#b07d2c',1.2,.7);else if(q.kind==='parallel'||q.kind==='contra')line(q.x,121,q.y,121,q.kind==='parallel'?'#048878':'#9927ad',2.3,.88);else throw new TypeError('Unknown indicator');}
 return s2;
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


function renderUranianDialCore({list,q,d,clockwise,z,hits,visible,minorInfo,fourAxis=false}) {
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
  if(fourAxis){
    svg+=renderFourAxis(z,d,xy,clockwise);
  }else if (visible("focus")) ln(z, 258, z + d / 2, 258, "#d69c35", 2);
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

export const renderEngine=Object.freeze({renderRings:ringSvg,renderPointWheel,renderVedicWheel,renderPatternOverlay,renderProfectionOverlay,renderNatalIndicators,renderUranianDial,uranianDialLayout,uranianDialXY,uranianAsteroidSelection,houseIndex,chartRingOrder});

export function renderPreparedRings(input){
 if(!input.prepared||!Array.isArray(input.prepared.aspects)||!Array.isArray(input.prepared.houses)||input.prepared.houses.length!==input.layers.length)throw new TypeError('Prepared ring data required');
 for(const h of input.prepared.houses)for(const i of input.list)if(!Object.hasOwn(h,i)||!(h[i]===null||Number.isInteger(h[i])&&h[i]>=1&&h[i]<=12))throw new TypeError('Prepared house assignment required');
 if(input.sourceGlyph!==undefined)throw new TypeError('Callback not supported by data API');
 return ringSvg(input);
}

// R187: JSON-only inputs, no caller callbacks.
function requireData(value){
 if(value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value))return;
 if(typeof value!=='object'||(!Array.isArray(value)&&Object.getPrototypeOf(value)!==Object.prototype))throw new TypeError('JSON data required');
 for(const v of Object.values(value))requireData(v);
}
export function renderPreparedVedic(input){
 requireData(input);
 const {positions,asc,mc,houses,focus,signs,glyph,names,positionLabels}=input;
 if(!Array.isArray(positions)||!positions.length||positions.some(x=>!Number.isFinite(x))||names?.length!==positions.length||positionLabels?.length!==positions.length||houses?.houses?.length!==positions.length||houses?.start?.length!==12||signs?.length!==12||glyph?.length<positions.length)throw new TypeError('Prepared Vedic data required');
 const labels=new Map(positions.map((x,i)=>[x,positionLabels[i]]));
 if(positions.some((x,i)=>labels.get(x)!==positionLabels[i]))throw new TypeError('Inconsistent position labels');
 return renderVedicWheel(positions,asc,mc,houses,focus,{signs,glyph,name:i=>names[i],position:x=>labels.get(x),normalize:x=>(x%360+360)%360,escape:esc});
}
export function renderPreparedUranian(input){
 requireData(input);
 const {list,focusIndex,d,hits=[],uv={},minorIds={}}=input;
 if(![360,90,45,22.5].includes(d)||!Array.isArray(list)||!Number.isInteger(focusIndex)||!list[focusIndex]||list.some(o=>!Number.isFinite(o.x)||typeof o.n!=='string'||typeof o.sym!=='string'))throw new TypeError('Prepared dial data required');
 return renderUranianDial({d,list,q:list[focusIndex],hits,uv,minorId:i=>Object.hasOwn(minorIds,i)?minorIds[i]:null});
}

// R188: data-only overlay and point APIs.
export function renderPreparedNatal(input){
 requireData(input);
 const {points,asc,base,view={},signs,symbolIds={},houseAssignments}=input;
 if(!Array.isArray(points)||!Number.isFinite(asc)||!Array.isArray(base)||base.length<29||signs?.length!==12||points.some(p=>!(p.x===null||Number.isFinite(p.x))||typeof p.name!=='string'||typeof p.key!=='string'||typeof p.tag!=='string'))throw new TypeError('Prepared natal data required');
 if(houseAssignments!==undefined)validateHouses(houseAssignments,points.length);
 return renderNatalIndicators(houseAssignments===undefined?points:points.map((p,i)=>({...p,h:houseAssignments[i]})),asc,base,view,signs,esc,(v,i,tags,val)=>{
 if(tags===false||!Object.hasOwn(symbolIds,v.key))return "";
 const id=symbolIds[v.key];if(id!=="aries"&&(!Number.isInteger(id)||id<=0))throw new TypeError("Invalid symbol ID");
 const image=uranianSourceGlyph(id,0,val?-8:0,22,v.color,"layer"+i);
 return image?image+(val?'<text data-pointpos="" y="16" font-size="15" fill="#173655">'+val+"</text>":""):"";
 });
}
export function renderPreparedPoints(input){
 requireData(input);
 if(!Array.isArray(input.a2)||input.a2.length<30||!Array.isArray(input.items)||!Array.isArray(input.layerKeys)||input.signs?.length!==12||input.glyph?.length<11||input.colors?.length<11||!input.view)throw new TypeError('Prepared point data required');
 if(input.preparedHouses){validateHouses(input.preparedHouses.planets,11);for(const p of input.items)if(!Object.hasOwn(input.preparedHouses.items,p.key)||!validHouse(input.preparedHouses.items[p.key]))throw new TypeError("Prepared point house required");}
 const result=renderPointWheel({...input,esc});
 return {...result,active2:input.preparedHouses?result.active2.map(({h,...p})=>p):result.active2,hidden:[...result.hidden]};
}
export function renderPreparedProfection(input){
 requireData(input);
 const {keys,prof,asc,center,edge,signNames,names,rulers}=input;
 if(!Array.isArray(keys)||!Number.isFinite(asc)||!Array.isArray(center)||center.length!==2||!center.every(Number.isFinite)||!Number.isFinite(edge)||edge<9||signNames?.length!==12||rulers?.length!==12||!Array.isArray(names))throw new TypeError('Prepared profection data required');
 const xy=(x,r)=>[center[0]-r*Math.cos((x-asc)*Math.PI/180),center[1]+r*Math.sin((x-asc)*Math.PI/180)];
 return renderProfectionOverlay(new Set(keys),prof,xy,edge,{signNames,names,rulers,escape:esc});
}

// R189: explicit row indices preserve palette order across JSON serialization.
export function renderPreparedPatterns(input){
 requireData(input);
 const {state,patterns,selected,shapes=[],palette,minor}=input;
 if(!Array.isArray(state?.layers)||!state.layers.length||!Array.isArray(patterns)||!Array.isArray(selected)||!Array.isArray(shapes)||selected.some(i=>!Number.isInteger(i)||i<0||i>=patterns.length))throw new TypeError('Prepared pattern data required');
 if(palette!==undefined&&(!Array.isArray(palette)||!palette.length||palette.some(c=>!/^#[0-9a-f]{6}$/i.test(c))))throw new TypeError('Invalid palette');
 return renderPatternOverlay(state,selected.map(i=>patterns[i]),shapes,patterns,{escape:esc,palette,minor:minor===undefined?undefined:new Set(minor)});
}

function validHouse(h){return h===null||Number.isInteger(h)&&h>=1&&h<=12;}
function validateHouses(h,n){if(!Array.isArray(h)||h.length!==n||!h.every(validHouse))throw new TypeError('Prepared house assignments required');}
export function renderAssignedNatal(input){validateHouses(input.houseAssignments,input.points.length);return renderPreparedNatal(input);}
export function renderAssignedPoints(input){if(!input.preparedHouses)throw new TypeError('Prepared houses required');return renderPreparedPoints(input);}

export function renderCurrentUiRings(input){
 if(!input.prepared||input.prepared.houses.length!==input.layers.length||!Array.isArray(input.prepared.aspects))throw new TypeError('Prepared ring data required');
 for(const h of input.prepared.houses)for(const i of input.list)if(!Object.hasOwn(h,i)||!validHouse(h[i]))throw new TypeError('Prepared house required');
 if(input.sourceGlyph!==undefined)throw new TypeError('Callback not supported');
 const entries=input.minorEntries||[];
 const sourceGlyph=(i,x,y,size,k)=>{const e=entries.find(e=>e.i===i);if(!e)return '';const col=input.colors[i],img=uranianSourceGlyph(e.id,x,y,size,col,'stack'+k+'-'+i);return '<g data-minor="'+e.j+'" data-minor-ring="'+k+'" role="button" tabindex="0" aria-label="'+esc(e.n)+'"><title>'+esc(e.n)+'</title><rect x="'+(x-size/2)+'" y="'+(y-size/2)+'" width="'+size+'" height="'+size+'" fill="transparent" pointer-events="all"/>'+(img||'<text x="'+x+'" y="'+(y+size*.3)+'" text-anchor="middle" font-size="'+size*.6+'" fill="'+col+'">'+esc(input.glyph[i])+'</text>')+'</g>';};
 return currentUiRingSvg({...input,sourceGlyph});
}

export function renderCurrentMainRing(input){return currentMainPlanetRing(input);}

export function renderCurrentMainFrame(input){return currentMainFrame(input);}
export function renderCurrentMainRim(input){return currentMainRim(input);}

export function renderCurrentMainAspects(input){requireData(input);return currentMainAspects(input);}
