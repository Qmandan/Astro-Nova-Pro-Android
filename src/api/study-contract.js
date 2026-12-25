// R122: strict, data-only public contract. Legacy studyCalculate remains unchanged.
const studyNumber=(min=-Infinity,max=Infinity,integer=false)=>({type:'number',min,max,integer});
const studyAngle={type:'angle'},studyAngles={type:'angles'},studySeven={type:'angles',length:7};
const studyOptional=rule=>({...rule,optional:true});
// The web bundle initializes calculationSettings after contract definitions.
const studySkyFields={
  engine:{type:'enum',values:[0,1]},
  z:{type:'enum',get values(){return calculationSettings.zodiacs}},
  node:{type:'enum',get values(){return calculationSettings.nodes}}
};
const studyComparisonFields={
  ...studySkyFields,J:studyNumber(),lat:{type:'latitude'},lon:studyNumber(-180,180),
  h:{type:'enum',get values(){return calculationSettings.houses}},
  birthTimeStatus:{type:'enum',values:['Belirtilmemiş','Biliniyor','Yaklaşık','Bilinmiyor']}
};
const transitStudyFields={
  ...studySkyFields,start:studyNumber(-10000000,10000000),days:studyNumber(1,90,true),
  mover:studyOptional(studyNumber(0,11,true)),stepHours:studyOptional({type:'enum',values:[3,1,0.25]}),
  aspectSet:studyOptional(studyNumber(0,2,true))
};
const eventStudyFields={
  ...studySkyFields,start:transitStudyFields.start,days:studyNumber(1,365,true),
  movers:{type:'indices'},minorIds:studyOptional({type:'numbers',integer:true,min:5,max:9999999})
};
const contactStudyFields={
  ...eventStudyFields,targets:{type:'indices'},angles:{type:'numbers',minLength:1,min:0,max:180},
  order:studyOptional(studyNumber(0,2,true)),stepHours:transitStudyFields.stepHours
};
const studyBirthFields={...studySkyFields,J:transitStudyFields.start,lat:studyComparisonFields.lat,lon:studyComparisonFields.lon,h:studyComparisonFields.h};
const studyChartFields={...studyBirthFields,T:transitStudyFields.start,birthTimeStatus:studyComparisonFields.birthTimeStatus};
const studySolarFields={year:studyNumber(1801,2398,true),birthDate:{type:'civilDate'}};
const starContract={engine:studySkyFields.engine,z:studySkyFields.z,now:transitStudyFields.start,J:transitStudyFields.start,blocked:{type:'enum',values:[true,false]},method:{type:'enum',values:[0,1]},positions:{type:'points',length:31},ten:{type:'indices'},orb:studyNumber(0,180),search:studyOptional({type:'text'}),extraIndex:studyOptional(studyNumber(0,10000,true))};
const electionFilters=Object.fromEntries(Object.entries({sunE:2,moonS:12,ascS:12,retroE:2,approach:4,eVoc:4,weekday:7,houseE:12,r31Hour:7,r31DayLord:7,r31Phase:2,r31Speed:2,r31Beam:2,r31Burnt:1,r31MoonMal:2,r31Next:4,r31HouseGate:3,r31Home:1}).map(([k,max])=>[k,studyOptional(studyNumber(0,max,true))]));
const studyContracts=Object.freeze({
 49:{...studySkyFields,T:transitStudyFields.start,lat:studyBirthFields.lat,lon:studyBirthFields.lon,h:studyBirthFields.h,days:studyNumber(1,30,true),minutes:{type:'enum',values:[15,30,60,180]},i2:studyNumber(0,9,true),j:studyNumber(0,9,true),angle:{type:'enum',values:[null,0,30,45,60,72,90,120,135,144,150,180]},orb:studyNumber(0,30),off:studyNumber(-14/24,14/24),policy:studyNumber(0,2,true),topic:studyNumber(0,5,true),topicGate:studyNumber(0,2,true),...electionFilters},
  42:{...studySkyFields,T:transitStudyFields.start,A:studyNumber(0,6,true),B:studyNumber(0,6,true),sect:{type:"enum",values:[0,1,null]},days:studyOptional(studyNumber(1,30,true)),policy:studyOptional(studyNumber(0,2,true)),fixed:studyOptional(studyNumber(0,30))},
  62:{...studySkyFields,from:transitStudyFields.start,to:transitStudyFields.start,ids:{type:"indices"}},
  1:starContract,2:starContract,41:starContract,
  18:{from:transitStudyFields.start,to:transitStudyFields.start,engine:studySkyFields.engine,lon:studyComparisonFields.lon,lat:studyComparisonFields.lat},
  57:{T:transitStudyFields.start,i:studyNumber(0,9,true),engine:studySkyFields.engine,lon:studyComparisonFields.lon,lat:studyComparisonFields.lat,kind:{type:'enum',values:[1,2,4,8]},center:studyOptional({type:'enum',values:[true,false]})},
  58:{T:transitStudyFields.start,engine:studySkyFields.engine,lon:studyComparisonFields.lon,lat:studyComparisonFields.lat,offset:studyNumber(-14/24,14/24)},
  11:{positions:{type:'points',length:31},weights:studyOptional({type:'numbers',length:13,min:0,max:1000,integer:true}),signs:studyOptional({type:'numbers',length:13,min:-1,max:11,integer:true})},
  54:{engine:studyOptional(studySkyFields.engine),z:studyOptional(studySkyFields.z),node:studyOptional(studySkyFields.node),J:transitStudyFields.start,T:transitStudyFields.start,positions:{type:'points',minLength:2},rplanet:studyOptional(studyNumber(0,16,true)),returnDir:studyOptional(studyNumber(0,2,true)),rdays:studyOptional(studyNumber(0,3,true))},
  55:{engine:studyOptional(studySkyFields.engine),z:studyOptional(studySkyFields.z),node:studyOptional(studySkyFields.node),J:transitStudyFields.start,T:transitStudyFields.start,positions:{type:'points',minLength:2},phaseR:studyOptional(studyNumber(0,8,true))},
  56:{engine:studyOptional(studySkyFields.engine),z:studyOptional(studySkyFields.z),node:studyOptional(studySkyFields.node),J:transitStudyFields.start,T:transitStudyFields.start,positions:{type:'points',minLength:2},phaseR:studyOptional(studyNumber(0,8,true)),preDays:studyOptional(studyNumber(0,3,true))},
  12:{method:{type:'enum',values:['A','B','C']},rows:{type:'temperRows'},birthTime:studyOptional({type:'enum',values:['exact','approximate','unknown','unspecified']}),lord:studyOptional({type:'nullableLord'}),lordMode:studyOptional({type:'enum',values:['manual','numeric-candidate','unselected']}),ascOrb:studyOptional({type:'nullableOrb'}),example:studyOptional({type:'enum',values:[true,false]})},
  17:{list:{type:'dialPoints'},focusIndex:studyNumber(0,199,true),d:{type:'enum',values:[360,90,45,22.5]},clockwise:studyOptional({type:'enum',values:[true,false]})},
  7:{expression:{type:'text'},sources:{type:'formulaSources'},rows:{type:'formulaRows'},editing:studyNumber(-1,100,true)},
  13:{rows:{type:'matrixRows'},edits:studyOptional({type:'matrixEdits'}),manual:studyOptional({type:'enum',values:[true,false]})},
  43:{J:transitStudyFields.start,T:transitStudyFields.start,birthDate:{type:'civilDate'},asc:studyAngle,sect:studyNumber(0,1,true),nodeOrder:studyOptional(studyNumber(0,1,true)),lots:{type:'points',length:3},kind:studyOptional(studyNumber(0,2,true)),picks:studyOptional({type:'numbers',min:0,max:100,integer:true,maxLength:4})},
  51:{...studySkyFields,h:studyBirthFields.h,ja:transitStudyFields.start,jb:transitStudyFields.start,a:studyBirthFields.lat,b:studyBirthFields.lon,c:studyBirthFields.lat,d:studyBirthFields.lon,model:studyOptional(studyNumber(0,3,true)),uncertain:{type:'enum',values:[true,false]}},
  31:{positions:studySeven,asc:studyAngle,speeds:studyOptional({type:'nullableNumbers',length:7}),mercury:studyOptional(studyNumber(0,2,true)),gajaMode:studyOptional(studyNumber(0,2,true)),kemaMode:studyOptional(studyNumber(0,1,true)),planetNames:{type:'names',length:7},signNames:{type:'names',length:12}},
  60:{points:{type:'patternPoints'},positions:{type:'angles',minLength:10},orbs:{type:'patternOrbs'},modern:studyOptional({type:'enum',values:[true,false]}),mixed:studyOptional({type:'enum',values:[true,false]})},
  26:{A:{type:'points',length:31},B:{type:'points',length:31},limit:studyNumber(0,180)},
  52:{positions:{type:'points',length:31},J:studyNumber(),T:studyNumber(),ageH:studyNumber(0,2,true),harmOrigin:studyNumber(0,2,true),status:studyComparisonFields.birthTimeStatus,factor:studyOptional(studyNumber(0,10000))},
  40:{...studyChartFields,orb:studyNumber(0,180),selected:{type:'selection'},minorIds:eventStudyFields.minorIds,
      stations:studyOptional({type:'enum',values:[false,true]})},
  68:{cases:{type:'profiles'},findName:studyOptional({type:'text'}),findPlanet:studyOptional(studyNumber(0,30,true)),
      findSign:studyOptional(studyNumber(0,12,true)),findHouse:studyOptional(studyNumber(0,12,true))},
  70:{J:transitStudyFields.start,tolerance:studyNumber(0,Infinity)},
  71:{J:transitStudyFields.start,candidateJ:studyOptional(transitStudyFields.start),lat:studyBirthFields.lat,lon:studyBirthFields.lon,
      engine:studySkyFields.engine,node:studySkyFields.node,birthTimeStatus:studyComparisonFields.birthTimeStatus,
      method:studyOptional(studyNumber(0,2,true)),mode:studyOptional(studyNumber(0,2,true)),key:studyOptional(studyNumber(0,1,true)),
      target:studyOptional(studyNumber(0,11,true)),prom:studyOptional(studyNumber(0,11,true)),aspects:studyOptional(studyNumber(0,1,true)),
      sense:studyOptional(studyNumber(0,2,true)),limit:studyOptional({type:'enum',values:[60,90,120]})},
  21:{...studyChartFields,...studySolarFields},
  23:studyChartFields,
  24:{...studyChartFields,age:studyOptional(studyNumber())},
  25:{...studyChartFields,age:studyOptional(studyNumber()),minorMonth:studyOptional({type:'enum',values:[true,false]})},
  37:{...studyChartFields,...studySolarFields},
  61:{...studyChartFields,frame:studyNumber(-180,180,true),step:studyNumber(0,3,true),orb:studyNumber(0,180)},
  66:{...studyChartFields,panes:{type:'numbers',length:4,min:0,max:6,integer:true},
      year:studyOptional(studySolarFields.year),birthDate:studyOptional(studySolarFields.birthDate)},
  63:{...studyBirthFields,birthTimeStatus:studyComparisonFields.birthTimeStatus,widthMinutes:{type:'enum',values:[15,30,60,120]},
      stepMinutes:{type:'enum',values:[1,2,5,10,.5,.25]},body:studyNumber(0,16,true)},
  69:{...studyBirthFields,preview:studyOptional({type:'rectPreview'}),events:studyOptional({type:'rectEvents'}),
      orb:studyOptional(studyNumber(0,180)),
      widthMinutes:studyOptional({type:'enum',values:[10,30,60,120]}),stepSeconds:studyOptional({type:'enum',values:[15,30,60,120,300,1]}),
      method:studyOptional(studyNumber(0,7,true)),axisRule:studyOptional(studyNumber(0,4,true)),angleRule:studyOptional(studyNumber(0,2,true))},
  47:{...contactStudyFields,J:transitStudyFields.start,method:studyOptional(studyNumber(0,2,true)),
      birthTimeStatus:studyComparisonFields.birthTimeStatus,natal:{type:'points',length:31}},
  48:{...eventStudyFields,rate:{type:'enum',values:[1,4,8,24]},scale:{type:'enum',values:[360,90,45,22.5]}},
  67:contactStudyFields,
  19:transitStudyFields,
  20:{...transitStudyFields,natal:{type:'points',length:31},birthTimeStatus:studyComparisonFields.birthTimeStatus,
      targetHouses:studyOptional({type:'enum',values:[true,false]})},
  8:studyComparisonFields,9:studyComparisonFields,
  38:{positions:{type:'points'},left:{type:'indices'},right:studyOptional({type:'indices'}),angles:{type:'numbers',minLength:1,min:0,max:180},orb:studyNumber(0,180)},
  39:{...studySkyFields,start:studyNumber(),count:studyNumber(1,366,true),ids:{type:'indices'}},
  5:{sun:studyAngle,moon:studyAngle,illumination:studyOptional(studyNumber(0,1))},
  6:{positions:{type:'points',length:31},names:{type:'names',length:31},sect:{type:'enum',values:[0,1,null]}},
  16:{positions:{type:'angles',minLength:2},asc:studyAngle,model:studyOptional({type:'enum',values:[0,1]})},
  36:{rahu:{type:'nullableAngle'},asc:studyOptional({type:'nullableAngle'})},
  75:{positions:{type:'points',minLength:11},known:{type:'enum',values:[true,false]},med:{type:'geometryOrbs',min:0,max:5}},
  4:{declinations:{type:'numbers',min:-90,max:90},indices:{type:'indices'},names:{type:'names'},limit:studyNumber(0,90),orb:studyNumber(0,180)},
  44:{eq:{type:'equatorial'},gst:studyAngle,lat:{type:'latitude'},lon:studyNumber(-180,180),visible:studyOptional({type:'enum',values:[true,false]})},
  50:{A:{type:'points',minLength:30},B:{type:'points',minLength:30},model:studyOptional({type:'enum',values:[0,1,2]})},
  59:{left:{type:'points'},right:studyOptional({type:'points'}),indices:{type:'indices'},angles:{type:'numbers',minLength:1,min:0,max:180},orb:studyNumber(0,180)},
  10:{dc:{type:"declinations"}},
  14:{position:studyAngle,sect:studyNumber(0,1,true),mode:studyOptional(studyNumber(0,3,true)),weights:{type:"numbers",length:5,min:0,max:99,integer:true}},
  15:{receiver:studyNumber(0,6,true),visitor:studyAngle,sect:{type:"enum",values:[0,1,null]}},
  30:{J:studyNumber(),moon:studyAngle,T:studyNumber(),unit:{type:"enum",values:[365.25,365.2422,360,365.2425]},picks:studyOptional({type:"numbers",min:0,max:9,integer:true,maxLength:5}),fraction:studyOptional({type:"fraction"})},
  33:{positions:{type:"angles",length:8},occupancy:studyOptional(studyNumber(0,1,true))},
  35:{positions:studySeven,rahu:studyOptional(studyAngle),mode:studyOptional(studyNumber(0,1,true))},
  72:{a:{type:"equatorial"},b:{type:"equatorial"},gst:studyAngle},
  3:{positions:{type:'angles',minLength:10}},
  22:{positions:studyAngles,progressedSun:studyAngle},
  27:{positions:{type:'points',minLength:11}},
  28:{positions:studyAngles,division:{type:'enum',values:[1,2,3,4,5,6,7,8,9,10,11,12,16,20,24,27,30,40,45,60]},d60:studyOptional(studyNumber(0,1,true))},
  29:{positions:studyAngles},
  32:{body:studyNumber(0,6,true),sign:studyNumber(0,11,true)},
  34:{positions:studySeven,asc:studyAngle,mc:studyAngle},
  53:{lat:{type:'latitude'},lon:studyNumber(-180,180)},
  64:{J:studyNumber(),T:studyNumber()},
  65:{J:studyNumber(),T:studyNumber(),sense:studyOptional(studyNumber(0,1,true)),key:studyOptional(studyNumber(0,2,true)),custom:studyOptional(studyNumber())}
});
function studyContract(id){const rules=studyContracts[id];return Number.isInteger(id)&&rules?JSON.parse(JSON.stringify(rules,(k,v)=>typeof v==='number'&&!Number.isFinite(v)?undefined:v)):null;}
function studyContractIds(){return Object.keys(studyContracts).map(Number);}
function studyValidValue(v,r){switch(r.type){
 case 'nullableLord':return v===null||studyValidValue(v,studyNumber(0,6,true));
 case 'nullableOrb':return v===null||studyValidValue(v,studyNumber(0,15));
 case 'temperRows':return Array.isArray(v)&&v.length<=200&&Array.from(v).every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>['id','quality','weight'].includes(k))&&typeof x.id==='string'&&x.id.length>0&&(x.weight===undefined||studyValidValue(x.weight,studyNumber(0,1000,true)))&&(x.quality===null||Array.isArray(x.quality)&&x.quality.length===2&&Array.from(x.quality).every(n=>[-1,0,1].includes(n))))&&new Set(v.map(x=>x.id)).size===v.length;
 case 'dialPoints':return Array.isArray(v)&&v.length>0&&v.length<=200&&Array.from(v).every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===2&&typeof x.id==='string'&&x.id.length>0&&studyValidValue(x.x,studyAngle))&&new Set(v.map(x=>x.id)).size===v.length;
 case 'formulaSources':return Array.isArray(v)&&v.length===2&&Array.isArray(v[0])&&Array.isArray(v[1])&&v[0].length===v[1].length&&v[0].every(n=>typeof n==='string')&&v[1].every(x=>x===null||Number.isFinite(x));
 case 'formulaRows':return Array.isArray(v)&&v.length<=100&&v.every(x=>x&&Object.keys(x).length===2&&typeof x.name==='string'&&(x.x===null||Number.isFinite(x.x)));
 case 'matrixRows':return Array.isArray(v)&&v.length>0&&v.every(x=>x&&Object.keys(x).length===2&&typeof x.id==='string'&&Array.isArray(x.auto)&&x.auto.length===7&&x.auto.every(n=>n===null||Number.isInteger(n)&&n>=0&&n<=999))&&new Set(v.map(x=>x.id)).size===v.length;
 case 'matrixEdits':return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(n=>Number.isInteger(n)&&n>=0&&n<=999);
 case 'fraction' :return v===null||Number.isFinite(v)&&v>=0&&v<1;case 'indices':return Array.isArray(v)&&v.length>0&&new Set(v).size===v.length&&Array.from(v).every(i=>Number.isSafeInteger(i)&&i>=0);
 case 'nullableNumbers':return Array.isArray(v)&&v.length===r.length&&Array.from(v).every(x=>x===null||Number.isFinite(x));
 case 'patternPoints':return Array.isArray(v)&&v.length<=40&&Array.from(v).every(x=>x&&Object.keys(x).length===3&&Number.isSafeInteger(x.i)&&x.i>=0&&Number.isSafeInteger(x.track)&&x.track>=0&&studyValidValue(x.x,studyAngle))&&new Set(v.map(x=>x.track+':'+x.i)).size===v.length;
 case 'patternOrbs':return studyValidValue(v,studyNumber(0,15))||!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===R40_ANGLES.length&&R40_ANGLES.every(a=>studyValidValue(v[a],studyNumber(0,15)));
 case 'text':return typeof v==='string';
 case 'profiles':return validArchiveCases(v);
 case 'selection':return Array.isArray(v)&&(!v.length||studyValidValue(v,{type:'indices'}));
 case 'civilDate':return studyDateValid(v);
 case 'rectPreview':return !!v&&Number.isFinite(v.start)&&Number.isFinite(v.end)&&v.end>=v.start&&v.end-v.start<=366.01&&!!v.rule&&validRectEvents([{j:v.start,w:1,rule:v.rule}]);
 case 'rectEvents':return validRectEvents(v);
 case 'nullableAngle':return v===null||studyValidValue(v,studyAngle);
 case 'geometryOrbs':return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&
   ['aspect','midpoint'].every(k=>Object.hasOwn(v,k)&&studyValidValue(v[k],studyNumber(r.min,r.max)));
 case 'names':return Array.isArray(v)&&(r.length===undefined||v.length===r.length)&&Array.from(v).every(n=>typeof n==='string');
 case 'points':return Array.isArray(v)&&(r.length===undefined||v.length===r.length)&&v.length>=(r.minLength||1)&&Array.from(v).every(x=>x===null||studyValidValue(x,studyAngle));
 case 'numbers':return Array.isArray(v)&&v.length>=(r.minLength||0)&&(r.length===undefined||v.length===r.length)&&(r.maxLength===undefined||v.length<=r.maxLength)&&Array.from(v).every(x=>studyValidValue(x,{...r,type:'number'}));case 'equatorial':return Array.isArray(v)&&v.length===2&&studyValidValue(v[0],studyAngle)&&Number.isFinite(v[1])&&Math.abs(v[1])<90;case 'declinations':return Array.isArray(v)&&Array.from(v).every(x=>Array.isArray(x)&&x.length===2&&Number.isInteger(x[0])&&x[0]>=0&&Number.isFinite(x[1])&&Math.abs(x[1])<=90)&&new Set(v.map(x=>x[0])).size===v.length;case 'number':return Number.isFinite(v)&&v>=r.min&&v<=r.max&&(!r.integer||Number.isInteger(v));case 'angle':return Number.isFinite(v)&&v>=0&&v<360;case 'angles':return Array.isArray(v)&&v.length>=(r.minLength||1)&&(r.length===undefined||v.length===r.length)&&Array.from(v).every(x=>studyValidValue(x,studyAngle));case 'enum':return r.values.includes(v);case 'latitude':return Number.isFinite(v)&&Math.abs(v)<90;default:return false;}}
function studyExecute(request,service){return finishStudySteps(studySteps(request,service));}
function* studySteps(request,service){
 const fail=(id,code,message,field)=>({success:false,module:id,data:null,warnings:[],errors:[{code,message,...(field?{field}:{})}]});
 if(!request||typeof request!=='object'||Array.isArray(request))return fail(null,'INVALID_REQUEST','Request must be an object');
 const id=request.module;if(!studyRoute(id))return fail(null,'INVALID_MODULE','Unknown module');
 const rules=studyContracts[id];if(!rules)return fail(id,'CONTRACT_PENDING','Strict contract not yet available');
 const input=request.input;if(!input||typeof input!=='object'||Array.isArray(input))return fail(id,'INVALID_INPUT','Input must be an object');
 for(const key of Object.keys(input))if(!Object.hasOwn(rules,key))return fail(id,'UNKNOWN_FIELD','Unknown input field',key);
 for(const [key,rule] of Object.entries(rules)){if(!Object.hasOwn(input,key)){if(rule.optional)continue;return fail(id,'REQUIRED_FIELD','Required input field',key);}if(!studyValidValue(input[key],rule))return fail(id,'INVALID_FIELD','Invalid input value',key);}
 if([21,23,24,25,37,61,66].includes(id)){
   if(id===66&&input.panes.includes(5)){
     for(const field of ['year','birthDate'])if(!Object.hasOwn(input,field))return fail(id,'REQUIRED_FIELD','Required solar return field',field);
   }
   const returns=[21,23,37].includes(id)||(id===66&&input.panes.some(i=>i>=5));
   if(typeof service?.chart!=='function'||(returns&&typeof service?.point!=='function'))return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 }
 if([1,2,41].includes(id)&&input.ten.some(i=>i>9))return fail(id,'INVALID_FIELD','Invalid planet index','ten');
 if([1,2,41].includes(id)&&typeof service?.stars!=='function')return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if(id===49&&(input.i2===input.j||input.approach&&input.angle===null||input.topicGate&&!input.topic))return fail(id,"INVALID_FIELD","Invalid election options");
 if(id===49&&typeof service?.election!=="function")return fail(id,"EPHEMERIS_REQUIRED","Efemeris servisi gerekli");
 if(id===62&&(input.to<=input.from||input.to-input.from>93||input.ids.some(i=>i===1||i>9)))return fail(id,"INVALID_FIELD","Invalid lunar calendar interval or bodies");
 if([42,62].includes(id)&&typeof service?.withPoints!=="function")return fail(id,"EPHEMERIS_REQUIRED","Efemeris servisi gerekli");
 if(id===18&&(input.to<=input.from||input.to-input.from>366*4))return fail(id,'INVALID_FIELD','Invalid eclipse interval','to');
 if([18,57,58].includes(id)&&typeof service?.[id===18?'localEclipses':id===57?'rise':'planetaryHours']!=='function')return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if([54,55,56].includes(id)&&['engine','z','node'].some(k=>Object.hasOwn(input,k))){
   for(const k of ['engine','z','node'])if(!Object.hasOwn(input,k))return fail(id,'REQUIRED_FIELD','Required ephemeris setting',k);
   if(typeof service?.withPoints!=='function')return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 }
 if(id===54&&(input.positions[input.rplanet??3]==null))return fail(id,'INVALID_FIELD','Missing natal body','positions');
 if([55,56].includes(id)&&(input.phaseR??0)===0&&input.positions.slice(0,2).some(x=>x===null))return fail(id,'INVALID_FIELD','Missing natal phase','positions');
 if(id===17&&(input.focusIndex>=input.list.length||input.list.some(p=>p.x>=input.d)))return fail(id,'INVALID_FIELD','Invalid dial focus or position');
 if(id===12&&(((input.lord??null)===null)!==((input.lordMode??'unselected')==='unselected')||input.example&&input.method==='C'))return fail(id,'INVALID_FIELD','Invalid temperament options');
 if(id===7&&input.editing>=input.rows.length)return fail(id,'INVALID_FIELD','Editing index outside rows','editing');
 if(id===13&&Object.keys(input.edits??{}).some(k=>!input.rows.some(r=>Array.from({length:7},(_,i)=>r.id+'_'+i).includes(k))))return fail(id,'INVALID_FIELD','Unknown matrix edit','edits');
 if(id===43&&(!tlDateParts(input.birthDate)||input.T<input.J||input.T-input.J>700*366||input.lots[0]===null||input.lots[input.kind??0]===null))return fail(id,'INVALID_FIELD','Invalid time lord dates or lots');
 if(id===51&&typeof service?.chart!=='function')return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if(id===27&&input.positions[10]===null)return fail(id,'INVALID_FIELD','Missing north node','positions');
 if(id===52&&input.ageH===0&&!(input.factor>0))return fail(id,'INVALID_FIELD','Positive harmonic factor required','factor');
 if(id===40&&input.selected.some(i=>i>=6+(input.minorIds?.length??0)))return fail(id,'INVALID_FIELD','Unknown minor body','selected');
 if(id===71&&birthTimeUncertain(input.birthTimeStatus)&&input.candidateJ===undefined)return fail(id,'TIME_UNCERTAIN','Kesin doğum saati gerekli');
 if(id===70&&typeof service?.kernelRows!=='function')return fail(id,'KERNEL_REQUIRED','SPK dosyası gerekli');
 if(([40,68].includes(id)&&typeof service?.chart!=='function')||
    (id===40&&!service?.withPoints&&(typeof service?.point!=='function'||(input.selected.some(i=>i>=6)&&typeof service?.minor!=='function')))||
    (id===71&&['directionFrame','directionPoint'].some(k=>typeof service?.[k]!=='function')))return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if(id===69){
   if(input.preview){
     if(input.preview.start<input.J||Object.keys(input).some(k=>k!=='preview'&&!Object.hasOwn(studyBirthFields,k)))return fail(id,'INVALID_FIELD','Invalid preview request','preview');
   }else{
     for(const key of ['events','orb','widthMinutes','stepSeconds'])if(!Object.hasOwn(input,key))return fail(id,'REQUIRED_FIELD','Required input field',key);
   }
 }
 if([47,48,67].includes(id)){
   const size=17+(input.minorIds?.length??0);
   if(input.movers.some(i=>i>=size))return fail(id,'INVALID_FIELD','Unknown mover','movers');
   if(input.targets?.some(i=>i>=(id===47?31:size)))return fail(id,'INVALID_FIELD','Unknown target','targets');
   if(typeof service?.withPoints!=='function'&&(typeof service?.point!=='function'||
      ((input.movers.some(i=>i>=17)||(id===67&&input.targets.some(i=>i>=17)))&&typeof service.minor!=='function')))
      return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 }
 if(id===38&&[...input.left,...(input.right??[])].some(i=>i>=input.positions.length))return fail(id,'INVALID_FIELD','Index outside positions','positions');
 if(id===39&&input.ids.some(i=>i>16))return fail(id,'INVALID_FIELD','Unsupported body','ids');
 if((id===69&&['axes','point','aries','hypothetical'].some(key=>typeof service?.[key]!=='function'))||([8,9,63].includes(id)&&typeof service?.chart!=='function')||([19,20,39].includes(id)&&typeof service?.point!=='function'))return fail(id,'EPHEMERIS_REQUIRED','Efemeris servisi gerekli');
 if(id===16&&input.model===1&&input.positions.length<7)return fail(id,'INVALID_FIELD','Seven classical positions required','positions');
 if(id===75&&input.known&&input.positions.length<31)return fail(id,'INVALID_FIELD','ASC and MC slots required','positions');
 if(id===4||id===59){
   const arrays=id===4?[input.declinations,input.names]:[input.left,input.right??input.left];
   if(input.indices.some(i=>arrays.some(a=>i>=a.length)))return fail(id,'INVALID_FIELD','Index outside input arrays','indices');
 }
 if(id===50&&input.A.length!==input.B.length)return fail(id,'INVALID_FIELD','Chart lengths must match','B');
 if(id===35&&input.mode===1&&!Object.hasOwn(input,'rahu'))return fail(id,'REQUIRED_FIELD','Rahu required','rahu');
 if(id===30&&(input.T<input.J||input.T-input.J>700*366))return fail(id,'INVALID_FIELD','Target date outside supported interval','T');
 if(id===65&&input.key===2&&!Object.hasOwn(input,'custom'))return fail(id,'REQUIRED_FIELD','Custom key required','custom');
 try{const data=id===49?service.election(input):[42,62].includes(id)?service.withPoints(input.T??input.from,input.engine,input,read=>studyCalculate(id,{...input,read})): [1,2,41].includes(id)?service.stars(id,input):id===18?service.localEclipses(input):id===57?{time:service.rise(input)}:id===58?{current:service.planetaryHours(input)}:id===69?(yield* rectStudySteps(input,service)):id===11?elementContractData(input):[54,55,56].includes(id)?(input.engine===undefined?returnPlanContractData(id,input):service.withPoints(input.J,input.engine,input,read=>returnEventContractData(id,input,read))):studyCalculate(id,id===17?{...input,focus:input.list[input.focusIndex]}:id===7?{args:[input.expression,input.sources,input.rows,input.editing]}:id===26?{...input,home:(x,base)=>houseIndex(x,base)??'—'}:id===51?{...input,coords:(lat,lon,j)=>{const raw=service.chart(j,input.engine,{lat,lon,h:input.h,z:input.z,node:input.node});if(!Array.isArray(raw)||raw.length!==31)throw Error('Invalid chart result');return raw.map(p=>uValid(p?.[0])?p[0]:null);}}:id===31?{...input,labels:{name:i=>input.planetNames[i],signs:input.signNames}}:input,service);if(data==null)return fail(id,'NO_RESULT','Calculation returned no result');if([40,47,48,67].includes(id))return {success:true,module:id,...data,errors:[]};
 if(id===19||id===20)return {success:true,module:id,data:{events:data.events},warnings:data.warnings,errors:[]};
 return {success:true,module:id,data,warnings:[],errors:[]};}catch(e){return fail(id,'CALCULATION_ERROR',String(e.message||e));}
}
