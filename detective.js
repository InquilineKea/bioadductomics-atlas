const diagnosticIons={kme1:98.096,acetyl:126.091,propionyl:140.107,butyryl:154.123};
const isobarTests={
  C3H4O:'For lysine, compare standards by trapped ion mobility. Reverse-phase retention can overlap for acrolein and propionylation. Check light-exposed citrate buffer.',
  C4H6O:'Distinguish branched and straight-chain standards by co-injection. A crotonaldehyde Michael product retains an aldehyde.',
  C2H2O2:'Separate a secondary amine (CML) from an amide (GALA) with authentic standards and site fragments. Check hydrolysis controls.',
  C4H4O3:'Succinyl and methylmalonyl require isomer-resolving evidence, not tighter mass accuracy.',
  C5H6O4:'Localize the target atom first. Stereoselective separation or stereochemically defined standards are needed for D versus L.',
  C2H4:'Two singly methylated residues can share this mass; require sequence ions between sites.',
  C6H8O4:'Distinguish a single-site product from an Arg–Arg link with partner-specific fragments. Two independent +72.021129 shifts can also sum to this mass. On lysine, dideoxyosone and HMG require structure-specific evidence.',
  C6H10O5:'A rearranged ketoamine and a labile imine are isobaric. Test reversibility and preparation artifacts.',
  C3H6:'Trimethylation is close in nominal mass to acetylation, not exact mass. Check resolving power.'
};
const ambiguityExamples=[
  ['propionyl','Propionyl or acrolein?','acrma'],['cml','CML or GALA?','gala'],['midal','One site or a bridge?','thp'],
  ['succinyl','Acyl isomers','methylmalonyl'],['d2hg','D or L?','l2hg'],['kme3','Nominal +42','acetyl'],['isoasp','Mass-silent changes','rasp']
];
function suggestedPair(id){
  const example=ambiguityExamples.find(row=>row[0]===id||row[2]===id);
  return [id,example?.[0]===id?example[2]:example?.[0]];
}
const shiftClass=s=>byId(s.id).type;
const retainedCarbons=formula=>{const match=formula.split('-')[0].match(/C(?![a-z])(\d*)/);return match?Number(match[1]||1):0;};
function ambiguitySearch({mass,tol,c,site,kind,hide,compare,peaks}){
  const massHits=shifts.filter(s=>Math.abs(s.da-mass)<=tol);
  const labelled=massHits.filter(s=>retainedCarbons(s.formula)>=c);
  const localized=labelled.filter(s=>siteCodes(s).includes(site));
  const topology=localized.filter(s=>!kind||kind===shiftClass(s));
  const hits=topology.filter(s=>!hide||byId(s.id).level!=='Artifact').map(s=>{
    const ion=diagnosticIons[s.id];
    const diagnostic=!c&&ion&&peaks.some(([mz,y])=>y>0&&Math.abs(ion-mz)<=.005);
    return {...s,kind:shiftClass(s),ion,diagnostic:!!diagnostic,error:(mass-s.da)*1000,...compare(s.id)};
  }).sort((a,b)=>a.conflicts-b.conflicts||b.agreements-a.agreements||Number(b.diagnostic)-Number(a.diagnostic)||Math.abs(a.error)-Math.abs(b.error));
  const remaining=hits.filter(s=>!s.conflicts),untested=remaining.filter(s=>!s.agreements);
  const counts=[['Mass window',massHits.length],['Label count',labelled.length],['Target',localized.length],
    ['Link class',topology.length],['Visible',hits.length],['No conflict',remaining.length]];
  return {hits,counts,untested:untested.length,remaining:remaining.length,formulas:[...new Set(remaining.map(s=>s.formula))]};
}
function discriminate(a,b,windows){
  const common=[...new Set(siteCodes(a))].filter(x=>siteCodes(b).includes(x));
  const result=[
    ['Composition',a.formula===b.formula?'Same formula · mass cannot separate':'Different formulas · compare exact masses'],
    ['Target',common.length?'Shared: '+common.map(short).join(', '):'Different · localize the site'],
    ['Attachment',shiftClass(a)===shiftClass(b)?'Same catalogue class':'Different · check covalent partners']
  ];
  for(const [i,label] of ['Retention (min)','Mobility (1/K₀)'].entries()){
    const x=a.standard?.[i],y=b.standard?.[i];
    const distance=x==null||y==null?null:Math.abs(x-y);
    result.push([label,distance===null?'Two matched standards needed':
      `${distance>2*windows[i]+1e-12?'Disjoint':'Overlapping'} windows · Δ ${+distance.toFixed(6)} vs 2× tolerance ${+(2*windows[i]).toFixed(6)}`]);
  }
  return result;
}
function separationAudit(hits,windows){
  const pairs=[];
  for(const [i,a] of hits.entries())for(const b of hits.slice(i+1)){
    const disjoint=windows.map((w,k)=>{
      const x=a.standard?.[k],y=b.standard?.[k];
      return x==null||y==null?null:Math.abs(x-y)>2*w+1e-12;
    });
    pairs.push({a:a.id,b:b.id,sameFormula:a.formula===b.formula,mDa:Math.abs(a.da-b.da)*1000,disjoint});
  }
  return pairs;
}
function ambiguityPanel(result,windows,choice){
  const {hits,remaining,untested,counts,formulas}=result;
  const options=hits.map((s,i)=>[i,byId(s.id).name+' · '+s.formula]);
  const indices=[0,1].map(k=>{const i=hits.findIndex(s=>s.id===choice[k]);return i<0?k:i;});
  if(indices[0]===indices[1])indices[1]=indices[0]===0?1:0;
  const [a,b]=indices.map(i=>hits[i]);
  const pairs=separationAudit(hits,windows);
  const label=remaining===1?'assignment remains':'assignments remain';
  return `<div class="labPaper"><small>Ambiguity audit · mass assignments, not unique chemical structures</small>
    <h2>${remaining} ${label} without a standard conflict</h2>
    <div class="auditSteps">${counts.map(([name,n])=>`<div><small>${name}</small><b>${n}</b></div>`).join('')}</div>
    <p>${formulas.length} net formula${formulas.length===1?'':'s'} among survivors · ${untested} with neither retention nor mobility tested. ${!hits.length?'No library match under these assumptions.':!remaining?'Every visible assignment conflicts with at least one reference. Check the input and standards.':remaining===1?'One surviving entry does not prove identity.':'Missing reference values leave candidates open.'} Diagnostic peaks rank but do not exclude.</p>
    ${hits.length>1?`<div class="labControls">${labSelect('hypothesisA','Compare A',options,indices[0])}${labSelect('hypothesisB','Against B',options,indices[1])}</div>
    ${[a,b].map(s=>`<p>${linkTo(s.id)} · ${massSites(s)} · ${fmtMass(s.da)} Da · ${s.conflicts?'Standard conflict':s.agreements?'Within tested windows':'Standards untested'} ${cite([sourceFor(s)])}</p>`).join('')}
    ${finiteTable(['Observation','Can it separate these two?'],discriminate(a,b,windows))}
    ${a.formula===b.formula&&isobarTests[a.formula]?`<p>${isobarTests[a.formula]} ${a.formula==='C3H4O'?cite(['30369833']):''}</p>`:''}
    <details><summary>All ${pairs.length} visible pairs · ${pairs.filter(p=>p.sameFormula).length} share a formula</summary>
    ${finiteTable(['Pair','Δ mDa','Retention','Mobility'],pairs.map(p=>[p.a+' / '+p.b,p.mDa.toFixed(4),
      ...p.disjoint.map(v=>v===null?'Untested':v?'Disjoint':'Overlap')]))}</details>
    <small>Two symmetric reference windows separate only if their centers differ by more than twice your tolerance. This is a test of the supplied windows, not instrument resolution or a statistical confidence score.</small>`:''}</div>`;
}
function formulaCandidates(observed,tolerance){
  const hits=[];
  // Enumerate bounded additions, solving the remaining mass for hydrogen.
  for(let c=0;c<=24;c++)for(let n=0;n<=6;n++)for(let o=0;o<=12;o++)for(let s=0;s<=2;s++){
    const fixed=12*c+elementMass.N*n+elementMass.O*o+elementMass.S*s;
    const h=Math.round((observed-fixed)/elementMass.H),da=fixed+h*elementMass.H;
    if(h<0||h>50||Math.abs(da-observed)>tolerance||da===0)continue;
    const formula=Object.entries({C:c,H:h,N:n,O:o,S:s}).map(([k,v])=>v?k+(v>1?v:''):'').join('');
    hits.push({formula,da});
  }
  return hits.sort((a,b)=>Math.abs(a.da-observed)-Math.abs(b.da-observed));
}
// Compare only values from the same method supplied by the reader. A blank
// dimension is unknown, not a match and not counter-evidence.
function referenceComparison(text,observed,tolerance){
  const library=new Map();
  const valid=v=>Number.isFinite(v)&&v>0;
  if(observed.some(v=>v!==null&&!valid(v))||!tolerance.every(valid))throw Error('Use positive retention, mobility and tolerance values.');
  for(const line of text.split(/\r?\n/)){
    if(!line.trim())continue;
    const [id,...columns]=line.split(/[,\t]/).map(v=>v.trim());
    const values=columns.map(v=>v===''?null:Number(v));
    if(!shifts.some(s=>s.id===id)||library.has(id)||values.length!==2||!values.some(valid)||values.some(v=>v!==null&&!valid(v)))
      throw Error('Enter one row per library ID: id,retention time,1/K0. Leave unknown values blank.');
    library.set(id,values);
  }
  return id=>{
    const standard=library.get(id);
    const checks=observed.map((v,i)=>!standard||standard[i]===null||v===null?null:Math.abs(standard[i]-v)<=tolerance[i]+1e-12);
    return {standard,checks,agreements:checks.filter(v=>v===true).length,conflicts:checks.filter(v=>v===false).length};
  };
}
async function readMzML(text){
  if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('Use plain mzML without DTD declarations.');
  const doc=new DOMParser().parseFromString(text,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw Error('Invalid mzML XML.');
  const nodes=(el,key)=>[...el.getElementsByTagNameNS('*',key)];
  const cv=(el,code)=>nodes(el,'cvParam').find(n=>n.getAttribute('accession')==='MS:'+code);
  const spectra=nodes(doc,'spectrum').filter(s=>cv(s,1000511)?.getAttribute('value')==='2');
  if(!spectra.length)throw Error('No MS2 spectra with explicit MS level.');
  async function load(index){
    const spec=spectra[index],length=Number(spec.getAttribute('defaultArrayLength'));
    if(!Number.isInteger(length)||length<1||length>10000)throw Error('Select a spectrum with 1–10,000 peaks.');
    if(cv(spec,1000128))throw Error('Use centroided spectra instead of profile data.');
    const arrays=nodes(spec,'binaryDataArray');
    async function values(key){
      const el=arrays.find(a=>cv(a,key));
      if(!el||(!cv(el,1000574)&&!cv(el,1000576))||[1002312,1002313,1002314,1002746,1002747,1002748].some(k=>cv(el,k)))throw Error('Use uncompressed or zlib float arrays without Numpress.');
      const size=cv(el,1000523)?8:cv(el,1000521)?4:0;
      if(!size)throw Error('Expected 32- or 64-bit floats.');
      let data=Uint8Array.from(atob(nodes(el,'binary')[0].textContent.trim()),c=>c.charCodeAt(0));
      if(cv(el,1000574)){
        const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
        const result=new Uint8Array(size*length);let offset=0;
        while(true){
          const {done,value}=await stream.read();if(done)break;
          if(offset+value.length>result.length){await stream.cancel();throw Error('Invalid array length.');}
          result.set(value,offset);offset+=value.length;
        }
        data=result.slice(0,offset);
      }
      if(data.length!==length*size)throw Error('Inconsistent array length.');
      const view=new DataView(data.buffer);
      return Array.from({length},(_,i)=>size===8?view.getFloat64(i*8,true):view.getFloat32(i*4,true));
    }
    const mz=await values(1000514),intensities=await values(1000515);
    return parsePeaks(mz.map((v,i)=>`${v},${intensities[i]}`).join('\n'));
  }
  return {count:spectra.length,load};
}
function defectPlot(values){
  const nominal=$('#kendrick').checked;
  const scale=nominal?14/(12+2*elementMass.H):1;
  const min=Math.min(...values),span=Math.max(1,Math.max(...values)-min);
  return svg(680,175,'Mass defect against neutral mass',line(35,79,650,79,'#a7bbaf',1)+
    values.map((x,i)=>{
      const k=x*scale,d=nominal?Math.round(k)-k:k-Math.round(k);
      return `<circle cx="${35+(x-min)*615/span}" cy="${79-130*d}" r="${i?2.4:6}" fill="${i?'#147769':'#d85d2a'}"><title>${x.toFixed(6)} · ${d.toFixed(5)}</title></circle>`;
    }).reverse().join('')+txt(33,165,min.toFixed(1),12)+txt(635,165,(min+span).toFixed(1),12)+txt(341,165,'Δ mass / Da',13));
}
function unknownLab(params){
  const requested=shifts.find(s=>s.id===params.get('id'));
  const delta=Number(params.get('delta'));
  const initial=params.get('delta')&&Number.isFinite(delta)&&delta>=-500&&delta<=1000?delta.toFixed(6):requested?.da.toFixed(6)??56.026215;
  const bridges=shifts.filter(s=>['ss','diTyr','diTrp','tyrtrp','glucosepane','pentosidine','midal','gola','dopa5','nos'].includes(s.id));
  $('#workArea').innerHTML=`<div class="labChips" id="ambiguityCases">${ambiguityExamples.map(([k,n])=>`<button data-case="${k}">${n}</button>`).join('')}</div>
    <div class="labControls">${numberInput('queryDelta','Neutral Δ mass / Da',initial,-500,1000)}
    ${numberInput('absoluteError','± mDa',5,.001,250)}${labSelect('knownSite','Localize to',[['','Any'],...Object.entries(names)],'')}
    ${labSelect('knownKind','Attachment',[['','All classes'],...[...new Set(shifts.map(shiftClass))].map(x=>[x,x])],'')}
    ${numberInput('heavyCount','¹³C replacing ¹²C',0,0,24)}
    <label><input id="hideArtifact" type="checkbox"> Hide preparation artifacts</label>
    <button id="saveMatches">Report ↓</button></div><div id="ambiguity"></div>
    <div class="twoLab"><div class="labPaper"><h3>Peak evidence</h3>
      <label>Local MS2 · mzML / CSV / TSV (≤ 12 MB)<input id="msEvidence" type="file" accept=".mzml,.csv,.tsv,.txt"></label>
      <div class="labControls">${numberInput('scanNumber','MS2 ordinal',1,1,1)}<button id="clearEvidence">Clear spectrum</button></div>
      <small id="msNotice">No spectrum loaded</small>
      <div class="labControls"><label>Peptide<input id="siteSeq" maxlength="60" value="AKPEPTIDEK"></label>${numberInput('fragTol','b/y ± ppm',20,.1,250)}</div>
      <p>Ranking uses target compatibility and presence within ±0.005 m/z of a listed diagnostic ion. Absence is not exclusion. ${outbound('https://pmc.ncbi.nlm.nih.gov/articles/PMC8167651/','HCD examples')}.</p>
      <details><summary>Diagnostic library</summary>${finiteTable(['Example','Ion m/z'],Object.entries(diagnosticIons).map(([id,x])=>[linkTo(id),x]))}</details></div>
      <div class="labPaper"><h3>Mass defect</h3><label><input type="checkbox" id="kendrick"> Kendrick · CH₂ reference</label>
      <div id="defect"></div><small>Rust = query, green = library. Ordinary: exact − nearest integer. Kendrick: nominal − scaled.</small>
      <p id="formulas"></p><small>Calculated nonnegative additions only: C₀–₂₄ H₀–₅₀ N₀–₆ O₀–₁₂ S₀–₂. Not a valence or plausibility test. Subtractive shifts remain in the library.</small></div></div>
    <details class="labPaper" id="standards"><summary>Retention & ion mobility · compare with local standards</summary>
      <p>Use the same sequence, charge, isotope label and method. Enter the observed values and reference rows measured under comparable conditions. No default standard is assumed. ${cite(['30369833'])}</p>
      <div class="labControls"><label>Observed RT (min)<input type="number" step="any" id="observedRT"></label>
      ${numberInput('rtWindow','± minutes',.2,.000001,100)}
      <label>Observed 1/K₀ (V s/cm²)<input type="number" step="any" id="observedMobility"></label>
      ${numberInput('mobilityWindow','± V s/cm²',.01,.000001,10)}</div>
      <label>One standard per line: candidate ID, RT, 1/K₀. Leave missing fields blank.
        <textarea rows="3" id="standardRows" maxlength="20000" placeholder="propionyl,RT,1/K0"></textarea></label>
    </details>
    <div class="labPaper" id="splitMass"></div><div id="matches"></div>
    <div class="twoLab"><div class="labPaper"><h3>Two-peptide bridge</h3><div class="labControls">
    ${labSelect('bridgeID','Product',bridges.map(s=>[s.id,byId(s.id).name]),'glucosepane')}
    <label>Peptide A<input id="seqA" value="AKT" maxlength="100"></label><label>Peptide B<input id="seqB" value="GRL" maxlength="100"></label>
    ${numberInput('bridgeZ','Charge +',2,1,10)}</div><p id="bridgeMass"></p></div>
    <div class="labPaper"><h3>Open-search histogram</h3>
    <label>One neutral Δ per line (Da)<textarea rows="3" id="openList" placeholder="Paste mass differences"></textarea></label>
    ${numberInput('binWidth','Bin width / Da',.01,.0001,10)}<div id="histogram"></div></div></div>
    <p class="labNote">Subtract 1.003354835 Da for each retained heavy carbon before searching. Local spectra must be centroided, uncompressed or zlib 32/64-bit mzML with explicit CV parameters, or two-column peak lists. Select the MS2 spectrum manually. Fragment scores are one-to-one matches of singly charged b/y ions for a single retained shift, not localization probabilities or FDR estimates. No automated structural identification.</p>`;
  const input=$('#msEvidence'),notice=$('#msNotice');
  let peaks=[],dataset,version=0,choice=suggestedPair(requested?.id||'propionyl');
  async function load(reset){
    const ticket=++version;
    peaks=[];update();
    try{
      const f=input.files[0];
      if(reset){
        dataset=null;$('#scanNumber').value=1;$('#scanNumber').max=1;
        if(!f){notice.textContent='No spectrum loaded';return;}
        if(f.size>12e6)throw Error('File exceeds 12 MB.');
        const text=await f.text();
        const data=/\.mzml$/i.test(f.name)?await readMzML(text):{count:1,load:()=>parsePeaks(text)};
        if(ticket!==version||!input.isConnected)return;
        dataset=data;$('#scanNumber').max=data.count;
      }
      if(!dataset)return;
      const i=readNumber('scanNumber');
      if(!Number.isInteger(i))throw Error('Use a whole scan number.');
      const next=await dataset.load(i-1);
      if(ticket!==version||!input.isConnected)return;
      peaks=next;notice.textContent=`${peaks.length} peaks · ${i} of ${dataset.count} spectra`;update();
    }catch(e){if(ticket===version)notice.textContent='No spectrum used: '+e.message;}
  }
  function update(){
    const target=$('#matches'),save=$('#saveMatches');save.disabled=true;
    try{
      const observed=readNumber('queryDelta'),tol=readNumber('absoluteError')/1000,c=readNumber('heavyCount'),ppm=readNumber('fragTol');
      if(!Number.isInteger(c))throw Error('Use an integer ¹³C count.');
      const mass=observed-c*1.003354835,site=$('#knownSite').value;
      const observedAxes=['observedRT','observedMobility'].map(id=>{
        const el=$('#'+id);
        if(el.validity.badInput)throw Error('Check retention and mobility inputs.');
        return el.value===''?null:el.valueAsNumber;
      });
      const windows=[readNumber('rtWindow'),readNumber('mobilityWindow')];
      const compare=referenceComparison($('#standardRows').value,observedAxes,windows);
      const kind=$('#knownKind').value,hide=$('#hideArtifact').checked;
      const result=ambiguitySearch({mass,tol,c,site,kind,hide,compare,peaks});
      const {hits,counts,remaining,untested}=result;
      $('#ambiguity').innerHTML=ambiguityPanel(result,windows,choice);
      function pair(){
        return hits.length<2?[]:[$('#hypothesisA'),$('#hypothesisB')].map(el=>hits[+el.value]);
      }
      $('#ambiguity').onchange=e=>{
        const selected=pair();
        if(selected[0]===selected[1])selected[e.target.id==='hypothesisA'?1:0]=hits.find(s=>s!==selected[0]);
        choice=selected.map(s=>s.id);
        $('#ambiguity').innerHTML=ambiguityPanel(result,windows,choice);
        $('#'+e.target.id).focus({preventScroll:true});
      };
      $('#defect').innerHTML=defectPlot([mass,...shifts.map(x=>x.da)]);
      const formulas=formulaCandidates(mass,tol).filter(hit=>retainedCarbons(hit.formula)>=c);
      $('#formulas').textContent=`${formulas.length} formulas · closest: `+(formulas.slice(0,8).map(x=>x.formula).join(', ')||'none within bounds');
      const seq=$('#siteSeq').value.trim().toUpperCase();
      const split=$('#splitMass');
      const canSplit=!c&&seq.length>=2&&seq.length<=60&&[...seq].every(aa=>residueFormula[aa]);
      const alternatives=canSplit?splitPanel(split,seq,mass,tol,{peaks,ppm,hide}):null;
      if(!canSplit)split.textContent=c?'Two-site comparison needs an unlabeled precursor.':'Enter a peptide of 2–60 standard amino acids to compare one mark with two.';
      const localization=hits.flatMap(s=>{
        if(!peaks.length||!peptideIds.has(s.id)||seq.length<2||[...seq].some(a=>!residueFormula[a]))return [];
        return [...seq].flatMap((a,i)=>{
          if(!siteCodes(s).includes(a)||site&&a!==site)return [];
          const ions=fragmentIons(seq,i,s.da+c*1.003354835,1,false);
          return [{id:s.id,site:a+(i+1),score:matchFragments(ions,peaks,ppm),ions:ions.length}];
        });
      }).sort((a,b)=>b.score-a.score);
      const check=value=>value===null?'—':value?'Within':'Outside';
      target.innerHTML=`<h2>${hits.length} library candidates</h2><p>Light-equivalent mass ${fmtMass(mass)} Da. Ranked by fewest standard conflicts, most agreements, diagnostic match, then absolute error. A dash means untested. Labels must be on net added carbons. A hit is not a structural assignment.</p>
        ${finiteTable(['Candidate','Formula','Error mDa','Targets','Diagnostic','RT / 1/K₀','Interpretation'],hits.map(s=>[linkTo(s.id)+'<br><small>'+s.id+'</small>',s.formula,s.error.toFixed(3),massSites(s),s.diagnostic?'Present':s.ion&&!c&&peaks.length?'Not seen':'Not scored',s.checks.map(check).join(' / '),
          (byId(s.id).level==='Artifact'?'<b>Preparation artifact.</b> ':'')+s.basis+' '+cite([sourceFor(s)])]))}
        ${[...new Set(hits.map(s=>s.formula))].map(f=>isobarTests[f]?`<p>${isobarTests[f]} ${f==='C3H4O'?cite(['30369833']):''}</p>`:'').join('')}
        ${peaks.length?localization.length?`<p>${localization.filter(l=>l.score===localization[0].score).length} assignments share the highest b/y count. Equal shifts at the same site give the same theoretical b/y series; counts are not independent structural evidence.</p>`+finiteTable(['Single shift','Site','Matched b/y'],localization.map(l=>[linkTo(l.id),l.site,l.score+' / '+l.ions])):'No eligible peptide assignment. Use a standard peptide and a supported single shift.':''}`;
      save.disabled=false;
      save.onclick=()=>downloadFile('candidate-evidence.json',JSON.stringify({interpretation:'Candidates only; no FDR or structural identification',observed,tol,c,site,ppm,lightDelta:mass,
        kind,hideArtifacts:hide,counts,remaining,untested,remainingFormulas:result.formulas,visiblePairs:separationAudit(hits,windows),
        pair:pair().map(s=>[s.id,s.formula]),tests:pair().length?discriminate(...pair(),windows):[],
        peptide:seq,peptideAlternatives:alternatives,peakCount:peaks.length,axes:['RT_min','1/K0_Vs_per_cm2'],observedAxes,windows,
        hits:hits.map(s=>({...s,name:byId(s.id).name,url:refs[sourceFor(s)].url,next:isobarTests[s.formula]})),formulas,localization},null,2),'application/json');
    }catch(e){target.textContent=e.message;$('#splitMass').textContent=$('#ambiguity').textContent=$('#formulas').textContent='';$('#defect').innerHTML='';}
  }
  function bridge(){
    const el=$('#bridgeMass');
    try{
      const s=bridges.find(s=>s.id===$('#bridgeID').value),z=readNumber('bridgeZ');
      const [a,b]=['seqA','seqB'].map(id=>$('#'+id).value.trim().toUpperCase());
      const [x,y]=siteCodes(s);
      if(!Number.isInteger(z)||[...a+b].some(k=>!residueFormula[k])||!(a.includes(x)&&b.includes(y)||a.includes(y)&&b.includes(x)))throw Error(`Check the ${massSites(s)} pair and integer charge.`);
      const mass=composition(['H2O','H2O',...[...a+b].map(k=>residueFormula[k])]).mass+s.da;
      el.textContent=`${mass.toFixed(6)} Da · ${(mass/z+protonMass).toFixed(6)} m/z. ${s.basis}`;
    }catch(e){el.textContent=e.message;}
  }
  function histogram(){
    const out=$('#histogram');
    try{
      const text=$('#openList').value.trim(),width=readNumber('binWidth'),bins=new Map();
      if(!text){out.innerHTML='';return;}
      const rows=text.split(/\s+/);
      if(rows.length>50000)throw Error('Use at most 50,000 masses.');
      for(const token of rows){
        if(!(Math.abs(+token)<1e5))throw Error('Enter one finite mass per line.');
        const k=Math.round(+token/width);bins.set(k,(bins.get(k)||0)+1);
      }
      const top=[...bins].sort((a,b)=>b[1]-a[1]).slice(0,15);
      out.innerHTML='<small>Most populated bins · click to search the center</small>'+top.map(([k,n])=>`<div class="barLine"><button data-bin="${k*width}">${(k*width).toFixed(5)}</button><meter max="${top[0][1]}" value="${n}"></meter>${n}</div>`).join('');
    }catch(e){out.textContent=e.message;}
  }
  $('#ambiguityCases').onclick=e=>{
    const id=e.target.dataset.case;
    if(!id)return;
    $('#queryDelta').value=shifts.find(s=>s.id===id).da.toFixed(6);
    $('#absoluteError').value=id==='kme3'?40:5;
    $('#heavyCount').value=0;$('#knownKind').value=$('#knownSite').value='';$('#hideArtifact').checked=false;
    choice=suggestedPair(id);update();
  };
  for(const id of ['queryDelta','absoluteError','knownSite','knownKind','heavyCount','hideArtifact','siteSeq','fragTol','kendrick'])$('#'+id).oninput=update;
  $('#standards').oninput=update;
  input.onchange=()=>load(true);$('#scanNumber').onchange=()=>load(false);
  $('#clearEvidence').onclick=()=>{input.value='';load(true);};
  for(const id of ['bridgeID','bridgeZ','seqA','seqB'])$('#'+id).oninput=bridge;
  $('#openList').oninput=$('#binWidth').oninput=histogram;
  $('#histogram').onclick=e=>{if(e.target.dataset.bin){$('#queryDelta').value=e.target.dataset.bin;update();$('#matches').scrollIntoView();}};
  update();bridge();
}
