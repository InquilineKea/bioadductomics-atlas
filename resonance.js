// The audible buffer and the slowed molecular animation use one event score.
const sampleHz=24000;
function modeScore(m,indices,sweep,temperature,mapping){
  const length=sweep?.22:4;
  const notes=indices.map((index,i)=>{
    const {f}=m.modes[index],{hz,lift}=audibleMode(f,mapping);
    const v=modeVectors(m,index),peak=Math.max(...v.map(vNorm));
    return {index,hz,lift,start:sweep?i*length:0,length,v:v.map(p=>vScale(p,1/peak)),
      weight:temperature?Math.sqrt(1+2*population(f,temperature)):1};
  });
  const max=Math.max(...notes.map(n=>n.weight))*(sweep?1:notes.length);
  for(const n of notes)n.weight/=max;
  return {notes,sweep,duration:sweep?length*notes.length:length};
}
// Integrate instantaneous pitch. Both the PCM writer and the Web Audio
// display sample this same phase, even during the isotope pitch ramp.
function noteCycles(note,t){
  return note.hz*t+(note.endHz===undefined?0:(note.endHz-note.hz)*t*t/(2*note.length));
}
function glideScore(native,model,from,to,mapping){
  const a=modeScore(native,[from],false,0,mapping).notes[0];
  const b=modeScore(model,[to],false,0,mapping).notes[0];
  const sign=vDot(a.v.flat(),b.v.flat())<0?-1:1;
  // Use the same octave lift at both endpoints so a cutoff cannot invert a shift.
  const f=native.modes[from].f,g=model.modes[to].f;
  const factor=audibleMode(Math.min(f,g),mapping).hz/Math.min(f,g);
  return {glide:true,duration:a.length,notes:[{...a,hz:f*factor,endHz:g*factor,endIndex:to,
    endV:b.v.map(p=>vScale(p,sign))}]};
}
function beatPair(m,mapping){
  const pitches=m.modes.map(({f})=>audibleMode(f,mapping));
  let best=null;
  for(let i=1;i<pitches.length;i++){
    const a=pitches[i-1],b=pitches[i],diff=Math.abs(b.hz-a.hz);
    if(a.lift!==b.lift||diff<.5||diff>12)continue;
    if(!best||Math.abs(diff-3)<Math.abs(best.diff-3))best={indices:[i-1,i],diff};
  }
  return best;
}
function soundSamples(score){
  const data=new Float32Array(Math.round(sampleHz*score.duration));
  for(const note of score.notes){
    const {start,length,weight}=note;
    const offset=Math.round(sampleHz*start),count=Math.round(sampleHz*length);
    for(let j=0;j<count;j++){
      const fade=Math.min(1,j/240,(count-j-1)/480);
      data[offset+j]+=.12*weight*fade*Math.sin(2*Math.PI*noteCycles(note,j/sampleHz));
    }
  }
  return data;
}
function pcmWave(samples){
  const buffer=new ArrayBuffer(44+samples.length*2),view=new DataView(buffer);
  function text(i,s){[...s].forEach((c,k)=>view.setUint8(i+k,c.charCodeAt(0)));}
  text(0,'RIFF');text(8,'WAVEfmt ');text(36,'data');
  for(const [k,n] of [[4,buffer.byteLength-8],[16,16],[24,sampleHz],[28,sampleHz*2],[40,samples.length*2]])view.setUint32(k,n,true);
  for(const [k,n] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(k,n,true);
  samples.forEach((x,i)=>view.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,x))*32767),true));
  return buffer;
}
function differencePlot(a,b){
  // Unit-area-per-mode Gaussian broadening, not a difference of IR intensities.
  const width=Math.ceil(Math.max(a.at(-1).f,b.at(-1).f)/500)*500;
  const curve=Array.from({length:701},(_,i)=>{
    const sum=m=>m.reduce((s,v)=>s+Math.exp(-.5*((i*width/700-v.f)/14)**2),0);
    return sum(b)-sum(a);
  });
  const max=Math.max(.001,...curve.map(Math.abs));
  return svg(760,164,'Difference in broadened mode counts',line(25,70,735,70,'#9aaea4')+
    curve.map((v,i)=>line(25+i,70,25+i,70-61*v/max,v>0?'#126d62':'#b65029',1.4)).join('')+
    [0,1,2,3,4].map(i=>txt(25+177.5*i,148,width*i/4,14)).join(''));
}
const cd2oReference={
  source:'https://webbook.nist.gov/cgi/cbook.cgi?ID=C1664988&Mask=800&Units=SI',
  bands:[938,990.2,1106,1700,2056.4,2160.3]
};
function isotopeBenchmark(){
  const m=structures.formaldehyde,heavy=isotopeModel(m,new Set([2,3]));
  const stretch=heavy.modes.map((_,i)=>bondParticipation(heavy,i,[0,1]).stretch);
  const peak=heavy.modes[stretch.indexOf(Math.max(...stretch))].f;
  return `<p>Both H → D, independent of the current selection. ${outbound(cd2oReference.source,'NIST gas IR')} versus the reweighted PM7 spectrum, cm⁻¹. Rank ordering is not a mode assignment.</p>`+
    finiteTable(['Rank','PM7 H₂CO','PM7 CD₂O','Gas CD₂O','Pitch (D) Hz','Cycles/s at 1×'],heavy.modes.map(({f},i)=>
      [i+1,m.modes[i].f.toFixed(2),f.toFixed(2),cd2oReference.bands[i],audibleMode(f).hz.toFixed(2),(audibleMode(f).hz/toneCycles).toFixed(2)]))+
    `<p>Strongest C=O stretch projection: ${peak.toFixed(2)} cm⁻¹. The assigned gas band is 1700 cm⁻¹; the prediction is ${(peak-1700).toFixed(2)} cm⁻¹ higher. Pitch uses the default mapping.</p>`;
}
// The squared mass-weighted components give the share of modal kinetic energy.
// This differs from the Cartesian displacement ranking below the isotope panel.
function localModes(model,indices){
  return model.modes.map(({u,f},i)=>{
    let part=0,total=0;
    for(let k=0;k<u.length;k++){
      const v=u[k]**2;
      if(indices.has(Math.floor(k/3)))part+=v;
      total+=v;
    }
    return {i,f,share:part/total};
  });
}
function resonanceLab(params){
  const id=labChoice(params,'id',modelIds,'propionyl'),native=structures[id];
  let m=native,current=Math.min(m.modes.length-1,Math.max(0,(parseInt(params.get('mode'))|| (id==='propionyl'?34:1))-1));
  const chord=new Set(),letters='ASDFGHJKL;',sites=new Set();
  const tracer=Number(params.get('label'));
  if(params.has('label')&&native.atoms[tracer]==='C')sites.add(tracer);
  for(const k of (params.get('labels')||'').split(','))if(/^\d+$/.test(k)&&heavyMass[native.atoms[+k]])sites.add(+k);
  let tracking;
  const bonds=m.bonds.map((b,i)=>[i,b.slice(0,2).map(k=>atomCode(m,k)).join(' – ')]);
  const labels=m.atoms.flatMap((el,i)=>heavyMass[el]?[[i,atomCode(m,i)+' → '+Math.round(heavyMass[el])+el]]:[]);
  const comparison=transformations[id]?.[0];
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('soundModel','Isolated model',labOptions(modelIds),id)}
    ${labSelect('soundMap','Pitch',[['number','1 Hz per cm⁻¹'],['octaves','Down 35 octaves']],'number')}
    ${calculated('PM7 · harmonic')}${jump('Single-mode viewer','#molecules?id='+id)}
    ${comparison?labLink('compare',id):''}${labLink('force',id)}</div>
    <div class="labSplit"><div><div class="labStage"><div class="stageCaption"><small>Eigenmode mixer</small><b>${molecularNames[id]}</b></div>
      ${labCanvas('soundView','Mode displacement and participation')}<p id="playingNotes"></p></div>
      <div class="labControls">${ranges('pianoMode','Mode',1,m.modes.length,current+1)}
      <button id="playNote">Play note</button><button id="stopNotes">Stop</button><button id="pinNote">Add to chord</button></div>
      <div id="keys" class="piano"></div><div class="labChips" id="pinned"></div>
      <div class="labControls"><button id="playChord">Play chord</button><button id="sweep">Sweep all</button>
      <button id="saveWave">WAV ↓</button><small id="exportWhat"></small></div>
      <div class="labControls"><button id="beat">Hear beating</button><button id="glide">Isotope glissando</button></div>
      <small id="beatRead"></small><p id="glideRead"></p>
      <canvas id="spectrogram" width="760" height="120" aria-label="Live frequency spectrogram"></canvas>
      <small>Live FFT · 0 to 3.2 kHz from bottom to top · newest audio at right</small></div>
      <div class="labPaper"><h3>Listen to a fragment</h3>
      <div class="labControls">${labSelect('listenGroup','Rank modes by motion in',[
        ['atom','Selected atom'],['element','Same element'],['shell','Atom + bonded neighbors'],
        ...(donorMap[id]?[['donor','Mapped donor carbons']]:[]),['labels','Isotope labels']
      ],'atom')}${labSelect('listenAtom','Pick in 3D or here',m.atoms.map((_,i)=>[i,atomCode(m,i)]),[...sites][0]??0)}</div>
      <div id="fragmentSpectrum"></div><div class="labChips" id="fragmentNotes"></div>
      <div class="labControls"><button id="playFragment">Play top six</button><button id="fragmentSave">Mode shares ↓</button></div>
      <small>Height: fraction of modal kinetic energy on these atoms, not IR intensity. Select a peak to hear it. The sweep plays the strongest contributions in frequency order.</small>
      <h3>Listen by bond</h3>${labSelect('listenBond','Bond',bonds,0)}
      ${labSelect('component','Relative motion',[['stretch','Along the bond'],['transverse','Across the bond']],'stretch')}
      <div class="labChips" id="bondRanks"></div><small>Top projections of the relative endpoint displacement. Transverse motion includes rotation, not just bending.</small>
      <h3>Isotope substitution</h3>${labSelect('isotope','Site',labels,sites.size?[...sites][0]:labels.find(([i])=>m.atoms[i]==='H')?.[0])}
      <div class="labChips"><button id="swapMass">Toggle atom</button><button id="allHeavy">Label element</button><button id="resetMass">Reset</button></div>
      <label><input type="checkbox" id="keepMotion" checked> Follow motion when masses change</label>
      <div class="labChips"><a id="compareIsotopes"></a></div>
      <p id="massState"></p>${ranges('bath','Temperature (K)',1,800,298)}<label><input type="checkbox" id="thermalWeight"> Weight tones by √(2n + 1)</label>
      <p id="occupancy"></p><h3>Squared Cartesian displacement</h3><div id="contributors"></div></div></div>
    <div class="labPaper">${labSelect('difference','Subtract native spectrum of',labOptions(modelIds),comparison||id)}
    <div id="deltaSpectrum"></div><small>Green: excess modes · rust: deficit · cm⁻¹. Equal sticks broadened with σ = 14 cm⁻¹, auto-scaled. Counts, not experimental intensities.</small></div>
    ${id==='formaldehyde'?`<div class="labPaper"><h3>CD₂O · independent benchmark</h3>${isotopeBenchmark()}</div>`:''}
    <p class="labNote">Play A through ; or tap a key. Select an atom in the model to change the isotope target. Gold marks labelled atoms. Warmer colors indicate larger selected-mode displacement. Chords superpose peak-normalized eigenvectors; sweeps step through all modes. Display runs at pitch / 1,024. The Bose occupation n = 1/(exp(hcν̃/kT)−1) sets optional relative tone weights, not measured intensities or a thermal trajectory.</p>
    <p class="labNote">Labelling reweights the reconstructed harmonic force matrix using ${outbound('https://physics.nist.gov/PhysRefData/Compositions/index.html','NIST isotope masses')} and rediagonalizes it. Rounded PM7 vectors are reorthogonalized. Motion tracking uses one-to-one overlap with the original modes. Uncheck to hold frequency rank instead. Modes can mix. No reoptimization or isotope-specific IR intensities. WAV contains the last chosen performance at 24 kHz, not a recording.</p>`;
  const view=moleculeView($('#soundView'),indices=>{
    const i=indices.at(-1);if(i===undefined)return;
    $('#listenAtom').value=i;
    if(!['shell','element'].includes($('#listenGroup').value))$('#listenGroup').value='atom';
    fragment();
    if(heavyMass[m.atoms[i]]){$('#isotope').value=i;$('#isotope').onchange();}
  });
  const group=$('#listenGroup'),focus=$('#listenAtom');
  for(const [el,k] of [[group,'group'],[focus,'atom'],[$('#soundMap'),'pitch']])
    el.value=labChoice(params,k,Array.from(el.options,o=>o.value),el.value);
  function remember(){
    rememberLab('sound',{id,mode:current+1,labels:[...sites].join(','),group:group.value,atom:focus.value,pitch:$('#soundMap').value});
  }
  function fragment(){
    const atom=+focus.value,type=group.value;
    const selected=new Set(type==='donor'?donorMap[id]:type==='labels'?sites:
      type==='element'?m.atoms.flatMap((e,j)=>e===m.atoms[atom]?[j]:[]):[atom]);
    if(type==='shell')for(const [a,b] of m.bonds)if(a===atom||b===atom)selected.add(a===atom?b:a);
    const active=selected.size>0;
    $('#fragmentSave').disabled=$('#playFragment').disabled=!active;
    const list=localModes(m,selected),top=list.slice().sort((a,b)=>b.share-a.share).filter(r=>r.share>0).slice(0,6);
    const x=f=>22+374*f/4000;
    $('#fragmentSpectrum').innerHTML=active?`<small>${[...selected].map(j=>atomCode(m,j)).join(' · ')}</small>`+
      svg(426,149,'Fraction of vibration on the selected fragment by wavenumber',
        [0,.5,1].map(v=>line(22,116-v*100,396,116-v*100,'#ccdad2',1)).join('')+
        list.map(({i,f,share})=>`<g data-peak="${i}"><title>#${i+1} · ${f.toFixed(2)} cm⁻¹ · ${percent(share)}</title>`+
          line(x(f),116,x(f),116-share*100,top.some(r=>r.i===i)?'#bb4d28':'#278074',2.5)+'</g>').join('')+
        [0,1000,2000,3000,4000].map(f=>txt(x(f),138,f,12)).join('')+txt(21,11,'100%',11)+txt(396,11,'cm⁻¹',12,'end')):
      '<p>Label an atom first, or select a different fragment.</p>';
    $('#fragmentNotes').innerHTML=active?top.map(({i,share})=>`<button data-note="${i}">#${i+1} · ${percent(share)}</button>`).join(''):'';
    $('#playFragment').onclick=()=>play(top.map(r=>r.i).sort((a,b)=>a-b),true);
    $('#fragmentSave').onclick=()=>downloadFile(id+'-fragment.json',JSON.stringify({id,method:methodText,
      definition:'Sum of squared mass-weighted components / mode norm squared; not IR intensity',
      atomsOneBased:[...selected].map(i=>i+1),massU:m.mass,modes:list.map(({i,f,share})=>({mode:i+1,cm:f,share}))}),'application/json');
    remember();
  }
  group.onchange=focus.onchange=fragment;
  $('#fragmentSpectrum').onclick=e=>{
    const peak=e.target.closest('[data-peak]');
    if(peak)choose(+peak.dataset.peak,true);
  };
  const graph=$('#spectrogram'),ctx=graph.getContext('2d');
  let audio,source,analyser,frame,score,disposed=false;
  function caption(i){
    const f=m.modes[i].f,{hz,lift}=audibleMode(f,$('#soundMap').value);
    return `Mode ${i+1} · ${f.toFixed(2)} cm⁻¹ → ${hz.toFixed(2)} Hz${lift?' (+'+lift+' oct)':''}`;
  }
  function stop(){
    cancelAnimationFrame(frame);
    if(source){source.onended=null;source.stop();source.disconnect();source=null;}
    if(analyser){analyser.disconnect();analyser=null;}
    if(!disposed)$('#playingNotes').textContent=caption(current);
    view.move(0);
  }
  function select(i,keepScore=false){
    current=i;$('#pianoMode').value=i+1;readRanges();
    const f=m.modes[i].f;
    const v=modeVectors(m,i),norms=v.map(vNorm),max=Math.max(...norms);
    const colors=norms.map(n=>{const q=n/max;return '#'+[83+171*q,190-71*q,191-132*q].map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');});
    view.load({...m,colors,highlights:[...sites]},true);view.mode(v);
    $('#playingNotes').textContent=caption(i);
    const orig=tracking?tracking.assigned.indexOf(i):i;
    const pair=beatPair(m,$('#soundMap').value);
    $('#beat').disabled=!pair;
    $('#beatRead').textContent=pair?`Nearby modes ${pair.indices.map(k=>k+1).join(' + ')} · ${pair.diff.toFixed(2)} beats/s at this pitch mapping. Two simultaneous tones, not physical vibrational coupling.`:'No adjacent pair with 0.5–12 Hz spacing in this mapping.';
    $('#glide').disabled=!tracking;
    $('#glideRead').textContent=tracking?`Glide from native #${orig+1} to labeled #${i}. Pitch and sign-aligned displacements interpolate over 4 s. Only endpoints are eigenmodes; one shared octave lift.`:'Label an atom to hear the isotope glide.';
    $('#massState').textContent=tracking?`${[...sites].map(j=>atomCode(m,j)).join(', ')} · native #${orig+1} → #${i+1} · |overlap| ${Math.abs(tracking.overlap[orig][i]).toFixed(3)} · Δ ${(f-native.modes[orig].f).toFixed(2)} cm⁻¹`:'Original masses · choose an isotope or compare a single substitution.';
    const compare=$('#compareIsotopes');
    compare.textContent=tracking?'Compare these eigenmodes →':'Compare selected isotope →';
    compare.href=labHref('compare',id)+'&isotope='+(tracking?[...sites].join(','):$('#isotope').value)+'&mode='+(orig+1);
    $('#occupancy').textContent='Mean quanta n = '+displayNumber(population(f,+$('#bath').value));
    const sum=norms.reduce((s,x)=>s+x*x,0);
    $('#contributors').innerHTML=norms.map((n,j)=>[j,100*n*n/sum]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([j,n])=>`<div class="barLine">${atomCode(m,j)}<meter max="100" value="${n}"></meter>${n.toFixed(1)}%</div>`).join('');
    const offset=Math.min(Math.floor(i/10)*10,Math.max(0,m.modes.length-10));
    $('#keys').innerHTML=m.modes.slice(offset,offset+10).map((v,j)=>`<button data-note="${offset+j}" aria-pressed="${i===offset+j}" title="${v.f.toFixed(2)} cm⁻¹">${letters[j]}<small>${offset+j+1}</small></button>`).join('');
    $('#pinNote').textContent=chord.has(i)?'Remove note':'Add to chord';
    $('#pinNote').disabled=!chord.has(i)&&chord.size>=6;
    $('#playChord').disabled=chord.size<2;
    $('#pinned').innerHTML=[...chord].map(k=>`<button data-remove="${k}">${k+1} · ${m.modes[k].f.toFixed(1)} ×</button>`).join('');
    if(!keepScore){setScore([i],false);remember();}
  }
  function setScore(indices,sweep){
    score=modeScore(m,indices,sweep,$('#thermalWeight').checked?+$('#bath').value:0,$('#soundMap').value);
    $('#exportWhat').textContent=sweep?'Sweep':indices.length>1?'Chord':'Mode '+(indices[0]+1);
  }
  function play(indices=[current],sweep=false,glide=false){
    stop();setScore(indices,sweep);
    if(glide){
      score=glideScore(native,m,tracking.assigned.indexOf(current),current,$('#soundMap').value);
      $('#exportWhat').textContent='Isotope glissando';
    }
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state!=='running')audio.resume().catch(()=>{if(!disposed)stop();});
      const samples=soundSamples(score),buffer=audio.createBuffer(1,samples.length,sampleHz);
      buffer.copyToChannel(samples,0);
      analyser=audio.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.3;
      const bins=new Uint8Array(analyser.frequencyBinCount);
      source=audio.createBufferSource();source.buffer=buffer;source.connect(analyser).connect(audio.destination);
      const start=audio.currentTime;
      source.onended=()=>{stop();view.mode(modeVectors(m,current));};
      source.start(start);
      let previous='';
      function tick(){
        const t=audio.currentTime-start,active=score.notes.filter(n=>n.start<=t&&t<n.start+n.length);
        if(score.sweep&&active.length&&active[0].index!==current)select(active[0].index,true);
        const label=active.map(n=>score.glide?`Illustrative glide · #${n.index+1} → #${n.endIndex+1} · ${(n.hz+(n.endHz-n.hz)*t/n.length).toFixed(2)} Hz`:caption(n.index)).join(' / ');
        if(label!==previous){$('#playingNotes').textContent=label;previous=label;}
        const offsets=m.xyz.map(()=>[0,0,0]);
        for(const n of active){
          const dt=t-n.start,amp=.32*n.weight*Math.sin(2*Math.PI*noteCycles(n,dt)/toneCycles);
          n.v.forEach((p,j)=>p.forEach((x,k)=>offsets[j][k]+=amp*(n.endV?x+(n.endV[j][k]-x)*dt/n.length:x)));
        }
        view.displace(offsets);
        analyser.getByteFrequencyData(bins);ctx.drawImage(graph,-3,0);
        for(let y=0;y<120;y++){
          const value=bins[Math.round(y*3200/120*analyser.fftSize/audio.sampleRate)];
          ctx.fillStyle=`rgb(${12+value},${41+.73*value},${46+.22*value})`;ctx.fillRect(757,119-y,3,1);
        }
        frame=requestAnimationFrame(tick);
      }
      tick();
    }catch{stop();$('#playingNotes').textContent='Playback unavailable. You can still export the WAV.';}
  }
  function rank(){
    const bond=m.bonds[+$('#listenBond').value],kind=$('#component').value;
    $('#bondRanks').innerHTML=m.modes.map((v,i)=>[i,bondParticipation(m,i,bond)[kind]]).sort((a,b)=>b[1]-a[1]).slice(0,6)
      .map(([i,n])=>`<button data-note="${i}">${i+1} · ${n.toFixed(3)}</button>`).join('');
  }
  function difference(){$('#deltaSpectrum').innerHTML=differencePlot(structures[$('#difference').value].modes,m.modes);}
  function reload(){
    const resume=!!source,previous=score,prior=tracking;
    stop();m=sites.size?isotopeModel(native,sites):native;
    tracking=sites.size?modeTracking(native,m):null;
    const remap=i=>{
      if(!previous||!$('#keepMotion').checked)return i;
      const orig=prior?prior.assigned.indexOf(i):i;
      return tracking?tracking.assigned[orig]:orig;
    };
    current=remap(current);
    const pinned=[...chord].map(remap);chord.clear();pinned.forEach(i=>chord.add(i));
    select(current);rank();difference();fragment();
    if(previous)retune(previous,resume,remap);
  }
  function retune(previous,resume,remap=i=>i){
    if(previous.glide){
      if(resume)play([current],false,!!tracking);
      return;
    }
    const indices=previous.notes.map(n=>previous.sweep?n.index:remap(n.index));
    if(resume)play(indices,previous.sweep);
    else setScore(indices,previous.sweep);
  }
  function changeMapping(){
    const resume=!!source,previous=score;
    stop();select(current);retune(previous,resume);
  }
  $('#swapMass').onclick=()=>{const i=+$('#isotope').value;if(sites.has(i))sites.delete(i);else sites.add(i);reload();};
  $('#isotope').onchange=()=>{if(!sites.size)$('#compareIsotopes').href=labHref('compare',id)+'&isotope='+$('#isotope').value+'&mode='+(current+1);};
  $('#allHeavy').onclick=()=>{m.atoms.forEach((el,i)=>{if(el===m.atoms[+$('#isotope').value])sites.add(i);});reload();};
  $('#resetMass').onclick=()=>{sites.clear();reload();};
  $('#soundModel').onchange=e=>labGo('sound',e.target.value);
  $('#component').onchange=$('#listenBond').onchange=rank;
  $('#difference').onchange=difference;
  function choose(i,hear){stop();select(i);if(hear)play();}
  $('#pianoMode').oninput=e=>choose(+e.target.value-1,!!source);
  $('#soundMap').onchange=$('#thermalWeight').onchange=$('#bath').oninput=changeMapping;
  $('#playNote').onclick=()=>play();$('#stopNotes').onclick=stop;
  $('#glide').onclick=()=>play([current],false,true);
  $('#beat').onclick=()=>{
    const pair=beatPair(m,$('#soundMap').value);
    select(pair.indices[0]);play(pair.indices);
    $('#exportWhat').textContent='Beat pair · '+pair.diff.toFixed(2)+' Hz';
  };
  $('#pinNote').onclick=()=>{if(chord.has(current))chord.delete(current);else chord.add(current);choose(current,false);};
  $('#playChord').onclick=()=>play([...chord]);
  $('#sweep').onclick=()=>play(m.modes.map((_,i)=>i),true);
  $('#saveWave').onclick=()=>downloadFile(id+'-modes.wav',pcmWave(soundSamples(score)),'audio/wav');
  $('#workArea').onclick=e=>{
    const b=e.target.closest('button');
    if(b?.dataset.note!==undefined)choose(+b.dataset.note,true);
    if(b?.dataset.remove!==undefined){chord.delete(+b.dataset.remove);choose(current,false);}
  };
  function key(e){
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea')||dialog.open)return;
    if(e.key==='Escape')stop();
    if(e.key.length===1)$('#keys').children[letters.indexOf(e.key.toUpperCase())]?.click();
  }
  const hide=()=>{if(document.hidden)stop();};
  document.addEventListener('keydown',key);document.addEventListener('visibilitychange',hide);
  window.addEventListener('pagehide',stop);reload();
  return ()=>{disposed=true;stop();audio?.close();view.dispose();document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',stop);};
}
