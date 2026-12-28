function responsePlot(response,active){
  const top=response.ranked.slice(0,6);
  return svg(554,228,'Share of axial compliance, ranked by contribution',top.map(({mode,cm,share},i)=>{
    const y=22+34*i;
    return `<g data-pull-mode="${mode}" class="graphNode"><title>Mode ${mode} · ${cm.toFixed(2)} cm⁻¹</title>`+
      txt(4,y+5,'#'+mode,15,'start')+txt(145,y+5,cm.toFixed(2),15,'end')+
      line(161,y,461,y,'#d8e6dc',16)+line(161,y,161+300*share,y,mode===active?'#b94f20':'#137467',16)+
      txt(550,y+5,percent(share),15,'end')+'</g>';
  }).join('')+txt(277,222,'Mode · cm⁻¹ · share of compliance',14));
}
function anchorComparison(print=false){
  return finiteTable(['Isolated model','Cα pair','Å','N/m','Top mode','Share'],Object.entries(forceAnchors).map(([key,[a,b]])=>{
    const result=pairResponse(structures[key],a-1,b-1),first=result.ranked[0],name=molecularNames[key];
    return [print?name:jump(name,labHref('force',key)),`C${a} / C${b}`,result.distance.toFixed(2),result.stiffness.toFixed(2),
      `#${first.mode} · ${first.cm.toFixed(2)} cm⁻¹`,percent(first.share)];
  }));
}
function forceLab(params){
  const id=labChoice(params,'id',modelIds,'glucosepane'),native=structures[id],anchors=forceAnchors[id];
  const endpointOptions=native.atoms.map((_,i)=>[i,atomCode(native,i)]);
  const start=anchors?anchors.map(k=>k-1):native.bonds[0].slice(0,2);
  const isotopes=[...new Set(native.atoms)].filter(el=>heavyMass[el]);
  $('#workArea').innerHTML=`<div class="labControls">
    ${labSelect('forceModel','Isolated model',labOptions(modelIds),id)}
    ${labSelect('pullA','Pull from',endpointOptions,start[0])}${labSelect('pullB','Pull to',endpointOptions,start[1])}
    ${labSelect('pullLabel','Mass substitution',[['','As supplied'],...isotopes.map(el=>[el,'All '+el+' → '+Math.round(heavyMass[el])+el])],'')}
    <button id="pullDefault">${anchors?'Cα pair':'First bond'}</button>${id==='ss'?'<button id="sulfurPair">S–S bond</button>':''}
    <button id="pullSave">Analysis JSON ↓</button><button id="pullPlotSave">Figure SVG ↓</button></div>
    <details class="labPaper" id="forceImport"><summary>Compare a local ORCA Hessian with PM7</summary>
      <p>Use an optimized, unconstrained minimum in exactly the selected model’s atom order, including hydrogens. The importer checks elements and approximate connectivity, not the stereochemistry, atom identity within equivalent groups, charge, convergence or method.</p>
      <div class="labControls"><label>Full Cartesian .hess · up to 8 MiB<input id="forceFile" type="file" accept=".hess,.txt"></label>
        <label>Method and version · optional<input id="forceMethod" type="text" maxlength="160" placeholder="As recorded in your job"></label>
        <button id="forceRestore" disabled>Restore PM7</button>${jump('Prepare ORCA input',labHref('bench',id)+'&input=1')}</div>
      <p id="forceStatus" role="status">Local only. Nothing is uploaded. Changing molecules or leaving this tool clears the import.</p>
      <small>Raw $hessian in Eₕ/bohr² and $atoms in u and bohr. The atlas mass-weights the matrix and projects out six rigid motions before diagonalizing it. It does not read scaled peaks or reuse PM7 motion for a new frequency. ${outbound('https://www.faccts.de/docs/orca/6.1/manual/contents/spectroscopyproperties/vibrations.html','ORCA manual')}</small></details>
    <div class="labSplit"><div><div class="labStage" id="forceStage">
      <div class="stageCaption"><small id="forceOrigin"></small><b>${molecularNames[id]}</b></div>
      ${labCanvas('forceView','Atoms under a virtual pair load')}<p id="forceCaption"></p>${modeStrip()}</div>
      <div class="labControls"><button id="forcePlay">Animate</button><button id="leadingMode">Top contributor</button><span id="pullSelected"></span></div>
      ${soundControls()}<div id="forceMatch"></div></div>
      <div class="labPaper">${calculated('Harmonic response')}<h2 id="forceValue"></h2>
        <p id="forceMeaning"></p><h3>Which motions let it stretch?</h3>
        <div id="forcePlot" class="scienceFigure"></div><div id="pullChoices" class="labChips"></div>
        <small id="forceSoft"></small></div></div>
    <div class="labSplit" id="pullExperiment"><div class="labStage">
      <div class="stageCaption"><small>Static response · all modes</small><b id="loadTitle"></b></div>
      ${labCanvas('loadedView','Relaxed displacement under the selected pair load')}
      <p id="loadScale"></p></div><div class="labPaper">
      ${calculated('Linear elastic limit')}<h3>Pull the two gold anchors</h3>
      ${ranges('extensionPm','Axial extension (pm)',-2,2,1,.05)}
      <div id="pullCurve"></div><div id="loadRead"></div>
      <small>Positive = tension. Signed bond changes are first-order projections in the resting geometry. No rupture, nonlinear stiffening or frequency shift is modeled.</small>
    </div></div>
    <div class="labChips">${id==='glucosepane'?jump('Hydrated glucosepane · DFT and MP2',labHref('bench',id)):''}
      ${springChemistry.includes(id)?labLink('springs',id):''}${jump('Triple helix · 6VZX',labHref('tour','6VZX')+'&scene=3')}
      <span id="forcePiano"></span>${jump('ORCA input',labHref('bench',id)+'&input=1')}</div>
    <div class="labPaper"><h3>Six crosslinks · the same Cα loading rule</h3>${anchorComparison()}
      <small>Fixed PM7 reference comparison. Each row uses one isolated conformer. The two α carbons stand in for backbone attachment sites. They are not the two atoms of the new covalent bond.</small></div>
    <p class="labNote">Compliance is the change in separation per unit of equal and opposite axial force, summed over positive vibrations. Each term is the squared projection of the relative Cartesian displacement divided by angular frequency squared. Its reciprocal is the effective small-displacement stiffness. A low frequency can dominate this sum without producing a strong IR peak. These are not rupture forces, fiber moduli or calibrated network springs. The animation exaggerates one mode, not the static deformation. ${soundNote}</p>`;
  const input=$('#forceFile'),status=$('#forceStatus'),massChoice=$('#pullLabel'),range=$('#modeStrip0 input');
  const pair=[$('#pullA'),$('#pullB')];
  let base=native,model=native,source,comparison,response,current,serial=0,next=0;
  const view=moleculeView($('#forceView'),indices=>{
    if(!indices.length)return;
    const index=indices.at(-1);
    if(index===+pair[1-next].value)next=1-next;
    pair[next].value=index;endpoints(next);next=1-next;
  });
  const player=modePlayer([view],playing=>$('#forcePlay').textContent=playing?'Pause':'Animate');
  const loaded=moleculeView($('#loadedView')),extension=$('#extensionPm');
  if(params.has('pm')&&Number.isFinite(+params.get('pm')))extension.value=params.get('pm');
  function pull(){
    const pm=+extension.value,load=staticPull(model,response,pm);
    extension.parentElement.querySelector('output').value=pm;
    const magnify=Math.min(35,25*response.compliance/Math.max(...response.relaxed.map(vNorm)));
    loaded.displace(load.displacementPm.map(p=>vScale(p,magnify/100)));
    $('#loadTitle').textContent=pair.map(el=>atomCode(model,+el.value)).join(' / ');
    $('#loadScale').textContent=`Motion ×${displayNumber(magnify)} for visibility · numbers use true scale`;
    $('#pullCurve').innerHTML=svg(440,148,'Force and stored energy versus displacement',
      line(15,77,191,77,'#a3bdb5',1)+line(103,32,103,122,'#a3bdb5',1)+
      line(249,122,425,122,'#a3bdb5',1)+line(337,32,337,122,'#a3bdb5',1)+
      line(15,122,191,32,'#138375',3)+`<path d="M249 32Q337 212 425 32" fill="none" stroke="#b3562d" stroke-width="3"/>`+
      dot(103+pm*44,77-pm*22.5,6,'#126456')+dot(337+pm*44,122-22.5*pm**2,6,'#a9331b')+
      txt(103,18,displayNumber(load.forcePn)+' pN',15)+txt(337,18,displayNumber(load.energyKJmol)+' kJ/mol',15)+
      [103,337].map(x=>txt(x-88,141,'−2',12)+txt(x,141,'0 pm',12)+txt(x+88,141,'+2',12)).join(''));
    $('#loadRead').innerHTML=finiteTable(['Largest bond changes','Δ length (pm)'],load.bonds.slice(0,4).map(({atoms,changePm})=>
      [atoms.map(j=>atomCode(model,j-1)).join(' – '),displayNumber(changePm)]));
    remember();
  }
  function remember(){
    if(!source)rememberLab('force',{id,a:+pair[0].value+1,b:+pair[1].value+1,mode:current,pm:extension.value,isotope:massChoice.value,import:params.get('import')});
  }
  extension.oninput=pull;
  function choose(number){
    current=number;
    player.select(selectedMode(model,number-1));
    $('#pullSelected').textContent=percent(response.modes[number-1].share)+' of compliance';
    $('#forcePlot').innerHTML=responsePlot(response,number);
    $('#pullChoices').innerHTML=response.ranked.slice(0,6).map(({mode})=>
      `<button data-pull-mode="${mode}" aria-pressed="${mode===number}">#${mode}</button>`).join('');
    const match=comparison?.matches.find(r=>r.active===number);
    $('#forceMatch').innerHTML=match?`<p>PM7 #${match.pm7} → active #${number} · ${match.difference.toFixed(2)} cm⁻¹ difference · |overlap| ${Math.abs(match.overlap).toFixed(3)}</p>
      <small>Global assignment on all aligned Cartesian motions · RMSD ${comparison.rms.toFixed(3)} Å. Low overlap or mode mixing can make a pairing unreliable. This is not a measured error.</small>`:'';
    $('#forcePiano').innerHTML=source?'':jump('Piano · this mode',labHref('sound',id)+'&mode='+number+'&labels='+labelled().join(','));
    remember();
  }
  function endpoints(changed,number){
    if(pair[0].value===pair[1].value)pair[1-changed].value=(+pair[changed].value+1)%model.atoms.length;
    const [a,b]=pair.map(el=>+el.value);
    response=pairResponse(model,a,b);
    view.load({...model,highlights:[a,b]},true);
    loaded.load({...model,highlights:[a,b]},true);
    $('#forceOrigin').textContent=(source?'Local Hessian':'PM7 · OpenMOPAC')+(massChoice.value?' · isotope model':'');
    $('#forceCaption').textContent=`${atomCode(model,a)} ↔ ${atomCode(model,b)} · ${response.distance.toFixed(3)} Å at rest · pick atoms to change the pair`;
    $('#forceValue').textContent=response.stiffness.toPrecision(4)+' N/m';
    $('#forceMeaning').textContent=`A 1 pN axial load would change this separation by ${response.compliance.toPrecision(3)} pm in the linear model.`;
    const soft=response.modes.reduce((s,row)=>s+(row.cm<50?row.share:0),0);
    $('#forceSoft').textContent=`Modes below 50 cm⁻¹ account for ${percent(soft)}. The larger this share, the more the estimate depends on the softest motions.`;
    choose(number||response.ranked[0].mode);
    pull();
  }
  function labelled(){
    return base.atoms.flatMap((el,i)=>el===massChoice.value?[i]:[]);
  }
  function refresh(){
    const prior=comparison?.matches.find(r=>r.active===current)?.pm7||current;
    model=massChoice.value?isotopeModel(base,new Set(labelled())):base;
    comparison=model===native?null:compareForceModes(native,model);
    endpoints(0,comparison?comparison.matches[prior-1].active:prior);
  }
  function metadata(){
    return {schema:graphSchema,id,source:source?{...source,methodAsEntered:$('#forceMethod').value.trim()||null}:
      {method:methodText,version:'23.2.0',cids:native.cids},isotopeElement:massChoice.value||null,
      atomPairOneBased:pair.map(el=>+el.value+1),selectedModeOneBased:current,distanceAngstrom:response.distance,
      complianceMetresPerNewton:response.compliance,stiffnessNewtonsPerMetre:response.stiffness,
      scope:'Single isolated model, infinitesimal equal and opposite loads along the resting pair axis. Not a tissue property.'};
  }
  $('#forceModel').onchange=e=>labGo('force',e.target.value);
  pair.forEach((el,i)=>el.onchange=()=>endpoints(i));
  function resetPair([a,b]){pair[0].value=a;pair[1].value=b;endpoints(0);}
  $('#pullDefault').onclick=()=>resetPair(start);
  if($('#sulfurPair'))$('#sulfurPair').onclick=()=>resetPair([0,1]);
  $('#leadingMode').onclick=()=>choose(response.ranked[0].mode);
  $('#forcePlot').onclick=$('#pullChoices').onclick=e=>{
    const value=e.target.closest('[data-pull-mode]')?.dataset.pullMode;
    if(value)choose(+value);
  };
  range.oninput=()=>choose(+range.value);
  massChoice.onchange=refresh;
  $('#forcePlay').onclick=player.toggle;
  $('#pullPlotSave').onclick=()=>figureFile(id+'-compliance',$('#forcePlot svg'),{...metadata(),contributions:response.modes});
  $('#pullSave').onclick=()=>downloadFile(id+'-response.json',JSON.stringify({...metadata(),model,comparison,
    convention:'xyz in angstrom, mass in u, f in cm^-1, u is mass-weighted eigenvector x 10000. Matches are PM7 to active, one-based, signed all-atom Cartesian overlap.',
    contributions:response.modes,staticLoad:staticPull(model,response,+extension.value)}),'application/json');
  $('#forceImport').open=params.has('import');
  $('#forceRestore').onclick=()=>{
    serial++;base=native;source=null;input.value='';massChoice.value='';$('#forceMethod').value='';
    $('#forceRestore').disabled=true;refresh();status.textContent='PM7 restored. Local file cleared.';
  };
  input.onchange=async()=>{
    const file=input.files[0],token=++serial;
    if(!file)return;
    status.textContent='Checking atom order and force matrix…';
    try{
      if(file.size>8*1024*1024)throw Error('Choose a file up to 8 MiB.');
      const bytes=await file.arrayBuffer();
      if(token!==serial)return;
      const digest=await crypto.subtle.digest('SHA-256',bytes);
      if(token!==serial)return;
      const local=hessianModes(parseHessian(new TextDecoder().decode(bytes),native));
      const sha256=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
      if(source)$('#forceMethod').value='';
      base=local;source={format:'ORCA Cartesian Hessian',sha256};massChoice.value='';refresh();
      status.textContent=`Loaded ${local.modes.length} positive modes from the file · SHA-256 ${sha256}. Method not independently verified.`;
      $('#forceRestore').disabled=false;
    }catch(error){
      if(token===serial)status.textContent=error.message+' File not loaded. Still showing '+(source?'the previous import.':'the PM7 model.');
    }
    if(token===serial)input.value='';
  };
  const requested=+params.get('mode');
  for(const [i,k] of ['a','b'].entries()){
    const j=+params.get(k)-1;
    if(Number.isInteger(j)&&j>=0&&j<native.atoms.length)pair[i].value=j;
  }
  if(isotopes.includes(params.get('isotope'))){
    massChoice.value=params.get('isotope');model=isotopeModel(base,new Set(labelled()));comparison=compareForceModes(native,model);
  }
  endpoints(0,Number.isInteger(requested)&&requested>0&&requested<=model.modes.length?requested:undefined);
  return ()=>{serial++;player.dispose();view.dispose();loaded.dispose();};
}
