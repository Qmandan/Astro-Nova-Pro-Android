function r29ProfLayers(keys,J,T,date,asc,xy,edge){
  if(!keys.has("profYear")&&!keys.has("profMonth"))return {svg:"",labels:[]};
  const prof=tlProfections(J,T,date,asc);
  return renderProfectionOverlay(keys,prof,xy,edge,{signNames,names,rulers,escape:esc});
}


