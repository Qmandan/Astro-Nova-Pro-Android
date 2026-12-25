// R250: storage adapter; no browser globals.
export const MEDICAL_PREFERENCES_KEY='anMedMethodsS';
export function defaultMedicalPreferences(){return {method:'A',weights:{A:{},B:{},C:{}},extended:false,lord:'auto'};}
export function loadMedicalPreferences(storage){
 const prefs=defaultMedicalPreferences();
 try{const saved=JSON.parse(storage.getItem(MEDICAL_PREFERENCES_KEY));if(saved&&['A','B','C'].includes(saved.method)){prefs.method=saved.method;prefs.extended=saved.extended===true;if(['auto','-1','0','1','2','3','4','5','6'].includes(saved.lord))prefs.lord=saved.lord;for(const k of ['A','B','C'])for(const [id,v] of Object.entries(saved.weights?.[k]||{}))if(Number.isInteger(v)&&v>=0&&v<=1000)prefs.weights[k][id]=v;}}catch(_){}
 return prefs;
}
export function saveMedicalPreferences(storage,prefs){try{storage.setItem(MEDICAL_PREFERENCES_KEY,JSON.stringify(prefs));}catch(_){}}
