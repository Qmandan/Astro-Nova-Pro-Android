// Storage adapter only. The calculation engine still reads legacy 2/4-tuples.
import {isFormulaIdentity} from './uranian-symbolism-identity.mjs';
const format='AstroNovaFormulaIdentity';
function newId(){
 const bytes=globalThis.crypto.getRandomValues(new Uint8Array(16));
 bytes[6]=(bytes[6]&15)|64; bytes[8]=(bytes[8]&63)|128;
 const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
function validRow(row){
 return Array.isArray(row)&&typeof row[0]==='string'&&
 ((row.length===2&&typeof row[1]==='string')||(row.length===4&&row.slice(1).every(Number.isInteger)));
}
function checked(records){
 if(!Array.isArray(records)||records.length>100)throw Error('Geçersiz formül kimlik listesi.');
 const seen=new Set();
 return records.map(record=>{
  if(!record||!validRow(record.row)||!isFormulaIdentity(record.id)||seen.has(record.id))throw Error('Geçersiz veya yinelenen formül kimliği.');
  seen.add(record.id);return {id:record.id,row:record.row.slice()};
 });
}
export function decodeFormulaRecords(data){
 if(Array.isArray(data))return checked(data.map(row=>({id:newId(),row})));
 if(data?.format!==format||data.version!==1)throw Error('Geçersiz formül dosyası.');
 return checked(data.records);
}
export function encodeFormulaRecords(records){
 return {format,version:1,records:checked(records)};
}
export function formulaInputs(records){return checked(records).map(v=>v.row);}
export function replaceFormula(records,index,row){
 const next=checked(records);
 if(!Number.isInteger(index)||index<0||index>next.length)throw Error('Geçersiz formül sırası.');
 next[index]={id:next[index]?.id??newId(),row};
 return checked(next);
}
export function normalizeFormulaRecords(records,validated){
 if(records.length!==validated.length)throw Error('Formül sayısı değişti.');
 return checked(records.map((v,i)=>({id:v.id,row:[validated[i].name,validated[i].expr]})));
}
