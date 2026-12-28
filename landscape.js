const fateGroups=[
  ['Chemical reversal','schiff hemithio hneimine co2','Dissociation or hydrolysis can restore the free group. Subsequent maturation may remove this option.'],
  ['Exchange / reduction','ss ssg sscy sno oxssg','Thioredoxin and glutaredoxin systems act on selected disulfides. Thiol exchange or reduction need not restore the original partner.','24916017'],
  ['Direct enzyme','meto','Methionine sulfoxide reductases distinguish sulfur stereoisomers. Sulfone is a separate endpoint.','23107776'],
  ['Conditional enzyme','so2','Sulfiredoxin can repair particular hyperoxidized 2-Cys peroxiredoxins. Do not generalize to all sulfinic acids.','34208049'],
  ['Repair cycle','isoasp','PCMT1 initiates methylation and recycling via succinimide. Ring opening can regenerate isoAsp; repair is partial.'],
  ['Repair cycle','fl','FN3K phosphorylation can destabilize a fructosamine. This is not an AGE crosslink breaker.','39173621'],
  ['Direct enzyme','malonyl succinyl','SIRT5 can remove these acyl groups from supported substrates. Availability and site context matter.','22076378'],
  ['Direct enzyme','acetyl','SIRT3 can remove mitochondrial lysine acetylation. Not every acetyllysine is a SIRT3 substrate.','28249157'],
  ['Direct enzyme','kme1 kme2 kme3','Oxidative demethylation depends on enzyme family and substrate. Trimethyllysine cannot use the same imine mechanism as the lower methyl states.','29927582'],
  ['Conditional enzyme','sacetyl','Glyoxalase II can limit S-acetylation before S-to-N transfer. This is not cleavage of the subsequent amide.','28249157'],
  ['Chemical reversal','midal','Loss in buffer was measured on model peptides. That is not a general in vivo clearance rate.','41678812'],
  ['Conformational exchange','proiso','Reversible cis/trans exchange. A peptidyl-prolyl isomerase can accelerate exchange without changing the peptide sequence.','10386878'],
  ['Exchange / reduction','ses','The catalytic bridge in thioredoxin reductase is reduced in the NADPH-reduced enzyme.','10801974'],
  ['Processing','dgmgo','SPRTN-mediated processing can shrink the protein component. Residual DNA chemistry may need further repair.','41995195'],
  ['Conditional reversal','dglys dgcys dgtrp dahis dacys dccys','Formaldehyde-linked material can reverse chemically. Bulk reversal data do not establish a common rate for every linkage.','24848408'],
  ['Processing','otherdpc','Proteolysis can leave a peptide on DNA. Repair or bypass depends on lesion structure and cell context.','42963374'],
  ['Chemical reversal','ap croton lyase dehlnl','An imine can hydrolyze before further reaction. Loss of a bridge need not restore intact DNA or the original side chain.'],
  ['Persistent / turnover','so3 meto2 glucosepane diTyr pentosidine','No general direct physiological reversal is assigned here. Replacement of the carrier is distinct from repairing the original bond.','23107776'],
  ['Processing','top1 top2','Proteolysis and/or phosphodiesterase processing can be followed by repair of the DNA end.','41743125']
];
function fateOf(key){
  const r=fieldRecord(key);
  if(key.includes(':')){
    const route=key==='d:og'?'Base excision':['d:n1ma','d:n1mg','d:o6mg','r:m1ar'].includes(key)?'Direct enzyme':'Record-specific';
    return [route,r.fate,r.refs];
  }
  const match=fateGroups.find(([,ids])=>ids.split(' ').includes(key));
  if(!match)return ['Unknown','No specific reversal pathway curated. This is not evidence of irreversibility.',[]];
  const [group,,note,ref]=match;
  return [group,note,[...new Set([...r.refs,...ref?[ref]:[]])]];
}
function allFields(){
  return [...rows.map(r=>r.id),...lesions.map(r=>'d:'+r.id),...rnaRecords.map(r=>'r:'+r.id)];
}
function repairCard(key){
  const [group,note,sources]=fateOf(key);
  const text=group==='Unknown'&&fieldRecord(key).family==='D'?
    note+' General protein-trap processing is reviewed separately. '+cite(['41743125']):note;
  return `<div class="fate"><small>Chemical fate / ${group}</small><p>${text} ${cite(sources)}</p></div>`;
}
function repairLab(params){
  const fields=allFields(),groups=[...new Set(fields.map(k=>fateOf(k)[0]))];
  let selected=labChoice(params,'id',fields,'meto');
  $('#workArea').innerHTML=`<div class="labControls">${searchBox('Product, enzyme or system')}
    ${labSelect('fateKind','Fate',[['','All fates'],...groups.map(g=>[g,g])],'')}
    ${labSelect('fateDomain','Domain',[['','All domains'],...['Protein','Protein link','DNA–protein','DNA','RNA'].map(v=>[v,v])],'')}
    ${labLink('clock')}</div><div class="fieldBrowser"><div class="branchList" id="fateList"></div><div id="fateRead" class="labPaper"></div></div>
    <p class="labNote">A missing assignment stays unknown. DNA and RNA entries retain their individual repair, persistence or processing notes; some describe consequences rather than established reversal. No class implies a half-life.</p>`;
  function draw(){
    const q=normalize($('#query').value),filter=$('#fateKind').value,domain=$('#fateDomain').value;
    const hits=fields.filter(k=>{
      const [group,text]=fateOf(k);
      return (!domain||domain===fieldDomain(k))&&(!filter||filter===group)&&normalize(fieldRecord(k).name+' '+group+' '+text).includes(q);
    }).sort((a,b)=>Number(fateOf(a)[0]==='Unknown')-Number(fateOf(b)[0]==='Unknown'));
    if(!hits.includes(selected))selected=hits[0];
    $('#fateList').innerHTML=`<small>${hits.length} records</small>`+hits.map(k=>`<button data-fate="${k}" aria-pressed="${k===selected}">${fieldRecord(k).name}<small>${fateOf(k)[0]}</small></button>`).join('');
    $('#fateRead').innerHTML=selected?fieldDetail(selected)+repairCard(selected)+measurementSummaryFor(selected):'No matching records.';
  }
  function measurementSummaryFor(k){return k.includes(':')?'':measurementSummary(byId(k));}
  $('#fateList').onclick=e=>{const b=e.target.closest('button');if(b){selected=b.dataset.fate;draw();}};
  $('#fateRead').onclick=e=>{if(e.target.dataset.follow){selected=e.target.dataset.follow;$('#query').value=$('#fateKind').value=$('#fateDomain').value='';draw();}};
  $('#workArea .labControls').oninput=draw;draw();
}
const cellularZones=[
  ['Matrix','glucosepane pentosidine lox aldol hp des','Extracellular residence and normal maturation coexist.','skin'],
  ['Membrane','oxplma hoda koda povpc ponpc','Lipid-derived carbonyl chemistry; the lipoprotein examples are not localization to this plasma membrane.'],
  ['Nucleus','h3succ cmlh4 serotonin d:og d:spiro dgmgo top1','Histone marks, modified bases and protein traps require distinct evidence.','heart'],
  ['Mitochondrion','sacetyl acetyl succinyl glutaryl aco2sc ccr','Activated donors, aconitase and redox targets.'],
  ['Cytosol','pgk lactyl ita keap2sc mgh1','Glycolytic acyl phosphate and dicarbonyl stress are not the same reaction.'],
  ['Lysosome','a2e ceroid cml isoasp','Pigment chemistry and turnover. No lysosomal concentration is assigned to these examples.'],
  ['Endoplasmic reticulum','ss thiosulfinate ngly','Folding and glycan processing provide context; a native disulfide need not represent injury.'],
  ['Peroxisome','soh so2 so3 meto','Peroxide chemistry comparison only. No organelle-specific rate is assumed.'],
  ['Synaptic terminal','dopamine dopal dcil','Catechol side reactions; protein-bound dopamine in tissue is not a synapse-resolved measurement.']
];
function cellDrawing(selected){
  const centers=[[72,66],[85,375],[285,228],[484,140],[187,108],[471,327],[160,242],[313,374],[615,90]];
  const hit=(i,body)=>{
    const [x,y]=centers[i];
    return `<g data-zone="${i}" class="zone">${body}${dot(x,y,18,i===selected?'#ba482d':'#134a45')}<text x="${x}" y="${y+6}" text-anchor="middle" fill="white" font-size="17">${i+1}</text></g>`;
  };
  return svg(690,460,'Cell and adjoining synaptic terminal, numbered compartments',
    hit(0,Array.from({length:8},(_,i)=>`<path d="M10 ${10+i*14} Q120 ${-10+i*10} 175 ${3+i*9}" stroke="#c59868" fill="none" stroke-width="5"/>`).join(''))+
    hit(1,'<path d="M38 241C35 23 428 -52 560 112S574 450 322 438Q32 448 38 241Z" fill="#d9ede3" stroke="#5a9986" stroke-width="9"/>')+
    Array.from({length:82},(_,i)=>dot(302+245*Math.sin(4*i)*Math.sqrt(i/91),239+172*Math.cos(4*i)*Math.sqrt(i/91),2,'#96bba9')).join('')+
    hit(2,`<ellipse cx="288" cy="221" rx="108" ry="93" fill="#a5c7d5" stroke="#598797" stroke-width="6"/>${dot(325,187,24,'#658ca0')}<path d="M202 233q42-89 77 9t85-17M211 180q-9 106 105 90" fill="none" stroke="#d4edf0" stroke-width="5"/>`)+
    hit(3,'<g transform="translate(462 147) rotate(36)"><rect x="-85" y="-41" width="170" height="82" rx="40" fill="#edb66d" stroke="#bb663d" stroke-width="5"/><path d="M-65 0q14 -48 20 0t20 0t20 0t20 0t20 0t20 0" fill="none" stroke="#b96639" stroke-width="6"/></g>')+
    hit(4,'')+hit(5,dot(474,317,48,'#db8e71')+dot(495,301,11,'#f9cb87')+dot(447,298,5,'#fff'))+
    hit(6,Array.from({length:5},(_,i)=>`<path d="M${174-i*13} 154q-86 112 24 183" stroke="#549590" fill="none" stroke-width="8"/>`).join(''))+
    hit(7,dot(315,369,35,'#9cbb6f'))+
    hit(8,'<path d="M610 0q5 22-26 45c-34 54 74 123 90 57Q681 62 648 28L644 0" fill="#c5aec2" stroke="#946481" stroke-width="4"/>'));
}
function cellLab(params){
  let index=Math.max(0,cellularZones.findIndex(([,ids])=>ids.split(' ').includes(params.get('id'))));
  $('#workArea').innerHTML=`<div class="labSplit"><div class="labPaper"><div id="organelles"></div><div id="zoneKeys" class="labChips"></div></div>
    <div class="labPaper" id="environment"></div></div><p class="labNote">A conceptual cell, not a spatial assay. Each connection is a reading suggestion, not evidence that every listed product was measured in this organelle. Use the record and cited matrix to verify organism, substrate and location.</p>`;
  function draw(){
    const [name,keys,note,study]=cellularZones[index],ids=keys.split(' ');
    $('#organelles').innerHTML=cellDrawing(index);
    $('#zoneKeys').innerHTML=cellularZones.map(([title],i)=>`<button data-zone="${i}" aria-pressed="${index===i}">${i+1} · ${title}</button>`).join('');
    const panel=tissueStudies.find(t=>t.id===study);
    $('#environment').innerHTML=`${scenario('Context map')}<h2>${name}</h2><p>${note}</p><div class="labChips">${ids.map(k=>`<button data-example="${k}">${fieldRecord(k).name}</button>`).join('')}</div><div id="caseZone"></div>
      ${panel?`<h3>${panel.species} · ${panel.name}</h3>${tissueBars(panel)}<p>${panel.note} ${cite(panel.refs)}</p>${labLink('aging',study)}`:''}`;
    inspect(ids.includes(params.get('id'))?params.get('id'):ids[0]);
  }
  function inspect(k){
    $('#caseZone').innerHTML=fieldDetail(k)+repairCard(k);
    page.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.example===k));
  }
  $('#workArea').onclick=e=>{
    const b=e.target.closest('[data-zone]');
    if(b){index=+b.dataset.zone;draw();}
    if(e.target.dataset.example||e.target.dataset.follow)inspect(e.target.dataset.example||e.target.dataset.follow);
  };draw();
}
const physicalNotes={
  acetyl:['Neutral amide','Less ionic','Unknown'],propionyl:['Neutral amide','Alkyl extension','Unknown'],
  butyryl:['Neutral amide','Alkyl extension','Unknown'],isobutyryl:['Neutral amide','Alkyl extension','Unknown'],
  malonyl:['Charge reversal','Acidic arm','Unknown'],succinyl:['Charge reversal','Acidic arm','Unknown'],
  glutaryl:['Charge reversal','Acidic arm','Unknown'],succination:['Acidic addition','Acidic arm','Unknown'],
  kme3:['Fixed positive','Methyl groups','Unknown'],meto:['Neutral','More polar','Unknown'],
  so3:['Acidic','More polar','Unknown'],glucosepane:['Unknown','Unknown','Poor reporter'],
  pentosidine:['Unknown','Unknown','Fluorescent'],diTyr:['Unknown','Unknown','Fluorescent'],hp:['Unknown','Unknown','Fluorescent']
};
function reactionClass(r){
  if(michaelIds.has(r.id))return 'Conjugate addition';
  if(['sacetyl','acetyl','propionyl','butyryl','isobutyryl','crotonyl','bhb','succinyl','h3succ','methylmalonyl','hmg','mgc','mgl','glutaryl','malonyl','homocys','pgk','mefamp'].includes(r.id))return 'Activated acyl donor';
  if(['kme1','kme2','kme3','rme1','adma','sdma','cysme','lenshis','his1me','his3me'].includes(r.id))return 'Methyl transfer';
  if(['ss','ssg','sscy','oxssg','thiosulfinate','crphsa'].includes(r.id))return 'Disulfide chemistry';
  if(['mgh1','mgh2','mgh3','mgdh','ghdh','gh1','cma','mold','gold','midal','mica','gola','modic','godic','dgmgo','dold','ddo'].includes(r.id))return 'Dicarbonyl chemistry';
  if(['schiff','hneimine','dopal','dglys','dgcys','dgtrp','dahis','dacys','dccys','dehlnl','aldol'].includes(r.id))return 'Aldehyde capture';
  return 'Unassigned / multiple';
}
function periodicLab(){
  const facets=['Family','Δ mass','Composition','Residue','Driver','Connectivity','Evidence','Model','Fate','Context','Age study','Charge','Polarity','Fluorescence','Electrophile / chemistry','Persistence'];
  $('#workArea').innerHTML=`<div class="labControls">${searchBox('Filter tiles or chemical notes')}
    ${labSelect('facet','Arrange by',facets.map(k=>[k,k]),facets[0])}
    ${labSelect('tileSite','Residue',[['','Any'],...Object.entries(names)],'')}
    <label><input type="checkbox" id="massOnly"> Mass assigned</label><label><input type="checkbox" id="modelOnly"> Exact model ID</label>
    <span id="tileTotal"></span></div>
    <p class="labNote">Each tile is one catalogue record. Mass and composition use the first curated assignment; open the tile for alternatives. Charge and polarity are qualitative side-chain descriptions near neutral pH, not pKₐ or log P calculations. Context and age groupings link to editorial examples, not proof of localization or a general age effect.</p>
    <div id="tileGrid"></div>`;
  const data=rows.map(r=>{
    const m=recordMass(r)[0],key=r.id;
    const groups=[families[r.family][0],m?Math.floor(m.da/25)*25+' to <'+(Math.floor(m.da/25)+1)*25+' Da':'Unknown',
      m?.formula||'Unknown',targets(r),r.driver,capType(r),r.level,structures[key]?'Exact model ID':'No exact model ID',
      fateOf(key)[0],cellularZones.filter(([,ids])=>ids.split(' ').includes(key)).map(z=>z[0]).join(' / ')||'Unassigned',
      tissueStudies.filter(t=>t.links.includes(key)).map(t=>t.tissue).join(' / ')||'Unassigned',
      ...physicalNotes[key]||['Unknown','Unknown','Unknown'],reactionClass(r),
      fateOf(key)[0]==='Persistent / turnover'?'Turnover-limited examples':
        ['Chemical reversal','Exchange / reduction','Conditional reversal'].includes(fateOf(key)[0])?'Can reverse in selected systems':'Not classified'];
    return {r,m,groups,q:normalize([searchable[r.number-1],...groups].join(' '))};
  });
  function draw(){
    const facet=facets.indexOf($('#facet').value),q=normalize($('#query').value),site=$('#tileSite').value;
    const hits=data.filter(d=>d.q.includes(q)&&d.r.target.includes(site)&&(!$('#massOnly').checked||d.m)&&(!$('#modelOnly').checked||structures[d.r.id]));
    hits.sort((a,b)=>facet===1?(a.m?.da??1e9)-(b.m?.da??1e9):a.groups[facet].localeCompare(b.groups[facet]));
    const groups=new Map();
    for(const item of hits){const g=item.groups[facet];if(!groups.has(g))groups.set(g,[]);groups.get(g).push(item);}
    $('#tileTotal').textContent=hits.length+' records';
    $('#tileGrid').innerHTML=[...groups].map(([group,items])=>`<section><h3>${esc(group)} · ${items.length}</h3><div class="tiles">${items.map(({r,m})=>
      `<button data-entry="${r.id}" ${tone(r.family)}><small>${r.level} · ${targets(r)}</small><strong>${r.name}</strong><span>${r.motif}</span>
      <b>${m?fmtMass(m.da)+' Da':'Unassigned'}</b></button>`).join('')}</div></section>`).join('')||'No matching tiles.';
  }
  $('#workArea .labControls').oninput=draw;draw();
}
