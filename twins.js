// Site choices are hypotheses on a reference sequence. A structure is not
// evidence that these products, let alone their combinations, occurred.
const twinSystems={
  '1AO6':['Serum albumin','days',60,20,[
    ['A:CYS34','soh','so2'],['A:LYS199','schiff','fl'],['A:LYS525','schiff','fl'],['A:MET87','meto','meto2']]],
  '1UBQ':['Ubiquitin','days',30,10,[
    ['A:MET1','meto','meto2'],...([42,54,72,74].map(seq=>['A:ARG'+seq,'mgdh','mgh1']))]],
  '2HHB':['Hemoglobin β','days',120,60,[
    ['B:VAL1','hba1c'],['B:MET55','meto','meto2'],['B:CYS93','soh','so2'],['B:CYS112','soh','so2']]],
  '1HK0':['Lens γD-crystallin','years',80,0,[
    ['X:MET43','meto','meto2'],['X:MET69','meto','meto2'],['X:CYS111','soh','so2'],['X:MET147','meto','meto2']]],
  '1QSU':['Collagen-like triple helix','years',80,117,[
    ['A:LYS14','schiff','fl'],['B:LYS44','schiff','fl'],['C:LYS74','schiff','fl']]]
};
function twinPreset(id){
  if(id==='hne'){
    const fits=experiments.filter(e=>e.siteEstimate?.chain==='1AO6');
    const sites=fits.map(({id,siteEstimate:{seq}})=>{
      const [,res]=pockets['1AO6'].trace.find(([n])=>n===seq);
      return ['A:'+res+seq,id];
    });
    return {id,unit:'hours',time:12,half:0,sites,seed:222,count:1000,change:4,factor:.25,
      on:5,off:0,next:0,formationInput:'assumed free 4-HNE (micromolar)',
      estimates:fits.map(e=>({k2:e.siteEstimate.k,unit:'M^-1 s^-1',ref:e.ref,conditions:e.conditions}))};
  }
  const [,unit,time,half,sites]=twinSystems[id];
  return {id,unit,time,half,sites,seed:222,count:1000,change:time/2,factor:.4,on:.02,next:.035,off:.01};
}
const twinFormation=(s,i)=>s.estimates?s.estimates[i].k2*s.on*1e-6*3600:s.on;
function hneExpected(s){
  return s.sites.map((_,i)=>ageScenario(s.time,0,s.change,s.factor,twinFormation(s,i),s.off,s.half).modified);
}
// Draw the time since the most recent renewal, censored at the start.
// Conditional on that shared draw all sites start bare and evolve by
// exponential waiting times, restarting clocks at the exposure boundary.
function twinHistory(s,index){
  let seed=(s.seed+Math.imul(index,2654435761))>>>0;
  seed=Math.imul(seed^(seed>>>16),0x7feb352d);
  seed=Math.imul(seed^(seed>>>15),0x846ca68b);
  const rand=seeded(seed^(seed>>>16));
  const age=s.half?Math.min(s.time,-Math.log(rand())/turnoverRate(s.half)):s.time;
  const born=s.time-age,events=[],state=s.sites.map(()=>0);
  for(const [i,site] of s.sites.entries()){
    let t=born;
    for(const [end,scale] of [[Math.min(s.change,s.time),1],[s.time,s.factor]]){
      while(t<end&&state[i]<2){
        const forward=state[i]?(site[2]?s.next:0):twinFormation(s,i)*scale;
        const rate=forward+(state[i]?s.off:0);
        if(!rate)break;
        const at=t-Math.log(rand())/rate;
        if(at>=end)break;
        t=at;
        state[i]=rand()*rate<forward?state[i]+1:0;
        events.push({at,site:site[0],product:state[i]?site[state[i]]:null});
        if(events.length>2000)throw Error('Too many events. Shorten the time or reduce rates.');
      }
      t=Math.max(t,end);
    }
  }
  return {age,born,state,events:events.sort((a,b)=>a.at-b.at)};
}
function twinPopulation(s){
  const forms=new Map(),bins=Array(10).fill(0),sites=s.sites.map(()=>[0,0,0]);
  let totalAge=0,later=0,marked=0;
  for(let i=0;i<s.count;i++){
    const {state,age}=twinHistory(s,i),key=state.join('');
    forms.set(key,(forms.get(key)||0)+1);
    bins[Math.min(9,Math.floor(age/s.time*10))]++;
    totalAge+=age;
    if(state.includes(2))later++;
    if(state.some(Boolean))marked++;
    state.forEach((v,k)=>sites[k][v]++);
  }
  return {meanAge:totalAge/s.count,later:later/s.count,marked:marked/s.count,bins,sites,
    forms:[...forms].sort((a,b)=>b[1]-a[1])};
}
function twinSensitivity(s,width){
  const inputs=[['on',s.estimates?'Free HNE':'Initial marking'],['off','Removal'],['half','Carrier half-life']];
  if(!s.estimates)inputs.splice(1,0,['next','Maturation']);
  return inputs.map(([k,label])=>{
    const sample=scale=>twinPopulation({...s,[k]:s[k]*scale})[s.estimates?'marked':'later'];
    return [label,sample(1-width),sample(1+width)];
  });
}
function replayState(s,h,index){
  const state=s.sites.map(()=>0),since=s.sites.map(()=>null);
  const at=index>h.events.length?s.time:index===0?h.born:h.events[index-1].at;
  for(const event of h.events.slice(0,index)){
    const i=s.sites.findIndex(site=>site[0]===event.site);
    state[i]=event.product?s.sites[i].indexOf(event.product):0;
    since[i]=event.product?event.at:null;
  }
  return {at,state,since};
}
function carrierTrace(s){
  const p=pockets[s.estimates?'1AO6':s.id];
  const trace=p?p.trace.map(([n,res,...xyz])=>[p.chain+':'+res+n,...xyz]):
    parseCoordinates(collagen[s.id].coordinates).rows.map(r=>[r.key,...r.atoms.CA.xyz]);
  const model=tourModel({trace},0,[]);
  model.highlights=s.sites.map(([label])=>model.labels.indexOf(label));
  model.colors.fill('#609591');
  return model;
}
function hneComparison(s,p){
  const expected=hneExpected(s);
  return finiteTable(['Position','Reported k₂','k before switch / h⁻¹','Analytic','Simulated'],s.sites.map(([name],i)=>[
    name,s.estimates[i].k2+' '+cite([s.estimates[i].ref]),displayNumber(twinFormation(s,i)),
    percent(expected[i]),percent(p.sites[i][1]/s.count)]));
}
function twinChart(s,p){
  const height=n=>220*n/s.count;
  return svg(680,328,'Current carrier ages from youngest to oldest',p.bins.map((n,i)=>{
    const x=24+64*i,h=height(n);
    return `<rect x="${x}" y="${258-h}" width="53" height="${h}" fill="${i===9?'#b45531':'#10776a'}"/>`+
      txt(x+26,248-h,`${+(n*100/s.count).toFixed(1)}%`,14)+txt(x+26,278,+((i+1)*s.time/10).toFixed(2),14);
  }).join('')+line(20,259,662,259,'#36716a',1)+txt(340,309,`Carrier age / ${s.unit} · last bin includes founding survivors`,15));
}
function twinLab(params){
  const ids=[...Object.keys(twinSystems),'hne'],id=labChoice(params,'id',ids,'1AO6'),preset=twinPreset(id);
  const {sites,unit,estimates}=preset;
  const options=estimates?[['off','Removal',0,.5]]:[['on','Initial marking',0,.5],['next','Maturation',0,.5],['off','Early removal',0,.5]];
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('twinSystem','Reference system',ids.map(k=>[k,k==='hne'?'Albumin · 4-HNE fits':twinSystems[k][0]]),id)}
    ${estimates?calculated('Reported k₂ · assumed exposure'):scenario('Hypothetical rates · not a biological age test')}${id==='1QSU'?jump('Crystal coordinates',labHref('springs')+'&model=1QSU'):labLink('protein',estimates?'1AO6':id)}
    ${id==='1AO6'?jump('Use HNE estimates',labHref('twins','hne')):''}
    <button id="twinSave">Scenario JSON ↓</button></div>
    <div class="labSplit"><div class="labPaper" id="twinRead"></div>
    <form class="labPaper labInputs" id="twinOptions"><h3>Exposure & renewal</h3>
      ${numberInput('twinTime','Elapsed '+unit,preset.time,1,200)}
      ${numberInput('twinHalf','Half-life / '+unit+' (0 = off)',preset.half,0,300)}
      ${numberInput('twinChange','Change at / '+unit,preset.change,0,200)}
      ${numberInput('twinFactor','Subsequent formation ×',preset.factor,0,3)}
      ${estimates?numberInput('hazardon','Free 4-HNE / µM',preset.on,0,100):''}
      ${options.map(([k,label,min,max])=>numberInput('hazard'+k,label+' per '+unit.slice(0,-1),preset[k],min,max)).join('')}
      ${numberInput('twinSeed','Random seed',preset.seed,1,999999)}
      ${labSelect('twinCount','Carriers',[500,1000,2500].map(v=>[v,v]),preset.count)}
      ${ranges('twinWidth','Sensitivity ± %',5,75,25,5)}
      <div class="labChips"><button type="submit">Run scenario</button><button type="reset">Reset</button></div></form></div>
    <h2>One surviving carrier</h2><div class="twoLab"><div><div class="labStage">
      <div class="stageCaption"><small>Reference trace</small><b id="carrierTime"></b></div>${labCanvas('carrierView','Selected carrier history')}
      <p>Blue: bare · gold: ${estimates?'HNE':'early'} · rust: mature. The protein geometry stays fixed.</p></div>
      <div class="labControls">${ranges('twinIndex','Carrier',1,preset.count,1)}${ranges('eventIndex','Event',0,1,1)}
      <button id="birthEvent">Birth</button><button id="lastEvent">Present</button><button id="nextMarked">Next with events</button></div></div>
      <div class="labPaper"><div id="individual"></div><div id="eventState"></div></div></div>
    <div class="twoLab"><div class="labPaper" id="forms"></div><div class="labPaper" id="sensitivity"></div></div>
    <div class="labPaper"><h3>What can happen at each site?</h3><div id="twinSites"></div></div>
    <p class="labNote">The twin simulates only the listed positions. All carriers start bare. Exponential replacement resets every site together. Only surviving carriers are shown. Initial marking changes at the switch. Removal is hypothetical, not a claim of enzymatic repair. ${estimates?
      'Each k₂ (M⁻¹ s⁻¹) is multiplied by assumed free 4-HNE (µM) × 10⁻⁶ × 3600 for an hourly rate. Separate studies, including early-time fits, are combined for illustration. A single mark blocks further addition until removal. His242/247 is unresolved and His510 has a rate-order discrepancy; neither is included. The analytic comparison solves the same two-epoch model, not a validation against measured occupancy.':
      'Early marks can be removed or mature; mature marks persist until carrier loss. Sites share editable rates, not measured constants. Sources identify the chemistry, not combined proteoforms or rates at these coordinates.'}</p>
    <p class="labNote">${id==='1QSU'?'One carrier is a three-chain collagen model peptide, not a tissue. The 117-year cartilage estimate is a contrast only. '+cite(['10976109','27384346']):id==='2HHB'?'Val1 uses a single glycation state with no further step. Exponential replacement is not a red-cell lifespan distribution.':id==='1HK0'?'No replacement is an idealized lens retention limit.':'Time and turnover defaults are illustrative, not measured protein half-lives.'} ${labLink('clock')}</p>`;
  let settings,history;
  const view=moleculeView($('#carrierView')),model=carrierTrace(preset),step=$('#eventIndex');
  const form=$('#twinOptions'),save=$('#twinSave');
  function showEvent(){
    readRanges();
    const i=+step.value,{at,state,since}=replayState(settings,history,i);
    model.highlights.forEach((idx,j)=>model.colors[idx]=['#85c7ff','#ffc453','#ec663f'][state[j]]);
    view.load(model,true);
    $('#carrierTime').textContent=(i>history.events.length?'Present':i?'Step '+i:'Birth')+' · '+displayNumber(at)+' '+unit;
    $('#eventState').innerHTML=`<p>Carrier age ${displayNumber(at-history.born)} ${unit} · state <b>${state.join('')}</b></p>`+
      finiteTable(['Site','Current state','State age / '+unit],sites.map((site,j)=>[
        site[0],state[j]?linkTo(site[state[j]]):'Bare',since[j]===null?'—':displayNumber(at-since[j])]));
  }
  function renderIndividual(){
    const n=+$('#twinIndex').value-1,h=twinHistory(settings,n);
    history=h;step.max=h.events.length+1;step.value=step.max;
    $('#individual').innerHTML=`<h3>Carrier ${n+1} · born at ${displayNumber(h.born)}</h3>`+
      (h.events.length?finiteTable(['Time / '+unit,'Site','Event'],h.events.map((e,i)=>[
        `<button data-event="${i+1}">${displayNumber(e.at)}</button>`,e.site,e.product?linkTo(e.product):'Mark removed'])):'No chemical events on this carrier.');
    showEvent();
  }
  function run(){
    const s={...preset,time:readNumber('twinTime'),half:readNumber('twinHalf'),change:readNumber('twinChange'),
      factor:readNumber('twinFactor'),count:+$('#twinCount').value,seed:readNumber('twinSeed')};
    for(const [k] of options)s[k]=readNumber('hazard'+k);
    if(estimates)s.on=readNumber('hazardon');
    const width=+$('#twinWidth').value/100,p=twinPopulation(s),sensitivity=twinSensitivity(s,width);
    const fraction=estimates?p.marked:p.later;
    settings=s;
    $('#twinRead').innerHTML=`<small>${s.count} simulated carriers · ${s.time} ${unit} · seed ${s.seed}</small>
      <h2>${percent(fraction)} carry ${estimates?'a 4-HNE mark':'a later product'}</h2>
      <p>${estimates?'Assumed free 4-HNE: '+s.on+' µM.':percent(p.marked)+' carry any mark.'} Mean carrier age: ${displayNumber(p.meanAge)} ${unit}. ${s.change>=s.time?'No post-switch interval.':'From '+s.change+' '+unit+': formation × '+s.factor+'.'}</p>
      ${estimates?hneComparison(s,p):''}
      <div class="scienceFigure">${twinChart(s,p)}</div>`;
    $('#twinIndex').max=s.count;$('#nextMarked').disabled=!p.marked&&s.off===0||s.on===0;
    $('#nextMarked').textContent='Next with events';renderIndividual();
    $('#forms').innerHTML=`<h3>${p.forms.length} sampled patterns</h3><small>Sites in table order · 0 bare · ${estimates?'1 HNE':'1 early · 2 mature'}</small>`+
      finiteTable(['Pattern','Count','Share'],p.forms.map(([k,n])=>[k,n,percent(n/s.count)]));
    $('#sensitivity').innerHTML=`<h3>What changes the result?</h3><p>Share with ${estimates?'an HNE':'a mature'} mark. Change one input at a time, keeping the seed fixed.</p>`+
      finiteTable(['Input','−'+width*100+'%','+'+width*100+'%'],sensitivity.map(([label,a,b])=>[label,percent(a),percent(b)]))+
      `<p>Monte Carlo standard error for the baseline fraction: ${(100*Math.sqrt(fraction*(1-fraction)/s.count)).toFixed(2)} percentage points. Sensitivity ranges are not confidence intervals. Zero stays zero.</p>`;
    $('#twinSites').innerHTML=estimates?finiteTable(['Site','Study context','Source'],estimates.map((e,i)=>[sites[i][0],e.conditions,cite([e.ref])])):
      finiteTable(['Position','Early','Mature','Bare','Early only','Mature now'],sites.map(([name,a,b],i)=>[
      name,linkTo(a)+' '+cite(byId(a).refs),b?linkTo(b)+' '+cite(laterSteps(a).find(e=>e.to===b).refs):'Not modeled',...p.sites[i].map(n=>percent(n/s.count))]));
    save.disabled=false;save.onclick=()=>downloadFile('carrier-scenario.json',JSON.stringify({
      schema:graphSchema,scope:estimates?'HNE scenario; 0 bare, 1 HNE. Exposure and removal assumed.':'Hypothetical CTMC; 0 bare, 1 early, 2 mature. No discarded histories.',
      settings:s,population:p,width,sensitivity,expected:estimates?hneExpected(s):undefined,
      indexOneBased:+$('#twinIndex').value,individual:history,displayed:replayState(s,history,+step.value)
    }),'application/json');
  }
  $('#twinSeed').step=1;
  $('#individual').onclick=e=>{if(e.target.dataset.event){step.value=e.target.dataset.event;showEvent();}};
  step.oninput=showEvent;
  $('#birthEvent').onclick=()=>{step.value=0;showEvent();};
  $('#lastEvent').onclick=()=>{step.value=step.max;showEvent();};
  $('#nextMarked').onclick=()=>{
    const input=$('#twinIndex');
    for(let i=0;i<settings.count;i++){
      const index=(+input.value+i)%settings.count;
      if(twinHistory(settings,index).events.length){
        input.value=index+1;renderIndividual();return;
      }
    }
    $('#nextMarked').disabled=true;$('#nextMarked').textContent='No events sampled';
  };
  $('#twinIndex').oninput=renderIndividual;
  form.oninput=()=>{save.disabled=true;readRanges();$('#twinRead').innerHTML='<h3>Inputs changed</h3><p>Run the scenario to replace the previous results below.</p>';};
  form.onsubmit=e=>{e.preventDefault();run();};
  form.onreset=()=>setTimeout(()=>{if(form.isConnected)run();},0);
  $('#twinSystem').onchange=e=>labGo('twins',e.target.value);
  run();
  return ()=>view.dispose();
}
