// Page coordinates are in points from the top edge of A4.
export function layout(header,content,encode){
 const ink='0.065 0.15 0.24',teal='0.01 0.39 0.40',muted='0.26 0.35 0.42',white='1 1 1',pale='0.92 0.96 0.96'
 const pages=[]
 let page,y,section='',table,index=0
 const rect=(x,t,w,h,c)=>page.push(c+' rg '+x+' '+(842-t-h)+' '+w+' '+h+' re f')
 const text=(x,t,s,size=10,c=ink,bold=false)=>page.push('BT /F'+(bold?2:1)+' '+size+' Tf '+c+' rg '+x+' '+(842-t)+' Td <'+encode(String(s),bold)+'> Tj ET')
 function split(value,width,size){
  const parts=[]
  for(let line of String(value).split('\n')){
   while(line){
    let len=0,i=0
    for(const ch of line){
     len+=size*('ilı.:, /|'.includes(ch)?.31:'MW@%'.includes(ch)?.96:/[A-ZĞÜŞİÖÇ]/.test(ch)?.76:.59)
     if(len>width)break
     i++
    }
    if(i<line.length)i=line.lastIndexOf(' ',i)>0?line.lastIndexOf(' ',i):i
    parts.push(line.slice(0,i));line=line.slice(i).trimStart()
   }
  }
  return parts
 }
 function start(){
  page=[];pages.push(page)
  rect(0,0,595,70,ink);rect(0,70,595,3,'0.81 0.61 0.30')
  text(33,28,'ASTRO NOVA PRO',13,white,true)
  text(33,52,header[1]||'',9,white)
  text(430,28,header[0].slice(-10),10,white,true)
  text(430,52,'RAPOR TARİHİ',8,'0.67 0.84 0.83')
  rect(33,801,529,1,pale);text(33,818,'ASTRO NOVA PRO     /     Swiss Ephemeris     /     UTC',8,muted)
  y=93
 }
 function title(s){
  for(const part of split(s,525,14)){text(33,y+13,part,14,ink,true);y+=19}
  y+=5
 }
 function columns(){
  rect(33,y,529,21,teal)
  let x=39
  table.names.forEach((s,i)=>{text(x,y+14,s,8.5,white,true);x+=table.widths[i]})
  y+=21;index=0
 }
 function space(h){
  if(y+h<=790)return
  start()
  if(section)title(section+'  /  devam')
  if(table)columns()
 }
 start()
 const rowLines=(item,table)=>item.cells.map((v,i)=>split(v,table.widths[i]-12,9))
 const lineCount=lines=>Math.max(1,...lines.map(a=>a.length))
 for(const [position,item] of content.entries()){
  if(item?.title){
   section=item.title;table=null
   let firstHeight=0
   if(item.widths){
    firstHeight=21
    for(let n=1;n<=(item.keepRows||1);n++){
     const next=content[position+n]
     if(!next?.cells)break
     firstHeight+=lineCount(rowLines(next,item))*11+7
    }
   }
   const need=13+split(section,525,14).length*19+5+firstHeight
   if(y>93&&(item.newPage||y+Math.max(100,need)>790))start()
   else if(y>93)y+=13
   title(section)
   if(item.widths){table=item;columns()}
  }else if(item?.cells){
   const lines=rowLines(item,table),count=lineCount(lines)
   // Keep regular rows together. Split oversized cells only at line boundaries.
   if(index>0)space(count*11+7)
   for(let offset=0;offset<count;){
    const capacity=Math.floor((790-y-7)/11)
    if(capacity<1)throw Error('PDF başlığı tablo için yeterli alan bırakmıyor.')
    const take=Math.min(count-offset,capacity),height=take*11+7
    if(index++%2===0)rect(33,y,529,height,'0.955 0.972 0.978')
    let x=39
    lines.forEach((list,i)=>{
     list.slice(offset,offset+take).forEach((s,j)=>text(x,y+12+j*11,s,9,i===item.highlight?teal:ink,i===item.highlight))
     x+=table.widths[i]
    })
    offset+=take
    if(item.bar!=null&&offset===count)rect(39,y+height-3,Math.round(item.bar*128),2,teal)
    y+=height
    if(offset<count)space(18)
   }
  }else if(item?.metrics){
   space(58)
   item.metrics.forEach(([label,v],i)=>{
    const x=33+i*134;rect(x,y,127,49,pale);text(x+10,y+22,v,17,teal,true);text(x+10,y+39,label,8.5,ink)
   })
   y+=58
  }else{
   table=null
   for(const line of split(item,521,9.5)){space(14);text(36,y+10,line,9.5,muted);y+=14}
   y+=4
  }
 }
 return pages.map((p,i)=>{page=p;text(500,818,(i+1)+'   /   '+pages.length,9,teal,true);return p.join('\n')})
}
