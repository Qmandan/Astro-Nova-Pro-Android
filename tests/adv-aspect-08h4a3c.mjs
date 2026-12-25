import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderCurrentMainAspects as draw} from '../src/api/render-engine.mjs';

const html=readFileSync('src/web/runtime.html','utf8');
const call=html.match(/s2\+=(anpRenderMainAspects\(\{ordinary,[^;]+\));/);
assert.ok(call,'Main chart render call missing');
const render=Function('anpRenderMainAspects','activeAspectPolicy','ordinary',
 'const indicators=[],dial=false,M=360,A2=0,gap=0;return '+call[1]);
const ordinary=[60,90,120,180].map(angle=>({x:0,y:angle,angle}));
const baseline=draw({ordinary,indicators:[],dial:false,M:360,A2:0,gap:0});
const strokes=svg=>Array.from(svg.matchAll(/stroke="([^"]+)"/g),m=>m[1]);
const profile={};
const chart=()=>render(draw,profile,ordinary);
assert.equal(chart(),baseline);
assert.deepEqual(strokes(chart()),['#326bd0','#d85259','#326bd0','#d85259']);
profile.aspectColors={square:'#12AbCd',sextile:'#303030',opposition:'#414141',trine:'#525252'};
assert.deepEqual(strokes(chart()),['#303030','#12AbCd','#525252','#414141']);
profile.aspectColors={square:'#123456'};
assert.deepEqual(strokes(chart()),['#326bd0','#123456','#326bd0','#d85259']);
for(const square of ['red','#112233" opacity="0','#abc',123,null]){
 profile.aspectColors={square};
 assert.equal(chart(),baseline);
}
delete profile.aspectColors;
assert.equal(chart(),baseline);
console.log('08H-4A-3C main chart colors PASS');
