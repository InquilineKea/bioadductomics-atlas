const lifeSections={
  lineage:{tree:'Derivative trees',origins:'Reverse genealogy',later:'Secondary chemistry'},
  isomers:{silent:'Mass-invisible changes',stereo:'Stereochemistry'},
  exposome:{sources:'Electrophile routes',recorders:'Blood recorders',dark:'Chemical dark matter',artifacts:'Preparation artifacts'},
  outcomes:{census:'Damage census',effects:'Protein function',recovery:'Repair landscape',access:'Site susceptibility'}
};
function lifeURL(view,options={}){
  const tool=Object.keys(lifeSections).find(k=>Object.hasOwn(lifeSections[k],view));
  return '#studio?'+new URLSearchParams({tool,view,...options});
}
function lifeLab(tool,params){
  const view=labChoice(params,'view',Object.keys(lifeSections[tool]));
  $('#workArea').innerHTML=`<div class="lifeNav" role="navigation" aria-label="Chemical lives">
    ${Object.keys(lifeSections).map((k,i)=>`<a href="${labHref(k)}" ${k===tool?'aria-current="true"':''}>${pad(i+1)} / ${studioTools[k][0]}</a>`).join('')}</div>
    <div class="lifeTabs">${Object.entries(lifeSections[tool]).map(([v,label])=>`<a href="${lifeURL(v)}" ${v===view?'aria-current="page"':''}>${label}</a>`).join('')}</div>
    <div id="lifeBody"></div>`;
  const open={tree:residueTree,origins:lineageMap,later:lineageMap,silent:silentLab,stereo:stereoLab,
    sources:exposureLab,recorders:recorderLab,dark:featureLab,artifacts:artifactLab,
    census:censusLab,effects:effectLab,recovery:recoveryLab,access:accessLab};
  open[view](params,state=>rememberLab(tool,{view,...state}),view);
}
function lifeExport(name,data,ids){
  const sources=Object.fromEntries([...new Set(ids)].map(id=>[id,refs[id]]));
  downloadFile(name+'.json',JSON.stringify({schema:'residua/chemical-lives/1',route:location.hash,...data,sources},null,2),'application/json');
}
const lifeSides={
  K:'(CH₂)₄–NH₂',R:'(CH₂)₃–NH–C(=NH)–NH₂',C:'CH₂–SH',H:'CH₂–imidazole',M:'(CH₂)₂–S–CH₃',
  W:'CH₂–indole',Y:'CH₂–C₆H₄–OH',F:'CH₂–C₆H₅',N:'CH₂–C(O)NH₂',D:'CH₂–COOH',Q:'(CH₂)₂–C(O)NH₂',
  E:'(CH₂)₂–COOH',S:'CH₂–OH',T:'CH(OH)–CH₃',P:'(CH₂)₃ → N',G:'H',A:'CH₃',I:'CH(CH₃)–CH₂–CH₃',
  L:'CH₂–CH(CH₃)₂',V:'CH(CH₃)₂',U:'CH₂–SeH'
};
const lifeResidues=Object.keys(lifeSides);
function derivativeGroups(aa){
  return Object.groupBy(rows.filter(r=>r.target.includes(aa)),r=>r.family);
}
function residueTree(params,save){
  const initial=byId(params.get('id'));
  let aa=labChoice(params,'aa',lifeResidues,lifeResidues.find(a=>initial?.target.includes(a))||'K');
  let id=initial?.target.includes(aa)?initial.id:aa==='K'?'glucosepane':'';
  $('#lifeBody').innerHTML=`<div id="lifeAlphabet" aria-label="Parent residue">${lifeResidues.map(a=>
    `<button data-aa="${a}" title="${long(a)}" aria-label="${long(a)}">${a}</button>`).join('')}</div>
    <div class="twoLab"><div class="labStage treeStage"><div class="stageCaption"><small>01 / Parent residue</small><b id="treeTotal"></b></div>
      <div id="treeBranches"></div><p>Side chain in neutral shorthand. Each leaf counts records, including partners and enzyme comparators, not reaction rates.</p></div>
      <div class="labPaper"><div id="treeSearch" class="labControls"><label>Find a derivative<input type="search" id="treeQuery" placeholder="Name, donor or record ID"></label>
        <button id="treeAll">All families</button></div>
        <label id="treeMatch"><span></span><select id="treeRecords"></select></label>
        <div id="treeEntry" aria-live="polite"></div></div></div>`;
  const query=$('#treeQuery'),list=$('#treeRecords');
  query.value=params.get('q')||'';
  let family=labChoice(params,'family',Object.keys(derivativeGroups(aa)),params.get('family')==='all'?'':byId(id)?.family||'');
  function branches(){
    for(const b of document.querySelectorAll('#lifeAlphabet button'))b.setAttribute('aria-pressed',b.dataset.aa===aa);
    const groups=Object.entries(derivativeGroups(aa)),h=Math.max(300,groups.length*38);
    $('#treeTotal').textContent=Object.values(derivativeGroups(aa)).flat().length+' records';
    const paths=groups.map(([,rs],j)=>{
      const y=h*(j+.5)/groups.length;
      return `<path d="M0 ${h/2} C52 ${h/2} 38 ${y} 100 ${y}" fill="none" stroke="${rs[0].family===family?'#ffce83':'#8fcfc4'}" stroke-width="${rs[0].family===family?3:1.3}"/>`;
    }).join('');
    $('#treeBranches').innerHTML=`<div class="treeRoot"><b>${aa}</b><h3>${long(aa)}</h3><small>${lifeSides[aa]}</small></div>
      <svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>
      <div class="treeLeaves" style="min-height:${h}px">${groups.map(([k,rs])=>
        `<button data-family="${k}" aria-pressed="${k===family}">${families[k][0]} <strong>${rs.length}</strong></button>`).join('')}</div>`;
  }
  function select(){
    id=list.value;
    const r=byId(id),m=r&&recordMass(r)[0];
    save({aa,id,family:family||'all',q:query.value});
    $('#treeEntry').innerHTML=r?`<div ${tone(r.family)}><small>${families[r.family][0]} · ${r.level} · ${targets(r)}</small>
      <h3>${displayName(r)}</h3>${bridgePlates[id]?`<a class="treeBridge" href="${galleryHref(id)}">${bridgeDrawing(id,0,true)}</a>`:
        products[id]?`<div class="treeProduct">${productArt(id)}</div>`:''}<div class="lifeMotif">${r.motif}</div><p>${r.text} ${cite(r.refs)}</p>
      <div class="labChips">${linkTo(id,'Full record')}${m?jump(fmtMass(m.da)+' Da',massHref(m)):''}
        ${lineageEdges().some(e=>e.to===id)?jump('Earlier routes',lifeURL('origins',{id})):''}
        ${laterSteps(id).length?jump('Later products',lifeURL('later',{id})):''}
        ${bridgePlates[id]?jump('Inspect bond',galleryHref(id)):''}
        ${lifeResidues.filter(a=>a!==aa&&r.target.includes(a)).map(a=>`<button data-partner="${a}">View from ${long(a)}</button>`).join('')}</div>
        <small>Parent categories show indexed involvement, not necessarily a direct conversion. ${r.target.includes('!')?'A free amino acid is involved.':''}</small></div>`:
      '<p>No record matches this branch. Try all families or a different residue.</p>';
  }
  function render(){
    branches();
    const terms=normalize(query.value).split(' ');
    const hits=rows.filter((r,i)=>r.target.includes(aa)&&(!family||family===r.family)&&terms.every(t=>searchable[i].includes(t)));
    $('#treeMatch span').textContent=(family?families[family][0]:'All families')+' / '+hits.length+' records';
    list.innerHTML=hits.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('');
    list.disabled=!hits.length;
    if(hits.some(r=>r.id===id))list.value=id;
    select();
  }
  $('#lifeAlphabet').onclick=e=>{
    const a=e.target.closest('[data-aa]')?.dataset.aa;
    if(a){aa=a;family=id=query.value='';render();}
  };
  $('#treeBranches').onclick=e=>{
    const key=e.target.closest('[data-family]')?.dataset.family;
    if(key){family=key;query.value='';render();}
  };
  $('#treeEntry').onclick=e=>{
    const a=e.target.dataset.partner;
    if(a){aa=a;family=byId(id).family;query.value='';render();}
  };
  $('#treeAll').onclick=()=>{family=query.value='';render();};
  query.oninput=render;list.onchange=select;render();
}

// Routes such as CML from lipid oxidation are evidence for an endpoint, not
// another chemical step. Merge their IDs only in this many-parent projection.
const endpointAliases={cmlfl:'cml',oxssg:'ssg'};
const originInputs=[
  ['Glyoxal + lysine','cml','Carbonyl capture','Model','35408807','Free lysine experiment. A final CML assignment alone cannot identify the donor.'],
  ['Oxidizing lipids','cml','Lipid-derived carbonyls','Model','8626637','Oxidizing LDL yielded CML without requiring pre-existing fructoselysine.'],
  ['Myeloperoxidase + serine','cml','Inflammatory oxidation','Cell system','10393704 9022075','Activated neutrophils and a target protein, not an assignment to a patient sample.'],
  ['Glucose + lysine','schiff','Reversible condensation','Review','38942948','Open-chain glucose contributes six carbons.'],
  ['Peroxide + cysteine','soh','Oxygen transfer','Review','24916017','No chlorine intermediate is required for this route.'],
  ['Thiol + disulfide','ssg','Disulfide exchange','Review','24916017 22106817','The initial protein thiol can be reduced before exchange.'],
  ['Cystine','dha','Elimination','Review','24134651 31672919','Phosphate loss is not the only route to a dehydroalanine residue.'],
  ['Lysine + LOX','allysine','Enzyme-directed oxidation','Enzyme comparator','9587142 27876853','Aldehyde production, not closure of the mature bridge.'],
  ['Oxidants + lysine','allysine','Oxidative deamination','Review','31672919','A carbonyl endpoint alone does not identify lysyl oxidase.'],
  ['Asparagine','succi','Cyclization with ammonia loss','Review','3805008 31791064','Hydrolysis can then add 0.984016 Da relative to the starting Asn.'],
  ['Aspartate','succi','Cyclization with water loss','Review','3805008 31791064','Hydrolysis can restore the starting mass while changing connectivity.'],
  ['Methylglyoxal + arginine','mgdh','Cyclic diol formation','Model','34083524','Water loss can make a distinct product.']
].map(([input,to,step,grade,ids,note])=>({input,to,step,grade,refs:ids.split(' '),note}));
function lineageEdges(){
  return [...historyEdges.map(e=>({...e,to:endpointAliases[e.to]||e.to})),...originInputs];
}
function lineagePaths(id,reverse,limit){
  const edges=lineageEdges(),paths=[];
  function walk(key,path){
    const next=edges.filter(e=>reverse?e.to===key:e.from===key);
    if(!key||!next.length||path.length===limit){paths.push(path);return;}
    for(const e of next)walk(reverse?e.from:e.to,[...path,e]);
  }
  walk(endpointAliases[id]||id,[]);
  return paths;
}
function lineageMap(params,save,view){
  const reverse=view==='origins',edges=lineageEdges();
  const ids=[...new Set(edges.map(e=>reverse?e.to:e.from).filter(Boolean))];
  const raw=params.get('id'),start=Object.hasOwn(endpointAliases,raw)?endpointAliases[raw]:raw;
  const selected=ids.includes(start)?start:reverse?'cml':'schiff';
  const depth=labChoice(params,'depth',['1','2','3','4','5','6'],'4');
  $('#lifeBody').innerHTML=`<div class="labControls">
    ${labSelect('routeSeed',reverse?'End product':'Starting mark',ids.map(k=>[k,fieldRecord(k).name]).sort((a,b)=>a[1].localeCompare(b[1])),selected)}
    ${ranges('routeDepth',reverse?'Steps back':'Generations',1,6,+depth)}
    ${labSelect('routePick','Path',[])}<button id="routeSave">Export paths ↓</button></div>
    <div class="lifeSplit"><div class="labStage"><div class="stageCaption"><small>${reverse?'Earlier ← later':'Earlier → later'}</small><b id="routeCount"></b></div>
    <div class="lifePaths" id="routePaths"></div></div><div class="labPaper" id="routeDetail"></div></div>
    <p class="labNote">Each arrow has its own source. Consecutive steps may come from different systems and are not a measured trajectory. Counts are paths in this selection, not likelihoods. A path can end at the depth limit or at the edge of the catalogue.</p>`;
  const seed=$('#routeSeed'),slider=$('#routeDepth'),pick=$('#routePick');
  let paths;
  function inspect(){
    const k=seed.value,path=paths[+pick.value];
    for(const b of document.querySelectorAll('#routePaths button'))b.setAttribute('aria-pressed',b.dataset.pathIndex===pick.value);
    $('#routeDetail').innerHTML=`<small>${reverse?'Endpoint':'Starting mark'} / ${fieldDomain(k)}</small><h3>${fieldRecord(k).name}</h3>
      ${path.map((e,i)=>`<div class="lifeStep"><small>${pad(i+1)} / ${e.grade} ${cite(e.refs)}</small><h4>${e.step}</h4><p>${e.note}</p>
        ${e.from?fieldLink(e.from):e.input} → ${fieldLink(e.to)}</div>`).join('')}
      <div class="labChips">${historyKeys.includes(k)?jump('Full reaction tree',labHref('secondary',k)):''}
      ${path.map(e=>reverse?e.from:e.to).filter(Boolean).map(n=>jump((reverse?'From ':'Trace ')+fieldRecord(n).name,lifeURL(reverse?'later':'origins',{id:n}))).join('')}</div>`;
    save({id:k,depth:slider.value,path:pick.value});
  }
  function draw(which='0'){
    const k=seed.value;
    paths=lineagePaths(k,reverse,+slider.value);
    readRanges();
    $('#routeCount').textContent=paths.length+(paths.length===1?' path':' paths');
    pick.innerHTML=paths.map((p,i)=>`<option value="${i}">${pad(i+1)} · ${esc(p.at(-1).step)}</option>`).join('');
    if(paths.some((_,i)=>String(i)===which))pick.value=which;
    $('#routePaths').innerHTML=paths.map((path,j)=>{
      const stops=[fieldRecord(k).name,...path.map(e=>reverse?(e.input||fieldRecord(e.from).name):fieldRecord(e.to).name)];
      return `<button data-path-index="${j}"><small>${pad(j+1)}</small><span>${stops.map(esc).join(reverse?' <i>←</i> ':' <i>→</i> ')}</span></button>`;
    }).join('');
    inspect();
  }
  $('#routePaths').onclick=e=>{const b=e.target.closest('button');if(b){pick.value=b.dataset.pathIndex;inspect();}};
  seed.onchange=slider.oninput=()=>draw();pick.onchange=inspect;
  $('#routeSave').onclick=()=>lifeExport('chemical-paths',{reverse,seed:seed.value,depth:+slider.value,paths},paths.flat().flatMap(e=>e.refs));
  draw(params.get('path'));
}
