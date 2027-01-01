import assert from 'node:assert/strict';
import {transitReport,transitReportData} from '../src/web/transit-report.mjs';
import {transitChartTypes,transitAspects} from '../src/api/multi-transit.mjs';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
const from=2460000,to=from+365;
const plan={charts:[{id:'1',name:'İzmir',natal:2451545}],chartTypes:transitChartTypes.map(x=>x.id),from,to,moverIds:['planet:1'],targetIds:['axis:mc'],aspectIds:transitAspects.map(x=>x.id),orbs:Object.fromEntries(transitAspects.map(a=>[a.id,1]))};
const rows=Array.from({length:365*5},(_,i)=>{const day=Math.floor(i/5),type=transitChartTypes[i%5];return {chartId:'1',chartType:type.id,chartName:'İzmir · '+type.id,moverId:'planet:1',moverName:'Ay',targetId:'axis:mc',targetName:'MC',aspectId:plan.aspectIds[0],aspectName:'Kavuşum',angle:0,orb:1,orbEntry:from+day,orbExit:from+day+0.2,exactTime:from+day+0.1,exactIndex:1,exactCount:1,phase:'Yaklaşan',motion:'Direkt'}});
const now=new Date('2027-01-01T00:00:00Z'),start=performance.now();
const [,lines]=transitReportData(plan,rows,now,null,null,[]);
assert.equal(lines.find(x=>x.metrics).metrics[0][1],1825);
assert.equal(lines.find(x=>x.metrics).metrics[1][1],1825);
const bytes=transitReport(plan,rows,now);
assert.ok(bytes.length>1000);
const task=getDocument({data:bytes.slice(),isEvalSupported:false,useSystemFonts:false});
try{const pdf=await task.promise;assert.ok(pdf.numPages>10);let items=0;for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n);const content=await page.getTextContent();assert.ok(content.items.some(x=>x.str?.trim()),'empty page '+n);items+=content.items.length;page.cleanup()}console.log(JSON.stringify({days:365,records:rows.length,pages:pdf.numPages,bytes:bytes.length,textItems:items,elapsedMs:Math.round(performance.now()-start)}))}finally{await task.destroy()}
