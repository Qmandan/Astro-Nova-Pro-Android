// Build the headless API from the very same sources used by the HTML bundle.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const generate=(source,target,exports)=>{
  const canonical=fs.readFileSync(path.join(root,source),'utf8');
  fs.writeFileSync(path.join(root,target),canonical+'\nexport {'+exports.join(',')+'};\n');
};
generate('src/profiles/sf-reader.js','src/api/solar-fire.mjs',['readSF','chartFiles','readSolarFireFiles','sfSearchRows','sfLifeEvents']);
generate('src/engine/archive-core.js','src/api/archive-core.mjs',['personSearchKey','personSearchMatch','scanArchive','archiveBackup','archiveRestore','archiveInsert','archiveRemove','archiveClear','sfImportRows','archiveLoad','archiveSave']);

generate('src/engine/storage-core.js','src/api/storage-core.mjs',['createStorageService','createMemoryStoragePort','createProfileStorage','createPersonalStorage','minorBackupParse','createAsyncStorageService','createAsyncPersonalStorage']);

generate('src/engine/file-core.js','src/api/file-core.mjs',['createFileService']);
