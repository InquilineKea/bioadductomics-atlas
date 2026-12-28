// Each edge needs its own evidence. A human endpoint does not make a
// reconstructed sequence a human observation. Carbon maps follow sugar only.
const historyEdges=[
  ['schiff','fl','Amadori rearrangement','Review','38942948','Ketoamine replaces a labile imine.','123456'],
  ['fl','ddo','Dehydration and rearrangement','Model','12757388','Trapped in glycated lysozyme. The free intermediate was not quantified in people.','123456'],
  ['ddo','glucosepane','Arginine capture','Proposed route','12757388 10428377','The lysozyme study estimated that about 8 in 1,000 intermediates reached glucosepane. That estimate is not a conversion fraction for cartilage.','123456'],
  ['fl','cmlfl','Oxidative cleavage','Model','3082871','C1 and C2 stay on lysine; C3–C6 leave in erythronic acid. Other sources can also yield CML.','12'],
  ['pentosinane','pentosidine','Maturation','Preparation risk','11279247','Conversion during workup can bias the starting ratio.'],
  ['mgdh','mgh1','Water loss and cyclization','Model','34083524','A possible hydroimidazolone outcome; the product ratio depends on sequence.'],
  ['soh','so2','Further oxidation','Review','24916017','The cysteine sulfur is retained. Ordinary thiol exchange no longer suffices.'],
  ['so2','so3','Further oxidation','Review','31672919','A third oxygen changes the substrate. Do not carry over the peroxiredoxin repair exception.'],
  ['soh','ss','Thiol capture','Review','24916017','A second thiol can compete with further oxidation; a disulfide need not be non-native.'],
  ['ss','thiosulfinate','Oxygen addition','Model','32877736','The two cysteine sulfurs are still linked at this stage.'],
  ['thiosulfinate','oxssg','Glutathione capture','Model','32877736','One partner can become glutathionylated. Removing GSH alone does not restore the initial disulfide.'],
  ['meto','meto2','Further oxidation','Review','31672919','Oxidation at the same sulfur takes the product outside ordinary Msr repair.'],
  ['diTyr','trityr','Additional tyrosyl coupling','Cell system','8702710','Three tyrosines need not mean three different proteins.'],
  ['dopa','dopa5','Quinone capture at C5','Model','6433900 16313194','The ring gains a sulfur partner. This can be normal material chemistry.'],
  ['dopa','dopa2','Alternative capture at C2','Product evidence','16313194','A positional isomer in a mussel protein; product detection does not time the oxidation.'],
  ['nitro','nitro2','Repeated substitution','Review','31672919','A second nitro group on the same phenolic ring.'],
  ['dopal','dcil','Couple two modified lysines','Model','29394048','Isotope evidence supports interadduct coupling, not a unique assignment of every dimer.'],
  ['succi','isoasp','Open through the side chain','Review','31791064 3805008','The backbone connection changes; a repair cycle can revisit the ring.'],
  ['succi','rasp','Racemize and reopen','Model','3805008','A change of stereochemistry can be mass-silent.'],
  ['succi','isopep','Capture by lysine','Proposed route','31791064','Amine capture competes with water. The cyclic route cannot be inferred just from the final amide.'],
  ['dha','gshdha','Glutathione addition','Product evidence','24134651','A C–S bond, unlike the S–S bond of glutathionylation.'],
  ['dha','cysdha','Cysteine addition','Product evidence','24134651','A free amino acid can cap the same electrophilic site.'],
  ['pser','dha','Eliminate phosphoric acid','Model','24134651 28592682','Spontaneous elimination in phosphopeptide models. Cystine is another precursor; a thioether in lens tissue cannot uniquely identify phosphoserine.'],
  ['pthr','dhb','Eliminate phosphoric acid','Model','24134651 32196905','The methyl group remains. The first study tested spontaneous chemistry; the second used a phospholyase comparator.'],
  ['pser','pyrophos','Add a second phosphate','Model','29443975','A transfer to the pre-existing phosphate need not be destructive or require a second kinase.'],
  ['dha','lal','Trap a lysine amine','Product evidence','28592682 31791064','The carbon–nitrogen junction can survive reducing conditions. Its existence does not name the original leaving group.'],
  ['dha','lan','Trap a protein thiol','Product evidence','24134651 28592682','The new thioether lacks a sulfur–sulfur bond. Free cysteine capture yields a different partner.'],
  ['sacetyl','acetyl','S-to-N transfer','Model','28249157','The same acetyl group moves to a nearby amine; no second mass increment is required.'],
  ['kme3','kme2','Oxidative demethylation','Enzyme comparator','29927582','The remaining methyl groups still modify the same lysine.'],
  ['kme2','kme1','Oxidative demethylation','Enzyme comparator','29927582','Do not infer spontaneous methyl loss.'],
  ['ngly','igggal','Terminal sugar damage','Model','2538368','Loss from an IgG glycan does not require cleavage at the Asn anchor.'],
  ['d:og','d:spiro','Oxidative rearrangement','Review','34747670 28781714','Two rings share one carbon. These are not simply two oxygens on intact guanine.'],
  ['d:og','d:gh','Oxidation and fragmentation','Review','34747670 28781714','Ring opening and carbon loss compete with rearrangement.'],
  ['d:cedg','d:mg2','Another methylglyoxal addition','Model','29363306 36197742','Matching fragmentation supports N7 addition after N² modification. The investigators did not detect the double adduct in their cellular DNA samples.'],
  ['d:hmcy','d:fcy','Oxidize hydroxymethyl','Enzyme comparator','24153300','TET chemistry retains the substituent carbon. A radical route also exists.'],
  ['d:fcy','d:cacy','Oxidize formyl','Enzyme comparator','24153300','The formyl carbon becomes a carboxyl carbon.'],
  ['d:fcy','fc','Histone capture','Model','28742335','A reversible imine is a different outcome from further oxidation.'],
  ['d:uv64','d:dewar','Photorearrangement','Review','21209706','A second photon changes connectivity without changing composition.'],
  ['d:hneg','hnedna','Ring opening and capture','Model','12502710','A peptide can trap the exposed aldehyde.'],
  ['d:acrg','acrdna','Ring opening and capture','Model','12502710','Peptide N-terminal capture is distinct from a single-base lesion.'],
  ['cysme','cysmeox','Oxidize the methyl thioether','Model','40806349 27518876','Model switch: capped and cyclic peptides contain Cys(Me). The transient states are not measurements on the human lens protein.'],
  ['soh','sulfenamide','Capture by nitrogen','Review','31672919 35011250','A neighboring nitrogen can close a ring with oxidized sulfur rather than a second sulfur. The higher oxides are distinct.'],
  ['diTyr','tyrphot','Photooxidize the dimer','Model','31070216','Dimeric products survive oxidation of the chromophore. This branch does not add a third tyrosine.'],
  ['ngly','ngcut','Cut a carbohydrate chain','Review','33602616','Oxidative chain cleavage can leave the Asn attachment intact.'],
  ['ngly','avidinox','Oxidize and tether','Engineered model','29167933','Oxidation of avidin glycans creates a deliberate tissue anchor, not evidence of a spontaneous tissue bond.'],
  ['hscut','hsamine','Expose and trap a reducing end','Proposed route','17540770 21642435','The fragment can expose an aldehyde. Association with protein does not resolve a specific covalent pair.'],
  ['hne','hnex','Trap the residual aldehyde','Proposed route','8454610 18445586 33669164','A second amine could capture the carbonyl left by Michael addition. The one-site signal alone is insufficient.'],
  ['one','onex','Pyrrole ring closure','Model','19537826','A Cys or His addition product can participate in a second capture by Lys. Not every ONE adduct is bifunctional.'],
  ['one','onegsh','GSH first, protein second','Model','19480392','Glutathione supplies the initial thiol. The remaining ketoaldehyde can trap a lysine.'],
  ['one','onecar','Carnosine first, protein second','Model','19480392','Histidine on the dipeptide is the first partner. Interception need not stop the reaction.'],
  ['isolg','isobi','Interadduct pyrrole coupling','Model','27599534','Two lysine-bound pyrroles couple. An aminal is an alternative junction, not this product.'],
  ['isobi','isotri','Recruit a third pyrrole','Proposed route','27599534','The trimer was characterized. Its structure is consistent with extension, not a time-resolved sequence.'],
  ['d:n7mg','d:mefapy','Open the imidazole ring','Model','25988947 22721435','The methylated base changes connectivity instead of leaving the DNA.'],
  ['d:n7mg','d:apbase','Release the methylated base','Review','16464003 17173371','Base loss leaves a reactive sugar, unlike the methylated ring-opened lesion.'],
  ['d:n7mg','mdg','Capture a histone','Cell system','30429328','Reversible capture was attributed to C8 attack. Depurination is not required for this assignment.'],
  ['d:apbase','ap','Capture a histone on the sugar','Model','21149689','The aldehyde of an abasic site can form an imine. Most abasic sites do not identify their original base.'],
  ['d:m1','d:opdg','Open the M₁dG ring','Model','15225065','Reversible hydrolysis. Kinetics of a free nucleoside cannot be transferred to duplex DNA.'],
  ['d:gx2','d:cmdg','Lose the cyclic component','Model','18078668','Partial conversion on handling can enrich the more persistent product.'],
  ['d:iz','d:oz','Hydrolyze the imidazolone','Review','28781714','Chemical conversion competes with observation of the precursor; this is not enzymatic repair.'],
  ['d:mcg','d:tgly','Deaminate a methylcytosine glycol','Model','24852253 36037209','A former 5mC site can yield a thymine glycol opposite G. Direct damage to thymine is another origin.'],
  ['d:hneg','d:hneicl','Capture the opposite strand','Review','33385969','Configuration and sequence govern whether a second guanine can reach the open adduct.'],
  ['d:acrg','d:acricl','Capture the opposite strand','Review','33385969','Guanine interception across a duplex differs from peptide capture.'],
  ['r:m1ar','r:dimroth','Rearrange without changing mass','Preparation risk','38531647 31504804','N1 to N6 changes connectivity, not methyl count. A deliberate mapping control can also reveal processing bias.'],
  ['r:s4u','r:s4ud','Couple two sulfur marks','Preparation risk','38456039','Isotope evidence implicates handling of isolated bacterial tRNA rather than a new biological writer.'],
  ['r:se2u','r:se2ud','Oxidative coupling','Model','35887319 42142357','A diselenide can be reduced before further chemistry. The model is not a rate measurement on native tRNA.'],
  ['hyl','fruchyl','Glycate a hydroxylated residue','Tissue mapping','30143533','Fructosylhydroxylysine was mapped in mouse tendon. A sugar on the amine is not enzymatic O-glycosylation.'],
  ['hyl','hyald','Oxidative deamination','Enzyme comparator','27876853 20363745','An aldehyde can be generated at the hydroxylated telopeptide. Different sites can follow different routes.'],
  ['hyald','hlknl','Condense and rearrange','Tissue mapping','20363745 27876853','An aldehyde and helical hydroxylysine contribute to this ketoamine junction. Reduction during analysis creates a different product.'],
  ['hlknl','hp','Mature a matrix junction','Tissue mapping','20363745 8900119','Trivalent pyridinoline is normal matrix maturation, not a glucose-derived AGE.'],
  ['hlknl','arginoline','Oxidation and free Arg capture','Proposed route','20363745','Bovine cartilage peptides carried a +188 Da derivative. Oxidation and free arginine addition are the proposed explanation.'],
  ['aldol','merodes','Recruit a lysine amine','Model','23375722 6376098','An existing two-aldehyde junction can capture a third residue in an elastin model.'],
  ['r:ceg','r:mgceg','Another methylglyoxal addition','Model','40499652','Double substitution in reaction mixtures is not established cellular burden.'],
  ['r:onepre','r:oneguo','Precursor decomposition','Model','16780360','Sampling time can change the mixture of ethano and etheno products.'],
  ['r:se2ud','r:se2ul','Deselenation branch','Proposed route','35887319','Oxidized intermediates can lose selenium. Not every detected diselenide must pass through this branch.'],
  ['mgh3','cea','Open the imidazolone','Model','34083524 38942948','Hydrolysis of MG-H3 can produce the open acid. MGH-DH shares its mass.'],
  ['dha','hal','Capture a histidine','Product evidence','24134651 38983090','Histidine nitrogen supplies the second partner. The original leaving group is not identified by the junction.'],
  ['rscl','soh','Hydrolyze the S–Cl bond','Review','31672919','Water can replace chlorine at sulfur. Peroxide oxidation is a separate way to reach this state.'],
  ['soh','ssg','Capture glutathione','Review','24916017 22106817','A mixed disulfide can form at the sulfenic stage. Exchange chemistry is another route.'],
  ['rme1','adma','Methylate the same nitrogen','Enzyme comparator','37013969','Type I PRMT chemistry concentrates both methyl groups on one terminal nitrogen.'],
  ['rme1','sdma','Methylate the other nitrogen','Enzyme comparator','37013969','Type II PRMT chemistry distributes the methyl groups between the two terminal nitrogens.'],
  ['d:oa','d:oag','Capture a guanine partner','Model','33772030','Further oxidation of 8-oxoA can tether another strand. This is not simple base pairing.'],
  ['d:oa','d:oaa','Capture an adenine partner','Model','33772030','An alternative base partner changes the product. The precise linkage is proposed from analogue studies.'],
  ['allysine','aldol','Condense two aldehydes','Tissue mapping','30733334 30108173','Two lysine-derived aldehydes contribute. The matrix route can start with lysyl oxidase.'],
  ['allysine','dehlnl','Form an aldimine with lysine','Model','23375722 27876853','A second lysine contributes its amine, not another aldehyde.'],
  ['allysine','dehhlnl','Recruit hydroxylysine','Review','27876853 30733334','An aldimine between allysine and hydroxylysine need not survive processing unchanged.'],
  ['merodes','mdes','Reduce the three-site imine','Preparation risk','4772627 31834666','Reduction retains three participating sites. Recovery after workup does not date the reduction.'],
  ['aldol','hhmd','Trap histidine during reduction','Preparation risk','30733334','In the reported collagen workup, a more complex aldol-containing precursor underwent histidine addition. The isolated product is not a map of native connectivity.']
].map(([from,to,step,grade,sources,note,carbons])=>({from,to,step,grade,refs:sources.split(' '),note,carbons}));
const historyKeys=[...new Set(historyEdges.flatMap(e=>[e.from,e.to]))];
const laterSteps=k=>historyEdges.filter(e=>e.from===k);
const priorSteps=k=>historyEdges.filter(e=>e.to===k);
// Chapter membership is editorial. Only historyEdges imply chemical descent.
const historyChapters=[
  ['Methylated amino acids','cysmeox kme2 kme1','A methyl group can stay on sulfur during oxidation. Enzyme-driven loss of lysine methyl groups is a different process.','Does the peptide radical have a detectable counterpart on a crystallin?'],
  ['Sulfur oxidation','so2 so3 sulfenamide meto2 thiosulfinate oxssg','Oxidation can preserve the partners, change a partner, or eliminate the usual reduction pathway.','Does reducing the new bond recover the original pairing?'],
  ['Glycation after a PTM','fruchyl hyald','Hydroxylation leaves a reactive amine. The mouse tendon study mapped glycations to positions used in crosslinking, not to an already closed bridge.','Is site occupancy associated with altered crosslink placement?'],
  ['Attached glycans','igggal ngcut avidinox hsamine','Distinguish removal of a terminal sugar, cleavage inside a chain, and attachment through its oxidized end.','Was a short glycan synthesized that way or shortened later?'],
  ['Oxidized crosslinks','tyrphot trityr thiosulfinate oxssg','Light can modify a dimer without separating it. Dityrosine also preceded trityrosine, but not pulcherosine, in the phagocyte study.','Which products retain both original partners?'],
  ['Lipid adducts','hnex onex onegsh onecar isobi isotri d:hneicl r:oneguo','A first capture may leave another reactive group. Two marks on the same molecule do not, by themselves, identify a bridge.','Can the second partner be distinguished from a coincident monoadduct?'],
  ['Modified DNA','d:mefapy d:apbase mdg ap d:tgly d:mg2 d:cmdg d:opdg d:oz d:hneicl d:acricl','Follow a methylated base into an open ring, an abasic site or a histone link. The same final sugar lesion has multiple possible origins.','Which atoms remain on the DNA when the protein is removed?'],
  ['Modified RNA','r:dimroth r:s4ud r:se2ud r:se2ul r:mgceg r:oneguo','Natural marks, modified nucleoside models and products generated during handling require different interpretations.','Could handling create the apparent second modification?'],
  ['Long-lived matrix','hlknl hp arginoline merodes glucosepane','Ketoamine maturation branches toward normal reinforcement or a proposed derivative. A separate sugar route yields glucosepane.','Which proposed bonds are supported beyond a peptide mass increment?'],
  ['Enzyme-installed marks','dha dhb pyrophos lal lan kme2 kme1 r:dimroth r:s4ud d:fcy d:cacy fc','In aged human lenses, 34 of 36 mapped Ser/Thr thioether sites overlapped known phosphorylation sites. Phosphopeptides supported spontaneous elimination. Site overlap alone does not prove that sequence on each protein.','Which steps require enzymes, and which have a nonenzymatic alternative?'],
  ['Alternative partners','aldol dehlnl dehhlnl mdes hhmd hal ssg adma sdma d:oag d:oaa cea soh','A second partner can change the final bond, preserve a prior mark or make it difficult to reconstruct. Contrast allysine capture by an aldehyde with capture by an amine.','Which signatures reflect processing rather than native chemistry?']
].map(([title,keys,note,question])=>({title,keys:keys.split(' '),note,question}));
const stepEvidence={
  Model:'Reported in a controlled chemical or molecular system, not a computational prediction.',
  'Cell system':'Cell-based observation. This does not establish physiological abundance.',
  'Tissue mapping':'Product mapped in tissue; reaction order is not time-resolved.',
  'Product evidence':'Product identified; its exact route can remain uncertain.',
  Review:'Literature synthesis, not a new observation.',
  'Enzyme comparator':'An enzyme-driven alternative, not evidence of a spontaneous reaction.',
  'Engineered model':'Deliberate experimental construction, not an endogenous assignment.',
  'Preparation risk':'Handling can create or change the product.',
  'Proposed route':'The proposed sequence is not established by the endpoint alone.'
};
// Do not use these comparisons in ancestry(), even when two labels look alike.
const historyComparisons=[
  ['Structural analogy','d:cedg','r:ceg','36197742 40499652','The two guanosine adducts share N² substitution, but their sugars differ. DNA does not become RNA in this comparison.'],
  ['Mechanistic comparison','cysmeox','meto','40806349 30240974','Both involve sulfur oxidation. Transient states of a Cys(Me) model are not evidence for a stable lens sulfoxide.'],
  ['Published calculation','mgh3','mgh1','22591136','Calculated oxidation free energies: +23.8 versus +26.0 kcal/mol for methyl-substituted ring models. This is not a reaction from MG-H3 to MG-H1 or a protein oxidation rate.'],
  ['Open question','cysme','cysmeox','22542751 27518876','Does a methylated site in an intact human lens form the same oxidized species as a cyclic model peptide? No tissue assignment here.']
].map(([kind,left,right,ids,note])=>({kind,left,right,refs:ids.split(' '),note}));
function historyTree(root,selected,carbon,print=false){
  function branch(key,edge){
    const r=fieldRecord(key),children=laterSteps(key);
    const traced=carbon&&edge?.carbons;
    return `<li>${edge?`<div class="edgeCaption"><b>${edge.step}</b> · ${edge.grade} ${cite(edge.refs)}
      ${traced?`<em>C${carbon} ${edge.carbons.includes(String(carbon))?'retained':'leaves'}</em>`:''}</div>`:''}
      ${print?`<strong>${r.name}</strong>`:`<button data-history="${key}" aria-pressed="${key===selected}">${r.name}</button>`}
      <small>${fateOf(key)[0]}</small>
      ${children.length?`<ul>${children.map(e=>branch(e.to,e)).join('')}</ul>`:''}</li>`;
  }
  return `<ul class="historyTree">${branch(root)}</ul>`;
}
function ancestry(key){
  const path=[];
  while(priorSteps(key).length){
    const [edge]=priorSteps(key);
    path.unshift(edge);key=edge.from;
  }
  return {root:key,path};
}
function historyLab(params){
  let selected=labChoice(params,'id',historyKeys,historyChapters[0].keys[0]);
  const choices=historyKeys.map(k=>[k,fieldDomain(k)+' · '+fieldRecord(k).name]);
  const area=$('#workArea');
  area.innerHTML=`<div id="chapterShelf"><div class="chapterTabs">${historyChapters.map(({title},i)=>
    `<button data-chapter="${i}"><small>${pad(i+1)}</small>${title}</button>`).join('')}</div><div id="chapterRead"></div></div>
    <div class="labControls">${labSelect('historyNode','Follow a modification',choices,selected)}
    ${labSelect('historyGrade','Step evidence',[['','All steps'],...[...new Set(historyEdges.map(e=>e.grade))].map(s=>[s,s])],'')}
    <button id="saveHistory">Export path ↓</button><button id="showNotes">All route notes</button><button id="allSteps">${historyEdges.length} steps ↓</button></div>
    <div class="twoLab"><div class="labPaper"><small>Transformation tree · select a node</small>
    <div id="carbonChoice">${labSelect('carbonTrack','Follow glucose carbon',Array.from({length:6},(_,i)=>[i+1,'C'+(i+1)]),1)}</div>
    <div id="lineage"></div></div>
    <div id="historyRead" class="labPaper"></div></div>
    <p class="labNote">A tree shows selected chemical possibilities, not their rates or probabilities. Each step has its own evidence. A full sequence on one biological molecule is not implied. The filter selects a step but retains its context. The route notes also include comparisons that cannot be drawn as direct reactions.</p>
    <div class="labPaper"><h3>Comparisons, not reaction arrows</h3>${historyComparisons.map(c=>`
      <p><b>${c.kind}</b> · ${fieldLink(c.left)} / ${fieldLink(c.right)}<br>${c.note} ${cite(c.refs)}
      ${c.kind==='Published calculation'?labLink('bench','mgh3'):''}</p>`).join('')}</div>
    <details class="labPaper"><summary>Browse the original sequences and comparisons</summary><div id="routeNotes"></div></details>`;
  branchLab(params,true,$('#routeNotes'));
  const notes=$('#routeNotes').parentElement;
  const carbonInput=$('#carbonTrack'),gradeInput=$('#historyGrade');
  carbonInput.value=labChoice(params,'carbon',Array.from(carbonInput.options,o=>o.value));
  gradeInput.value=labChoice(params,'grade',Array.from(gradeInput.options,o=>o.value));
  let chapter=-1;
  function chooseChapter(i){
    chapter=i;
    const c=historyChapters[i];
    for(const b of page.querySelectorAll('[data-chapter]'))b.setAttribute('aria-pressed',+b.dataset.chapter===i);
    $('#chapterRead').innerHTML=c?`<div class="chapterStory"><p>${c.note} ${cite([...new Set(c.keys.flatMap(k=>priorSteps(k)[0].refs))])}</p>
      <p><small>Open question</small><br>${c.question}</p></div><div class="labChips">${c.keys.map(k=>`<button data-outcome="${k}">${fieldRecord(k).name}</button>`).join('')}</div>`:'';
  }
  function follow(k){
    $('#historyGrade').value='';
    for(const option of $('#historyNode').options)option.disabled=false;
    draw(k);
  }
  $('#chapterShelf').onclick=e=>{
    const button=e.target.closest('[data-chapter]');
    if(button){chooseChapter(+button.dataset.chapter);follow(historyChapters[chapter].keys[0]);}
    else if(e.target.dataset.outcome)follow(e.target.dataset.outcome);
  };
  $('#allSteps').onclick=()=>downloadFile('second-generation.json',JSON.stringify({schema:graphSchema,
    scope:'Candidate steps, not a joint trajectory. Chapters are comparisons, not reaction edges.',historyChapters,historyEdges,stepEvidence,historyComparisons,
    records:Object.fromEntries([...new Set([...historyKeys,...historyComparisons.flatMap(c=>[c.left,c.right])])].map(k=>[k,fieldRecord(k)])),
    sources:Object.fromEntries([...new Set([...historyEdges,...historyComparisons].flatMap(e=>e.refs))].map(k=>[k,refs[k]]))}),'application/json');
  $('#showNotes').onclick=()=>{notes.open=true;notes.scrollIntoView();};
  if(downstream.some(([,ids])=>ids.split(' ').includes(params.get('id')))&&!historyKeys.includes(params.get('id'))){
    notes.open=true;
    area.prepend(notes);
  }
  function draw(k){
    selected=k;
    const {root,path}=ancestry(k),edge=path.at(-1),r=fieldRecord(k);
    if(!historyChapters[chapter]?.keys.includes(k)){
      const exact=historyChapters.findIndex(c=>c.keys.includes(k));
      if(exact>=0)chooseChapter(exact);
      else if(!historyChapters[chapter]?.keys.some(id=>ancestry(id).root===root))
        chooseChapter(historyChapters.findIndex(c=>c.keys.some(id=>ancestry(id).root===root)));
    }
    for(const b of page.querySelectorAll('[data-outcome]'))b.setAttribute('aria-pressed',b.dataset.outcome===k);
    const labelGroup=root==='schiff',carbon=labelGroup?+$('#carbonTrack').value:0;
    if(!notes.open)rememberLab('secondary',{id:k,chapter:chapter>=0?chapter+1:'',grade:gradeInput.value,carbon:carbon||''});
    $('#carbonChoice').hidden=!labelGroup;
    $('#historyNode').value=k;
    $('#lineage').innerHTML=historyTree(root,k,carbon);
    $('#historyRead').innerHTML=`<small>${path.length?'Step '+path.length:'Starting mark'} / ${fieldDomain(k)} · product: ${r.level}</small>
      <h2>${r.name}</h2>${edge?`<h3>${edge.step}</h3><small>${edge.grade} · ${stepEvidence[edge.grade]}</small><p>${edge.note} ${cite(edge.refs)}</p>
      <details class="reversePath" open><summary>Trace back · ${path.length} step${path.length===1?'':'s'}</summary>${path.slice().reverse().map(e=>
        `<p><button class="text" data-parent="${e.from}">← ${fieldRecord(e.from).name}</button> · ${e.step} / ${e.grade} ${cite(e.refs)}</p>`).join('')}</details>`:''}
      ${labelGroup?`<p>${scenario('Proposed sugar map')} C${carbon} ${edge&&!edge.carbons.includes(String(carbon))?'leaves with erythronic acid':'remains on this branch'}. Not a position-specific tracer measurement.</p>`:''}
      <p>${r.text||r.change} ${cite(r.refs)}</p>${repairCard(k)}
      <div class="labChips">${forkLink(k)}${fieldLink(k)}${labLink('knowledge',k)}${labLink('repair',k)}${labLink('evidence',k)}
      ${k==='glucosepane'?jump('See the molecular journey',labHref('universe')+'&scene=7'):''}
      ${labelGroup?jump('Trace reaction',labHref('mechanism',k==='cmlfl'?'cml':'glucosepane')+'&step='+k+'&carbon='+(carbon-1)):''}
      ${shifts.some(s=>s.id===k)?labLink('unknown',k):''}</div>
      <small>${laterSteps(k).length?`${laterSteps(k).length} subsequent branches shown`:'No next step curated here. Not proof of a terminal product.'}</small>`;
    $('#saveHistory').onclick=()=>downloadFile('modification-history.json',JSON.stringify({
      interpretation:'Selected possibilities, not an observed joint history',root,selected:k,glucoseCarbon:carbon||null,path,
      schema:graphSchema,chapter:historyChapters[chapter],branches:laterSteps(k),fates:[root,...path.map(e=>e.to)].map(id=>({id,fate:fateOf(id)}))
    },null,2),'application/json');
  }
  gradeInput.onchange=()=>{
    const grade=gradeInput.value;
    const allowed=historyEdges.filter(edge=>!grade||edge.grade===grade).map(edge=>edge.to);
    for(const option of $('#historyNode').options)option.disabled=!!grade&&!allowed.includes(option.value);
    draw(grade&&!allowed.includes(selected)?allowed[0]:selected);
  };
  $('#historyNode').onchange=e=>draw(e.target.value);
  $('#historyRead').onclick=e=>{if(e.target.dataset.parent)follow(e.target.dataset.parent);};
  $('#lineage').onclick=e=>{
    const btn=e.target.closest('[data-history]');
    if(!btn)return;
    follow(btn.dataset.history);
  };
  $('#carbonTrack').onchange=()=>draw(selected);
  const chapterIndex=Number(params.get('chapter'))-1;
  if(historyChapters[chapterIndex]){
    chooseChapter(chapterIndex);
    if(!historyKeys.includes(params.get('id')))selected=historyChapters[chapterIndex].keys[0];
  }
  gradeInput.onchange();
}

function printSecondGeneration(plate){
  for(const start of [0,5]){
    const chapters=historyChapters.slice(start,start+5);
    plate(`Second-generation damage · ${start?2:1}`,`<p>Each comparison has its own evidence. Grouping outcomes in a chapter does not make them consecutive steps. The following register lists individual transitions.</p>`+
      chapters.map(({title,keys,note,question},i)=>{
        const edge=priorSteps(keys[0])[0];
        return `<article class="chapterPrint"><h3>${pad(start+i+1)} / ${title}</h3>
          <p><b>${fieldRecord(edge.from).name} → ${fieldRecord(edge.to).name}</b> · ${edge.grade}</p>
          <p>${note} ${cite([...new Set(keys.flatMap(k=>priorSteps(k)[0].refs))])}</p><p><i>${question}</i></p></article>`;
      }).join(''));
  }
  plate('Comparisons, not reactions',`<p>Follow the shared feature without assuming direct ancestry. These contrasts do not create reaction arrows in the knowledge graph.</p>`+
    historyComparisons.map(c=>`<article class="chapterPrint"><h3>${c.kind}</h3><p><b>${fieldRecord(c.left).name} / ${fieldRecord(c.right).name}</b></p><p>${c.note} ${cite(c.refs)}</p></article>`).join('')+
    `<h2>Reading the register</h2>${finiteTable(['Evidence','What this means'],Object.entries(stepEvidence))}`);
  const parts=Math.ceil(historyEdges.length/8);
  for(let i=0;i<parts;i++){
    const slice=historyEdges.slice(Math.round(historyEdges.length*i/parts),Math.round(historyEdges.length*(i+1)/parts));
    plate(`Transformation register · ${pad(i+1)}`,`<p>Read each step independently. “Model” means an experimental model, not a calculated prediction. A proposed route is not established by detection of its product.</p>`+
      slice.map(e=>`<div class="stepPrint"><b>${fieldRecord(e.from).name} → ${fieldRecord(e.to).name}</b>
        <p><strong>${e.grade}</strong> · ${e.step} ${cite(e.refs)}<br>${e.note}</p></div>`).join(''));
  }
}
