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
