const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'native-www');
fs.rmSync(out, {recursive:true,force:true});
fs.cpSync(path.join(root,'www'),out,{recursive:true});
// Native assets are installed with the app; no PWA cache or network update is required.
fs.writeFileSync(path.join(out,'pwa.js'), `(()=>{const s=document.getElementById('offlineStatus');if(s){s.dataset.state='ready';s.textContent='Çevrimdışı uygulama · Güncellemeler uygulama paketiyle yüklenir.';}})();\n`);
console.log('Native web assets prepared.');
