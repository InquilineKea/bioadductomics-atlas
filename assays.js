const kineticSystems=experiments.filter(e=>e.kinetics);
const kineticKey=(e,i)=>e.id==='nitrolipid'?e.id+i:e.id;
const displayNumber=n=>n===0?'0':Math.abs(n)<.001||Math.abs(n)>=10000?n.toExponential(3):String(+n.toPrecision(5));
const numberInput=(id,label,value,min,max)=>`<label>${label}<input type="number" step="any" id="${id}" value="${value}" min="${min}" max="${max}" required></label>`;
function readNumber(id){
  const el=$('#'+id);
  if(!el.checkValidity())throw Error(`Check ${el.parentElement.firstChild.textContent}: use ${el.min} to ${el.max}.`);
  return el.valueAsNumber;
}
function reactionModel({on,off,concentration,repair,halfLife}){
  const forward=on*concentration;
  const removal=repair+(halfLife?Math.LN2/halfLife:0);
  const lambda=forward+off+removal,limit=lambda?forward/lambda:0;
  return {lambda,limit,fraction:t=>-limit*Math.expm1(-lambda*t)};
}
function shiftedRate(k,activation,c0,c){
  const value=k*Math.exp(activation/.008314462618*(1/(c0+273.15)-1/(c+273.15)));
  if(!Number.isFinite(value))throw Error('Rate is outside the numerical range.');
  return value;
}
function kineticPlot(model,baseModel,seconds){
  let grid='';
  for(let j=0;j<=4;j++){
    const y=252-j*54;
    grid+=line(55,y,663,y,'#c9d7cc',1)+txt(45,y+5,j*25+'%',13,'end')+txt(55+j*152,277,displayNumber(seconds*j/4),13,j===4?'end':j?'middle':'start');
  }
  function path(m,color,dash){
    const points=Array.from({length:321},(_,i)=>{const f=(i/320)**2;return `${55+608*f},${252-216*m.fraction(seconds*f)}`;});
    return `<polyline fill="none" points="${points.join(' ')}" stroke-width="3" stroke="${color}" stroke-dasharray="${dash}"/>`;
  }
  return svg(690,315,'Modified fraction against time in seconds',grid+path(baseModel,'#b45131','7 5')+path(model,'#087464','none')+
    dot(663,252-216*model.fraction(seconds),5,'#087464')+txt(355,306,'Elapsed time / seconds',14));
}
function kineticsLab(params){
  const keys=kineticSystems.map(kineticKey),id=labChoice(params,'id',keys,'hne'),e=kineticSystems[keys.indexOf(id)];
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('reaction','Measured system',kineticSystems.map((s,i)=>[keys[i],s.system]),id)}
    <button id="resetRate">Restore rates</button>${jump('All measurements','#omics?mode=rates')}</div>
    <div class="labSplit"><div class="labPaper"><small id="rateStatus"></small><div id="rateResults" aria-live="polite"></div>
    <p>${e.conditions} ${cite([e.ref])}</p><p>${e.rate} · Kd ${displayNumber(e.equilibrium.molar)} M</p>
    <div class="labChips">${linkTo(e.id)}<button id="rateExport">Export curve ↓</button></div></div>
    <div class="labPaper labInputs"><h3>Exposure scenario</h3>
    ${numberInput('conc','Free reactant (µM)',id==='schiff'?5000:10,0,1e7)}
    ${numberInput('time','Time (s)',86400,0,3.2e10)}
    ${numberInput('onRate','Association (M⁻¹ s⁻¹)',e.kinetics.on,0,1e12)}
    ${numberInput('offRate','Dissociation (s⁻¹)',e.kinetics.off,0,1e12)}
    ${numberInput('decayRate','Repair (s⁻¹)',0,0,1e9)}
    ${numberInput('turnover','Replacement half-life (days, 0 = off)',0,0,1e6)}
    <label>Exposure sweep · log₁₀ seconds<input id="duration" type="range" min="-3" max="10.5" step=".01" value="4.94"></label>
    <label><input type="checkbox" id="irreversible"> Ignore dissociation</label>
    <details id="thermal"><summary>Hypothetical temperature change</summary>
      <p>Optional. Supply both activation energies to change temperature. These inputs are assumptions, not reported measurements.</p>
      ${numberInput('newTemp','Scenario temperature (°C)',e.equilibrium.c,0,100)}
      ${numberInput('eaOn','Forward Eₐ (kJ/mol)','',0,500)}
      ${numberInput('eaOff','Reverse Eₐ (kJ/mol)','',0,500)}
      <p>Arrhenius scaling assumes unchanged mechanism and prefactor. It does not model unfolding or a change in pH.</p>
    </details></div></div>
    <p class="labNote">One initially unmodified population, constant excess free reactant B. df/dt = kₒₙ[B](1−f) − (kₒff + repair + replacement)f. Replacement restores an unmodified site. Dashed rust: literature rates without removal. Green: your scenario. Nitro-CLA phases are modeled separately, not summed. Reference ΔG° uses the published Kd and temperature. For edited reversible rates the displayed scenario estimate instead uses Kd = kₒff/kₒₙ. Repair and turnover are not equilibrium terms. No pH or temperature extrapolation.</p>`;
  function update(){
    const out=$('#rateResults'),save=$('#rateExport');
    try{
      const concentration=readNumber('conc')*1e-6,seconds=readNumber('time');
      let on=readNumber('onRate'),off=$('#irreversible').checked?0:readNumber('offRate');
      const c0=e.equilibrium.c,c=readNumber('newTemp');
      if(c!==c0){
        if(!$('#eaOn').value||!$('#eaOff').value)throw Error('Enter both assumed activation energies, or restore the reference temperature.');
        on=shiftedRate(on,readNumber('eaOn'),c0,c);
        off=shiftedRate(off,readNumber('eaOff'),c0,c);
      }
      const repair=readNumber('decayRate'),halfLife=readNumber('turnover')*86400;
      const model=reactionModel({on,off,concentration,repair,halfLife});
      const reference=reactionModel({...e.kinetics,concentration,repair:0,halfLife:0});
      const edited=c!==c0||on!==e.kinetics.on||off!==e.kinetics.off;
      const dg=edited?(on>0&&off>0?-.008314462618*(c+273.15)*(Math.log(on)-Math.log(off)):null):e.equilibrium.dg;
      $('#rateStatus').textContent=edited?'Hypothetical rates · simulated exposure':'Literature rates · simulated exposure';
      out.innerHTML=`<h2>${(100*model.fraction(seconds)).toFixed(3)}% modified</h2>${kineticPlot(model,reference,seconds)}
        <div class="labStats"><div><small>Long-time limit</small>${(100*model.limit).toFixed(3)}%</div>
        <div><small>Halfway to limit</small>${model.limit?displayNumber(Math.LN2/model.lambda)+' s':'—'}</div>
        <div><small>${edited?'Scenario':'Reference'} ΔG°</small>${dg===null?'Not inferred':dg.toFixed(2)+' kJ/mol'}</div></div>
        <p>Scenario · ${c} °C · kₒₙ ${displayNumber(on)} M⁻¹ s⁻¹ · kₒff ${displayNumber(off)} s⁻¹</p>
        <small>Measured reference</small>`;
      save.disabled=false;
      save.onclick=()=>exportStructure(`${id}-scenario.csv`,'seconds,scenario_fraction,reference_fraction,free_M,kon,koff,repair_s-1,replacement_half_s,temperature_C,deltaG0_kJ_mol,pmid\n'+
        Array.from({length:201},(_,i)=>{const t=seconds*i/200;return [t,model.fraction(t),reference.fraction(t),concentration,on,off,repair,halfLife,c,dg,e.ref].join(',');}).join('\n'));
    }catch(error){out.textContent=error.message;save.disabled=true;$('#rateStatus').textContent='Invalid input';}
  }
  $('#reaction').onchange=e=>labGo('kinetics',e.target.value);
  $('.labInputs').oninput=ev=>{
    if(ev.target.id==='duration')$('#time').value=+(10**ev.target.value).toPrecision(5);
    if(ev.target.id==='time')$('#duration').value=Math.log10(+ev.target.value||.001);
    $('#offRate').disabled=$('#irreversible').checked;
    update();
  };
  $('#resetRate').onclick=()=>kineticsLab(params);update();
}

// Selected measured gas-phase IR band centers, not digitized intensity traces.
const experimentalIR={
  formaldehyde:['C50000',[[1167.3,'CH₂ wag'],[1249.1,'CH₂ rock'],[1500.1,'CH₂ scissor'],[1746.1,'C=O stretch'],[2782.5,'CH₂ symmetric'],[2843.1,'CH₂ asymmetric']]],
  glyoxal:['C107222',[[126.5,'Torsion'],[338.55,'CCO bend'],[801.36,'CH bend'],[1312.38,'CH bend'],[1732,'C=O stretch'],[2835.07,'CH stretch']]],
  acrolein:['C107028',[[157,'CC torsion'],[327,'CCC bend'],[564,'CCO bend'],[593,'CH₂ twist'],[912,'CH₂ rock'],[959,'CH₂ wag'],[993,'CH out of plane'],[1158,'C–C stretch'],[1275,'CH bend'],[1360,'CH bend'],[1420,'CH₂ scissor'],[1625,'C=C stretch'],[1724,'C=O stretch'],[2800,'CH stretch'],[3000,'CH₂ symmetric'],[3103,'CH₂ asymmetric']]]
};
const irSource=id=>'https://webbook.nist.gov/cgi/cbook.cgi?ID='+experimentalIR[id][0]+'&Units=SI&Mask=800';
function parsePeaks(text){
  const rows=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
  if(rows.length>10001)throw Error('Use at most 10,000 peaks.');
  const data=[];
  for(const [i,line] of rows.entries()){
    if(!line.trim())continue;
    if(i===0&&/^(?:m\/?z|wavenumber|frequency)\s*[,;\t ]/i.test(line))continue;
    const a=line.trim().split(/\s*[,;\t]\s*| +/);
    if(a.length!==2||a.some(s=>!s||!Number.isFinite(+s)||+s>1e15)||+a[0]<=0||+a[1]<0)throw Error(`Invalid row ${i+1}. Use two numeric columns, positive position and nonnegative intensity.`);
    data.push(a.map(Number));
  }
  if(!data.length||data.length>10000||!data.some(row=>row[1]>0))throw Error('Supply 1–10,000 peaks with at least one positive intensity.');
  return data.sort((a,b)=>a[0]-b[0]);
}
function peakInput(label){
  return `<div class="labControls"><label>${label}<input type="file" id="peakFile" accept=".csv,.tsv,.txt"></label><button id="clearPeaks">Clear file</button><span id="fileNotice" role="status"></span></div>`;
}
function wirePeaks(update){
  const file=$('#peakFile'),notice=$('#fileNotice');
  let version=0;
  $('#clearPeaks').onclick=()=>{version++;file.value='';notice.textContent='';update(null);};
  file.onchange=async()=>{
    const f=file.files[0],ticket=++version;
    if(!f)return;
    try{
      if(f.size>1000000)throw Error('Use a file smaller than 1 MB.');
      const peaks=parsePeaks(await f.text());
      if(!file.isConnected||ticket!==version)return;
      notice.textContent=peaks.length+' rows · local only';update(peaks);
    }catch(e){if(file.isConnected&&ticket===version){notice.textContent=e.message;update(null);}}
  };
}
function bandPlot(m,observed,selected,scale,local){
  const max=Math.ceil(Math.max(3200,...observed.map(a=>a[0]),m.modes.at(-1).f*scale)/500)*500;
  const x=f=>49+f/max*680,peak=Math.max(...m.modes.map(v=>v.dip))||1;
  let paths=txt(49,18,'PM7 · relative transition dipole',14,'start')+txt(49,291,local?'Imported · relative intensity':'Gas IR · band positions only',14,'start');
  for(let i=0;i<=5;i++){
    const f=max*i/5;
    paths+=line(x(f),31,x(f),263,'#dce4da',1)+txt(x(f),156,Math.round(f),14);
  }
  const top=Math.max(...observed.map(a=>a[1]));
  const sticks=m.modes.map((v,i)=>`<g data-frequency="${i}"><title>${v.f} cm⁻¹</title>${line(x(v.f*scale),133,x(v.f*scale),128-92*v.dip/peak,i===selected?'#c34e25':'#0f796b',i===selected?5:2)}</g>`).join('');
  const measured=observed.map(([f,v])=>line(x(f),170,x(f),170+84*v/top,'#bc5532',local?1.3:3)).join('');
  return svg(775,304,'Calculated and observed wavenumbers in inverse centimeters',paths+sticks+measured);
}
function spectraLab(params){
  const id=labChoice(params,'id',modelIds,'formaldehyde'),m=structures[id],standard=experimentalIR[id];
  let peaks=null;
  const best=m.modes.reduce((n,v,i)=>v.dip>m.modes[n].dip?i:n,0);
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('irModel','Calculated model',[...Object.keys(experimentalIR),...modelIds.filter(k=>!experimentalIR[k])].map(k=>[k,molecularNames[k]+(experimentalIR[k]?' · IR available':'')]),id)}
    ${labSelect('irBand','PM7 mode',m.modes.map((v,i)=>[i,`${i+1} / ${v.f.toFixed(2)} cm⁻¹`]),best)}
    ${numberInput('irScale','Frequency scale',1,.5,1.5)}<button id="saveIR">Spectrum SVG ↓</button>${labLink('space',id)}</div>
    <div class="labSplit"><div class="labPaper"><div id="bandGraph"></div><div id="bandComparison"></div></div>
    <div class="labPaper"><small>Reference bands / cm⁻¹</small><div id="irLines"></div></div></div>
    ${peakInput('Compare a peak list · cm⁻¹, intensity')}
    <p class="labNote">Unscaled by default. Pick a mode or click a reference band to find the closest wavenumber. The offset is numerical proximity, not a mode assignment. Dipoles and measured peak heights are not interchangeable. The gas-phase list excludes solution-only, estimated and inactive entries. Isolated model conformations may differ from the gas species, particularly for glyoxal. CSV or TSV: two numeric columns, no baseline correction. Files stay local.</p>`;
  function draw(){
    const scale=$('#irScale').valueAsNumber,index=+$('#irBand').value;
    const obs=peaks||standard?.[1].map(([f])=>[f,1])||[];
    $('#saveIR').disabled=true;
    if(!$('#irScale').checkValidity()||peaks?.some(([f])=>f>10000)){
      $('#bandGraph').textContent='Use a scale from 0.5 to 1.5 and wavenumbers up to 10,000 cm⁻¹.';
      $('#bandComparison').textContent=$('#irLines').textContent='';return;
    }
    const freq=m.modes[index].f*scale;
    const closest=obs.reduce((a,[b])=>Math.abs(b-freq)<Math.abs(a-freq)?b:a,Infinity);
    $('#bandGraph').innerHTML=bandPlot(m,obs,index,scale,!!peaks);
    $('#saveIR').disabled=false;
    $('#saveIR').onclick=()=>figureFile('spectrum-'+id,$('#bandGraph svg'),{
      id,method:methodText,scale,mode:index+1,unscaledCm:m.modes[index].f,
      reference:peaks?'Local peak list':standard?irSource(id):null,observed:obs,
      sticks:'PM7 transition dipole display; bundled observed positions have unit height'
    });
    $('#bandComparison').innerHTML=`<h3>${freq.toFixed(2)} cm⁻¹ ${scale===1?'':'· scaled'}</h3>
      <p>${obs.length?`Closest reference: ${closest} cm⁻¹ · calculated minus observed: ${(freq-closest).toFixed(2)} cm⁻¹`:'Calculation only. Import a peak list or choose one of the three IR examples.'}</p>
      ${jump('Animate & hear the unscaled mode',`#molecules?id=${id}&mode=${index+1}`)}`;
    const list=peaks?peaks.map(([f,i])=>[f,displayNumber(i)]).sort((a,b)=>Math.abs(a[0]-freq)-Math.abs(b[0]-freq)).slice(0,24):standard?.[1]||[];
    $('#irLines').innerHTML=`<div class="labChips">${list.map(([f,label])=>`<button data-ir="${f}" aria-pressed="${f===closest}">${f} · ${label}</button>`).join('')}</div>
      <p>${peaks?'Nearest imported peaks · position and intensity':standard?outbound(irSource(id),'NIST Chemistry WebBook · Shimanouchi'):'No bundled measurement for this model.'}</p>`;
  }
  $('#irModel').onchange=e=>labGo('spectra',e.target.value);
  $('#irScale').oninput=$('#irBand').onchange=draw;
  $('#irLines').onclick=e=>{
    if(!e.target.dataset.ir)return;
    const f=+e.target.dataset.ir/Number($('#irScale').value);
    $('#irBand').value=m.modes.reduce((n,v,i)=>Math.abs(f-v.f)<Math.abs(f-m.modes[n].f)?i:n,0);draw();
  };
  $('#bandGraph').onclick=e=>{const g=e.target.closest('[data-frequency]');if(g){$('#irBand').value=g.dataset.frequency;draw();}};
  wirePeaks(rows=>{peaks=rows;draw();});draw();
}
