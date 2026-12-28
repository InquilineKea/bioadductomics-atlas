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
const residenceModels=[['Cartilage collagen',117,'cartilage'],['Skin collagen',15,'skin'],['Aggrecan · pentosidine estimate',19.5,'aggrecan'],['Aggrecan · D-Asp estimate',23.5,'aggrecan'],['No replacement · ideal limit',0],['Rapid replacement · hypothetical',.055],
  ['Lung elastin · exponential approximation',74*Math.LN2,'lung'],['Lens nucleus · idealized retention',0,'lens']];
// At the cutoff, all carriers belong to the older cohort. Condition on no
// subsequent replacement before advancing its occupancy (repair still acts).
function synthesisCohort({age,born,change,frac,k,r,half},cut){
  if(cut<born)return {share:0,marked:0};
  const t=Math.min(cut,age),span=age-t,prior=ageScenario(t,born,change,frac,k,r,half);
  const pre=Math.max(0,Math.min(change,age)-t),share=Math.exp(-turnoverRate(half)*span);
  const conditional=siteFraction(k*frac,r,span-pre,siteFraction(k,r,pre,prior.modified));
  return {share,marked:share*conditional};
}
function cohortLayers(settings){
  const {age,born}=settings,rows=[];
  let last={share:0,marked:0},start=born;
  for(let i=1;i<=8;i++){
    const end=born+(age-born)*i/8,now=synthesisCohort(settings,end);
    rows.push({start,end,share:now.share-last.share,marked:Math.max(0,now.marked-last.marked)});
    last=now;start=end;
    if(age===born)break;
  }
  return rows;
}
function cohortChart(settings,cut){
  const {age,born}=settings,bins=cohortLayers(settings),x=i=>24+77*i;
  const y=n=>220-180*n;
  const lines=[0,.5,1].map(n=>line(23,y(n),640,y(n),'#bad2c5',1)+txt(653,y(n)+5,n*100+'%',13,'start')).join('');
  const mark=age>born&&cut>=born&&cut<=age?24+616*(cut-born)/(age-born):null;
  return svg(706,275,'Current pool by synthesis age. Teal is unmodified; rust is modified.',lines+bins.map(({start,end,share,marked},i)=>
    `<g><title>Made ${i?'after':'from'} ${start} through ${end} y: ${percent(share)} of pool, ${percent(marked)} marked</title>
    <rect x="${x(i)}" y="${y(share)}" width="70" height="${180*share}" fill="#178373"/>
    <rect x="${x(i)}" y="${y(marked)}" width="70" height="${180*marked}" fill="#b9532e"/>
    ${txt(x(i)+35,y(share)-8,percent(share),12)}${txt(x(i)+35,244,+(end.toFixed(1)),14)}</g>`).join('')+
    (mark===null?'':`<path d="M${mark} 25V224" stroke="#394d98" stroke-width="2" stroke-dasharray="4 3"/>`)+
    txt(331,270,'Age at synthesis · bin ending at year',14));
}
function cohortSummary(settings,cut){
  const {share,marked}=synthesisCohort(settings,cut),all=synthesisCohort(settings,settings.age);
  const ratio=(a,b)=>b>1e-14?percent(Math.min(1,Math.max(0,a/b))):'—';
  return `<h2>${percent(share)} already present by age ${cut}</h2>`+
    cohortChart(settings,cut)+`<small>Teal: bare · rust: marked · dashed line: cutoff within the synthesis window. Each bar is a share of today’s pool, including the founding deposit in the first bin.</small>`+
    finiteTable(['Made','Share now','Marked within cohort','Share of all marks'],[
      ['By age '+cut,percent(share),ratio(marked,share),ratio(marked,all.marked)],
      ['Later',percent(1-share),ratio(all.marked-marked,1-share),ratio(all.marked-marked,all.marked)]])+
    '<small>A dash means no appreciable denominator. An old molecule can carry a new mark. Cutoff calculations use exact times, not rounded bins.</small>';
}
function markAgeSummary({age,born,change,frac,k,r,half},cut){
  const marked=t=>ageScenario(t,born,change,frac,k,r,half).modified;
  const surviving=t=>marked(t)*Math.exp(-(r+turnoverRate(half))*(age-t));
  const total=marked(age);
  if(total<1e-12)return {median:null,byCut:null};
  // A surviving mark cannot have been removed and reacquired after the cutoff.
  let lo=born,hi=age;
  for(let i=0;i<48;i++){
    const mid=(lo+hi)/2;
    if(surviving(mid)<total/2)lo=mid;else hi=mid;
  }
  return {median:age-(lo+hi)/2,byCut:surviving(Math.min(cut,age))/total};
}
function clockLab(params){
  const preset=residenceModels.findIndex(([, ,id])=>id&&id===params.get('id'));
  const initial=Math.max(0,preset);
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('clockPreset','Residence model',residenceModels.map(([n],i)=>[i,n]),initial)}
    ${labLink('aging')}${labLink('accumulation')}${labLink('twins')}${scenario('Scenario, not a biological age test')}<button id="ageExport">Export cohorts ↓</button></div>
    <div class="labSplit"><div class="labPaper" id="strata"></div><div class="labPaper labInputs" id="ages">
    <h3>Excavate a cohort</h3>
    ${ranges('age','Chronological age (y)',0,110,80)}${ranges('cutAge','Already here by age',0,110,30)}
    ${ranges('birth','Pool first made at age',0,110,0)}
    ${numberInput('clockHalf','Replacement half-life (y; 0 = off)',residenceModels[initial][1],0,1e5)}
    <div id="ageSource"></div></div></div>
    <div class="labPaper" id="comparePools"></div>
    <div class="labSplit"><div class="labPaper" id="timeline"></div><div class="labPaper labInputs">
    <h3>Change the exposure</h3>
    ${ranges('switchAge','Exposure changes at age',0,110,50)}${ranges('remaining','New exposure (% of initial)',0,200,70)}
    ${numberInput('acquire','Assumed formation (/y)',.02,0,1e4)}${numberInput('clockRepair','Assumed removal (/y)',0,0,1e4)}</div></div>
    <p class="labNote">Constant pool size; replacement is memoryless and resets the mark. Formation scales linearly with exposure; loss = repair + ln(2)/half-life. Survival of existing marks is independent of subsequent formation. An estimate from one tissue is not a rate for a particular modification.</p>
    <div class="twoLab"><div class="labPaper">${reported('Human · radiocarbon')}<h3>Lens fractions differ</h3>
    <p>Most nuclear crystallin carbon dates to around birth. Soluble protein can nevertheless contain younger carbon than the paired insoluble fraction. The no-replacement limit is an illustration, not a measured rate for the whole lens. ${cite(['18231610','23441119'])}</p>${labLink('aging','lens')}</div>
    <div class="labPaper">${reported('Rat brain · isotope chase')}<h3>Nuclear pores, myelin & histones</h3>
    <p>Heavy peptides persisted in selected protein complexes a year into the chase. Persistence of a labelled subpopulation does not establish a human half-life or a damage rate. ${cite(['22300851','23993091'])}</p>${labLink('cell','h3succ')}</div></div>`;
  function update(){
    const out=$('#timeline');
    const save=$('#ageExport');
    save.disabled=true;
    try{
      readRanges();
      const age=+$('#age').value,born=+$('#birth').value,change=+$('#switchAge').value,half=readNumber('clockHalf');
      if(born>age)throw Error('The selected pool has not been synthesized yet.');
      const k=readNumber('acquire'),r=readNumber('clockRepair'),frac=+$('#remaining').value/100;
      const at=t=>ageScenario(t,born,change,frac,k,r,half);
      const p=at(age),points=Array.from({length:101},(_,i)=>at(age*i/100));
      const [name,original,study]=residenceModels[+$('#clockPreset').value],ts=tissueStudies.find(t=>t.id===(study==='skin'?'cartilage':study));
      const span=age-born,cut=+$('#cutAge').value,settings={age,born,change,frac,k,r,half};
      const source=original!==half||!study?scenario('User-selected turnover'):
        study==='lung'?calculated('74 y mean residence × ln 2')+`<p>Human lung elastin carbon, mean 74 y (95% limits 40–174). The half-life conversion assumes exponential renewal. Not arterial elastin. ${cite(['2022748'])}</p>`:
        study==='lens'?scenario('Idealized lens fraction')+' '+cite(['18231610','23441119']):reported('Published half-life estimate')+' '+cite(ts.refs);
      const markAge=markAgeSummary(settings,cut);
      const forkSettings={years:span,change:Math.max(0,change-born),exposure:Math.round(frac*100),half,k,r};
      const compatible=half<=200&&k<=.2&&r<=.2&&Number.isInteger(half*2)&&[k,r].every(x=>Math.abs(x*1000-Math.round(x*1000))<1e-8);
      $('#strata').innerHTML=scenario((original===half?'Model · ':'Custom renewal · ')+name)+cohortSummary(settings,cut)+
        `<h3>Age of the mark vs. the carrier</h3><p>Median carrier age: <b>${displayNumber(Math.min(span,half||span))} y</b>. `+
        (markAge.median===null?'Too few surviving marks to date.':`Median age among surviving marks: <b>${displayNumber(markAge.median)} y</b>. ${percent(markAge.byCut)} of those marks were already present at age ${cut}.`)+
        `</p><small>Removal resets a mark’s age without making its carrier younger.</small>
        <div class="labChips">${compatible?jump('Add competing paths with these settings',labHref('fork','fl')+'&'+new URLSearchParams(forkSettings)):labLink('fork','fl')}</div>`+
        `<small>${compatible?'The branch clock counts from pool formation. Rates are transferred as assumptions, not measurements of fructoselysine.':'Outside the branch clock’s slider range. Its link opens independent defaults.'}</small>`;
      $('#ageSource').innerHTML=source+(ts?`<br>${jump('Tissue observations',labHref('aging',study))}`:'');
      const contrast=[0,1,2,3,6,7].map(i=>{
        const [label,h]=residenceModels[i],a=ageScenario(age,born,change,frac,k,r,h);
        return {label,half:h,byCut:synthesisCohort({...settings,half:h},cut).share,...a};
      });
      const limits=[40,174].map(v=>percent(synthesisCohort({...settings,half:v*Math.LN2},cut).share));
      $('#comparePools').innerHTML=`<h3>Same exposure, different replacement</h3>
        <p>Reference models keep their own half-lives. All use your founding age, assumed formation, repair and exposure change. No tissue-specific damage rates are implied.</p>
        ${finiteTable(['Pool','Half-life (y)','Mean age (y)','Here by '+cut,'Marked now','Pre-change marks / pool'],contrast.map(a=>[
          a.label,a.half?displayNumber(a.half):'No renewal',displayNumber(a.mean),percent(a.byCut),percent(a.modified),change>age?'Future':percent(a.old)]))}
        <p>Collagen and aggrecan estimates ${cite(['10976109','11691581'])}. Lens: retention limit only ${cite(['18231610'])}. Substituting the lung study’s 40 and 174 y mean-residence limits gives ${limits.join(' and ')} already present by the cutoff. This sensitivity range is not a confidence interval for the scenario. ${cite(['2022748'])}</p>
        <h3>Two clocks for knee cartilage</h3><p>The 117 y estimate uses D-Asp racemization. Bomb-pulse radiocarbon in 23 donors instead indicated little replacement after skeletal maturity. In six tibial plateaus, mean donor age at collagen formation was 11.7 ± 3.8 y (SD), not a half-life. ${cite(['10976109','27384346','33147986'])}</p>
        <div class="labChips"><button id="retained">Try a retained cohort from age 12</button><button id="renewed">Try 117 y renewal from age 12</button></div>
        <small>Rounded starting age and zero renewal are illustrative limits, not a fitted growth model.</small>`;
      for(const [id,h] of [['retained',0],['renewed',117]])$('#'+id).onclick=()=>{
        $('#clockPreset').value='0';$('#clockHalf').value=h;$('#birth').value=12;$('#age').value=Math.max(12,age);update();
        $('#strata').scrollIntoView({block:'center'});
      };
      save.disabled=false;
      save.onclick=()=>downloadFile('synthesis-cohorts.json',JSON.stringify({scenario:'Constant pool, exponential renewal. Time in years, rates per year; marked is a fraction of the full pool.',name,settings,cut,
        byCut:synthesisCohort(settings,cut),markAge,layers:cohortLayers(settings),contrast,sourceIds:['10976109','11691581','2022748','18231610','27384346','33147986']},null,2),'application/json');
      out.innerHTML=`${source}
        <h2>${displayNumber(p.mean)} years mean molecular age</h2>
        <p>Mean synthesis age ${displayNumber(age-p.mean)} · ${percent(p.initial)} of the founding cohort survives.</p>
        <p>${displayNumber(k*(Math.min(span,Math.max(0,change-born))+frac*Math.max(0,age-Math.max(change,born))))} integrated formation hazard for an always-free founding site.</p>
        ${lineChart([['constant','#b75931'],['modified','#146857'],['old','#526ba1']].map(([key,c])=>[points.map((v,i)=>key==='old'&&age*i/100<change?0:v[key]),c]),age)}
        <small>Organism age / y → fraction modified</small>
        <p>Green: changed exposure ${percent(p.modified)}. Rust: unchanged ${percent(p.constant)}. Blue: ${change>age?'change still in the future':percent(p.old)+' of the pool still bears a pre-change mark'}.</p>`;
    }catch(e){out.textContent=$('#strata').textContent=e.message;$('#comparePools').textContent=$('#ageSource').textContent='';}
  }
  $('#clockPreset').onchange=e=>{$('#clockHalf').value=residenceModels[+e.target.value][1];update();};
  for(const box of page.querySelectorAll('.labInputs'))box.oninput=update;
  update();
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
    <button id="reroll">New history</button>${labLink('clock')}${labLink('kinetics','schiff')}${measured?labLink('twins','hne'):''}</div>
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
  let selectedRates;
  function choose(i){selected=i;$('#poolSite').value=i;if(!measured)$('#siteFactor').value=factors[i];update();}
  function formationRates(){
    if(measured)return residues.map(({fit})=>fit.siteEstimate.k*readNumber('hneDose')*1e-6);
    factors[selected]=readNumber('siteFactor');
    const temp=shiftedRate(1,readNumber('poolBarrier'),37,readNumber('poolTemp'));
    const pk=readNumber('poolPK'),thiolate=(1+10**(pk-7.4))/(1+10**(pk-readNumber('poolPH')));
    const dose=stressors.map((_,j)=>readNumber('stress'+j)*1e-6*readNumber('attack'+j)*(j===3?1-$('#quench').value/100:1));
    return residues.map(({res},i)=>{
      const scale=temp*(res==='CYS'?thiolate:1)*factors[i];
      const hazards=stressors.map(([,sites],j)=>sites.split(' ').includes(res)?dose[j]*scale:0);
      if(i===selected)selectedRates=hazards;
      return hazards.reduce((s,v)=>s+v,0);
    });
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
      if(!measured&&!sample){
        const total=rates[selected];
        out.innerHTML+=`<h3>Which exposure drives ${label(selected)}?</h3>
          ${finiteTable(['Stressor','Pool marked by it','All marks without it'],stressors.flatMap(([name,sites],i)=>
            sites.split(' ').includes(r.res)?[[name,percent(total?values[selected]*selectedRates[i]/total:0),
              percent(siteFraction(Math.max(0,total-selectedRates[i]),repair+turn,time))]]:[]))}
          <small>Each row removes one input while the other inputs keep competing. The difference is not the same as its share of marks.</small>
          <div class="labChips">${labLink('competition',({LYS:'K',CYS:'C',ARG:'R'})[r.res])}${labLink('fork',r.res==='CYS'?'soh':'fl')}</div>`;
      }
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
function competitionLab(params){
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('contest','Site',Object.entries(competitionSites).map(([k,[t]])=>[k,t]),labChoice(params,'id',Object.keys(competitionSites)))}
    ${ranges('contestTime','Time (days)',0,365,30)}${numberInput('contestLoss','Common loss (/day)',.01,0,10)}</div>
    <div class="twoLab"><div class="labPaper" id="rateChoices"></div><div class="labPaper" id="states"></div></div>
    <div class="labPaper"><h3>Which combinations are supported?</h3>
      ${finiteTable(['Relationship','Example','Evidence limit'],[
        ['Same nitrogen',linkTo('ublys')+' / '+linkTo('acetyl'),'Competition reported on p53 C-terminal lysines. '+cite(['21748595'])],
        ['Sequential',linkTo('kme1')+' → '+linkTo('kme2')+' → '+linkTo('kme3'),'Successive methyl transfers; do not add three independent shifts. '+cite(['29927582'])],
        ['Overlapping sites',linkTo('cmltub')+' / '+linkTo('acetyl'),'Site overlap is not proof that one mark protects against the other. '+cite(['34795246'])],
        ['Neighboring sites',linkTo('serotonin')+' / '+linkTo('kme3'),'H3 Q5 serotonylation can coexist with K4 trimethylation. '+cite(['30867594'])]
      ])}</div>
    <h2>Proteoform builder</h2><div class="labControls"><label>Peptide<input id="backbone" value="AKCRKSTY" maxlength="80"></label><button id="resetForm">Clear marks</button><button id="tryMethyl">One dimethyl vs two methyls</button></div>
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
        <div class="labChips">${marks.filter(Boolean).map(m=>linkTo(m.id)).join('')}</div><div id="formAlternatives"></div>`;
      if(marks.some(Boolean))splitPanel($('#formAlternatives'),seq,delta,.005,{marks});
    }
    $('#formSites').onchange=mass;mass();
  }
  $('#backbone').oninput=$('#resetForm').onclick=form;$('#contest').onchange=setup;
  function methylExample(){
    $('#backbone').value='AKPEPTIDEK';form();
    $('#mark1').value='kme2';$('#formSites').onchange();
  }
  $('#tryMethyl').onclick=()=>{methylExample();$('#formRead').scrollIntoView({block:'center'});};
  const example=params.get('example')==='methyl';
  if(example){
    $('#workArea').insertAdjacentHTML('afterbegin','<div class="labChips"><button id="jumpMethyl">See the two-lysine example ↓</button></div>');
    $('#jumpMethyl').onclick=$('#tryMethyl').onclick;
  }
  $('#rateChoices').oninput=$('#contestTime').oninput=$('#contestLoss').oninput=update;setup();
  const accession=params.get('protein'),pos=+params.get('pos');
  const sequence=proteinEntries.has(accession)&&residueIndex.proteins[accession].seq;
  if(!example&&sequence&&Number.isInteger(pos)&&pos>=1&&pos<=sequence.length){
    const first=Math.max(1,pos-7),window=sequence.slice(first-1,pos+7);
    $('#backbone').value=window;
    $('#backbone').closest('.labControls').insertAdjacentHTML('beforebegin',
      `<p>${jump(`${accession} · ${sequence[pos-1]}${pos}`,labHref('proteome',accession)+'&pos='+pos)}
      corresponds to ${sequence[pos-1]}${pos-first+1} in the initial sequence window. This is not an observed peptide; the hazards above are illustrative.</p>`);
  }
  if(example)methylExample();else form();
}
