import {uGap} from './midpoints.mjs';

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

export {uranianDialLabelMetrics, uranianDialXY, uranianDialLayout, uranianAsteroidSelection, uranianMinorStyle};
