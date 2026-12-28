function dftGeometry(d){
  const xyz=d.atoms.map(a=>a.slice(1)),atoms=d.atoms.map(a=>a[0]),bonds=[];
  xyz.forEach((p,i)=>xyz.slice(0,i).forEach((q,j)=>{
    const r=vNorm(vSub(p,q));
    if(r<1.15*(atomStyle[atoms[i]][3]+atomStyle[atoms[j]][3]))
      bonds.push([i,j,atoms[i]!=='H'&&atoms[j]!=='H'&&r<1.4?2:1]);
  }));
  return {xyz,atoms,bonds,modes:[]};
}
function benchmarkPlot(d,raman){
  const x=f=>40+f*.204,peaks=d.bands.map(b=>b[raman?4:3]);
  const max=Math.max(...peaks)||1,exp=experimentalIR[d.id]?.[1]||[];
  return svg(740,246,'DFT sticks above PM7 positions and selected measured IR bands',
    txt(36,19,raman?'DFT Raman activity':'DFT IR intensity',15,'start')+
    d.bands.map((b,i)=>line(x(b[1]),115,x(b[1]),115-84*peaks[i]/max,'#10695c',3)).join('')+
    txt(36,138,'PM7',13,'start')+structures[d.id].modes.map(({f})=>line(x(f),144,x(f),161,'#9c5821',2)).join('')+
    (raman?'':txt(36,178,exp.length?'Gas IR · selected positions':'No measured series here',13,'start')+
    exp.map(([f])=>line(x(f),186,x(f),204,'#355993',3)).join(''))+
    [0,500,1000,1500,2000,2500,3000].map(f=>txt(x(f),232,f,14)).join(''));
}
// Natural transition orbitals in a supplied orthonormal MO basis. T is
// occupied-by-virtual. Return orbital coefficients, not inferred real-space data.
function transitionPairs(t){
  if(!Array.isArray(t)||!t.length||t.length>64||!t.every(row=>Array.isArray(row)&&row.length===t[0].length&&row.length>0&&row.length<=128&&row.every(x=>Number.isFinite(x)&&Math.abs(x)<100)))
    throw Error('Expected a rectangular transition matrix (up to 64 × 128).');
  const modes=symmetricModes(t.map(a=>t.map(b=>vDot(a,b)))).reverse();
  const sum=modes.reduce((s,m)=>s+m.value,0);
  if(sum<1e-10)throw Error('Empty transition.');
  return modes.filter(m=>m.value>sum*1e-9).map(({u,value})=>({
    weight:value/sum,hole:Array.from(u),particle:t[0].map((_,j)=>t.reduce((s,row,i)=>s+u[i]*row[j],0)/Math.sqrt(value))
  }));
}
// Reconstruct a Cs geometry from published internal coordinates (Table 2).
// C is at the origin, both H atoms lie in the yz plane.
const excitedFormaldehyde=[
  ['CC3 / aug-cc-pVTZ',1.326,1.089,118.3,36.8],
  ['CASPT2(12e,10o) / aug-cc-pVTZ',1.326,1.090,118.1,38.2],
  ['Experiment · ref. 69',1.323,1.098,118.4,34]
];
function excitedCoordinates([,co,ch,hch,tilt]){
  const t=tilt*Math.PI/180,a=hch*Math.PI/360;
  return [[co*Math.sin(t),0,co*Math.cos(t)],[0,0,0],...[1,-1].map(s=>[0,s*ch*Math.sin(a),-ch*Math.cos(a)])];
}
function quantumLab(params){
  const options=benchmarks.map((d,i)=>[i,molecularNames[d.id]+' '+d.conformer]);
  const start=labChoice(params,'id',Object.keys(solution),'formaldehyde');
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('dftModel','NIST geometry',options,0)}
    ${labSelect('dftBand','Activity',[[3,'IR · km/mol'],[4,'Raman · Å⁴/u']],3)}
    ${ranges('vibTemp','Temperature (K)',0,700,298)}${calculated('B3LYP / cc-pVTZ')}${labLink('bench','cml')}</div>
    <div class="labSplit"><div><div id="dftPlot" class="labPaper"></div><div id="dftTable"></div></div>
    <div><div class="labStage"><div class="stageCaption"><small id="geometrySource"></small><b id="dftTitle"></b></div>
    ${labCanvas('dftView','Selected geometry')}</div>
    <div class="labPaper" id="stateComparison">${labSelect('electronicState','Formaldehyde geometry',[['ground','S₀ · NIST B3LYP'],...excitedFormaldehyde.map(([name],i)=>[i,'S₁ · '+name])],'ground')}
      <div id="stateValues"></div><small>Reconstructed S₁ coordinates from Table 2 ${cite(['29140697'])}. Experimental puckering estimates vary (20.5–34°). The spectra and thermochemistry remain ground-state results.</small></div>
    <div class="labPaper" id="dftRead"></div></div></div>
    <h2>Solvation & charge response</h2><div class="labControls">${labSelect('qmSpecies','Fixed geometry',labOptions(Object.keys(solution)),start)}
    ${calculated('Local · OpenMOPAC PM7')}</div><div id="solvent"></div>
    <div class="labPaper"><h3>Protonation ensemble</h3>${scenario('Independent sites · hypothetical pKₐ values')}
      <div class="labControls">${ranges('ensemblePH','pH',0,14,7.4,.1)}${numberInput('acidPK','Acid pKₐ',4,-10,20)}${numberInput('basePK','Ammonium pKₐ',9,-10,20)}</div>
      <div id="microstates"></div><p>Illustrative ampholyte, not an assignment to the displayed structures. Henderson–Hasselbalch fractions assume no electrostatic coupling. Changing pH does not recalculate the electronic structures.</p>
    </div>
    <div class="twoLab"><div class="labPaper"><h3>Excited states & fluorescence</h3>
      ${calculated('TDDFT · formaldehyde')}<p>Vertical S₁ n → π* at TZVP: B3LYP 4.02 eV (308 nm); CAM-B3LYP 4.00 eV (310 nm). These energies do not give emission or brightness. Table S3 ${cite(['27959528'])}</p>
      ${reported('Assay · pentosidine')}<p>HPLC detection at 328 nm excitation / 378 nm emission ${cite(['29181026'])}. Instrument settings are not spectra. ${linkTo('glucosepane')} is poorly represented by fluorescence-only assays.</p>
      ${peakInput('Local optical spectrum · nm, intensity')}<div id="optical"></div></div>
    <div class="labPaper"><h3>Natural transition orbitals</h3>
      <p>Supply the occupied × virtual transition density in orthonormal orbitals. The default is a mathematical example, not an atlas molecule.</p>
      <label>Matrix (JSON)<textarea id="transition" rows="2">[[0.8,0],[0,0.6]]</textarea></label>
      <button id="solveNTO">Decompose</button><div id="ntos"></div>
      <p>Weights are squared singular values normalized to their sum. Signs are arbitrary. Coefficients are in your MO basis.</p>
      <label>Local excited-state geometry · XYZ <input id="excited" type="file" accept=".xyz"></label>
      <p id="excitedStatus"></p><button id="ground">Show DFT ground state</button></div></div>
    <p class="labNote">The excited geometry must use the NIST atom order. Only changes in ground-state bond distances are calculated. The file’s electronic state and method are not independently verified.</p>`;
  const view=moleculeView($('#dftView')),selected=()=>benchmarks[+$('#dftModel').value];
  $('#dftModel').value=Math.max(0,benchmarks.findIndex(d=>d.id===start));
  function speciation(){
    readRanges();
    const out=$('#microstates');
    try{
      const protonated=pk=>1/(1+10**(+$('#ensemblePH').value-pk)),a=protonated(readNumber('acidPK')),b=protonated(readNumber('basePK'));
      out.innerHTML=finiteTable(['Microstate','Charge','Fraction'],[
        ['COOH / NH₃⁺','+1',percent(a*b)],['COO⁻ / NH₃⁺',0,percent((1-a)*b)],
        ['COOH / NH₂',0,percent(a*(1-b))],['COO⁻ / NH₂','−1',percent((1-a)*(1-b))]]);
    }catch(e){out.textContent=e.message;}
  }
  $('#ensemblePH').oninput=$('#acidPK').oninput=$('#basePK').oninput=speciation;speciation();
  function geometry(){
    const d=selected(),m=dftGeometry(d),state=$('#electronicState').value;
    $('#stateComparison').hidden=d.id!=='formaldehyde';
    $('#geometrySource').textContent='Published DFT · S₀';
    $('#stateValues').innerHTML='<p>Ground state · planar, C=O 1.199 Å.</p>';
    if(d.id==='formaldehyde'&&state!=='ground'){
      const row=excitedFormaldehyde[+state];
      m.xyz=excitedCoordinates(row);
      $('#geometrySource').textContent=state==='2'?'Experiment · S₁':'Published calculation · S₁';
      $('#stateValues').innerHTML=`<p>C=O ${row[1]} Å · C–H ${row[2]} Å · H–C–H ${row[3]}° · out of plane ${row[4]}°.</p>`;
    }
    view.load(m);$('#dftTitle').textContent=molecularNames[d.id]+' '+d.conformer;
    $('#excitedStatus').textContent='';$('#excited').value='';
  }
  function update(){
    readRanges();
    const d=selected(),t=+$('#vibTemp').value,raman=$('#dftBand').value==='4';
    const {zpe,free}=vibrationEnergy(d.bands.map(b=>b[1]),t);
    $('#dftPlot').innerHTML=`<small>Unscaled wavenumber · cm⁻¹</small>${raman&&d.bands.every(b=>b[4]===null)?'<p>Raman activities not reported in this calculation.</p>':benchmarkPlot(d,raman)}
      <p>${outbound(d.url,'NIST CCCBDB · SRD 101')} · ${experimentalIR[d.id]?outbound(irSource(d.id),'Measured gas IR'):'No gas IR selected'} · ${labLink('spectra',d.id)}</p>
      ${d.id==='formaldehyde'?`<p>Assigned C=O stretch: 1746.1 measured, 1824 DFT, 1763 scaled DFT and 1841.02 PM7 cm⁻¹. ${modeLink(d.id,3)}</p>`:''}`;
    $('#dftTable').innerHTML=finiteTable(['Mode','Sym.','Harmonic','Scaled','IR','Raman'],d.bands.map(([s,f,g,i,r],j)=>[j+1,s,f,g,i,r??'—']));
    $('#dftRead').innerHTML=`<div class="labStats"><div><small>Dipole</small>${d.dipole} D</div><div><small>Mean α</small>${((d.polar[0]+d.polar[4]+d.polar[8])/3).toFixed(3)} Å³</div>
      <div><small>Fᵥᵢᵦ</small>${free.toFixed(2)} kJ/mol</div></div>
      <p>Zero point ${zpe.toFixed(2)} kJ/mol. Harmonic vibrational Helmholtz term includes ZPE; excludes translation, rotation and electronic contributions. Scaled column as published, not used in F.</p>
      ${d.id==='acrolein'?`<p>cis minus trans: ${((benchmarks[3].energy-benchmarks[2].energy)*2625.4996).toFixed(2)} kJ/mol at the tabulated electronic energies. Not a barrier or a population.</p>`:''}
      <details><summary>Cartesian positions (Å) & Mulliken charges</summary>${finiteTable(['Atom','x','y','z','q / e'],d.atoms.map(([a,...p],i)=>[a+(i+1),...p,d.charges[i]]))}</details>`;
  }
  function qm(){
    const id=$('#qmSpecies').value,m=structures[id],s=solution[id];
    $('#solvent').innerHTML=`<div class="twoLab"><div class="labPaper"><h3>${molecularNames[id]}</h3>
      <p>PM7 heat of formation: ${s.gas.heat.toFixed(2)} kcal/mol in vacuum → ${s.water.heat.toFixed(2)} with COSMO ε = 78.4. Same neutral coordinates; not a hydration free energy. ${labLink('electrons',id)}</p>
      ${finiteTable(['Atom','q gas','q COSMO','f⁺','f⁻'],s.gas.q.map((q,i)=>[atomCode(m,i),...[q,s.water.q[i],q-s.minus.q[i],s.plus.q[i]-q].map(x=>x.toFixed(3))]))}</div>
      <div class="labPaper"><h3>Bond indices</h3><p>Sum of squared interatomic density elements in the orthogonal PM7 approximation, not integer bond multiplicities.</p>
      ${finiteTable(['Atoms','Index','Å'],m.bonds.map(([i,j],k)=>[atomCode(m,i)+'–'+atomCode(m,j),s.orders[k],vNorm(vSub(m.xyz[i],m.xyz[j])).toFixed(3)]))}</div></div>
      <p class="labNote">OpenMOPAC 23.2.0 banner · PM7 single points. Condensed Fukui estimates f⁺ = q(N) − q(N+1), f⁻ = q(N−1) − q(N), gas-phase doublet ions at fixed geometry. A converged anion is not evidence of a bound state. These charge differences depend on method and population analysis; they do not establish site reactivity.</p>`;
  }
  $('#solveNTO').onclick=()=>{
    try{
      const list=transitionPairs(JSON.parse($('#transition').value));
      const fmt=v=>v.map(x=>x.toFixed(3)).join(', ');
      $('#ntos').innerHTML=finiteTable(['Weight','Hole','Particle'],list.map(p=>[(100*p.weight).toFixed(2)+'%',fmt(p.hole),fmt(p.particle)]));
    }catch{$('#ntos').textContent='Enter a nonzero rectangular numeric matrix, up to 64 × 128.';}
  };
  $('#electronicState').onchange=geometry;
  $('#ground').onclick=()=>{$('#electronicState').value='ground';geometry();};
  $('#excited').onchange=async e=>{
    const file=e.target.files[0],d=selected();
    if(!file)return;
    try{
      if(file.size>50000)throw Error();
      const lines=(await file.text()).trim().split(/\r?\n/);
      if(!e.target.isConnected||d!==selected()||file!==e.target.files[0])return;
      const m=dftGeometry(d);
      if(+lines[0]!==m.atoms.length||lines.length!==m.atoms.length+2)throw Error();
      const xyz=lines.slice(2).map((l,i)=>{
        const [atom,...v]=l.trim().split(/\s+/);
        if(atom!==m.atoms[i]||v.length!==3||!v.every(x=>Math.abs(+x)<1000))throw Error();
        return v.map(Number);
      });
      const length=(p,a,b)=>vNorm(vSub(p[a],p[b]));
      $('#excitedStatus').textContent=m.bonds.map(([a,b])=>atomCode(m,a)+'–'+atomCode(m,b)+' Δ '+(length(xyz,a,b)-length(m.xyz,a,b)).toFixed(4)+' Å').join(' · ');
      view.load({...m,xyz});$('#geometrySource').textContent='Imported XYZ · state unverified';
      $('#stateComparison').hidden=true;
    }catch{if(e.target.isConnected){geometry();$('#excitedStatus').textContent='Check XYZ positions and atom order (50 kB maximum).';}}
  };
  wirePeaks(peaks=>{
    if(!peaks){$('#optical').innerHTML='';return;}
    const max=Math.max(...peaks.map(p=>p[1])),end=Math.max(400,...peaks.map(p=>p[0]));
    $('#optical').innerHTML=svg(500,165,'Imported optical spectrum in nm',peaks.map(([f,h])=>line(15+f/end*460,130,15+f/end*460,130-h/max*110,'#16685e')).join('')+
      [308,328,378].map((v,i)=>line(15+v/end*460,8,15+v/end*460,130,i?'#bb6a30':'#3d65bf',1)).join('')+txt(250,154,'0 – '+end+' nm · imported',13))+'<small>Blue: formaldehyde calculation. Rust: pentosidine detector settings. Not peak assignments.</small>';
  });
  $('#qmSpecies').onchange=qm;$('#dftBand').onchange=$('#vibTemp').oninput=update;
  $('#dftModel').onchange=()=>{$('#electronicState').value='ground';geometry();update();};
  geometry();update();qm();$('#solveNTO').click();return ()=>view.dispose();
}
