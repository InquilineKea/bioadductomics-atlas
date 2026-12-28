// Each ledger includes the spectators and small products of the net reaction.
// The carbon map is a fragment map, not a set of calculated intermediates.
const earlySugar=[
  ['Open glucose','Lys-NH₂ + O=CH–CHOH–(CHOH)₃–CH₂OH','N lone pair → C1; C1=O π electrons → O.','C6H14N2O2 C6H12O6','schiff'],
  ['Carbinolamine','Lys-NH–CH(OH)–CHOH–(CHOH)₃–CH₂OH','A proton relay neutralizes the tetrahedral adduct. The N–C1 bond now connects the partners.','C12H26N2O8','schiff'],
  ['Schiff base','Lys-N=CH–CHOH–(CHOH)₃–CH₂OH','Protonate the leaving hydroxyl; nitrogen donates into C1 as water departs. Net dehydration.','C12H24N2O7 H2O','schiff'],
  ['Amadori rearrangement','Lys-NH–CH₂–C(=O)–(CHOH)₃–CH₂OH','Proton transfers via an enaminol move the carbonyl to C2. Mass alone cannot distinguish this ketoamine from the imine.','C12H24N2O7 H2O','fl']
];
function acylTransfer(id,name,tail,carbons,donor,product){
  const total=donor+' C6H14N2O2';
  return {name:name+' transfer to lysine',carbons,steps:[
    ['Activated acyl donor',`${tail}–C(=O)–SMe + Lys-NH₂`,'A methyl thioester stands in for the CoA donor. The lysine nitrogen attacks carbonyl C1. Cellular detection does not distinguish enzymatic from spontaneous transfer.',total,id],
    ['Tetrahedral intermediate',`${tail}–C(O⁻)(SMe)–NH₂⁺–Lys`,'The C1–O π bond opens as the C1–N bond forms. The paired charges are a formal drawing, not an isolated intermediate.',total,id],
    ['Amide formation',`${tail}–C(=O)–NH–Lys + MeSH`,'Collapse restores C1=O. The thiol leaves after net proton transfer. Only the acyl chain is retained; the methyl on sulfur is not a donor carbon.',product+' CH4S',id]
  ]};
}
const mechanismPaths={
  cml:{name:'Glucose → fructoselysine → CML',carbons:6,steps:[
    ...earlySugar.map(([t,m,e,f,k])=>[t,m,e,f+' O2',k]),
    ['Oxidative cleavage','Lys-NH–CH₂–COOH + HOOC–(CHOH)₂–CH₂OH','Break C2–C3. C1 and C2 remain on lysine; C3–C6 form erythronic acid. O₂ is a net oxygen equivalent, not an elementary mechanism.','C8H16N2O4 C4H8O5 H2O','cmlfl',2]]},
  glucosepane:{name:'Glucose → glucosepane',carbons:6,steps:[
    ...earlySugar.map(([t,m,e,f,k])=>[t,m,e,f+' C6H14N4O2',k]),
    ['Dideoxyosone','Lys–NH–CH₂–(CHOH)₂–CH₂–C(=O)–CHO','Carbonyl migration and dehydration expose adjacent carbonyls at C5 and C6. The intermediate was detected through a trapped derivative in a protein model.','C12H22N2O6 H2O H2O C6H14N4O2','ddo'],
    ['Arginine capture · net','Lys–[six-carbon core]–Arg','Net loss of two further waters. The chain closes onto the lysine nitrogen and the guanidino group joins the C5–C6 end. This reconstruction assumes retention of the C–C skeleton; a uniformly labelled standard alone cannot assign individual positions.','C18H32N6O6 H2O H2O H2O H2O','glucosepane']]},
  succination:{name:'Fumarate → succinocysteine',carbons:4,steps:[
    ['Michael acceptor','Cys-SH + HOOC–CH=CH–COOH','A base can deprotonate sulfur. Follow the thiolate lone pair to C2. C2 and C3 are equivalent before addition.','C3H7NO2S C4H4O4','succination'],
    ['Conjugate addition','Cys-S–CH(COOH)–CH₂–COOH','π electrons redistribute into the adjacent carboxyl system. Proton transfer at C3 completes the net addition; neither carboxyl leaves.','C7H11NO6S','succination']]},
  acetyl:{name:'Acetyl relay · S → N',carbons:2,steps:[
    ['Activated thioester','CH₃–C(=O)–SMe + Cys-SH + Lys-NH₂','Methyl thioacetate stands in for acetyl-CoA in this balanced example. Number the acyl carbonyl C1. A thiolate attacks C1.','C3H6OS C3H7NO2S C6H14N2O2','sacetyl'],
    ['Transthioesterification','Cys-S–C(=O)–CH₃ + MeSH + Lys-NH₂','Carbonyl re-forms as the leaving thiolate departs and picks up a proton. The cysteine is now S-acetylated.','C5H9NO3S CH4S C6H14N2O2','sacetyl'],
    ['Amide formation','Lys-NH–C(=O)–CH₃ + MeSH + Cys-SH','A nearby amine attacks C1. The tetrahedral intermediate collapses; proton transfer restores the thiol. The acetyl group has moved, not doubled.','C8H16N2O3 CH4S C3H7NO2S','acetyl']]},
  propionyl:acylTransfer('propionyl','Propionyl','CH₃–CH₂',3,'C4H8OS','C9H18N2O3'),
  butyryl:acylTransfer('butyryl','n-Butyryl','CH₃–CH₂–CH₂',4,'C5H10OS','C10H20N2O3'),
  succinyl:{name:'Succinic anhydride → succinyllysine',carbons:4,steps:[
    ['Cyclic anhydride','Succinic anhydride + Lys-NH₂','Start with the activated cyclic intermediate, not free succinate. Either equivalent carbonyl can be attacked. Call the attacked carbon C1.','C4H4O3 C6H14N2O2','succinyl'],
    ['Tetrahedral intermediate','Lys-NH₂⁺–C1(O⁻)–CH₂–CH₂–C4(=O)–O–C1','Nitrogen adds at C1. Both acyl carbons are still connected to the ring oxygen; the oxyanion is a formal intermediate.','C10H18N2O5','succinyl'],
    ['Ring opening','Lys-NH–C(=O)–CH₂–CH₂–COOH','Collapse breaks C1–O of the ring. C4 remains the terminal carboxyl. This is acylation of nitrogen, not fumarate addition to a thiol. The neutral ledger uses the acid form.','C10H18N2O5','succinyl']
  ]},
  ss:{name:'Cysteine → disulfide',carbons:0,steps:[
    ['Two thiols','2 Cys-SH + H₂O₂','One thiolate attacks peroxide oxygen. The O–O bond breaks, followed by proton transfer.','C3H7NO2S C3H7NO2S H2O2','soh'],
    ['Sulfenic intermediate','Cys-SOH + Cys-SH + H₂O','The second thiol can capture electrophilic sulfur. Competing further oxidation is not shown.','C3H7NO3S C3H7NO2S H2O','soh'],
    ['Disulfide','Cys-S–S-Cys + 2 H₂O','A new S–S bond accompanies water loss. This net example does not distinguish interchain from intrachain pairing.','C6H12N2O4S2 H2O H2O','ss']]}
};
// Donor order, zero-based product atom IDs. The last four carbons in the
// CML route leave in erythronic acid; none are mapped to the lysine backbone.
const donorMap={cml:[12,13],glucosepane:[16,15,14,13,12,17],acetyl:[11,12],succination:[12,8,11,14],
  propionyl:[11,12,13],butyryl:[11,10,13,14],succinyl:[13,14,15,16]};
function ledger(formulas){
  return composition(formulas.split(' ')).formula;
}
function provenanceChain(count,selected,cut,linked){
  const x=j=>325+(j-(count-1)/2)*89;
  const connections=Array.from({length:count-1},(_,j)=>cut===j+1?'':line(x(j),j%2?76:45,x(j+1),j%2?45:76,'#7fa49b',4)).join('');
  return svg(650,130,'Tracked donor carbons',connections+Array.from({length:count},(_,j)=>{
    const y=j%2?76:45;
    return dot(x(j),y,24,selected===j?'#eab462':j>=cut?'#afcce5':'#bbdfcf')+
      txt(x(j),y+5,`C${j+1}`,15)+txt(x(j),y+44,selected===j?'¹³C':j>=cut?'Acid':linked?'Retained':'Donor',12);
  }).join(''));
}
// Topological heavy-atom sketches use fixed drawing positions. In contrast to
// the endpoint models these deliberately omit H, stereochemistry and spectators.
function reactiveFragment(id,stage,tracer){
  const {carbons}=mechanismPaths[id];
  const xyz=[],atoms=[],labels=[],bonds=[],colors=[],highlights=[];
  function atom(el,label,x,y,z=0){
    atoms.push(el);labels.push(label);xyz.push([x,y,z]);return atoms.length-1;
  }
  const bond=(a,b,order=1)=>bonds.push([a,b,order]);
  for(let j=0;j<carbons;j++){
    atom('C','C'+(j+1),1.3*j,.75*(j%2));
    if(j)bond(j-1,j,id==='succination'&&stage===0&&j===2?2:1);
    if(j===tracer){colors[j]='#ffa844';highlights.push(j);}
  }
  if(id==='ss'){
    const s=atom('S','Cys S',0,0),other=atom('S','Cys S',3.9,1);
    bond(atom('C','Cβ',-1.5,-.9),s);bond(atom('C','Cβ',5.4,1.9),other);
    const o=atom('O','O',.3,stage?1.56:3.4);
    if(stage)bond(s,o);else bond(o,atom('O','O',1.7,3.4));
  }else if(['propionyl','butyryl','succinyl'].includes(id)){
    const cyclic=id==='succinyl';
    if(cyclic){
      xyz.splice(0,4,[-1.1,0,0],[-.72,-1.35,0],[.72,-1.35,0],[1.1,0,0]);
      const bridge=atom('O','Ring O',0,.86);
      bond(0,bridge);bond(3,bridge);bond(3,atom('O','O',2.28,.32),2);
    }else{
      const s=atom('S','S',-1.5,.86);
      bond(0,s);bond(s,atom('C','Me',-2.95,.1));
    }
    bond(0,atom('O',stage?'O⁻':'O',cyclic?-2.28:0,cyclic?.32:-1.25,stage?-.5:0),stage?1:2);
    const n=atom('N',stage?'Lys N⁺':'Lys N',xyz[0][0],.36,stage?1.42:2.9);
    if(stage)bond(0,n);
  }else if(id==='acetyl'){
    bond(0,atom('O','O',-.12,-1.23),2);
    const s=atom('S',stage?'Cys S':'MeS',-1.55,.88);
    bond(0,s);bond(s,atom('C',stage?'Cβ':'Me',-2.95,-.2));
    atom('N','Lys N',0,2.45,1);
  }else if(id==='succination'){
    for(const j of [0,3]){
      const [x,y]=xyz[j],sign=j===0?-1:1;
      bond(j,atom('O','O',x+sign*1.08,y-sign*.68),2);
      bond(j,atom('O','OH',x,y+sign*1.3));
    }
    atom('S','Cys S',1.3,3.32,.8);
  }else{
    const n=atom('N','Lys N',stage?-1.21:-2.85,stage?.75:1.45,.15);
    if(stage)bond(n,0,stage===2?2:1);
    for(let j=0;j<6;j++){
      if(j===0&&stage>=2||stage===4&&j===3)continue;
      const [x,y]=xyz[j],double=j===0&&!stage||j===1&&stage===3||stage===4&&j>=4;
      bond(j,atom('O',double?'O':'OH',x,y+(j%2?1:-1)*1.24,double?0:(j%3-1)*.6),double?2:1);
    }
  }
  return {atoms,xyz,bonds,labels,colors,highlights,modes:[],schematic:true};
}
function additionArrows(sulfur){
  return svg(440,112,'Nucleophile to carbonyl; pi electrons to oxygen',
    `<defs><marker id="electronHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#b34529"/></marker></defs>`+
    txt(53,80,sulfur?'Cys–S⁻':'Lys–NH₂',18)+txt(221,80,'C1',18)+txt(327,80,'O',18)+line(239,68,309,68)+line(239,77,309,77)+
    `<path d="M99 65Q150 -8 208 62M269 65Q304 3 330 60" stroke="#b34529" stroke-width="3" fill="none" marker-end="url(#electronHead)"/>`+
    txt(220,108,'Proposed electron flow · reactive groups only',13));
}
function mechanismLab(params){
  const id=labChoice(params,'id',Object.keys(mechanismPaths)),path=mechanismPaths[id];
  const steps=path.steps;
  let index=params.get('step')==='product'?steps.length-1:Math.max(0,steps.findLastIndex(s=>s[4]===params.get('step')));
  if(params.has('stage'))index=+labChoice(params,'stage',steps.map((_,i)=>String(i)));
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('routePath','Reaction',Object.entries(mechanismPaths).map(([k,p])=>[k,p.name]),id)}
    ${path.carbons?labSelect('tracer','Label donor carbon',Array.from({length:path.carbons},(_,j)=>[j,'¹³C at C'+(j+1)]),Number(params.get('carbon'))||0):''}</div>
    <div class="flowLine">${steps.map(([t],i)=>`<button data-step="${i}">${pad(i+1)} · ${t}</button>`).join('')}</div>
    <div class="labSplit"><div class="labPaper" id="reactionFrame"></div><div><div class="labStage"><div class="stageCaption"><small id="stageType"></small><b id="fragmentTitle"></b></div>${labCanvas('productView','Rotatable fragment or final isolated product')}</div>
    <p id="fragmentNote"></p>
    <div class="labChips" id="traceLinks"></div></div></div>
    <div class="labControls">${labSelect('atomMap','Inspect a heavy-atom map',Object.entries(transformations).map(([k,[a]])=>[k,molecularNames[a]+' → '+molecularNames[k]]),id)}</div>
    <div id="mapLedger"></div><p class="labNote">Labels are atom indices, not IUPAC locants. The 3D endpoints and matched atoms are not a calculated reaction path. Net ledgers use neutral free molecules (net charge zero on both sides), retain spectators and omit catalytic proton shuttles. No transition state, elementary barrier or site-specific rate is inferred.</p>`;
  const view=moleculeView($('#productView'));
  function draw(){
    const [name,motif,note,formula,key,cut=path.carbons]=steps[index];
    const tag=+($('#tracer')?.value||0),r=byId(key);
    const final=index===steps.length-1;
    const endpoint=donorMap[id]?.[tag];
    rememberLab('mechanism',{id,stage:index,carbon:path.carbons?tag:null});
    const model=final?{...structures[id],highlights:endpoint===undefined?[]:[endpoint]}:reactiveFragment(id,index,tag);
    view.load(model);view.options('ball',final,!final,false);
    $('#stageType').textContent=final?'PM7 · product only':'Diagram · not optimized';
    $('#fragmentTitle').textContent=final?molecularNames[id]:name;
    $('#fragmentNote').textContent=final?(endpoint!==undefined?'Gold ring: donor C'+(tag+1)+' → '+atomCode(model,endpoint)+' in the proposed map.':id==='cml'?'The tracer left with erythronic acid.':'Isolated product.'):'Drag to rotate the heavy-atom sketch. Spectators, most of the side chain and stereochemistry are omitted.';
    $('#traceLinks').innerHTML=(final&&endpoint!==undefined?jump('Hear this ¹³C substitution',labHref('sound',id)+'&label='+endpoint):'')+
      jump('Vibrations','#molecules?id='+id)+labLink('compare',id)+labLink('metabolism',id==='cml'?'cmlfl':id)+
      (shifts.some(s=>s.id===id)?labLink('unknown',id):'')+
      (id==='glucosepane'?labLink('aging','skin')+labLink('clock')+labLink('springs',id):'');
    for(const b of page.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',+b.dataset.step===index);
    $('#reactionFrame').innerHTML=`${scenario('Mechanistic schematic')}<h2>${name}</h2><p class="motive">${motif}</p><p>${note}</p>
      ${!index&&['glucosepane','cml','acetyl','propionyl','butyryl','succinyl'].includes(id)?additionArrows(id==='acetyl'):''}
      ${path.carbons?provenanceChain(path.carbons,tag,cut,index>0)+`<p>Tracer → ${tag>=cut?'erythronic acid':index?'adduct':'original donor'} · replaced ¹²C adds 1.003355 Da. Dots track carbon order, not bond order.</p>`:''}
      <small>Element and charge ledger · neutral totals</small><p>${formula.split(' ').join(' + ')}<br>${ledger(formula)} · ${ledger(formula)===ledger(steps[0][3])?'balanced':'check balance'} · q = 0</p>
      ${reported('Record: '+r.level)} ${linkTo(key)} ${cite(r.refs)}<div class="labChips"><button id="backStep" ${index?'':'disabled'}>Back</button><button id="nextStep">${index===steps.length-1?'Restart':'Next step'} →</button></div>
      ${key==='schiff'?`<p>${calculated('Apparent activation free energy')} ${imineBarrier().toFixed(1)} kJ/mol for albumin imine formation. ${cite(['23891854'])}</p>
        <small>From the mean forward rate at 37 °C, ΔG‡ = RT ln[(kBT/h)/(k₂ × 1 M)] with transmission coefficient 1. This effective value describes the overall model, not the individual arrows, an Arrhenius Eₐ, or an isolated lysine barrier.</small>`:''}${measurementSummary(r)}`;
    $('#nextStep').onclick=()=>{index=(index+1)%steps.length;draw();};
    $('#backStep').onclick=()=>{index--;draw();};
  }
  function mapping(){
    const k=$('#atomMap').value,{a,b,pairs,lost,gained}=alignModels(k);
    const bonds=(model,list)=>list.map(([i,j,o])=>atomCode(model,i)+(o===2?'=':'–')+atomCode(model,j)).join(', ')||'None';
    $('#mapLedger').innerHTML=`<div class="labPaper">${calculated('Aligned endpoints')} <p>${transformations[k][2]}</p>
      <p>Lost / reordered: ${bonds(a,lost)} · Gained / reordered: ${bonds(b,gained)}</p>
      <div class="labChips">${pairs.map(([i,j])=>`<a href="${labHref('compare',k)}&atom=${i}">${atomCode(a,i)} → ${atomCode(b,j)}</a>`).join('')}</div></div>`;
  }
  $('#routePath').onchange=e=>labGo('mechanism',e.target.value);
  $('.flowLine').onclick=e=>{if(e.target.dataset.step!==undefined){index=+e.target.dataset.step;draw();}};
  if($('#tracer'))$('#tracer').onchange=draw;
  $('#atomMap').onchange=mapping;draw();mapping();return ()=>view.dispose();
}
function imineBarrier(){
  const e=experiments.find(r=>r.id==='schiff'),t=e.equilibrium.c+273.15;
  return .008314462618*t*Math.log((1.380649e-23*t/6.62607015e-34)/e.kinetics.on);
}
// The middle column is the potentially reactive species, not a universal direct donor.
const metabolicBranches=[
  ['Glycolysis','Triose phosphates → methylglyoxal','Dicarbonyl and detoxification products','mgh1 cel hemithio midal dgmgo lactyl d:cedg r:ceg'],
  ['Reducing sugars','Glucose','Early capture and downstream chemistry','schiff fl ddo cmlfl glucosepane'],
  ['Glycolysis','1,3-Bisphosphoglycerate','Acyl phosphate','pgk'],
  ['Pentose phosphate','Ribose 5-phosphate','Reducing sugar','r5p'],
  ['Pyruvate & fatty acids','Acetyl-CoA','Activated thioester','sacetyl acetyl'],
  ['TCA cycle','Succinyl-CoA','Activated donor','succinyl h3succ'],
  ['TCA cycle','Fumarate','Direct conjugate addition','succination aco2sc keap2sc'],
  ['TCA branches','cis-Aconitate → itaconate','Derived electrophile','ita'],
  ['TCA branches','2-Oxoglutarate → 2HG','Downstream metabolites','d2hg l2hg'],
  ['Citrate buffer','Light + trace iron','Preparation artifact','acetonyl'],
  ['Fatty acids','Unsaturated acyl groups & lipid breakdown','Distinct routes','crotonyl hne one oxplma'],
  ['Ketogenesis','HMG-CoA / ketone metabolism','Related marks','hmg bhb ccr'],
  ['Branched chains','Isobutyryl- and methylmalonyl-CoA','Activated donors','isobutyryl methylmalonyl mgc mgl'],
  ['One-carbon metabolism','SAM','Methyl transfer','kme1 rme1 lenshis cysme'],
  ['One-carbon metabolism','Formaldehyde','Carbonyl capture','formyl dglys dgcys d:faG d:fagg'],
  ['Methionine cycle','Homocysteine thiolactone','Ring opening','homocys'],
  ['Polyamines','3-Aminopropanal → acrolein','Derived electrophile','polyacr acrma fdp'],
  ['Dopamine','Quinone or DOPAL','Distinct oxidation products','dopamine dopal dcil'],
  ['Serotonin','Serotonin + TGM2','Enzyme comparator','serotonin'],
  ['Tryptophan','Kynurenines → unsaturated products','Free metabolites','kyn nfkcka kyncka'],
  ['Heme chemistry','Protein-bound heme + sulfur','Prosthetic group','sulfheme'],
  ['Vitamins','Ascorbate degradation / PLP / retinal','Different routes','xylonyl lyxonyl plp a2e'],
  ['Nucleotide sugars','UDP-sugar transfer & glycan chemistry','Enzyme comparators','oglc ngly ogly'],
  ['Gut fermentation','SCFAs → activated donors','Indirect supply, not proof of source','propionyl butyryl crotonyl','31992511'],
  ['Bile acids','Cholyl-AMP vs cholyl-CoA','Free amine vs thiol models','mefamp','21491109'],
  ['Drug conjugation','Rearranging glucuronides','Exposure','diclo benox']
];
const downstream=[
  ['Glycation','schiff fl cmlfl','Imine → ketoamine → oxidative cleavage; one route to CML.'],
  ['Sugar bridges','fl ddo glucosepane','Arginine capture after dicarbonyl formation; competing sinks are omitted.','12757388'],
  ['Processing','pentosinane pentosidine','Oxidation can continue during sample preparation.'],
  ['Thiol overoxidation','soh so2 so3','The first oxygen need not commit the site to terminal oxidation.'],
  ['Disulfide damage','ss thiosulfinate oxssg','Oxygen uptake precedes capture by an external thiol.'],
  ['Sulfur','meto meto2','A second oxidation leaves the ordinary sulfoxide repair pathway.'],
  ['Aromatic','diTyr trityr','Dityrosine can be incorporated into a larger coupling product.'],
  ['Catechols','dopa dopa5','Quinone capture at C5; this can also be normal material chemistry.'],
  ['Repeated nitration','nitro nitro2','Second substitution on one ring.'],
  ['Aldehydes','dopal dcil','Oxidative coupling between two pre-existing DOPAL products.'],
  ['Lipid pyrroles','isolg isobi isotri','Increasing assembly size in models, not a unique kinetic sequence.'],
  ['Retinal pigments','a2e cml','Photoreleased dicarbonyls can feed glycoxidation. CML is an example, not assigned to one source.'],
  ['Backbone','succi isoasp','Ring opening reroutes the peptide backbone.'],
  ['Capture','succi isopep','An amine competes with water for the cyclic intermediate.'],
  ['Truncation','cleave glnterm','Example of a newly exposed terminus participating in a later link.'],
  ['Dehydro residues','dha gshdha','Secondary thioether formation, unlike disulfide exchange.'],
  ['Oxidized methyl groups','kme3 kme2 kme1','Enzymatic comparator: JmjC demethylases can oxidize methyl groups. Do not infer a spontaneous route.','29927582'],
  ['Glycan damage','ngly igggal','An installed N-glycan can lose terminal sugars after radical exposure.'],
  ['Sulfur in RNA','r:se2ud r:se2ul','Oxidation of an existing tRNA modification. Reduction and loss of selenium are different outcomes.'],
  ['Mark on a mark','pyrophos','A pre-installed phosphoserine can receive a second phosphate.'],
  ['Lipid adduct maturation','hne hnep','A stable pyrrole may outlast an initial encounter with HNE.'],
  ['Acyl relay','sacetyl acetyl','Transfer rather than independent installation at two sites.'],
  ['DNA oxidation','d:og d:spiro','Further oxidation can disrupt the original base ring system.'],
  ['DNA methyl marks','d:hmcy d:fcy d:cacy','Oxidation ladder starting from 5mC, including regulated enzymatic steps.'],
  ['UV chemistry','d:uv64 d:dewar','Photochemical rearrangement after an initial photoproduct.'],
  ['RNA adducts','r:onepre r:oneguo','Lipid-derived precursor decomposes to an etheno product.']
];
// Grade the relationship to this branch separately from the evidence for
// the product. Detection of an acyl group cannot identify its source pool.
function branchRelation(branch,k){
  const level=fieldRecord(k).level;
  if(level==='Artifact')return 'Preparation artifact';
  if(level==='Enzyme'||branch[0]==='Bile acids')return 'Comparator';
  if(branch[0]==='Gut fermentation')return 'Possible upstream supply';
  if(['lactyl','pgk','acetyl','sacetyl','succinyl','kme1','rme1','cysme','lenshis','hmg','methylmalonyl','isobutyryl','crotonyl'].includes(k))return 'Activated donor';
  if(['schiff','hemithio','r5p','succination','aco2sc','keap2sc','d:faG','d:cedg','r:ceg','ita','homocys','dopamine','dopal','plp'].includes(k))return 'Capture of listed species';
  return 'Downstream or mixed routes';
}
function branchLab(params,secondary=false,area=$('#workArea')){
  const paths=secondary?downstream:metabolicBranches;
  let wanted=params.get('id');
  let index=Math.max(0,paths.findIndex(p=>p[secondary?1:3].split(' ').includes(wanted)));
  const requested=contextBranches.find(b=>b.code===params.get('branch'));
  if(!secondary&&requested)index=contextBranches.indexOf(requested);
  const routes=paths.map((p,i)=>({p,i,ids:p[secondary?1:3].split(' ')}));
  const menu=(id,label,values)=>labSelect(id,label,[['','All'],...[...new Set(values)].sort().map(v=>[v,v])],'');
  const products=routes.flatMap(r=>r.ids);
  area.innerHTML=`<div class="labControls">${searchBox('Search pathways, donors or products')}
    ${menu('routeDomain','Target',products.map(fieldDomain))}
    ${menu('routeEvidence','Product evidence',products.map(k=>fieldRecord(k).level))}
    ${secondary?'':menu('routeRelation','Relationship',routes.flatMap(({p,ids})=>ids.map(k=>branchRelation(p,k))))}
    ${labLink(secondary?'metabolism':'secondary')}${labLink('mechanism')}</div>
    <div class="fieldBrowser"><div class="branchList" id="origins"></div><div id="branchRead"></div></div>`;
  if(!secondary){
    $('#query').value=params.get('q')||'';
    for(const [id,k] of [['routeDomain','domain'],['routeEvidence','level'],['routeRelation','relation']]){
      const el=$('#'+id);el.value=labChoice(params,k,Array.from(el.options,o=>o.value));
    }
  }
  function draw(){
    const domain=$('#routeDomain').value,level=$('#routeEvidence').value,relation=$('#routeRelation')?.value;
    const q=normalize($('#query').value);
    const hits=routes.flatMap(({p,ids,i})=>{
      const matches=ids.filter(k=>(!domain||fieldDomain(k)===domain)&&(!level||fieldRecord(k).level===level)&&
        (!relation||branchRelation(p,k)===relation)&&normalize([p[0],p[1],p[2],k,fieldRecord(k).name].join(' ')).includes(q));
      return matches.length?[{p,i,ids:secondary?ids:matches,matches}]:[];
    });
    if(!hits.some(h=>h.i===index))index=hits[0]?.i;
    $('#origins').innerHTML=hits.map(({p,i})=>`<button data-path="${i}" aria-pressed="${index===i}">${pad(i+1)} / ${p[0]}${secondary?'':`<small>${p[1]}</small>`}</button>`).join('');
    const out=$('#branchRead');
    if(!hits.length){
      if(!secondary)rememberLab('metabolism',{q:$('#query').value,domain,level,relation});
      out.textContent='No matching routes.';return;
    }
    const {p,ids,matches}=hits.find(h=>h.i===index);
    const branch=secondary?null:contextBranches[index];
    const shared=branch?.zones.flatMap((keys,i)=>{
      const examples=keys.filter(k=>ids.includes(k));
      return examples.length?[jump(cellularZones[i][0]+' · '+examples.length,labHref('cell',examples[0])+'&branch='+branch.code)]:[];
    });
    out.innerHTML=`<div class="labPaper"><small>${secondary?'Secondary chemistry':'Metabolic branch'} / ${p[0]}</small>
      <h2>${secondary?p[0]:p[1]}</h2><p>${p[2]} ${p[secondary?3:4]?cite([p[secondary?3:4]]):''}</p>
      ${p[0]==='Bile acids'?'<p>Cholyl-AMP favored free glycine or taurine; the CoA thioester favored GSH or N-acetylcysteine. The drug adenylate below is a comparator, not a cholyl adduct.</p>':''}
      <div class="flowLine">${ids.map((k,i)=>`<button data-route-key="${k}">${secondary?pad(i+1)+' · ':''}${fieldRecord(k).name}</button>`).join('')}</div>
      <p>${secondary?'Filters select whole routes. The complete sequence is retained to avoid implying a shortcut.':'Parallel endpoints, not consecutive steps. A product cannot establish metabolic flux.'}</p>
      ${branch?`<small>${shared.length?'Contexts sharing a visible record · not measured localization':'No cell-map overlap for these records'}</small>
       <div class="labChips">${shared.join('')}${branch.ids.some(k=>!k.includes(':'))?jump('Whole branch in chemical table',labHref('periodic')+'&branch='+branch.code+'&axis=repair'):''}</div>`:''}</div><div class="labPaper" id="branchProduct"></div>`;
    function inspect(k){
      const member=ids.includes(k);
      if(!secondary&&member){
        wanted=k;
        rememberLab('metabolism',{id:k,branch:branch.code,q:$('#query').value,domain,level,relation});
      }
      for(const b of out.querySelectorAll('[data-route-key]'))b.setAttribute('aria-pressed',b.dataset.routeKey===k);
      const mechanism=k==='cmlfl'?'cml':k;
      $('#branchProduct').innerHTML=(secondary?'':`<p>${scenario(member?'Relationship: '+branchRelation(p,k):'Related record outside this selection')}</p>`)+fieldDetail(k)+`<div class="labChips">${labLink('evidence',k)}${labLink('repair',k)}${mechanismPaths[mechanism]?labLink('mechanism',mechanism):''}${historyKeys.includes(k)?jump('Transformation tree',labHref('secondary',k)):''}${forkLink(k)}</div>`;
    }
    out.querySelector('.flowLine').onclick=e=>{if(e.target.dataset.routeKey)inspect(e.target.dataset.routeKey);};
    $('#branchProduct').onclick=e=>{if(e.target.dataset.follow)inspect(e.target.dataset.follow);};
    inspect(matches.includes(wanted)?wanted:matches[0]);
  }
  $('#origins').onclick=e=>{const el=e.target.closest('[data-path]');if(el){index=+el.dataset.path;draw();}};
  area.querySelector('.labControls').oninput=draw;draw();
  const list=$('#origins'),active=list.querySelector('[aria-pressed=true]');
  if(active)list.scrollTop=active.getBoundingClientRect().top-list.getBoundingClientRect().top;
}
