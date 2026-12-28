// Each edge needs its own evidence. A human endpoint does not make a
// reconstructed sequence a human observation. Carbon maps follow sugar only.
const historyEdges=[
  ['schiff','fl','Amadori rearrangement','Review','38942948','Ketoamine replaces a labile imine.','123456'],
  ['fl','ddo','Dehydration and rearrangement','Model','12757388','Trapped in glycated lysozyme. The free intermediate was not quantified in people.','123456'],
  ['ddo','glucosepane','Arginine capture','Proposed route','12757388 10428377','The bridge has independent structural evidence. Trapping the precursor does not establish how much reaches this product.','123456'],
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
  ['sacetyl','acetyl','S-to-N transfer','Model','28249157','The same acetyl group moves to a nearby amine; no second mass increment is required.'],
  ['kme3','kme2','Oxidative demethylation','Enzyme comparator','29927582','The remaining methyl groups still modify the same lysine.'],
  ['kme2','kme1','Oxidative demethylation','Enzyme comparator','29927582','Do not infer spontaneous methyl loss.'],
  ['ngly','igggal','Terminal sugar damage','Model','2538368','Loss from an IgG glycan does not require cleavage at the Asn anchor.'],
  ['d:og','d:spiro','Oxidative rearrangement','Review','34747670 28781714','Two rings share one carbon. These are not simply two oxygens on intact guanine.'],
  ['d:og','d:gh','Oxidation and fragmentation','Review','34747670 28781714','Ring opening and carbon loss compete with rearrangement.'],
  ['d:cedg','d:mg2','Another methylglyoxal addition','Model','36197742','The N² substituent remains while N7 gains a second mark.'],
  ['d:hmcy','d:fcy','Oxidize hydroxymethyl','Enzyme comparator','24153300','TET chemistry retains the substituent carbon. A radical route also exists.'],
  ['d:fcy','d:cacy','Oxidize formyl','Enzyme comparator','24153300','The formyl carbon becomes a carboxyl carbon.'],
  ['d:fcy','fc','Histone capture','Model','28742335','A reversible imine is a different outcome from further oxidation.'],
  ['d:uv64','d:dewar','Photorearrangement','Review','21209706','A second photon changes connectivity without changing composition.'],
  ['d:hneg','hnedna','Ring opening and capture','Model','12502710','A peptide can trap the exposed aldehyde.'],
  ['d:acrg','acrdna','Ring opening and capture','Model','12502710','Peptide N-terminal capture is distinct from a single-base lesion.'],
  ['r:ceg','r:mgceg','Another methylglyoxal addition','Model','40499652','Double substitution in reaction mixtures is not established cellular burden.'],
  ['r:onepre','r:oneguo','Precursor decomposition','Model','16780360','Sampling time can change the mixture of ethano and etheno products.'],
  ['r:se2ud','r:se2ul','Deselenation branch','Proposed route','35887319','Oxidized intermediates can lose selenium. Not every detected diselenide must pass through this branch.']
].map(([from,to,step,grade,sources,note,carbons])=>({from,to,step,grade,refs:sources.split(' '),note,carbons}));
const historyKeys=[...new Set(historyEdges.flatMap(e=>[e.from,e.to]))];
const laterSteps=k=>historyEdges.filter(e=>e.from===k);
const priorSteps=k=>historyEdges.filter(e=>e.to===k);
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
  let selected=labChoice(params,'id',historyKeys,'fl');
  const choices=historyKeys.map(k=>[k,fieldDomain(k)+' · '+fieldRecord(k).name]);
  const area=$('#workArea');
  area.innerHTML=`<div class="labControls">${labSelect('historyNode','Follow a modification',choices,selected)}
    ${labSelect('historyGrade','Step evidence',[['','All steps'],...[...new Set(historyEdges.map(e=>e.grade))].map(s=>[s,s])],'')}
    <button id="saveHistory">Export path ↓</button><button id="showNotes">All route notes</button></div>
    <div class="twoLab"><div class="labPaper"><small>Transformation tree · select a node</small>
    <div id="carbonChoice">${labSelect('carbonTrack','Follow glucose carbon',Array.from({length:6},(_,i)=>[i+1,'C'+(i+1)]),1)}</div>
    <div id="lineage"></div></div>
    <div id="historyRead" class="labPaper"></div></div>
    <p class="labNote">A tree shows selected chemical possibilities, not their rates or probabilities. Each step has its own evidence. A full sequence on one biological molecule is not implied. The filter selects a step but retains its context. The route notes also include comparisons that cannot be drawn as direct reactions.</p>
    <details class="labPaper"><summary>Browse the original sequences and comparisons</summary><div id="routeNotes"></div></details>`;
  branchLab(params,true,$('#routeNotes'));
  const notes=$('#routeNotes').parentElement;
  $('#showNotes').onclick=()=>{notes.open=true;notes.scrollIntoView();};
  if(downstream.some(([,ids])=>ids.split(' ').includes(params.get('id')))&&!historyKeys.includes(params.get('id'))){
    notes.open=true;
    area.prepend(notes);
  }
  function draw(k){
    selected=k;
    const {root,path}=ancestry(k),edge=path.at(-1),r=fieldRecord(k);
    const labelGroup=root==='schiff',carbon=labelGroup?+$('#carbonTrack').value:0;
    $('#carbonChoice').hidden=!labelGroup;
    $('#historyNode').value=k;
    $('#lineage').innerHTML=historyTree(root,k,carbon);
    $('#historyRead').innerHTML=`<small>${path.length?'Step '+path.length:'Starting mark'} / ${fieldDomain(k)} · product: ${r.level}</small>
      <h2>${r.name}</h2>${edge?`<h3>${edge.step}</h3><p>${edge.note} ${cite(edge.refs)}</p>`:''}
      ${labelGroup?`<p>${scenario('Proposed sugar map')} C${carbon} ${edge&&!edge.carbons.includes(String(carbon))?'leaves with erythronic acid':'remains on this branch'}. Not a position-specific tracer measurement.</p>`:''}
      <p>${r.text||r.change} ${cite(r.refs)}</p>${repairCard(k)}
      <div class="labChips">${fieldLink(k)}${labLink('repair',k)}${labLink('evidence',k)}
      ${labelGroup?jump('Trace reaction',labHref('mechanism',k==='cmlfl'?'cml':'glucosepane')+'&step='+k+'&carbon='+(carbon-1)):''}
      ${shifts.some(s=>s.id===k)?labLink('unknown',k):''}</div>
      <small>${laterSteps(k).length?`${laterSteps(k).length} subsequent branches shown`:'No next step curated here. Not proof of a terminal product.'}</small>`;
    $('#saveHistory').onclick=()=>downloadFile('modification-history.json',JSON.stringify({
      interpretation:'Selected possibilities, not an observed joint history',root,selected:k,glucoseCarbon:carbon||null,path,
      branches:laterSteps(k),fates:[root,...path.map(e=>e.to)].map(id=>({id,fate:fateOf(id)}))
    },null,2),'application/json');
  }
  $('#historyGrade').onchange=e=>{
    const grade=e.target.value;
    const allowed=historyEdges.filter(edge=>!grade||edge.grade===grade).map(edge=>edge.to);
    for(const option of $('#historyNode').options)option.disabled=!!grade&&!allowed.includes(option.value);
    draw(grade&&!allowed.includes(selected)?allowed[0]:selected);
  };
  $('#historyNode').onchange=e=>draw(e.target.value);
  $('#lineage').onclick=e=>{
    const btn=e.target.closest('[data-history]');
    if(!btn)return;
    $('#historyGrade').value='';
    for(const option of $('#historyNode').options)option.disabled=false;
    draw(btn.dataset.history);
  };
  $('#carbonTrack').onchange=()=>draw(selected);
  draw(selected);
}
