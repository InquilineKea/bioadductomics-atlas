// Actual published fit coefficients and validation summaries from Lam et al. 2012,
// Figure 3, Results/Validation and Methods. The separate bounds and ID observations are synthetic.
export const LAM_SOURCE={pmid:"22542794",pmcid:"PMC3404459",doi:"10.1016/j.freeradbiomed.2012.03.004",fitSection:"Figure 3 / Results, Validation; Methods urine 0.125 mL diluted to 1 mL",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3404459/"};
export const fits=Object.freeze([
 {id:"water",name:"Water",m:1.2676,b:-.1144,r2:.996,color:"#345f8a",dilution:1},
 {id:"urine",name:"Diluted urine",m:1.2165,b:1.6471,r2:.996,color:"#257052",dilution:8,reported:8.11,direct:6.93,directSD:.88},
 {id:"plasma",name:"Plasma",m:.9832,b:.5885,r2:.998,color:"#ac6e28",dilution:1,reported:.65,direct:.68,directSD:.21}
]);
export const dilutionExperiment=Object.freeze([{ml:.5,suppression:78,mean:14.44,sd:.50},{ml:.25,suppression:38,mean:14.06,sd:.43},{ml:.125,suppression:0,mean:15.14,sd:.58}]);
export const relativeResponse=(x,c)=>c.m*x+c.b;
export function calibrationComparison(x){
 if(!Number.isFinite(x)||x<0||x>95)throw new RangeError("x outside modeled interval");
 const ref=fits[0];
 return fits.map(c=>{const y=relativeResponse(x,c);return {...c,y,waterInverse:(y-ref.b)/ref.m,waterIncrement:(y-c.b)/ref.m,matrixInverse:(y-c.b)/c.m,slopeRatio:c.m/ref.m}});
}
export function interceptAudit(){
 const ref=fits[0];
 return fits.slice(1).map(c=>({...c,interceptDiff:c.b-ref.b,calculated:(c.b-ref.b)/ref.m*c.dilution,reportedDelta:c.reported-c.direct}));
}
const finite=(n,name)=>{if(!Number.isFinite(n))throw new RangeError(name);return n;};
const nonneg=(n,name)=>{finite(n,name);if(n<0)throw new RangeError(name);return n;};
function bounds(center,width,{max=Infinity}={}){
 nonneg(center,"center");nonneg(width,"width");if(center>max)throw new RangeError("center beyond physical maximum");
 return [Math.max(0,center-width),Math.min(max,center+width)];
}
export function inverseBounds(args){
 const {y,dy,b,db,r,dr,f,df}=args;
 const yb=bounds(y,dy),bb=bounds(b,db),rb=bounds(r,dr,{max:1}),fb=bounds(f,df);
 const net=[yb[0]-bb[1],yb[1]-bb[0]],den=[rb[0]*fb[0],rb[1]*fb[1]];
 // Positive starting amount is only identifiable when residual recovery and response are positive.
 // If both mechanism bounds require exact zero denominator, x is unidentifiable for net=0.
 if(net[1]<0)return {state:"incompatible",low:null,high:null,point:null,net,den,yb,bb,rb,fb};
 const nominalDen=r*f,nominalNet=y-b;
 const point=nominalDen>0&&nominalNet>=0?nominalNet/nominalDen:null;
 if(den[1]===0){
  if(net[0]<=0&&net[1]>=0)return {state:"unbounded",low:0,high:Infinity,point,net,den,yb,bb,rb,fb};
  return {state:"incompatible",low:null,high:null,point:null,net,den,yb,bb,rb,fb};
 }
 const low=Math.max(0,net[0])/den[1];
 if(den[0]===0&&net[0]<=0&&net[1]>=0)return {state:"unbounded",low,high:Infinity,point,net,den,yb,bb,rb,fb};
 if(den[0]===0&&net[1]>0)return {state:"unbounded",low,high:Infinity,point,net,den,yb,bb,rb,fb};
 const high=den[0]>0?net[1]/den[0]:0;
 return {state:"bounded",low,high,point,net,den,yb,bb,rb,fb};
}
export const boundPresets={
 default:{y:12,dy:.5,b:1,db:.2,r:.8,dr:.1,f:1,df:.1},
 blank:{y:2,dy:.5,b:1.8,db:.6,r:.8,dr:.1,f:1,df:.1},
 unbounded:{y:12,dy:.5,b:1,db:.2,r:.2,dr:.5,f:1,df:.1}
};
export const ION_WINDOW={min:.087,max:.162,mean:.125,qualifierSN:10};
export function identityCheck({quant,qual,sn,coelute,crossTalk,blank}){
 nonneg(quant,"quantifier");nonneg(qual,"qualifier");nonneg(sn,"SN");
 const ratio=quant>0?qual/quant:null;
 const checks=[
 {name:"Detected quantifier / defined ratio",ok:quant>0,action:"Cannot evaluate ion ratio without a measurable quantifier peak."},
 {name:"Assay-specific qualifier ratio",ok:ratio!==null&&ratio>=ION_WINDOW.min-1e-12&&ratio<=ION_WINDOW.max+1e-12,action:"Compare authentic standard transitions, inspect underlying peak/interference and alternate chemistry. A ratio outside the study's window cannot be passed by high intensity."},
 {name:"Qualifier sensitivity (synthetic S/N gate)",ok:sn>=ION_WINDOW.qualifierSN,action:"Reacquire at independently validated sensitivity or report incomplete identification; absence of a qualifier below sensitivity is not proof of analyte absence."},
 {name:"Coelution / reference retention",ok:!!coelute,action:"Run isotope and authentic reference spikes, assess chromatography and RT window."},
 {name:"Channel overlap and interference checks",ok:!!crossTalk,action:"Run individual light/heavy standards, inspect isotope envelopes and coeluting alternatives."},
 {name:"Blank and process controls",ok:!!blank,action:"Assess carryover, reagent blank and artifactual formation before assigning endogenous identity."}
 ];
 return {ratio,checks,compatible:checks.every(c=>c.ok),missing:checks.filter(c=>!c.ok)};
}
export const idPresets={pass:{quant:4000,qual:500,sn:12,coelute:true,crossTalk:true,blank:true},ratio:{quant:4000,qual:1000,sn:15,coelute:true,crossTalk:true,blank:true},weak:{quant:1000,qual:125,sn:3,coelute:true,crossTalk:true,blank:true},interference:{quant:4000,qual:500,sn:15,coelute:true,crossTalk:false,blank:true}};
export const routes={
 endogenous:{signal:"No analyte-free authentic matrix",next:"Run a standard-addition series in separate matched aliquots alongside a solvent calibration and a justified surrogate, if needed.",readout:"Estimate both matrix-specific slope and baseline; test spike-level back-calculation, independent QC and dilution parallelism. Confirm added and endogenous analytes respond alike.",stop:"Do not label the endogenous background a reagent blank or assume the solvent slope transfers. If native bound analyte and free spike are not commutable, standard addition cannot establish release.",ref:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3404459/"},
 suppression:{signal:"Raw peak area decreases with increasing matrix",next:"Dilute the same matrix / vary extraction volume; compare post-extraction light and heavy spike signals to neat standards and evaluate the isotope ratio.",readout:"Absolute suppression and residual light/heavy response mismatch are separate. A stable ratio plus validated independent QC may preserve calibration even when both peaks shrink.",stop:"A large signal drop may move transitions below sensitivity despite a stable ratio. Do not use suppression factor twice or transfer from another matrix.",ref:"https://pubmed.ncbi.nlm.nih.gov/22542794/"},
 artifact:{signal:"Signal increases with workup time, heat or oxidation",next:"Randomized split aliquots with altered handling; include a separately distinguishable labelled native precursor before the vulnerable step, and matched product standards before and after.",readout:"Labelled product formed from labelled precursor tests conversion; early/late product standards estimate recovery over their intervening stages. Compare blanks and stabilized processing.",stop:"If conversion or loss remains material and unbounded, report workup-dependent recovered signal, not native amount.",ref:"https://pubmed.ncbi.nlm.nih.gov/17983606/"},
 isomer:{signal:"Two same-mass features or changed isomer ratio",next:"Analyze individual authentic candidates, then mixtures and co-spikes under an orthogonal separation or fragmentation; compare intact versus hydrolyzed samples for interconversion.",readout:"Baseline separation or validated deconvolution, unique qualifier evidence, isotope channel independence, and stability of each candidate through preparation.",stop:"Mass, retention of one standard, or a shared fragment alone does not establish the exact structure. If unresolved, report the class or sum with analyte-specific response uncertainty.",ref:"https://pubmed.ncbi.nlm.nih.gov/34298391/"},
 low:{signal:"Feature near the blank or below validated LLOQ",next:"Run independent low-level matrix QCs spanning the target, replicate blanks and carryover tests; evaluate qualifier detectability and quantitative precision.",readout:"Estimate bias and precision empirically at the lower range and document censoring; check linearity with back-calculated calibrators, not just R².",stop:"Report below LLOQ, detected-but-not-quantifiable, or unidentified as appropriate. Do not treat any of these as zero or use unvalidated extrapolations.",ref:"https://pubmed.ncbi.nlm.nih.gov/22542794/"},
 missing:{signal:"Parent protein persists but modified peptide is not quantified",next:"Use multiple proteases or intact target enrichment, alternative transitions and an appropriate commutable labelled modified protein / peptide standard; quantify unmodified and alternate modified forms.",readout:"Test missed-cleavage dependence, recovery and the site-specific denominator. Distinguish biological disappearance from analytically inaccessible species.",stop:"Do not infer zero occupancy from missing peptides or divide one arbitrary modified peak by protein abundance.",ref:"https://pubmed.ncbi.nlm.nih.gov/12771378/"},
 bridge:{signal:"Putative crosslink spectrum localizes only one partner",next:"Test monolink and independent-isobaric alternatives; obtain partner-specific fragment evidence for both peptides, and use appropriate crosslink-pair decoys/controls.",readout:"Both partners, linkage topology and claim-level false discovery control. A modified peptide and precursor sum need not be a site–site bridge.",stop:"Do not promote a single spectrum or peptide-level FDR to a residue-pair assignment. Record unresolved topology.",ref:"https://pubmed.ncbi.nlm.nih.gov/32029734/"},
 batch:{signal:"Biological contrast follows preparation batch or sample composition",next:"Block/randomize aliquots across days and instrument order, introduce blinded pooled QC and matrix-matched spike controls; independently match or measure tissue/cell composition.",readout:"Estimate drift and interday precision, residual group-by-batch interaction, and changes in parent-protein / canonical-base denominator.",stop:"If group and batch are perfectly confounded, a statistical correction alone cannot identify the biology. Rerun matched balanced samples.",ref:"https://pubmed.ncbi.nlm.nih.gov/22542794/"}
};
const $=id=>document.getElementById(id);
const fmt=(n,d=2)=>n===null?"n/a":n===Infinity?"unbounded":Number.isFinite(n)?Number(n).toFixed(d):"n/a";
function calibrationPlot(x){
 const W=660,H=330,L=64,T=15,R=24,B=55,pw=W-L-R,ph=H-T-B,sx=v=>L+v/95*pw,sy=v=>T+ph-(v+2)/127*ph;
 let grid="",curves="";
 for(const tick of [0,20,40,60,80,95])grid+='<line x1="'+sx(tick)+'" x2="'+sx(tick)+'" y1="'+T+'" y2="'+(T+ph)+'" stroke="#e4e6dc"/><text x="'+sx(tick)+'" y="'+(H-34)+'" text-anchor="middle" font-size="12">'+tick+'</text>';
 for(const tick of [0,25,50,75,100,125])grid+='<line y1="'+sy(tick)+'" y2="'+sy(tick)+'" x1="'+L+'" x2="'+(W-R)+'" stroke="#e4e6dc"/><text x="'+(L-8)+'" y="'+(sy(tick)+4)+'" text-anchor="end" font-size="12">'+tick+'</text>';
 for(const f of fits){curves+='<path d="M '+sx(0)+' '+sy(relativeResponse(0,f))+' L '+sx(95)+' '+sy(relativeResponse(95,f))+'" stroke="'+f.color+'" stroke-width="3" fill="none"/><circle cx="'+sx(x)+'" cy="'+sy(relativeResponse(x,f))+'" r="5" fill="'+f.color+'" stroke="#fff" stroke-width="1.5"/>';}
 return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Published water, diluted urine and plasma calibration equations; x cursor '+x+' nanomolar">'+grid+curves+'<line x1="'+sx(x)+'" x2="'+sx(x)+'" y1="'+T+'" y2="'+(T+ph)+'" stroke="#565b51" stroke-dasharray="5 5"/><path d="M '+L+' '+T+' V '+(T+ph)+' H '+(W-R)+'" fill="none" stroke="#55645a"/><text x="'+(L+pw/2)+'" y="'+(H-10)+'" text-anchor="middle" font-size="13">Added concentration (nM)</text><text transform="translate(14 '+(T+ph/2)+') rotate(-90)" text-anchor="middle" font-size="12">Reported relative response</text></svg><div class="cal-legend">'+fits.map(f=>'<span><i style="background:'+f.color+'"></i>'+f.name+'</span>').join("")+'</div>';
}
function renderCalibration(){
 const x=+$("calSpike").value;$("calSpikeVal").textContent=fmt(x,1)+" nM";$("calPlot").innerHTML=calibrationPlot(x);
 const d=calibrationComparison(x);
 $("calReadout").innerHTML='<div class="table-scroller"><table class="narrow-table"><thead><tr><th>Matrix</th><th>Predicted y</th><th>Water slope + intercept inversion*</th><th>Water slope, own baseline†</th></tr></thead><tbody>'+d.map(c=>'<tr><th scope="row">'+c.name+'</th><td>'+fmt(c.y)+'</td><td>'+fmt(c.waterInverse)+' nM</td><td>'+fmt(c.waterIncrement)+' nM</td></tr>').join("")+'</tbody></table></div><p class="micro">*Subtract water fit intercept then divide by water slope. †Subtract this matrix’s own intercept but divide by water slope. Correct matrix inversion gives '+fmt(x,1)+' nM added in all three fits.</p>';
}
function renderStudy(){
 $("calAuditRows").innerHTML=interceptAudit().map(c=>'<tr><th scope="row">'+c.name+'</th><td>'+fmt(c.interceptDiff,4)+' / 1.2676 × '+c.dilution+' = <b>'+fmt(c.calculated,3)+' nM</b></td><td>'+fmt(c.reported,2)+' nM</td></tr>').join("");
 $("dilutionGrid").innerHTML=dilutionExperiment.map(d=>'<article><span class="eyebrow">'+d.ml+' mL urine</span><strong>'+d.suppression+'% suppression</strong><div class="dilution-bar"><i style="width:'+d.suppression+'%"></i></div><b>'+fmt(d.mean)+' ± '+fmt(d.sd)+' nM</b><small>Calibrated concentration</small></article>').join("");
}
const boundIDs={y:"by",dy:"dy",b:"bb",db:"db",r:"br",dr:"dr",f:"bf",df:"df"};
function readBounds(){
 return Object.fromEntries(Object.entries(boundIDs).map(([k,id])=>[k,+$(id).value]));
}
function width(x){return x.state==="bounded"?x.high-x.low:Infinity;}
function renderBounds(){
 const a=readBounds();
 for(const [k,id] of Object.entries(boundIDs))$(id+"Out").textContent=fmt(a[k],2);
 const x=inverseBounds(a);
 if(x.state==="incompatible"){
  $("boundResult").innerHTML='<div class="bound-status warn">No compatible nonnegative amount</div><p>The permitted blank/signal and recovery/response bounds cannot explain this observation under the stated model.</p>';
  $("boundPlot").innerHTML="";
 }else{
  const b=x.state==="bounded"?fmt(x.low)+" – "+fmt(x.high)+" pmol":"≥ "+fmt(x.low)+" pmol; no finite upper bound";
  $("boundResult").innerHTML='<div class="bound-status">'+b+'</div><p>Nominal inversion: '+fmt(x.point)+' pmol. Net signal bounds '+fmt(x.net[0])+' to '+fmt(x.net[1])+'. Product r·f bounds '+fmt(x.den[0],3)+' to '+fmt(x.den[1],3)+'.</p>'+(x.low<=0?'<p class="bound-caution">A zero starting amount is compatible with these bounds; this does not establish a quantitatively positive burden.</p>':'');
  const max=x.state==="bounded"?Math.max(1,x.high*1.1):Math.max(1,x.low*2,x.point??0);const start=100*x.low/max,span=x.high===Infinity?100-start:100*(x.high-x.low)/max;
  $("boundPlot").innerHTML='<div class="bp-track"><span style="left:'+Math.min(100,start)+'%;width:'+Math.min(100,span)+'%" class="'+(x.state==="unbounded"?"unbounded":"bounded")+'"></span></div><div class="scale-labels"><span>0 pmol</span><span>'+fmt(max,1)+' pmol'+(x.state==="unbounded"?" (continues →)":"")+'</span></div>';
 }
 const dimensions=[["dy","Signal"],["db","Blank"],["dr","Recovery"],["df","Residual response"]];
 $("boundSensitivity").innerHTML='<div class="table-scroller"><table class="narrow-table"><caption>Set a single half-width to zero, keep its center unchanged</caption><tbody>'+dimensions.map(([key,label])=>{let w=inverseBounds({...a,[key]:0});return '<tr><th scope="row">'+label+'</th><td>'+(w.state==="incompatible"?"incompatible":w.state==="unbounded"?"unbounded":fmt(width(w))+" pmol width")+'</td></tr>';}).join("")+'</tbody></table></div><small>One-factor sensitivity is not a variance decomposition; changing a bound does not prove any parameter was measured with that precision.</small>';
}
function applyBoundsPreset(name){const a=boundPresets[name];if(!a)return;for(const [k,id] of Object.entries(boundIDs))$(id).value=a[k];renderBounds();}
function readIdentity(){return {quant:+$("iq").value,qual:+$("il").value,sn:+$("sn").value,coelute:$("coelute").checked,crossTalk:$("crossTalk").checked,blank:$("idBlank").checked};}
function renderIdentity(){
 const a=readIdentity(),d=identityCheck(a);
 for(const [id,v] of Object.entries({iq:a.quant,il:a.qual,sn:a.sn}))$(id+"Out").textContent=fmt(v,0);
 $("idResult").innerHTML='<p class="bound-status '+(d.compatible?"pass":"warn")+'">'+(d.compatible?"Compatible with these gates":"Identification gate not satisfied")+'</p><p>Observed area ratio: <b>'+fmt(d.ratio,4)+'</b>. Study interval '+fmt(ION_WINDOW.min,3)+'–'+fmt(ION_WINDOW.max,3)+'.</p><ul class="checklist-result">'+d.checks.map(c=>'<li class="'+(c.ok?"pass":"warn")+'"><span>'+(c.ok?"✓":"×")+'</span>'+c.name+'</li>').join("")+'</ul>';
 const max=.30,ratio=d.ratio;
 $("ionGauge").innerHTML='<div class="bp-track"><span class="accept" style="left:'+100*ION_WINDOW.min/max+'%;width:'+100*(ION_WINDOW.max-ION_WINDOW.min)/max+'%"></span>'+(ratio===null?"":'<i class="needle" style="left:'+Math.min(100,ratio/max*100)+'%" aria-label="Observed ratio"></i>')+'</div><div class="scale-labels"><span>0</span><span>0.30'+(ratio>max?" (observed exceeds scale)":"")+'</span></div>';
 $("idLessons").innerHTML=d.missing.length?'<h3>Discriminating follow-up</h3><ul>'+d.missing.map(c=>'<li>'+c.action+'</li>').join("")+'</ul>':'<p>All modeled checks pass. Record the scope of the identification and challenge plausible isomers or other coeluting compounds; these gates are not proof of full structural identity.</p>';
}
function applyIDPreset(name){const a=idPresets[name];if(!a)return;$("iq").value=a.quant;$("il").value=a.qual;$("sn").value=a.sn;$("coelute").checked=a.coelute;$("crossTalk").checked=a.crossTalk;$("idBlank").checked=a.blank;renderIdentity();}
function renderTree(){
 const r=routes[$("failureMode").value];if(!r)return;
 $("treePath").innerHTML='<span>Observation</span><b>↓</b><span>Discriminating control</span><b>↓</b><span>Readout</span><b>↓</b><span>Report / stop</span>';
 $("treeResult").innerHTML='<p class="eyebrow">Observed failure</p><h3>'+r.signal+'</h3><p class="eyebrow">Next experiment</p><p>'+r.next+'</p><p class="eyebrow">Expected discriminating readout</p><p>'+r.readout+'</p><div class="takeaway"><b>Stop or narrow the claim:</b> '+r.stop+'</div><a href="'+r.ref+'">Primary method / validation example ↗</a>';
}
export function bootCalibration(){
 $("calSpike").addEventListener("input",renderCalibration);
 Object.values(boundIDs).forEach(id=>$(id).addEventListener("input",renderBounds));
 document.querySelectorAll("[data-bound-preset]").forEach(b=>b.addEventListener("click",()=>applyBoundsPreset(b.dataset.boundPreset)));
 ["iq","il","sn","coelute","crossTalk","idBlank"].forEach(id=>$(id).addEventListener("input",renderIdentity));
 document.querySelectorAll("[data-id-preset]").forEach(b=>b.addEventListener("click",()=>applyIDPreset(b.dataset.idPreset)));
 $("failureMode").addEventListener("change",renderTree);
 renderStudy();renderCalibration();renderBounds();renderIdentity();renderTree();
}
if(typeof document!=="undefined")bootCalibration();