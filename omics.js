const massNote='Neutral monoisotopic ΔM in Da, not m/z. For a bridge, subtract the combined mass of all starting partners unless noted. Shared shifts are candidates, not identifications: check site-localizing fragments, standards and sample handling.';
const rateNote='Rates apply only to the named system. M⁻¹ s⁻¹ denotes second order; s⁻¹ denotes first order. Equivalent first-order rates use ln(2)/t½ only for comparison. A half-life, Km or single rate does not give a reaction free energy.';
const energyNote='Calculated apparent ΔG° = −RT ln K, with R = 0.00831446 kJ mol⁻¹ K⁻¹ and T in kelvin. For 1:1 addition, K = (1 M)/Kd. These are standard reaction energies, not activation barriers or cellular ΔG. The latter also depends on concentrations.';
const omicsModes={mass:'Mass shifts',rates:'Rates & lifetimes',energy:'Free energies'};
const modeNotes={mass:massNote,rates:rateNote,energy:energyNote};
const fmtMass=n=>(n>0?'+':'')+n.toFixed(6);
const fmtEnergy=eq=>(eq.dg>0?'+':'')+eq.dg.toFixed(1);
const shiftList=shifts.slice().sort((a,b)=>a.da-b.da);
const freeEnergies=experiments.filter(e=>e.equilibrium);
const siteCodes=m=>m.sites||byId(m.id).target;
const massSites=m=>targets({target:siteCodes(m)});
const eqText=eq=>{
  if(eq.K)return `K ≈ ${+eq.K.toPrecision(3)}`;
  const [scale,unit]=eq.molar>=1e-3?[1e3,'mM']:eq.molar>=1e-6?[1e6,'µM']:[1e9,'nM'];
  return `Kd ≈ ${+(eq.molar*scale).toPrecision(3)} ${unit}`;
};
const recordMass=r=>shifts.filter(m=>m.id===r.id||(r.id.startsWith('cml')&&m.id==='cml'));
const recordRates=r=>experiments.filter(e=>e.id===r.id);
const sourceFor=m=>m.ref||byId(m.id).refs[0];
const massHref=m=>'#omics?mass='+m.da.toFixed(6);
const exploreHref=r=>{
  const m=recordMass(r)[0];
  return m?massHref(m):recordRates(r).length?'#omics?mode=rates&record='+r.id:'#omics?f='+r.family;
};
function measurementSummary(r){
  const ms=recordMass(r),rates=recordRates(r);
  const mass=ms.map(m=>`<div><a href="${massHref(m)}">${fmtMass(m.da)} Da ↗</a> · ${m.formula}<small>${m.basis}</small></div>`).join('');
  const first=rates[0];
  return `<section class="observations"><h3>Adductomics</h3>
    ${mass||'<small>No unique mass shift tabulated here.</small>'}
    ${first?`<div><b>${first.system}</b> ${cite([first.ref])}<small>${first.conditions}</small>${first.rate}
      ${first.equilibrium?`<small>${eqText(first.equilibrium)} · calculated ΔG° ≈ ${fmtEnergy(first.equilibrium)} kJ/mol</small>`:''}</div>
      <a href="#omics?mode=rates&amp;record=${r.id}">See ${rates.length===1?'kinetic data':'all '+rates.length+' measurements'} ↗</a>`:
      '<small>No rate or equilibrium value curated for this record.</small>'}
    ${junctions[r.id]?`<a href="#links?group=all&amp;id=${r.id}">Open in crosslink explorer ↗</a>`:''}</section>`;
}
function omicsPage(){
  return `<section class="wrap omics">${head('Analytical field guide','Adductomics explorer','Match a mass difference to candidate modifications, or compare reaction rates and free energies in the systems where they were studied.')}
    <div class="tabs">${Object.entries(omicsModes).map(([k,v])=>`<button data-mode="${k}">${v} <span>${{mass:shifts,rates:experiments,energy:freeEnergies}[k].length}</span></button>`).join('')}<a class="text" id="dnaMassLink" href="#bases">DNA mass shifts ↗</a></div>
    <div class="labChips">${jump('Simulate exposure',labHref('kinetics'))}${jump('Peptide MS/MS',labHref('ms'))}</div>
    <div class="workbench">
      <div class="measureFilters">${searchBox('Try HNE, glyoxal, albumin…')}
      ${select('mSite','All sites',Object.fromEntries(Object.keys(names).map(k=>[k,short(k)+' · '+long(k)])))}
      ${select('mFamily','All families',Object.fromEntries(keys.map(k=>[k,families[k][0]])))}
      <button class="text" id="mClear">Reset</button></div>
      <div id="massInputs">
        <div class="massFields"><label>Observed ΔM (Da)<input id="obs" inputmode="text" placeholder="e.g. +58.00548" autocomplete="off"></label>
        <label>Tolerance (± Da)<input id="windowDa" inputmode="decimal" value="0.005" autocomplete="off"></label>
        <div class="quickRow"><small>Try a shift</small>${[['+58.00548','CML'],['+144.04226','MIDAL'],['+156.11503','HNE'],['+36','MDA link'],['−2.01565','−2H'],['+14.01565','Methyl'],['+56.02621','Propionyl'],['+70.04186','Butyryl'],['+100.01604','Succinyl'],['+116.01096','2SC']].map(([m,label])=>`<button data-shift="${m}">${label} <span>${m}</span></button>`).join('')}</div></div>
        <div id="massPlot"></div>
      </div>
      <div id="recordFilter"></div>
      <p id="guide"></p>
    </div>
    <div class="measureHead"><span id="measureCount" role="status"></span><button id="exportData">Export results · CSV ↓</button></div>
    <div id="measureList"></div>
    <p class="note">Coverage is selective. A blank means no value was curated for that system, not zero. Reversible small-thiol models cannot be substituted for protein sites. Estimates use central values without propagation of uncertainty; follow the numbered references for the original fits.</p>
  </section>`;
}
function massPlot(items,observed){
  const bins=new Map();
  for(const m of items){
    const n=Math.round(m.da);
    bins.set(n,(bins.get(n)||0)+1);
  }
  const compact=matchMedia('(max-width:850px)').matches,width=compact?400:1000;
  const max=Math.max(1,...bins.values()),x=n=>22+(width-44)*(n+40)/380;
  const ticks=(compact?[-40,0,80,160,240,320]:[-40,0,40,80,120,160,200,240,280,320]).map(n=>line(x(n),9,x(n),81,'#c5d6ce',1)+txt(x(n),100,n,14)).join('');
  const sticks=[...bins].map(([n,count])=>{
    const height=8+58*count/max;
    const selected=observed!==null&&Math.round(observed)===n;
    return `<g><title>${n} Da · ${count} assignments</title>${line(x(n),78,x(n),78-height,selected?'#ad462e':'#106658',compact?2:3.6)}</g>`;
  }).join('');
  return svg(width,105,'Catalogue assignments by rounded neutral mass shift',ticks+line(15,80,width-15,80,'#71928a',1.3)+sticks)+
    '<small>Catalogue entries per nominal Da · height shows candidate count, not signal intensity</small>';
}
function energyBar(eq){
  const width=Math.min(79,Math.abs(eq.dg)*1.65);
  return `<div class="energyBar" aria-hidden="true"><i style="width:${width}%;left:${eq.dg<0?80-width:80}%;background:var(--${eq.dg<0?'green':'rust'})"></i></div>`;
}
function massLine(m,obs,print){
  const r=byId(m.id);
  return `<div class="dataRow shiftRow" ${tone(r.family)}>
    <div><b class="number">${fmtMass(m.da)}</b><small>${m.formula}${obs===null?'':` · error ${(obs-m.da).toFixed(6)}`}</small></div>
    <div>${print?`<b>${r.name}</b>`:linkTo(r.id)}<small>${massSites(m)} · ${r.type==='Other change'?families[r.family][0]:r.type}</small></div>
    <div>${m.basis} ${cite([sourceFor(m)])}</div></div>`;
}
function rateLine(e,print){
  const r=byId(e.id),eq=e.equilibrium;
  return `<div class="dataRow rateRow" ${tone(r.family)}>
    <div>${print?`<b>${e.system}</b>`:linkTo(e.id,e.system)} ${cite([e.ref])}<small>${e.conditions}</small></div>
    <div>${e.rate}${eq?`<small>${eqText(eq)} · ${eq.source}</small>`:''}</div>
    <div>${eq?`<b class="number">${fmtEnergy(eq)} kJ/mol</b>${energyBar(eq)}`:'<small>Not assigned</small>'}</div></div>`;
}
function dataGrid(data,mode,obs=null,print=false){
  const titles=mode==='mass'?['ΔM (Da) · formula','Candidate · sites','Reference state / interpretation']:['Reaction · conditions','Rate / equilibrium','Calculated ΔG°'];
  return `<div class="dataGrid"><div class="dataRow gridTitles ${mode==='mass'?'shiftRow':'rateRow'}">${titles.map(t=>`<span>${t}</span>`).join('')}</div>
    ${data.map(m=>mode==='mass'?massLine(m,obs,print):rateLine(m,print)).join('')}</div>`;
}
function measurementCSV(items,mode){
  const mass=mode==='mass';
  const headings=mass?['Record','Candidate','Sites','Delta_Da','Net_formula','Reference_state','Source']:
    ['Record','System','Conditions','Rate','Kd_M','K_dimensionless','Equilibrium_basis','Calculated_dG_standard_kJ_mol','Source'];
  const data=items.map(m=>{
    const eq=m.equilibrium;
    const fields=mass?[byId(m.id).name,massSites(m),m.da.toFixed(6),m.formula,m.basis]:
      [m.system,m.conditions,m.rate,eq?.molar??'',eq?.K??'',eq?.source??'',eq?.dg.toFixed(1)??''];
    return [m.id,...fields,refs[sourceFor(m)].url];
  });
  return [headings,...data].map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\r\n');
}
function initOmics(params){
  let mode=Object.hasOwn(omicsModes,params.get('mode'))?params.get('mode'):'mass';
  let selected=byId(params.get('record')),results=[];
  const fields={q:$('#query'),a:$('#mSite'),f:$('#mFamily'),mass:$('#obs'),tol:$('#windowDa')};
  for(const [k,el] of Object.entries(fields))if(params.has(k))el.value=params.get(k);
  const number=value=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value)?Number(value):NaN;
  function update(){
    const mass=mode==='mass';
    const {q,a,f}=fields,terms=normalize(q.value).split(' ');
    const input=fields.mass.value.trim().replace('−','-');
    const observed=input===''?null:number(input),tol=number(fields.tol.value.trim());
    const invalid=mass&&((observed!==null&&!Number.isFinite(observed))||!Number.isFinite(tol)||tol<0);
    const url=new URLSearchParams({mode});
    if(selected)url.set('record',selected.id);
    for(const [k,el] of Object.entries(fields))if(el.value&&!(k==='tol'&&el.value==='0.005'))url.set(k,el.value);
    history.replaceState(null,'','#omics?'+url);
    for(const btn of page.querySelectorAll('[data-mode]'))btn.setAttribute('aria-pressed',btn.dataset.mode===mode);
    $('#massInputs').hidden=!mass;
    $('#dnaMassLink').href=mass&&!invalid&&observed!==null?'#bases?q='+encodeURIComponent(observed)+'&tol='+tol:'#bases?show=mass';
    $('#guide').textContent=modeNotes[mode];
    $('#recordFilter').innerHTML=selected?`<button class="text" id="unpin">Only ${selected.name} · clear ×</button>`:'';
    const pool=mass?shiftList:mode==='energy'?freeEnergies:experiments;
    const candidates=pool.filter(m=>{
      const r=byId(m.id);
      if(selected&&m.id!==selected.id||f.value&&r.family!==f.value||a.value&&!siteCodes(m).includes(a.value))return false;
      const index=mass?searchable[r.number-1]+' '+normalize(m.formula+' '+m.basis):
        normalize([r.id,r.name,m.system,m.conditions,m.rate,families[r.family][0],...Array.from(siteCodes(m),k=>names[k]),refs[m.ref].author].join(' '));
      return terms.every(t=>index.includes(t));
    });
    if(mass)$('#massPlot').innerHTML=massPlot(candidates,observed);
    results=invalid?[]:!mass||observed===null?candidates:candidates.filter(m=>Math.abs(+m.da.toFixed(6)-observed)<=tol+1e-10)
      .sort((x,y)=>Math.abs(x.da-observed)-Math.abs(y.da-observed));
    $('#measureCount').textContent=invalid?'Enter a signed decimal mass and a nonnegative tolerance.':
      `${results.length} of ${pool.length} ${mass?'mass assignments':mode==='rates'?'kinetic entries':'reaction free energies'}${mass&&observed!==null?' · error = observed − calculated (Da)':''}`;
    $('#exportData').disabled=!results.length;
    $('#measureList').innerHTML=results.length?dataGrid(results,mode,observed):
      `<p class="note">${invalid?'Check the mass or tolerance.':'No curated values match. Clear a filter or choose another view.'}</p>`;
  }
  function reset(){
    selected=null;
    for(const [k,el] of Object.entries(fields))el.value=k==='tol'?'0.005':'';
  }
  $('.workbench').oninput=update;
  $('.omics').onclick=ev=>{
    const button=ev.target.closest('button');
    if(!button)return;
    if(button.dataset.mode)mode=button.dataset.mode;
    else if(button.dataset.shift){reset();fields.mass.value=button.dataset.shift;}
    else if(button.id==='mClear')reset();
    else if(button.id==='unpin')selected=null;
    else if(button.id==='exportData'){
      const a=document.createElement('a');
      a.download=`Residua-${mode}.csv`;
      a.href=URL.createObjectURL(new Blob(['\ufeff',measurementCSV(results,mode)],{type:'text/csv;charset=utf-8'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      return;
    }else return;
    update();
  };
  update();
}
function printMeasurements(leaf){
  for(const [mode,data,limit] of [['mass',shiftList,15],['rates',experiments,11]]){
    const n=Math.ceil(data.length/limit);
    for(let i=0;i<n;i++){
      const part=data.slice(Math.round(i*data.length/n),Math.round((i+1)*data.length/n));
      leaf(`Adductomics · ${i+1} / ${n}`,`<div class="measurePaper"><h1>${mode==='mass'?'Mass shifts':'Rates & free energies'}</h1>
        <p>${modeNotes[mode]}</p>${mode==='rates'?`<p>${energyNote}</p>`:''}
        ${dataGrid(part,mode,null,true)}</div>`,mode==='mass'&&!i?'measurements':'');
    }
  }
}
