import assert from 'node:assert/strict';
import {makeTextPDF,saveReport} from '../src/web/pro-report.mjs';
const bytes=makeTextPDF(['2027-01-01','UTC'],['Kayıt testi']);
await assert.rejects(saveReport(new Uint8Array([1,2,3]),'test.pdf',null),/Geçersiz PDF/);
await assert.rejects(saveReport(bytes,'../test.pdf',null),/dosya adı/);
await assert.rejects(saveReport(bytes.slice(0,-10),'test.pdf',null),/Geçersiz PDF/);
const old={Capacitor:globalThis.Capacitor,FileReader:globalThis.FileReader,alert:globalThis.alert,confirm:globalThis.confirm};
let calls=[],alerts=[],mode='ok';
globalThis.FileReader=class{async readAsDataURL(blob){this.result='data:application/pdf;base64,'+Buffer.from(await blob.arrayBuffer()).toString('base64');this.onload()}};
globalThis.alert=x=>alerts.push(x);globalThis.confirm=()=>true;
globalThis.Capacitor={getPlatform:()=> 'android',Plugins:{ScanPdf:{async save(args){calls.push(args);if(mode==='folder'&&!args.chooseFolder)throw Object.assign(Error('Klasör'),{code:'CHOOSE_FOLDER'});return {bytes:mode==='bad'?1:bytes.length,folder:'Downloads',name:args.filename}}}}};
try{
 await saveReport(bytes,'test.pdf',null);assert.deepEqual(Buffer.from(calls[0].content,'base64'),Buffer.from(bytes));assert.equal(alerts.length,1);
 mode='bad';await assert.rejects(saveReport(bytes,'test.pdf',null),/boyutu/);assert.equal(alerts.length,1);
 mode='folder';await saveReport(bytes,'test.pdf',null);assert.equal(calls.at(-1).chooseFolder,true);assert.equal(alerts.length,2);
}finally{Object.assign(globalThis,old)}
