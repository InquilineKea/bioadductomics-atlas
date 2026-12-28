// Average ranks for ties. Only substrates with both reported values are paired.
function descriptorRanks(column){
  const paired=adductBench.quinone.rows.filter(row=>row[3]!=null);
  const rank=(row,k)=>.5+paired.reduce((s,r)=>s+(r[k]>row[k]?1:r[k]===row[k]?0.5:0),0);
  const points=paired.map(row=>({name:row[0],x:rank(row,column),y:rank(row,3)}));
  const middle=(points.length+1)/2;
  const x=points.map(p=>p.x-middle),y=points.map(p=>p.y-middle);
  return {points,rho:vDot(x,y)/(vNorm(x)*vNorm(y))};
}
function descriptorChart(column,focus){
  const {points}=descriptorRanks(column),x=k=>110+20*k;
  const ticks=[1,5,10,15,20].map(k=>line(x(k),27,x(k),392,'#c3d5c8',1)+txt(x(k),19,k,14)).join('');
  return svg(612,436,'Rank by global index compared with electrochemical response, highest value first',ticks+points.map(({name,x:a,y:b})=>{
    const y=24+18*b,c=name===focus?'#bf471e':'#186b60';
    return `<g data-substrate="${name}" class="graphNode"><title>${name}: index rank ${a}, response rank ${b}</title>`+
      txt(12,y+4,name,14,'start')+line(x(a),y,x(b),y,c,name===focus?3:1.2)+
      `<circle cx="${x(a)}" cy="${y}" r="5" stroke="${c}" stroke-width="2" fill="#fffef6"/>`+
      dot(x(b),y,3.5,c)+txt(595,y+4,a+' / '+b,13,'end')+'</g>';
  }).join('')+txt(306,420,`Open: ${column===1?'nucleophilic':'electrophilic'} index · filled: assay AUC · 1 = highest`,15));
}
function ringTable(){
  return finiteTable(['Ring','NMR pKₐ','DFT pKₐ','C–H BDE','IE','ΔG ox'],adductBench.rings.rows.map(([name,n,...values])=>
    [name+' · '+n,...values.map((v,i)=>v==null?'N/R':v.toFixed(i<2?2:1))]));
}
function protonatedFraction(pH,pKa){
  return 1/(1+10**(pH-pKa));
}
function adductDeck(id,water){
  const m=structures[id];
  return `# Residua | ${id} | CID ${m.cids.join(', ')} | PM7 starting geometry, atom order preserved\n`+
    `! r2SCAN-3c TightSCF Opt NumFreq${water?' CPCM(Water)':''}\n* xyz 0 1\n`+
    m.atoms.map((el,i)=>el+' '+m.xyz[i].map(x=>x.toFixed(6)).join(' ')).join('\n')+'\n*\n';
}
function hydrationChart(selected){
  const x=e=>62-e*32,rows=adductBench.hydration.rows;
  const grid=[0,-3,-6,-9,-12].map(e=>line(x(e),31,x(e),372,'#cfdbd3',1)+txt(x(e),21,e,15)).join('');
  return svg(620,410,'Relative interaction energies in kcal/mol: DFT and MP2 by hydration complex',grid+
    rows.map(([k,n,,,dft,mp2],i)=>{
      const y=54+30*i+(n===2?34:0);
      return `<g data-water="${k}" class="graphNode"><title>Complex ${k}: ${dft} / ${mp2} kcal/mol</title>`+
        `<rect x="2" y="${y-14}" width="616" height="28" rx="5" fill="${k===selected?'#ffe4b9':'transparent'}"/>`+
        txt(9,y+5,k,16,'start')+line(x(dft),y,x(mp2),y,'#60877b',2)+dot(x(dft),y,5,'#096756')+
        dot(x(mp2),y,5,'#b55020')+txt(613,y+5,`${dft.toFixed(2)} / ${mp2.toFixed(2)}`,15,'end')+'</g>';
    }).join('')+txt(610,34,'1 water',13,'end')+line(6,224,615,224,'#b7cfc4',1)+txt(610,239,'2 waters',13,'end')+
    dot(116,395,5,'#096756')+txt(131,400,'DFT',16,'start')+dot(211,395,5,'#b55020')+txt(225,400,'MP2    ·    relative energy / kcal mol⁻¹',16,'start'));
}
function hydrationPanel(){
  const d=adductBench.hydration;
  return `<div class="labSplit" id="hydrationPanel"><div class="labPaper">
    ${calculated('Published DFT and MP2')}<h2>Water around glucosepane</h2>
    <div class="labControls">${labSelect('waterChoice','Complex',d.rows.map(([k,n,site])=>[k,`${k} · ${n} H₂O · ${site}`]),'II')}
    <button id="waterSVG">Energy plot SVG ↓</button></div><div class="scienceFigure" id="waterPlot"></div>
    <small>${d.source}. ${d.method}. ${cite([d.ref])} ${outbound(d.archive,'Open manuscript')}</small></div>
    <div class="labPaper"><div id="waterRead"></div><p>${d.scope}</p>
    <small>${d.bandNote} The published bands have no animation or sound. The separate force lab uses its own vectors.</small>
    <div class="labChips">${labLink('force','glucosepane')}${labLink('graph','glucosepane')}${labLink('evidence','glucosepane')}</div></div></div>`;
}
function showHydration(){
  const d=adductBench.hydration,k=$('#waterChoice').value;
  const [,n,site,control,dft,mp2,bands]=d.rows.find(r=>r[0]===k);
  const peers=d.rows.filter(([id,count,,ref])=>id!==k&&count===n&&ref===control);
  $('#waterPlot').innerHTML=hydrationChart(k);
  $('#waterRead').innerHTML=`<small>Complex ${k} · ${site} · ${n} H₂O</small><h2>${mp2.toFixed(2)} kcal/mol</h2>
    <p>MP2 relative interaction energy. DFT gives ${dft.toFixed(2)} kcal/mol. The authors used glucosepane control ${control}
    (${control==='I'?'internal hydroxyl interaction retained':'internal hydroxyl interaction disrupted'}). Compare like controls and water counts.</p>
    <h3>Calculated O–H bands</h3>${finiteTable(['Stretch','cm⁻¹','IR intensity¹'],bands.map(([label,f,v])=>[label,f.toFixed(2),v.toFixed(2)]))}
    <small>¹ Table 1 scale, not a measured spectrum.</small>`+
    (['I','II'].includes(k)?`<p>Water O–H lies ${(d.waterOH-bands[0][1]).toFixed(2)} cm⁻¹ below the paper’s isolated water reference (${d.waterOH} cm⁻¹).</p>`:'')+
    `<h3>Same control and water count</h3>`+(peers.length?finiteTable(['Difference','DFT','MP2'],peers.map(([id,,,,a,b])=>
      [k+' − '+id,(dft-a).toFixed(2),(mp2-b).toFixed(2)]))+'<small>kcal/mol. Negative means a more favorable calculated interaction for the selected complex. Neither method is ground truth.</small>':
      '<p>No matched comparison. Changing the reference fragment or number of waters would change the question.</p>');
  $('#waterSVG').onclick=()=>figureFile('glucosepane-hydration',$('#waterPlot svg'),{...d,selected:k,reference:refs[d.ref]});
}
function benchLab(params){
  const {quinone:q,rings:r}=adductBench,key=params.get('id');
  const first=Object.keys(q.marks).find(k=>q.marks[k]===key)||'CML';
  const ring=['mgh1','mgh2','mgh3'].indexOf(key);
  $('#workArea').innerHTML=`<div class="labControls">
    ${labSelect('benchSubstrate','Study substrate',q.rows.map(([k])=>[k,k]),first)}
    ${labSelect('benchIndex','Global DFT index',[[1,'Nucleophilic'],[2,'Electrophilic']],1)}
    <button id="benchSVG">Rank plot SVG ↓</button><button id="benchSave">Source tables JSON ↓</button>${labLink('quantum')}
    ${key==='glucosepane'?jump('CML assay',labHref('bench','cml')):jump('Glucosepane · MP2',labHref('bench','glucosepane'))}</div>
    <div class="labSplit"><div class="labPaper"><small>20 paired observations · rank 1 is highest</small>
      <h3>Where do the rankings disagree?</h3><div id="benchPlot" class="scienceFigure"></div></div>
      <div class="labPaper" id="benchRead"></div></div>
    <details class="labPaper"><summary>All 24 substrates · Tables 1 and 3 ${cite([q.ref])}</summary>
      ${finiteTable(['Substrate','Nucleophilic','Electrophilic','Assay AUC'],q.rows.map(([k,a,b,c])=>[k,a.toFixed(4),b.toFixed(4),c??'Not tabulated']))}</details>
    <div class="labSplit" id="ringBench"><div class="labPaper"><small>Three isomers · one exact mass</small><h2>The MG-H redox puzzle</h2>
      ${ringTable()}<p>${r.source}. N/R = not reported. Energies in kcal/mol. BDE is a bond dissociation energy; IE is an ionization energy. ΔG ox is a reaction free energy, not a barrier.</p>
      <small>${r.method}. ${cite([r.ref])}</small><div class="labChips">${labLink('unknown','mgh3')}${labLink('scheck','14')}</div></div>
      <div class="labPaper">${scenario('Single protonation equilibrium')}
      ${labSelect('ringChoice','Isomer',r.rows.slice(0,3).map(([k],i)=>[i,k]),ring<0?2:ring)}
      ${ranges('ringPH','pH',1,13,7.4,.1)}<div id="ringRead"></div></div></div>
    ${hydrationPanel()}
    <details class="labPaper" id="orcaSetup"><summary>Prepare a separate DFT calculation · ORCA input</summary>
      <p>Export a neutral singlet optimization and numerical frequency job starting from the selected isolated PM7 geometry. No job runs here. Check charge, protonation, stereochemistry and conformers first. This is a new protocol, not a reproduction of either paper. Numerical frequencies can be expensive.</p>
      <div class="labControls">${labSelect('benchModel','Starting geometry',labOptions(modelIds),modelIds.includes(key)?key:'cml')}
        ${labSelect('benchMedium','Environment',[['gas','Gas'],['water','CPCM water']],'gas')}<button id="benchInput">ORCA input ↓</button></div>
      <div id="returnHessian"></div><pre id="deckPreview"></pre></details>`;
  function draw(){
    const name=$('#benchSubstrate').value,col=+$('#benchIndex').value;
    const row=q.rows.find(x=>x[0]===name),id=q.marks[name],{points,rho}=descriptorRanks(col),p=points.find(x=>x.name===name);
    $('#benchPlot').innerHTML=descriptorChart(col,name);
    $('#benchRead').innerHTML=`${calculated('Published DFT · Table 3')}<h2>${name} · ${row[col].toFixed(4)}</h2>
      ${reported('Electrochemical fit · Table 1')}<h3>${p?'AUC '+row[3]:'No paired AUC'}</h3>
      <p>${p?`Index rank ${p.x} versus assay rank ${p.y}.`:'Excluded from both rankings, not treated as zero.'}
      Spearman ρ = ${rho.toFixed(3)} across the ${points.length} paired compounds.</p>
      <p>CML has a lower global nucleophilic index than lysine but a larger fitted area in this 4-methylbenzoquinone assay. A global descriptor can miss the local reactive group.</p>
      <small>${q.method}. Original index scales; area under the fitted response curve is neither a rate constant nor tissue reactivity. ${cite([q.ref])}</small>
      <div class="labChips">${id?fieldLink(id)+' '+labLink('graph',id):''}${name==='CEL'?labLink('tour','2L7U'):''}${id&&structures[id]?labLink('space',id):''}</div>`;
    $('#benchSVG').onclick=()=>figureFile('adduct-ranks',$('#benchPlot svg'),{...q,selected:name,column:q.columns[col],points,rho,url:refs[q.ref].url});
  }
  function renderRing(){
    readRanges();
    const i=+$('#ringChoice').value,[name,,obs,calc]=r.rows[i],pH=+$('#ringPH').value;
    $('#ringRead').innerHTML=`<h3>${name} · protonated fraction</h3>`+
      finiteTable(['Assumed pKₐ','Fraction'],[['NMR · Orn',percent(protonatedFraction(pH,obs))],['DFT · Me',percent(protonatedFraction(pH,calc))]])+
      `<p>These substituents differ. Their pKₐ gap is not a same-molecule prediction error. Protonating the MG-H3 ring raises its calculated BDE by ${(r.rows[3][4]-r.rows[2][4]).toFixed(1)} kcal/mol.</p>${linkTo('mgh'+(i+1))}`;
  }
  $('#benchSubstrate').onchange=$('#benchIndex').onchange=draw;
  $('#benchPlot').onclick=e=>{
    const k=e.target.closest('[data-substrate]')?.dataset.substrate;
    if(k){$('#benchSubstrate').value=k;draw();}
  };
  $('#ringChoice').onchange=$('#ringPH').oninput=renderRing;
  $('#benchSave').onclick=()=>downloadFile('adduct-bench.json',JSON.stringify({schema:graphSchema,adductBench,sources:Object.values(adductBench).map(d=>refs[d.ref])}),'application/json');
  $('#waterChoice').onchange=showHydration;
  $('#waterPlot').onclick=e=>{
    const id=e.target.closest('[data-water]')?.dataset.water;
    if(id){$('#waterChoice').value=id;showHydration();}
  };
  function deck(){
    const id=$('#benchModel').value,text=adductDeck(id,$('#benchMedium').value==='water');
    $('#deckPreview').textContent=text;
    $('#returnHessian').innerHTML=jump('Inspect a returned .hess file',labHref('force',id)+'&import=1');
    $('#benchInput').onclick=()=>downloadFile(id+'.inp',text,'text/plain');
  }
  $('#benchModel').onchange=$('#benchMedium').onchange=deck;
  draw();renderRing();deck();showHydration();
  if(ring>=0)$('#workArea').prepend($('#ringBench'));
  if(key==='glucosepane')$('#workArea').prepend($('#hydrationPanel'));
  if(params.has('input')){
    $('#orcaSetup').open=true;
    $('#workArea').prepend($('#orcaSetup'));
  }
}
