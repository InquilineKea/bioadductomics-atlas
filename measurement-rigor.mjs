// Dependency-free workbench. All input examples are hypothetical; no sample measurements are retained.
export const delta58 = 2*12 + 2*1.00782503223 + 2*15.99491461957;
export const delta54 = 3*12 + 2*1.00782503223 + 15.99491461957;
const validate = (x,lo,hi,name) => { if(!Number.isFinite(x) || x<lo || x>hi) throw new RangeError(name); return x; };
const frac = (m,u)=>m+u>0?m/(m+u):null;
export function correctedTrue(q,a){
 validate(q,0,1,'apparent fraction');validate(a,0,1,'conversion fraction');
 if(a===1||a>q+1e-12)return null;
 return Math.min(1,Math.max(0,(q-a)/(1-a)));
}
export function simulate({total,p,a,rM,rU,k}){
 validate(total,0,Infinity,'parent pool');validate(p,0,1,'occupancy');validate(a,0,1,'artifact rate');validate(rM,Number.MIN_VALUE,1,'modified recovery');validate(rU,Number.MIN_VALUE,1,'unmodified recovery');validate(k,Number.MIN_VALUE,Infinity,'relative response');
 const trueM = total*p, trueU=total*(1-p), created=trueU*a;
 const afterM=trueM+created,afterU=trueU-created;
 const recM=afterM*rM,recU=afterU*rU;
 const signalM=recM*k,signalU=recU;
 const raw=frac(signalM,signalU),post=frac(recM,recU),early=frac(afterM,afterU);
 return {total,p:total>0?p:null,a,trueM,trueU,created,afterM,afterU,recM,recU,signalM,signalU,raw,post,early,tracer:early===null?null:correctedTrue(early,a)};
}
export function occupancyBounds(q,upperA){
 validate(q,0,1,'apparent fraction');validate(upperA,0,1,'artifact upper bound');
 if(q===1)return {low:upperA===1?0:1,high:1,maxFeasible:upperA,limited:false,nonIdentifiable:upperA===1};
 const maxFeasible=Math.min(q,upperA);
 return {low:correctedTrue(q,maxFeasible),high:q,maxFeasible,limited:upperA>q,nonIdentifiable:false};
}
const aa={A:71.037113805,K:128.094963015,V:99.068413945,L:113.084063975,Q:128.05857754};
export const sequence='AKVLKQ';
export function fragmentMass(seq,ion,n,site,delta=delta58){
 if(!['b','y'].includes(ion)||!Number.isInteger(n)||n<1||n>=seq.length||!Number.isInteger(site)||site<1||site>seq.length||!Object.hasOwn(aa,seq[site-1]))throw new RangeError('invalid fragment');
 const indices=(ion==='b'?Array.from({length:n},(_,i)=>i+1):Array.from({length:n},(_,i)=>seq.length-n+i+1));
 return indices.reduce((s,i)=>{if(!Object.hasOwn(aa,seq[i-1]))throw new RangeError('unknown residue');return s+aa[seq[i-1]];},1.007276466621+(ion==='y'?18.01056468403:0))+(indices.includes(site)?delta:0);
}
export function ionTable(observedSite){
 if(![2,5].includes(observedSite))throw new RangeError('site');
 return ['b','y'].flatMap(ion=>Array.from({length:5},(_,i)=>{
  const n=i+1,A=fragmentMass(sequence,ion,n,2),B=fragmentMass(sequence,ion,n,5);
  return {id:ion+n,A,B,observed:observedSite===2?A:B,diagnostic:Math.abs(A-B)>.005};
 }));
}
export function compatibleSites(observations,tolerance=.005){
 return [2,5].filter(site=>observations.every(o=>Math.abs(fragmentMass(sequence,o.id[0],Number(o.id.slice(1)),site)-o.observed)<=tolerance));
}
export const CONTROL={total:100,p:.05,a:0,rM:.8,rU:.8,k:1};
export const PRESETS={
 confounded:{total:100,p:.05,a:.03,rM:.65,rU:.85,k:2},
 protein:{total:200,p:.05,a:0,rM:.8,rU:.8,k:1},
 masked:{total:100,p:.10,a:0,rM:.4,rU:.8,k:1},
 ideal:{...CONTROL}
};
const gateDefs={
 repeat:['Replicate peak, mass accuracy, charge and ion composition confirmed','Distinguishes a repeatable signal from noise, sodium/adducted ions, isotope satellites and charge/multimer confusion.'],
 blank:['Solvent, process and matrix blanks exclude contamination/carryover','Rules out instrument memory and background introduced during preparation; blank matrices may be chemically different.'],
 std:['Coeluting authentic standards, qualifier transitions, and competing isomers tested','Mass or elemental formula alone does not distinguish constitutional or stereochemical isomers. A single standard cannot exclude all alternatives.'],
 art:['Preparation artifacts assessed using split workup and labelled precursor controls','Tests creation/interconversion ex vivo; labelled product alone cannot measure incorporation from native precursor.'],
 cal:['Matched labelled product calibration, response linearity, LOQ and recovery established','Raw signal depends on analyte-specific response, recovery and sample matrix. Spike timing must match the loss mechanism.'],
 matrix:['Specify sample fraction, parent pool and commutable recovery controls','A free analyte extracted after digestion need not reflect total protein-bound adduct.'],
 peptide:['Intact modified peptide and site-discriminating fragments with localization uncertainty','Hydrolysate measurements remove peptide sequence; a peptide-level shift can remain compatible with multiple residues.'],
 denom:['Both modified and unmodified site forms calibrated; alternative/missing states assessed','The site-specific denominator includes molecules bearing that residue, rather than just the detectable modified peptide.'],
 paired:['Fragments from both crosslinked peptide partners and supported bonding topology','Precursor sum alone is compatible with two independent marks or other peptide pairs.'],
 pairFDR:['Error controlled at residue/protein-pair claim level, including appropriate decoys','Spectrum-level error can inflate after aggregating distinct sites or protein pairs.'],
 native:['Native vs induced link and chemistry artifact evaluated','Rules out linkage introduced by workup or exogenous crosslinking rather than endogenous damage.'],
 effect:['Independent target-specific perturbation and functional readout','A correlation between damage and dysfunction can result from turnover, exposure or tissue-composition confounding.'],
 rescue:['Orthogonal restoration/rescue or counterfactual control for competing damage','Tests whether the particular lesion, rather than a co-produced lesion or general stress response, mediates the effect.'],
 bio:['Independent biological replicates, randomized batch, matched context and uncertainty','Technical replicate precision is not biological replication or a causal contrast.']
};
export const claims={
 identity:{gates:['repeat','blank','std','art'],contrast:'For this molecule and sample fraction, matched authentic/isomer standards and split process controls distinguish the proposed identity from competing assignments.'},
 amount:{gates:['repeat','blank','std','art','cal','matrix'],contrast:'Calibrated mol confirmed analyte per defined mass/volume (free and protein-bound separate) in the same matrix; predefine calibration and handling sensitivity.'},
 site:{gates:['repeat','blank','std','art','cal','matrix','peptide','denom'],contrast:'Mol modified residue divided by all molecules carrying that residue, with uncertainty and missing-state sensitivity. Compare matched biological samples and use site-resolving validation.'},
 bridge:{gates:['repeat','blank','std','art','paired','pairFDR','native'],contrast:'A structurally supported pair of peptide/residue partners connected by the named bridge; compare alternative same-mass topologies. Add calibrated recovery and a sample denominator before claiming absolute bridge burden.'},
 mechanism:{gates:['repeat','blank','std','art','cal','matrix','effect','rescue','bio'],contrast:'Predefine exposure-matched perturbation versus control, verified target engagement, a functional endpoint, and alternative chemistry, turnover, or other damage. A tissue-average effect does not establish site-level causality; add site-specific evidence if that is the mechanism.'}
};
const $=id=>document.getElementById(id);
const fmt=(v,d=3)=>v===null?'n/a':Number.isFinite(v)?Number(v).toFixed(d):'n/a';
const percent=v=>v===null?'n/a':fmt(v*100,2)+'%';
const fracRatio=(a,b)=>b===0?null:a/b;
function renderQuant(){
 const B={total:+$('total').value,p:+$('occup').value/100,a:+$('artifact').value/100,rM:+$('recoverM').value/100,rU:+$('recoverU').value/100,k:10**(+$('response').value)};
 const A=simulate(CONTROL),b=simulate(B);
 for(const [id,v] of Object.entries({total:B.total+' pmol',occup:percent(B.p),artifact:percent(B.a),recoverM:percent(B.rM),recoverU:percent(B.rU),response:fmt(B.k,2)+'×'}))$(id+'Val').textContent=v;
 const fold=fracRatio(b.signalM,A.signalM),trueFold=fracRatio(b.trueM,A.trueM);
 $('summary').innerHTML='<div><small>True B occupancy</small><strong>'+percent(B.p)+'</strong></div><div class="warning"><small>B raw area fraction</small><strong>'+percent(b.raw)+'</strong></div><div><small>B/A modified peak area</small><strong>'+fmt(fold,2)+'×</strong></div>';
 const rows=[['True fraction','p'],['Raw area fraction','raw'],['Matched late product spike','post'],['Ideal matched early pair','early'],['Plus artifact tracer','tracer']];
 const series=(lab,v,cl)=>'<div class="series"><span>'+lab+'</span><div class="bar-track" role="img" aria-label="'+lab+' '+percent(v)+'"><div class="bar-fill '+cl+'" style="width:'+((v??0)*100).toFixed(4)+'%"></div></div><span>'+percent(v)+'</span></div>';
 $('bars').innerHTML='<div class="chart-legend"><span>A (reference)</span><span class="b">B (adjustable)</span><span>Bar scale 0–100%</span></div>'+rows.map(([label,key])=>'<div class="bar-row"><span class="bar-title">'+label+'</span><div>'+series('A',A[key],'')+series('B',b[key],'b')+'</div></div>').join('');
 $('stageRows').innerHTML=[['True modified pool (pmol)','trueM'],['True unmodified pool (pmol)','trueU'],['Ex vivo product formed (pmol)','created'],['After formation, modified (pmol)','afterM'],['Recovered modified (pmol)','recM'],['Recovered unmodified (pmol)','recU'],['Modified peak area (arbitrary)','signalM'],['Unmodified peak area (arbitrary)','signalU']].map(([label,key])=>'<tr><th scope="row">'+label+'</th><td>'+fmt(A[key],2)+'</td><td>'+fmt(b[key],2)+'</td></tr>').join('');
 let verdict=Math.abs(B.p-CONTROL.p)<1e-12?'True occupancy is unchanged. ':B.p>CONTROL.p?'True occupancy is higher in B. ':'True occupancy is lower in B. ';
 $('interpret').textContent=verdict+'The true modified amount changes '+fmt(trueFold,2)+'× while modified peak area changes '+fmt(fold,2)+'×. Even the ideal pre-workup correction estimates '+percent(b.early)+' including '+fmt(b.created,2)+' pmol of workup-created product. Only independent, representative precursor-tracer evidence resolves that confound in this model.';
}
function applyPreset(name){
 const p=PRESETS[name];if(!p)return;
 const values={total:p.total,occup:p.p*100,artifact:p.a*100,recoverM:p.rM*100,recoverU:p.rU*100,response:Math.round(Math.log10(p.k)*200)/200};
 for(const [id,value] of Object.entries(values))$(id).value=value;
 document.querySelectorAll('[data-preset]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.preset===name)));
 renderQuant();
}
function renderBounds(){
 const q=+$('qval').value/100, a=+$('amax').value/100, b=occupancyBounds(q,a);
 $('qOut').textContent=percent(q);$('aOut').textContent=percent(a);
 $('intervalText').innerHTML='<strong>'+percent(b.low)+' – '+percent(b.high)+'</strong><span>True occupancy compatible with the model</span>';
 const l=(b.low??0)*200,w=((b.high??0)-(b.low??0))*200; $('interval').style.left=l+'%';$('interval').style.width=Math.max(0,w)+'%';
 $('intervalNote').textContent=b.limited?'Conversion rates above '+percent(q)+' cannot fit this exact q with a nonnegative true burden. The model-compatible conversion range is 0–'+percent(b.maxFeasible)+'.':'Even with exact calibration, unknown artifact conversion creates a range of possible starting burdens.';
}
const selected=new Set();
function localRows(){
 const rows=ionTable(+$('truth').value);
 $('ionRows').innerHTML=rows.map(r=>'<tr class="'+(r.diagnostic?'diagnostic':'')+'"><td><input type="checkbox" aria-label="Include '+r.id+'" data-ion="'+r.id+'" '+(selected.has(r.id)?'checked':'')+'></td><th scope="row">'+r.id+'</th><td>'+fmt(r.A,5)+'</td><td>'+fmt(r.B,5)+'</td><td>'+fmt(r.observed,5)+'</td><td>'+(r.diagnostic?'Site-sensitive':'Same mass')+'</td></tr>').join('');
 localResult();
}
function localResult(){
 const all=ionTable(+$('truth').value),o=all.filter(r=>selected.has(r.id)),compat=compatibleSites(o);
 $('localResult').textContent='Selected '+o.length+' ions: '+(compat.length===2?'K2 and K5 both remain compatible. Undiagnostic fragments cannot locate the modification.':compat.length===1?'K'+compat[0]+' alone is compatible within 0.005 Da in this synthetic two-site candidate set. This is not a real localization probability.':'Neither candidate matches. Revisit the model or spectrum assignment.')+' CML vs GALA remains unresolved by the shared mass.';
}
function updateChecks(){
 const c=claims[$('claimSelect').value];
 $('claimChecks').innerHTML=c.gates.map(k=>'<label class="claim-check"><input type="checkbox" data-gate="'+k+'"><span>'+gateDefs[k][0]+'</span></label>').join('');
 $('contrast').textContent=c.contrast;claimResult();
}
function claimResult(){
 const c=claims[$('claimSelect').value],done=new Set(Array.from(document.querySelectorAll('[data-gate]:checked')).map(e=>e.dataset.gate));
 const remaining=c.gates.filter(k=>!done.has(k));
 $('claimVerdict').className='verdict'+(remaining.length?' blocked':'');
 $('claimVerdict').textContent=remaining.length?'This claim still has '+remaining.length+' unresolved evidence requirements. Report the narrower result until these are addressed.':'All listed design checks are marked. A potentially testable claim, not proof: inspect actual raw data, uncertainty and residual alternatives.';
 $('missing').innerHTML=remaining.length?remaining.map(k=>'<li><b>'+gateDefs[k][0]+':</b> '+gateDefs[k][1]+'</li>').join(''):'<li>Confirm controls actually worked for this sample and independently reproduce the result.</li>';
}
function boot(){
 document.querySelectorAll('[data-preset]').forEach(btn=>btn.addEventListener('click',()=>applyPreset(btn.dataset.preset)));
 for(const id of ['total','occup','artifact','recoverM','recoverU','response'])$(id).addEventListener('input',()=>{document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed','false'));renderQuant();});
 for(const id of ['qval','amax'])$(id).addEventListener('input',renderBounds);
 $('truth').addEventListener('change',localRows);
 $('ionRows').addEventListener('change',ev=>{const ion=ev.target.dataset.ion;if(!ion)return;ev.target.checked?selected.add(ion):selected.delete(ion);localResult();});
 $('clearIons').addEventListener('click',()=>{selected.clear();localRows();});
 $('noninform').addEventListener('click',()=>{selected.clear();ionTable(+$('truth').value).filter(r=>!r.diagnostic).forEach(r=>selected.add(r.id));localRows();});
 $('diag').addEventListener('click',()=>{selected.clear();ionTable(+$('truth').value).filter(r=>r.diagnostic).forEach(r=>selected.add(r.id));localRows();});
 $('claimSelect').addEventListener('change',updateChecks);$('claimChecks').addEventListener('change',claimResult);$('claimReset').addEventListener('click',updateChecks);
 applyPreset('confounded');renderBounds();localRows();updateChecks();
}
if(typeof document!=='undefined')boot();