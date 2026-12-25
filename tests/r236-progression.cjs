const assert=require('node:assert/strict');
(async()=>{const {prepareProgressionTime,tertiaryProgressJD}=await import('../www/app/calc/comparison-engine.mjs');let count=0;
for(const J of [2378862,2451545,2597275])for(const delta of [-100,0,30,100])for(const kind of [24,25])for(const ageMode of [false,true])for(const age of [undefined,'30','-2,5','bad',''])for(const month of [false,true]){
 const progress=J+delta;let expected,error;try{const years=ageMode?Number((age??'30').replace(',','.')):progress-J;if(!Number.isFinite(years))throw Error('Yaş geçersiz');const jd=J+years*(kind===24?1:month?29.530589:27.321661);if(jd<2378862||jd>2597275)throw Error('İlerletilmiş tarih efemeris dışında');expected={jd,years};}catch(e){error=e.message;}
 if(error)assert.throws(()=>prepareProgressionTime(J,progress,kind,ageMode,age,month),{message:error});else assert.deepEqual(prepareProgressionTime(J,progress,kind,ageMode,age,month),expected);count++;
 assert.equal(tertiaryProgressJD(J,progress),J+(progress-J)/27.321661);
}console.log('R236 PASS',count,'progression cases and',count,'tertiary comparisons');})().catch(e=>{console.error(e);process.exit(1)});
