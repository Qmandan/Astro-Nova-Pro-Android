function replaceRing(order, i2, k) {
  const next = chartEngine.comparisonSelection(order, i2, k, Math.max(k, ...order)+1);
  order.splice(0, order.length, ...next);
}
function ringMinorEntries(){
 return chartEngine.comparisonMinorEntries({names,builtNames,minorIds,userBodies,layerKeys});
}
function extendRing(view,epoch,delta=null){
 return chartEngine.comparisonExtendRing(view,epoch,delta,ringMinorEntries(),
   (date,id)=>ephemerisCore.minorPoint(sw,date,id,p));
}
function svgLayers(layers,list,settings){
 const entries=ringMinorEntries(), nn=names.slice(),gg=glyph.slice(),cc=colors.slice();
 for(const e of entries){nn[e.i]=esc(e.n);const st=uranianMinorStyle(e.id);gg[e.i]=st.sym;cc[e.i]=st.col;}
 const sourceGlyph=(i,x,y,size,k)=>{const e=entries.find(e=>e.i===i);if(!e)return '';const img=uranianSourceGlyph(e.id,x,y,size,cc[i],'stack'+k+'-'+i);return '<g data-minor="'+e.j+'" data-minor-ring="'+k+'" role="button" tabindex="0" aria-label="'+esc(e.n)+'"><title>'+esc(e.n)+'</title><rect x="'+(x-size/2)+'" y="'+(y-size/2)+'" width="'+size+'" height="'+size+'" fill="transparent" pointer-events="all"/>'+(img||'<text x="'+x+'" y="'+(y+size*.3)+'" text-anchor="middle" font-size="'+size*.6+'" fill="'+cc[i]+'">'+esc(gg[i])+'</text>')+'</g>';};
 list=[...new Set([...list,...entries.map(e=>e.i)])];
 return chartEngine.renderRings({layers,list:list.filter(i=>!layerKeys.includes('hide'+i)),glyph:gg,names:nn,signs,element,colors:cc,...settings,...drawOptions,sourceGlyph,view:drawOptions});
}
