const moleculeGroups={
  'Base pairs':{gc:'Guanine · cytosine',at:'Adenine · thymine',ogc:'8-Oxoguanine · cytosine',oga:'8-Oxoguanine · adenine'},
  'Free bases':{guanine:'Guanine',cytosine:'Cytosine',adenine:'Adenine',thymine:'Thymine',mt:'5-Methylcytosine',cu:'Uracil'},
  'Modified bases':{og:'8-Oxoguanine',oa:'8-Oxoadenine',hx:'Hypoxanthine',xan:'Xanthine',gh:'Guanidinohydantoin',
    tgly:'Thymine glycol',hmcy:'5-Hydroxymethylcytosine',fcy:'5-Formylcytosine',cacy:'5-Carboxylcytosine',
    ohc:'5-Hydroxycytosine',fu:'5-Formyluracil',clc:'5-Chlorocytosine',brc:'5-Bromocytosine',
    clg:'8-Chloroguanine',o6mg:'O6-Methylguanine',ea:'1,N⁶-Ethenoadenine'},
  'Amino acids & adducts':{lysine:'L-Lysine',cml:'Carboxymethyllysine · CML',cysteine:'L-Cysteine',met:'L-Methionine',
    meto:'Methionine sulfoxide',tyrosine:'L-Tyrosine',arginine:'L-Arginine',histidine:'L-Histidine'},
  'Protein methylation':{kme1:'Monomethyllysine',kme2:'Dimethyllysine',kme3:'Trimethyllysine',rme1:'Monomethylarginine',
    adma:'Asymmetric dimethylarginine',sdma:'Symmetric dimethylarginine',cysme:'S-Methylcysteine',
    his3me:'Nπ-Methylhistidine',his1me:'Nτ-Methylhistidine'},
  'Acylation & TCA adducts':{acetyl:'Acetyllysine',propionyl:'Propionyllysine',butyryl:'n-Butyryllysine',
    isobutyryl:'Isobutyryllysine',crotonyl:'Crotonyllysine',bhb:'β-Hydroxybutyryllysine',malonyl:'Malonyllysine',
    glutaryl:'Glutaryllysine',succinyl:'Succinyllysine',succination:'S-(2-Succino)cysteine'},
  'Crosslinks':{glucosepane:'Glucosepane',pentosidine:'Pentosidine',diTyr:'Dityrosine',ss:'L-Cystine',lan:'Lanthionine',lal:'Lysinoalanine'},
  'Reactive carbonyls':{formaldehyde:'Formaldehyde',acrolein:'Acrolein',mgo:'Methylglyoxal',glyoxal:'Glyoxal',mda:'Malondialdehyde',hne:'4-Hydroxynonenal'}
};
const molecularNames=Object.assign({},...Object.values(moleculeGroups));
const modelIds=Object.keys(molecularNames).filter(id=>structures[id]);
const totalModes=modelIds.reduce((s,k)=>s+structures[k].modes.length,0);
const modelCases={
  gc:['og','cu'],ogc:['og'],oga:['og'],at:['oa','tgly'],guanine:['og','xan'],cytosine:['cu','ohc'],adenine:['oa','hx'],thymine:['tgly','fu'],
  lysine:['cml','glucosepane','kme1','kme2','kme3','acetyl','propionyl','butyryl','succinyl'],
  arginine:['rme1','adma','sdma'],cysteine:['ss','lan','cysme','succination'],histidine:['his1me','his3me'],
  his1me:['his1me','lenshis'],his3me:['his3me','lenshis'],succinyl:['succinyl','h3succ'],
  succination:['succination','aco2sc','keap2sc'],met:['meto'],tyrosine:['diTyr'],mgo:['mgh1','midal','cedg'],
  glyoxal:['gold','gola','cmdg'],formaldehyde:['dglys','faG'],acrolein:['acrolein','acrg'],hne:['hne','hneg'],mda:['mda','m1']
};
const linksToModel=id=>[...modelIds.filter(k=>k===id),...modelIds.filter(k=>k!==id&&modelCases[k]?.includes(id))];
function modelLinks(id){
  const keys=linksToModel(id.startsWith('cml')?'cml':id);
  return keys.length?`<div class="baseRel modelLinks"><b>Explore in 3D</b>${keys.map(k=>`<a href="#molecules?id=${k}">${molecularNames[k]} ↗</a>`).join('')}</div>`:'';
}
function molecularFormula(m){
  const counts={};
  for(const el of m.atoms)counts[el]=(counts[el]||0)+1;
  const order=Object.keys(counts).sort();
  return (counts.C?['C','H',...order.filter(k=>k!=='C'&&k!=='H')]:order).filter(k=>counts[k])
    .map(k=>k+(counts[k]===1?'':`<sub>${counts[k]}</sub>`)).join('');
}
const methodText='OpenMOPAC · PM7 harmonic analysis of one optimized, isolated neutral geometry per entry. Wavenumbers are unscaled predictions, not experimental bands. A soft mode can be sensitive to the conformer. These are free molecules or base pairs, not intact DNA or proteins.';
const modeText='Each mode is a collective motion. Divide the mass-weighted eigenvector by the square root of each atom’s mass, then scale the largest displacement for visibility. At 1×, one visible cycle spans 1,024 tone cycles. Sticks show relative transition dipole, not calibrated absorption.';
const mopacPaper='https://doi.org/10.21105/joss.08025';
function modelPage(){
  return `<section class="wrap moleculeLab">
    <div class="molHead"><div><div class="eyebrow">Structural chemistry · ${modelIds.length} models</div><h1>Molecular explorer</h1></div>
      <div class="modelTools"><select id="modelChoice" aria-label="Select molecule">
        ${Object.entries(moleculeGroups).map(([group,items])=>`<optgroup label="${esc(group)}">${Object.keys(items).filter(id=>structures[id]).map(id=>`<option value="${id}">${items[id]}</option>`).join('')}</optgroup>`).join('')}
      </select><button id="openModel" title="Load a local XYZ, MOL or SDF structure">Open file</button><input type="file" id="modelFile" accept=".xyz,.mol,.sdf" hidden></div>
    </div>
    <div class="modelShortcuts" aria-label="Quick comparisons">${Object.entries({gc:'G · C',at:'A · T',ogc:'8-oxoG · C',oga:'8-oxoG · A',cml:'CML',kme1:'Kme1',propionyl:'Kpr',butyryl:'Kbu',succinyl:'Ksucc',succination:'2SC',ss:'Cystine',diTyr:'Dityrosine',glucosepane:'Glucosepane',mgo:'Methylglyoxal'}).filter(([id])=>structures[id]).map(([id,name])=>`<button data-model="${id}" title="${molecularNames[id]}">${name}</button>`).join('')}</div>
    <div id="modelResearch" class="labChips"></div><p id="modelError" role="alert"></p>
    <div class="molecularGrid">
      <div class="modelLeft">
        <div class="modelFrame">
          <div class="modelHeadline"><div><h2 id="modelName"></h2><div id="modelInfo"></div></div>
            <button id="maxModel" aria-label="Expand molecular view" title="Expand molecular view">⛶</button></div>
          <div class="modelStage">
            <canvas tabindex="0" aria-label="Interactive molecule. Drag or use arrow keys to rotate. Scroll or use plus and minus to zoom. Home resets the view."></canvas>
            <button id="bigPlay"></button>
            <div class="camera"><button data-scale="1.25" aria-label="Zoom in">+</button><output id="zoomRead"></output><button data-scale="0.8" aria-label="Zoom out">−</button><button id="fitModel" aria-label="Fit and recenter" title="Fit and recenter">↺</button></div>
          </div>
          <div id="modelLegend"></div>
          ${modeStrip()}
          <div class="modelDisplay">
            <select id="modelStyle" aria-label="Rendering style"><option value="ball">Ball & stick</option><option value="space">Space filling</option><option value="stick">Sticks</option></select>
            <label><input type="checkbox" id="modelH" checked> Hydrogen</label>
            <label><input type="checkbox" id="atomLabels"> Labels</label>
            <label><input type="checkbox" id="vectorArrows"> Vectors</label>
          </div>
        </div>
        <div class="measureAtoms"><select id="pickAtom" aria-label="Inspect an atom"></select><span id="pickedAtoms" role="status"></span><button id="focusAtom" hidden>Center</button><button id="clearAtoms" hidden>Clear</button></div>
        <p class="gestureNote">Drag to rotate · Wheel or pinch to zoom · Shift-drag to pan · Double-click to fit</p>
      </div>
      <aside class="modeSide">
        <section id="modePanel">
          <div class="modeHeading"><h2>Vibrations</h2><span id="modeNumber"></span></div>
          <div class="freqRow"><strong id="frequency"></strong><span>cm⁻¹</span><small id="terahertz"></small></div>
          <div class="modeControls"><button id="prevMode" aria-label="Previous vibration">←</button><select id="modeSelect" aria-label="Vibrational mode"></select><button id="nextMode" aria-label="Next vibration">→</button></div>
          <div id="modePlot"></div>
          <div class="spectrumTools"><small>Relative transition dipole</small><div><button id="lessDetail" aria-label="Zoom out of spectrum">−</button><button id="allBands">Fit</button><button id="moreDetail" aria-label="Zoom in on selected frequency">+</button></div></div>
          <div class="playLine"><button class="playMode" id="playMode">▶ Play</button><input aria-label="Vibrational phase" id="modePhase" type="range" min="0" max="360" value="0"><select id="modeSpeed" aria-label="Visual speed" title="Slow-motion speed; does not detune the sound"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="2">2×</option></select></div>
          ${soundControls()}
          <label class="modeAmp">Amplitude <input id="modeAmp" type="range" step=".01" min="0" max=".45" value=".2"><output id="ampRead">0.20 Å</output></label>
          <div class="modeAtoms"><div class="modeHeading"><b>Largest motions</b><button id="restMode">Equilibrium</button></div><div id="atomRanks"></div></div>
        </section>
        <div id="localModel" hidden><h2>Local structure</h2><p>Coordinates only. Use the viewer to measure distances or inspect individual atoms. No vibration data were supplied, so no spectrum is inferred.</p></div>
      </aside>
    </div>
    <div id="modelContext" class="baseRel"></div>
    <div class="baseRel modelDownloads"><b>Export</b><button id="saveXYZ">Equilibrium XYZ ↓</button><button id="saveMotion">Mode trajectory ↓</button><button id="saveModes">All eigenvectors ↓</button></div>
    <details class="baseHelp"><summary>How the structures and ${totalModes.toLocaleString('en-US')} vibrations were calculated</summary>
      <p>${methodText} ${outbound(mopacPaper,'MOPAC methods')}</p><p>${modeText}</p><p>${soundNote}</p>
      <p>Choose a spectral stick or step through every mode, including weak and silent modes. Zoom the spectrum around the selected mode. Gold arrows trace the positive direction of the eigenvector. The motion ranking is Cartesian displacement relative to the largest atom displacement in that mode.</p>
      <p>Atom numbers follow model order, not chemical locants. Picking two atoms measures their equilibrium separation. Dashed lines indicate selected hydrogen-bond contacts, not covalent bonds. These freely optimized pairs lack a sugar, backbone and solvent; the 8-oxoG · A model illustrates its Hoogsteen edge.</p>
      <p>Starting coordinates and connectivity come from the listed PubChem records, with selected proton positions adjusted before optimization. One tautomer and stereochemical realization is shown, not a claim about the most populated state in solution. Double bonds use a formal representation.</p>
      <p>The calculation used PM7 PRECISE, a geometry optimization and FORCE. Only the first 3N − 6 internal modes of each nonlinear structure are retained. Downloaded eigenvectors are mass-weighted and dimensionless. Open file reads the first XYZ frame or V2000 MOL/SDF record on this device. XYZ connectivity is estimated from covalent radii.</p>
    </details>
  </section>`;
}
function readLocalMolecule(text,filename){
  const xyz=[],atoms=[],bonds=[],lines=text.replace(/^\uFEFF/,'').split(/\r?\n/);
  const simple=/\.xyz$/i.test(filename),head=simple?2:4;
  const count=Number(simple?lines[0]:lines[3]?.slice(0,3));
  if(!simple&&!lines[3]?.includes('V2000'))throw Error('Use an XYZ or V2000 MOL/SDF file.');
  if(!Number.isInteger(count)||count<1||count>500)throw Error('Expected 1 to 500 atoms in the first structure.');
  for(let i=0;i<count;i++){
    const fields=(lines[head+i]||'').trim().split(/\s+/);
    const symbol=fields[simple?0:3],point=fields.slice(simple?1:0,simple?4:3).map(Number);
    if(!Object.hasOwn(atomStyle,symbol)||point.length!==3||point.some(v=>!Number.isFinite(v)||Math.abs(v)>1e5))throw Error(`Unsupported element or invalid coordinates at atom ${i+1}.`);
    if(simple)for(let j=0;j<i;j++){
      const d=vNorm(vSub(point,xyz[j]));
      if(d>.35&&d<1.19*(atomStyle[symbol][3]+atomStyle[atoms[j]][3]))bonds.push([i,j,1]);
    }
    atoms.push(symbol);xyz.push(point);
  }
  if(!simple){
    const size=Number(lines[3].slice(3,6));
    if(!Number.isInteger(size)||size<0||size>1500)throw Error('Invalid bond count.');
    for(let i=0;i<size;i++){
      const row=lines[head+count+i]||'';
      const [a,b,k]=[0,3,6].map(n=>Number(row.slice(n,n+3)));
      if(!Number.isInteger(a)||!Number.isInteger(b)||!atoms[a-1]||!atoms[b-1]||a===b||![1,2,3,4].includes(k))throw Error(`Invalid bond ${i+1}.`);
      bonds.push([a-1,b-1,k===4?1:k]);
    }
  }
  if(bonds.length>1500)throw Error('Too many close contacts in this structure.');
  return {atoms,xyz,bonds,modes:[],cids:[],file:filename};
}
function exportStructure(name,content){
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(new Blob([content],{type:'text/plain'}));anchor.download=name;
  anchor.click();setTimeout(()=>URL.revokeObjectURL(anchor.href),1000);
}
function moleculeTrajectory(model,index,amplitude){
  const v=modeVectors(model,index),peak=Math.max(...v.map(vNorm))||1,frames=index<0?1:32;
  return Array.from({length:frames},(_,frame)=>{
    const d=amplitude*Math.sin(frame*2*Math.PI/frames)/peak;
    const title=index<0?'Structure in angstroms':`PM7 mode ${index+1} ${model.modes[index].f} cm^-1, frame ${frame+1}, display amplitude ${amplitude} A`;
    const atoms=model.xyz.map((p,i)=>model.atoms[i]+' '+vAdd(p,vScale(v[i],d)).map(n=>n.toFixed(6)).join(' '));
    return [model.atoms.length,title,...atoms].join('\n')+'\n';
  }).join('');
}

function frequencyPlot(model,index,detail){
  const modes=model.modes,current=modes[index],max=Math.ceil(modes.at(-1).f/500)*500;
  const span=max/detail,lo=Math.max(0,Math.min(max-span,current.f-span/2));
  const x=f=>14+(f-lo)/span*372,peak=Math.max(...modes.map(v=>v.dip))||1;
  let marks='';
  for(let i=0;i<=4;i++){
    const f=lo+i*span/4;
    marks+=line(x(f),10,x(f),119,'#dce4da',1)+txt(x(f),137,f.toFixed(0),13,i===0?'start':i===4?'end':'middle');
  }
  const bars=modes.map((m,i)=>{
    if(m.f<lo||m.f>lo+span)return '';
    const top=115-m.dip/peak*99;
    return `<g data-band="${i}"><title>Mode ${i+1} · ${m.f.toFixed(2)} cm⁻¹</title>${line(x(m.f),119,x(m.f),top,i===index?'#b84828':'#247d70',i===index?3.7:2.1)}</g>`;
  });
  return svg(400,144,`Calculated modes, ${lo.toFixed(1)} to ${(lo+span).toFixed(1)} inverse centimeters`,
    marks+line(14,119,386,119,'#78958b',1)+`<rect x="${x(current.f)-6}" y="5" width="12" height="116" fill="#edb06d" opacity=".38"/>`+
    bars.join('')+bars[index]+dot(x(current.f),115-current.dip/peak*99,4.6,'#b84828'));
}
function pickBand(event,model,current,detail=1){
  const bar=event.target.closest('[data-band]');
  if(bar)return +bar.dataset.band;
  const rect=event.currentTarget.querySelector('svg').getBoundingClientRect();
  const max=Math.ceil(model.modes.at(-1).f/500)*500,span=max/detail;
  const lo=Math.max(0,Math.min(max-span,model.modes[current].f-span/2));
  const f=lo+span*((event.clientX-rect.left)/rect.width*400-14)/372;
  return model.modes.reduce((best,v,i)=>Math.abs(v.f-f)<Math.abs(model.modes[best].f-f)?i:best,0);
}
let disposeModel;
function initModel(params){
  let key,model,index=-1,detail=1,picks=[];
  const choice=$('#modelChoice'),modeSelect=$('#modeSelect'),atomSelect=$('#pickAtom'),plot=$('#modePlot');
  const play=$('#playMode'),amp=$('#modeAmp'),slider=$('#modePhase');
  const canvas=$('.modelStage canvas'),panel=$('#modePanel'),modelH=$('#modelH');
  const view=moleculeView(canvas,inspect,z=>$('#zoomRead').textContent=Math.round(100*z)+'%');
  const player=modePlayer([view],playback);
  function inspect(indices){
    picks=indices;
    atomSelect.value=picks.at(-1)??'';
    $('#clearAtoms').hidden=$('#focusAtom').hidden=!picks.length;
    const [a,b]=picks;
    $('#pickedAtoms').textContent=!picks.length?'Pick two atoms to measure a distance.':picks.length===1?
      `${atomStyle[model.atoms[a]][0]} · ${model.xyz[a].map(x=>x.toFixed(2)).join(', ')} Å`:
      `${atomCode(model,a)} ↔ ${atomCode(model,b)}  ·  ${vNorm(vSub(model.xyz[a],model.xyz[b])).toFixed(3)} Å at rest`;
  }
  function options(){
    view.options($('#modelStyle').value,modelH.checked,$('#atomLabels').checked,$('#vectorArrows').checked);
  }
  function playback(playing){
    play.textContent=playing?'Ⅱ Pause':'▶ Play';play.setAttribute('aria-pressed',playing);
    $('#bigPlay').textContent=play.textContent+' · '+$('#frequency').textContent+' cm⁻¹';
  }
  function graph(){
    plot.innerHTML=frequencyPlot(model,index,detail);
    $('#lessDetail').disabled=detail===1;$('#moreDetail').disabled=detail===64;
  }
  const saveMode=()=>history.replaceState(null,'',`#molecules?id=${key}&mode=${index+1}`);
  function mode(i,save=true){
    index=i;
    const selected=selectedMode(model,i),f=selected.mode.f;
    const items=selected.vectors.map((p,j)=>({j,len:vNorm(p)})).sort((a,b)=>b.len-a.len);
    modeSelect.value=i;
    $('#scoreLink').href=labHref('sound',key)+'&mode='+(i+1);
    $('#forceLink').href=labHref('force',key)+'&mode='+(i+1);
    $('#modeNumber').textContent=`${i+1} / ${selected.count}`;
    $('#frequency').textContent=f.toFixed(2);
    $('#terahertz').textContent=(physicalHz(f)/1e12).toFixed(3)+' THz';
    $('#bigPlay').textContent=play.textContent+' · '+f.toFixed(2)+' cm⁻¹';
    player.select(selected);
    $('#atomRanks').innerHTML=items.slice(0,3).map(({j,len})=>{
      const percent=Math.round(100*len/items[0].len);
      return `<button data-atom="${j}"><span>${atomCode(model,j)}</span><i><i style="width:${percent}%"></i></i><span>${percent}%</span></button>`;
    }).join('');
    graph();
    if(save)saveMode();
  }
  function load(id,number,local){
    player.clear();detail=1;key=id;model=local||structures[id];index=-1;
    const title=local?local.file:molecularNames[id];
    if(local){
      $('#localOption')?.remove();
      const opt=new Option('Local · '+title,'local');opt.id='localOption';choice.add(opt);
      history.replaceState(null,'','#molecules');
    }
    choice.value=id;
    $('#modelName').textContent=title;
    const comparisonId=transformations[id]?id:Object.keys(transformations).find(k=>transformations[k][0]===id);
    $('#modelResearch').innerHTML=local?'':`${comparisonId?jump('Compare structures',labHref('compare',comparisonId)):''}${jump('Orbitals & charges',labHref('electrons',id))}${jump('Compare IR',labHref('spectra',id))}<a id="scoreLink">Piano & isotopes ↗</a><a id="forceLink">Force lab ↗</a>`;
    $('#modelInfo').innerHTML=`${molecularFormula(model)} &nbsp; / &nbsp; ${model.atoms.length} atoms`+(model.contacts?` &nbsp; / &nbsp; ${model.contacts.length} H-bonds`:'');
    $('#modelLegend').innerHTML=[...new Set(model.atoms)].map(el=>`<span><i style="background:${atomStyle[el][1]}"></i>${atomStyle[el][0]}</span>`).join('');
    for(const btn of page.querySelectorAll('[data-model]'))btn.setAttribute('aria-pressed',btn.dataset.model===id);
    atomSelect.innerHTML='<option value="">Select atom</option>'+model.atoms.map((el,i)=>`<option value="${i}">${atomCode(model,i)} · ${atomStyle[el][0]}</option>`).join('');
    $('#modelError').textContent='';
    panel.hidden=$('#bigPlay').hidden=$('#modeStrip0').hidden=$('#saveModes').hidden=$('#saveMotion').hidden=$('#vectorArrows').disabled=!!local;
    $('#localModel').hidden=!local;
    $('#saveXYZ').textContent=local?'Coordinates XYZ ↓':'Equilibrium XYZ ↓';
    modelH.checked=true;
    view.load(model);inspect([]);options();
    if(local){
      $('#modelContext').textContent=/\.xyz$/i.test(title)?'XYZ · first frame; bonds inferred from distances.':'V2000 · first record; aromatic bonds shown as single sticks.';
      return;
    }
    modeSelect.innerHTML=model.modes.map((v,i)=>`<option value="${i}">Mode ${i+1} · ${v.f.toFixed(2)} cm⁻¹</option>`).join('');
    const strongest=model.modes.reduce((best,v,i)=>v.dip>model.modes[best].dip?i:best,0);
    mode(Number.isInteger(number)&&number>0&&number<=model.modes.length?number-1:strongest);
    const related=(modelCases[id]||[id]).map(k=>lesionById(k)?`<a href="#bases?id=${k}">${lesionById(k).name} ↗</a>`:byId(k)?linkTo(k):'').join('');
    $('#modelContext').innerHTML=`<b>Read the chemistry</b>${related}<b>Starting geometry</b>${model.cids.map(cid=>outbound('https://pubchem.ncbi.nlm.nih.gov/compound/'+cid,'CID '+cid)).join('')}`;
  }
  let local;
  choice.onchange=()=>load(choice.value,null,choice.value==='local'?local:null);
  $('#openModel').onclick=()=>$('#modelFile').click();
  $('#modelFile').onchange=async ev=>{
    const file=ev.target.files[0];
    if(!file)return;
    ev.target.value='';
    try{
      if(file.size>2e6)throw Error('Please use a file smaller than 2 MB.');
      const value=readLocalMolecule(await file.text(),file.name);
      if(choice.isConnected){local=value;load('local',null,local);}
    }catch(e){if(choice.isConnected)$('#modelError').textContent=e.message;}
  };
  function chooseAtom(i){
    if(!modelH.checked&&model.atoms[i]==='H'){modelH.checked=true;options();}
    view.pickIndex(i);
  }
  atomSelect.onchange=()=>atomSelect.value===''?view.clear():chooseAtom(Number(atomSelect.value));
  $('#focusAtom').onclick=()=>view.focus(picks.at(-1));
  $('#clearAtoms').onclick=view.clear;
  $('#fitModel').onclick=view.reset;
  const toggleExpand=()=>{
    const expanded=$('.moleculeLab').classList.toggle('expandedModel');
    if(expanded&&model.modes.length)$('#bigPlay').textContent=play.textContent+' · '+$('#frequency').textContent+' cm⁻¹';
    const action=expanded?'Restore molecular view':'Expand molecular view';
    $('#maxModel').setAttribute('aria-label',action);$('#maxModel').title=action;
    $('#maxModel').textContent=expanded?'×':'⛶';
  };
  $('#maxModel').onclick=toggleExpand;
  $('.moleculeLab').onkeydown=ev=>{if(ev.key==='Escape'&&$('.expandedModel'))toggleExpand();};
  for(const field of page.querySelectorAll('.modelDisplay input,.modelDisplay select'))field.onchange=options;
  $('.moleculeLab').onclick=ev=>{
    const b=ev.target.closest('button');
    if(!b)return;
    if(b.dataset.model)load(b.dataset.model);
    if(b.dataset.scale)view.zoom(Number(b.dataset.scale));
    if(b.dataset.atom)chooseAtom(Number(b.dataset.atom));
  };
  modeSelect.onchange=()=>mode(Number(modeSelect.value));
  // Retune on every input, but avoid browser history rate limits during a sweep.
  $('#modeStrip0 input').oninput=e=>mode(+e.target.value-1,false);
  $('#modeStrip0 input').onchange=saveMode;
  $('#prevMode').onclick=()=>mode((index+model.modes.length-1)%model.modes.length);
  $('#nextMode').onclick=()=>mode((index+1)%model.modes.length);
  $('#lessDetail').onclick=()=>{detail/=2;graph();};
  $('#moreDetail').onclick=()=>{detail*=2;graph();};
  $('#allBands').onclick=()=>{detail=1;graph();};
  plot.onclick=ev=>mode(pickBand(ev,model,index,detail));
  $('#bigPlay').onclick=play.onclick=player.toggle;
  $('#restMode').onclick=()=>player.seek(0);
  slider.oninput=()=>player.seek(Number(slider.value));
  amp.oninput=()=>{$('#ampRead').textContent=Number(amp.value).toFixed(2)+' Å';player.draw();};
  $('#saveXYZ').onclick=()=>exportStructure(key+'.xyz',moleculeTrajectory(model,-1,0));
  $('#saveMotion').onclick=()=>exportStructure(`${key}-mode-${index+1}.xyz`,moleculeTrajectory(model,index,Number(amp.value)));
  $('#saveModes').onclick=()=>exportStructure(key+'-modes.json',JSON.stringify({
    name:molecularNames[key],method:'OpenMOPAC PM7 harmonic',coordinates:'angstrom',frequencies:'cm^-1',
    atoms:model.atoms,xyz:model.xyz,mass_amu:model.mass,pubchem:model.cids,bonds_zero_based:model.bonds,contacts_zero_based:model.contacts,
    modes:model.modes.map(v=>({frequency:v.f,transition_dipole_e:v.dip,mass_weighted_xyz:v.u.map(x=>x/10000)}))
  }));
  disposeModel=()=>{player.dispose();view.dispose();};
  load(modelIds.includes(params.get('id'))?params.get('id'):'gc',Number(params.get('mode')));
}

function printModels(leaf){
  const strongest=m=>m.modes.reduce((i,v,j)=>v.dip>m.modes[i].dip?j:i,0);
  const drawings=['gc','ogc','cml','ss'].map(id=>{
    const m=structures[id],axes=modelAxes(m.xyz),mode=strongest(m);
    const oriented=m.xyz.map(p=>rotatePoint(axes,p)),center=modelCenter(oriented);
    const scale=Math.min(...[0,1].map(k=>(k?78:126)/Math.max(...oriented.map(p=>Math.abs(p[k]-center[k])+.28))));
    const points=oriented.map(p=>[145+(p[0]-center[0])*scale,95-(p[1]-center[1])*scale]);
    const bonds=[...m.bonds,...(m.contacts||[])].map(([i,j,k])=>line(...points[i],...points[j],k?'#526a72':'#228164',k?3:1.5)
      .replace('<path ',k?'<path ':'<path stroke-dasharray="3 3" ')).join('');
    const atoms=points.map((p,i)=>dot(...p,m.atoms[i]==='H'?4.5:7,atomStyle[m.atoms[i]][1]).replace('<circle ','<circle stroke="#52706d" stroke-width=".7" ')).join('');
    return `<div><h3>${molecularNames[id]}</h3>${svg(290,190,molecularNames[id],bonds+atoms)}${frequencyPlot(m,mode,1)}
      <small>${m.modes.length} modes · ${m.modes[mode].f.toFixed(2)} cm⁻¹</small></div>`;
  });
  leaf('3D lab · field plates',`<h1>Molecular vibrations</h1><p>${methodText}</p>
    <div class="modelPrint">${drawings.join('')}</div><p>Each orange stick marks the largest computed transition dipole in that model. Horizontal axis: wavenumber in cm⁻¹. Dashed lines are selected hydrogen bonds. Projections show connectivity, not bond order.</p>
    <p>${outbound(mopacPaper,'OpenMOPAC methods')} · Hear ${totalModes.toLocaleString('en-US')} modes in HTML: 1 Hz per cm⁻¹ or 35 octaves below the physical frequency. Whole octaves raise tones below 80 Hz. Not recorded sound.</p>`,'mode-guide');
  for(let i=0;i<modelIds.length;i+=22){
    const values=modelIds.slice(i,i+22).map(id=>{
      const m=structures[id];
      return `<tr><td>${molecularNames[id]}</td><td>${m.cids.map(cid=>outbound('https://pubchem.ncbi.nlm.nih.gov/compound/'+cid,cid)).join(' / ')}</td><td>${m.modes.length}</td><td>${m.modes[0].f.toFixed(2)}</td><td>${m.modes[strongest(m)].f.toFixed(2)}</td></tr>`;
    });
    leaf('3D lab · model library',`<h1>Calculated modes · ${i/22+1}</h1><p>Starting records are linked by PubChem CID. The last columns give the lowest internal wavenumber and the wavenumber with largest transition dipole, both in cm⁻¹.</p>
      <table class="modeTable"><thead><tr><th>Free model</th><th>Starting CID</th><th>Modes</th><th>Lowest</th><th>Peak</th></tr></thead><tbody>${values.join('')}</tbody></table><p>${modeText}</p>`);
  }
}
