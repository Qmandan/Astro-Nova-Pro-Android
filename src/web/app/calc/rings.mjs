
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
var inks = ["#193e70", "#a04a18", "#007267"];
function ringLabelOffset(cx,cy,w,h,occupied,inner,outer,center=460,z=1){
 const overlap=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+2&&Math.abs(a.y-b.y)<(a.h+b.h)/2+2;
 for(const [dx,dy] of [[0,29*z],[0,-49*z],[w/2+21*z,-10*z],[-w/2-21*z,-10*z]]){
  const a={x:cx+dx,y:cy+dy,w,h};
  const r=Math.hypot(a.x-center,a.y-center),margin=Math.hypot(w,h)/2;
  if(r-margin<inner||r+margin>outer||occupied.some(b=>overlap(a,b)))continue;
  occupied.push(a);return {dx,dy};
 }return null;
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
    const h2 = houseIndex(p2.x, base);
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
function minuteLabel(x, rounded = false) {
  const n2 = mod(x) * 60;
  return rounded ? Math.min(Math.floor(n2 / 1800) * 1800 + 1799, Math.round(n2)) : Math.floor(n2);
}

export {bodyLabel, mod, distribute, inks, ringLabelOffset, houseIndex, placeInHouses, minuteLabel};

function extendRingData(view,epoch,delta,entries,readPoint){
 const v=view.v.slice(),speed=(view.speed||[]).slice(),raw=(view.raw||[]).slice();
 for(const e of entries)if(e.j>=6){const q=Number.isFinite(epoch)?readPoint(epoch,e.j+11):null;const x=q&&Number.isFinite(q[0])&&(delta===null||Number.isFinite(delta))?(delta===null?q[0]:((q[0]+delta)%360+360)%360):null;v[e.i]=x;speed[e.i]=x===null||delta!==null?null:q[1];raw[e.i]=x===null?null:[x,speed[e.i]];}
 return {...view,v,speed,raw};
}
export {extendRingData};
