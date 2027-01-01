import assert from 'node:assert/strict';
import {makeTextPDF} from '../src/web/pro-report.mjs';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
const bytes=makeTextPDF(['2027-01-01','UTC'],[{title:'Türkçe PDF önizleme'},'İĞŞÇÖÜ ığşçöü',...Array.from({length:100},(_,i)=>'Satır '+i)]);
const original=bytes.slice();
const task=getDocument({data:bytes.slice(),isEvalSupported:false,useSystemFonts:false});
try{
 const pdf=await task.promise;
 assert.ok(pdf.numPages>1);
 for(const n of [1,pdf.numPages]){
  const page=await pdf.getPage(n),viewport=page.getViewport({scale:1});
  const canvas=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height)),ctx=canvas.getContext('2d');
  await page.render({canvasContext:ctx,viewport}).promise;
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  assert.ok(pixels.some((v,i)=>i%4!==3&&v<100));
  const content=await page.getTextContent();
  assert.ok(content.items.some(x=>x.str?.length));
 }
 assert.deepEqual(bytes,original);
}finally{await task.destroy()}
