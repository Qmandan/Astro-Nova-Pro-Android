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
