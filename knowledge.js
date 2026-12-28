// Each verdict is local to one question and sample. No score is inferred from
// citation counts, the existence of a model or membership of a tissue panel.
const knowledgeAxes={
  structure:['Structure established','Structure','Which orthogonal measurements distinguish this connectivity from its closest alternative?'],
  human:['Human detection','Human','Can the intact species be distinguished from material formed during handling of human samples?'],
  mechanism:['Formation mechanism','Route','Which precursor or intermediate distinguishes competing routes to the same product?'],
  site:['Site localization','Site','Which residue or nucleotide positions are resolved on the original carrier?'],
  kinetics:['Formation kinetics','Rates','Is there a formation rate for this substrate, separate from loss, turnover and accumulation?'],
  repair:['Repair mechanism','Repair','Can the original carrier be restored, or does only the signal disappear?'],
  spectra:['Experimental vibrational spectrum','IR / Raman','Which measured IR or Raman bands distinguish this species from its precursor in the same environment?'],
  mechanics:['Mechanical consequences','Mechanics','Can the mechanical contribution of this mark be separated from changes in the surrounding material?']
};
const knowledgeScale={
  direct:['●','Supported in stated system'],partial:['◐','Limited or indirect'],
  dispute:['⇄','Competing assignments'],open:['?','Studied, unresolved'],
  gap:['○','No matching evidence indexed'],context:['◇','Description only'],blank:['–','Not assessed here']
};
const knowledgeScope='A question mark means a study left the question unresolved. An empty circle means related sources do not supply the requested evidence here. A dash means not assessed. This is not a systematic review or an overall score.';
const knowledgeFindings=[
  ['hyp3','human','direct','19940144','Peptides from human bone collagen α1(I). Do not transfer occupancy to a different tissue or chain.'],
  ['hyp3','site','direct','19940144','Helical Pro986 maps to P1164 in the human COL1A1 precursor, not precursor P986.'],
  ['hyp4','structure','direct','16277536 26220399','Defined (2S,4R)-4-hydroxyproline in collagen-like peptides. Thermal stability and pucker depend on the sequence and position.'],
  ['hyp4','mechanics','partial','26220399 40534127','Triple-helix ring populations constrain conformational models. Neither a pucker population nor a single-point energy measures tissue stiffness.'],
  ['hypox','mechanism','partial','6256661','Reduced oxygen derivatives hydroxylated proline and lysine in a model. Scavengers inhibited the reaction incompletely; no specific pathway is assigned to a human site.'],
  ['hyleu','structure','partial','16858410','The ABH3 study modeled a carbonyl in the crystal and reported mass shifts consistent with both hydroxyl and carbonyl species.'],
  ['glucosepane','structure','direct','10428377 11978796','Characterized synthetic product and isotope-labelled reference material.'],
  ['glucosepane','mechanism','partial','12757388 10428377','A trapped dicarbonyl supports a route, not a traced history in human collagen.'],
  ['glucosepane','kinetics','partial','10428377 20607325','Albumin incubations report product amounts at defined times. Yields in different experiments are not a rate constant for a collagen site.'],
  ['glucold','structure','direct','20607325','Isolated glucose–lysine dimer with a tetrahydroxybutyl substituent.'],
  ['hba1c','structure','direct','19093874 6640948','A defined N-terminal ketoamine. A labile pre-A1c imine is a different state.'],
  ['schiff fl','structure','partial','23891854 38942948','The imine and rearranged ketoamine have the same net composition. A mass shift alone does not separate these states.'],
  ['mgh1 mgh2 mgh3','structure','direct','22591136','Distinct hydroimidazolone reference compounds. Their existence does not assign the isomer on a particular protein.'],
  ['mgh3','kinetics','gap','22591136','The kinetic entry concerns subsequent hydrolysis of an oxidized derivative, not formation of MG-H3.'],
  ['mgh3','mechanism','partial','34083524 22591136','Hydrolysis and oxidation of the already modified ring are separate possibilities. Calculated energetics use model substituents.'],
  ['mgdh cea','structure','partial','34083524 38942948','Cyclic MGH-DH and open CEA overlap in mass. This is a discrimination problem, not evidence that either structure is disputed.'],
  ['xylonyl lyxonyl','structure','context','25849437','Stereoisomers reported in lens material. The elemental composition alone does not distinguish their configurations.'],
  ['dold','structure','partial','35455991 38942948','Reduction during characterization complicates assignment of the unreduced species.'],
  ['loxl2','structure','open','27770022','The collagen IV domain is known but the precise covalent bridge is not assigned by this result.'],
  ['loxl4','site','gap','14551188 26848785','A small-amine oxidation assay does not locate a modified residue on collagen.'],
  ['otherdpc','structure','context','26032357 11815261','Grouped DNA–protein crosslinking agents do not define one common structure.'],
  ['isobi isotri','structure','direct','27599534','Pyrrole-linked dimers and trimers characterized in peptide systems, distinct from an aminal junction.'],
  ['onex','structure','direct','19537826','Pyrrole junctions identified in an oxidation model, not an assignment to all ONE adducts.'],
  ['onegsh onecar','structure','direct','19480392','ONE-derived products connect either glutathione or carnosine to protein. This does not imply the same linkage for HNE.'],
  ['hne','site','direct','16888752','Albumin Cys34 and several His and Lys residues in the exposure model. A reactive site need not have the highest in vivo occupancy.'],
  ['albumin','site','direct','30857166 21501670','The Cys34 peptide identifies a site even when the source of the electrophile is not uniquely resolved.'],
  ['glnterm','site','direct','33345277','Phakinin Gln329 and a newly exposed Cys65 terminus. The nitrogen, not the thiol, is implicated.'],
  ['sulfheme','site','partial','37496545','The modified component is heme. A globin amino-acid position would be the wrong localization question.'],
  ['hcha','structure','direct','7592891 18820257','Heavy-chain terminal aspartate esterified to an internal hyaluronan sugar. This is an enzymatic junction.'],
  ['d:mg2 d:cedg d:cmgdg','structure','direct','29363306','Model products identified using fragmentation and reference standards. CEdG and cMG-dG share a mass; MG-CEdG has a second substituent.'],
  ['d:cmgdg','mechanism','partial','29363306','A reversible cyclic product in the nucleoside model. The authors favor independent formation of CEdG, not an obligatory rearrangement from cMG-dG.'],
  ['d:cedg','repair','partial','21355561','A shuttle-vector assay implicates nucleotide excision repair. A mutation frequency is not a direct measure of restoration.'],
  ['d:cmdg d:gx2','structure','direct','18078668','Distinct glyoxal reaction products in nucleoside and calf thymus DNA systems. Stability differs between products.'],
  ['d:m1 d:opdg','structure','direct','15225065','Closed and open states in the hydrolysis study. The equilibrium depends on molecular context.'],
  ['d:opdg','kinetics','direct','15225065','Hydroxide-dependent opening of free M₁dG at 25 °C: 3.8 M⁻¹ s⁻¹. Oligonucleotide opening was slower.'],
  ['d:oz','kinetics','partial','28781714 34747670','Imidazolone hydrolysis half-life of 147 minutes in the cited context, not a steady-state DNA repair rate.'],
  ['d:mt','repair','partial','28485537 26519467','TDG and MBD4 can remove T opposite G. Excision must be followed by replacement.'],
  ['d:fcy','mechanism','partial','24153300 24852253','TET and radical chemistry can both give oxidized methylcytosine products. Detection alone does not select one pathway.'],
  ['r:a2451 r:a2602 r:c2063 r:u2585 r:u2506 r:g2447','site','partial','29309687','Defined position in a reconstructed ribosome, not a measurement of endogenous site occupancy.'],
  ['r:rnp','structure','open','9372620','Cellular RNA–protein crosslinks were observed without an atom-by-atom assignment.'],
  ['r:mgceg','structure','direct','40499652','A doubly modified guanosine in the reaction mixture, not established on a cellular transcript.'],
  ['r:onepre r:oneguo','structure','direct','16780360','The guanosine study resolved precursor forms and their etheno product; detection of the latter cannot date the first step.'],
  ['dogdic dopdic pentosinane','structure','direct','11279247','Defined sugar-derived lysine–arginine structures in Maillard model systems.'],
  ['cel mgh1 cea','human','direct','25849437','Measured in a human lens survey. The abundance in a digest does not identify the carrier residue.'],
  ['mgh1','site','partial','40827554','Site-dependent glycation in ubiquitin. A +54 Da mass alone does not specify the hydroimidazolone isomer.'],
  ['apy','mechanism','direct','41069153','Formate release supports a route from the +144 Da pool in the studied systems.'],
  ['h3succ','site','direct','29211711','H3 Lys79 in the reported nuclear succinylation pathway.'],
  ['dhmet','site','direct','35580773','The N-terminal methionine of ubiquitin in an oxidation model.'],
  ['dha dhb','human','partial','24134651','Lens thioether products support transient dehydro residues. The endpoint is not a direct measurement of the intermediate.'],
  ['gshdha','site','direct','24134651','Ser/Thr thioether assignments in lens proteins. Of 36 sites for glutathione and its metabolites, 34 overlapped known phosphorylation sites.'],
  ['d2hg','site','direct','41844803','MRCKA Ser794 supported with peptide standards; see the linked correction.'],
  ['d:etid','human','partial','25427902 33385969','Measurement via a stabilized reduced derivative is not direct observation of the unreduced imine.'],
  ['d:etid','structure','partial','25427902 33385969','An imine and the recovered reduced amine have different composition.'],
  ['r:m1ar','human','direct','38531647','N1-methyladenosine in human tRNA. This mark can be physiological.'],
  ['r:cmg','structure','partial','40499652','Tentative cyclic structure for the unstable intermediate; not evidence of a persistent cellular product.'],
  ['glucosepane pentosidine','site','direct','42035904','Site assignments on type I collagen in human cortical bone, not in the cartilage illustration.'],
  ['glucosepane pentosidine','mechanics','partial','42035904','Quantitative bone measurements: weak, site-dependent associations. Neither a causal effect nor stiffness of one bridge.'],
  ['glucosepane','spectra','gap','27092586','Hydrated fragment bands are DFT predictions. No experimental IR or Raman reference for the intact bridge is assigned here.'],
  ['pentosidine','structure','direct','11279247 15677467','Defined Lys–Arg product. Workup may change the amount recovered.'],
  ['cml','structure','direct','3082871','A defined carboxymethyl product of fructoselysine oxidation.'],
  ['cml','human','direct','8514858','CML measured in human skin collagen; this does not identify its origin.'],
  ['cml','mechanism','partial','3082871 38942948','Multiple routes converge. A characterized cleavage product does not identify the tissue precursor.'],
  ['cml cmltub cmlh4','site','direct','34795246','Mapped sites in a cell or mouse system. Lys40 acetylation loss is not a CML assignment at Lys40.'],
  ['cel','structure','direct','21565706','A CEL peptide is resolved in a receptor complex, not as a receptor crosslink.'],
  ['midal','structure','direct','41678812','Two Arg–Arg isomers characterized in the peptide study.'],
  ['midal','kinetics','gap','41678812','Measured disappearance of the peptide link is not a formation rate.'],
  ['ghdh cma','structure','dispute','38942948 PPR1028642','Cyclic GH-DH versus open CMA at the same mass. The preprint favors the cyclic product in its tested systems, not in every specimen.'],
  ['hhl','structure','dispute','30733334','Native HHL junction versus an acid-generated derivative of a larger precursor. The collagen study supports the latter.'],
  ['ffi','structure','dispute','6585821 38942948','Historical native bridge interpretation versus a hydrolysis product. The atlas treats FFI as an artifact.'],
  ['k2p','structure','direct','15316021 16037238','Dihydropyridinium chromophore characterized from human lens protein.'],
  ['k2p','mechanism','open','15316021 16037238','Isolation from the lens does not establish the in vivo sequence of formation.'],
  ['gola','structure','direct','11493602','Glyoxal-derived amide characterized separately from the GOLD imidazolium.'],
  ['ceroid','structure','open','3973770 34011166','Plaque pigment and optical signal describe heterogeneous material, not one molecule.'],
  ['albumin','structure','partial','30857166 21501670','Thiol adductomics covers multiple substituents, not a single resolved product.'],
  ['pyrbone','structure','partial','8900119 27876853','Peptides support a pyrrole junction family. Exact hydroxylation can vary.'],
  ['arginoline','structure','partial','20363745','A +188 Da derivative was observed. The imidazolidine connectivity remains a proposal.'],
  ['4pm','structure','open','PPR979464 rangan','Probe enrichment and an inhibitor effect do not establish the bond, site or a protein–protein bridge.'],
  ['4pm','mechanism','partial','PPR979464 rangan','Preliminary evidence for enzyme-mediated attachment, not spontaneous coupling.'],
  ['diTyr trityr pulcher isodityr','structure','direct','8702710','Purified tyrosyl products differentiated by NMR and mass spectrometry.'],
  ['cysme','site','direct','22542751','Human lens γD-crystallin Cys110 in the mature chain.'],
  ['cysme','mechanism','partial','22542751','Model methyl transfer does not prove the donor in the intact human lens.'],
  ['cysmeox','structure','partial','27518876 40806349','Transient radicals in model amides and cyclic dipeptides, not an isolable lens product.'],
  ['fruchyl','site','direct','30143533','Mouse tendon type I collagen: α1(I) 87 and 930, α2(I) 87 and 933.'],
  ['fruchyl','mechanics','gap','30143533','Competition with normal crosslink formation was proposed, not a measurement of mechanical response per site.'],
  ['crphsa','site','direct','33714740','CRP Cys36 and albumin Cys34 assigned in an oxidation study.'],
  ['crphsa','human','partial','33714740','Isolated proteins and oxidant-exposed plasma. Not an estimate of untreated circulating levels.'],
  ['hba1c','site','direct','19093874','The β-chain N-terminal valine, not the valine side chain.'],
  ['hnec hneh hnek hneimine','site','direct','16888752','Albumin site mapping in the HNE model; a residue assignment need not specify the exact atom.'],
  ['hnek','structure','partial','16888752','Michael adduct and imine are both reported at these sites. Neither implies a bridge.'],
  ['mdax','site','direct','20378541','The Lys206–Lys208 junction was assigned in treated apoA-I.'],
  ['meto','structure','direct','30240974','Methionine sulfoxide in oxidized GlyMetGly. This does not resolve both sulfur stereoisomers.'],
  ['meto','spectra','direct','30240974','Measured Raman changes include an S–O vibration and changes near 700 cm⁻¹ in the C–S region.'],
  ['meto','kinetics','direct','30240974','GlyMetGly with peroxide: Raman-derived rate constant (7.9 ± 0.6) × 10⁻³ M⁻¹ s⁻¹. Not a universal protein rate.'],
  ['ss','spectra','partial','35296914','Experimental IR and Raman on crystalline cystine, not a site-resolved protein disulfide.'],
  ['d:og','spectra','direct','16808627','UV resonance Raman on 8-oxo-deoxyguanosine compared with unmodified nucleosides. Not an isolated-base PM7 mode.'],
  ['d:og','structure','direct','10706276','An engineered OGG1 complex contains an extrahelical 8-oxoG nucleotide.'],
  ['d:og','site','partial','10706276','A designed lesion position in the DNA complex does not map endogenous genomic sites.'],
  ['d:o6cm','repair','partial','23335782 34115837','The biochemical report has an expression of concern. See the separate colon-cell study.'],
  ['r:ceg','structure','direct','40499652','The two CEG stereoisomers were distinguished from other products in reaction mixtures.'],
  ['r:ceg','site','gap','40499652','N² of guanosine is assigned. Urinary detection does not identify the source transcript or position.'],
  ['r:brainrna','structure','partial','22318126','Immunoreactivity is not an independent molecular structure determination.'],
  ['r:s4ud','structure','direct','38456039','The disulfide-linked product was identified, but tracing implicates handling.'],
  ['r:rrpair','site','direct','6194995','The rRNA loop positions were assigned in a deliberate probing experiment.']
];
// These are manually attributed primary reports, not a last-author heuristic.
const knowledgeTeams={
  midal:['Scheck · Tufts','Arg–Arg MIDAL identification','41678812'],
  apy:['Scheck · Tufts','Formation route via a +144 Da pool','41069153'],
  k2p:['Cheng, Feng, Argirov & Ortwerth · Missouri','Lens chromophore identity','15316021 16037238'],
  'r:s4ud':['Bessler, Groß, Kampf, Opatz & Helm · Mainz','Disulfide in tRNA isolates','38456039']
};
const persistentMarks={
  glucosepane:['15677467','Mature bridge accumulating in human matrix; no molecular half-life inferred.'],
  pentosidine:['15677467','Persistent matrix AGE, not an assay of direct reversal.'],
  'd:cmdg':['18078668','Persistent in the calf thymus DNA study.'],
  'd:mefapy':['25988947 22721435','Persistent ring-opened lesion, not the abasic branch.'],
  'r:mgceg':['40499652','Stable in the study mixture; cellular persistence unestablished.'],
  hnep:['17145694','Stable pyrrole relative to labile imines in model chemistry.']
};
const reviewedLinks=new Set(('glucosepane pentosidine pentosinane glucold gola gold mold modic godic dogdic dopdic k2p midal mica diTyr trityr pulcher isodityr ss crphsa lan lal hal mdax onex isobi isoam isotri hp lp des hlknl aldol glnlys d:ptgg d:ptag d:acricl d:hneicl r:s4ud r:rrpair').split(' '));
const formationSystems=new Set('kme1 schiff fl sscy ssg acrolein crotonma hhe hne nitrolipid hba1c hnec diTyr diTrp loxl2el chloramine chloro hscl'.split(' '));
function knowledgeProfile(key){
  const record=fieldRecord(key),cells={},profile=profileByKey.get(key);
  const set=(axis,state,ids,note)=>{cells[axis]={state,refs:[...new Set(ids)],note};};
  for(const axis of Object.keys(knowledgeAxes))set(axis,'blank',[],'No assessment for this question in this edition.');
  set('structure','context',record.refs,`Catalogue description: ${record.motif||record.symbol||record.product}. This label is not independent structural validation.`);
  set('mechanism','context',record.refs,`Catalogue context: ${record.driver||record.change} · ${record.level}. A proposed origin is not a verified sequence.`);
  if(record.fate)set('repair','context',record.refs,`Record note, not a repair rating: ${record.fate}`);
  if(record.level==='Human')set('human','direct',record.refs,'Human material in the catalogue source(s). Read the sample and assay scope; detection need not imply spontaneous formation in vivo.');
  if(record.level==='Enzyme')set('mechanism','partial',record.refs,'Enzyme comparator. This does not assign an uncatalyzed route.');
  if(profile)set('repair',profile.outcome==='No route assigned'?'gap':profile.outcome==='Direct restoration'?'direct':'partial',
    profile.refs,`${profile.route} · ${profile.scope}. ${profile.result}`);
  const persistent=persistentMarks[key];
  if(persistent&&!profile)set('repair','gap',persistent[0].split(' '),persistent[1]+' Direct restoration not assigned here.');
  const steps=priorSteps(key);
  if(steps.length)set('mechanism','partial',steps.flatMap(e=>e.refs),
    steps.map(e=>`${e.step} (${e.grade}). ${stepEvidence[e.grade]} ${e.note}`).join(' '));
  const rates=formationSystems.has(key)?experiments.filter(e=>e.id===key):[];
  if(rates.length)set('kinetics',rates.some(e=>e.kinetics?.on)?'direct':'partial',rates.map(r=>r.ref),
    rates.map(e=>`${e.system}: ${e.rate} · ${e.conditions}`).join(' / '));
  for(const [keys,axis,state,ids,text] of knowledgeFindings)if(keys.split(' ').includes(key))set(axis,state,ids.split(' '),text);
  const team=knowledgeTeams[key];
  return {key,name:record.name,domain:fieldDomain(key),cells,recordRefs:record.refs,
    link:reviewedLinks.has(key),persistence:persistent?{refs:persistent[0].split(' '),note:persistent[1]}:null,
    team:team?{name:team[0],claim:team[1],refs:team[2].split(' ')}:null};
}
const knowledgeFilters={
  human:['Human signal, structure gap','structure',p=>p.cells.human.state==='direct'&&['partial','open','dispute'].includes(p.cells.structure.state)],
  bridge:['Crosslinks without indexed mechanics','mechanics',p=>p.link&&['blank','open','gap'].includes(p.cells.mechanics.state)],
  bands:['Structures, limited spectra','spectra',p=>p.cells.structure.state==='direct'&&p.cells.spectra.state!=='direct'],
  persistent:['Persistent, no repair route indexed','repair',p=>p.persistence&&['open','gap','blank'].includes(p.cells.repair.state)],
  conflict:['Competing structures','structure',p=>p.cells.structure.state==='dispute'],
  team:['One supporting team','team',p=>!!p.team]
};
const researchPrompts={
  ceroid:{structure:'Which molecular components contribute to the plaque fluorescence, and can any one linkage explain it?'},
  glucosepane:{mechanism:'Which precursor-to-bridge steps have been traced in collagen rather than inferred from an albumin or lysozyme model?',
    repair:'Can the bridge be broken while restoring both lysine and arginine on intact collagen?',
    spectra:'Which measured bands distinguish the intact bridge from pentosidine in a hydrated matrix?',
    mechanics:'Does bridge placement explain the site-specific bone correlations better than total crosslink abundance?'},
  midal:{mechanics:'Does an Arg–Arg bridge restrict the same motions as a Lys–Arg bridge on the same carrier?'},
  ghdh:{structure:'Which observations distinguish a cyclic GH-DH from open CMA at +58.0055 Da in the original sample?'},
  cma:{structure:'Does the open structure survive comparison with cyclic GH-DH under the same preparation conditions?'},
  '4pm':{structure:'Which residue, linkage and protein function can be independently confirmed for the probe attachment?'},
  'd:mg2':{mechanism:'Which differences between model and cellular DNA could explain why the double adduct was only detected in the model substrates?'},
  ddo:{mechanism:'If only about 8 in 1,000 intermediates yielded glucosepane in the lysozyme study, what happened to the rest?'},
  'r:ceg':{site:'Can CEG be mapped to individual transcript positions rather than only to a nucleoside recovered after digestion?'}
};
function knowledgeQuestion(p,axis){
  if(axis==='team')return `Has another team independently reproduced the finding for ${p.name}: ${p.team.claim.toLowerCase()}?`;
  if(researchPrompts[p.key]?.[axis])return p.name+' · '+researchPrompts[p.key][axis];
  if(axis==='structure'&&p.cells.structure.state==='context'){
    const r=fieldRecord(p.key);
    return `${p.name} · What evidence beyond the label “${r.motif||r.symbol||r.product}” would establish the proposed connectivity?`;
  }
  return p.name+' · '+knowledgeAxes[axis][2];
}
function questionAxis(p,state){
  return Object.keys(p.cells).find(k=>state?p.cells[k].state===state:['open','dispute','partial','gap'].includes(p.cells[k].state))||'structure';
}
function knowledgeBundle(profiles,focus,state){
  const list=profiles.map(p=>{
    const axis=focus||questionAxis(p,state);
    return {...p,questionAxis:axis,question:knowledgeQuestion(p,axis),prompts:researchPrompts[p.key]};
  });
  const ids=new Set(list.flatMap(p=>[...p.recordRefs,...Object.values(p.cells).flatMap(c=>c.refs),...p.team?.refs||[],...p.persistence?.refs||[]]));
  return {scope:knowledgeScope,teamScope:'One manually attributed team for the specified claim within this collection only. Replication elsewhere is not excluded.',
    axes:knowledgeAxes,scale:knowledgeScale,profiles:list,sources:Object.fromEntries([...ids].map(k=>[k,refs[k]]))};
}
function knowledgeLab(params){
  const profiles=allFields().map(knowledgeProfile),axes=Object.keys(knowledgeAxes),size=14;
  let selected=labChoice(params,'id',allFields(),'glucosepane'),lens=labChoice(params,'lens',['',...Object.keys(knowledgeFilters)]),offset=0,items=[];
  $('#workArea').innerHTML=`<div class="surveyLenses">${[['',['All records']],...Object.entries(knowledgeFilters)].map(([id,[title,,test]])=>
    `<button data-lens="${id}">${title} <b>${test?profiles.filter(test).length:profiles.length}</b></button>`).join('')}</div>
    <div class="labControls">${searchBox('Name, ID, chemical motif')}
    ${labSelect('auditDomain','Domain',[['','All'],...[...new Set(profiles.map(p=>p.domain))].map(v=>[v,v])],'')}
    ${labSelect('auditAxis','Question',[['','Any field'],...axes.map(k=>[k,knowledgeAxes[k][0]])],'')}
    ${labSelect('auditState','Evidence',[['','Any status'],...Object.entries(knowledgeScale).map(([k,[,v]])=>[k,v])],'')}
    <button id="auditReset">Reset</button><button id="auditSave">Filtered JSON ↓</button></div>
    <div class="auditLegend">${Object.entries(knowledgeScale).map(([k,[symbol,label]])=>`<span><b class="mark-${k}">${symbol}</b> ${label}</span>`).join('')}</div>
    <div class="auditBody"><div><div class="labChips"><button id="auditPrev">Previous</button><small id="auditCount" role="status"></small><button id="auditNext">Next</button></div>
    <div id="auditGrid"></div></div><div class="labPaper" id="auditRead"></div></div>
    <p class="labNote">${knowledgeScope} The human/structure filter requires an explicit structural limitation, not an empty cell. The crosslink list uses selected characterized links and excludes links with indexed quantitative associations. Calculated springs and frequencies are not measurements. Persistence is scoped to the cited system. One team means a manually checked attribution for a particular finding in this collection only; it is not a count of independent labs worldwide.</p>`;
  const axis=$('#auditAxis'),state=$('#auditState'),domain=$('#auditDomain'),q=$('#query');
  for(const [input,key] of [[axis,'axis'],[state,'state'],[domain,'domain']])
    input.value=labChoice(params,key,Array.from(input.options,o=>o.value));
  q.value=params.get('q')||'';
  function inspect(p,focus){
    const r=fieldRecord(p.key);
    $('#auditRead').innerHTML=`<small>${p.domain} / ${r.level} · ${p.key}</small><h2>${p.name}</h2>
      <p>${r.text||r.change} ${cite(p.recordRefs)}</p>
      ${p.team?`<p><b>One team indexed for this finding</b><br>${p.team.name} · ${p.team.claim} ${cite(p.team.refs)}. Independent replication elsewhere not excluded.</p>`:''}
      ${p.persistence?`<p>${p.persistence.note} ${cite(p.persistence.refs)}</p>`:''}
      <div class="auditAsk"><small>Research question</small><p>${knowledgeQuestion(p,focus)}</p></div>`+
      axes.map(a=>{
        const c=p.cells[a],[symbol,label]=knowledgeScale[c.state];
        return `<details class="auditCell" ${a===focus?'open':''}><summary><b class="mark-${c.state}">${symbol}</b> ${knowledgeAxes[a][0]}<small>${label}</small></summary>
          <p>${c.note} ${cite(c.refs)}</p><small>${researchPrompts[p.key]?.[a]||knowledgeAxes[a][2]}</small></details>`;
      }).join('')+`<div class="labChips">${fieldLink(p.key)}${labLink('evidence',p.key)}${labLink('graph',p.key)}
      ${historyKeys.includes(p.key)?labLink('secondary',p.key):''}${p.key==='glucosepane'?labLink('universe'):''}</div>`;
  }
  function render(focus){
    const visible=items.slice(offset,offset+size),p=visible.find(t=>t.key===selected)||visible[0];
    const field=focus||axis.value||knowledgeFilters[lens]?.[1]||(p&&questionAxis(p,state.value));
    rememberLab('knowledge',{id:p?.key,lens,axis:axis.value,state:state.value,domain:domain.value,q:q.value,field});
    $('#auditPrev').disabled=!offset;$('#auditNext').disabled=offset+size>=items.length;
    $('#auditSave').disabled=!items.length;
    $('#auditCount').textContent=items.length?`${offset+1}–${offset+visible.length} of ${items.length}`:'No matches';
    $('#auditRead').hidden=!p;
    if(!p){$('#auditGrid').textContent='No records match these filters. Try Reset.';$('#auditRead').innerHTML='';return;}
    selected=p.key;
    $('#auditGrid').innerHTML=`<div class="auditRow auditHead"><span>Record</span>${axes.map(a=>`<span title="${knowledgeAxes[a][0]}">${knowledgeAxes[a][1]}</span>`).join('')}</div>`+
      visible.map(t=>`<div class="auditRow" data-audit="${t.key}" ${p===t?'aria-current="true"':''}><button>${t.name}</button>`+
        axes.map(a=>{
          const s=t.cells[a].state,label=esc(`${t.name} · ${knowledgeAxes[a][0]}: ${knowledgeScale[s][1]}`);
          return `<button data-axis="${a}" class="mark-${s}" title="${label}" aria-label="${label}">${knowledgeScale[s][0]}</button>`;
        }).join('')+'</div>').join('');
    inspect(p,field);
  }
  function filter(keep=false){
    const query=normalize(q.value);
    items=profiles.filter(p=>{
      const r=fieldRecord(p.key);
      return (!lens||knowledgeFilters[lens][2](p))&&(!domain.value||p.domain===domain.value)&&
        (!state.value||(axis.value?[axis.value]:axes).some(a=>p.cells[a].state===state.value))&&
        (!query||normalize([p.key,p.name,r.driver,r.motif,r.symbol,r.product].join(' ')).includes(query));
    });
    const index=items.findIndex(p=>p.key===selected);
    offset=keep&&index>=0?Math.floor(index/size)*size:0;
    for(const b of page.querySelectorAll('[data-lens]'))b.setAttribute('aria-pressed',b.dataset.lens===lens);
    render(keep?labChoice(params,'field',axes,''):'');
  }
  $('#auditGrid').onclick=e=>{
    const row=e.target.closest('[data-audit]');
    if(!row)return;
    selected=row.dataset.audit;render(e.target.dataset.axis);
    if(innerWidth<960)$('#auditRead').scrollIntoView({block:'start'});
    else $('#auditGrid [aria-current] '+(e.target.dataset.axis?`[data-axis="${e.target.dataset.axis}"]`:'button')).focus({preventScroll:true});
  };
  $('.surveyLenses').onclick=e=>{const b=e.target.closest('[data-lens]');if(b){lens=b.dataset.lens;filter();}};
  $('#auditReset').onclick=()=>{q.value=axis.value=state.value=domain.value=lens='';filter();};
  $('#auditPrev').onclick=()=>{offset-=size;render();};
  $('#auditNext').onclick=()=>{offset+=size;render();};
  q.oninput=axis.onchange=state.onchange=domain.onchange=()=>filter();
  $('#auditSave').onclick=()=>downloadFile('residua-questions.json',JSON.stringify({schema:graphSchema,
    filter:{lens,query:q.value,axis:axis.value,state:state.value,domain:domain.value},
    ...knowledgeBundle(items,axis.value||knowledgeFilters[lens]?.[1],state.value)}),'application/json');
  filter(true);
}

function printKnowledge(plate){
  const axes=Object.keys(knowledgeAxes),profiles=allFields().map(knowledgeProfile);
  const examples=['glucosepane','k2p','ceroid','d:og'];
  const focus=examples.map(knowledgeProfile);
  plate('Atlas of unknown chemistry',`<p>${knowledgeScope}</p>
    ${finiteTable(['Question','Glucosepane','K2P','Ceroid','8-oxoG'],axes.map(a=>[knowledgeAxes[a][0],...focus.map(p=>{
      const c=p.cells[a];return knowledgeScale[c.state][0]+' '+(c.state==='context'?'':cite(c.refs));
    })]))}
    <p>${Object.values(knowledgeScale).map(([symbol,label])=>symbol+' '+label).join(' · ')}</p>
    <h2>Six ways to ask</h2>${Object.values(knowledgeFilters).map(([title,axis,test],i)=>{
      const p=knowledgeProfile(['ceroid','midal','glucosepane','pentosidine','ghdh','k2p'][i]);
      return `<p><b>${title} · ${profiles.filter(test).length}.</b> ${knowledgeQuestion(p,axis)} ${cite(p.recordRefs.slice(0,2))}</p>`;
    }).join('')}
    <p>Counts apply to selected evidence in this edition. The same four authors reported both K2P studies. That is one indexed team, not proof of no outside replication. ${cite(knowledgeTeams.k2p[2].split(' '))}</p>`);
  const legend='● Supported in context · ◐ Limited · ⇄ Competing assignments · ? Studied, unresolved · ○ No match indexed · ◇ Description only · – Not assessed';
  const perPage=24,parts=Math.ceil(profiles.length/perPage);
  for(let i=0;i<parts;i++){
    const start=Math.round(i*profiles.length/parts),part=profiles.slice(start,Math.round((i+1)*profiles.length/parts));
    plate(`Evidence profiles · ${pad(i+1)} / ${parts}`,`<p>${legend}</p>
      <table class="profilePrint"><thead><tr><th>Record</th>${axes.map(a=>`<th>${knowledgeAxes[a][1]}</th>`).join('')}</tr></thead><tbody>`+
      part.map(p=>`<tr><td>${p.name} ${cite(p.recordRefs.slice(0,1))}</td>`+axes.map(a=>{
        const c=p.cells[a],mark=knowledgeScale[c.state][0];
        return `<td class="mark-${c.state}">${c.refs.length?`<a href="${esc(refs[c.refs[0]].url)}">${mark}</a>`:mark}</td>`;
      }).join('')+'</tr>').join('')+`</tbody></table>
      <p>Rows ${start+1}–${start+part.length} of ${profiles.length}, in protein, DNA and RNA catalogue order. Each symbol with evidence links to its first source. Use the HTML for full notes and sample limits. Gaps describe curation, not proof of absence.</p>`);
  }
}
