const studioTools={
  compare:['Compare in 3D','Before & after','Align two structures, inspect changed bonds and match vibrations across their shared atoms.',comparisonLab],
  universe:['Molecular universe','From knee to quantum motion','Follow cartilage from a human silhouette to a single vibration. Watch the evidence change as the view moves between scales.',universeLab],
  lineage:['Chemical lives','The lives of amino acids','Start with a residue, trace a product back to competing origins, or follow what happens to a molecule already carrying a mark.',params=>lifeLab('lineage',params)],
  isomers:['Invisible damage','Same mass, different molecule','Follow a change that weighs nothing, or compare products whose added mass is identical. Switch configurations without mistaking an isomer for a new atom.',params=>lifeLab('isomers',params)],
  exposome:['Exposome','What blood remembers','Follow an electrophile to its molecular recorder. Inspect measured features, unresolved signals and the traces left by sample handling.',params=>lifeLab('exposome',params)],
  outcomes:['Consequences','Does the mark matter?','Separate measured abundance from functional effects, chemical repair and structural opportunity. Follow the evidence down to a single residue.',params=>lifeLab('outcomes',params)],
  architecture:['Collagen time machine','How old is a crosslink?','Move through the years, select a gold bridge and compare the ages of its parts. Change how the bridges connect two collagen molecules, then cut one backbone.',architectureLab],
  hyp:['Hydroxyproline','A bend in the ring','Select a point on the energy curve to see how 4-hydroxyproline folds. Compare five force fields with quantum calculations and with each other in water.',hypLab],
  knowledge:['Unknown chemistry','What is still unknown?','Compare eight questions across the collection. Select any symbol to see its evidence, limits and a question to take back to the literature.',knowledgeLab],
  secondary:['Second generation','Damage after damage','Explore ten families of transformations. Separate changes to the original mark from neighboring reactions, analytical artifacts and enzyme comparators.',historyLab],
  fork:['Branch clock','Which marks outlast exposure?','Follow an early mark down two competing paths. Change its removal rate or replace the carrier and see which products persist.',branchClockLab],
  tour:['Structural cinema','A closer look','Move from the whole assembly to the atoms at the interface. Then switch from deposited coordinates to a model or an ensemble comparison.',tourLab],
  proteome:['Human proteome','Damage by residue','Search 20,414 human sequences. See where a reported modification meets a binding site, a structural measurement or another mark.',proteomeLab],
  scheck:['Scheck studies','Reading a glycation experiment','Compare eight studies from the Scheck group. Change the readout and see which conclusions the evidence supports.',scheckLab],
  bench:['AdductBench','Do the rankings agree?','Compare published quantum descriptors with an assay readout, then separate MG-H ring energetics from measured titrations.',benchLab],
  force:['Force lab','What lets a bridge stretch?','Pull two atoms apart in a harmonic model. Find the vibrations that let the distance change, then play each motion and its pitch together.',forceLab],
  graph:['Knowledge graph','Evidence through time','Follow links from a mark to a paper, tissue or chemical pathway. Move the year back to see which links remain.',graphLab],
  electrons:['Orbitals','Electronic surfaces','Rotate a frontier orbital or inspect the charge potential on the molecular surface.',electronLab],
  network:['Reaction map','One origin, many products','Follow a precursor across protein, DNA and RNA targets. Choose a branch to inspect the evidence.',networkLab],
  aging:['Tissues','Aging in tissue','Select a region to compare measurements and learn what accumulation can tell us about turnover.',agingLab],
  kinetics:['Kinetics','Kinetics & equilibrium','Explore a reversible 1:1 addition under constant exposure. Separate chemical equilibrium from ongoing replacement.',kineticsLab],
  protein:['Protein sites','Inside the fold','Locate a published site in an experimental structure, then inspect its neighbors at atomic resolution.',proteinLab],
  rna:['RNA damage','Damage to RNA','Explore changes to the message, the adaptor and the ribosome, from lost bases to altered translation.',rnaLab],
  ms:['Peptide MS/MS','Peptide mass spectrometry','Match a precursor, inspect its isotope envelope and test fragment assignments against a local peak list.',peptideLab],
  spectra:['IR spectra','Predictions & measurements','Compare PM7 normal modes with measured gas-phase IR band centers or import your own spectrum.',spectraLab],
  unusual:['Rare chemistry','Uncommon chemistry','Find less familiar products, competing pathways and the experiments that distinguish them.',rareLab],
  sound:['Sound lab','Molecular piano','Choose a bond, change an isotope or build a chord. The same mode score drives the sound and the displayed atoms.',resonanceLab],
  mechanism:['Atom tracing','Where do the atoms go?','Follow numbered carbons, check the molecular ledger and inspect a calculated product.',mechanismLab],
  metabolism:['Metabolism','Covalent side reactions','Explore metabolic origins and the reactive intermediates between a pathway and a protein mark.',branchLab],
  accumulation:['Site simulator','Damage across a chain','Compare population averages with one molecular history. Use assumed rates or switch to published albumin site estimates.',accumulationLab],
  clock:['Molecular age','Molecular archaeology','How much of today’s protein was already present years ago? Compare synthesis cohorts, surviving marks and tissue evidence.',clockLab],
  twins:['Digital twins','Lives of a protein','Run the same exposure history across a population, then follow one surviving molecule from synthesis to its present marks.',twinLab],
  repair:['Repair','What can be reversed?','Distinguish bond reversal, enzymatic repair, processing and carrier turnover. Missing information stays visible.',repairLab],
  springs:['Mechanics','Bridges & flexibility','Add constraints to a fiber or a protein and see which collective motions change.',mechanicsLab],
  competition:['Proteoforms','Competition for a site','Change the competing hazards at a single site, then combine marks on distinct residues.',competitionLab],
  periodic:['Chemical table','A table of modifications','Regroup the collection by chemical, physical or evidence properties. Select a tile to read its sources.',periodicLab],
  space:['Chemical space','Neighbors by structure','Choose two landmarks and compare the local chemistry of every modeled molecule.',spaceLab],
  unknown:['Unknown adduct','One mass, many answers','Test isobars against a local spectrum, inspect mass defects and calculate crosslinked precursors.',unknownLab],
  quantum:['Quantum lab','Beyond one geometry','Compare published DFT calculations with PM7 and gas-phase measurements. Explore solvent effects and excited states.',quantumLab],
  cell:['Cell map','Inside the cell','Select a compartment to explore a chemical environment and its limits as evidence.',cellLab],
  evidence:['Evidence','From claim to paper','Inspect evidence gaps, publication history, direct citations and corrections. Export the data or bibliography.',evidenceLab]
};
let disposeStudio;
const labHref=(tool,id)=>`#studio?tool=${tool}${id?'&id='+id:''}`;
function rememberLab(tool,state){
  const search=new URLSearchParams({tool});
  for(const [k,v] of Object.entries(state))if(v!==''&&v!=null)search.set(k,v);
  const hash='#studio?'+search;
  if(location.hash!==hash)history.replaceState(null,'',hash);
}
const labGo=(tool,id)=>{location.hash=labHref(tool,id);};
const labChoice=(params,key,options,fallback=options[0])=>options.includes(params.get(key))?params.get(key):fallback;
const labCanvas=(id,label)=>`<canvas tabindex="0" id="${id}" aria-label="${esc(label)}. Drag or use arrows to rotate, wheel or plus and minus to zoom, Home to reset."></canvas>`;
const labSelect=(id,label,options,selected)=>`<label>${label}<select id="${id}">${options.map(([k,name])=>`<option value="${esc(k)}" ${k===selected?'selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
function researchLinks(key){
  const output=[];
  const add=(title,tool,id,extra='')=>output.push(jump(title,labHref(tool,id)+extra));
  if(fieldRecord(key)){
    if(byId(key)&&lifeResidues.some(a=>byId(key).target.includes(a)))add('Derivative tree','lineage',key);
    if(lineageEdges().some(e=>e.to===key))add('Trace origins','lineage',key,'&view=origins');
    if(laterSteps(key).length)add('Generations','lineage',key,'&view=later');
    if(silentCases.some(c=>c.key===key))add('Zero-mass comparison','isomers',key);
    const stereo=Object.keys(stereoSeries).find(id=>stereoSeries[id][1].split(' ').includes(key));
    if(stereo)add('Isomer switch','isomers',stereo,'&view=stereo');
    if(exposureCases().some(c=>c.id===key))add('Exposome','exposome',key);
    if(effectCases.some(c=>c.record===key))add('Functional evidence','outcomes',key,'&view=effects');
    if(artifactCases.some(c=>c.record===key))add('Workup risks','exposome',key,'&view=artifacts');
    add('Evidence','evidence',key);add('Knowledge profile','knowledge',key);add('Connections','graph',key);add('Repair','repair',key);
    if(key==='glucosepane'||key==='glnlys')add('Molecular universe','universe','',key==='glucosepane'?'&scene=7':'&scene=5');
    if(key==='glucosepane')add('Collagen time machine','architecture');
    if(['hyp4','hyp3','hypox'].includes(key))add('4-Hyp in 3D','hyp');
    if(Object.values(hydroxyRecords).includes(key))
      add('Hydroxylation sites','proteome','','&view=sites&chem=hydroxylation&aa='+byId(key).target+'&q='+(key==='hyl'?'5-hydroxylysine':key));
    if(bridgePlates[key])add('Crosslink gallery','architecture',key,'&view=gallery');
    for(const [id,t] of Object.entries(tourCases))if(t.record===key)add('Explore '+id,'tour',id);
    if(['glucosepane','mgh1','mgh2','mgh3',...Object.values(adductBench.quinone.marks)].includes(key))add('AdductBench','bench',key);
    if(forceAnchors[key])add('Molecular flexibility','force',key);
    for(const [n,,,id] of stories)if(id===key)add('Scheck #'+n,'scheck',n);
    if(mechanismPaths[key])add('Trace atoms','mechanism',key);
    if(key==='ddo')add('Trace the dicarbonyl','mechanism','glucosepane','&step=ddo');
    if(['hne','hnec','hneh'].includes(key))add('Albumin site estimates','accumulation','1AO6','&rates=hne');
    if(metabolicBranches.some(p=>p[3].split(' ').includes(key)))add('Metabolism','metabolism',key);
    if(cellularZones.some(p=>p[1].split(' ').includes(key)))add('Cell map','cell',key);
    if(springChemistry.includes(key))add('Mechanics','springs',key);
    if(historyKeys.includes(key)||downstream.some(([,ids])=>ids.split(' ').includes(key)))add('Later products','secondary',key);
    if(forkKeys.includes(key))add('Branch clock','fork',key);
    if(shifts.some(s=>s.id===key))add('Check ambiguity','unknown',key);
  }
  if(transformations[key.replace(/^d:/,'')])add('Before & after','compare',key.replace(/^d:/,''));
  const related=pathways.find(p=>p.links.includes(key));
  if(related)add('Reaction map','network',related.id,'&node='+encodeURIComponent(key));
  const tissue=tissueStudies.find(t=>t.links.includes(key));
  if(tissue)add('Tissue study','aging',tissue.id);
  const rna=rnaRecords.find(r=>r.dna&&'d:'+r.dna===key);
  if(rna)add('RNA comparison','rna',rna.id);
  for(const [k,p] of Object.entries(pockets)){
    const s=p.sites.find(s=>s.record===key||s.related?.includes(key));
    if(s)add(p.name,'protein',k,'&site='+s.seq);
  }
  const i=kineticSystems.findIndex(s=>s.id===key);
  if(i>=0)add('Simulate','kinetics',kineticKey(kineticSystems[i],i));
  if(peptideShifts.some(s=>s.id===key))add('MS/MS','ms',key);
  return output.length?`<div class="labChips">${output.join('')}</div>`:'';
}
function labDirectory(){
  const investigations=[
    ['What can happen to one residue?',[
      ['Browse amino acid family trees','lineage'],['Work backward from CML','lineage&view=origins&id=cml'],
      ['Look for mass-invisible changes','isomers'],['Compare blood recorders','exposome&view=recorders'],
      ['Inspect unidentified signals','exposome&view=dark'],['Test a functional claim','outcomes&view=effects']]],
    ['Where does glycation overlap a regulatory mark?',[
      ['Find long-lived candidates','proteome&view=sites&chem=glycation&partner=functional&life=retained'],
      ['Compare the evidence at αB-crystallin K92','proteome&id=P02511&pos=92'],
      ['Inspect its 3D neighborhood','protein&id=3L1G&site=92'],['Model alternative marks','competition&id=K&protein=P02511&pos=92']]],
    ['What survives a drop in exposure?',[
      ['Date the carrier and its mark','clock'],['Let two products compete','fork&id=fl&exposure=0'],
      ['Compare their repair routes','repair&id=fl&against=cmlfl'],['Trace the later reactions','secondary&id=fl']]],
    ['Can a young bridge hold old collagen together?',[
      ['Compare hydroxyproline ring shapes','hyp'],
      ['Age a pair of collagen molecules','architecture&age=85&bridge=5'],
      ['Cut one backbone at A4','architecture&age=85&cut=4'],
      ['Identify the glucose carbons','architecture&color=source&atom=17'],
      ['Compare measured skin collagen','aging&id=skin']]],
    ['Where do the donor carbons go?',[
      ['Explore the TCA branches','metabolism&id=succinyl'],['Compare cell contexts','cell&id=succinyl&branch=6'],
      ['Trace succinyl transfer','mechanism&id=succinyl'],['Hear the mapped carbons','sound&id=succinyl&group=donor']]],
    ['Can one mass hide two marks?',[
      ['Look up the evidence','periodic&site=K&axis=structure&q=methyl'],['Place methyls on two lysines','competition&example=methyl'],
      ['Challenge the assignment','unknown&id=kme2'],['Compare site occupancy','accumulation&id=1AO6']]],
    ['What lets a bridge stretch?',[
      ['Choose a bond in the gallery','architecture&view=gallery&id=diTyr'],
      ['Pull glucosepane in 3D','force&id=glucosepane'],['Add a constraint to a bundle','springs&id=glucosepane'],
      ['Compare calculated hydration','bench&id=glucosepane'],['Check a gas-phase benchmark','quantum']]]
  ];
  return `<div class="labDirectory"><div><div class="eyebrow">Research lab / ${Object.keys(studioTools).length} tools</div>
    <h2>Follow the chemistry</h2><p>Start with a question or choose a tool.</p>
    <div class="labTrails">${investigations.map(([question,steps],i)=>`<details name="trail" ${i?'':'open'}><summary>${question}</summary>
      ${steps.map(([label,route],j)=>`<a href="${labHref(route)}"><small>${pad(j+1)}</small>${label}<span>→</span></a>`).join('')}</details>`).join('')}</div></div>
    <div>${Object.entries(studioTools).map(([k,[title]],i)=>`<a href="${labHref(k)}"><small>${pad(i+1)}</small>${title}<span>↗</span></a>`).join('')}</div></div>`;
}
function openStudio(params){
  const keys=Object.keys(studioTools),tool=labChoice(params,'tool',keys);
  const [,title,description,open]=studioTools[tool];
  document.title=title+' · Residua 3.0';
  page.innerHTML=`<section class="wrap studio"><div class="studioMenu" aria-label="Research tools">
    ${keys.map(k=>`<a href="${labHref(k)}" ${k===tool?'aria-current="true"':''}>${studioTools[k][0]}</a>`).join('')}</div>
    <div class="studioHeading"><div>${labSelect('labJump','Research lab',keys.map((k,i)=>[k,pad(i+1)+' / '+studioTools[k][0]]),tool)}<h1>${title}</h1></div><p>${description}</p></div>
    <div id="workArea"></div></section>`;
  disposeStudio=open(params);
  $('#labJump').onchange=e=>labGo(e.target.value);
  const menu=$('.studioMenu'),active=$('.studioMenu [aria-current]');
  if(menu.scrollWidth>menu.clientWidth)menu.scrollLeft=active.getBoundingClientRect().left-menu.getBoundingClientRect().left-(menu.clientWidth-active.offsetWidth)/2;
}

function projectedModel(m){
  const points=m.frame||m.xyz,axes=modelAxes(points);
  const oriented=points.map(p=>rotatePoint(axes,p)),mid=modelCenter(oriented);
  const scale=Math.min(...[0,1].map(k=>(k?70:117)/Math.max(...oriented.map(p=>Math.abs(p[k]-mid[k])+.25))));
  const q=m.xyz.map(p=>{const v=vSub(rotatePoint(axes,p),mid);return [135+v[0]*scale,85-v[1]*scale];});
  const sticks=m.bonds.map(([i,j])=>line(...q[i],...q[j],'#456d68',m.trace?1.4:2.4)).join('');
  return svg(270,170,'Structural projection',sticks+q.map((p,i)=>{
    const marked=m.highlights?.includes(i);
    return (marked?dot(...p,m.trace?5:10,'#ebac49'):'')+dot(...p,m.trace?1:m.atoms[i]==='H'?3.5:6.5,marked&&m.trace?'#bc492a':atomStyle[m.atoms[i]][1]);
  }).join(''));
}
function printConnections(plate,prop,propD,tracks){
  const graph=damageGraph(),lookup=new Map(graph.nodes.map(n=>[n.id,n]));
  const focus=graphRecord('glucosepane'),slice=graphSlice(graph,2026);
  const links=slice.links.get(focus).filter(e=>e.dimension!=='source'&&e.dimension!=='claim');
  const neighbors=links.slice(0,7).map(e=>({neighbor:lookup.get(e.from===focus?e.to:e.from),e,incoming:e.to===focus}));
  plate('Evidence through time',`<p>${graph.nodes.length} nodes · ${graph.edges.length} relationships · ${graphSchema}. Glucosepane connects chemical routes and tissue observations. Arrows show the direction of an annotation, not causality. Dates identify the earliest linked source, not discovery.</p>
    ${graphFan(lookup.get(focus),neighbors)}
    <h2>What changed?</h2>${finiteTable(['Year','Claim','Scope'],recordClaims('glucosepane').map(([ref,topic,text])=>[yearOf(ref)+' '+cite([ref]),topic,text]))}
    <p>Coverage is not evidence quality. A record with no site, rate or repair link identifies a curation gap, not a negative result.</p>`);
  plate('Release after washout',`<p>Selected reversible systems with reported first-order off-rates. Starting fully bound, with no rebinding or competing chemistry, the fraction remaining after t seconds is exp(−k off × t). Calculated half-time = ln 2 / k off.</p>
    ${releaseTable(1)}<p>Do not pool rates across reaction partners or conditions. Loss of the observed adduct does not establish recovery of protein function or in vivo clearance. The graph can vary washout time independently of publication year.</p>`);
  const points=similarityPoints('lysine','glucosepane',2),mix=isotopeMixing(prop,propD,tracks)[19];
  const norm=mix.reduce((s,v)=>s+v*v,0);
  plate('Neighbors by structure',`<p>Each axis is a separate similarity to one reference. The rust point is propionyllysine. Exactly coincident structures are not displaced to improve visibility.</p>
    ${similarityFigure(points,'lysine','glucosepane','propionyl')}
    <p>Multiset Jaccard similarity on heavy-atom neighborhoods through two bonds. Bond orders are included, but stereochemistry and charge are not. The map does not identify isomers or predict reactivity.</p>
    <h2>From structure to motion</h2><p>In the propionyllysine example, project native mode 20 into deuterated vibrational coordinates: J = L′ᵀ √(M′/M) L. Fixed frame and geometry, no equilibrium shift. Unlike normalized overlaps, entries can exceed one.</p>
    ${finiteTable(['Output mode','Signed J','Share of squared coefficients'],tracks.ranked[19].slice(0,3).map(i=>[i+1,mix[i].toFixed(4),percent(mix[i]**2/norm)]))}
    <p>Glissando interpolates only for listening. Two simultaneous tones beat at their audible frequency difference. Neither is a measured dynamical trajectory.</p>`);
  const s=twinPreset('1AO6'),p=twinPopulation(s);
  plate('Lives of a protein',`<p>Albumin scenario · ${s.count} carriers · ${s.time} days · seed ${s.seed}. Exponential replacement half-life ${s.half} days. Assumed rates per day: marking ${s.on}, maturation ${s.next}, early removal ${s.off}. Formation × ${s.factor} from day ${s.change}.</p>
    ${twinChart(s,p)}
    <p>${percent(p.marked)} have a mark at one or more selected sites. ${percent(p.later)} have a mature product. A replacement clears every site; a mature mark persists until that event.</p>
    ${finiteTable(['1AO6 site','Early','Mature','Mature now'],s.sites.map(([site,a,b],i)=>[site,byId(a).name,byId(b).name,percent(p.sites[i][2]/s.count)]))}
    <h2>Vary one assumption</h2>${finiteTable(['Parameter','−25%','+25%'],twinSensitivity(s,.25).map(([k,a,b])=>[k,percent(a),percent(b)]))}
    <p>Share carrying a mature product, not confidence intervals. These combinations and rates are hypothetical, not measurements at the named positions.</p>`);
  plate('Two collagen helices',`<p>Experimental X-ray coordinates of model peptides. Anchor proximity is a geometric observation. The extra spring is hypothetical. Neither structure is a crosslinked tissue fibril.</p>`+
    Object.values(collagen).map(p=>{
      const g=traceNetwork(parseCoordinates(p.coordinates)),n=g.xyz.length;
      const [i,j]=g.labels.flatMap((l,k)=>/LYS|ARG/.test(l)?[k]:[]);
      const before=springAnalysis(n,g.edges),after=springAnalysis(n,g.edges.concat([[i,j,1]]));
      const screen=geometryScreen(g,i,j,p.pdb==='1QSU'?'gola':'midal',12);
      return `<h2>${outbound('https://www.rcsb.org/structure/'+p.pdb,p.pdb)} · ${p.name}</h2>
      <p>${p.resolution.toFixed(2)} Å · ${n} Cα nodes · ${outbound('https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/','Primary study')}. Assumed reach: 12 Å.</p>
      ${anchorTable(screen)}<p>Scalar compliance between these nodes: ${before.compliance(i,j).toFixed(3)} → ${after.compliance(i,j).toFixed(3)} with a unit constraint. No physical units or fitted force constants.</p>`;
    }).join('')+`<p>1QSU C:LYS74 lacks NZ. No span is assigned for it. CZ is a marker for the Arg group. Areas sample a single atom with a 1.4 Å probe. pLDDT is not applicable to X-ray coordinates.</p>`);
}
function printStudies(plate){
  const {quinone,rings}=adductBench,{dial,peptide,bridge}=scheckData;
  plate('When rankings disagree',`<p>For 20 paired compounds, the global nucleophilic index and fitted 4-methylbenzoquinone response area have Spearman ρ = ${descriptorRanks(1).rho.toFixed(3)}. CML ranks 15th and 4th respectively. Missing areas are excluded. ${cite([quinone.ref])}</p>
    ${descriptorChart(1,'CML')}<p>${quinone.method}. Original index scales, not kinetic constants. The global calculation can miss a reactive site.</p>
    <h2>One mass, different rings</h2>${ringTable()}
    <p>${rings.source}. ${rings.method}. Energies in kcal/mol. BDE = bond dissociation energy, IE = ionization energy. ΔG ox is not a barrier. ${cite([rings.ref])}</p>`);
  plate('Counting different things',`<p>Ubiquitin · Scheck group. Intact protein measurements and product distributions answer different questions. ${dial.source}. ${cite([dial.ref])}</p>
    ${dialPlot(24,1)}${finiteTable(['Variant','Intact · 48 h','R42 +54','R42 +72','R42 +144'],dial.rows.map(([v,,late,...bins])=>[
      v,late.toFixed(1)+'%',...bins.map(([x,e])=>x.toFixed(1)+' ± '+e.toFixed(1))]))}
    <p>Intact = percent unmodified. Each R42 column reports a percentage of AGEs at that site after 24 h, not percent site occupancy. A shift alone does not establish connectivity.</p>
    <h2>A separate peptide clock</h2><p>Ac–LESRHYA. Selected LC-MS observations, not an interpolated trajectory. ${cite([peptide.ref])}</p>
    ${finiteTable(['Series','Hours','Product','% modified'],peptide.rows.map(([s,t,k,v,e,sign])=>[s,t,k==='pool'?'+144 pool':byId(k).name,sign?'&lt;'+v:v+' ± '+e]))}
    <p>Dilution restarts the clock after 3 h of exposure. The early +72 signal and later isobars need not have the same structure.</p>`);
  const scope=proteinCoverage();
  plate('The human structure index',`<p>Reviewed human entries in UniProt UP000005640 · release ${humanIndex.release}. ${scope.linked} of ${scope.total} entries carry PDB cross-references, covering ${scope.unique} distinct PDB IDs. A link can point to a fragment or a complex and does not establish a modification.</p>
    <div class="accessions">${finiteTable(['UniProt','Gene','Length','Example','Interpretation'],humanIndex.entries.filter(([id])=>offlineProteins.has(id)).map(([id,gene,length])=>[
      outbound('https://www.uniprot.org/uniprotkb/'+id+'/entry',id),esc(gene),length,
      humanStructures[id]?.[0]||Object.keys(proteinAccessions).find(k=>proteinAccessions[k][0]===id).slice(0,4),
      humanStructures[id]?'Bound partner':'Reference sites']))}</div>
    <p>${outbound(humanIndex.url,'UniProt Consortium')} · ${outbound(humanIndex.license,'CC BY 4.0')} · selected fields reformatted. Length refers to the database entry, not the deposited chain.</p>
    <h2>A bridge in a different model</h2><p>${bridge.source}. ${cite([bridge.ref])}</p>
    ${finiteTable(['System','Time','Reported %'],bridge.rows.map(([s,h,v,e])=>[s,h+' h',v+' ± '+e]))}
    <p>Do not fit one decay curve through these values. After isolation the denominator is purified MIDAL, not all products in the mixture. The authors report an approximate half-life of ${bridge.reportedHalfDays} days in this model.</p>`);
  const s=twinPreset('hne'),population=twinPopulation(s),h=twinHistory(s,0);
  plate('A history on albumin',`<p>Five positions in the human serum albumin trace, PDB 1AO6. Site-specific estimates from two studies drive a hypothetical ensemble of ${s.count} carriers. These are not measurements of occupancy in people. ${cite(['18324789','22689617'])}</p>
    ${projectedModel(carrierTrace(s))}
    <p>Assumed free 4-HNE: ${s.on} µM until hour ${s.change}, then ${s.factor*s.on} µM until hour ${s.time}. No replacement or removal. Each reported k₂ in M⁻¹ s⁻¹ is multiplied by the assumed molar concentration and 3,600 for an hourly hazard.</p>
    ${hneComparison(s,population)}
    <p>The first column of rates includes approximate early-time fits. His242/247 was not localized and His510 was excluded because the stated ordering and numeric rate conflict. The analytical and sampled columns solve the same model.</p>
    <h2>Carrier 1 · seed ${s.seed}</h2>${finiteTable(['Hour','Site','State age at observation / h'],h.events.map(e=>[displayNumber(e.at),e.site,displayNumber(s.time-e.at)]))}
    <p>Carrier age is not mark age. A single trajectory need not resemble a population mean. The interactive view replays chemical states on a fixed reference trace.</p>`);
  plate('Inside a recognition pocket',['2L7U','1EBM'].map(id=>{
    const {models,ref}=complexes[id],info=tourCases[id],ds=models.map(m=>depositedDistances(id,m)),pair=ds[0][0];
    return `<h2>${id} · ${info.label}</h2><p>${info.method}. ${info.story} ${cite([ref])}</p>
      <div class="pocketPlate">${[0,2].map(level=>projectedModel(tourModel(models[0],level,[[pair.a,pair.b]]))).join('')}</div>
      <p>Model 1 · ${pair.a} to ${pair.b}: ${pair.d.toFixed(2)} Å. ${models.length>1?
        'Models with a group contact within 4 Å: '+ensembleContacts(ds,4).slice(0,3).map(([k,v])=>k+' '+v+'/25').join(', ')+'. Counts are not occupancies.':
        'The separate free-base PM7 model omits sugar, phosphate and the enzyme.'}</p>`;
  }).join('')+'<p>Trace and nearest pair, independently oriented. Sticks are inferred; distance alone does not imply a bond.</p>');
  const {models,pairs,ref}=complexes['6VZX'],sites=depositedDistances('6VZX',models[0]);
  const before=helixModes(0,[]),after=helixModes(1,[0,1,2]);
  plate('Three covalent restraints',`<p>6VZX · X-ray at 1.37 Å. Three interchain Lys–Glu isopeptide links hold a designed collagen mimetic. The deposited links are real; the spring weights are illustrative. ${cite([ref])}</p>
    ${projectedModel(tourModel(models[0],0,pairs))}
    ${finiteTable(['Deposited pair','NZ–CD / Å','Baseline','Restrained'],sites.map(({a,b,d},i)=>[a+' / '+b,d.toFixed(3),before.compliance[i].toFixed(4),after.compliance[i].toFixed(4)]))}
    <p>Last two columns: directional Cα pair compliance in relative units. Trace of the inverse on the nonrigid subspace drops by ${(100*(1-after.fluctuation/before.fluctuation)).toFixed(2)}%. Baseline is the same geometry without the extra springs, not an unlinked crystal.</p>
    <h2>Lowest collective modes</h2>${finiteTable(['Rank','Baseline eigenvalue','Restrained eigenvalue'],before.modes.slice(0,4).map((m,i)=>[i+1,m.value.toPrecision(5),after.modes[i].value.toPrecision(5)]))}
    <p>72 Cα nodes. Central springs within 12 Å, unit backbone, 0.12 contacts, one additional unit per deposited pair. Six rigid modes removed. Rank does not track mode identity; no acoustic frequencies or tissue stiffness are assigned.</p>`);
  const hydration=adductBench.hydration;
  plate('Water around glucosepane',`<p>Published calculations · ${hydration.source}. ${hydration.scope} ${cite([hydration.ref])}</p>
    ${hydrationChart('II')}
    <p>In complexes I and II a single water associates with imidazole N1 or N2, respectively. Both use control I. Complex II gives a more negative interaction energy by 1.40 kcal/mol at DFT and 0.34 kcal/mol at MP2.</p>
    <h2>Calculated O–H bands</h2>
    ${finiteTable(['Complex','Site','cm⁻¹','Intensity · study scale'],hydration.rows.slice(0,2).map(([k,,site,,,,bands])=>[
      k,site,bands[0][1].toFixed(2),bands[0][2].toFixed(2)]))}
    <p>${hydration.method}. Energy controls differ across the series. ${hydration.bandNote} These values are not the frequencies of the isolated PM7 crosslink.</p>`);
  const [a,b]=forceAnchors.glucosepane,response=pairResponse(structures.glucosepane,a-1,b-1);
  plate('What lets a bridge stretch?',`<p>Equal and opposite axial forces act at the two α carbons of each isolated crosslink model. A unit load has no net force or torque. The calculation uses all archived PM7 normal modes.</p>
    ${anchorComparison(true)}
    <h2>Glucosepane · C${a} to C${b}</h2>
    ${responsePlot(response,response.ranked[0].mode)}
    <p>For each mass-weighted unit mode, divide atomic components by the square roots of the masses. Project the relative endpoint motion along the separation axis, square it, and divide by angular frequency squared in SI units. Sum for compliance, then invert for the stiffness listed here.</p>
    <p>Soft motions have a large influence. Changing the conformer, attachment geometry or chemical environment can change this result. This is neither bond rupture strength nor a measurement of tissue elasticity. Imported force files stay local and do not alter this reference plate.</p>`);
}
function printResearch(leaf){
  const plate=(title,html)=>leaf('Research lab · field studies',`<div class="researchPrint"><h1>${title}</h1>${html}</div>`);
  const m=structures.formaldehyde,heavy=isotopeModel(m,new Set([2,3]));
  const prop=structures.propionyl,propD=isotopeModel(prop,new Set(prop.atoms.flatMap((s,i)=>s==='H'?[i]:[])));
  const tracks=modeTracking(prop,propD);
  printConnections(plate,prop,propD,tracks);
  printStudies(plate);
  plate('Follow a vibration',`<p>Propionyllysine · all hydrogens replaced by deuterium. Same optimized PM7 geometry, reconstructed harmonic force matrix. The two vertical scales run from 0 to the indicated maximum in cm⁻¹.</p>
    ${correlationPlot(prop,propD,tracks,19,tracks.assigned[19])}
    <p>Green: one-to-one assignment maximizing summed squared overlap of normalized mass-weighted vectors. Rust: the partner of mode 20. Compare this with retaining rank 20.</p>
    ${finiteTable(['Before','After','Before cm⁻¹','After cm⁻¹','|Overlap|'],[18,19,20,21,22].map(i=>{
      const j=tracks.assigned[i];return [i+1,j+1,prop.modes[i].f,propD.modes[j].f.toFixed(2),Math.abs(tracks.overlap[i][j]).toFixed(3)];
    }))}
    <p>Predictions, not measured bands. Nearby modes can mix; the interactive view also compares projection onto a band of vectors. For different molecules, only mapped heavy-atom Cartesian displacements enter the overlap.</p>`);
  const settings={age:80,born:0,change:50,frac:.7,k:.02,r:0,half:117};
  plate('Molecular archaeology',`<p>Scenario: a constant pool from birth, 117 y half-life, formation 0.02/y, falling by 30% at age 50. No direct repair. At age 80:</p>
    ${cohortSummary(settings,30)}
    <h2>Do not average these clocks</h2>
    <p>D-Asp estimates: cartilage collagen 117 y versus skin collagen 15 y ${cite(['10976109'])}. With the latter half-life only ${percent(synthesisCohort({...settings,half:15},30).share)} of the pool predates the cutoff.</p>
    <p>Bomb-pulse radiocarbon instead indicates minimal adult knee cartilage collagen replacement. Mean age at formation in a separate six-plateau study was 11.7 ± 3.8 y (SD). Neither is an individual half-life. ${cite(['27384346','33147986'])}</p>`);
  plate('What survives repair?',`<p>Substrate-specific examples, not whole-protein recovery estimates. A missed assignment cannot establish persistence.</p>
    ${repairComparison(['fl','glucosepane'])}
    <h2>Processing versus restoration</h2>${repairComparison(['dgmgo','d:o6mg'])}`);
  plate('Branches after damage',`<p>Read from each starting mark downward. Step evidence and assigned repair class are separate annotations; branches do not give probabilities. The sugar example follows glucose carbon 4.</p>
    ${historyTree('schiff','',4,true)}
    <p>Oxidative cleavage sends C3–C6 into erythronic acid. The alternative proposed glucosepane route retains C4. Human bridge detection alone cannot establish a particular atom map.</p>
    <h2>Base oxidation</h2>${historyTree('d:og','',0,true)}
    <p>A glycosylase can excise a base without completing the whole repair patch. Duplex context and competing proteins can limit access. ${cite(['32302101'])}</p>`);
  const isobars=shifts.filter(s=>s.formula==='C6H8O4');
  plate('The ambiguity audit',`<p>+144.042259 Da · four library assignments with the same net composition. No gain in precursor mass accuracy separates these rows.</p>
    ${finiteTable(['Candidate','Target','Class','Evidence'],isobars.map(s=>[byId(s.id).name,massSites(s),shiftClass(s),cite([sourceFor(s)])]))}
    <h2>Localize first</h2><p>${isobarTests.C6H8O4} A single Arg target still leaves a link involving two Arg residues in contention until connectivity is checked.</p>
    <h2>Do the standards separate?</h2>
    <p>Hypothetical references only. Compare the two lysine candidates at 4.0 and 4.3 min, with ±0.2 min windows. A measurement of 4.15 min fits both.</p>
    ${finiteTable(['Test','Interpretation'],discriminate({...isobars.find(s=>s.id==='ddo'),standard:[4,null]},{...isobars.find(s=>s.id==='hmg'),standard:[4.3,null]},[.2,.01]))}
    <p>Missing standards are untested, not a match. A candidate without a conflict is not identified. Two spectra with different peptide sequences or charge states are not interchangeable standards.</p>`);
  plate('Isotope listening plate',`<div class="isotopePlate">${projectedModel(m)}</div>${isotopeBenchmark()}
    <h2>Difference in mode counts</h2>${differencePlot(m.modes,heavy.modes)}<p>Green: excess in the labelled model. Rust: deficit. Gaussian width σ = 14 cm⁻¹. The piano plays these vibrations singly or in combinations; thermal weighting is an illustration, not an IR measurement.</p>`);
  plate('Carbon accounting',`<p>Glucose to CML · net ledger for free lysine. Oxygen is carried forward until the final cleavage. The steps are a schematic, not a transition-state calculation.</p>
    ${mechanismPaths.cml.steps.map(([name,motif,note,formula,key])=>`<div class="labPrintRow"><h3>${name}</h3><b>${motif}</b><p>${note} ${cite(byId(key).refs)}</p><small>${formula.split(' ').join(' + ')} · ${ledger(formula)} · neutral</small></div>`).join('')}
    ${provenanceChain(6,0,2,true)}<p>C1 and C2 remain in CML. The ¹³C label is a thought experiment. ${cite(['3082871'])}</p>`);
  plate('Six carbons in a bridge',`<p>Follow the alternative branch from fructoselysine. The proposed map retains all six glucose carbons. Uniform labelling alone cannot establish their individual positions.</p>
    ${provenanceChain(6,5,6,true)}
    ${finiteTable(['Step','Structure or net product','Water released so far'],mechanismPaths.glucosepane.steps.slice(2).map(([name,motif,,formula])=>
      [name,motif,formula.split(' ').filter(f=>f==='H2O').length]))}
    <div class="isotopePlate">${projectedModel({...structures.glucosepane,highlights:[donorMap.glucosepane[5]]})}</div>
    <p>Gold: proposed C6 position on the isolated PM7 product. This is not a protein structure.</p>
    <h2>From a trapped intermediate to tissue</h2>${finiteTable(['Question','What the source supports'],claimHistory.glucosepane.map(([id,topic,note])=>[topic,note+' '+cite([id])]))}`);
  for(let i=0;i<metabolicBranches.length;i+=13)plate('Metabolic branches',`<p>Parallel outcomes and comparators, not a single sequence or a measurement of flux. Individual products have their own catalogue entries.</p>`+
    finiteTable(['Context','Reactive species','Interpretation','Examples'],metabolicBranches.slice(i,i+13).map(([p,d,t,keys,ref])=>{
      const items=keys.split(' ').map(fieldRecord);
      return [p,d,t+' '+cite([ref||items[0].refs[0]]),(p==='Bile acids'?'Comparator: ':'')+items.map(r=>r.name).join(' · ')];
    })));
  const age=t=>ageScenario(t,0,50,.7,.02,0,117),time=Array.from({length:81},(_,i)=>age(i));
  plate('A lifespan is not a rate',`<p>Hypothetical accumulation at a site with formation 0.02 per year, no direct repair and a 117-year replacement half-life. Only the half-life is a literature estimate for cartilage collagen ${cite(['10976109'])}.</p>
    ${lineChart([[time.map(p=>p.constant),'#b35031'],[time.map(p=>p.modified),'#106658']],80)}
    <p>Fraction versus age (years). Rust: unchanged exposure. Green: 30% less formation from age 50. At 80, ${percent(age(80).modified)} of the pool is modified and ${percent(age(80).old)} still carries a pre-change mark.</p>
    <h2>From a site to a population</h2><p>For summed hazard h, first-order repair r and turnover d, the occupied fraction starting bare is h/(h+r+d) × [1 − exp(−(h+r+d)t)]. Individual histories are random, but a replacement event clears all the sites on that molecule together.</p>
    <h2>Competing states</h2><p>In a shared-loss model, an exclusive mark with hazard k has fraction k/h of total occupancy. Acetylation and ubiquitination can compete for C-terminal p53 lysines ${cite(['21748595'])}. Co-location does not establish competition in every substrate.</p>
    <p>H3 Lys79 can carry methyl or succinyl marks ${cite(['29211711','25921540'])}. An enzymatic installation is not an estimate of spontaneous reaction rate.</p>`);
  const siteFits=experiments.filter(e=>e.siteEstimate);
  plate('Five sites on albumin',`<p>HNE capture on human serum albumin. Cys34 and the histidines come from different studies. These are not five rates measured in a shared assay.</p>
    ${finiteTable(['Site','Source estimate','Scenario: occupancy at 1,000 s'],siteFits.map(e=>[
      e.system.split(' ').at(-1),e.rate+' '+cite([e.ref]),percent(siteFraction(e.siteEstimate.k*1e-6,0,1000))]))}
    <p>Calculated column: initially bare sites, constant 1 µM free HNE, no removal or turnover. The early-time fits are not physiological occupancy measurements.</p>
    <h2>Which sites can be compared?</h2><p>The histidine estimates use initial slopes. His242/247 is not uniquely localized. The printed His510 value conflicts with the reported ordering, so neither is assigned a rate here. ${cite(['22689617'])}</p>
    <h2>When a mass is not a site</h2><p>HNE capture can leave a Michael adduct or form an imine. A mass shift on a peptide does not by itself specify which residue was modified. ${cite(['18324789','22689617'])}</p>
    <h2>After a cut</h2><p>A bridge spanning a backbone cut can still tether fragments. The mechanics tool removes a single edge and tests connectivity, ignoring weak contacts. This is not a prediction of protease access.</p>`);
  for(const [title,groups] of [['Chemical reversal & repair',fateGroups.slice(0,10)],['Processing & persistence',fateGroups.slice(10)]]){
    plate(title,finiteTable(['Examples','Fate','Scope'],groups.map(([group,keys,text,id])=>{
      const records=keys.split(' ').map(byId);
      const examples=group==='Conditional reversal'?'Formaldehyde bridges to dG, dA or dC':records.map(r=>r.name).join(' · ');
      return [examples,group,text+' '+cite([id||records[0].refs[0]])];
    }))+`<p>Unlisted products are not necessarily irreversible. Clearing a carrier is different from restoring a bond.</p>`);
  }
  plate('What counts as repair?',`<h2>DNA and RNA</h2>${['d:og','d:n1mg','r:m1ar','r:se2ud'].map(k=>{
    const r=fieldRecord(k);return `<p><b>${r.name}.</b> ${r.fate} ${cite(r.refs)}</p>`;
  }).join('')}<h2>DJ-1: prevention or reversal?</h2>
    <p>An adduct can disappear when its free precursor is depleted. Compare the substrates and readouts before treating two interpretations as contradictory.</p>
    ${finiteTable(['Study','Interpretation','Experimental scope'],claimHistory.hemithio.map(([id,topic,note])=>[refs[id].year+' '+cite([id]),topic,note]))}`);
  const bundle=springGeometry('fiber'),bare=springAnalysis(48,bundle.edges),locked=springAnalysis(48,bundle.edges.concat([[4,27,1]]));
  plate('A constraint on a fiber',`<p>Illustrative three-chain spring network. Green: add a unit-strength spring from node A5 to B12. Rust: baseline. The vertical axis is the relative mobility, not measured stiffness.</p>
    ${lineChart([[bare.mobility,'#b35031'],[locked.mobility,'#106658']],47,Math.max(...bare.mobility))}
    ${finiteTable(['Collective mode','Baseline eigenvalue','Constrained'],bare.modes.slice(0,6).map((v,i)=>[i+1,v.value.toFixed(5),locked.modes[i].value.toFixed(5)]))}
    <p>Scalar Laplacian, 48 nodes, unit chain edges, lateral contacts of 0.12 below 6.2 Å. The translational zero mode is removed. The example is not a fitted model of a specific AGE or collagen fibril.</p>
    <h2>Connectivity is not mechanics</h2><p>Glucosepane joins Lys and Arg ${cite(byId('glucosepane').refs)}. Desmosine involves four lysine-derived contributions ${cite(byId('des').refs)}. A single added spring cannot represent every contact in a multi-arm junction.</p>`);
  plate('Isobars at a glance',`<p>A slice of the chemical table arranged by net composition. Neutral shifts in Da do not uniquely determine structure.</p>`+
    finiteTable(['Formula','Δ mass','Candidates','What to check'],Object.entries(isobarTests).filter(([formula])=>formula!=='C6H8O4').map(([formula,text])=>{
      const hits=shifts.filter(s=>s.formula===formula);
      return [formula,fmtMass(hits[0].da),hits.map(s=>byId(s.id).name).join(' · '),text];
    }))+`<h2>Fragment evidence</h2><p>Example diagnostic ions ${outbound('https://www.mdpi.com/2227-7382/9/2/18','in HCD spectra')}: ${Object.entries(diagnosticIons).map(([k,v])=>`${byId(k).name} ${v}`).join(' · ')} m/z. Check fragment localization, retention and standards. For lysine propionylation versus acrolein, mobility can help ${cite(['30369833'])}.</p>`);
  plate('Carbonyl benchmarks',`<p>B3LYP/cc-pVTZ, ${outbound(benchmarks[0].url,'NIST CCCBDB')}. Formaldehyde: IR intensities (km/mol) and Raman activities (Å⁴/u) are calculated, not measured.</p>
    ${benchmarkPlot(benchmarks[0],false)}${finiteTable(['Symmetry','cm⁻¹','Scaled','IR','Raman'],benchmarks[0].bands)}
    <h2>Calculated properties</h2>${finiteTable(['Structure','Dipole (D)','Mean α (Å³)','ZPE (cm⁻¹)'],benchmarks.map(d=>[outbound(d.url,molecularNames[d.id]+' '+d.conformer),d.dipole,((d.polar[0]+d.polar[4]+d.polar[8])/3).toFixed(3),d.zpe]))}
    <p>Formaldehyde S₁: CC3/aug-cc-pVTZ predicts C=O 1.326 Å versus 1.323 Å reported experimentally ${cite(['29140697'])}. Vertical excitation is not fluorescence ${cite(['27959528','29181026'])}.</p>`);
  plate('Chemical neighborhoods',cellDrawing(2)+finiteTable(['Zone','Interpretation'],cellularZones.map(([name,,note,study],i)=>[`${i+1} · ${name}`,note+(study?' '+cite(tissueStudies.find(t=>t.id===study).refs):'')]))+
    '<p>An editorial map, not a subcellular concentration or localization assay.</p>');
  for(let i=0;i<downstream.length;i+=13)plate('Later transformations',finiteTable(['Sequence or comparison','Evidence boundary'],downstream.slice(i,i+13).map(([,keys,note,ref])=>{
    const records=keys.split(' ').map(fieldRecord);return [records.map(r=>r.name).join(' → '),note+' '+cite([ref||records.at(-1).refs[0]])];
  })));
  plate('Read the notices',`<p>Publication metadata checked against Europe PMC, ${literature.retrieved}. A correction is not a retraction. No notice listed does not guarantee that none exists.</p>
    ${Object.keys(refs).filter(paperNotice).map(id=>formatted(refs[id],true)).join('')}
    <h2>Questions to take to the papers</h2>${Object.entries(evidenceNotes).map(([k,[,q]])=>`<p><b>${fieldRecord(k).name}.</b> ${q} ${cite([fieldRecord(k).refs[0]])}</p>`).join('')}`);
}
function printStudio(leaf){
  const pair='ogc',{a,b,delta}=alignModels(pair);
  const energyRows=modelIds.map(id=>{
    const [h,l]=electrons[id].energies;
    return `<tr><td>${molecularNames[id]}</td><td>${h.toFixed(3)}</td><td>${l.toFixed(3)}</td><td>${(l-h).toFixed(3)}</td><td>${vNorm(electrons[id].dipole).toFixed(2)}</td></tr>`;
  });
  leaf('Research lab · 01',`<h1>Before &amp; after</h1><div class="printPair">${[a,b].map((m,i)=>`<div><h3>${i?'8-oxoG · C':'G · C'}</h3>${projectedModel(m)}</div>`).join('')}</div>
    <p>${transformations[pair][2]} Gold marks changes in heavy-atom connectivity or bond order. Shared-atom RMSD after rigid fitting: ${(Math.hypot(...delta)/Math.sqrt(delta.length)).toFixed(3)} Å. These endpoints are not a reaction trajectory.</p>
    <h3>Comparison index</h3><div class="labIndex pairedIndex">${Object.entries(transformations).map(([k,[start]])=>`<div>${molecularNames[start]} → ${molecularNames[k]}</div>`).join('')}</div>
    <p>For dimers and glucosepane only one starting arm is aligned. In the 8-oxoG partner comparison, the second base is exchanged, not chemically converted. RMSD describes the mapped subset of these gas-phase models only.</p>`,'lab-guide');
  for(let i=0;i<energyRows.length;i+=22)leaf('Research lab · 02',`<h1>Frontier orbitals</h1><p>PM7 orbital energies and gap in eV; molecular dipole magnitude in debye. The gap is not an optical transition energy.</p>
    <table class="modeTable"><thead><tr><th>Model</th><th>HOMO</th><th>LUMO</th><th>Gap</th><th>Dipole</th></tr></thead><tbody>${energyRows.slice(i,i+22).join('')}</tbody></table>
    <p>In the HTML, phase surfaces use a Slater basis approximation. Potential colors are estimated from partial charges, not electron-density measurements. ${outbound(mopacPaper,'OpenMOPAC')}</p>`);
  for(let i=0;i<pathways.length;i+=8)leaf('Research lab · 03',`<h1>Reaction map</h1><p>Shared origin does not imply a single reaction step or a shared yield. Follow individual products in the catalogues for context and evidence.</p>${pathways.slice(i,i+8).map(p=>`<div class="labPrintRow"><b>${p.name} · ${p.mechanism}</b><p>${p.links.map(k=>fieldRecord(k).name).join(' · ')}</p></div>`).join('')}`);
  for(let i=0;i<tissueStudies.length;i+=4)leaf('Research lab · 04',`<h1>Aging in tissue</h1>${tissueStudies.slice(i,i+4).map(t=>`<div class="labPrintRow"><h3>${t.tissue} · ${t.name}</h3>${tissueBars(t)}<p>${t.species}. ${t.note} ${cite(t.refs)}</p></div>`).join('')}`);
  const e=kineticSystems.find(k=>k.id==='hne'),input={...e.kinetics,concentration:1e-5,repair:0,halfLife:0};
  leaf('Research lab · 05',`<h1>What accumulates?</h1><p>${e.system} · ${e.conditions}. ${e.rate}. ${cite([e.ref])}</p>
    <div class="printedPlot">${kineticPlot(reactionModel({...input,halfLife:43200}),reactionModel(input),172800)}</div>
    <p>Illustrative constant exposure to 10 µM free aldehyde. The dashed curve uses association and dissociation alone; green adds a hypothetical 12-hour replacement half-life. The curves are calculations, not observations.</p>
    <p>For an initially unmodified population, f(t) = a(1 − exp(−λt))/λ. Here a = kₒₙ[B], and λ = a + kₒff + repair + replacement. Zero total rate gives f(t) = 0. The apparent standard reaction energy, ${e.equilibrium.dg.toFixed(2)} kJ/mol, uses the reported dissociation constant, not the replacement rate.</p>`);
  for(const [id,p] of Object.entries(pockets)){
    leaf('Research lab · 06',`<h1>${p.name}</h1><p>${outbound('https://www.rcsb.org/structure/'+p.pdb,p.pdb)} · ${p.resolution.toFixed(2)} Å · Chain ${p.chain} · X-ray reference, not a damaged structure.</p>
      <div class="printPair">${[true,false].map(t=>projectedModel(proteinModel(p,p.sites[0],t))).join('')}</div>
      <p>Left: Cα trace. Right: local 7 Å environment. Gold marks ${p.sites[0].res}${p.sites[0].seq}. Area estimates use a 1.4 Å solvent probe on the indicated anchor, not the whole residue. Waters and ligands excluded.</p>
      ${p.sites.map(s=>`<div class="labPrintRow"><b>${s.res}${s.seq} · ${s.atoms[s.focus][1]} · ${s.area} Å²</b> ${s.note} ${cite([s.ref])}</div>`).join('')}`);
  }
  for(let i=0;i<rnaRecords.length;i+=5)leaf('Research lab · 07',`<h1>Damage to RNA</h1>${rnaRecords.slice(i,i+5).map(r=>`<div class="labPrintRow rnaPrint"><small>${r.context} / ${r.route} / ${r.level}</small><h3>${r.name} · ${r.site} → ${r.product}</h3><p>${r.change} ${r.fate} ${cite(r.refs)}</p></div>`).join('')}`);
  const seq='PEPTIDEK',mod=peptideShifts.find(s=>s.id==='cml'),comp=composition([...[...seq].map(k=>residueFormula[k]),'H2O',mod.formula]);
  leaf('Research lab · 08',`<h1>Localizing a mass shift</h1><p>${seq} · CML at Lys8 · ${comp.formula} · [M+2H]²⁺ ${(comp.mass/2+protonMass).toFixed(6)} m/z. Theoretical example, not a sample assignment.</p>
    <div class="printedPlot">${envelopePlot(isotopeEnvelope(comp,2))}</div><p>Relative nominal isotope abundances (%). The following singly charged y ions retain the shift; the b ions do not. A mass match does not distinguish CML from GALA.</p>
    <div class="labIndex">${fragmentIons(seq,7,mod.da,1,false).map(v=>`<div>${v.name} · ${v.mz.toFixed(5)} m/z</div>`).join('')}</div>
    <p>${outbound('https://physics.nist.gov/PhysRefData/Compositions/index.html','NIST atomic masses and isotope abundances')}</p>`);
  for(const [id,[,bands]] of Object.entries(experimentalIR)){
    leaf('Research lab · 09',`<h1>${molecularNames[id]} · infrared</h1><p>PM7 normal modes above, gas-phase IR band centers below. Axis in cm⁻¹. Measured line heights are not supplied.</p>
      <div class="printedPlot">${bandPlot(structures[id],bands.map(([f])=>[f,1]),-1,1,false)}</div>
      <div class="labIndex">${bands.map(([f,label])=>`<div>${f} · ${label}</div>`).join('')}</div>
      <p>Assignments refer to the experimental bands, not to the nearest computed frequency. ${outbound(irSource(id),'NIST Chemistry WebBook · Shimanouchi')}</p>`);
  }
  leaf('Research lab · 10',`<h1>Uncommon chemistry</h1><p>Use the product names to locate the illustrated catalogue entries and primary sources.</p>${Object.entries(rareFamilies).map(([name,keys])=>`<div class="labPrintRow"><h3>${name}</h3><p>${keys.split(' ').map(k=>byId(k).name).join(' · ')}</p></div>`).join('')}`);
}
