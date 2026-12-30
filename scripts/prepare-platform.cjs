const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const platform=process.argv[2];
if(!['android','ios'].includes(platform))throw Error('Expected android or ios');
const root=path.resolve(__dirname,'..');
const cli=path.join(root,'node_modules','@capacitor','cli','bin','capacitor');
function cap(...args){const r=spawnSync(process.execPath,[cli,...args],{cwd:root,stdio:'inherit'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1);}
if(!fs.existsSync(path.join(root,platform)))cap('add',platform);
cap('sync',platform);

if(platform==='android'){
 const file=path.join(root,'android/app/build.gradle');
 const code=Number(process.env.ANDROID_VERSION_CODE || (Number(process.env.GITHUB_RUN_NUMBER||1)+1));
 if(!Number.isSafeInteger(code)||code<2||code>2100000000)throw Error('Invalid Android version code');
 const gradle=fs.readFileSync(file,'utf8');
 if(!/versionCode\s+\d+/.test(gradle))throw Error('Missing versionCode');
 fs.writeFileSync(file,gradle.replace(/versionCode\s+\d+/,'versionCode '+code)
   .replace(/versionName\s+"[^"]+"/,'versionName "1.0.'+code+'"'));
 const manifest=path.join(root,'android/app/src/main/AndroidManifest.xml');
 fs.writeFileSync(manifest,fs.readFileSync(manifest,'utf8').replace('android:allowBackup="true"','android:allowBackup="false"'));
}
