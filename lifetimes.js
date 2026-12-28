const percent=x=>x>0&&x<.0001?displayNumber(x*100)+'%':(x*100).toFixed(2)+'%';
const turnoverRate=half=>half?Math.LN2/half:0;
function siteFraction(on,off,time,start=0){
  const rate=on+off;
  return rate?start*Math.exp(-rate*time)-on/rate*Math.expm1(-rate*time):start;
}
function seeded(seed){
  let state=seed>>>0;
  return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return (state+.5)/4294967296;};
}
function ageScenario(age,since,change,remaining,k,repair,half){
  const turnover=turnoverRate(half),loss=repair+turnover;
  const elapsed=Math.max(0,age-since),pre=Math.min(elapsed,Math.max(0,change-since));
  const prior=siteFraction(k,loss,pre),after=elapsed-pre;
  return {
    modified:siteFraction(k*remaining,loss,after,prior),
    constant:siteFraction(k,loss,elapsed),
    old:prior*Math.exp(-loss*after),
    initial:Math.exp(-turnover*elapsed),
    mean:turnover?-Math.expm1(-turnover*elapsed)/turnover:elapsed
  };
}
function clockLab(){
  const presets=[['Cartilage collagen',117,'cartilage'],['Skin collagen',15,'cartilage'],['Aggrecan · pentosidine estimate',19.5,'aggrecan'],['Aggrecan · D-Asp estimate',23.5,'aggrecan'],['No replacement · ideal limit',0],['Rapid replacement · hypothetical',.055],
    ['Lung elastin · exponential approximation',74*Math.LN2,'lung'],['Lens nucleus · idealized retention',0,'lens']];
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('clockPreset','Residence model',presets.map(([n],i)=>[i,n]),0)}
    ${labLink('aging')}${labLink('accumulation')}${scenario('Scenario, not a biological age test')}</div>
    <div class="labSplit"><div class="labPaper" id="timeline"></div><div class="labPaper labInputs">
    ${ranges('age','Chronological age (y)',0,110,80)}${ranges('birth','Pool first made at age',0,110,0)}
    ${ranges('switchAge','Exposure changes at age',0,110,50)}${ranges('remaining','New exposure (% of initial)',0,200,70)}
    ${numberInput('clockHalf','Replacement half-life (y; 0 = off)',117,0,1e5)}
    ${numberInput('acquire','Assumed formation (/y)',.02,0,1e4)}${numberInput('clockRepair','Assumed removal (/y)',0,0,1e4)}</div></div>
    <p class="labNote">Constant pool size; replacement is memoryless and resets the mark. Formation scales linearly with exposure; loss = repair + ln(2)/half-life. Survival of existing marks is independent of subsequent formation. An estimate from one tissue is not a rate for a particular modification.</p>
    <div class="twoLab"><div class="labPaper">${reported('Human · radiocarbon')}<h3>Lens fractions differ</h3>
    <p>Most nuclear crystallin carbon dates to around birth. Soluble protein can nevertheless contain younger carbon than the paired insoluble fraction. The no-replacement limit is an illustration, not a measured rate for the whole lens. ${cite(['18231610','23441119'])}</p>${labLink('aging','lens')}</div>
    <div class="labPaper">${reported('Rat brain · isotope chase')}<h3>Nuclear pores, myelin & histones</h3>
    <p>Heavy peptides persisted in selected protein complexes a year into the chase. Persistence of a labelled subpopulation does not establish a human half-life or a damage rate. ${cite(['22300851','23993091'])}</p>${labLink('cell','h3succ')}</div></div>`;
  function update(){
    const out=$('#timeline');
    try{
      readRanges();
      const age=+$('#age').value,born=+$('#birth').value,change=+$('#switchAge').value,half=readNumber('clockHalf');
      if(born>age)throw Error('The selected pool has not been synthesized yet.');
      const k=readNumber('acquire'),r=readNumber('clockRepair'),frac=+$('#remaining').value/100;
      const at=t=>ageScenario(t,born,change,frac,k,r,half);
      const p=at(age),points=Array.from({length:101},(_,i)=>at(age*i/100));
      const [,original,study]=presets[+$('#clockPreset').value],ts=tissueStudies.find(t=>t.id===study);
      const span=age-born,step=span/8,rate=turnoverRate(half);
      const bins=Array.from({length:8},(_,i)=>Math.exp(-rate*i*step)-(i===7?0:Math.exp(-rate*(i+1)*step)));
      const source=original!==half||!study?scenario('User-selected turnover'):
        study==='lung'?calculated('74 y mean residence × ln 2')+`<p>Human lung elastin carbon, mean 74 y (95% limits 40–174). The half-life conversion assumes exponential renewal. Not arterial elastin. ${cite(['2022748'])}</p>`:
        study==='lens'?scenario('Idealized lens fraction')+' '+cite(['18231610','23441119']):reported('Published half-life estimate')+' '+cite(ts.refs);
      out.innerHTML=`${source}
        <h2>${displayNumber(p.mean)} years mean molecular age</h2>
        <p>Mean synthesis age ${displayNumber(age-p.mean)} · ${percent(p.initial)} of the founding cohort survives.</p>
        <p>${displayNumber(k*(Math.min(span,Math.max(0,change-born))+frac*Math.max(0,age-Math.max(change,born))))} integrated formation hazard for an always-free founding site.</p>
        ${lineChart([['constant','#b75931'],['modified','#146857'],['old','#526ba1']].map(([key,c])=>[points.map((v,i)=>key==='old'&&age*i/100<change?0:v[key]),c]),age)}
        <small>Organism age / y → fraction modified</small>
        <p>Green: changed exposure ${percent(p.modified)}. Rust: unchanged ${percent(p.constant)}. Blue: ${change>age?'change still in the future':percent(p.old)+' of the pool still bears a pre-change mark'}.</p>
        <h3>Molecular ages now</h3>${bins.map((v,i)=>`<div class="barLine">${+(i*step).toFixed(1)}–${+((i+1)*step).toFixed(1)} y<meter value="${v}"></meter>${percent(v)}</div>`).join('')}
        <small>The last bin includes the founding cohort. Age zero means newly made.</small>`;
    }catch(e){out.textContent=e.message;}
  }
  $('#clockPreset').onchange=e=>{$('#clockHalf').value=presets[+e.target.value][1];update();};
  $('.labInputs').oninput=update;update();
}
const stressors=[
  ['Glucose','LYS','schiff'],['Methylglyoxal','ARG','mgh1'],['4-HNE','CYS HIS LYS','hne'],
  ['Oxidant equivalent','CYS MET','soh'],['Fumarate','CYS','succination']
];
// Exact continuous-time history up to the selected time. One replacement
// event clears the entire molecule, not independently chosen residues.
function siteHistory(rates,repair,replacement,t,seed){
  const random=seeded(seed),marked=new Set(),events=[];
  let now=0;
  while(events.length<4000){
    const weights=rates.map((k,i)=>marked.has(i)?repair:k);
    const total=weights.reduce((s,k)=>s+k,replacement);
    if(!total)break;
    now-=Math.log(random())/total;
    if(now>t)break;
    let v=random()*total-replacement;
    if(v<0){marked.clear();events.push([now,-1,'Replacement']);continue;}
    const i=weights.findIndex(k=>(v-=k)<0);
    if(i<0)break;
    if(marked.has(i)){marked.delete(i);events.push([now,i,'Removal']);}
    else{marked.add(i);events.push([now,i,'Addition']);}
  }
  if(events.length===4000)throw Error('More than 4,000 events. Shorten the history or use the population view.');
  return {events,marked};
}
function accumulationLab(params){
  const id=labChoice(params,'id',Object.keys(pockets)),p=pockets[id];
  const measured=id==='1AO6'&&params.get('rates')==='hne';
  const residues=p.trace.map(([seq,res])=>({seq,res,mapped:p.sites.find(s=>s.seq===seq),
    fit:experiments.find(e=>e.siteEstimate?.chain===id&&e.siteEstimate.seq===seq)}))
    .filter(r=>measured?r.fit:stressors.some(([,sites])=>sites.includes(r.res)));
  const model=proteinModel(p,p.sites[0],true);
  const mapping=residues.map(r=>p.trace.findIndex(t=>t[0]===r.seq));
  const label=i=>residues[i].res+residues[i].seq;
  let seed=17,selected=0;
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('pool','Reference chain',Object.entries(pockets).map(([k,p])=>[k,p.name]),id)}
    ${jump(measured?'All sites · hypothetical':'Albumin · reported HNE fits',labHref('accumulation','1AO6')+(measured?'':'&rates=hne'))}
    ${labSelect('historyKind','Display',[['expected','Population mean'],['sample','One molecule']],'expected')}
    <button id="reroll">New history</button>${labLink('clock')}${labLink('kinetics','schiff')}</div>
    <div class="labSplit"><div><div class="labStage"><div class="stageCaption"><small>${id} · Cα trace</small><b>${p.name}</b></div>
    ${labCanvas('damageView','Simulated site occupancy')}</div><p>${measured?calculated('Simulated from reported estimates'):scenario('Hypothetical rates')} Teal → gold → red: increasing occupancy. Gray: outside the model. Select a colored site.</p>
    <div class="labPaper" id="historyReport"></div></div><div class="labPaper labInputs">
      ${ranges('poolTime','Elapsed time (log₁₀ s)',0,9.5,measured?3:6,.05)}
      ${numberInput('halfDays','Replacement half-life (days, 0 = off)',measured?0:20,0,1e7)}
      ${numberInput('removeDaily','Mark removal (/day)',measured?0:.01,0,1e5)}
      ${measured?`<h3>Albumin · 4-HNE</h3>${numberInput('hneDose','Assumed free HNE (µM)',1,0,1e7)}
        <small>Reported k₂ estimates from different studies. His242/247 was not resolved to one residue. The printed His510 rate conflicts with the stated order. Both are excluded. ${cite(['22689617'])} Gray means unmodeled, not protected.</small>`:`
      <h3>Assumed exposures</h3><small>Two inputs per class: µM and M⁻¹ s⁻¹. No site-specific rate is implied.</small>
      ${stressors.map(([name,sites],i)=>`<div class="twoLab">${numberInput('stress'+i,name+' · µM',[5000,1,1,1,10][i],0,1e7)}${numberInput('attack'+i,sites+' · k',[.0001,.05,.1,.1,.01][i],0,1e7)}</div>`).join('')}
      ${ranges('quench','Oxidant scavenged (%)',0,100,0)}
      <details><summary>Hypothetical environment</summary>
        ${numberInput('poolTemp','Temperature (°C)',37,0,95)}
        ${numberInput('poolBarrier','Common assumed Eₐ (kJ/mol)',0,0,500)}
        ${numberInput('poolPH','pH',7.4,0,14)}
        ${numberInput('poolPK','Cys pKₐ (assumed)',8.3,0,14)}
        <p>Input k values refer to 37 °C, pH 7.4. Optional Arrhenius scaling applies to formation only. Cysteine rates scale with the thiolate fraction relative to pH 7.4. This limiting model neglects folding and changes in electrophile speciation.</p>
      </details>`}
      ${labSelect('poolSite','Residue',residues.map((r,i)=>[i,label(i)]),0)}
      ${measured?'':numberInput('siteFactor','Selected site multiplier',1,0,1e4)+'<button id="clearFactors">Reset all site multipliers</button>'}
    </div></div>
    <p class="labNote">Initially bare sites use a summed hazard Σ kᵢ[Eᵢ] for eligible classes, a common first-order removal and whole-molecule turnover. The first event blocks further addition until removal. The model pools marks, not secondary products. The reference fits use fixed experimental conditions. Changing the environment in the hypothetical model does not adjust the source data. For a measured albumin-average imine rate at 37 °C, pH 7.4, open Kinetics ${cite(['23891854'])}.</p>`;
  const view=moleculeView($('#damageView'),idx=>{const i=mapping.indexOf(idx.at(-1));if(i>=0)choose(i);});
  const factors=residues.map(()=>1);
  function choose(i){selected=i;$('#poolSite').value=i;if(!measured)$('#siteFactor').value=factors[i];update();}
  function formationRates(){
    if(measured)return residues.map(({fit})=>fit.siteEstimate.k*readNumber('hneDose')*1e-6);
    factors[selected]=readNumber('siteFactor');
    const temp=shiftedRate(1,readNumber('poolBarrier'),37,readNumber('poolTemp'));
    const pk=readNumber('poolPK'),thiolate=(1+10**(pk-7.4))/(1+10**(pk-readNumber('poolPH')));
    const dose=stressors.map((_,j)=>readNumber('stress'+j)*1e-6*readNumber('attack'+j)*(j===3?1-$('#quench').value/100:1));
    return residues.map(({res},i)=>temp*(res==='CYS'?thiolate:1)*factors[i]*
      stressors.reduce((s,[,sites],j)=>s+(sites.includes(res)?dose[j]:0),0));
  }
  function update(){
    const out=$('#historyReport');
    try{
      readRanges();
      const time=10**+$('#poolTime').value,turn=turnoverRate(readNumber('halfDays')*86400),repair=readNumber('removeDaily')/86400;
      const rates=formationRates();
      const sample=$('#historyKind').value==='sample'?siteHistory(rates,repair,turn,time,seed):null;
      const values=rates.map((k,i)=>sample?Number(sample.marked.has(i)):siteFraction(k,repair+turn,time));
      const colors=model.atoms.map(()=>'#73878a');
      mapping.forEach((idx,i)=>{const u=values[i],a=u<.5?[59,193,165]:[244,191,82],b=u<.5?[244,191,82]:[236,65,43];
        colors[idx]='#'+a.map((x,k)=>Math.round(x+(b[k]-x)*(u<.5?u*2:2*u-1)).toString(16).padStart(2,'0')).join('');});
      const r=residues[selected];
      let lastEvent;
      if(sample){
        const replacement=sample.events.findLastIndex(([,i])=>i<0);
        const cleared=new Set(sample.events.slice(replacement+1).filter(([,i,event])=>event==='Removal').map(([,i])=>i));
        mapping.forEach((idx,i)=>{
          if(!sample.marked.has(i)&&(replacement>=0||cleared.has(i)))colors[idx]='#699cef';
        });
        lastEvent=sample.events.findLast(([,i])=>i===selected||i<0)?.[2];
      }
      view.load({...model,colors,highlights:[mapping[selected]]},true);
      out.innerHTML=`<small>${displayNumber(time)} s · ${displayNumber(time/86400)} days</small>
        <h2>${displayNumber(values.reduce((s,v)=>s+v,0))} / ${values.length} sites</h2>
        <p>${label(selected)}: ${percent(values[selected])} · λ = ${displayNumber(rates[selected])} s⁻¹</p>
        ${measured?`<p>${reported('Published estimate')} ${r.fit.rate} · ${r.fit.conditions} ${cite([r.fit.ref])}</p>
          <p>${scenario('Scenario only')} The fitted early rates do not determine long-term occupancy or reversibility.</p>
          ${finiteTable(['Site','k₂ / M⁻¹ s⁻¹','Simulated'],residues.map(({fit},i)=>[label(i),fit.siteEstimate.k+' '+cite([fit.ref]),percent(values[i])]))}`:
          `<p>${r.mapped?'Reference observation: '+linkTo(r.mapped.record)+' '+cite([r.mapped.ref]):'No mapped observation for this site in this collection.'}</p>`}
        ${sample?`<p>Blue: cleared by removal or replacement. Red: currently marked. Last event at this site: ${lastEvent||'none'}.</p><small>Seed ${seed} · last 8 events</small>`+finiteTable(['Time (s)','Site','Event'],sample.events.slice(-8).map(([t,i,k])=>[displayNumber(t),i<0?'Chain':label(i),k])):
          lineChart([[Array.from({length:81},(_,i)=>siteFraction(rates[selected],repair+turn,time*i/80)),'#176d61']],time)+'<small>Time / s → selected site fraction</small>'}`;
    }catch(e){out.textContent=e.message;view.load({...model,colors:model.atoms.map(()=>'#73878a')});}
  }
  $('#pool').onchange=e=>labGo('accumulation',e.target.value);
  $('#poolSite').oninput=e=>choose(+e.target.value);
  if(!measured)$('#clearFactors').onclick=()=>{factors.fill(1);choose(selected);};
  $('#historyKind').onchange=update;$('#reroll').onclick=()=>{seed++;$('#historyKind').value='sample';update();};
  $('.labInputs').oninput=e=>{if(e.target.id!=='poolSite')update();};update();return ()=>view.dispose();
}
const competitionSites={
  K:['Lysine ε-N','acetyl propionyl butyryl succinyl kme1 kme2 kme3 fl cml hnek ublys','Methylation can proceed in stages. A monomethylated amine is not equivalent to a fully blocked quaternary nitrogen.'],
  p53:['p53 · C-terminal lysines','acetyl ublys','Acetylation and ubiquitination can compete for the same lysines. Here acetyl denotes the chemical product, not nonenzymatic origin.'],
  C:['Cysteine S','soh so2 so3 ssg succination hnec cysme sacetyl','Oxidation can progress beyond sulfenic acid; S-acetyl transfer can free the thiol.'],
  R:['Arginine guanidino','rme1 adma sdma mgh1 cea','A guanidino group has more than one nitrogen. This is a coarse site model, not an exclusion rule for every atom.'],
  H3:['H3 Lys79','h3succ kme1 kme2 kme3','KAT2A succinylation and DOT1L methylation have been reported at this position. The rates and competition below have not been measured here.'],
  HSA:['Albumin Lys199','hnek hneimine','Both products have been reported on this lysine. The imine and Michael pathways attack different parts of HNE.']
};
function competitionLab(){
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('contest','Site',Object.entries(competitionSites).map(([k,[t]])=>[k,t]),'K')}
    ${ranges('contestTime','Time (days)',0,365,30)}${numberInput('contestLoss','Common loss (/day)',.01,0,10)}</div>
    <div class="twoLab"><div class="labPaper" id="rateChoices"></div><div class="labPaper" id="states"></div></div>
    <div class="labPaper"><h3>Which combinations are supported?</h3>
      ${finiteTable(['Relationship','Example','Evidence limit'],[
        ['Same nitrogen',linkTo('ublys')+' / '+linkTo('acetyl'),'Competition reported on p53 C-terminal lysines. '+cite(['21748595'])],
        ['Sequential',linkTo('kme1')+' → '+linkTo('kme2')+' → '+linkTo('kme3'),'Successive methyl transfers; do not add three independent shifts. '+cite(['29927582'])],
        ['Overlapping sites',linkTo('cmltub')+' / '+linkTo('acetyl'),'Site overlap is not proof that one mark protects against the other. '+cite(['34795246'])],
        ['Neighboring sites',linkTo('serotonin')+' / '+linkTo('kme3'),'H3 Q5 serotonylation can coexist with K4 trimethylation. '+cite(['30867594'])]
      ])}</div>
    <h2>Proteoform builder</h2><div class="labControls"><label>Peptide<input id="backbone" value="AKCRKSTY" maxlength="80"></label><button id="resetForm">Clear marks</button></div>
    <div id="formSites" class="flowLine"></div><div id="formRead" class="labPaper"></div>
    <p class="labNote">Competing first additions F → i with hazards kᵢ and a shared i → F removal rate. Starting bare, each modified fraction is kᵢ/Σk times total occupancy. Different states on one site are exclusive by construction; this is not proof of biological competition. The builder permits one listed mass shift per site, including the final state of a sequence such as Kme1 → Kme2. No interaction between positions is inferred.</p>`;
  function setup(){
    const [,keys,note]=competitionSites[$('#contest').value];
    $('#rateChoices').innerHTML=`${scenario('Assumed hazards / day')}<p>${note}</p>`+keys.split(' ').map((k,i)=>ranges('hazard'+i,byId(k).name,0,.1,.01,.001)).join('');
    update();
  }
  function update(){
    const out=$('#states');
    try{
      readRanges();
      const ids=competitionSites[$('#contest').value][1].split(' '),rates=ids.map((_,i)=>+$('#hazard'+i).value);
      const total=rates.reduce((s,v)=>s+v,0),p=siteFraction(total,readNumber('contestLoss'),+$('#contestTime').value);
      const values=[1-p,...rates.map(v=>total?p*v/total:0)];
      out.innerHTML=`<h2>${percent(p)} occupied</h2>`+values.map((v,i)=>`<div class="barLine">${i?linkTo(ids[i-1]):'Free'}<meter value="${v}"></meter>${percent(v)}</div>`).join('')+
        `<p>Sources for the products, not these hazards: ${cite([...new Set(ids.map(k=>byId(k).refs[0]))])}</p>`;
    }catch(e){out.textContent=e.message;}
  }
  function form(){
    const seq=$('#backbone').value.trim().toUpperCase();
    $('#formSites').innerHTML='';
    if(!seq||[...seq].some(k=>!residueFormula[k])){$('#formRead').textContent='Use standard one-letter amino acids.';return;}
    $('#formSites').innerHTML=[...seq].map((a,i)=>labSelect('mark'+i,a+(i+1),[['','Bare'],...peptideShifts.filter(s=>siteCodes(s).includes(a)).map(s=>[s.id,byId(s.id).name])],'')).join('');
    function mass(){
      const marks=[...page.querySelectorAll('#formSites select')].map(el=>peptideShifts.find(s=>s.id===el.value));
      const delta=marks.reduce((s,m)=>s+(m?.da||0),0);
      const total=composition(['H2O',...[...seq].map(k=>residueFormula[k]),...marks.filter(Boolean).map(s=>s.formula)]);
      $('#formRead').innerHTML=`<p class="motive">${[...seq].map((a,i)=>a+(marks[i]?`[${marks[i].id}]`:'')).join('')}</p>
        <b>${fmtMass(delta)} Da</b> · ${total.formula} · neutral ${total.mass.toFixed(6)} Da
        <div class="labChips">${marks.filter(Boolean).map(m=>linkTo(m.id)).join('')}</div>`;
    }
    $('#formSites').onchange=mass;mass();
  }
  $('#backbone').oninput=$('#resetForm').onclick=form;$('#contest').onchange=setup;
  $('#rateChoices').oninput=$('#contestTime').oninput=$('#contestLoss').oninput=update;setup();form();
}
