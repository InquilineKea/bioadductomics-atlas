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
  ['Persistent / turnover','so3 meto2 glucosepane diTyr pentosidine','No general direct physiological reversal is assigned here. Replacement of the carrier is distinct from repairing the original bond.'],
  ['Processing','top1 top2','Proteolysis and/or phosphodiesterase processing can be followed by repair of the DNA end.','41743125']
];
// These are substrate-specific interpretations, not inferred from product
// class. Unknown entries keep the original record's narrower claim.
const repairProfiles=[
  ['sscy','Partner dependent','Thiol exchange','Albumin Cys34 mixed disulfide','A free thiol may return. Sample storage can also change the balance.','Human plasma','16857017 30028086'],
  ['crphsa','Partner dependent','Disulfide reduction','Oxidant-exposed plasma or isolated partners','A reducible junction need not have a measured clearance rate in circulation.','Ex vivo','33714740'],
  ['nos','Restricted restoration','Reduction of the NOS bridge','The tested transaldolase switch','Enzyme activity recovered. This redox switch is not necessarily damage.','Enzyme model','33953398'],
  ['ses','Restricted restoration','Catalytic reduction','Mammalian thioredoxin reductase','NADPH supports reduction in the catalytic cycle. Not a universal selenium repair route.','Enzyme model','10801974'],
  ['nitrolipid','Chemical release','Reversible thiol addition','Nitro-conjugated linoleic acid','Thiol release is possible. Noncovalent carriage by albumin is a separate observation.','Human + models','27923813'],
  ['sno','Partner dependent','Denitrosation or transfer','Accessible S-nitrosothiols','Restoring the donor thiol can transfer a nitroso group to another acceptor.','Review','24916017 31672919'],
  ['proiso','Conformational exchange','Peptide bond rotation','X–Pro in a folding intermediate','Equilibration is not covalent repair. The native state can itself be cis.','NMR model','10386878'],
  ['mgh3','Chemical release','Oxidation followed by disassembly','Synthetic MG-H3 constructs in water','The oxidized product gave arginine and pyruvate. This is not a general deglycation enzyme or evidence of repair in tissue.','Model','22591136'],
  ['d:cda d:cdg','Patch excision','Nucleotide excision repair','Cyclopurines with a second sugar–base tether','A DNA segment is removed. Glycosidic bond cleavage alone would not release the base.','Review','31141888 22353689'],
  ['d:tt d:uv64','Patch excision','Nucleotide excision repair','Human DNA with a UV photoproduct','Repair removes a patch, unlike photolyase reversal in other organisms.','Review','21209706 28485537'],
  ['d:fapyg','Excision','OGG1 and other glycosylases','Ring-opened guanine','Further processing must restore the sugar-phosphate backbone and base.','Review','28342455 22353689'],
  ['d:tgly','Excision','NTHL1 and NEIL glycosylases','Thymine glycol','A tandem lesion may be processed differently from an isolated lesion.','Review','28342455 31860280'],
  ['d:hx d:n3ma','Excision','AAG / MPG','Hypoxanthine or 3-methyladenine in mammalian DNA','The resulting abasic sugar still requires processing.','Review','26519467 16464003 17173371'],
  ['d:apbase','Remnant possible','APE1 incision','Uncrosslinked abasic site','Incision creates a strand break for further processing. Do not generalize to an AP–protein link.','Review','22353689 28459528'],
  ['schiff hneimine','Chemical release','Hydrolysis','Amine before maturation','Free amine can return; carbonyl remains.','Review','38942948 17145694'],
  ['hemithio','Chemical release','Dissociation','Labile thiol adduct','Precursor depletion can pull the equilibrium back without direct enzymatic repair.','Kinetic model','31653696 37060572'],
  ['midal','Chemical release','Link loss','Arg–Arg model peptides','Bridge loss was observed. Full function and tissue clearance were not measured by that observation.','Model','41678812'],
  ['ss ssg','Partner dependent','Exchange or reduction','Accessible thiols and disulfides','Reduced thiol possible; original disulfide pairing is not guaranteed.','Review','24916017'],
  ['oxssg','Partner dependent','Mixed disulfide reduction','After disulfide oxidation','Removing GSH alone cannot reconstruct the preceding disulfide.','Model + review','32877736 24916017'],
  ['meto','Direct restoration','MsrA / MsrB','Matching sulfoxide stereoisomer on an accessible substrate','Methionine can be restored without replacing the protein.','Review','23107776'],
  ['meto2','No route assigned','Not ordinary Msr repair','Sulfone, not sulfoxide','Turnover could remove the carrier; no restoration assigned.','Review boundary','31672919 23107776'],
  ['so2','Restricted restoration','Sulfiredoxin','Selected hyperoxidized 2-Cys peroxiredoxins','Return to a lower sulfur oxidation state; further reduction completes the cycle.','Substrate study','34208049 22106817'],
  ['so3','No route assigned','Outside that cycle','Cysteic acid','Do not extend the sulfiredoxin exception to sulfonic acid.','Review boundary','31672919 24916017'],
  ['isoasp','Partial cycle','PCMT1 / succinimide','L-isoAsp in susceptible peptides','Some normal Asp can return; repeated ring opening also regenerates isoAsp.','Review','31791064'],
  ['fl','Restricted restoration','FN3K','Accessible fructosamine, not a mature AGE','Phosphorylation promotes breakdown, freeing the amine. It does not cleave glucosepane.','Mechanistic study','39173621'],
  ['glucosepane pentosidine','No route assigned','No general direct route curated','Mature Lys–Arg bridge','Carrier cleavage need not separate partners; tissue detection is not a repair assay.','Evidence boundary','15677467 11279247'],
  ['sacetyl','Restricted restoration','Glyoxalase II','Thioester before S-to-N relay','Limiting transfer is not erasure of an established N-acetyl mark.','Model','28249157'],
  ['acetyl','Restricted restoration','SIRT3','Selected mitochondrial substrates','Deacetylation can free lysine. The acetyl group alone does not identify its source.','Model','28249157'],
  ['malonyl succinyl','Restricted restoration','SIRT5','Supported lysine acyl substrates','Hydrolytic deacylation frees the lysine amine. Site access is not inferred.','Substrate study','22076378'],
  ['kme1 kme2 kme3','Partial cycle','Oxidative demethylation','Enzyme and methyl state dependent','A lower methyl state is not necessarily an unmodified lysine.','Enzyme comparator','29927582'],
  ['dgmgo','Remnant possible','SPRTN-dependent processing','Methylglyoxal DNA–protein lesions in cells','Protein processing does not by itself demonstrate restoration of the guanine.','Cell study','41995195'],
  ['ap','Remnant possible','Imine hydrolysis or strand cleavage','Histone at an abasic site','Resolving the imine does not replace the missing base.','Nucleosome model','21149689'],
  ['c4ap dob','Remnant possible','Transient histone capture','Oxidized DNA sugar','Loss of the bridge can leave a distinct pyrrolone on lysine.','Nucleosome model','23531104 26290445'],
  ['top1 top2','Remnant possible','End processing','Trapped topoisomerase complexes','Removing a protein block can leave DNA ends requiring additional repair.','Review','41743125'],
  ['d:og','Excision','OGG1','8-oxoG opposite C','The base is removed; DNA repair synthesis is still required. MUTYH targets the opposite A instead.','Review','23378590 34747670'],
  ['d:gh d:spiro','Excision','NEIL1','Duplex models; binding competitors matter','Excision is not equivalent to completion of the repair patch.','Model','32302101 28781714'],
  ['d:fcy d:cacy','Excision','TDG','Oxidized methylcytosine derivatives','Base replacement can complete regulated demethylation, not necessarily damage removal.','Enzyme comparator','24153300'],
  ['d:o6mg','Direct restoration','MGMT','O6-methylguanine in DNA','The guanine is restored; the accepting protein is consumed.','Review','16464003'],
  ['d:n1ma d:n1mg','Direct restoration','AlkB family','Specific lesion and enzyme combinations','Oxidative demethylation can restore the base in supported substrates.','Model + review','26919079 16464003'],
  ['r:m1ar','Direct restoration','ALKBH3','m¹A in tested RNA','Demethylation restores adenosine. The starting mark may have been physiological.','Model','38158383'],
  ['r:rap','Remnant possible','APE1 incision','RNA–DNA hybrids','Incision does not establish repair of an intact mature transcript.','Substrate study','32788345'],
  ['r:m1gr','Carrier destruction','Xrn-1','RNA substrate in a degradation assay','The RNA is degraded, not chemically restored.','Model','34869601'],
  ['r:se2ud','Chemical release','Reduction','Diselenide in model chemistry','Can recover the selenium-bearing nucleoside before deselenation.','Model','35887319 42142357']
].flatMap(([keys,outcome,route,scope,result,evidence,sources])=>keys.split(' ').map(id=>({id,outcome,route,scope,result,evidence,refs:sources.split(' ')})));
const profileByKey=new Map(repairProfiles.map(p=>[p.id,p]));
function repairComparison(keys){
  const labels=['Outcome','Route','Substrate / access','What remains?','Route evidence','Later branches'];
  const columns=keys.map(k=>{
    const p=profileByKey.get(k),[group,note,sources]=fateOf(k);
    return [p?.outcome||'Not profiled',p?.route||group,p?.scope||'Not assessed',p?.result||note,
      p?p.evidence+' '+cite(p.refs):'Record only '+cite(sources),
      laterSteps(k).map(e=>fieldRecord(e.to).name).join(' · ')||'None curated'];
  });
  const measurements=releaseWindow(1).filter(e=>keys.includes(e.id));
  return finiteTable(['Repair question',...keys.map(k=>fieldRecord(k).name)],labels.map((label,i)=>[label,...columns.map(col=>col[i])]))+
    (measurements.length?`<h3>Bound after one hour</h3><small>Washout scenario: calculated from reported k off without rebinding. Not functional repair.</small>`+
      finiteTable(['System','Bound fraction','Conditions'],measurements.map(e=>[e.system,boundFraction(e.remaining),e.conditions+' '+cite([e.ref])])):'');
}
function fateOf(key){
  const r=fieldRecord(key);
  if(key.includes(':')){
    const outcome=profileByKey.get(key)?.outcome;
    const route=outcome==='Excision'?'Base excision':outcome==='Patch excision'?outcome:['d:n1ma','d:n1mg','d:o6mg','r:m1ar'].includes(key)?'Direct enzyme':'Record-specific';
    return [route,r.fate,r.refs];
  }
  const match=fateGroups.find(([,ids])=>ids.split(' ').includes(key));
  if(!match){
    const p=profileByKey.get(key);
    return p?['Processing',p.result,p.refs]:['Unknown','No specific reversal pathway curated. This is not evidence of irreversibility.',[]];
  }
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
  const outcomes=[...new Set(repairProfiles.map(p=>p.outcome))];
  const choices=fields.map(k=>[k,fieldDomain(k)+' · '+fieldRecord(k).name]);
  const partner=k=>laterSteps(k)[0]?.to||priorSteps(k)[0]?.from||'meto2';
  $('#workArea').innerHTML=`<div class="labControls">${searchBox('Product, enzyme or system')}
    ${labSelect('fateKind','Fate',[['','All fates'],...groups.map(g=>[g,g])],'')}
    ${labSelect('repairOutcome','Repair outcome',[['','All outcomes'],...outcomes.map(g=>[g,g]),['unrated','Not profiled']],'')}
    ${labSelect('fateDomain','Domain',[['','All domains'],...['Protein','Protein link','DNA–protein','DNA','RNA'].map(v=>[v,v])],'')}
    ${labLink('clock')}${jump('Release kinetics',labHref('graph','schiff')+'&washout=1')}</div>
    <div class="labChips" id="repairPairs">${[['meto','meto2','Sulfoxide vs sulfone'],['fl','glucosepane','Early vs mature AGE'],['ssg','gshdha','Disulfide vs thioether'],['d:o6mg','d:og','Direct vs excision'],['dgmgo','dob','DNA–protein remnants'],['r:m1ar','r:m1gr','Repair vs destruction']].map(([k,p,label])=>`<button data-pair="${k},${p}">${label}</button>`).join('')}</div>
    <div class="fieldBrowser"><div class="branchList" id="fateList"></div><div class="labPaper">
    <div class="labControls">${labSelect('repairAgainst','Compare with',choices,labChoice(params,'against',fields,partner(selected)))}<button id="repairExport">Export pair ↓</button></div>
    <div id="fateRead"></div></div></div>
    <p class="labNote">${repairProfiles.length} substrate-specific profiles across ${fields.length} records. Compare the original bond, the carrier and any remnant separately. A blocked or inaccessible site may behave differently. No ranking of whole-protein recovery is implied.</p>
    <p class="labNote">A missing assignment stays unknown. DNA and RNA entries retain their individual repair, persistence or processing notes; some describe consequences rather than established reversal. No class implies a half-life.</p>`;
  function draw(){
    const q=normalize($('#query').value),filter=$('#fateKind').value,domain=$('#fateDomain').value;
    const outcome=$('#repairOutcome').value;
    const hits=fields.filter(k=>{
      const [group,text]=fateOf(k),p=profileByKey.get(k);
      return (!outcome||outcome===(p?.outcome||'unrated'))&&(!domain||domain===fieldDomain(k))&&(!filter||filter===group)&&normalize([fieldRecord(k).name,group,text,p?.route,p?.scope,p?.result].join(' ')).includes(q);
    }).sort((a,b)=>Number(fateOf(a)[0]==='Unknown')-Number(fateOf(b)[0]==='Unknown'));
    if(!hits.includes(selected))selected=hits[0];
    $('#fateList').innerHTML=`<small>${hits.length} records</small>`+hits.map(k=>`<button data-fate="${k}" aria-pressed="${k===selected}">${fieldRecord(k).name}<small>${fateOf(k)[0]}</small></button>`).join('');
    const other=$('#repairAgainst').value,keys=[...new Set([selected,other])];
    $('#repairExport').disabled=!selected;
    $('#repairExport').onclick=()=>downloadFile('repair-comparison.json',JSON.stringify(keys.map(id=>({id,name:fieldRecord(id).name,
      profile:profileByKey.get(id)||null,fate:fateOf(id),later:laterSteps(id)})),null,2),'application/json');
    rememberLab('repair',{id:selected,against:other,q:$('#query').value,kind:filter,domain,outcome});
    $('#fateRead').innerHTML=selected?`<h3>${fieldRecord(selected).name}</h3>${repairComparison(keys)}
      <div class="labChips">${forkLink(selected)}${historyKeys.includes(selected)?labLink('secondary',selected):''}${labLink('evidence',selected)}</div>`+
      fieldDetail(selected)+repairCard(selected)+measurementSummaryFor(selected):'No matching records.';
  }
  function measurementSummaryFor(k){return k.includes(':')?'':measurementSummary(byId(k));}
  function inspect(k,p=partner(k)){
    selected=k;$('#repairAgainst').value=p;
    $('#query').value=$('#fateKind').value=$('#fateDomain').value=$('#repairOutcome').value='';draw();
  }
  $('#repairPairs').onclick=e=>{if(e.target.dataset.pair)inspect(...e.target.dataset.pair.split(','));};
  $('#repairAgainst').onchange=draw;
  $('#fateList').onclick=e=>{const b=e.target.closest('button');if(b){selected=b.dataset.fate;draw();}};
  $('#fateRead').onclick=e=>{if(e.target.dataset.follow)inspect(e.target.dataset.follow);};
  $('#query').value=params.get('q')||'';
  for(const [id,key] of [['fateKind','kind'],['fateDomain','domain'],['repairOutcome','outcome']]){
    const el=$('#'+id);el.value=labChoice(params,key,Array.from(el.options,o=>o.value));
  }
  $('#workArea .labControls').oninput=draw;draw();
  const initial=$('#fateList [aria-pressed=true]'),list=$('#fateList');
  if(initial)list.scrollTop=initial.getBoundingClientRect().top-list.getBoundingClientRect().top;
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
// The overlap is an exact record-ID join, never an inferred localization.
const contextBranches=metabolicBranches.map(([,name,,keys],i)=>{
  const ids=keys.split(' ');
  const zones=cellularZones.map(([,list])=>ids.filter(k=>list.split(' ').includes(k)));
  return {name,ids,zones,code:String(i+1)};
});
function contextChoices(onlyMapped=false){
  return [['','All branches'],...contextBranches.filter(b=>!onlyMapped||b.zones.some(z=>z.length)).map(b=>[b.code,b.name])];
}
function contextLinks(key){
  const links=contextBranches.filter(b=>b.ids.includes(key)).map(b=>jump(b.name,labHref('metabolism',key)+'&branch='+b.code));
  if(!key.includes(':'))links.push(jump('Find in chemical table',labHref('periodic',key)));
  return `<div class="labChips">${links.join('')}${forkLink(key)}</div>`;
}
function cellDrawing(selected,overlap){
  const centers=[[72,66],[85,375],[285,228],[484,140],[187,108],[471,327],[160,242],[313,374],[615,90]];
  const hit=(i,body)=>{
    const [x,y]=centers[i];
    return `<g data-zone="${i}" class="zone">${body}${overlap?.[i].length?dot(x,y,25,'#ffc54f'):''}${dot(x,y,18,i===selected?'#ba482d':'#134a45')}<text x="${x}" y="${y+6}" text-anchor="middle" fill="white" font-size="17">${i+1}</text></g>`;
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
  const choices=contextChoices(true),requested=labChoice(params,'branch',choices.map(([k])=>k));
  let index=cellularZones.findIndex(([,ids])=>ids.split(' ').includes(params.get('id')));
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('zoneBranch','Highlight a metabolic branch',choices,requested)}
    <span id="zoneCoverage"></span></div><div class="labSplit"><div class="labPaper"><div id="organelles"></div><div id="zoneKeys" class="labChips"></div></div>
    <div class="labPaper" id="environment"></div></div><p class="labNote">A conceptual cell, not a spatial assay. Each connection is a reading suggestion, not evidence that every listed product was measured in this organelle. Use the record and cited matrix to verify organism, substrate and location.</p>`;
  const selector=$('#zoneBranch');
  function draw(key){
    const branch=contextBranches.find(b=>b.code===selector.value);
    if(index<0)index=branch?branch.zones.findIndex(z=>z.length):0;
    const [name,keys,note,study]=cellularZones[index],ids=keys.split(' ');
    const shared=branch?.zones[index]||[];
    $('#zoneCoverage').textContent=branch?`Gold rings: ${branch.zones.filter(z=>z.length).length} contexts share a record with this branch. Not a localization assay.`:'Choose a branch to see overlapping examples.';
    $('#organelles').innerHTML=cellDrawing(index,branch?.zones);
    $('#zoneKeys').innerHTML=cellularZones.map(([title],i)=>`<button data-zone="${i}" aria-pressed="${index===i}">${i+1} · ${title}${branch?.zones[i].length?' · '+branch.zones[i].length+' shared':''}</button>`).join('');
    const panel=tissueStudies.find(t=>t.id===study);
    $('#environment').innerHTML=`${scenario('Context map')}<h2>${name}</h2><p>${note}</p>
      ${branch?`<small>${shared.length?shared.length+' shared record'+(shared.length===1?'':'s')+' · outlined in gold':'No branch overlap indexed here. Other examples remain visible.'}</small>`:''}
      <div class="labChips">${ids.map(k=>`<button data-example="${k}" class="${shared.includes(k)?'sharedExample':''}">${fieldRecord(k).name}</button>`).join('')}</div><div id="caseZone"></div>
      ${panel?`<h3>${panel.species} · ${panel.name}</h3>${tissueBars(panel)}<p>${panel.note} ${cite(panel.refs)}</p>${labLink('aging',study)}`:''}`;
    inspect(ids.includes(key)?key:shared[0]||ids[0]);
  }
  function inspect(k){
    const here=cellularZones[index][1].split(' ').includes(k);
    $('#caseZone').innerHTML=(here?'':'<p>Related product outside the selected context. No localization implied.</p>')+fieldDetail(k)+contextLinks(k)+repairCard(k);
    if(here)rememberLab('cell',{id:k,branch:selector.value});
    page.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.example===k));
  }
  $('#workArea').onclick=e=>{
    const b=e.target.closest('[data-zone]');
    if(b){index=+b.dataset.zone;draw();}
    if(e.target.dataset.example||e.target.dataset.follow)inspect(e.target.dataset.example||e.target.dataset.follow);
  };
  selector.onchange=()=>{if(selector.value)index=-1;draw();};
  draw(params.get('id'));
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
function periodicLab(params){
  const facets=['Family','Δ mass','Composition','Residue','Driver','Connectivity','Evidence','Model','Fate','Context','Age study','Charge','Polarity','Fluorescence','Electrophile / chemistry','Persistence','Metabolic branch','Later steps'];
  const axes=[['','No overlay'],...Object.entries(knowledgeAxes).map(([k,[label]])=>[k,label])];
  const requested=byId(params.get('id'));
  $('#workArea').innerHTML=`<div class="labControls">${searchBox('Filter tiles or chemical notes')}
    ${labSelect('facet','Arrange by',facets.map(k=>[k,k]),labChoice(params,'facet',facets))}
    ${labSelect('tileSite','Residue',[['','Any'],...Object.entries(names)],labChoice(params,'site',['',...Object.keys(names)]))}
    ${labSelect('tileBranch','Metabolic branch',contextChoices(),labChoice(params,'branch',contextChoices().map(([k])=>k)))}
    ${labSelect('tileAxis','Evidence overlay',axes,labChoice(params,'axis',axes.map(([k])=>k)))}
    <label><input type="checkbox" id="massOnly" ${params.get('mass')==='1'?'checked':''}> Mass assigned</label><label><input type="checkbox" id="modelOnly" ${params.get('model')==='1'?'checked':''}> Exact model ID</label>
    <button id="resetTiles">Reset</button><span id="tileTotal"></span></div><div class="labChips" id="tileLegend"></div>
    <p class="labNote">Each tile is one catalogue record. Mass and composition use the first curated assignment; open the tile for alternatives. Charge and polarity are qualitative side-chain descriptions near neutral pH, not pKₐ or log P calculations. Context and age groupings link to editorial examples, not proof of localization or a general age effect.</p>
    <div id="tileGrid"></div>`;
  let focus=requested?.id,rating=labChoice(params,'state',['',...Object.keys(knowledgeScale)]);
  $('#query').value=params.get('q')||'';
  const data=rows.map(r=>{
    const m=recordMass(r)[0],key=r.id;
    const groups=[families[r.family][0],m?Math.floor(m.da/25)*25+' to <'+(Math.floor(m.da/25)+1)*25+' Da':'Unknown',
      m?.formula||'Unknown',targets(r),r.driver,capType(r),r.level,structures[key]?'Exact model ID':'No exact model ID',
      fateOf(key)[0],cellularZones.filter(([,ids])=>ids.split(' ').includes(key)).map(z=>z[0]).join(' / ')||'Unassigned',
      tissueStudies.filter(t=>t.links.includes(key)).map(t=>t.tissue).join(' / ')||'Unassigned',
      ...physicalNotes[key]||['Unknown','Unknown','Unknown'],reactionClass(r),
      fateOf(key)[0]==='Persistent / turnover'?'Turnover-limited examples':
        ['Chemical reversal','Exchange / reduction','Conditional reversal'].includes(fateOf(key)[0])?'Can reverse in selected systems':'Not classified',
      contextBranches.filter(b=>b.ids.includes(key)).map(b=>b.name).join(' / ')||'No branch indexed',
      laterSteps(key).length?laterSteps(key).length+' outgoing':'No later step indexed'];
    return {r,m,groups,q:normalize([searchable[r.number-1],...groups].join(' '))};
  });
  function draw(){
    const facet=facets.indexOf($('#facet').value),q=normalize($('#query').value),site=$('#tileSite').value;
    const branch=contextBranches.find(b=>b.code===$('#tileBranch').value),axis=$('#tileAxis').value;
    const mass=$('#massOnly').checked,model=$('#modelOnly').checked;
    const pool=data.filter(d=>(!focus||d.r.id===focus)&&(!branch||branch.ids.includes(d.r.id))&&d.q.includes(q)&&d.r.target.includes(site)&&(!mass||d.m)&&(!model||structures[d.r.id]));
    if(axis)for(const d of pool)d.state=(d.profile??=knowledgeProfile(d.r.id)).cells[axis].state;
    else rating='';
    $('#tileLegend').innerHTML=axis?Object.entries(knowledgeScale).map(([k,[symbol,name]])=>{
      const count=pool.filter(d=>d.state===k).length;
      return `<button data-rating="${k}" aria-pressed="${k===rating}" ${count||rating===k?'':'disabled'}>${symbol} ${name} · ${count}</button>`;
    }).join(''):'';
    const hits=pool.filter(d=>!rating||d.state===rating);
    rememberLab('periodic',{id:focus,facet:facets[facet],site,branch:branch?.code,axis,state:rating,mass:mass?1:null,model:model?1:null,q:$('#query').value});
    hits.sort((a,b)=>facet===1?(a.m?.da??1e9)-(b.m?.da??1e9):a.groups[facet].localeCompare(b.groups[facet]));
    const groups=new Map();
    for(const item of hits){const g=item.groups[facet];if(!groups.has(g))groups.set(g,[]);groups.get(g).push(item);}
    $('#tileTotal').textContent=hits.length+' catalogue records'+(focus?' · one record selected':'')+(branch?' · DNA/RNA-only records excluded':'');
    $('#tileGrid').innerHTML=[...groups].map(([group,items])=>`<section><h3>${esc(group)} · ${items.length}</h3><div class="tiles">${items.map(({r,m,state})=>
      `<div class="chemTile"><button data-entry="${r.id}" ${tone(r.family)}><small>${r.level} · ${targets(r)}</small><strong>${r.name}</strong><span>${r.motif}</span>
      <b>${m?fmtMass(m.da)+' Da':'Unassigned'}</b></button>
      ${axis?`<a class="mark-${state}" href="${labHref('knowledge',r.id)}&field=${axis}">${knowledgeScale[state].join(' ')} ↗</a>`:''}</div>`).join('')}</div></section>`).join('')||'No matching tiles.';
  }
  $('#tileLegend').onclick=e=>{const k=e.target.dataset.rating;if(k){rating=rating===k?'':k;draw();}};
  $('#resetTiles').onclick=()=>{location.hash=labHref('periodic');};
  $('#workArea .labControls').oninput=e=>{focus=null;if(e.target.id==='tileAxis')rating='';draw();};draw();
}
