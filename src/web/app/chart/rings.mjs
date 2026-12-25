import {mod} from '../calc/rings.mjs';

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

export {axisMarker, zodiacDegreeRuler, houseRim};

import {pointTag} from '../calc/point-layout.mjs';
import {bodyLabel, minuteLabel} from '../calc/rings.mjs';
import {esc} from '../calc/shared-helpers.mjs';
export function renderFocusLabel({name,x,house,rounded,signs}) {
  return '<circle r="98" fill="#f5fafc" stroke="#7f9bab"/><text y="-34" fill="#13584e" font-size="21">' + esc(pointTag(name)) + '</text><text y="7" font-size="27" font-weight="bold" fill="#103459">' + bodyLabel(minuteLabel(x, rounded), signs, {}) + '</text><text y="44" fill="#315371" font-size="22">' + (house ? house + ". ev" : "—") + "</text>";
}

export function renderElementPieSlices(values,colors){
 const total=values.reduce((a,b)=>a+b,0);let angle=-Math.PI/2;const point=a=>[80+70*Math.cos(a),80+70*Math.sin(a)].map(x=>x.toFixed(5)).join(' ');
 const slices=total?values.map((v,i)=>{if(!v)return '';const start=angle;angle+=2*Math.PI*v/total;return v===total?'<circle cx="80" cy="80" r="70" fill="'+colors[i]+'"/>':'<path fill="'+colors[i]+'" d="M80 80 L'+point(start)+' A70 70 0 '+(v/total>0.5?1:0)+' 1 '+point(angle)+' Z"/>';}).join(''):'<circle cx="80" cy="80" r="70" fill="none" stroke="#888" stroke-width="2"/>';
 return slices;
}

import {uValid,uNorm} from "../calc/midpoints.mjs";
export function renderContactCosmogram(A,B,personNames,names,bodyLabels){
 const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30], colors=['#2563eb','#c2410c'];
 const xy=(d,r)=>[180+r*Math.sin(d*Math.PI/45),180-r*Math.cos(d*Math.PI/45)];
 const line=(a,b,color,w=1)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${w}"/>`;
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}"/>`;
 let svg='<svg viewBox="0 0 360 360" role="img" aria-label="Ebertin 90 derece iki kişi kadranı" style="width:100%;max-width:520px;height:auto;color:inherit">';
 for(const r of [140,108,76])svg+=circle(180,180,r,'currentColor');
 for(let d=0;d<90;d++){svg+=line(xy(d,d%5===0?131:136),xy(d,140),'currentColor');if(d%15===0){const [x,y]=xy(d,154);svg+=`<text x="${x}" y="${y}" fill="currentColor" font-size="10" text-anchor="middle" dominant-baseline="middle">${d}°</text>`;}}
 const rows=[];
 for(const [side,v] of [A,B].entries())for(const i of ids){if(!uValid(v[i]))continue;const d=uNorm(v[i],90),r=side===0?108:76;const [x,y]=xy(d,r);svg+=line(xy(d,r-7),xy(d,r+7),colors[side],2)+`<circle cx="${x}" cy="${y}" r="3" fill="${colors[side]}"><title>${esc(personNames[side])} · ${esc(String(names[i]))}</title></circle>`;const m=Math.round(d*60)%5400;rows.push([esc(personNames[side]),bodyLabels[i],Math.floor(m/60)+'° '+String(m%60).padStart(2,'0')+'′']);}
 svg+='<text x="180" y="175" fill="currentColor" text-anchor="middle" font-size="13">90°</text><text x="180" y="193" fill="currentColor" text-anchor="middle" font-size="10">Contact Cosmogram</text></svg>';
 return {svg,rows};
}

import {uMidpointGeometry} from "../calc/midpoints.mjs";
export function renderContactGraph(A,B,days,mode,segments,ids,personNames,names){
 const X=d=>55+d/days*650,Y=y=>250-y/45*220;
 let svg='<svg viewBox="0 0 740 285" role="img" aria-label="45 derece grafik efemeris" style="width:100%;height:auto">';
 const line=(x,y,u,v,c,w=1,opacity=1)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" opacity="${opacity}"/>`;
 for(let y=0;y<=45;y+=5){svg+=line(55,Y(y),705,Y(y),'currentColor',.5,.35)+`<text x="48" y="${Y(y)+4}" text-anchor="end" fill="currentColor" font-size="11">${y}°</text>`;}
 for(let d=0;d<=days;d+=days/6){svg+=line(X(d),30,X(d),250,'currentColor',.5,.3)+`<text x="${X(d)}" y="268" text-anchor="middle" fill="currentColor" font-size="10">+${d}g</text>`;}
 
 for(const [side,v] of [A,B].entries()){const color=side?'#c2410c':'#2563eb',pts=ids.filter(j=>uValid(v[j]));const target=(x,label)=>{const y=((x%45)+45)%45;svg+=`<g><title>${esc(personNames[side])} · ${esc(label)}</title>`+line(55,Y(y),705,Y(y),color,.7,.45)+'</g>';};for(const j of pts)target(v[j],String(names[j]));if(mode===1)for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const j=pts[a],k=pts[b];target(uMidpointGeometry(v[j],v[k],45).base,names[j]+' / '+names[k]);}}
 for(const [d,y,e,z] of segments)svg+=line(X(d),Y(y),X(e),Y(z),'#16834b',2);
 return svg+'</svg>';
}
