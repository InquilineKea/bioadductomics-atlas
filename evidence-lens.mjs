// Source rows: Grigoryan et al., Anal Chem 2016, PMID 27684351, Table 1;
// selected values also archived in blood-features.js. A7 is unmodified T3.
export const baseline=Object.freeze({mz:811.76066,charge:3});
export const features=Object.freeze([
 {id:'A29',name:'S-cysteine',mz:851.42890,charge:3,rt:26.70,reported:120.0127,amount:2470,scope:'Table annotation / matched standard; approximate abundance.'},
 {id:'A14',name:'Ethylene oxide',mz:826.43575,charge:3,rt:27.89,reported:45.0332,amount:2.33,scope:'Table annotation; source-specific exposure requires additional evidence.'},
 {id:'A18',name:'Acrylonitrile',mz:829.43689,charge:3,rt:28.92,reported:54.0366,amount:1.32,scope:'Table annotation; source-specific exposure requires additional evidence.'},
 {id:'A32',name:'S-homocysteine',mz:856.10035,charge:3,rt:26.72,reported:134.0270,amount:17.9,scope:'Separate chromatographic feature A33 has near-identical mass; do not assign a stereochemical difference from this alone.'},
 {id:'A33',name:'S-homocysteine',mz:856.10011,charge:3,rt:27.10,reported:134.0263,amount:69.1,scope:'Separate chromatographic feature A32 has near-identical mass; do not assign a stereochemical difference from this alone.'},
 {id:'A35',name:'A29 + Na',mz:858.75406,charge:3,rt:26.45,reported:141.9881,amount:7.02,scope:'Sodium-associated row; not a new independent covalent mark. Same-charge arithmetic is not a neutral covalent shift for a different ion composition.',ionChange:true},
 {id:'A4',name:'Not Cys34',mz:808.73050,charge:3,rt:28.01,reported:-9.0905,amount:3.85,nonCys:true,scope:'Not localized to Cys34. Feature count is not site-localized adduct count.'},
 {id:'A8',name:'T3 dimer',mz:811.42490,charge:6,rt:30.37,reported:2431.2483,amount:7.07,scope:'6+ dimer, not a singly modified 3+ species. Similar m/z does not imply similar neutral mass.'}
]);
const hydrogen=1.00782503223;
export function featureShift(f){
 if(f.charge!==baseline.charge)return {valid:false,reason:'Different charge / multimer: cannot use the same 3+ subtraction.'};
 const ionDifference=(f.mz-baseline.mz)*baseline.charge;
 if(f.nonCys)return {valid:false,ionDifference,reason:'This row is not localized to Cys34; its reported difference already matches the neutral same-ion subtraction, so adding the thiolate reference would be incorrect.'};
 if(f.ionChange)return {valid:false,ionDifference,reason:'Different ion composition: arithmetic gives an ion mass difference, not a covalent neutral shift.'};
 return {valid:true,ionDifference,thiolate:ionDifference+hydrogen,residual:ionDifference+hydrogen-f.reported};
}
export function occupancy(r,q){return Number.isFinite(r)&&Number.isFinite(q)&&r>=0&&q>0?r/(q+r):null}
function mount(){
 const $=id=>document.getElementById(id),selector=$('el-feature');if(!selector)return;
 function feature(){
  const f=features.find(row=>row.id===selector.value),z=featureShift(f);
  const base='<strong>'+f.id+' · '+f.name+'</strong><p>'+f.mz.toFixed(5)+' m/z · '+f.charge+'+ · '+f.rt.toFixed(2)+' min</p><p>Reported addition '+f.reported.toFixed(4)+' Da · ≈ '+f.amount.toLocaleString('en-US')+' pmol/mg HSA</p>';
  $('el-feature-result').innerHTML=base+(z.valid?'<p><b>Same-ion difference:</b> '+z.ionDifference.toFixed(5)+' Da<br><b>Thiolate-reference quantity:</b> '+z.thiolate.toFixed(5)+' Da<br><small>Residual vs rounded table entry: '+(z.residual*1000).toFixed(2)+' mDa</small></p>':'<p><b>Do not convert as a neutral covalent shift.</b> '+z.reason+(z.ionDifference!==undefined?' Arithmetic ion difference: '+z.ionDifference.toFixed(5)+' Da.':'')+'</p>')+'<p class="scope-note">'+f.scope+'</p>';
 }
 const ratio=$('el-ratio'),response=$('el-response');
 function draw(){const r=Number(ratio.value),q=Number(response.value),f=occupancy(r,q)*100;$('el-ratio-out').textContent=r.toFixed(2);$('el-response-out').textContent=q.toFixed(2);$('el-fraction').textContent=f.toFixed(2)+'%';$('el-occ-bar').style.width=f+'%';$('el-formula').textContent='f = '+r.toFixed(2)+' / ('+q.toFixed(2)+' + '+r.toFixed(2)+') = '+f.toFixed(2)+'% (illustrative)'}
 selector.addEventListener('change',feature);ratio.addEventListener('input',draw);response.addEventListener('input',draw);feature();draw();
}
if(typeof document!=='undefined')mount();
