const studioTools={
  compare:['Compare in 3D','Before & after','Align two structures, inspect changed bonds and match vibrations across their shared atoms.',comparisonLab],
  electrons:['Orbitals','Electronic surfaces','Rotate a frontier orbital or inspect the charge potential on the molecular surface.',electronLab],
  network:['Reaction map','One origin, many products','Follow a precursor across protein, DNA and RNA targets. Choose a branch to inspect the evidence.',networkLab],
  aging:['Tissues','Aging in tissue','Select a region to compare measurements and learn what accumulation can tell us about turnover.',agingLab],
  kinetics:['Kinetics','Kinetics & equilibrium','Explore a reversible 1:1 addition under constant exposure. Separate chemical equilibrium from ongoing replacement.',kineticsLab],
  protein:['Protein sites','Inside the fold','Locate a published site in an experimental structure, then inspect its neighbors at atomic resolution.',proteinLab],
  rna:['RNA damage','Damage to RNA','Explore changes to the message, the adaptor and the ribosome, from lost bases to altered translation.',rnaLab],
  ms:['Peptide MS/MS','Peptide mass spectrometry','Match a precursor, inspect its isotope envelope and test fragment assignments against a local peak list.',peptideLab],
  spectra:['IR spectra','Predictions & measurements','Compare PM7 normal modes with measured gas-phase IR band centers or import your own spectrum.',spectraLab],
  unusual:['Rare chemistry','Uncommon chemistry','Find less familiar products, competing pathways and the experiments that distinguish them.',rareLab]
};
let disposeStudio;
const labHref=(tool,id)=>`#studio?tool=${tool}${id?'&id='+id:''}`;
const labGo=(tool,id)=>{location.hash=labHref(tool,id);};
const labChoice=(params,key,options,fallback=options[0])=>options.includes(params.get(key))?params.get(key):fallback;
const labCanvas=(id,label)=>`<canvas tabindex="0" id="${id}" aria-label="${esc(label)}. Drag or use arrows to rotate, wheel or plus and minus to zoom, Home to reset."></canvas>`;
const labSelect=(id,label,options,selected)=>`<label>${label}<select id="${id}">${options.map(([k,name])=>`<option value="${esc(k)}" ${k===selected?'selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
function researchLinks(key){
  const output=[];
  const add=(title,tool,id,extra='')=>output.push(jump(title,labHref(tool,id)+extra));
  if(transformations[key.replace(/^d:/,'')])add('Before & after','compare',key.replace(/^d:/,''));
  const related=pathways.find(p=>p.links.includes(key));
  if(related)add('Reaction map','network',related.id,'&node='+encodeURIComponent(key));
  const tissue=tissueStudies.find(t=>t.links.includes(key));
  if(tissue)add('Tissue study','aging',tissue.id);
  const rna=rnaRecords.find(r=>'d:'+r.dna===key);
  if(rna)add('RNA comparison','rna',rna.id);
  for(const [k,p] of Object.entries(pockets)){
    const s=p.sites.find(s=>s.record===key||s.related?.includes(key));
    if(s)add(p.name,'protein',k,'&site='+s.seq);
  }
  const i=kineticSystems.findIndex(s=>s.id===key);
  if(i>=0)add('Simulate','kinetics',kineticKey(kineticSystems[i],i));
  if(peptideShifts.some(s=>s.id===key))add('MS/MS','ms',key);
  return output.length?`<div class="labChips">${output.join('')}</div>`:'';
}
function labDirectory(){
  return `<div class="labDirectory"><div><div class="eyebrow">Research lab / 10 tools</div>
    <h2>Follow the chemistry</h2><p>From an altered bond to a measured signal.</p></div>
    <div>${Object.entries(studioTools).map(([k,[title]],i)=>`<a href="${labHref(k)}"><small>${pad(i+1)}</small>${title}<span>↗</span></a>`).join('')}</div></div>`;
}
function openStudio(params){
  const keys=Object.keys(studioTools),tool=labChoice(params,'tool',keys);
  const [,title,description,open]=studioTools[tool];
  document.title=title+' · Residua';
  page.innerHTML=`<section class="wrap studio"><div class="studioMenu" aria-label="Research tools">
    ${keys.map(k=>`<a href="${labHref(k)}" ${k===tool?'aria-current="true"':''}>${studioTools[k][0]}</a>`).join('')}</div>
    <div class="studioHeading"><div><div class="eyebrow">Research lab / ${pad(keys.indexOf(tool)+1)}</div><h1>${title}</h1></div><p>${description}</p></div>
    <div id="workArea"></div></section>`;
  disposeStudio=open(params);
  const menu=$('.studioMenu'),active=$('.studioMenu [aria-current]');
  if(menu.scrollWidth>menu.clientWidth)menu.scrollLeft=active.getBoundingClientRect().left-menu.getBoundingClientRect().left-(menu.clientWidth-active.offsetWidth)/2;
}

function projectedModel(m){
  const points=m.frame||m.xyz,axes=modelAxes(points);
  const oriented=points.map(p=>rotatePoint(axes,p)),mid=modelCenter(oriented);
  const scale=Math.min(...[0,1].map(k=>(k?70:117)/Math.max(...oriented.map(p=>Math.abs(p[k]-mid[k])+.25))));
  const q=m.xyz.map(p=>{const v=vSub(rotatePoint(axes,p),mid);return [135+v[0]*scale,85-v[1]*scale];});
  const sticks=m.bonds.map(([i,j])=>line(...q[i],...q[j],'#456d68',m.trace?1.4:2.4)).join('');
  return svg(270,170,'Structural projection',sticks+q.map((p,i)=>{
    const marked=m.highlights?.includes(i);
    return (marked?dot(...p,m.trace?5:10,'#ebac49'):'')+dot(...p,m.trace?1:m.atoms[i]==='H'?3.5:6.5,marked&&m.trace?'#bc492a':atomStyle[m.atoms[i]][1]);
  }).join(''));
}
function printStudio(leaf){
  const pair='ogc',{a,b,delta}=alignModels(pair);
  const energyRows=modelIds.map(id=>{
    const [h,l]=electrons[id].energies;
    return `<tr><td>${molecularNames[id]}</td><td>${h.toFixed(3)}</td><td>${l.toFixed(3)}</td><td>${(l-h).toFixed(3)}</td><td>${vNorm(electrons[id].dipole).toFixed(2)}</td></tr>`;
  });
  leaf('Research lab · 01',`<h1>Before &amp; after</h1><div class="printPair">${[a,b].map((m,i)=>`<div><h3>${i?'8-oxoG · C':'G · C'}</h3>${projectedModel(m)}</div>`).join('')}</div>
    <p>${transformations[pair][2]} Gold marks changes in heavy-atom connectivity or bond order. Shared-atom RMSD after rigid fitting: ${(Math.hypot(...delta)/Math.sqrt(delta.length)).toFixed(3)} Å. These endpoints are not a reaction trajectory.</p>
    <h3>Comparison index</h3><div class="labIndex pairedIndex">${Object.entries(transformations).map(([k,[start]])=>`<div>${molecularNames[start]} → ${molecularNames[k]}</div>`).join('')}</div>
    <p>For dimers and glucosepane only one starting arm is aligned. In the 8-oxoG partner comparison, the second base is exchanged, not chemically converted. RMSD describes the mapped subset of these gas-phase models only.</p>`,'lab-guide');
  for(let i=0;i<energyRows.length;i+=22)leaf('Research lab · 02',`<h1>Frontier orbitals</h1><p>PM7 orbital energies and gap in eV; molecular dipole magnitude in debye. The gap is not an optical transition energy.</p>
    <table class="modeTable"><thead><tr><th>Model</th><th>HOMO</th><th>LUMO</th><th>Gap</th><th>Dipole</th></tr></thead><tbody>${energyRows.slice(i,i+22).join('')}</tbody></table>
    <p>In the HTML, phase surfaces use a Slater basis approximation. Potential colors are estimated from partial charges, not electron-density measurements. ${outbound(mopacPaper,'OpenMOPAC')}</p>`);
  for(let i=0;i<pathways.length;i+=8)leaf('Research lab · 03',`<h1>Reaction map</h1><p>Shared origin does not imply a single reaction step or a shared yield. Follow individual products in the catalogues for context and evidence.</p>${pathways.slice(i,i+8).map(p=>`<div class="labPrintRow"><b>${p.name} · ${p.mechanism}</b><p>${p.links.map(k=>fieldRecord(k).name).join(' · ')}</p></div>`).join('')}`);
  for(let i=0;i<tissueStudies.length;i+=4)leaf('Research lab · 04',`<h1>Aging in tissue</h1>${tissueStudies.slice(i,i+4).map(t=>`<div class="labPrintRow"><h3>${t.tissue} · ${t.name}</h3>${tissueBars(t)}<p>${t.species}. ${t.note} ${cite(t.refs)}</p></div>`).join('')}`);
  const e=kineticSystems.find(k=>k.id==='hne'),input={...e.kinetics,concentration:1e-5,repair:0,halfLife:0};
  leaf('Research lab · 05',`<h1>What accumulates?</h1><p>${e.system} · ${e.conditions}. ${e.rate}. ${cite([e.ref])}</p>
    <div class="printedPlot">${kineticPlot(reactionModel({...input,halfLife:43200}),reactionModel(input),172800)}</div>
    <p>Illustrative constant exposure to 10 µM free aldehyde. The dashed curve uses association and dissociation alone; green adds a hypothetical 12-hour replacement half-life. The curves are calculations, not observations.</p>
    <p>For an initially unmodified population, f(t) = a(1 − exp(−λt))/λ. Here a = kₒₙ[B], and λ = a + kₒff + repair + replacement. Zero total rate gives f(t) = 0. The apparent standard reaction energy, ${e.equilibrium.dg.toFixed(2)} kJ/mol, uses the reported dissociation constant, not the replacement rate.</p>`);
  for(const [id,p] of Object.entries(pockets)){
    leaf('Research lab · 06',`<h1>${p.name}</h1><p>${outbound('https://www.rcsb.org/structure/'+p.pdb,p.pdb)} · ${p.resolution.toFixed(2)} Å · Chain ${p.chain} · X-ray reference, not a damaged structure.</p>
      <div class="printPair">${[true,false].map(t=>projectedModel(proteinModel(p,p.sites[0],t))).join('')}</div>
      <p>Left: Cα trace. Right: local 7 Å environment. Gold marks ${p.sites[0].res}${p.sites[0].seq}. Area estimates use a 1.4 Å solvent probe on the indicated anchor, not the whole residue. Waters and ligands excluded.</p>
      ${p.sites.map(s=>`<div class="labPrintRow"><b>${s.res}${s.seq} · ${s.atoms[s.focus][1]} · ${s.area} Å²</b> ${s.note} ${cite([s.ref])}</div>`).join('')}`);
  }
  for(let i=0;i<rnaRecords.length;i+=5)leaf('Research lab · 07',`<h1>Damage to RNA</h1>${rnaRecords.slice(i,i+5).map(r=>`<div class="labPrintRow rnaPrint"><small>${r.context} / ${r.route} / ${r.level}</small><h3>${r.name} · ${r.site} → ${r.product}</h3><p>${r.change} ${r.fate} ${cite(r.refs)}</p></div>`).join('')}`);
  const seq='PEPTIDEK',mod=peptideShifts.find(s=>s.id==='cml'),comp=composition([...[...seq].map(k=>residueFormula[k]),'H2O',mod.formula]);
  leaf('Research lab · 08',`<h1>Localizing a mass shift</h1><p>${seq} · CML at Lys8 · ${comp.formula} · [M+2H]²⁺ ${(comp.mass/2+protonMass).toFixed(6)} m/z. Theoretical example, not a sample assignment.</p>
    <div class="printedPlot">${envelopePlot(isotopeEnvelope(comp,2))}</div><p>Relative nominal isotope abundances (%). The following singly charged y ions retain the shift; the b ions do not. A mass match does not distinguish CML from GALA.</p>
    <div class="labIndex">${fragmentIons(seq,7,mod.da,1,false).map(v=>`<div>${v.name} · ${v.mz.toFixed(5)} m/z</div>`).join('')}</div>
    <p>${outbound('https://physics.nist.gov/PhysRefData/Compositions/index.html','NIST atomic masses and isotope abundances')}</p>`);
  for(const [id,[,bands]] of Object.entries(experimentalIR)){
    leaf('Research lab · 09',`<h1>${molecularNames[id]} · infrared</h1><p>PM7 normal modes above, gas-phase IR band centers below. Axis in cm⁻¹. Measured line heights are not supplied.</p>
      <div class="printedPlot">${bandPlot(structures[id],bands.map(([f])=>[f,1]),-1,1,false)}</div>
      <div class="labIndex">${bands.map(([f,label])=>`<div>${f} · ${label}</div>`).join('')}</div>
      <p>Assignments refer to the experimental bands, not to the nearest computed frequency. ${outbound(irSource(id),'NIST Chemistry WebBook · Shimanouchi')}</p>`);
  }
  leaf('Research lab · 10',`<h1>Uncommon chemistry</h1><p>Use the product names to locate the illustrated catalogue entries and primary sources.</p>${Object.entries(rareFamilies).map(([name,keys])=>`<div class="labPrintRow"><h3>${name}</h3><p>${keys.split(' ').map(k=>byId(k).name).join(' · ')}</p></div>`).join('')}`);
}
