// Independent personal interpretation repository. No DOM, ephemeris or chart dependencies.
import {uranianMidpointId,uranianPictureId,uranianLotId,uranianSymbolismId,isFormulaIdentity} from './uranian-symbolism-identity.mjs';
import {listPriorityIndicators} from './priority-interpretations.mjs';
import {planetSymbolism} from './planet-symbolism.mjs';
export const PERSONAL_COMMENT_KEY='anPersonalCommentsV1';
const FORMAT='AstroNovaPersonalComments', MAX_RECORDS=2000, MAX_TEXT=8000, MAX_BYTES=2000000;
const planetIds=new Set(planetSymbolism.list().map(r=>'planet:'+r.id));
const pointLabels={vertex:'Vertex','anti-vertex':'Anti-Vertex',east:'Doğu Noktası',descendant:'DSC','imum-coeli':'IC','mean-node':'Ortalama Ay Düğümü','true-node':'Gerçek Ay Düğümü','mean-apogee':'Ortalama Lilith','osculating-apogee':'Gerçek Lilith'};
const lotNames=['Şans Noktası','Ruh Noktası','Eros Noktası','Evlilik Noktası','Cesaret Noktası','Zafer Noktası','Nemesis Noktası','Zorunluluk Noktası'];
const lotIds=new Set(lotNames.map((_,i)=>uranianLotId(i)));
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function personalPairId(a,b){
 return validPersonalCommentId(a)&&validPersonalCommentId(b)&&a!==b?'pair:'+JSON.stringify([a,b].sort()):null;
}
export function validPersonalCommentId(id,depth=0){
 if(typeof id!=='string'||id.length>2048||depth>5)return false;
 if(planetIds.has(id)||lotIds.has(id)||Object.hasOwn(pointLabels,id.slice(6))&&id.startsWith('point:'))return true;
 if(/^asteroid:[1-9]\d*$/.test(id))return Number.isSafeInteger(Number(id.slice(9)));
 if(/^house-cusp:(?:[1-9]|1[0-2])$/.test(id))return true;
 if(id.startsWith('formula:'))return isFormulaIdentity(id.slice(8));
 const prefix=['pair','midpoint','antiscia','contra-antiscia','picture:sum-difference','picture:double-difference','picture:midpoint-equality','picture:midpoint-family','picture:alternate-sum'].find(p=>id.startsWith(p+':'));
 if(!prefix)return false;
 let a;try{a=JSON.parse(id.slice(prefix.length+1));}catch{return false;}
 if(!Array.isArray(a))return false;
 const valid=v=>validPersonalCommentId(v,depth+1);
 // Pair and picture IDs are reconstructed, never normalized by display label.
 if(prefix==='picture:midpoint-equality'){
  if(a.length!==2||!a.every(s=>Array.isArray(s)&&s.length===2&&s.every(valid)))return false;
  return uranianPictureId(2,a[1][0],[...a[0],a[1][1]])===id;
 }
 if(!a.every(valid))return false;
 if(prefix==='pair')return a.length===2&&a[0]!==a[1]&&'pair:'+JSON.stringify([...a].sort())===id;
 if(prefix==='midpoint')return a.length===2&&uranianMidpointId(...a)===id;
 if(prefix==='antiscia'||prefix==='contra-antiscia')return a.length===1&&/^planet:(sun|moon|mercury|venus|mars|jupiter|saturn|uranus|neptune|pluto|north-node)$/.test(a[0])&&prefix+':'+JSON.stringify(a)===id;
 const kind={'picture:sum-difference':0,'picture:double-difference':1,'picture:midpoint-family':3,'picture:alternate-sum':5}[prefix];
 return uranianPictureId(kind,a.at(-1),a.slice(0,-1))===id;
}
export function personalCommentTargets(){
 const out=listPriorityIndicators().map(r=>({id:r.id,label:r.name}));
 for(const p of planetSymbolism.list())if(!out.some(r=>r.id==='planet:'+p.id))out.push({id:'planet:'+p.id,label:p.nameTr});
 for(const [id,label] of Object.entries(pointLabels))out.push({id:'point:'+id,label});
 lotNames.forEach((label,i)=>out.push({id:uranianLotId(i),label}));
 for(let i=1;i<=12;i++)out.push({id:'house-cusp:'+i,label:i+'. ev başlangıcı'});
 for(let i=0;i<11;i++)for(const prefix of ['antiscia','contra-antiscia']){
  const p=uranianSymbolismId('base',i);out.push({id:prefix+':'+JSON.stringify([p]),label:(prefix==='antiscia'?'Antiscia · ':'Contra-antiscia · ')+(planetSymbolism.get(p.slice(7))?.nameTr??p)});
 }
 return out;
}
function checkedRecord(r){
 if(!plain(r)||!validPersonalCommentId(r.id)||typeof r.label!=='string'||!r.label.trim()||r.label.length>300||typeof r.text!=='string'||!r.text.trim()||r.text.length>MAX_TEXT)throw Error('Geçersiz kişisel yorum kaydı.');
 return {id:r.id,label:r.label.trim(),text:r.text.trim()};
}
function documentOf(entries){
 if(!Array.isArray(entries)||entries.length>MAX_RECORDS)throw Error('Kişisel yorum kayıt sınırı aşıldı.');
 const seen=new Set(),rows=entries.map(r=>{const row=checkedRecord(r);if(seen.has(row.id))throw Error('Yinelenen yorum kimliği.');seen.add(row.id);return row;});
 const doc={format:FORMAT,version:1,entries:rows};
 if(JSON.stringify(doc).length>MAX_BYTES)throw Error('Kişisel yorum arşivi çok büyük.');
 return doc;
}
export function parsePersonalCommentBackup(value){
 if(typeof value==='string'){if(value.length>MAX_BYTES*2)throw Error('Yedek çok büyük.');value=JSON.parse(value);}
 if(!plain(value)||value.format!==FORMAT||value.version!==1)throw Error('Geçersiz kişisel yorum yedeği.');
 return documentOf(value.entries);
}
export function mergePersonalCommentBackups(current,incoming,{replace=false}={}){
 const old=parsePersonalCommentBackup(current),next=parsePersonalCommentBackup(incoming),m=new Map(old.entries.map(r=>[r.id,r]));
 let added=0,updated=0,skipped=0;
 for(const r of next.entries){if(m.has(r.id)){if(!replace){skipped++;continue;}updated++;}else added++;m.set(r.id,r);}
 return {document:documentOf([...m.values()]),added,updated,skipped};
}
export function createPersonalCommentLibrary(storage){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw TypeError('Geçersiz depolama adaptörü.');
 const read=()=>{const raw=storage.getItem(PERSONAL_COMMENT_KEY);return raw===null?documentOf([]):parsePersonalCommentBackup(raw);};
 const write=doc=>storage.setItem(PERSONAL_COMMENT_KEY,JSON.stringify(doc));
 return Object.freeze({
  list:()=>read().entries,
  get:id=>read().entries.find(r=>r.id===id)??null,
  save(id,label,text){const r=checkedRecord({id,label,text}),doc=read();const entries=doc.entries.filter(v=>v.id!==id);entries.push(r);write(documentOf(entries));return r;},
  remove(id){if(!validPersonalCommentId(id))throw Error('Geçersiz yorum kimliği.');const doc=read(),entries=doc.entries.filter(r=>r.id!==id);if(entries.length===doc.entries.length)return false;write(documentOf(entries));return true;},
  export:()=>JSON.stringify(read(),null,2),
  import(value,options){const merged=mergePersonalCommentBackups(read(),value,options);write(merged.document);return {added:merged.added,updated:merged.updated,skipped:merged.skipped};}
 });
}
