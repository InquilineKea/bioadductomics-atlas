const boneCrosslinks={
  id:'boneLinks',name:'Relative crosslink levels',tissue:'Cortical bone',species:'Human',context:'Collagen I · 24 cadaveric femurs',
  values:[['Glucosepane',.06,24.9],['Pentosidine',.005,2.1]],unit:'% · reported site range',links:['glucosepane','pentosidine'],refs:['42035904'],
  note:'Ranges across sites, not confidence limits, total collagen occupancy or the fraction of molecules carrying either bridge. Eleven crosslinks at eight sites were identified.'
};
function censusStudies(){
  return [boneCrosslinks,...tissueStudies.filter(s=>s.values.length),{
    id:'albuminT3',name:'Plasma T3 estimates',tissue:'Blood',species:'Human',context:'Selected standard-matched T3 products · Table 1',
    values:bloodTables.alb.features.filter(f=>['A12','A15','A29','A40','A43'].includes(f.id)).map(f=>[f.id+' '+f.label,f.pmolPerMg]),
    unit:'pmol/mg HSA',links:['so2','so3','sscy','ssg'],refs:[bloodTables.alb.ref],
    note:'Approximate concentrations from peak-area ratios. These peaks are not a complete mass balance or percentages of occupied albumin.'
  }];
}
function censusLab(params,save){
  const studies=censusStudies(),initial=labChoice(params,'id',studies.map(s=>s.id));
  $('#lifeBody').innerHTML=`<div class="labControls">
    ${labSelect('censusPanel','Reported population',studies.map(s=>[s.id,s.tissue+' · '+s.name]),initial)}
    ${labSelect('censusScale','Axis',[['linear','Linear'],['log','Logarithmic']],labChoice(params,'axis',['linear','log']))}
    <button id="censusSave">Study JSON ↓</button></div>
    <div class="lifeSplit"><div class="labStage"><div class="stageCaption"><small id="censusUnit"></small><b id="censusTitle"></b></div>
      <div class="lifeBars" id="censusBars"></div><p id="censusAxis"></p></div><div class="labPaper" id="censusNote"></div></div>
    <p class="labNote">Each panel has its own scale. A concentration per mg cannot be translated into a count of modified molecules without the appropriate molecular denominator and stoichiometry. Correlation and turnover are context, not adduct counts.</p>`;
  const select=$('#censusPanel'),scale=$('#censusScale');
  function draw(){
    const s=studies.find(s=>s.id===select.value),range=s.id==='boneLinks',log=scale.value==='log';
    const stats=s.values.flatMap(([,v,w])=>range?[v,w]:[v]),hi=Math.max(...stats);
    const low=log?10**(Math.floor(Math.log10(Math.min(...stats)))-1):0;
    const pct=x=>100*(log?Math.log(x/low)/Math.log(hi/low):x/hi);
    $('#censusTitle').textContent=s.tissue;
    $('#censusUnit').textContent=s.unit;
    $('#censusBars').innerHTML=s.values.map(([label,v,w])=>`<div><span>${label}<b>${v}${w!=null?(range?' – ':' ± ')+w:''}</b></span>
      <div><i style="left:${range?pct(v):0}%;width:${range?pct(w)-pct(v):pct(v)}%"></i></div></div>`).join('');
    $('#censusAxis').textContent=`${log?'Log':'Linear'} axis: ${+low.toPrecision(4)} to ${hi}. ${range?'Line spans the reported range.':'Bars show the central or stated value.'}`;
    $('#censusNote').innerHTML=`<small>${s.species} · ${s.context}</small><h3>${s.name}</h3><p>${s.note} ${cite(s.refs)}</p>
      <div class="labChips">${s.links.map(k=>fieldLink(k)).join('')}${range?jump('Compare model and tissue',lifeURL('effects',{id:'glucosepane'})):
        s.id==='albuminT3'?jump('See all T3 features',lifeURL('dark',{carrier:'alb'})):labLink('aging',s.id)}</div>`;
    $('#censusSave').onclick=()=>lifeExport('census-'+s.id,{study:s,columns:['Label','Value or lower endpoint',range?'Upper endpoint':'Reported ± if supplied']},s.refs);
    save({id:s.id,axis:scale.value});
  }
  select.onchange=scale.onchange=draw;draw();
}

// Each finding is scoped to the assay or model, never inferred from location.
const effectCases=[
  ['glucosepane','Collagen I','Prediction','Fibril geometry','Gautieri, Redaelli, Buehler and Vesentini predicted 14 Lys–Arg pairs compatible with glucosepane formation. Some occur in binding regions.','Binding loss at individual sites was not measured. The human bone study combined two crosslink types, so 8 sites out of 14 is not a validation rate.','24060753 42035904'],
  ['dehlnl','Collagen fibrils','Prediction','Enzymatic link models','Depalle and Buehler’s team compared divalent dehydrolysinonorleucine and trivalent lysyl pyridinoline. The model shifted from uncoiling through sliding to backbone stretching.','These are modeled enzymatic junctions, not a glucosepane modulus or a measurement of aging.','25153614'],
  ['pentosidine','Cortical bone','Association','Mechanical testing','Total pentosidine did not correlate with mechanical properties in this sample. At individual sites, pentosidine was negatively associated with post-yield toughness and glucosepane positively associated with ultimate stress.','The correlations were weak, and some site associations differed by sex. No causal effect of one crosslink was isolated.','42035904'],
  ['mgh1','Ubiquitin','No disruption detected','Polyubiquitin formation','Changing residues near R42 shifted glycation. The tested changes did not disrupt the in vitro chain-formation readout.','Not evidence that all ubiquitin functions or glycation sites are unaffected.','40827554','P0CG48',650],
  ['fl','αB-crystallin','Mimic','K92 chaperone activity','The acetylation mimic increased chaperone activity. Fructosyllysine and acetylation were separately reported in human lenses.','The mimic did not test glycation. Overlap neither proves competition nor establishes a glycation effect.','24128140 25636230 11369851','P02511',92],
  ['gln','γD-crystallin','Mimic','Interface stability','Interface deamidation mutants lowered stability at pH 7 and reduced the kinetic barrier to N-terminal domain unfolding.','These substitutions model charge changes. They are not direct measurements in a cataract or a modified crystal.','16891314','P07320',55],
  ['succination','Aconitase 2','Activity assay','Fumarate and iron–sulfur ligands','Aconitase activity declined with fumarate exposure as succination increased. Three iron–sulfur-binding cysteines were mapped.','The experiment does not isolate the effect of one cysteine. Tagged human ACO2 was studied in mouse cells.','23499446','Q99798',385],
  ['succination','Tubulin','Activity assay','Microtubule assembly','Polymerization was inhibited in fumarate and dimethyl fumarate experiments. The agents and extents of inhibition differed.','A polymerization assay does not assign causality to one site or establish an in vivo effect size.','24909641'],
  ['nos','Transaldolase','Activity assay','Reversible redox switch','In the tested enzyme, reducing a Lys–Cys NOS bridge restored catalytic activity.','This reversible regulatory example is not evidence that every NOS bridge is deleterious.','33953398'],
  ['cml','β-tubulin','Association','K58 mark overlap','In endothelial cells the CML and acetylation signals changed in opposite directions at K58.','No direct competition or functional consequence was established by this comparison. Peptide sharing limits isoform attribution.','34795246','P68371',58],
  ['cmlh4','Histone H4','Association','A separate regulatory mark','The mouse study measured histone CML. Another study examined BBAP-dependent H4 K91 monoubiquitylation in the DNA damage response.','Mature K91 maps to precursor K92. The regulatory study did not test whether CML blocks this response.','34795246 19818714','P62805',92]
].map(([record,name,kind,test,finding,boundary,ids,protein,pos],i)=>({record,name,kind,test,finding,boundary,refs:ids.split(' '),protein,pos,index:i}));
function effectLab(params,save){
  const kinds=[...new Set(effectCases.map(c=>c.kind))],initial=labChoice(params,'kind',['',...kinds]);
  $('#lifeBody').innerHTML=`<div class="labControls">${labSelect('effectKind','Evidence type',[['','All findings'],...kinds.map(k=>[k,k])],initial)}
    ${labSelect('effectID','Protein and question',[])}<button id="effectSave">Export finding ↓</button></div>
    <div class="twoLab" id="effectRead"></div>`;
  const kind=$('#effectKind'),list=$('#effectID');
  function inspect(){
    const c=effectCases[+list.value];
    $('#effectRead').innerHTML=`<div class="labPaper"><small>${c.kind} / ${c.name}</small><h3>${c.test}</h3>
      <p>${c.finding} ${cite(c.refs)}</p><div class="labChips">${fieldLink(c.record)}
      ${c.record==='dehlnl'?fieldLink('lp'):''}
      ${c.protein?jump('Sequence · '+c.protein+' '+c.pos,labHref('proteome',c.protein)+'&pos='+c.pos):''}</div></div>
      <div class="labPaper"><small>Limit of inference</small><h3>What remains untested?</h3><p>${c.boundary}</p>
      <div class="labChips">${c.kind==='Prediction'?jump('Bone measurements',lifeURL('census'))+labLink('architecture'):labLink('knowledge',c.record)}
      ${c.record==='glucosepane'?jump('Measured associations',lifeURL('effects',{id:'pentosidine'}))+outbound(refs['24060753'].url,'Buehler · candidate pairs'):''}
      ${c.record==='mgh1'?labLink('scheck',21):''}${c.record==='fl'?jump('Structural context',lifeURL('access',{id:'3L1G'})):''}</div></div>`;
    save({id:c.record,case:c.index,kind:kind.value});
    $('#effectSave').onclick=()=>lifeExport('protein-function',{finding:c},c.refs);
  }
  function fill(){
    const cases=effectCases.filter(c=>!kind.value||c.kind===kind.value);
    list.innerHTML=cases.map(c=>`<option value="${c.index}">${c.name} · ${c.test}</option>`).join('');
    list.value=(cases.find(c=>String(c.index)===params.get('case')&&c.record===params.get('id'))||cases.find(c=>c.record===params.get('id'))||cases[0]).index;
    inspect();
  }
  kind.onchange=fill;list.onchange=inspect;fill();
}

function recoveryLab(params,save){
  const groups=Object.groupBy(repairProfiles,p=>p.outcome),initial=labChoice(params,'id',allFields(),'meto');
  const unprofiled=allFields().filter(k=>!profileByKey.has(k));
  const lanes=Object.entries(groups).map(([name,ps])=>[name,ps.map(p=>p.id)]);
  lanes.push(['Not profiled',unprofiled]);
  $('#lifeBody').innerHTML=`<div class="lifeSplit"><div class="labStage"><div class="stageCaption"><small>${repairProfiles.length} profiles / ${allFields().length} records</small><b>Fate by product</b></div>
    <div id="repairBands">${lanes.map(([name,ids],i)=>`<button data-band="${i}"><span>${name}</span><i style="width:${100*Math.sqrt(ids.length/allFields().length)}%"></i><strong>${ids.length}</strong></button>`).join('')}</div>
    <p>Bar length scales with √count. Not profiled ≠ irreversible.</p></div>
    <div class="labPaper">${labSelect('repairItem','Mark in selected group',[])}<div id="repairProfile"></div>
      <h3>Carrier replacement only</h3>${ranges('replacementHalf','Assumed half-life (days)',1,365,30)}
      ${ranges('replacementDays','Elapsed days',0,730,60)}
      <p id="replacementRead"></p><small>Hypothetical first-order replacement. No rebinding, synthesis of new marks or chemical repair. This does not estimate the selected lesion’s actual survival.</small></div></div>`;
  const list=$('#repairItem'),half=$('#replacementHalf'),days=$('#replacementDays');
  for(const [key,input] of [['half',half],['days',days]]){
    const v=Number(params.get(key));
    if(params.has(key)&&Number.isInteger(v)&&v>=+input.min&&v<=+input.max)input.value=v;
  }
  function clock(){
    readRanges();
    const left=100*2**(-days.value/half.value);
    $('#replacementRead').textContent=`${left<.01?'<0.01':+left.toFixed(2)}% of the original carrier cohort remains. Replacing a molecule does not restore its chemistry.`;
    save({id:list.value,half:half.value,days:days.value});
  }
  function inspect(){
    const k=list.value,p=profileByKey.get(k),[group,note,ids]=fateOf(k);
    $('#repairProfile').innerHTML=p?`<h3>${p.route}</h3><small>${p.evidence} / ${p.scope}</small><p>${p.result} ${cite(p.refs)}</p>`:
      `<h3>No substrate-specific profile</h3><p>${group}: ${note} ${cite(ids)}</p>`;
    $('#repairProfile').innerHTML+=`<div class="labChips">${fieldLink(k)}${jump('Compare repair',labHref('repair',k))}</div>`;
    clock();
  }
  function choose(i,id){
    for(const b of document.querySelectorAll('#repairBands button'))b.setAttribute('aria-pressed',+b.dataset.band===i);
    list.innerHTML=lanes[i][1].map(k=>`<option value="${k}">${esc(fieldRecord(k).name)}</option>`).join('');
    if(id)list.value=id;
    inspect();
  }
  $('#repairBands').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.band);};
  list.onchange=inspect;half.oninput=days.oninput=clock;
  choose(lanes.findIndex(([,ids])=>ids.includes(initial)),initial);
}

// The trace is a chain of alpha carbons, not side-chain or atomic contacts.
function traceCrowding(trace,radius){
  return trace.map(([n,,x,y,z])=>trace.reduce((count,[m,,u,v,w])=>
    count+Number(Math.abs(m-n)>1&&(x-u)**2+(y-v)**2+(z-w)**2<=radius**2),0));
}
const accessFilters=[
  ['hne','HNE · Cys, His, Lys',['hnec','hneh','hnek','hneimine']],
  ['fl','Glucose · lysine ketoamine',['fl']],
  ['mgh1','Methylglyoxal · arginine products',['mgh1']],
  ['meto','Oxidation · methionine sulfoxide',['meto']],
  ['gln','Deamidation · glutamine',['gln']]
];
function accessLayers(id,filter){
  const [key,,records]=accessFilters.find(([k])=>k===filter);
  const codes={C:'CYS',H:'HIS',K:'LYS',R:'ARG',M:'MET',Q:'GLN'};
  const compatible=[...byId(key).target].map(a=>codes[a]);
  const [protein,positions]=proteinAccessions[id],p=pockets[id];
  const evidence=residueFeatures(protein).filter(f=>observedSite(f)&&records.includes(f.record));
  const matched=p.sites.flatMap(s=>evidence.filter(f=>f.start===positions[s.seq]).map(f=>({
    author:s.seq,canonical:f.start,record:f.record,grade:f.grade,label:f.label,refs:f.refs,note:f.note
  })));
  return {filter,eligible:p.trace.filter(([,res])=>compatible.includes(res)).map(([n])=>n),matched};
}
function accessPlot(p,counts,site,layers,show){
  const xyz=p.trace.map(r=>r.slice(2)),axes=modelAxes(xyz),points=xyz.map(v=>rotatePoint(axes,v)),mid=modelCenter(points);
  const scale=Math.min(...[0,1].map(k=>(k?149:235)/Math.max(...points.map(v=>Math.abs(v[k]-mid[k])))));
  const xy=points.map(([x,y])=>[280+(x-mid[0])*scale,178-(y-mid[1])*scale]);
  const top=Math.max(...counts,1);
  const lines=xy.map((v,i)=>i&&p.trace[i][0]===p.trace[i-1][0]+1?line(...xy[i-1],...v,'#6c918d',1.6):'').join('');
  const beads=xy.map((v,i)=>{
    const hit=layers.eligible.includes(p.trace[i][0]);
    return dot(...v,show&&hit?5.5:3.6,show&&!hit?'#54736f':`hsl(${168-150*counts[i]/top} 66% 66%)`);
  }).join('');
  const anchors=[...p.sites.filter(s=>s!==site),site].map(s=>{
    const i=p.trace.findIndex(r=>r[0]===s.seq);
    const measured=layers.matched.some(m=>m.author===s.seq);
    return `<g data-anchor="${s.seq}" style="cursor:pointer"><title>${s.res}${s.seq} · ${counts[i]} neighbors</title>
      <circle cx="${xy[i][0]}" cy="${xy[i][1]}" r="${s===site?12:7}" fill="${s===site?'#ffbf54':'#173934'}" stroke="${measured?'#92dfff':'#fff'}" stroke-width="${measured?5:1.5}"/></g>`;
  }).join('');
  return svg(560,355,p.name+' alpha-carbon neighborhood projection',lines+beads+anchors);
}
function accessLab(params,save){
  const initial=labChoice(params,'id',Object.keys(pockets),'1AO6');
  $('#lifeBody').innerHTML=`<div class="labControls">
    ${labSelect('accessProtein','Reference chain',Object.entries(pockets).map(([k,p])=>[k,p.name+' · '+p.pdb+' '+p.chain]),initial)}
    ${labSelect('accessAgent','Compare chemistry',accessFilters,labChoice(params,'agent',accessFilters.map(x=>x[0])))}
    ${labSelect('accessSite','Mapped anchor',[])}${ranges('shellSize','Cα radius (Å)',5,15,+labChoice(params,'radius',Array.from({length:11},(_,i)=>String(i+5)),'10'))}
    <label><input type="checkbox" id="accessMask" ${params.get('mask')==='0'?'':'checked'}> Dim other residue types</label><button id="accessSave">Export chain ↓</button></div>
    <div class="lifeSplit"><div class="labStage"><div class="stageCaption"><small>Projected chain / select a ring</small><b id="accessName"></b></div>
      <div id="accessMap"></div><p>Mint · fewer neighbors &nbsp; / &nbsp; Rust · more &nbsp; / &nbsp; Gold · selection<br>Thick blue ring · matching indexed observation at a mapped anchor</p></div>
      <div class="labPaper" id="accessRead"></div></div>
    <p class="labNote">Counts use three-dimensional Cα distances within the displayed chain, excluding self and adjacent author numbers. Colors are relative to the maximum for this chain and radius. Missing residues and other chains are not modeled. Crowding and anchor exposure are structural clues, not a reaction probability or measured susceptibility.</p>`;
  const group=$('#accessProtein'),list=$('#accessSite'),range=$('#shellSize'),agent=$('#accessAgent'),mask=$('#accessMask');
  function render(){
    readRanges();
    const id=group.value,p=pockets[id],s=p.sites.find(t=>t.seq===+list.value);
    const [protein,positions]=proteinAccessions[id],pos=positions[s.seq],radius=+range.value;
    const counts=traceCrowding(p.trace,radius),i=p.trace.findIndex(r=>r[0]===s.seq);
    const layers=accessLayers(id,agent.value),observed=layers.matched.filter(f=>f.author===s.seq);
    const rate=experiments.find(e=>e.siteEstimate?.chain===id&&e.siteEstimate.seq===s.seq);
    $('#accessName').textContent=p.pdb+' · '+p.chain+' '+s.res+s.seq;
    $('#accessMap').innerHTML=accessPlot(p,counts,s,layers,mask.checked);
    $('#accessRead').innerHTML=`<small>${protein} · canonical ${residueLabel(residueIndex.proteins[protein].seq,pos)}</small>
      <h3>${counts[i]} neighbors within ${radius} Å</h3>
      <div class="lifeMotif">${s.atoms[s.focus][1]} exposure · ${s.area.toFixed(2)} Å²</div>
      <p>${layers.eligible.length} of ${p.trace.length} residues match the selected target types. ${fieldLink(agent.value)}
        ${layers.eligible.includes(s.seq)?'This anchor matches by residue type only.':'This anchor is outside the selected residue types.'}</p>
      <p>${observed.length?observed.map(f=>`${siteGrades[f.grade]} · ${f.label} ${cite(f.refs)} ${f.note||''}`).join('<br>'):'No matching observation indexed here for this chemistry.'}</p>
      <p>Reference anchor · ${fieldRecord(s.record).name}. Area calculated with a 1.4 Å probe. ${s.note} ${cite([s.ref])}</p>
      ${rate&&agent.value==='hne'?`<p>Separate study · ${rate.system}: ${rate.rate} ${cite([rate.ref])}</p>`:''}
      <div class="labChips">${fieldLink(s.record)}${jump('3D neighborhood',labHref('protein',id)+'&site='+s.seq)}
      ${jump('Sequence evidence',labHref('proteome',protein)+'&pos='+pos)}${outbound('https://www.rcsb.org/structure/'+p.pdb,'PDB '+p.pdb)}</div>`;
    save({id,site:s.seq,radius,agent:agent.value,mask:Number(mask.checked)});
    $('#accessSave').onclick=()=>lifeExport('chain-neighbors',{pdb:p.pdb,chain:p.chain,protein,selected:pos,radiusAngstrom:radius,layers,
      definition:'Same-chain C-alpha count excluding author numbers n, n+1 and n-1; not a reactivity score.',
      trace:p.trace.map(([n,res],j)=>({author:n,res,neighbors:counts[j]})),anchors:p.sites.map(a=>({author:a.seq,canonical:positions[a.seq],atom:a.atoms[a.focus][1],areaA2:a.area,ref:a.ref}))},
      [...byId(agent.value).refs,...p.sites.map(a=>a.ref),...layers.matched.flatMap(f=>f.refs)]);
  }
  function fill(site){
    const p=pockets[group.value];
    list.innerHTML=p.sites.map(s=>`<option value="${s.seq}">${s.res}${s.seq} · ${s.area.toFixed(2)} Å²</option>`).join('');
    if(p.sites.some(s=>String(s.seq)===site))list.value=site;
    render();
  }
  group.onchange=()=>fill();list.onchange=range.oninput=agent.onchange=mask.onchange=render;
  $('#accessMap').onclick=e=>{const b=e.target.closest('[data-anchor]');if(b){list.value=b.dataset.anchor;render();}};
  fill(params.get('site'));
}
