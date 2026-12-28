function fieldRecord(key){
  if(key.startsWith('d:'))return lesionById(key.slice(2));
  if(key.startsWith('r:'))return rnaRecords.find(r=>r.id===key.slice(2));
  return byId(key);
}
function fieldDomain(key){
  if(key.startsWith('d:'))return 'DNA';
  if(key.startsWith('r:'))return 'RNA';
  const r=byId(key);
  return r.family==='D'?'DNA–protein':isJunction(r)?'Protein link':'Protein';
}
function fieldLink(key){
  const r=fieldRecord(key);
  if(key.startsWith('d:'))return jump(r.name,'#bases?id='+r.id);
  if(key.startsWith('r:'))return jump(r.name,labHref('rna',r.id));
  return linkTo(key);
}
// Only connect successive products where the chemistry supports a route.
// Co-occurrence in a pathway or a shared elemental formula is not an edge.
const reactionSteps=[
  ['kme1','kme2','Second methyl transfer'],['kme2','kme3','Third methyl transfer'],
  ['rme1','adma','Methylate the same nitrogen'],['rme1','sdma','Methylate the other terminal nitrogen'],
  ['schiff','fl','Amadori rearrangement'],['fl','cmlfl','Oxidative cleavage'],
  ['fl','ddo','Sugar rearrangement and dehydration'],
  ['ddo','glucosepane','Arginine capture and cyclization'],
  ['soh','so2','Further oxidation'],['so2','so3','Further oxidation'],
  ['soh','ss','Thiol capture'],['ss','thiosulfinate','Oxygen incorporation'],
  ['thiosulfinate','oxssg','Glutathione capture'],['meto','meto2','Further oxidation'],
  ['diTyr','trityr','Additional tyrosyl coupling'],['dopal','dcil','Oxidative coupling'],
  ['succi','isoasp','Ring opening'],['succi','rasp','Racemization and reopening'],
  ['d:og','d:gh','Further oxidation and fragmentation'],['d:og','d:spiro','Further oxidation and rearrangement'],
  ['d:oa','d:oag','Oxidation and opposite-strand capture'],['d:oa','d:oaa','Oxidation and opposite-strand capture'],
  ['d:hneg','hnedna','Ring opening and peptide capture'],['d:acrg','acrdna','Ring opening and peptide capture'],
  ['r:onepre','r:oneguo','Decomposition to the etheno product']
];
function fieldDetail(key){
  const r=fieldRecord(key),model=structures[r.id]?r.id:'';
  const sources=pathways.filter(p=>p.links.includes(key));
  const steps=reactionSteps.filter(([a,b])=>key===a||key===b);
  return `<small>${fieldDomain(key)} / ${r.level}</small><h3>${r.name}</h3>
   <p>${r.text||r.change} ${cite(r.refs)}</p>
   <div class="labChips">${fieldLink(key)}${model?jump('3D model','#molecules?id='+model):''}
   ${transformations[r.id]?jump('Compare',labHref('compare',r.id)):''}
   ${sources.length>1?sources.map(p=>jump(p.name,labHref('network',p.id))).join(''):''}</div>
   ${steps.length?`<small>Follow a possible sequence</small>${steps.map(([a,b,label])=>{
     const other=key===a?b:a;
     return `<div class="labChips"><button data-follow="${other}">${key===a?'Next':'Prior'} · ${fieldRecord(other).name}</button></div><p>${label} ${cite([fieldRecord(b).refs[0]])}</p>`;
   }).join('')}`:''}`;
}
function labRelated(id){
  const key=lesionById(id)?'d:'+id:id;
  return `<div class="labChips">${fieldRecord(key)?fieldLink(key):''}${pathways.filter(p=>p.links.includes(key)||p.id===id).map(p=>jump(p.name+' map',labHref('network',p.id))).join('')}</div>`;
}
function networkLab(params){
  const id=labChoice(params,'id',pathways.map(p=>p.id)),path=pathways.find(p=>p.id===id);
  let selected=labChoice(params,'node',path.links);
  const options=arr=>[['','All'],...Array.from(new Set(arr),x=>[x,x])];
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('precursor','Origin',pathways.map(p=>[p.id,p.name]),id)}
    ${labSelect('branch','Target',options(path.links.map(fieldDomain)))}
    ${labSelect('edgeProof','Evidence',options(path.links.map(k=>fieldRecord(k).level)))}
    <label>Zoom <input type="range" id="webZoom" min="80" max="180" value="100"></label></div>
    <div class="labSplit"><div class="labPaper mapPaper"><div id="web" tabindex="0" aria-label="Scrollable reaction map"></div></div>
    <div><div class="labPaper" id="edgeDetail" aria-live="polite"></div>
    <p class="labNote">${path.mechanism}. Branches group related chemistry, including multi-step pathways, rather than elementary reactions. Select an endpoint for its evidence. Rows are not ordered by yield.</p>
    <div class="labChips">${structures[id]?jump('Inspect precursor','#molecules?id='+id):''}${kineticSystems.some(s=>s.id===id)?jump('Simulate',labHref('kinetics',id)):''}</div></div></div>
    <div class="sectionHead"><h3>Change the starting point</h3></div><div class="labChips">${pathways.map(p=>`<a href="${labHref('network',p.id)}" ${p===path?'aria-current="true"':''}>${p.name} · ${p.links.length}</a>`).join('')}</div>`;
  function draw(){
    const keys=path.links.filter(k=>(!$('#branch').value||fieldDomain(k)===$('#branch').value)&&(!$('#edgeProof').value||fieldRecord(k).level===$('#edgeProof').value));
    const groups=[...new Set(keys.map(fieldDomain))];
    const height=Math.max(225,keys.length*54+24),mid=height/2;
    let pos=12,curves='',nodes='';
    const curve=(x,y,a,b)=>`<path d="M${x} ${y} C${x+47} ${y} ${a-47} ${b} ${a} ${b}" fill="none" stroke="currentColor" stroke-width="1.9"/>`;
    for(const [i,label] of groups.entries()){
      const children=keys.filter(k=>fieldDomain(k)===label),y=pos+children.length*27;
      const tone=['#147564','#b84b2a','#47779a','#916225','#69682e'][i];
      curves+=`<g style="color:${tone}">${curve(142,mid,207,y)}`;
      nodes+=`<b class="webTarget" style="top:${y-17}px;color:${tone}">${label}</b>`;
      for(const k of children){
        const r=fieldRecord(k);
        curves+=curve(319,y,380,pos+27);
        nodes+=`<button data-node="${k}" style="top:${pos+4}px;--edge:${tone}" title="${esc(r.name)}">${r.name}</button>`;
        pos+=54;
      }
      curves+='</g>';
    }
    $('#web').innerHTML=keys.length?`<div id="webInner" style="height:${height}px;zoom:${$('#webZoom').value}%">${svg(680,height,path.name,curves)}<strong style="top:${mid}px">${path.name}</strong>${nodes}</div>`:'<p>No endpoints match both filters. Try All.</p>';
    $('#web').scrollTo(0,0);
    function inspect(el){
      for(const b of $('#web').querySelectorAll('button'))b.setAttribute('aria-pressed',el===b);
      if(el){
        selected=el.dataset.node;
        history.replaceState(null,'',labHref('network',id)+'&node='+encodeURIComponent(selected));
      }
      $('#edgeDetail').innerHTML=el?fieldDetail(el.dataset.node):'No matching endpoint.';
    }
    $('#web').onclick=e=>{if(e.target.dataset.node)inspect(e.target);};
    const active=$(`#web [data-node="${selected}"]`)||$('#web button');
    inspect(active);
    if(active){
      const web=$('#web'),offset=active.getBoundingClientRect().top-web.getBoundingClientRect().top;
      if(offset>web.clientHeight-55)web.scrollTop=offset-web.clientHeight/2;
    }
  }
  $('#edgeDetail').onclick=e=>{
    if(!e.target.dataset.follow)return;
    selected=e.target.dataset.follow;
    $('#branch').value=$('#edgeProof').value='';draw();
  };
  $('#webZoom').oninput=e=>{if($('#webInner'))$('#webInner').style.zoom=e.target.value+'%';};
  $('#precursor').onchange=e=>labGo('network',e.target.value);
  $('#edgeProof').onchange=$('#branch').onchange=draw;draw();
}
const tissueMap={Brain:[119,34],'Eye lens':[148,50],Heart:[143,141],Arteries:[114,184],Kidney:[95,227],Skin:[47,245],Cartilage:[149,420]};
function anatomy(selected){
  const outline='M124 13 C91 12 88 51 105 69 L104 85 Q69 92 62 111 L36 227 L25 294 Q37 313 46 289 L75 170 L88 224 Q68 276 81 311 L91 408 L93 493 L79 513 Q74 525 106 520 L118 488 L123 326 L127 326 L132 488 L144 520 Q176 525 171 513 L157 493 L159 408 L169 311 Q182 276 162 224 L175 170 L204 289 Q213 313 225 294 L214 227 L188 111 Q181 92 146 85 L145 69 C162 51 159 12 124 13Z';
  return svg(358,536,'Select an anatomical region',`<defs><pattern id="hatchBody" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path stroke="#89b2a8" stroke-width="1.4" d="M0 0V6"/></pattern></defs>
    <path d="${outline}" fill="#deeee3" stroke="#578579" stroke-width="1.2"/><path d="${outline}" fill="url(#hatchBody)"/>
    <path d="M126 90V295 M126 110L91 135 M126 110L159 135 M126 295L100 411 M126 295L148 411" stroke="#608b7e" stroke-width="3" fill="none"/>
    ${Object.entries(tissueMap).map(([name,[x,y]],i)=>{
      const active=name===selected,y2=38+i*69,color=active?'#b94024':'#185b52';
      return `<a href="${labHref('aging',tissueStudies.find(t=>t.tissue===name).id)}" aria-label="${name}"><path d="M${x} ${y} L217 ${y2} H234" stroke="${color}" fill="none"/>${dot(x,y,active?11:6,color)}<rect x="229" y="${y2-15}" width="119" height="30" rx="5" fill="${active?'#ffe1c8':'#faf9f3'}"/><text x="238" y="${y2+6}" fill="${color}" font-size="16" font-weight="600">${name}</text></a>`;
    }).join('')}`);
}
function tissueBars(t){
  const max=Math.max(...t.values.map(row=>row[1]));
  return `<div class="tissueChart"><small>${t.context} · ${t.unit}</small>${t.values.map(([label,n,err])=>
    `<div><span>${label}</span><b>${n}${err?' ± '+err:''}</b><i><i style="width:${100*n/max}%"></i></i></div>`).join('')}</div>`;
}
function agingLab(params){
  const id=labChoice(params,'id',tissueStudies.map(t=>t.id)),t=tissueStudies.find(t=>t.id===id);
  $('#workArea').innerHTML=`<div class="bodyGrid"><div class="anatomy">${anatomy(t.tissue)}</div>
    <div class="labPaper"><div class="labControls">${labSelect('tissueChoice','Study',tissueStudies.map(d=>[d.id,d.tissue+' · '+d.name]),id)}</div>
    <small>${t.species} / ${t.tissue}</small><h2>${t.name}</h2>${tissueBars(t)}
    <p>${t.note} ${cite(t.refs)}</p><div class="labChips">${t.links.map(fieldLink).join('')}</div>
    ${residenceModels.some(([, ,key])=>key===t.id)?jump('Explore synthesis cohorts',labHref('clock',t.id)):''}
    <div class="labChips">${tissueStudies.filter(d=>d.tissue===t.tissue&&d!==t).map(d=>jump(d.name,labHref('aging',d.id))).join('')}</div>
    <p class="labNote">Each panel uses its own units. Age contrasts, clinical groups, estimated turnover and relative staining are different kinds of evidence. The map locates samples; it does not assign risk.</p>
    ${t.refs.map(k=>formatted(refs[k],true)).join('')}</div></div>`;
  $('#tissueChoice').onchange=e=>labGo('aging',e.target.value);
}
function rnaPlate(r){
  const strand=(y,label,product)=>`<path d="M32 ${y} Q130 ${y-27} 217 ${y} T410 ${y}" fill="none" stroke="#739f91" stroke-width="3"/>
    ${[55,119,217,315,383].map((x,i)=>dot(x,y+(i<2?-9:i>2?9:0),i===2?26:10,i===2?(product?'#b74829':'#126a5a'):'#aacaba')).join('')}
    <rect x="151" y="${y-20}" width="132" height="40" rx="20" fill="${product?'#b74829':'#126a5a'}"/>
    <text x="217" y="${y+6}" text-anchor="middle" font-size="19" fill="white">${label}</text>`;
  return svg(440,180,r.name,strand(40,r.site,false)+line(217,71,217,99,'#3c726b')+`<path fill="#3c726b" d="M211 96h12l-6 9z"/>`+strand(139,r.product,true));
}
function rnaLab(params){
  const items=key=>[['','All'],...Array.from(new Set(rnaRecords.map(r=>r[key])),v=>[v,v])];
  let id=labChoice(params,'id',rnaRecords.map(r=>r.id));
  $('#workArea').innerHTML=`<div class="labControls">${searchBox('Search RNA chemistry')}${labSelect('rnaContext','RNA',items('context'))}${labSelect('rnaRoute','Route',items('route'))}${labSelect('rnaEvidence','Evidence',items('level'))}<button id="rnaReset">Reset</button></div>
    <div class="fieldBrowser"><div id="rnaChoices"></div><div id="rnaDetail" class="labPaper"></div></div>`;
  function update(){
    const q=normalize($('#query').value);
    const items=rnaRecords.filter(r=>[['context','#rnaContext'],['route','#rnaRoute'],['level','#rnaEvidence']].every(([k,s])=>!$(s).value||r[k]===$(s).value)&&normalize(Object.values(r).join(' ')).includes(q));
    const r=items.find(t=>t.id===id)||items[0];
    $('#rnaChoices').innerHTML=`<small>${items.length} of ${rnaRecords.length} entries</small>`+items.map(t=>`<button data-rna="${t.id}" aria-pressed="${t===r}">${t.name}<small>${t.context} / ${t.route}</small></button>`).join('');
    if(!r){$('#rnaDetail').textContent='No matching RNA records. Reset the filters or broaden your search.';return;}
    id=r.id;
    const selected=$('#rnaChoices [aria-pressed=true]'),box=$('#rnaChoices');
    const offset=selected.getBoundingClientRect().top-box.getBoundingClientRect().top;
    if(offset<0||offset+selected.offsetHeight>box.clientHeight)box.scrollTop+=offset-box.clientHeight/2;
    const other=rnaRecords.filter(x=>x!==r&&(x.route===r.route||x.product===r.product)).sort((a,b)=>Number(b.product===r.product)-Number(a.product===r.product)).slice(0,4);
    $('#rnaDetail').innerHTML=`<small>${r.context} · ${r.route} / ${r.level}</small><h2>${r.name}</h2><div class="rnaSketch">${rnaPlate(r)}<small>Unit change · schematic, not a bond map</small></div>
      <h3>What changes</h3><p>${r.change}</p><h3>What follows</h3><p>${r.fate} ${cite(r.refs)}</p>
      <div class="labChips">${r.dna?jump('DNA comparison','#bases?id='+r.dna):''}${structures[r.dna]?jump('Free base in 3D','#molecules?id='+r.dna):''}${pathways.filter(p=>p.links.includes('r:'+id)).map(p=>jump('Reaction map',labHref('network',p.id))).join('')}</div>
      ${other.length?`<small>Compare contexts</small><div class="labChips">${other.map(t=>`<button data-related-rna="${t.id}">${t.name}</button>`).join('')}</div>`:''}
      <p class="labNote">${levelKey[r.level]} 23S locations use E. coli numbering. RNA uses ribose, not deoxyribose; a DNA comparison is not a shared repair assignment.</p>
      ${r.refs.map(k=>formatted(refs[k],true)).join('')}`;
    history.replaceState(null,'',labHref('rna',id));
  }
  $('#workArea .labControls').oninput=update;
  $('#rnaChoices').onclick=e=>{
    const b=e.target.closest('[data-rna]');if(!b)return;
    const top=$('#rnaChoices').scrollTop;
    id=b.dataset.rna;update();$('#rnaChoices').scrollTop=top;
  };
  function clear(){for(const f of page.querySelectorAll('.labControls input,.labControls select'))f.value='';update();}
  $('#rnaReset').onclick=clear;
  $('#rnaDetail').onclick=e=>{if(e.target.dataset.relatedRna){id=e.target.dataset.relatedRna;clear();}};
  update();
}
const rareFamilies={
  'Sulfur and selenium':'thiosulfinate crphsa oxssg dhmet persulfide polys sulfenamide nos sonos sec ses',
  'Aromatic coupling':'isodityr trityr pulcher trpooh tyrooh dioia diTyr diTrp tyrtrp dopa5 dopa2',
  'Unusual carbonyls':'nfkcka kyncka kyn xylonyl lyxonyl k2p mica midal dopal dcil',
  'Cofactors and probes':'sulfheme plp 4pm tg2 serotonin mefamp benox diclo',
  'Metabolic relays':'dhagly polyacr sacetyl a2e ceroid r5p',
  'Backbone rearrangements':'rasp isoasp proiso rser gln glnlys glnterm aspterm cysdha'
};
function rareLab(){
  $('#workArea').innerHTML=`<div class="labControls">${searchBox('Search rare cases')}${labSelect('uncommon','Collection',[['','All groups'],...Object.keys(rareFamilies).map(k=>[k,k])])}<span id="rareCount"></span></div><div class="records" id="rareList"></div>`;
  function update(){
    const group=$('#uncommon').value,q=normalize($('#query').value);
    const list=(rareFamilies[group]||Object.values(rareFamilies).join(' ')).split(' ').map(byId).filter(r=>normalize([r.name,r.text,r.driver,r.level].join(' ')).includes(q));
    $('#rareCount').textContent=list.length+' cases';$('#rareList').innerHTML=list.map(card).join('');
  }
  $('#workArea .labControls').oninput=update;update();
}
