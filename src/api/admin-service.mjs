// Administrative services are not astronomical calculation engines.
import {chartEngine} from './chart-engine.mjs';
import {reportRows,reportCsv} from './report-core.mjs';
import {archiveBackup} from './archive-core.mjs';
import {sourceRegistry,referenceProfiles,profileVersion,auditResults} from './admin-data.mjs';
const ids=[45,46,73,74];
const operations={45:['reportRows','reportCsv','archiveBackup'],46:['coverage'],73:['auditSnapshot'],74:['references']};
export function adminContract(id){return ids.includes(id)?{module:id,version:1,kind:'service',operations:[...operations[id]]}:null;}
export function adminExecute(request){
 const {module,operation,input={}}=request??{};
 const fail=(code,message)=>({success:false,data:null,errors:[{code,message}]});
 if(!operations[module]?.includes(operation))return fail('UNKNOWN_OPERATION','Unknown administrative operation');
 try{
 let data;
 if(module===45){
 if(operation==='reportRows')data=reportRows(input);
 if(operation==='reportCsv')data=reportCsv(input.rows);
 if(operation==='archiveBackup'){if(!Array.isArray(input.cases))throw TypeError('cases required');data=archiveBackup(input.cases);}
 }else if(module===46){
 const calc=new Set(chartEngine.studyCalculationIds()),contracts=new Set(chartEngine.studyContractIds());
 data=chartEngine.studyMenuData().map(g=>({...g,items:g.items.map(i=>({...i,kind:ids.includes(i.id)?'service':'calculation',central:calc.has(i.id)||ids.includes(i.id),contract:contracts.has(i.id)||ids.includes(i.id)}))}));
 }else if(module===73)data={kind:'historical-snapshot',live:false,results:auditResults};
 else data={version:profileVersion,sources:sourceRegistry,profiles:referenceProfiles};
 return {success:true,data:JSON.parse(JSON.stringify(data)),errors:[]};
 }catch(e){return fail('INVALID_INPUT',String(e.message));}
}
export const adminIds=()=>ids.slice();
