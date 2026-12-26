import {fourAxisGeometry}
 from '../../api/four-axis.mjs';

export function renderFourAxis(
 anchor,dial,xy,clockwise
){
 const arms=fourAxisGeometry(anchor,dial);

 const color='#168b94';

 let svg='<g data-four-axis="true" pointer-events="none">';

 for(const arm of arms){
  const [x,y]=xy(arm.longitude,257);
  const [tx,ty]=xy(arm.longitude,240);

  svg+='<line data-arm="'+arm.id+'"'+
   ' x1="320" y1="320"'+
   ' x2="'+x+'" y2="'+y+'"'+
   ' stroke="'+color+'"'+
   ' stroke-width="2.5"/>';

  svg+='<circle cx="'+tx+'" cy="'+ty+'"'+
   ' r="12" fill="white"'+
   ' stroke="'+color+'"/>';

  svg+='<text x="'+tx+'" y="'+(ty+5)+'"'+
   ' text-anchor="middle"'+
   ' font-size="15" font-weight="bold"'+
   ' fill="'+color+'">'+arm.id+'</text>';
 }

 svg+='</g>';

 return svg;
}
