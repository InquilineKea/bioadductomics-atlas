// Residue formulas exclude water. Add one H2O for the two free termini.
const residueFormula={
  A:'C3H5NO',R:'C6H12N4O',N:'C4H6N2O2',D:'C4H5NO3',C:'C3H5NOS',E:'C5H7NO3',
  Q:'C5H8N2O2',G:'C2H3NO',H:'C6H7N3O',I:'C6H11NO',L:'C6H11NO',K:'C6H12N2O',
  M:'C5H9NOS',F:'C9H9NO',P:'C5H7NO',S:'C3H5NO2',T:'C4H7NO2',W:'C11H10N2O',Y:'C9H9NO2',V:'C5H9NO'
};
const protonMass=1.007276466621;
// Relative abundance, nominal offset and precise mass difference from light isotope.
const isotopes={
  H:[[.999885,0,0],[.000115,1,1.006276746]],
  C:[[.9893,0,0],[.0107,1,1.003354835]],
  N:[[.99636,0,0],[.00364,1,.997034894]],
  O:[[.99757,0,0],[.00038,1,1.004217137],[.00205,2,2.004244993]],
  S:[[.9499,0,0],[.0075,1,.999387735],[.0425,2,1.99579583],[.0001,4,3.9950095]]
};
const peptideIds=new Set(`fl cml gala cma ghdh cel gh1 mgh1 mgh2 mgh3 thp apy soh so2 so3 meto meto2 dopa nfk oxohis oxindole
  ssg persulfide deam gln hne acrolein acrma crotonma fdp mda acetyl succinyl glutaryl malonyl formyl nitro sno succination
  ita trpooh tyrooh xylonyl lyxonyl kme1 kme2 kme3 rme1 adma sdma cysme his1me his3me propionyl butyryl isobutyryl
  crotonyl bhb methylmalonyl hmg mgc mgl d2hg l2hg acetonyl sacetyl dhagly polyacr
  hyp3 hyp4 hypox hyl hyl3 hyl4 hyasn hyasp hyarg hyhis hyleu`.split(/\s+/));
const peptideShifts=shifts.filter(s=>peptideIds.has(s.id));
function composition(formulas){
  const counts={};
  for(const formula of formulas){
    for(const [i,part] of formula.split('-').entries())for(const [,el,n] of part.matchAll(/([A-Z][a-z]?)(\d*)/g)){
      counts[el]=(counts[el]||0)+(i?-1:1)*Number(n||1);
    }
  }
  let mass=0,formula='';
  for(const el of Object.keys(counts).sort()){
    if(!isotopes[el]||counts[el]<0)throw Error('Unsupported composition');
    if(counts[el])formula+=el+(counts[el]>1?counts[el]:'');
    mass+=counts[el]*elementMass[el];
  }
  return {counts,mass,formula};
}
function isotopeEnvelope({counts,mass},z){
  // In each nominal mass bin, propagate probability and first mass moment.
  let bins=[[1,0]];
  for(const [el,count] of Object.entries(counts))for(let n=0;n<count;n++){
    const next=Array.from({length:12},()=>[0,0]);
    bins.forEach(([p,moment],i)=>{
      for(const [fraction,offset,extra] of isotopes[el]){
        const bin=next[i+offset];if(!bin)continue;
        bin[0]+=p*fraction;bin[1]+=(moment+p*extra)*fraction;
      }
    });
    bins=next;
  }
  const max=Math.max(...bins.map(b=>b[0]));
  return bins.flatMap(([p,sum],i)=>p>max*.00001?[[i,(mass+sum/p)/z+protonMass,100*p/max]]:[]);
}
function fragmentIons(sequence,site,shift,z,loss){
  return proteoformIons(sequence,Array.from(sequence,(_,i)=>i===site?shift:0),z,loss);
}
function proteoformIons(sequence,deltas,z=1,loss=false){
  const masses=[...sequence].map((aa,i)=>composition([residueFormula[aa]]).mass+deltas[i]);
  const total=masses.reduce((s,v)=>s+v),water=composition(['H2O']).mass;
  const ions=[];
  let prefix=0;
  for(let i=1;i<masses.length;i++){
    prefix+=masses[i-1];
    for(const [series,count,neutral,modified,part] of [['b',i,prefix,deltas.slice(0,i).some(Boolean),sequence.slice(0,i)],['y',masses.length-i,total-prefix+water,deltas.slice(i).some(Boolean),sequence.slice(i)]]){
      const losses=[''];
      if(loss&&/[STED]/.test(part))losses.push('H2O');
      if(loss&&/[RKNQ]/.test(part))losses.push('NH3');
      for(const formula of losses){
        const mz=(neutral-(formula?composition([formula]).mass:0))/z+protonMass;
        ions.push({name:series+count+(formula?'-'+formula:''),modified,mz});
      }
    }
  }
  return ions;
}
function matchFragments(ions,peaks,ppm){
  const possible=[];
  for(const ion of ions){
    let lo=0,hi=peaks.length;
    const tol=ion.mz*ppm/1e6;
    while(lo<hi){const mid=(lo+hi)>>1;if(peaks[mid][0]<ion.mz-tol)lo=mid+1;else hi=mid;}
    for(let i=lo;i<peaks.length&&peaks[i][0]<=ion.mz+tol;i++){
      if(peaks[i][1]>0)possible.push([ion,i,1e6*(peaks[i][0]-ion.mz)/ion.mz]);
    }
  }
  const used=new Set();
  for(const [ion,i,error] of possible.sort((a,b)=>Math.abs(a[2])-Math.abs(b[2]))){
    if(used.has(i)||ion.hit)continue;
    used.add(i);ion.hit={error,observed:peaks[i][0],intensity:peaks[i][1]};
  }
  return used.size;
}
function fragmentPlot(ions,peaks){
  const matched=new Set(ions.flatMap(v=>v.hit?[v.hit.observed]:[]));
  const max=Math.max(...ions.map(v=>v.mz),...peaks.map(p=>p[0]));
  const high=Math.max(...peaks.map(p=>p[1]))||1;
  const x=v=>29+v/max*726;
  let body=txt(29,18,peaks.length?'Measured · intensity':'No experimental peaks loaded',14,'start');
  for(let k=0;k<=5;k++){
    const v=k*max/5;
    body+=line(x(v),27,x(v),184,'#dce4da',1)+txt(x(v),128,v.toFixed(1),13,k===0?'start':k===5?'end':'middle');
  }
  for(const [mz,intensity] of peaks)body+=line(x(mz),106,x(mz),106-75*intensity/high,matched.has(mz)?'#0a7462':'#929d9a',1.8);
  for(const ion of ions){
    body+=`<g><title>${ion.name} · ${ion.mz.toFixed(5)} m/z</title>${line(x(ion.mz),140,x(ion.mz),ion.name.includes('-')?162:183,ion.name[0]==='b'?'#13796e':'#be542a',2)}</g>`;
  }
  return svg(786,218,'Measured peaks above, predicted b and y positions below, in m/z',body+txt(29,208,'Predicted m/z · b green / y rust · short marks indicate losses',14,'start'));
}
function envelopePlot(envelope){
  return svg(530,180,'Nominal isotope clusters, relative peak height',envelope.map(([i,mz,intensity],k)=>{
    const x=26+k*478/Math.max(1,envelope.length-1);
    return `<g><title>${mz.toFixed(6)} m/z · ${intensity.toFixed(3)}%</title>${line(x,147,x,147-115*intensity/100,k?'#29786a':'#c14d28',8)}
      ${txt(x,167,'M+'+i,13)}${txt(x,135-115*intensity/100,intensity<.05?'&lt;0.05':intensity.toFixed(1),12)}</g>`;
  }).join(''));
}
function peptideLab(params){
  const id=labChoice(params,'id',peptideShifts.map(m=>m.id),'cml');
  const zOptions=Array.from({length:6},(_,i)=>[i+1,'+'+(i+1)]);
  const first=peptideShifts.find(m=>m.id===id);
  const example='PEKTIDEK';
  const sequence=id==='hyp3'||id==='hyp4'?'GLPGPIGPPGPR':siteCodes(first).includes('K')?example:'PEP'+siteCodes(first).match(/[ACDEFGHIKLMNPQRSTVWY]/)[0]+'IDEK';
  $('#workArea').innerHTML=`<div class="labPaper"><div class="labControls">
    <label>Peptide<input id="sequence" value="${sequence}" maxlength="80" spellcheck="false"></label>
    ${labSelect('precursorZ','Precursor',zOptions,2)}
    ${labSelect('msShift','Single-site assignment',peptideShifts.map(s=>[s.id,byId(s.id).name]),id)}
    ${labSelect('msPosition','Site',[])}
    ${labSelect('ionZ','Fragments',zOptions,1)}<label><input type="checkbox" id="losses"> H₂O / NH₃ losses</label></div>
    <div class="labControls"><label>Observed precursor m/z (optional)<input id="precursorMz" type="number" min=".01" step="any" placeholder="Measured m/z"></label>
    ${numberInput('massPpm','Tolerance (ppm)',10,.01,500)}<button id="msExport">Export ions ↓</button></div>
    <div id="precursorHits"></div></div>
    <div id="msOutput"></div>${peakInput('MS/MS peak list · m/z, intensity')}<div id="fragments"></div>
    <p class="labNote">Linear peptides with free termini, positive [M+zH]ᶻ⁺ ions. Choose one retained, single-site modification. Crosslinks, terminal-only assignments, ion adducts and labile fragmentation pathways need separate analysis. Isotope bars show approximate natural abundances, grouped by nominal offset, with centroid m/z for the first 12 clusters above 0.001% relative intensity. ${outbound('https://physics.nist.gov/PhysRefData/Compositions/index.html','NIST isotope tables')}. b/y ions are theoretical, not predicted intensities. Optional water (STED) and ammonia (RKNQ) losses are sequence heuristics. Upload centroided CSV or TSV, two numeric columns. Greedy nearest-ppm matches use each peak once; counts are not identifications or localization probabilities.</p>`;
  let peaks=[];
  const out=$('#msOutput'),list=$('#fragments'),hitList=$('#precursorHits'),save=$('#msExport');
  function update(){
    hitList.innerHTML=list.innerHTML='';save.disabled=true;
    try{
      const seq=$('#sequence').value.trim().toUpperCase(),z=+$('#precursorZ').value,ionZ=+$('#ionZ').value;
      if(!/^[ACDEFGHIKLMNPQRSTVWY]{2,80}$/.test(seq))throw Error('Use 2–80 standard one-letter amino acids.');
      if(ionZ>z)throw Error('Fragment charge must not exceed precursor charge.');
      const ppm=readNumber('massPpm'),mod=peptideShifts.find(s=>s.id===$('#msShift').value);
      const formulas=[...[...seq].map(a=>residueFormula[a]),'H2O'],native=composition(formulas),modified=composition([...formulas,mod.formula]);
      const mz=modified.mass/z+protonMass,obs=$('#precursorMz');
      if(!obs.checkValidity())throw Error('Enter a positive observed m/z.');
      const measured=obs.value?obs.valueAsNumber:mz;
      const compatible=s=>[...seq].flatMap((aa,i)=>siteCodes(s).includes(aa)?[i]:[]);
      const hits=peptideShifts.map(s=>{
        const calc=(native.mass+s.da)/z+protonMass;
        return {s,error:1e6*(measured-calc)/calc};
      }).filter(({s,error})=>Math.abs(error)<=ppm&&compatible(s).length).sort((a,b)=>Math.abs(a.error)-Math.abs(b.error));
      hitList.innerHTML=`<small>${obs.value?'Observed':'Theoretical'} precursor · ${hits.length} mass candidates</small>
        <div class="labChips">${hits.map(({s,error})=>`<button data-ms="${s.id}" aria-pressed="${s===mod}">${byId(s.id).name} · ${error.toFixed(2)} ppm</button>`).join('')}
        ${jump('All ΔM matches','#omics?mass='+((measured-protonMass)*z-native.mass).toFixed(6))}</div>`;
      const pos=$('#msPosition'),sites=compatible(mod);
      const last=!pos.options.length&&id==='hyp3'?7:+pos.value;
      pos.innerHTML=sites.map(i=>`<option value="${i}">${seq[i]}${i+1}</option>`).join('');
      if(!sites.length)throw Error('No compatible residue. Choose another assignment or sequence.');
      if(sites.includes(last))pos.value=last;
      const site=+pos.value,ions=fragmentIons(seq,site,mod.da,ionZ,$('#losses').checked),matches=matchFragments(ions,peaks,ppm);
      const siteScores=peaks.length&&sites.length>1?sites.map(i=>{
        const variants=fragmentIons(seq,i,mod.da,ionZ,false);
        return {i,hits:matchFragments(variants,peaks,ppm)};
      }).sort((a,b)=>b.hits-a.hits):[];
      const envelope=isotopeEnvelope(modified,z);
      out.innerHTML=`<div class="twoLab"><div class="labPaper"><small>${modified.formula} / ${seq[site]}${site+1}</small>
        <h2>${mz.toFixed(6)} m/z</h2><p>Neutral mass ${modified.mass.toFixed(6)} Da · ΔM ${fmtMass(mod.da)} Da · Δm/z ${fmtMass(mod.da/z)}</p>
        <p>${mod.basis} ${cite([sourceFor(mod)])}</p>${linkTo(mod.id)}</div>
        <div class="labPaper"><small>Nominal isotope envelope · % of base peak</small>${envelopePlot(envelope)}
        <small>${envelope.slice(0,4).map(([i,v])=>`M+${i} ${v.toFixed(4)}`).join(' · ')}</small></div></div>`;
      list.innerHTML=`<h3>${ions.length} theoretical ions${peaks.length?` · ${matches} matched`:''}</h3>
        ${siteScores.length?`<small>Compare positions · matched b/y ions excluding losses, including shared ions</small><div class="labChips">${siteScores.map(({i,hits})=>`<button data-localize="${i}" aria-pressed="${i===site}">${seq[i]}${i+1} · ${hits} hits</button>`).join('')}</div>`:''}
        <div class="fragmentPlot">${fragmentPlot(ions,peaks)}</div>
        <div class="ionTable"><table><thead><tr><th>Ion / +${ionZ}</th><th>Calculated</th><th>Observed</th><th>ppm</th><th>Intensity</th></tr></thead>
        <tbody>${ions.map(v=>`<tr class="${v.hit?'foundIon':''}"><td>${v.name}${v.modified?' *':''}</td><td>${v.mz.toFixed(5)}</td><td>${v.hit?.observed.toFixed(5)??'—'}</td><td>${v.hit?.error.toFixed(2)??'—'}</td><td>${v.hit?.intensity??'—'}</td></tr>`).join('')}</tbody></table></div>
        <small>* Retains the selected modification. Compare a different site to see which fragments change.</small>`;
      save.disabled=false;
      save.onclick=()=>exportStructure('Residua-fragments.csv','peptide,site,assignment,ion,z,modified,mz,observed,ppm,intensity\n'+
        ions.map(v=>[seq,site+1,mod.id,v.name,ionZ,v.modified,v.mz,v.hit?.observed,v.hit?.error,v.hit?.intensity].join(',')).join('\n'));
    }catch(e){out.textContent=e.message;}
  }
  $('#workArea .labPaper').oninput=update;
  hitList.onclick=e=>{if(e.target.dataset.ms){$('#msShift').value=e.target.dataset.ms;update();}};
  list.onclick=e=>{if(e.target.dataset.localize){$('#msPosition').value=e.target.dataset.localize;update();}};
  wirePeaks(data=>{peaks=data||[];update();});update();
}
