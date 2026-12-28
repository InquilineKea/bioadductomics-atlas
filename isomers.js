// The reference state matters: identical product masses do not imply a
// mass-neutral reaction from the unmodified residue.
const silentCases=[
  ['isoasp','Connectivity','Asp · α peptide','Asp · β peptide','…NH–CH(CH₂COOH)–CO–NH…','…NH–CH(COOH)–CH₂–CO–NH…','The extra backbone carbon comes from the side chain. Starting with Asn instead adds 0.984016 Da on deamidation.','Compare linkage-sensitive fragmentation or matched peptide standards.','asp'],
  ['rasp','Handedness','L-Asp','D-Asp','L center · α linkage','D center · α linkage','A succinimide can racemize before reopening. Connectivity and configuration are independent questions.','Compare stereochemically defined standards; the ordinary b/y mass ladder is insufficient.','asp'],
  ['rser','Handedness','L-Ser','D-Ser','L center · CH₂OH','D center · CH₂OH','The side chain is unchanged. A protein-bound D residue is not a measurement of free D-serine.','Use chiral evidence and check for racemization during workup.','ser'],
  ['proiso','Conformation','trans X–Pro','cis X–Pro','ω ≈ 180°','ω ≈ 0°','Rotation changes neither composition nor connectivity. Either state can be native; this is a folding comparator, not a covalent lesion.','NMR resolved a transient conformer in a barstar variant.'],
  ['ss','Rewiring','Two disulfides','Two different disulfides','A—B     C—D','A—C     B—D','Four cysteines and two S–S bonds on the same set of chains. Forming a new disulfide from two thiols instead loses two hydrogens.','Compare partner-resolved disulfide maps. The letters illustrate hypothetical pairings.'],
  ['sacetyl','Transfer','S-acetylcysteine','N-acetyllysine','Cys–S–Ac  +  Lys–NH₂','Cys–SH  +  Lys–NH–Ac','If both sites are on the same chain, transfer conserves its total acetyl count.','Look for fragments between the two sites and evidence for thioester versus amide chemistry.'],
  ['siamove','Migration','7-O-acetyl sialic acid','9-O-acetyl sialic acid','C7–OAc · C9–OH','C7–OH · C9–OAc','Migration among positions 7, 8 and 9 preserves the acetyl group. The distribution can change during handling.','Check positional standards and whether handling changes the isomer ratio.'],
  ['schiff','Rearrangement','Glucose Schiff base','Amadori product','Lys–N=CH–CH(OH)–R','Lys–NH–CH₂–C(O)–R','Both are one hexose minus water above the original lysine. Zero here refers only to rearrangement.','Reversibility and comparison with a ketoamine standard add information beyond mass.'],
  ['d:uv64','Photochemistry','DNA (6–4) lesion','Dewar isomer','Pyrimidine (6–4) pyrimidone','Rearranged valence isomer','A second photochemical event changes connectivity, not the atom count.','Use lesion-specific structural evidence rather than the mass of the dinucleotide.'],
  ['r:dimroth','Rearrangement','N1-methyladenosine','N6-methyladenosine','m¹A · ring nitrogen','m⁶A · exocyclic nitrogen','Rearrangement during RNA processing can change the apparent modification site.','Compare processing controls and authentic positional standards.']
].map(([key,type,a,b,left,right,meaning,test,stereo])=>({key,type,a,b,left,right,meaning,test,stereo}));
function silentLab(params,save){
  const id=labChoice(params,'id',silentCases.map(c=>c.key));
  $('#lifeBody').innerHTML=`<div class="labControls">${labSelect('silentID','Compare two states',silentCases.map(c=>[c.key,c.a+' → '+c.b]),id)}
    <button id="silentSwap">Swap states</button>${jump('Search zero shifts','#omics?mass=0')}</div>
    <div id="silentRead"></div>`;
  let flip=params.get('flip')==='1';
  function render(){
    const c=silentCases.find(c=>c.key===$('#silentID').value),pair=[[c.a,c.left],[c.b,c.right]];
    if(flip)pair.reverse();
    const product={schiff:'fl',sacetyl:'acetyl','d:uv64':'d:dewar','r:dimroth':'r:m1ar'}[c.key];
    const sources=[...new Set([...fieldRecord(c.key).refs,...product?fieldRecord(product).refs:[]])];
    $('#silentRead').innerHTML=`<div class="labStage"><div class="stageCaption"><small>${c.type} / comparison</small><b>Δ 0.000000 Da</b></div>
      <div class="silentPair">${pair.map(([name,label],i)=>`<div><small>STATE ${i?'B':'A'}</small><h3>${name}</h3><code>${label}</code></div>`).join('<strong>=</strong>')}</div>
      <p>Equal total mass of these states. Swapping the display does not imply a reverse reaction.</p></div>
      <div class="twoLab"><div class="labPaper"><h3>What changed?</h3><p>${c.meaning} ${cite(sources)}</p>
        <div class="labChips">${fieldLink(c.key)}${product?fieldLink(product):''}${c.stereo?jump('Switch configuration',lifeURL('stereo',{id:c.stereo})):''}</div></div>
        <div class="labPaper"><h3>What can distinguish them?</h3><p>${c.test}</p><small>An analytical question, not a claim that the atlas has a matched reference spectrum.</small>
        <div class="labChips">${jump('Compare other equal-mass products',lifeURL('stereo',{id:'met'}))}${labLink('unknown','isoasp')}</div></div></div>`;
    save({id:c.key,flip:flip?1:''});
  }
  $('#silentSwap').onclick=()=>{flip=!flip;render();};
  $('#silentID').onchange=()=>{flip=false;render();};render();
}
const stereoSeries={
  asp:['Aspartyl residues','isoasp rasp','Asp on the same chain','Four combinations arise from two choices: which carbonyl continues the chain, and which way the alpha center faces. The lens study reported both inversion and isomerization.','7852288 3805008'],
  ser:['Serine','rser','L-serine','Changing configuration does not add a group or move a bond. The atlas distinguishes protein-bound D-serine from the free amino acid.','27426990'],
  met:['Methionine sulfoxide','meto','Methionine','Adding one oxygen creates a stereocenter at sulfur. The two sulfoxides have equal mass but different reductase specificity. Another oxygen gives sulfone, not an epimer.','23107776 19231837'],
  hg:['2-Hydroxyglutaryl esters','d2hg l2hg','Unmodified hydroxyl-bearing site','The donor configuration differs. These are donor projections, not a claim of spontaneous inversion or a common target protein. The cellular study tested different sites.','41844803'],
  hyp:['Hydroxyproline positions','hyp3 hyp4','Proline','C3 versus C4 changes the attachment position, not merely the stereochemistry. The archived pucker calculations describe (2S,4R)-4-Hyp only.','19940144 28006962']
};
function stereoState(id,n){
  const right=n%2===1;
  if(id==='hyp')return {label:right?'4-Hyp':'3-Hyp',art:productArt(right?'hyp4':'hyp3'),key:right?'hyp4':'hyp3',legend:'Ring position only; configuration omitted.'};
  if(id==='met'){
    const groups=right?['CH₃','CH₂–CH₂–R']:['R–CH₂–CH₂','CH₃'];
    const art=line(170,74,170,43)+line(155,104,97,143)+line(185,104,243,143)+
      txt(170,33,'O⁻',22)+txt(170,100,'S⁺',26)+txt(76,167,groups[0],19)+txt(264,167,groups[1],19);
    return {key:'meto',label:(right?'R · MsrB':'S · MsrA'),art:svg(340,200,'Sulfur center, lone pair away',art),legend:'View with lone pair away. R in the drawing = peptide remainder.'};
  }
  const beta=id==='asp'&&n>=2,hg=id==='hg';
  const upper=hg||beta?'COOH':'C(O)–NH…',lower=hg?'CH₂–CH₂–COOH':id==='ser'?'CH₂OH':beta?'CH₂–C(O)–NH…':'CH₂–COOH';
  const arm=hg?'OH':'…NH',label=(right?'D':'L')+'-'+(hg?'2HG':id==='ser'?'Ser':beta?'isoAsp':'Asp');
  const art=line(170,44,170,151)+line(106,96,234,96)+dot(170,96,5,'#b45235')+
    txt(170,32,upper,20)+txt(170,178,lower,20)+txt(96,103,right?'H':arm,20,'end')+txt(244,103,right?(hg?'OH':'NH…'):'H',20,'start');
  return {label,art:svg(340,200,label+' Fischer projection',art),key:hg?right?'d2hg':'l2hg':id==='ser'?'rser':right?'rasp':'isoasp',
    legend:'Fischer projection: horizontal bonds toward you, vertical bonds away.'};
}
function stereoLab(params,save){
  const initial=labChoice(params,'id',Object.keys(stereoSeries));
  let n=+labChoice(params,'state',initial==='asp'?['0','1','2','3']:['0','1'],'1');
  $('#lifeBody').innerHTML=`<div class="labControls">${labSelect('stereoID','Molecular family',Object.entries(stereoSeries).map(([k,v])=>[k,v[0]]),initial)}
    <button id="stereoFlip"></button><button id="stereoLink">Switch α / β linkage</button></div><div id="stereoRead"></div>`;
  function render(){
    const id=$('#stereoID').value,[,keys,base,note,refs]=stereoSeries[id],ids=keys.split(' ');
    const state=stereoState(id,n),shift=shifts.find(s=>s.id===state.key);
    $('#stereoLink').hidden=id!=='asp';
    $('#stereoFlip').textContent=id==='hyp'?'Move hydroxyl':'Invert center';
    const options=Array.from({length:id==='asp'?4:2},(_,j)=>stereoState(id,j).label);
    $('#stereoRead').innerHTML=`<div class="twoLab"><div class="labPaper stereoPlate"><small>Structural schematic · not a geometry optimization</small>
      <h2>${state.label}</h2>${state.art}<small>${state.legend}</small>
      <div class="labChips">${options.map((s,j)=>`<button data-isomer="${j}" aria-pressed="${n===j}">${s}</button>`).join('')}</div></div>
      <div class="labPaper"><small>Neutral mass ledger</small><h2>0.000000 Da apart</h2>
      <p>Relative to ${base}: <b>${fmtMass(shift.da)} Da</b> for every option here.</p>
      <p>${note} ${cite([...new Set([...refs.split(' '),...ids.flatMap(k=>byId(k).refs)])])}</p>
      <div class="labChips">${ids.map(k=>fieldLink(k)).join('')}${jump('Mass matches',massHref(shift))}
      ${id==='hyp'?labLink('hyp'):id==='asp'?jump('Lens D58',labHref('proteome','P02489')+'&pos=58'):id==='met'?labLink('repair','meto'):''}</div></div></div>`;
    save({id,state:n});
  }
  $('#stereoID').onchange=()=>{n=1;render();};
  $('#stereoFlip').onclick=()=>{n^=1;render();};
  $('#stereoLink').onclick=()=>{n^=2;render();};
  $('#stereoRead').onclick=e=>{if(e.target.dataset.isomer!=null){n=+e.target.dataset.isomer;render();}};
  render();
}
