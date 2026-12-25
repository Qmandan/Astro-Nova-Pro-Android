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
