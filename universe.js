// Scene notes describe independent observations. The continuous camera is
// an illustration, not a registration of the tissue to either molecular model.
function universeScenes(index,orbital='homo',contour=.025){
  const m=structures.glucosepane,{energies}=electrons.glucosepane;
  const bridge=complexes['6VZX'],helix=bridge.models[0],d=depositedDistances('6VZX',helix)[0].d;
  const span=Math.max(...helix.trace.flatMap(([, ...p])=>helix.trace.map(([, ...q])=>vNorm(vSub(p,q)))));
  const [a,b]=forceAnchors.glucosepane,response=pairResponse(m,a-1,b-1);
  const f=m.modes[index].f,gap=energies[1]-energies[0];
  const time=cm=>(1e12/physicalHz(cm)).toPrecision(4)+' ps / cycle';
  const quantum=cm=>(cm*.01196265656).toPrecision(4)+' kJ/mol per quantum';
  const bond=vNorm(vSub(m.xyz[0],m.xyz[14]));
  const thermal='2.58 kJ/mol · RT at 310 K, context only';
  const crystal='1.37 Å X-ray diffraction · PDB 6VZX';
  const staticTime='Static coordinates · no lifetime measured';
  const frame='PM7 equilibrium geometry · not an imaging resolution';
  const gapTime=(4.135667696/gap).toFixed(3)+' fs · h / orbital gap, not a lifetime';
  return [
    ['Body','A human lifetime','Schematic','~1 m · body scale','Years to decades',thermal,'Diagram · no patient scan',
      'The target is the cartilage of the knee. Some of its collagen can persist from growth into old age. The person is an illustration, not a participant.', '27384346 33147986'],
    ['Cartilage','A surface under load','Schematic + human MRI','1.86 mm · medial femur mean','Minimal adult collagen replacement in a radiocarbon study',thermal,'MRI cohort mean · section drawn, not imaged',
      'The highlighted layer covers the end of the femur. The thickness is a reference mean from the Framingham study, not a value for every knee. Thickness and turnover come from different studies.', '20691798 27384346'],
    ['Matrix','The extracellular mesh','Schematic + human studies','Micrometre-scale field · illustrative','117 y · D-Asp turnover estimate',thermal,'Cell and matrix illustration · not microscopy',
      'Collagen and proteoglycans share the space around a chondrocyte. The D-Asp half-life is model-derived. Radiocarbon data suggest very little adult collagen replacement; neither clock dates a particular bridge.', '10976109 27384346 27780246'],
    ['Fibril','The staggered repeat','Illustration of microscopy findings','18 ± 5 nm · thin fibril diameter','Long-lived matrix · no individual fibril dated',thermal,'Human knee and hip microscopy · schematic bands',
      'Thin fibrils within larger bundles showed D-bands spaced 67 ± 2 nm apart. This is a structural repeat, not the distance between two crosslinks. The next view switches to a synthetic peptide.', '27780246'],
    ['Helix','Three intertwined chains','Deposited comparator',(span/10).toFixed(2)+' nm · longest Cα span',staticTime,'No measured helix energy · '+thermal,crystal,
      'The 72 Cα positions come from an engineered collagen mimetic. Gold marks the residues involved in the three deposited interchain links. These coordinates do not come from human cartilage.',bridge.ref],
    ['Bridge','One engineered link','Deposited comparator',d.toFixed(3)+' Å · NZ to CD',staticTime,'No dissociation energy inferred from distance',crystal,
      'Lys A11 and Glu B13 share an isopeptide bond. The rings locate the linked atoms. This is not glucosepane. The next scene changes both chemistry and evidence, not just magnification.',bridge.ref],
    ['Glucosepane','A different kind of bridge','Isolated PM7 model',response.distance.toFixed(2)+' Å · Cα separation',time(response.ranked[0].cm)+' · leading compliance mode',quantum(response.ranked[0].cm),frame,
      'A sugar-derived bridge connects lysine and arginine. Glucosepane is documented in human matrix; a circulating marker in joint disease does not localize it to this knee. Neither the peptide nor the tissue is included in this calculation.','10428377 15677467 29929535'],
    ['Atoms','Inside the sugar-derived core','Calculated geometry',bond.toFixed(3)+' Å · O1 to C15','Equilibrium geometry · no reaction clock','Bond energy not determined by this length',frame,
      'Gold circles identify one hydroxyl oxygen and its carbon. Drag to rotate. Pick any two atoms to compare their equilibrium separation. Neither the distance nor the drawn sticks specify a bond-breaking energy.','12757388'],
    ['Density','Where the valence electrons are','PM7 density approximation',contour.toFixed(3)+' e/bohr³ · isodensity',gapTime,`${gap.toFixed(3)} eV orbital gap · density is not energy`,'0.165 Å grid spacing · not experimental resolution',
      'The mint envelope uses all occupied valence electrons through the same-atom blocks of the PM7 density matrix. It omits core electrons and products between different centers. The contour is a display choice, not the molecular boundary.',''],
    ['Orbitals','Two phases of one orbital','PM7 orbital approximation','±0.036 bohr⁻³ᐟ² · amplitude',gapTime,
      `${orbital.toUpperCase()} ${energies[orbital==='homo'?0:1].toFixed(3)} eV · gap ${gap.toFixed(3)} eV`,'0.165 Å grid · approximate Slater basis',
      'Mint and coral indicate opposite signs of the same wavefunction, not positive and negative charge. The sign is arbitrary. The HOMO–LUMO gap is not an optical excitation energy.',''],
    ['Vibration','Hear a normal mode','PM7 harmonic calculation',f.toFixed(2)+' cm⁻¹ · mode '+(index+1),time(f),quantum(f),'One optimized conformer · unscaled harmonic modes',
      'One of 180 vibrations of this 62-atom model. The displayed motion and mapped tone share the selected eigenvector and clock. The physical period and energy shown here are not those of the audible tone.','']
  ].map(([label,title,type,scale,time,energy,resolution,note,ids],i)=>({
    label,title,type,scale:i>=8?`${scale} · ${response.distance.toFixed(2)} Å Cα span`:scale,time,energy,resolution,note,refs:ids?ids.split(' '):[],method:i>=6?mopacPaper:null
  }));
}

// Original sectional drawings share the same framing and target marker.
function fieldPlate(scene,prefix){
  const tint=`url(#${prefix}t)`,bone=`url(#${prefix}b)`,glow=`url(#${prefix}g)`;
  const defs=`<defs>
    <linearGradient id="${prefix}t" x2=".8" y2="1"><stop stop-color="#d2f8db"/><stop offset=".46" stop-color="#6dcab2"/><stop offset="1" stop-color="#287881"/></linearGradient>
    <linearGradient id="${prefix}b" x2="1" y2=".25"><stop stop-color="#579997"/><stop offset=".5" stop-color="#f2edcc"/><stop offset="1" stop-color="#73b1a3"/></linearGradient>
    <radialGradient id="${prefix}g"><stop stop-color="#ffc76f" stop-opacity=".65"/><stop offset="1" stop-color="#e79536" stop-opacity="0"/></radialGradient>
    <pattern id="${prefix}p" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><path d="M0 0V8" stroke="#184a4c" stroke-opacity=".28" stroke-width="3"/></pattern>
    </defs>`;
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const marker=(x,y,r)=>dot(x,y,r*1.8,glow)+`<g fill="none" stroke="#ffd483">
    <circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r+7}" stroke-dasharray="2 5"/></g>`;
  const leader=(x,y,tx,ty,text)=>`<g color="#fde1a8">${line(x,y,tx,ty-7,'#fac982',1.3)}${dot(x,y,3,'#ffce75')}${txt(tx+(tx>x?9:-9),ty,text,18,tx>x?'start':'end')}</g>`;
  const joint=`<g stroke="#daf0cd" stroke-width="1.2">
    <path fill="${bone}" d="M-31 -142Q-25 -92 -53 -59C-94 -3 -39 12 -8 -5Q0 -11 15 -4C58 17 84 -25 53 -59Q25 -92 31 -142"/>
    <path fill="${bone}" d="M-28 142Q-25 79 -61 46Q-74 21 -41 26L-12 25Q1 15 16 24L47 25Q80 22 59 51Q27 73 32 142"/>
    <path fill="#ffbc62" d="M-67 -24Q-57 13 -8 -5Q0 -10 14 -4Q52 11 66 -20Q59 23 11 3Q0 -2 -5 2Q-61 24 -67 -24"/>
    <path fill="#9debd3" d="M-62 26Q-72 14 -18 19Q0 13 18 19Q63 12 63 25L22 26Q0 19 -11 26Z"/></g>`;
  let body;
  if(scene===0){
    const half='M0 11Q-26 10 -20 45L-12 61L-13 72L-50 86Q-61 90 -66 124L-76 184L-94 243L-89 264L-76 250L-55 194L-41 138L-34 201Q-48 231 -42 277L-32 339Q-41 363 -24 424L-35 439Q-35 446 -11 444L-9 420L-11 342L-3 254L0 244';
    const side=`<path d="${half}" fill="${tint}"/><path d="${half}" fill="url(#${prefix}p)" stroke="#a0e7d0" stroke-width="1.4"/>
      <g stroke="#145055" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-8 82L-51 97L-63 173L-85 240M-7 208L-30 224L-22 337M-23 348L-18 419"/>
      ${repeat(7,i=>`<path d="M-2 ${102+i*9}Q-23 ${91+i*9} -34 ${113+i*8}" stroke-width="2"/>`)}</g>`;
    body=`<g transform="translate(241 0)">${side}<g transform="scale(-1 1)">${side}</g>
      <path d="M0 77V217" stroke="#20545b" stroke-width="5" stroke-dasharray="5 2"/></g>
      ${marker(264,342,19)}${line(285,342,413,258,'#ffcc77',1.3)}
      <circle cx="536" cy="212" r="141" fill="#0c292e" stroke="#72ac9f" stroke-dasharray="2 5"/>
      <g transform="translate(536 209) scale(.86)">${joint}</g>${leader(572,213,647,152,'Cartilage')}
      <g color="#a0daca">${txt(536,390,'Knee joint',22)}</g>`;
  }else if(scene===1){
    const layer='M40 96 Q297 173 736 87 L736 331 Q300 401 40 328 Z';
    body=`<path d="M40 327 Q300 400 736 330V405Q300 459 40 401Z" fill="${bone}"/>
      <path d="${layer}" fill="${tint}"/><path d="${layer}" fill="url(#${prefix}p)"/>
      ${repeat(25,i=>`<path d="M${64+26*i} ${325+30*Math.sin(i/8)} Q${75+26*i} 121 ${167+21*i} ${135+19*Math.sin(i/6)}" fill="none" stroke="#123f46" stroke-opacity=".49" stroke-width="2"/>`)}
      ${repeat(34,i=>`<ellipse cx="${72+i*73%638}" cy="${149+i*97%168}" rx="${i%2?8:13}" ry="${i%2?15:6}" fill="#13484b" stroke="#b2edcd" stroke-width="2"/>`)}
      <path d="M40 96 Q297 173 736 87" fill="none" stroke="#ffe3a0" stroke-width="7"/>
      ${marker(426,223,47)}${leader(219,128,130,47,'Surface')}${leader(481,213,575,51,'Matrix')}${leader(551,381,628,439,'Bone')}`;
  }else if(scene===2){
    body=`${repeat(28,i=>`<path d="M20 ${i*13+47} Q${330+i*7} ${150+175*Math.sin(i*.7)} 774 ${70+i*12}" fill="none" stroke="${i%5===0?'#c0efd1':'#489b91'}" stroke-width="${i%5?2:5}" opacity=".7"/>`)}
      ${repeat(10,i=>`<g transform="translate(${389+83*i%313} ${65+117*i%310}) rotate(${i*44})">
      ${line(-55,0,55,0,'#ffc779',3)}${repeat(13,j=>line(-52+j*8,-18,-51+j*8,17,'#dfac72',1.8))}</g>`)}
      <ellipse cx="218" cy="211" rx="138" ry="126" stroke="#85dfc7" stroke-width="2" fill="#103841"/>
      <ellipse cx="217" cy="212" rx="102" ry="94" fill="${tint}"/><ellipse cx="196" cy="199" rx="43" ry="38" fill="#215966"/>
      ${repeat(70,i=>dot(213+Math.sin(i*13)*Math.sqrt(i)*11,213+Math.cos(i*13)*Math.sqrt(i)*10,2+i%3,'#16394077'))}
      ${marker(542,208,43)}${leader(215,220,120,384,'Cell')}${leader(481,252,561,407,'Collagen')}`;
  }else{
    body=`<g transform="rotate(-13 390 225)">${repeat(9,i=>`<g transform="translate(${32+i%3*6} ${80+i*32})">
      <rect width="716" height="30" rx="15" fill="${i===4?'#ffbd6a':tint}" opacity="${i===4?1:.8}"/>
      ${repeat(6,j=>`<g transform="translate(${20+115*j} 1)" fill="#123942" opacity=".59"><rect width="40" height="28"/><rect x="46" width="4" height="28"/><rect x="62" width="10" height="28"/><rect x="96" width="3" height="28"/></g>`)}
      ${line(15,6,702,6,'#e5ffe784',1.3)}</g>`)}
      <path d="M305 65V38H420V65" stroke="#ffe4ad" stroke-width="2" fill="none"/>
      <g color="#ffdc9b">${txt(362,27,'67 nm',20)}</g></g>${marker(417,217,39)}${leader(450,234,520,390,'One fibril')}`;
  }
  return svg(780,460,['Human silhouette with knee inset','Cartilage section','Chondrocyte in matrix','D-banding in a fibril bundle'][scene],defs+body);
}

function universeLab(params){
  const m=structures.glucosepane,helix=complexes['6VZX'],reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const parse=(name,limit,fallback)=>{const n=Number(params.get(name));return Number.isInteger(n)&&n>0&&n<=limit?n-1:fallback;};
  let index=parse('mode',m.modes.length,0),scene=-1,playing=false,frame,start,elapsed=0;
  let orbital=labChoice(params,'orbital',['homo','lumo']);
  const requested=Number(params.get('contour'));
  let contour=requested>=.01&&requested<=.075?Math.round(requested*200)/200:.025;
  const scenes=()=>universeScenes(index,orbital,contour);
  const captions=scenes();
  $('#workArea').innerHTML=`<div class="scaleTrack">${captions.map(({label},i)=>`<button data-stop="${i}"><small>${pad(i+1)}</small>${label}</button>`).join('')}</div>
    <div class="labSplit journey"><div>
      <div class="labStage" id="universeStage">
        <div class="stageCaption"><small id="scaleProof"></small><b id="scaleTitle"></b></div>
        <div id="scaleFrame"><div id="scaleArt"></div>${labCanvas('scaleView','Molecular journey')}</div>
        <p id="scaleHint"></p><div id="scaleMode" hidden>${modeStrip()}</div>
      </div>
      <div class="labControls scaleTransport"><button id="scaleRun">Play journey</button><button id="scaleBack" aria-label="Previous scale">←</button>
        <input id="scaleRange" type="range" aria-label="Scale in the journey" min="1" max="11" step="1"><button id="scaleForward" aria-label="Next scale">→</button>
        <button id="scaleFit">Fit</button></div>
      <div id="scaleAudio" hidden><div class="labChips"><button id="scaleAnimate">Animate</button><button id="scaleLead">Top stretch contributor</button>
        <a id="scaleForce">Force lab →</a><a id="scalePiano">Piano →</a></div>${soundControls()}<small>${soundNote}</small></div>
      <div id="scaleOrbital" class="labControls" hidden>${labSelect('scalePhase','Orbital',[['homo','HOMO · occupied'],['lumo','LUMO · empty']],orbital)}</div>
      <div id="scaleDensity" class="labControls" hidden>${ranges('isoDensity','Density contour · e/bohr³',.01,.075,contour,.005)}</div>
    </div><div class="labPaper"><div id="scaleCard"></div>
      <div class="labChips"><button id="scaleSave">Scene data ↓</button>${labLink('architecture')}${labLink('knowledge','glucosepane')}</div>
    </div></div><p class="labNote">The camera connects independent evidence, not one specimen. Drawings are not to scale. Static structures have no measured clock or energy here; RT is a thermal reference, not a fitted mechanical parameter. A new model begins at the helix and again at glucosepane. Playback stops at the final mode. Sound requires a click.</p>`;
  const canvas=$('#scaleView'),art=$('#scaleArt'),stage=$('#scaleFrame'),slider=$('#scaleRange'),hint=$('#scaleHint');
  const surfaces=new Map();
  let current;
  const view=moleculeView(canvas,picks=>{
    if(!current||!picks.length)return;
    const label=i=>current.labels?.[i]||atomCode(current,i);
    hint.textContent=picks.map(label).join(' ↔ ')+(picks.length===2?' · '+vNorm(vSub(current.xyz[picks[0]],current.xyz[picks[1]])).toFixed(3)+' Å at rest':'');
  });
  const player=modePlayer([view],running=>$('#scaleAnimate').textContent=running?'Pause mode':'Animate');
  function stop(){
    cancelAnimationFrame(frame);playing=false;$('#scaleRun').textContent=scene===10?'Replay journey':'Play journey';
  }
  function info(){
    const s=scenes()[scene],k=scene+1;
    rememberLab('universe',{scene:k,mode:index+1,orbital,contour});
    $('#scaleProof').textContent=`${pad(k)} / 11 · ${s.type}`;
    $('#scaleTitle').textContent=s.label;
    $('#scaleCard').innerHTML=`<small>Scale ${pad(k)} · ${s.type}</small><h2>${s.title}</h2>
      <p>${s.note} ${cite(s.refs)} ${s.method?outbound(s.method,'PM7 method'):''}</p>
      <dl>${['Scale or contour','Time','Energy','Resolution'].map((label,i)=>`<div><dt>${label}</dt><dd>${[s.scale,s.time,s.energy,s.resolution][i]}</dd></div>`).join('')}</dl>
      <div class="labChips">${scene<4?labLink('aging','cartilage')+labLink('clock'):scene<6?jump('Inspect 6VZX',labHref('tour','6VZX')+'&scene='+(scene===4?0:2)):
        labLink('secondary','glucosepane')+labLink(scene>7?'electrons':'bench','glucosepane')}</div>`;
    slider.value=k;slider.setAttribute('aria-valuetext',`${k} of 11: ${s.label}`);
    $('#scalePiano').href=labHref('sound','glucosepane')+'&mode='+(index+1);
    $('#scaleForce').href=labHref('force','glucosepane')+'&mode='+(index+1);
  }
  function paintSurface(){
    const density=scene===8,key=density?'density'+contour:orbital;
    if(!surfaces.has(key)){
      if(density)for(const name of surfaces.keys())if(name.startsWith('density'))surfaces.delete(name);
      const surface=orbitalGrid(m,electrons.glucosepane,orbital,density?contour:.036,density?glucoseDensity.blocks:null);
      surfaces.set(key,{...surface,opacity:density?.54:.75});
    }
    view.surface(surfaces.get(key));
  }
  function selectMode(i){
    index=i;player.select(selectedMode(m,i));info();
  }
  function show(n){
    const previous=scene;
    if(previous===10)player.clear();
    scene=n;elapsed=0;start=performance.now();
    const reverse=n<previous,animate=previous>=0&&!reduced.matches&&previous!==n;
    stage.getAnimations({subtree:true}).forEach(a=>a.cancel());
    if(animate){
      // A frozen outgoing layer keeps the hand-off smooth without keeping a
      // second renderer (or a second audio clock) alive.
      const old=document.createElement('div');
      old.className='scaleAfter';
      if(previous<4)old.innerHTML=fieldPlate(previous,'ghost');
      else{
        const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;
        copy.getContext('2d').drawImage(canvas,0,0);old.append(copy);
      }
      stage.append(old);
      const fade=old.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:`scale(${reverse?.65:1.9})`}],{duration:680,easing:'ease-in-out'});
      fade.onfinish=fade.oncancel=()=>old.remove();
    }
    art.hidden=n>=4;canvas.hidden=n<4;
    $('#scaleFit').hidden=n<4;
    $('#scaleDensity').hidden=n!==8;$('#scaleOrbital').hidden=n!==9;
    $('#scaleMode').hidden=$('#scaleAudio').hidden=n!==10;
    $('#scaleBack').disabled=!n;$('#scaleForward').disabled=n===10;
    for(const b of page.querySelectorAll('[data-stop]'))b.setAttribute('aria-pressed',+b.dataset.stop===n);
    const label=page.querySelector('[data-stop][aria-pressed=true]'),track=$('.scaleTrack');
    track.scrollLeft+=label.getBoundingClientRect().left-track.getBoundingClientRect().left-(track.clientWidth-label.clientWidth)/2;
    hint.textContent=n<4?'Illustrated section · gold marks the next view':n===8?'Mint · approximate valence density':n===9?'Mint + phase · coral − phase':'Drag to rotate · pick two positions to measure';
    if(n<4){
      art.style.transform='';
      art.innerHTML=fieldPlate(n,'stage');
      art.style.transformOrigin=['35% 74%','54% 48%','69% 45%','54% 47%'][n];
    }else{
      current=n<6?tourModel(helix.models[0],n===4?0:2,n===4?helix.pairs:helix.pairs.slice(0,1)):
        {...m,highlights:n===6?forceAnchors.glucosepane.map(x=>x-1):n===7?[0,14]:[],padding:n===8||n===9?1.7:.65};
      view.load(current);view.options(n===8||n===9?'stick':'ball',true,false,false);
      if(n===7)view.sweep(.87);
      if(n===8||n===9)paintSurface();
      if(n===10)player.select(selectedMode(m,index));
    }
    if(animate)(n<4?art:canvas).animate([{opacity:0,transform:`scale(${reverse?1.45:.65})`},{opacity:1,transform:'scale(1)'}],{duration:720,easing:'ease-out'});
    info();
    if(!playing||n===10)stop();
  }
  function go(n){stop();show(n);}
  function tick(t){
    if(!playing)return;
    elapsed=Math.max(0,t-start);
    if(elapsed>=5500){
      show(scene+1);
      if(scene===10&&!reduced.matches)player.toggle();
    }
    else if(!reduced.matches){
      const x=elapsed/5500,s=x*x*(3-2*x);
      if(scene<4)art.style.transform=`scale(${1+.34*s})`;
      else if(scene<=7)view.sweep(scene===7?.87+.13*s:s*.72);
    }
    if(playing)frame=requestAnimationFrame(tick);
  }
  $('#scaleRun').onclick=()=>{
    if(playing){stop();return;}
    if(scene===10)go(0);
    playing=true;start=performance.now()-elapsed;$('#scaleRun').textContent='Pause journey';
    frame=requestAnimationFrame(tick);
  };
  $('.scaleTrack').onclick=e=>{const b=e.target.closest('[data-stop]');if(b)go(+b.dataset.stop);};
  $('#scaleBack').onclick=()=>go(scene-1);$('#scaleForward').onclick=()=>go(scene+1);
  slider.oninput=()=>go(+slider.value-1);
  $('#scaleFit').onclick=()=>{stop();view.reset();};
  $('#scalePhase').onchange=e=>{stop();orbital=e.target.value;paintSurface();info();};
  $('#isoDensity').oninput=e=>{stop();contour=+e.target.value;readRanges();paintSurface();info();};
  $('#scaleAnimate').onclick=player.toggle;
  $('#modeStrip0 input').oninput=e=>selectMode(+e.target.value-1);
  $('#scaleLead').onclick=()=>selectMode(pairResponse(m,...forceAnchors.glucosepane.map(i=>i-1)).ranked[0].mode-1);
  $('#scaleSave').onclick=()=>downloadFile('molecular-journey.json',JSON.stringify({schema:graphSchema,
    scope:'Independent scales, not co-registered observations',scene:scene+1,scenes:scenes(),sources:Object.fromEntries(scenes().flatMap(s=>s.refs.map(id=>[id,refs[id]]))),
    pdb:'6VZX',digest:helix.digest,method:methodText,density:glucoseDensity.method,auxSha256:glucoseDensity.auxSha256,
    molecule:'glucosepane',cids:m.cids,orbital,contour,mode:index+1,cm:m.modes[index].f,physicalHz:physicalHz(m.modes[index].f),
    pitch:audibleMode(m.modes[index].f,$('#toneScale').value),mapping:$('#toneScale').value,soundNote}),'application/json');
  for(const type of ['pointerdown','wheel','keydown'])canvas.addEventListener(type,stop);
  const visibility=()=>{if(document.hidden)stop();};
  document.addEventListener('visibilitychange',visibility);
  show(parse('scene',11,0));
  return ()=>{stop();document.removeEventListener('visibilitychange',visibility);player.dispose();view.dispose();};
}

function printUniverse(plate){
  const scenes=universeScenes(0),m=structures.glucosepane,{models,pairs}=complexes['6VZX'];
  const section=(start,count)=>scenes.slice(start,start+count).map((s,i)=>`<article class="scalePrint">
    <h3>${pad(i+start+1)} / ${s.label} · ${s.type}</h3>
    <p><b>${s.scale}</b> · ${s.time} · ${s.energy}<br>${s.resolution}</p>
    <p>${s.note} ${cite(s.refs)}</p></article>`).join('');
  plate('From knee to fibril',`<div class="printScales">${[0,1,2,3].map(i=>fieldPlate(i,'printScale'+i)).join('')}</div>
    ${section(0,4)}<p>Drawings not to scale. RT is a thermal reference, not work done by the joint.</p>`);
  plate('Two different bridges',`<div class="printStructures">${projectedModel(tourModel(models[0],0,pairs))}
    ${projectedModel(tourModel(models[0],2,pairs.slice(0,1)))}
    ${projectedModel({...m,highlights:forceAnchors.glucosepane.map(i=>i-1)})}</div>
    ${section(4,4)}<p>Left to right: trace, engineered link, separate glucosepane model. Gold denotes selected positions. Isolated calculations: ${outbound(mopacPaper,'OpenMOPAC PM7')}.</p>`);
  // Reuse the molecule renderer at a fixed print size, independent of the
  // viewport. Density, orbital phase and mode motion use one coordinate frame.
  const canvas=document.createElement('canvas'),view=moleculeView(canvas);
  function picture(kind){
    const motion=kind==='mode',density=kind==='density';
    view.load({...m,padding:1.7});view.options(motion?'ball':'stick',true,false,motion);
    if(motion)view.mode(modeVectors(m,0));
    else view.surface({...orbitalGrid(m,electrons.glucosepane,'homo',density?.025:.036,density?glucoseDensity.blocks:null),opacity:density?.54:.75});
    return `<img alt="${kind}" src="${canvas.toDataURL()}">`;
  }
  view.setSize({width:440,height:340});
  const images=['density','HOMO','mode'].map(picture).join('');
  view.dispose();
  const pitch=audibleMode(m.modes[0].f,'number');
  plate('From density to motion',`<div class="printStructures dark">${images}</div>
    ${section(8,3)}
    <h2>Listening key</h2><p>Right: arrows show the first normal mode. For the 1 Hz per cm⁻¹ mapping, raising this low tone by ${pitch.lift} octaves gives ${pitch.hz.toFixed(2)} Hz. At standard speed each visible cycle spans 1,024 tone cycles. The sound is synthesized, not recorded.</p>
    <p>One neutral, isolated conformer. Same-center density blocks and frontier coefficients use the final FORCE geometry. ${outbound(mopacPaper,'OpenMOPAC 23.2.0')}</p>`);
}
