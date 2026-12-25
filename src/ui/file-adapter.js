const browserFileService=createFileService({
 async read(file,maxBytes){if(!file||file.size>maxBytes)throw RangeError('Dosya çok büyük');return new Uint8Array(await file.arrayBuffer());},
 async write({filename,mime,bytes}){downloadChartPayload({filename,mime,content:bytes});}
});

// Browser-specific random access and bounded raw DEFLATE provider.
function browserSolarFile(file){return {name:file.name,size:file.size,async readRange(start,length){if(!Number.isSafeInteger(start)||!Number.isSafeInteger(length)||start<0||length<0||start+length>file.size)throw RangeError('ZIP aralığı');return file.slice(start,start+length).arrayBuffer();}};}
async function browserInflateRaw(bytes,limit){
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
 const out=new Uint8Array(limit);let at=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(at+value.length>limit)throw RangeError('ZIP sınırı');out.set(value,at);at+=value.length;}}finally{await reader.cancel();reader.releaseLock();}
 if(at!==limit)throw Error('Boyut uyuşmuyor');return out;
}
