// Report serialization accepts explicit data, never screen elements.
function reportRows({title,settings,orb,tables=[]}){
 if(!Array.isArray(settings)||!Array.isArray(tables)||tables.some(t=>!Array.isArray(t)||t.some(r=>!Array.isArray(r))))throw TypeError('Invalid report data');
 return [[title],settings.slice(),['Orb',orb],...tables.flatMap(t=>[[],...t.map(r=>r.slice())])];
}
function reportCsv(rows,{audit=false}={}){
 if(!Array.isArray(rows)||rows.some(r=>!Array.isArray(r)))throw TypeError('Invalid report rows');
 return '\uFEFF'+rows.map(r=>r.map(x=>audit?(typeof x==='number'?String(x).replace('.',','):x??''):'"'+String(x).replace(/^\s*[=+@-]/,v=>"'"+v).replaceAll('"','""')+'"').join(';')).join('\r\n');
}
function reportWorkbook(data,writer){
 if(!writer?.utils||typeof writer.write!=='function')throw TypeError('Invalid workbook provider');
 const {title,settings,orb,notes=[],tables=[]}=data;
 reportRows({title,settings,orb,tables:tables.map(t=>t.rows)});
 const u=writer.utils,w=u.book_new();
 u.book_append_sheet(w,u.aoa_to_sheet([[title],settings,['Orb',orb],...notes.map(n=>[n])]),'Ayarlar');
 tables.forEach((t,i)=>{const s=u.aoa_to_sheet(t.rows);if(t.widths)s['!cols']=t.widths.map(wch=>({wch}));for(const [cell,f] of Object.entries(t.formulas||{})){if(!s[cell])s[cell]={t:'n',v:0};s[cell].f=f;}u.book_append_sheet(w,s,t.title||'Tablo '+(i+1));});
 return new Uint8Array(writer.write(w,{bookType:'xlsx',type:'array'}));
}
// Minimal OOXML writer: stored ZIP entries, no browser or external library.
function reportXlsx(data){
 const enc=new TextEncoder(), xml=v=>String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main', rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships', pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const sheets=[{title:'Ayarlar',rows:[[data.title],data.settings,['Orb',data.orb],...(data.notes||[]).map(n=>[n])]},...(data.tables||[])];
 reportRows({...data,tables:sheets.slice(1).map(t=>t.rows)});
 const files={}, names=new Set(), col=n=>{let s='';for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s;};
 const titles=sheets.map((s,i)=>{let base=String(s.title||'Tablo '+i).replace(/[\\/?*\[\]:]/g,'_').replace(/^'+|'+$/g,'').slice(0,31)||'Tablo',name=base,k=1;while(names.has(name.toLowerCase())){const suffix=' '+(++k);name=base.slice(0,31-suffix.length)+suffix;}names.add(name.toLowerCase());return name;});
 sheets.forEach((s,i)=>{const rows=s.rows.map((r,j)=>'<row r="'+(j+1)+'">'+r.map((v,k)=>{const a=col(k)+(j+1),f=s.formulas?.[a];return f!==undefined?`<c r="${a}"><f>${xml(f)}</f></c>`:typeof v==='number'&&Number.isFinite(v)?`<c r="${a}"><v>${v}</v></c>`:v==null?'':`<c r="${a}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;}).join('')+'</row>').join('');const widths=s.widths?.length?'<cols>'+s.widths.map((w,k)=>`<col min="${k+1}" max="${k+1}" width="${Number.isFinite(w)&&w>0?Math.min(w,255):22}" customWidth="1"/>`).join('')+'</cols>':'';files[`xl/worksheets/sheet${i+1}.xml`]=`<worksheet xmlns="${ns}">${widths}<sheetData>${rows}</sheetData></worksheet>`;});
 files['xl/workbook.xml']=`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets>${titles.map((n,i)=>`<sheet name="${xml(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`;
 files['xl/_rels/workbook.xml.rels']=`<Relationships xmlns="${pkg}">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${rel}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}</Relationships>`;
 files['_rels/.rels']=`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
 files['[Content_Types].xml']=`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`;
 const parts=[],central=[];let offset=0,cs=0;const header=n=>{const b=new Uint8Array(n),d=new DataView(b.buffer);return [b,(p,v)=>d.setUint16(p,v,true),(p,v)=>d.setUint32(p,v,true)];};
 for(const [name,value] of Object.entries(files)){const n=enc.encode(name),b=enc.encode(value);let crc=-1;for(const x of b){crc^=x;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}crc=(~crc)>>>0;const [h,u,v]=header(30);v(0,0x04034b50);u(4,20);u(12,33);v(14,crc);v(18,b.length);v(22,b.length);u(26,n.length);parts.push(h,n,b);const [c,a,z]=header(46);z(0,0x02014b50);a(4,20);a(6,20);a(14,33);z(16,crc);z(20,b.length);z(24,b.length);a(28,n.length);z(42,offset);central.push(c,n);cs+=c.length+n.length;offset+=h.length+n.length+b.length;}
 const [end,u,v]=header(22);v(0,0x06054b50);u(8,central.length/2);u(10,central.length/2);v(12,cs);v(16,offset);const out=new Uint8Array(offset+cs+22);let p=0;for(const b of [...parts,...central,end]){out.set(b,p);p+=b.length;}return out;
}
// Figuris report consumes the same numerical matrix as the screen.
function reportFiguris({rows,matrix,planets,columns,point,pointScores,houses,dignities}){
 if(!Array.isArray(rows)||planets.length!==7||matrix.values.length!==rows.length||matrix.totals.length!==7||matrix.values.some(r=>r.length!==7))throw TypeError('Invalid Figuris matrix');
 const total=matrix.complete?'Toplam':'Kısmi toplam';
 const values=[['Gösterge','Konum veya saat',...planets],...rows.map((r,i)=>[r.name,r.position||'',...matrix.values[i]]),[total,'',...matrix.totals]];
 const formulas=Object.fromEntries(Array.from('CDEFGHI',c=>[c+values.length,`SUM(${c}2:${c}${values.length-1})`]));
 const tables=[{title:'Almuten Figuris',rows:values,widths:[25,24,...planets.map(()=>13)],formulas}];
 if(point){tables.push({title:'Nokta',rows:[columns,point]},{title:'Nokta puanları',rows:[planets,pointScores]});}
 tables.push({title:'Evler',rows:[['Ev',...columns],...houses]},{title:'Asaletler',rows:[['Gösterge',...columns],...dignities]});
 return tables;
}
// Shared position table model; house resolver is the existing calculation engine.
function reportPositionData({chart,transit=null,indices,names,group=0},resolveHouse){
 if(!Array.isArray(chart)||!Array.isArray(indices)||!Array.isArray(names)||typeof resolveHouse!=='function')throw TypeError('Invalid position data');
 const base=chart.map(v=>v?.[0]);
 return {headers:[group===2?'Ev / açı':'Gök cismi',transit?'Natal':'Konum',transit?'Transit':'Hız °/g'],rows:indices.map(i=>{
  if(!Number.isInteger(i)||i<0||i>=names.length)throw RangeError('Invalid position index');
  const longitude=Number.isFinite(chart[i]?.[0])?chart[i][0]:null,speed=Number.isFinite(chart[i]?.[1])?chart[i][1]:null;
  return {index:i,name:names[i],longitude,speed,house:i<17&&longitude!==null?resolveHouse(longitude,base):null,retrograde:speed!==null&&speed<0,transitLongitude:Number.isFinite(transit?.[i]?.[0])?transit[i][0]:null};
 })};
}
function reportAntisciaData(rows,names){
 if(!Array.isArray(rows)||!Array.isArray(names))throw TypeError('Invalid antiscia data');
 return {headers:['Gezegen','Konum','Antisya · 180° − λ','Kontra · −λ'],rows:rows.map(([i,x,a,b])=>({index:i,name:names[i],longitude:x,antiscia:a,contra:b}))};
}
function reportLongitudeText(x,signNames){
 if(!Number.isFinite(x))return 'Eksik';
 const n=((Math.round(x*60)%21600)+21600)%21600;
 return Math.floor(n/60)%30+'° '+String(n%60).padStart(2,'0')+'′ '+signNames[Math.floor(n/1800)];
}
// Structured table models; no UI state or markup.
function reportDeclinationData({declinations,indices,names,limit,orb}){
 const rows=indices.map(i=>({index:i,name:names[i],value:declinations[i],outside:Math.abs(declinations[i])>limit}));
 const pairs=[];
 for(const i of indices)for(const j of indices)if(j>i&&Math.abs(Math.abs(declinations[i])-Math.abs(declinations[j]))<=orb)pairs.push({i,j,type:declinations[i]*declinations[j]<0?'Kontra paralel':'Paralel',difference:Math.abs(declinations[i])-Math.abs(declinations[j])});
 return {rows,pairs,limit};
}
function reportAspectMatrix({left,right,indices,angles,orb,same=left===right},distance){
 return indices.map(i=>({index:i,cells:indices.map(j=>{
 if(left[i]==null||right[j]==null)return {status:'missing'};
 if(same&&j>=i)return {status:'hidden'};
 const sep=distance(left[i],right[j]),hit=angles.slice().sort((a,b)=>Math.abs(sep-a)-Math.abs(sep-b))[0];
 return Math.abs(hit-sep)<=orb?{status:'hit',angle:hit,difference:hit-sep,hard:[90,180,45,135].includes(hit)}:{status:'none'};
 })}));
}

function reportLotData({lots,names,indices,chart},resolveHouse,resolveContacts){
 return indices.map(i=>{const longitude=lots[i],valid=Number.isFinite(longitude);return {index:i,name:names[i],longitude:valid?longitude:null,house:valid?resolveHouse(longitude,chart):null,contacts:valid?resolveContacts(longitude,chart):null};});
}
function reportDialContacts({natal,transit,focus,period,orb},mod){
 return Array.from({length:11},(_,i)=>i).filter(i=>Number.isFinite(transit[i])&&Number.isFinite(natal[focus])).map(i=>{const longitude=mod(transit[i],period),difference=mod(transit[i]-natal[focus]+period/2,period)-period/2;return {index:i,longitude,difference,within:Math.abs(difference)<=orb};}).sort((a,b)=>Math.abs(a.difference)-Math.abs(b.difference));
}

export {reportRows,reportCsv,reportWorkbook,reportXlsx,reportFiguris,reportPositionData,reportAntisciaData,reportLongitudeText,reportDeclinationData,reportAspectMatrix,reportLotData,reportDialContacts};
