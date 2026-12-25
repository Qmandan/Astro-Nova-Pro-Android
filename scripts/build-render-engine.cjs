require('./sync-uranian-renderer.cjs')();
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sources=['rings','current-ui-rings','current-main-ring','current-main-frame','current-main-aspects','point-layout','point-renderer','vedic-wheel','pattern-renderer','profection-renderer','natal-renderer','uranian-renderer'];
const gap=read('src/uranian/midpoints.js').match(/^function uGap\(.*$/m)[0];
const code='// Generated from canonical renderer sources; transitional compatibility API.\n'+'import {mod2, diff, pad, deg} from "./angular-format.mjs";\nimport {scaleName, esc, range} from "./shared-helpers.mjs";\n'+'\n'+gap+'\n'+sources.map(n=>read('src/charts/'+n+'.js')).join('\n')+'\nexport const renderEngine=Object.freeze({renderRings:ringSvg,renderPointWheel,renderVedicWheel,renderPatternOverlay,renderProfectionOverlay,renderNatalIndicators,renderUranianDial,uranianDialLayout,uranianDialXY,uranianAsteroidSelection,houseIndex,chartRingOrder});\n';
fs.writeFileSync(path.join(root,'src/api/render-engine.mjs'),code);
fs.appendFileSync(path.join(root,'src/api/render-engine.mjs'),`\nexport function renderPreparedRings(input){\n if(!input.prepared||!Array.isArray(input.prepared.aspects)||!Array.isArray(input.prepared.houses)||input.prepared.houses.length!==input.layers.length)throw new TypeError('Prepared ring data required');\n for(const h of input.prepared.houses)for(const i of input.list)if(!Object.hasOwn(h,i)||!(h[i]===null||Number.isInteger(h[i])&&h[i]>=1&&h[i]<=12))throw new TypeError('Prepared house assignment required');\n if(input.sourceGlyph!==undefined)throw new TypeError('Callback not supported by data API');\n return ringSvg(input);\n}\n`);
fs.appendFileSync(path.join(root,'src/api/render-engine.mjs'),`
// R187: JSON-only inputs, no caller callbacks.
function requireData(value){
 if(value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value))return;
 if(typeof value!=='object'||(!Array.isArray(value)&&Object.getPrototypeOf(value)!==Object.prototype))throw new TypeError('JSON data required');
 for(const v of Object.values(value))requireData(v);
}
export function renderPreparedVedic(input){
 requireData(input);
 const {positions,asc,mc,houses,focus,signs,glyph,names,positionLabels}=input;
 if(!Array.isArray(positions)||!positions.length||positions.some(x=>!Number.isFinite(x))||names?.length!==positions.length||positionLabels?.length!==positions.length||houses?.houses?.length!==positions.length||houses?.start?.length!==12||signs?.length!==12||glyph?.length<positions.length)throw new TypeError('Prepared Vedic data required');
 const labels=new Map(positions.map((x,i)=>[x,positionLabels[i]]));
 if(positions.some((x,i)=>labels.get(x)!==positionLabels[i]))throw new TypeError('Inconsistent position labels');
 return renderVedicWheel(positions,asc,mc,houses,focus,{signs,glyph,name:i=>names[i],position:x=>labels.get(x),normalize:x=>(x%360+360)%360,escape:esc});
}
export function renderPreparedUranian(input){
 requireData(input);
 const {list,focusIndex,d,hits=[],uv={},minorIds={}}=input;
 if(![360,90,45,22.5].includes(d)||!Array.isArray(list)||!Number.isInteger(focusIndex)||!list[focusIndex]||list.some(o=>!Number.isFinite(o.x)||typeof o.n!=='string'||typeof o.sym!=='string'))throw new TypeError('Prepared dial data required');
 return renderUranianDial({d,list,q:list[focusIndex],hits,uv,minorId:i=>Object.hasOwn(minorIds,i)?minorIds[i]:null});
}
`);
fs.appendFileSync(path.join(root,'src/api/render-engine.mjs'),`
// R188: data-only overlay and point APIs.
export function renderPreparedNatal(input){
 requireData(input);
 const {points,asc,base,view={},signs,symbolIds={},houseAssignments}=input;
 if(!Array.isArray(points)||!Number.isFinite(asc)||!Array.isArray(base)||base.length<29||signs?.length!==12||points.some(p=>!(p.x===null||Number.isFinite(p.x))||typeof p.name!=='string'||typeof p.key!=='string'||typeof p.tag!=='string'))throw new TypeError('Prepared natal data required');
 if(houseAssignments!==undefined)validateHouses(houseAssignments,points.length);
 return renderNatalIndicators(houseAssignments===undefined?points:points.map((p,i)=>({...p,h:houseAssignments[i]})),asc,base,view,signs,esc,(v,i,tags,val)=>{
 if(tags===false||!Object.hasOwn(symbolIds,v.key))return "";
 const id=symbolIds[v.key];if(id!=="aries"&&(!Number.isInteger(id)||id<=0))throw new TypeError("Invalid symbol ID");
 const image=uranianSourceGlyph(id,0,val?-8:0,22,v.color,"layer"+i);
 return image?image+(val?'<text data-pointpos="" y="16" font-size="15" fill="#173655">'+val+"</text>":""):"";
 });
}
export function renderPreparedPoints(input){
 requireData(input);
 if(!Array.isArray(input.a2)||input.a2.length<30||!Array.isArray(input.items)||!Array.isArray(input.layerKeys)||input.signs?.length!==12||input.glyph?.length<11||input.colors?.length<11||!input.view)throw new TypeError('Prepared point data required');
 if(input.preparedHouses){validateHouses(input.preparedHouses.planets,11);for(const p of input.items)if(!Object.hasOwn(input.preparedHouses.items,p.key)||!validHouse(input.preparedHouses.items[p.key]))throw new TypeError("Prepared point house required");}
 const result=renderPointWheel({...input,esc});
 return {...result,active2:input.preparedHouses?result.active2.map(({h,...p})=>p):result.active2,hidden:[...result.hidden]};
}
export function renderPreparedProfection(input){
 requireData(input);
 const {keys,prof,asc,center,edge,signNames,names,rulers}=input;
 if(!Array.isArray(keys)||!Number.isFinite(asc)||!Array.isArray(center)||center.length!==2||!center.every(Number.isFinite)||!Number.isFinite(edge)||edge<9||signNames?.length!==12||rulers?.length!==12||!Array.isArray(names))throw new TypeError('Prepared profection data required');
 const xy=(x,r)=>[center[0]-r*Math.cos((x-asc)*Math.PI/180),center[1]+r*Math.sin((x-asc)*Math.PI/180)];
 return renderProfectionOverlay(new Set(keys),prof,xy,edge,{signNames,names,rulers,escape:esc});
}
`);

fs.appendFileSync(path.join(root,'src/api/render-engine.mjs'),`
// R189: explicit row indices preserve palette order across JSON serialization.
export function renderPreparedPatterns(input){
 requireData(input);
 const {state,patterns,selected,shapes=[],palette,minor}=input;
 if(!Array.isArray(state?.layers)||!state.layers.length||!Array.isArray(patterns)||!Array.isArray(selected)||!Array.isArray(shapes)||selected.some(i=>!Number.isInteger(i)||i<0||i>=patterns.length))throw new TypeError('Prepared pattern data required');
 if(palette!==undefined&&(!Array.isArray(palette)||!palette.length||palette.some(c=>!/^#[0-9a-f]{6}$/i.test(c))))throw new TypeError('Invalid palette');
 return renderPatternOverlay(state,selected.map(i=>patterns[i]),shapes,patterns,{escape:esc,palette,minor:minor===undefined?undefined:new Set(minor)});
}
`);

fs.appendFileSync(path.join(root,'src/api/render-engine.mjs'),`
function validHouse(h){return h===null||Number.isInteger(h)&&h>=1&&h<=12;}
function validateHouses(h,n){if(!Array.isArray(h)||h.length!==n||!h.every(validHouse))throw new TypeError('Prepared house assignments required');}
export function renderAssignedNatal(input){validateHouses(input.houseAssignments,input.points.length);return renderPreparedNatal(input);}
export function renderAssignedPoints(input){if(!input.preparedHouses)throw new TypeError('Prepared houses required');return renderPreparedPoints(input);}
`);

fs.appendFileSync(path.join(root,'src/api/render-engine.mjs'),`
export function renderCurrentUiRings(input){
 if(!input.prepared||input.prepared.houses.length!==input.layers.length||!Array.isArray(input.prepared.aspects))throw new TypeError('Prepared ring data required');
 for(const h of input.prepared.houses)for(const i of input.list)if(!Object.hasOwn(h,i)||!validHouse(h[i]))throw new TypeError('Prepared house required');
 if(input.sourceGlyph!==undefined)throw new TypeError('Callback not supported');
 const entries=input.minorEntries||[];
 const sourceGlyph=(i,x,y,size,k)=>{const e=entries.find(e=>e.i===i);if(!e)return '';const col=input.colors[i],img=uranianSourceGlyph(e.id,x,y,size,col,'stack'+k+'-'+i);return '<g data-minor="'+e.j+'" data-minor-ring="'+k+'" role="button" tabindex="0" aria-label="'+esc(e.n)+'"><title>'+esc(e.n)+'</title><rect x="'+(x-size/2)+'" y="'+(y-size/2)+'" width="'+size+'" height="'+size+'" fill="transparent" pointer-events="all"/>'+(img||'<text x="'+x+'" y="'+(y+size*.3)+'" text-anchor="middle" font-size="'+size*.6+'" fill="'+col+'">'+esc(input.glyph[i])+'</text>')+'</g>';};
 return currentUiRingSvg({...input,sourceGlyph});
}
`);

fs.appendFileSync(path.join(root,"src/api/render-engine.mjs"),`\nexport function renderCurrentMainRing(input){return currentMainPlanetRing(input);}\n`);

fs.appendFileSync(path.join(root,"src/api/render-engine.mjs"),`\nexport function renderCurrentMainFrame(input){return currentMainFrame(input);}\nexport function renderCurrentMainRim(input){return currentMainRim(input);}\n`);
fs.appendFileSync(path.join(root,'src/api/render-engine.mjs'),`\nexport function renderCurrentMainAspects(input){requireData(input);return currentMainAspects(input);}\n`);
