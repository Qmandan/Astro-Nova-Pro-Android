const assert=require('node:assert/strict');
const fs=require('node:fs'),{deflateRawSync,inflateRawSync,crc32}=require('node:zlib');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const toArrayBuffer=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
const file=(b,name)=>({name,size:b.length,async readRange(start,length){assert.ok(start>=0&&length>=0&&start+length<=b.length);return toArrayBuffer(b.subarray(start,start+length));}});
const inflate=(bytes,limit)=>new Uint8Array(inflateRawSync(bytes,{maxOutputLength:Math.max(1,limit)}));
for(const key of ["File","Blob","DecompressionStream","window","document","localStorage"])Object.defineProperty(globalThis,key,{configurable:true,get(){throw Error("Forbidden "+key);}});
function fields(b,at,{name=Buffer.from([0xdd,0x7a,0x6d,0x69,0x72]),year=2000,day=1,month=1,lat=38.5,lon=27.25,tz=-3,hour=12,zone='EET'}={}){
  Buffer.from(name).copy(b,at);
  b.write('Test City',at+50);b.write('TR',at+70);
  b.writeFloatLE(-lon,at+90);b.writeFloatLE(lat,at+94);
  b.writeInt16LE(year,at+98);
  b[at+100]=month;b[at+101]=day;b[at+102]=hour;b[at+103]=34;b[at+104]=56;
  b.writeFloatLE(tz,at+105);b.write(zone,at+109);
}
function sf(options={},eventOptions=[]){
  const b=Buffer.alloc(86+296+119*eventOptions.length+4);
  b.writeUInt16LE(3,0);b.writeUInt32LE(1,82);b[86]=1;b[87]=1;
  fields(b,88,options);b.writeUInt32LE(eventOptions.length,86+292);
  eventOptions.forEach((e,i)=>fields(b,86+296+119*i,e));
  return b;
}
// Create ZIP central directory and local file entries; no package dependencies.
function zip(entries){
  const locals=[],central=[];let offset=0;
  for(const {name,bytes,method=0,corrupt=false} of entries){
    const n=Buffer.from(name),payload=method===8?deflateRawSync(bytes):bytes;
    const checksum=(crc32(bytes)+(corrupt?1:0))>>>0;
    const l=Buffer.alloc(30),c=Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50,0);l.writeUInt16LE(20,4);l.writeUInt16LE(2048,6);l.writeUInt16LE(method,8);
    l.writeUInt32LE(checksum,14);l.writeUInt32LE(payload.length,18);l.writeUInt32LE(bytes.length,22);l.writeUInt16LE(n.length,26);
    c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(2048,8);c.writeUInt16LE(method,10);
    c.writeUInt32LE(checksum,16);c.writeUInt32LE(payload.length,20);c.writeUInt32LE(bytes.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
    locals.push(l,n,payload);central.push(c,n);offset+=l.length+n.length+payload.length;
  }
  const cd=Buffer.concat(central),end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);
  end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...locals,cd,end]);
}
(async()=>{
  const {readSF,chartFiles,readSolarFireFiles,sfSearchRows,sfLifeEvents}=await import('../src/api/solar-fire.mjs');
  const {sfImportRows,archiveLoad,archiveSave,archiveBackup,archiveRestore}=await import('../src/api/archive-core.mjs');
  const {jd}=await import('../src/api/calendar-core.mjs');
  let checks=0;
  const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
  const throws=(fn)=>{assert.throws(fn);checks++};
  const reject=async(fn)=>{await assert.rejects(fn);checks++};
  const raw=sf({},[{name:'Later',year:2001},{name:'Earlier',year:1999},{name:'Invalid',month:13}]);
  const [row]=readSF(toArrayBuffer(raw));
  eq(row.name,'İzmir');eq(row.place,'Test City, TR');eq(row.date,'01.01.2000');
  eq(row.time,'12:34:56');eq(row.zone,'+03:00');eq(row.lon,'27.2500000');eq(row.lat,'38.5000000');
  eq(row.events.length,3);eq(row.events[2].issue,'Tarih veya saat geçersiz');
  eq(readSF(toArrayBuffer(raw),'windows-1252')[0].name,'Ýzmir');
  eq(readSF(toArrayBuffer(sf({lat:91})))[0].issue,'Koordinat veya UTC hatası');
  eq(readSF(toArrayBuffer(sf({zone:'LAT'})))[0].issue,'Görünür yerel zaman');
  eq(readSF(toArrayBuffer(sf({year:1800})))[0].issue,'Tarih aralık dışında');
  throws(()=>readSF(toArrayBuffer(raw.subarray(0,raw.length-1))));
  const version=Buffer.from(raw);version[0]=2;throws(()=>readSF(toArrayBuffer(version)));
  const special=Buffer.from(raw);special[86]=2;eq(readSF(toArrayBuffer(special))[0].issue,'Özel kayıt türü');
  eq(readSF(toArrayBuffer(Buffer.concat([raw,Buffer.from([13,10])])))[0],row);
  const archive=file(zip([{name:'folder/Stored.SFcht',bytes:raw},{name:'Deflated.sfcht',bytes:raw,method:8},
    {name:'Bad.sfcht',bytes:raw,corrupt:true},{name:'note.txt',bytes:Buffer.from('ignored')}]),'charts.zip');
  const entries=await chartFiles(archive,inflate);
  eq(entries.map(e=>e.name),['Stored.SFcht','Deflated.sfcht','Bad.sfcht']);
  eq(Buffer.from(await entries[0].arrayBuffer()),raw);eq(Buffer.from(await entries[1].arrayBuffer()),raw);
  await reject(()=>entries[2].arrayBuffer());
  await reject(()=>chartFiles(file(zip([{name:'note.txt',bytes:raw}]),'none.zip')));
  const result=await readSolarFireFiles([file(raw,'direct.sfcht'),archive,file(Buffer.alloc(4),'broken.sfcht')], 'windows-1254',inflate);
  eq(result.found.map(r=>r.file),['direct.sfcht','Stored.SFcht','Deflated.sfcht']);
  eq(result.bad,['Bad.sfcht','broken.sfcht']);
  eq(sfSearchRows(result.found,'izmir').length,3);eq(sfSearchRows(result.found,'  stored  ')[0].file,'Stored.SFcht');
  eq(sfSearchRows(result.found,'01.01.2000').length,3);eq(sfSearchRows(result.found,'nonexistent'),[]);
  const birth=jd(row.date,row.time,row.zone);
  eq(sfLifeEvents(row.events,birth,jd),[{j:jd('01.01.2001','12:34:56','+03:00'),what:'Later',when:'01.01.2001',clock:'12:34:56',offset:'+03:00',w:1}]);
  const base={date:'01.01.2000',time:'12:00',zone:'+00:00',lat:'0',lon:'0',place:'Test',transit:'01.01.2026',tt:'12:00',tz:'+00:00',engine:'Swiss',h:'Placidus',node:'Gerçek',z:'Tropikal',birthTimeStatus:'Biliniyor'};
  const imported=sfImportRows(result.found,base,[],jd);
  eq(imported.rows.length,1);eq(imported.skipped,2);eq(imported.rows[0].name,'İzmir');
  eq(imported.rows[0].p.engine,'Swiss');eq(imported.rows[0].p.zone,'+03:00');
  const storage={};archiveSave(storage,imported.rows);eq(archiveLoad(storage),imported.rows);
  const backup=archiveBackup(archiveLoad(storage));
  const restored=archiveRestore(backup,{keys:Object.keys(base),allowed:(k,v)=>v===base[k],birthTimeStatus:v=>v,jd,snap:()=>({})});
  eq(restored[0].p,imported.rows[0].p);eq(restored[0].name,imported.rows[0].name);
  eq(sfImportRows(result.found,base,restored,jd).skipped,3);
  const source=fs.readFileSync(path.join(root,'src/profiles/sf-reader.js'),'utf8');
  const api=fs.readFileSync(path.join(root,'src/api/solar-fire.mjs'),'utf8');
  eq(api,source+'\nexport {readSF,chartFiles,readSolarFireFiles,sfSearchRows,sfLifeEvents};\n');
  const ui=fs.readFileSync(path.join(root,'src/ui/app-part-3873-r52-4.js'),'utf8');
  for(const call of ['readSolarFireFiles(Array.from(files,browserSolarFile),enc,browserInflateRaw)','sfSearchRows(all,','sfLifeEvents(v.events,dates[0],jd)','sfImportRows(rows,']){eq(ui.includes(call),true)}
  console.log('R79: '+checks+' checks passed (synthetic SFcht / ZIP / archive round trip)');
})().catch(error=>{console.error(error);process.exitCode=1});
