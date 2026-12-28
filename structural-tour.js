const tourCases={
  '2L7U':{record:'cel',name:'Recognition of a glycated peptide',label:'RAGE · CEL',accession:'Q15109',
    method:'Solution NMR · 25 models',target:'B:KPI4',group:'NZ and the carboxyethyl group',
    story:'A synthetic peptide based on bovine albumin binds the human RAGE V domain. The deposited KPI residue is annotated as carboxyethyllysine. No covalent bond joins peptide and receptor.'},
  '1EBM':{record:'d:og',name:'A damaged base leaves the helix',label:'OGG1 · 8-oxoG',accession:'O15527',
    method:'X-ray · 2.10 Å',target:'C:8OG25',group:'8-oxoG base, without sugar or phosphate',
    story:'An engineered human OGG1 construct holds a flipped-out oxidized guanine. The DNA is a bound substrate, not a covalent protein adduct. The coordinates capture recognition, not the excision trajectory.'},
  '6VZX':{record:'glnlys',name:'Three bonds across a triple helix',label:'Collagen · isopeptides',
    method:'X-ray · 1.37 Å',group:'Lys NZ and Glu CD',
    story:'Three engineered interchain isopeptide bonds hold a synthetic collagen mimetic together. This is a structural comparator, not glucosepane, a native fibril or a measurement of tissue elasticity.'}
};
const atomKey=a=>a[0]+' '+a[1];
function depositedDistances(id,model){
  const markers=model.pocket.filter(a=>model.markers.includes(atomKey(a)));
  const distance=(a,b)=>vNorm(vSub(a.slice(3),b.slice(3)));
  if(complexes[id].pairs)return complexes[id].pairs.map(([a,b])=>({
    a,b,d:distance(...[a,b].map(k=>markers.find(p=>atomKey(p)===k)))
  }));
  const closest=new Map();
  for(const a of markers)for(const b of model.pocket){
    if(!b[0].startsWith('A:'))continue;
    const d=distance(a,b);
    if(d<=5&&(!closest.has(b[0])||closest.get(b[0]).d>d))closest.set(b[0],{a:atomKey(a),b:atomKey(b),d});
  }
  return [...closest.values()].sort((a,b)=>a.d-b.d);
}
function ensembleContacts(distances,cutoff){
  const counts=new Map();
  for(const list of distances)for(const {b,d} of list){
    const k=b.split(' ')[0];
    if(d<=cutoff)counts.set(k,(counts.get(k)||0)+1);
  }
  return [...counts].sort((a,b)=>b[1]-a[1]);
}
function tourModel(model,level,pairs){
  const trace=level===0,focus=new Set(pairs.flat()),labels=[],xyz=[],atoms=[],colors=[],highlights=[],bonds=[];
  const centers=new Set([...focus].map(k=>k.split(' ')[0]));
  if(trace){
    model.trace.forEach(([key,...p],i)=>{
      labels.push(key);xyz.push(p);atoms.push('C');
      colors.push(centers.has(key)?'#ffad4c':({A:'#6dc7bb',B:'#f29a71',C:'#93b5ff',D:'#dcc281'})[key[0]]);
      if(centers.has(key))highlights.push(i);
      const nucleotide=/:(D[ACGT]|8OG)\d/.test(key);
      if(i&&labels[i-1][0]===key[0]&&vNorm(vSub(p,xyz[i-1]))<(nucleotide?8:4.4))
        bonds.push([i-1,i,1]);
    });
    for(const [a,b] of pairs){
      const indices=[a,b].map(k=>labels.indexOf(k.split(' ')[0]));
      if(complexes['6VZX'].pairs.some(([x,y])=>x===a&&y===b)&&indices.every(i=>i!==-1))bonds.push([...indices,1]);
    }
  }else{
    for(const atom of model.pocket){
      const [res,,el,...p]=atom,label=atomKey(atom);
      if(level===2&&!centers.has(res))continue;
      const i=xyz.length;
      labels.push(label);atoms.push(el);xyz.push(p);
      colors.push(el==='C'?(centers.has(res)?'#f9af56':'#83b6b6'):atomStyle[el][1]);
      if(focus.has(label))highlights.push(i);
      for(let j=0;j<i;j++){
        const d=vNorm(vSub(p,xyz[j]));
        if(d>.75&&d<1.15*(atomStyle[el][3]+atomStyle[atoms[j]][3]))bonds.push([j,i,1]);
      }
    }
  }
  return {atoms,xyz,colors,bonds,highlights,labels,modes:[],trace,padding:trace?2:.65};
}
// Directional C-alpha network. Each central spring adds k * u u^T to the
// two diagonal blocks and its negative to both off-diagonal blocks.
function helixModes(strength,active){
  const {models,pairs}=complexes['6VZX'],trace=models[0].trace,n=trace.length;
  const xyz=trace.map(row=>row.slice(1)),matrix=Array.from({length:3*n},()=>new Float64Array(3*n));
  function spring(i,j,k){
    const u=normalized(vSub(xyz[i],xyz[j]));
    for(let a=0;a<3;a++)for(let b=0;b<3;b++){
      const v=k*u[a]*u[b];
      matrix[3*i+a][3*i+b]+=v;matrix[3*j+a][3*j+b]+=v;
      matrix[3*i+a][3*j+b]-=v;matrix[3*j+a][3*i+b]-=v;
    }
  }
  for(let i=1;i<n;i++)for(let j=0;j<i;j++){
    const d=vNorm(vSub(xyz[i],xyz[j]));
    if(d<12)spring(i,j,i===j+1&&trace[i][0][0]===trace[j][0][0]?1:.12);
  }
  const ids=pairs.map(pair=>pair.map(k=>trace.findIndex(r=>r[0]===k.split(' ')[0])));
  ids.forEach(([i,j],k)=>{if(active.includes(k))spring(i,j,strength);});
  const eig=symmetricModes(matrix),modes=eig.filter(m=>m.value>1e-8);
  if(modes.length!==3*n-6)throw Error('The helix network needs exactly six rigid-body modes.');
  const vector=(m,i)=>Array.from(m.u.slice(3*i,3*i+3));
  const compliance=ids.map(([i,j])=>{
    const u=normalized(vSub(xyz[i],xyz[j]));
    return modes.reduce((s,m)=>s+vDot(u,vSub(vector(m,i),vector(m,j)))**2/m.value,0);
  });
  return {compliance,fluctuation:modes.reduce((s,m)=>s+1/m.value,0),
    modes:modes.slice(0,10).map(m=>({value:m.value,vectors:xyz.map((_,i)=>vector(m,i))}))};
}
function helixStudio(view){
  const {models,pairs}=complexes['6VZX'],base=helixModes(0,[]);
  $('#tourControls').innerHTML=`<div class="labControls">${pairs.map(([a,b],i)=>
    `<label><input type="checkbox" checked data-lock="${i}"> ${a.slice(0,1)}11–${b.slice(0,1)}13</label>`).join('')}
    ${labSelect('helixK','Extra stiffness',[[.25,'0.25'],[1,'1'],[4,'4']],1)}
    ${ranges('helixMode','Mode',1,10,1)}<button id="helixPlay">Animate</button></div>`;
  let result,frame,moving=false,active;
  function motion(t){
    view.move(1.25*Math.sin(t*.0035));
    frame=requestAnimationFrame(motion);
  }
  function select(){
    readRanges();
    const index=+$('#helixMode').value-1,mode=result.modes[index];
    view.mode(mode.vectors,0);
    $('#tourRead').innerHTML=`${calculated('Directional network · relative units')}
      <h2>${(100*(1-result.fluctuation/base.fluctuation)).toFixed(2)}% lower fluctuation</h2>
      <p>${active.length} extra springs · mode ${index+1} · eigenvalue ${mode.value.toPrecision(4)}. Gold rings mark deposited link positions.</p>
      ${finiteTable(['Load pair','No extra springs','Selected'],pairs.map(([a,b],k)=>[a[0]+'11–'+b[0]+'13',base.compliance[k].toFixed(4),result.compliance[k].toFixed(4)]))}
      <small>Directional compliance under equal and opposite loads along each Cα pair. Baseline uses the same bound geometry with no extra springs; not an experimentally unlinked sample.</small>`;
    $('#tourSave').onclick=()=>downloadFile('6VZX-network.json',JSON.stringify({pdb:'6VZX',digest:complexes['6VZX'].digest,
      trace:models[0].trace,pairs,activeZeroBased:active,strength:+$('#helixK').value,contactAngstrom:12,backbone:1,contact:.12,
      model:'Anisotropic C-alpha, equal masses, relative units, first ten nonrigid eigenvectors',base,result}),'application/json');
  }
  function solve(){
    active=Array.from(page.querySelectorAll('[data-lock]:checked'),el=>+el.dataset.lock);
    result=active.length?helixModes(+$('#helixK').value,active):base;
    const model=tourModel(models[0],0,active.map(k=>pairs[k]));
    model.highlights=model.labels.flatMap((k,i)=>pairs.flat().some(a=>a.startsWith(k+' '))?[i]:[]);
    view.load(model);select();
  }
  for(const el of page.querySelectorAll('[data-lock],#helixK'))el.onchange=solve;
  $('#helixMode').oninput=select;
  $('#helixPlay').onclick=()=>{
    moving=!moving;$('#helixPlay').textContent=moving?'Pause':'Animate';
    if(moving)frame=requestAnimationFrame(motion);else cancelAnimationFrame(frame);
  };
  $('#tourNotes').textContent='3D central springs connect Cα nodes within 12 Å. Backbone weight 1, other contacts 0.12; toggles add extra stiffness across the deposited isopeptide pairs. Six rigid modes excluded. Equal masses, arbitrary phase and time. This is not a spectrum or bulk collagen stiffness.';
  solve();return ()=>cancelAnimationFrame(frame);
}
function tourVibration(view){
  const m=structures.og;
  view.load(m);
  $('#tourControls').innerHTML=modeStrip()+soundControls();
  $('#tourRead').innerHTML=`${calculated('Free base · OpenMOPAC PM7')}<h2>Leave the pocket</h2>
    <p>The nucleotide is now replaced by an isolated 8-oxoguanine model. Its ${m.modes.length} vibrations do not describe motion of the protein, the sugar or the DNA duplex.</p>
    <div class="labControls"><button id="tourVibrate">Animate</button>${labLink('sound','og')}${labLink('compare','og')}</div>`;
  $('#tourNotes').textContent=soundNote;
  const player=modePlayer([view],playing=>$('#tourVibrate').textContent=playing?'Pause':'Animate');
  const bar=$('#modeStrip0 input');
  bar.oninput=()=>player.select(selectedMode(m,+bar.value-1));
  $('#tourVibrate').onclick=()=>player.toggle();
  player.select(selectedMode(m,Math.floor(m.modes.length/2)));
  $('#tourSave').onclick=()=>downloadFile('og-mode.json',JSON.stringify({model:'og',method:methodText,mode:+bar.value,
    atoms:m.atoms,xyz:m.xyz,mass:m.mass,modeData:m.modes[+bar.value-1],convention:'mass-weighted u × 10000'}),'application/json');
  return ()=>player.dispose();
}
function tourLab(params){
  const ids=Object.keys(tourCases),id=labChoice(params,'id',ids,'2L7U'),info=tourCases[id];
  const {models,pairs,ref,url,digest}=complexes[id],distances=models.map(m=>depositedDistances(id,m));
  const stages=['Assembly','Pocket',pairs?'Isopeptide':'Closest pair',pairs?'3D mechanics':id==='1EBM'?'Free vibration':'Ensemble'];
  let level=0,member=0,pair=0,model,dispose,frame,timer,running=false;
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('tourPick','Structure',ids.map(k=>[k,k+' · '+tourCases[k].label]),id)}
    ${outbound('https://www.rcsb.org/structure/'+id,id)} ${cite([ref])} ${info.accession?jump('Human protein',labHref('proteome',info.accession)):labLink('springs')}
    ${fieldLink(info.record)} ${labLink('graph',info.record)} ${jump('Body to vibration',labHref('universe')+(pairs?'&scene=5':''))} <button id="tourSave">View JSON ↓</button></div>
    <div class="tourBar"><button id="tourPlay">Play tour</button>${stages.map((s,i)=>`<button data-scene="${i}">${pad(i+1)} / ${s}</button>`).join('')}</div>
    <div class="labSplit"><div><div class="labStage" id="tourStage"><div class="stageCaption"><small id="tourMethod"></small><b id="tourTitle"></b></div>
      ${labCanvas('tourCanvas','Structural explorer')}<p id="tourLabel"></p></div>
      ${models.length>1?`<div class="labControls">${ranges('nmrMember','NMR model',1,models.length,1)}</div>`:''}<div id="tourControls"></div></div>
      <div class="labPaper" id="tourRead"></div></div><p id="tourNotes" class="labNote"></p>`;
  const canvas=$('#tourCanvas'),view=moleculeView(canvas,indices=>{
    const keys=indices.map(i=>model.labels?.[i]||model.atoms[i]+(i+1));
    if(keys.length)$('#tourLabel').textContent=keys.join(' · ')+(indices.length===2?
      ` · ${vNorm(vSub(model.xyz[indices[0]],model.xyz[indices[1]])).toFixed(2)} Å at rest`:'');
  });
  function stop(){
    running=false;clearTimeout(timer);cancelAnimationFrame(frame);
    $('#tourPlay').textContent='Play tour';
  }
  function setScene(n){
    const cutoff=$('#ensembleCut')?.value||4;
    dispose?.();dispose=null;level=n;
    const motion=n===3&&id!=='2L7U',m=models[member],list=distances[member];
    for(const b of page.querySelectorAll('[data-scene]'))b.setAttribute('aria-pressed',+b.dataset.scene===n);
    $('#tourMethod').textContent=motion?'Calculated model':info.method;
    $('#tourTitle').textContent=stages[n];
    $('#tourLabel').textContent='Drag to rotate · select two positions to measure';
    if(motion){
      model=pairs?tourModel(m,0,pairs):structures.og;
      dispose=pairs?helixStudio(view):tourVibration(view);return;
    }
    const chosen=list[pair],shown=n===2?[[chosen.a,chosen.b]]:pairs||[[chosen.a,chosen.b]];
    model=tourModel(m,n===3?0:n,shown);
    view.load(model);
    $('#tourControls').innerHTML=`<div class="labControls">
      ${n===2?labSelect('tourPair',pairs?'Deposited pair':'Inspect contact',list.map(({a,b},i)=>[i,a+' / '+b]),pair):''}
      ${n===3?ranges('ensembleCut','Cutoff / Å',2,5,cutoff,.25):''}</div>`;
    if($('#tourPair'))$('#tourPair').onchange=e=>{stop();pair=+e.target.value;setScene(2);};
    const selected=n===2?[chosen]:list;
    const desc=n===0?`<h2>${info.name}</h2><p>${info.story}</p><small>${m.trace.length} trace sites · Cα for protein, C1′ for nucleotides. Gold rings mark selected residues.</small>`:
      `<h2>${n===2?chosen.d.toFixed(2)+' Å':info.group}</h2><p>${pairs?'Lys NZ–Glu CD pairs from the deposited LINK records.':'Shortest heavy-atom distances from the marked group to each nearby protein residue. Proximity is not a bond assignment.'}</p>`;
    $('#tourRead').innerHTML=`${reported(pairs?'Covalent comparator':'Bound structure')} ${desc}`+
      finiteTable(pairs?['NZ','CD','Å']:['Group atom','Protein','Å'],selected.map(e=>[e.a,e.b,e.d.toFixed(2)]));
    $('#tourNotes').textContent=`${id} · ${info.group}. PDB author numbering, not UniProt positions. Residues within 5 Å of the selected group, polymer heavy atoms only. Blank/A alternatives. Atomic sticks inferred by distance. ${pairs?'Trace connectors join Cα positions to indicate deposited links; they are not bond lengths.':'Only contacts to chain A are listed.'}`;
    function exportView(cutoff){
      $('#tourSave').onclick=()=>downloadFile(id+'-geometry.json',JSON.stringify({
        id,url,digest,reference:refs[ref],scope:info,scene:stages[level],model:member+1,distancesAngstrom:selected,
        cutoff,counts:cutoff?ensembleContacts(distances,cutoff):undefined,coordinates:m
      }),'application/json');
    }
    if(n===3){
      $('#ensembleCut').oninput=()=>{
        readRanges();
        const cutoff=+$('#ensembleCut').value,counts=ensembleContacts(distances,cutoff);
        $('#tourRead').innerHTML=`${calculated('Proximity across 25 NMR models')}<h2>Which contacts recur?</h2>
          <p>Models with any group atom within ${cutoff} Å of each receptor residue. Each model counts once per residue.</p>`+
          (counts.length?finiteTable(['Position','Models','Count'],counts.map(([k,v])=>[k,`<meter min="0" max="${models.length}" value="${v}"></meter>`,v])):'No contacts at this cutoff.')+
          '<p>The ensemble is not a time series. Counts are not occupancy, lifetimes or probabilities.</p>';
        exportView(cutoff);
      };
      $('#ensembleCut').oninput();
    }else exportView();
  }
  function play(n){
    setScene(n);
    if(n===3){stop();return;}
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const start=performance.now();
      function tick(t){
        const u=Math.max(0,Math.min(1,(t-start)/5200));
        view.sweep(u*u*(3-2*u));
        if(u<1)frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    timer=setTimeout(()=>{cancelAnimationFrame(frame);play(n+1);},5700);
  }
  $('#tourPick').onchange=e=>labGo('tour',e.target.value);
  if($('#nmrMember'))$('#nmrMember').oninput=e=>{stop();member=+e.target.value-1;pair=0;setScene(level);readRanges();};
  $('#tourPlay').onclick=()=>{
    if(running){stop();return;}
    running=true;$('#tourPlay').textContent='Pause tour';play(level===3?0:level);
  };
  for(const b of page.querySelectorAll('[data-scene]'))b.onclick=()=>{stop();setScene(+b.dataset.scene);};
  canvas.addEventListener('pointerdown',stop);canvas.addEventListener('wheel',stop);canvas.addEventListener('keydown',stop);
  const hidden=()=>{if(document.hidden)stop();};
  document.addEventListener('visibilitychange',hidden);
  setScene(+labChoice(params,'scene',['0','1','2','3']));
  return ()=>{running=false;clearTimeout(timer);cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hidden);dispose?.();view.dispose();};
}
