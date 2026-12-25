// Platform-neutral file port. Selection and persistence belong to adapters.
function createFileService(port){
 if(!port||typeof port.read!=='function'||typeof port.write!=='function')throw TypeError('Invalid file port');
 async function readBytes(ref,maxBytes){
  if(!Number.isSafeInteger(maxBytes)||maxBytes<0)throw RangeError('Invalid limit');
  const bytes=await port.read(ref,maxBytes);
  if(!(bytes instanceof Uint8Array))throw TypeError('Invalid file bytes');
  if(bytes.byteLength>maxBytes)throw RangeError('Dosya çok büyük');
  return bytes;
 }
 async function writeBytes(filename,bytes,mime='application/octet-stream'){
  if(typeof filename!=='string'||!filename||/[\\/\x00]/.test(filename)||!(bytes instanceof Uint8Array)||typeof mime!=='string'||!mime)throw TypeError('Invalid file payload');
  return port.write({filename,mime,bytes});
 }
 return Object.freeze({readBytes,writeBytes,
 async readText(ref,maxBytes){return new TextDecoder('utf-8').decode(await readBytes(ref,maxBytes));},
 async writeText(filename,content,mime='application/json'){
  if(typeof filename!=='string'||!filename||/[\\/\x00]/.test(filename)||typeof content!=='string')throw TypeError('Invalid file payload');
  return writeBytes(filename,new TextEncoder().encode(content),mime);
 }
 });
}

export {createFileService};
