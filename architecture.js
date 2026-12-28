// Two retained collagen molecules, each represented by 16 mechanical stations.
// Station numbers are not sequence coordinates. A capture precedes closure.
const carrierYears=[12,17];
const layoutNames={spread:'Distributed',cluster:'Clustered',loop:'Same molecule'};
const architectureNote='Illustrative retained carriers, no replacement. First sugar capture at age 20, at most eight captures. Closure four years later, even after the capture cutoff. No fitted rates or assigned collagen residue pairs.';
function collagenEvents({age,interval,stop}){
  const events=[];
  for(let i=0;i<8;i++){
    const capture=20+i*interval,close=capture+4;
    if(capture>Math.min(age,stop))break;
    events.push({number:i+1,capture,close,closed:close<=age});
  }
  return events;
}
function bridgePair(layout,i){
  if(layout==='loop'){
    const start=(i%2)*16+4*Math.floor(i/2);
    return [start,start+3];
  }
  const x=(layout==='spread'?[1,14,5,10,3,12,7,9]:[7,8,6,9,5,10,4,11])[i];
  return [x,x+16];
}
const stationName=i=>'AB'[Math.floor(i/16)]+(i%16+1);
function topologyComparison(count,cut,strength){
  const edges=[];
  for(let i=0;i<16;i++){
    if(i<15)edges.push([i,i+1,1],[16+i,17+i,1]);
    edges.push([i,16+i,.02]);
  }
  // Mechanical contacts remain after scission; the covalent graph omits them.
  const base=edges.filter(([a,b])=>!cut||a!==cut-1||b!==cut);
  const stiffness=added=>1/springAnalysis(32,base.concat(added)).compliance(0,31);
  const baseline=stiffness([]);
  return Object.keys(layoutNames).map(layout=>{
    const links=Array.from({length:count},(_,i)=>[...bridgePair(layout,i),strength]);
    const k=count?stiffness(links):baseline;
    const fragments=cut?cutFragments(32,edges,links,cut-1):null;
    return {layout,links,baseline,stiffness:k,ratio:k/baseline,fragments};
  });
}

// Delete the six glucose-derived carbons from the C/N graph. The two remaining
// components inherit their respective alpha carbon's carrier. No O/H dating.
function glucosepaneOrigins(){
  const m=structures.glucosepane,donor=donorMap.glucosepane;
  const sources=m.atoms.map((el,i)=>donor.includes(i)?'sugar':['C','N'].includes(el)?null:'unknown');
  const adjacent=m.atoms.map(()=>[]);
  for(const [a,b] of m.bonds){adjacent[a].push(b);adjacent[b].push(a);}
  forceAnchors.glucosepane.forEach((n,j)=>{
    const arm=j?'arginine':'lysine',queue=[n-1];
    sources[n-1]=arm;
    for(const i of queue)for(const other of adjacent[i])if(!sources[other]){
      sources[other]=arm;queue.push(other);
    }
  });
  return sources;
}
const atomOrigins=glucosepaneOrigins();
const originColors={lysine:'#53ceba',arginine:'#fa9366',sugar:'#ffce66',unknown:'#98abb2'};
function bridgeHistory(age,layout,event){
  if(!event?.closed)return null;
  const pair=bridgePair(layout,event.number-1);
  const [lysine,arginine]=pair.map(i=>carrierYears[Math.floor(i/16)]);
  const years={lysine,arginine,sugar:event.capture,unknown:null};
  const atoms=atomOrigins.map((source,i)=>{
    const year=years[source];
    return {atom:atomCode(structures.glucosepane,i),source,year,residence:year===null?null:age-year,
      donorCarbon:source==='sugar'?donorMap.glucosepane.indexOf(i)+1:null};
  });
  return {...event,pair:pair.map(stationName),years,bridgeAge:age-event.close,atoms};
}
function residenceColor(years){
  if(years===null)return originColors.unknown;
  const t=Math.min(1,years/90),a=rgbColor(t<.5?'#66d9fd':'#ffe585'),b=rgbColor(t<.5?'#ffe585':'#f06549');
  return '#'+a.map((c,i)=>Math.round(c+(b[i]-c)*(t<.5?2*t:2*t-1)).toString(16).padStart(2,'0')).join('');
}

function collagenSection(state,events,selected){
  const {age,cut,layout}=state,x=i=>70+44*(i%16),y=i=>i<16?118:254;
  const colors=[['#29675f','#9eedd5','#47bda5'],['#98422a','#ffd1a1','#ef8c59']];
  function carrier(row){
    const cy=y(row*16),gap=x(cut-1)+22;
    // Three phased threads per molecule. Draw the far half-turns first.
    const paths=[];
    for(let strand=0;strand<3;strand++)for(let i=0;i<31;i++){
      const left=53+i*22,phase=Math.PI*(i/2+strand*2/3);
      if(!row&&cut&&Math.abs(left+11-gap)<12)continue;
      const wave=t=>cy+12*Math.sin(phase+t*Math.PI/2);
      const d=`M${left} ${wave(0)} Q${left+11} ${2*wave(.5)-(wave(0)+wave(1))/2} ${left+22} ${wave(1)}`;
      paths.push({depth:Math.cos(phase+Math.PI/4),d});
    }
    const threads=paths.sort((a,b)=>a.depth-b.depth).map(({depth,d})=>
      `<path d="${d}" stroke="#0c2c30" stroke-width="13"/><path d="${d}" stroke="${colors[row][depth<0?0:depth>.5?1:2]}" stroke-width="9"/>`).join('');
    return `<g fill="none" stroke-linecap="round">${threads}</g>`+
      `<g color="${colors[row][1]}">${txt(24,cy+7,'AB'[row],23)}${txt(46,row?333:58,`Made at ${carrierYears[row]} · retained ${age-carrierYears[row]} y`,18,'start')}</g>`+
      (!row&&cut?`<path d="M${gap-5} 94l9 13 -9 12 9 14 -9 12" fill="none" stroke="#ff8064" stroke-width="4"/>`:'');
  }
  function bridge({number,closed,capture}){
    const [a,b]=bridgePair(layout,number-1),active=number===selected;
    const loop=layout==='loop',side=a<16?1:-1;
    const cx=(x(a)+x(b))/2,cy=loop?y(a)+side*46:186;
    const path=loop?`M${x(a)} ${y(a)} Q${cx} ${y(a)+side*92} ${x(b)} ${y(b)}`:`M${x(a)} ${y(a)} V${y(b)}`;
    if(!closed)return `<g><title>Early capture at ${capture} · ${stationName(a)}</title>
      ${line(x(a),y(a),x(a),y(a)+side*29,'#f6efe0',3)}${dot(x(a),y(a)+side*31,7,'#f6efe0')}</g>`;
    return `<g data-bridge="${number}" style="cursor:pointer"><title>Bridge ${number} · ${stationName(a)} to ${stationName(b)}</title>
      <path d="${path}" fill="none" stroke="${active?'#ffcf653a':'transparent'}" stroke-width="23"/>
      <path d="${path}" fill="none" stroke="${active?'#ffe095':'#e8a949'}" stroke-width="${active?7:4}"/>
      ${[a,b].map(i=>dot(x(i),y(i),10,'#132f33')+dot(x(i),y(i),6,'#ffd582')).join('')}
      ${active?`<circle cx="${cx}" cy="${cy}" r="21" fill="none" stroke="#fff2cf" stroke-width="2"/>`:''}
      ${dot(cx,cy,16,active?'#fff1cb':'#edbb62')}<g color="#122f32">${txt(cx,cy+6,number,18)}</g></g>`;
  }
  return svg(800,366,'Illustrative collagen network with numbered glucosepane bridges',
    `<rect width="800" height="366" rx="12" fill="#103539"/><g font-family="Consolas,monospace" color="#c5e8dc">
    ${txt(46,29,'AGE '+age+'  /  SCENARIO',17,'start')}${txt(753,29,layoutNames[layout],17,'end')}
    ${carrier(0)}${carrier(1)}${events.map(bridge).join('')}
    ${txt(753,333,cut?'Cut after A'+cut:'Intact backbones',17,'end')}</g>`);
}

function architectureLab(params){
  if(params.get('view')==='gallery'){
    $('.studioHeading h1').textContent='Crosslink gallery';
    $('.studioHeading p').textContent='Choose a bridge, then select a bond in the drawing. Find the same pair of atoms in 3D, pull them apart or hear the mode that contributes most to their flexibility.';
    document.title='Crosslink gallery · Residua 2.8';
    return galleryLab(params);
  }
  const integer=(key,min,max,fallback)=>{
    const n=+params.get(key);
    return params.has(key)&&Number.isInteger(n)&&n>=min&&n<=max?n:fallback;
  };
  const m=structures.glucosepane;
  const response=pairResponse(m,...forceAnchors.glucosepane.map(n=>n-1));
  const state={age:integer('age',17,100,85),layout:labChoice(params,'layout',Object.keys(layoutNames)),
    interval:integer('interval',4,15,7),stop:integer('stop',17,100,100),strength:integer('strength',1,40,10),
    cut:integer('cut',0,15,0),bridge:integer('bridge',1,8,5),atom:integer('atom',1,m.atoms.length,17),
    color:labChoice(params,'color',['residence','source'])};
  const choices=m.atoms.map((_,i)=>[i+1,atomCode(m,i)]);
  $('#workArea').innerHTML=`<div class="labControls loomTransport">
      <button id="loomPlay">Play years</button>${ranges('loomAge','Age (years)',17,100,state.age)}
      <button id="loomStop">Stop capture at 50</button><button id="loomBreak">Cut after A4</button><button id="loomReset">Reset</button>
      ${jump('Crosslink gallery',galleryHref('glucosepane'))}</div>
    <div class="loomGrid"><div>
      <div class="labStage loomPlate"><div class="stageCaption"><small>01 / Retained collagen · schematic</small><b id="loomTotal"></b></div>
        <div id="loomNetwork"></div><div id="loomKeys" class="labChips"></div>
        <p>Gold · closed bridge &nbsp; / &nbsp; White · early capture &nbsp; / &nbsp; Red · cut</p></div>
      <div class="labControls loomDials">
        ${ranges('loomInterval','Years between captures',4,15,state.interval)}
        ${ranges('loomEnd','Last capture allowed at',17,100,state.stop)}
        ${ranges('loomStrength','Relative bridge strength',.1,4,state.strength/10,.1)}
        ${labSelect('loomCut','Cut backbone A',[['0','No cut'],...Array.from({length:15},(_,i)=>[String(i+1),`After A${i+1}`])],String(state.cut))}
      </div>
      <div class="labPaper loomCompare"><small>02 / Same count, different placement</small>
        <h3>Resistance to pulling A1 and B16 apart</h3>
        <div id="loomBars"></div><p id="loomRead"></p>
        <small>Relative to the same network without bridges, with the same cut. Weak contacts resist pulling even when the covalent path is broken. These are relative spring constants, not tissue stiffness.</small>
        <div class="labChips"><button id="loomSave">Scenario JSON ↓</button><button id="loomSVG">Network SVG ↓</button></div></div>
    </div><div>
      <div id="loomEmpty" class="labPaper"></div>
      <div id="loomInspector"><div class="labStage"><div class="stageCaption"><small>03 / Glucosepane · isolated PM7 model</small><b id="loomPair"></b></div>
        ${labCanvas('loomMolecule','Atom residence in the selected bridge')}<div id="loomLegend"></div>
        <p id="loomPicked"></p></div>
        <div class="labControls">${labSelect('loomColor','Color by',[['residence','Time retained'],['source','Chemical origin']],state.color)}
          ${labSelect('loomAtom','Pick an atom',choices,state.atom)}<button id="loomFit">Fit 3D</button></div>
        <div class="labPaper"><small>04 / Four clocks, one bridge</small><h3 id="loomTitle"></h3>
          <div id="loomDates"></div><div class="labChips" id="loomActions"></div>
          <small>Dates are assumed incorporation times, not the ages of the atoms themselves. Gray O and H are undated.</small></div>
      </div>
    </div></div>
    <div class="twoLab"><div class="labPaper"><small>Reported · human skin collagen</small>
      <h3>What was actually measured?</h3><p>At age 90, nondiabetic controls had about ${tissueStudies.find(t=>t.id==='skin').values[0][1].toLocaleString('en-US')} pmol of glucosepane per mg of dermal collagen. ${cite(['15677467'])} This concentration cannot be converted to a bridge count in the drawing.</p>
      <div class="labChips">${jump('Skin measurements',labHref('aging','skin'))}${jump('Collagen I sites',labHref('proteome','P02452')+'&pos=781')}${labLink('hyp')}${labLink('clock','skin')}</div>
    </div><div class="labPaper"><small>Scenario · not an individual forecast</small><h3>How to read the timeline</h3>
      <p>${architectureNote}</p><details><summary>Mechanics and atom mapping</summary>
      <p>Two 16-station backbones have unit springs between neighbors and weak 0.02 contacts across rows. Added links have adjustable relative strength. A cut removes one backbone spring. The cut-end test ignores weak contacts. Stations are not residues or a geometric reach test.</p>
      <p>Six carbon positions use the proposed glucose skeleton map. Other carbon and nitrogen atoms follow connectivity to the lysine and arginine arms. Exchange, peptide termini and alternative routes are not reconstructed. ${cite(['10428377','12757388'])}</p>
      <p>${outbound(mopacPaper,'OpenMOPAC PM7')} · isolated glucosepane ${outbound('https://pubchem.ncbi.nlm.nih.gov/compound/'+m.cids[0],'CID '+m.cids[0])}. The pull and sound tools use the same model. Its force constant does not set the network springs.</p></details>
      <div class="labChips">${labLink('fork','fl')}${labLink('springs','glucosepane')}${labLink('universe')}</div></div></div>`;
  let timer,history,events,comparison,selected;
  function playLabel(){
    const last=collagenEvents({...state,age:100}).at(-1);
    const replay=state.age===100||state.age>17&&state.age>=last?.close;
    $('#loomPlay').textContent=timer?'Pause':replay?'Replay from 17':'Play years';
    return replay;
  }
  const view=moleculeView($('#loomMolecule'),picks=>{
    if(picks.length){state.atom=picks.at(-1)+1;inspect();rememberLab('architecture',state);}
  });
  function readAtom(){
    const atom=history.atoms[state.atom-1];
    $('#loomAtom').value=state.atom;
    $('#loomPicked').textContent=atom.atom+' · '+(atom.donorCarbon?`glucose C${atom.donorCarbon}`:atom.source)+
      (atom.year===null?' · no date assigned':` · incorporated at ${atom.year} · ${atom.residence} y retained`);
    const tracer=atom.donorCarbon?jump('Trace donor C'+atom.donorCarbon,labHref('mechanism','glucosepane')+'&step=glucosepane&carbon='+(atom.donorCarbon-1)):'';
    $('#loomActions').innerHTML=tracer+jump('Pull this bridge',labHref('force','glucosepane')+'&pm=1')+
      jump('Hear the leading stretch mode',labHref('sound','glucosepane')+'&mode='+response.ranked[0].mode)+
      jump('Isotope at '+atom.atom,labHref('sound','glucosepane')+'&labels='+(state.atom-1));
  }
  function inspect(){
    const byTime=state.color==='residence';
    const colors=history.atoms.map(a=>byTime?residenceColor(a.residence):originColors[a.source]);
    view.load({...m,colors,highlights:[state.atom-1]},true);
    $('#loomLegend').innerHTML=byTime?'<span>0 y</span><i></i><span>90 y</span>':
      Object.entries(originColors).map(([k,c])=>`<span style="color:${c}">● ${k}</span>`).join('');
    $('#loomPair').textContent=history.pair.join(' → ');
    $('#loomTitle').textContent=`Bridge ${history.number} · formed at ${history.close}`;
    const [a,b]=history.pair;
    const dates=[['Lys · '+a,history.years.lysine],['Arg · '+b,history.years.arginine],
      ['Sugar capture',history.capture],['Bridge closure',history.close]];
    $('#loomDates').innerHTML=dates.map(([label,year])=>`<div><span>${label}</span>
      <b style="--age:${100*(state.age-year)/state.age}%"></b><strong>${state.age-year} y</strong></div>`).join('');
    readAtom();
  }
  let lastNetwork;
  function render(){
    events=collagenEvents(state);
    const count=events.filter(e=>e.closed).length;
    selected=Math.min(state.bridge,count);
    history=bridgeHistory(state.age,state.layout,events[selected-1]);
    const network=[count,state.cut,state.strength].join(':');
    if(lastNetwork!==network){
      comparison=topologyComparison(count,state.cut,state.strength/10);
      lastNetwork=network;
    }
    const active=comparison.find(c=>c.layout===state.layout);
    $('#loomTotal').textContent=`${count} bridge${count===1?'':'s'}`;
    $('#loomNetwork').innerHTML=collagenSection(state,events,selected);
    $('#loomKeys').innerHTML=events.map(e=>e.closed?`<button aria-pressed="${e.number===selected}" data-bridge="${e.number}">${pad(e.number)}</button>`:
      `<small>Closes at ${e.close}</small>`).join('')||'<small>No captures yet</small>';
    const peak=Math.max(...comparison.map(c=>c.ratio));
    $('#loomBars').innerHTML=comparison.map(c=>`<button data-layout="${c.layout}" aria-pressed="${c===active}">
      <span>${layoutNames[c.layout]}${c.fragments?`<small>${c.fragments.tethered?'Tethered':'Separated'}</small>`:''}</span>
      <b style="--ratio:${100*c.ratio/peak}%"></b><strong>${c.ratio.toFixed(2)}×</strong></button>`).join('');
    $('#loomRead').textContent=active.fragments?
      `Cut after A${state.cut} · ${active.fragments.tethered?'a covalent path still connects the ends':'no covalent path connects the ends'}. ${active.fragments.sizes.length} connected part${active.fragments.sizes.length===1?'':'s'}.`:
      'Select an arrangement to redraw the bridges. Cut backbone A to test whether a covalent path still joins the ends.';
    $('#loomInspector').hidden=!history;
    $('#loomEmpty').hidden=!!history;
    if(history)inspect();
    else $('#loomEmpty').innerHTML='<h3>No closed bridge yet</h3><p>'+(state.stop<20?'The cutoff prevents all captures. Increase it to at least 20.':
      'The first capture occurs at 20 and closes at 24. Move the age slider forward to inspect its atoms.')+'</p>';
    $('#loomStop').textContent=state.stop===50?'Resume captures':'Stop capture at 50';
    $('#loomBreak').textContent=state.cut?'Restore backbone':'Cut after A4';
    readRanges();playLabel();rememberLab('architecture',state);
  }
  function pause(){
    clearInterval(timer);timer=null;playLabel();
  }
  function showYear(age){
    state.age=age;$('#loomAge').value=age;render();
  }
  $('#loomPlay').onclick=()=>{
    if(timer){pause();return;}
    if(playLabel())showYear(17);
    $('#loomPlay').textContent='Pause';
    timer=setInterval(()=>{showYear(state.age+1);if(state.age===100)pause();},240);
  };
  for(const [id,key] of [['Age','age'],['Interval','interval'],['End','stop'],['Strength','strength'],['Cut','cut']]){
    $('#loom'+id).oninput=e=>{
      pause();state[key]=Math.round(+e.target.value*(key==='strength'?10:1));render();
    };
  }
  $('#loomReset').onclick=()=>labGo('architecture');
  $('#loomBreak').onclick=()=>{pause();state.cut=state.cut?0:4;$('#loomCut').value=state.cut;render();};
  $('#loomStop').onclick=()=>{pause();state.stop=state.stop===50?100:50;$('#loomEnd').value=state.stop;render();};
  $('#loomColor').onchange=e=>{state.color=e.target.value;inspect();rememberLab('architecture',state);};
  $('#loomFit').onclick=()=>view.reset();
  $('#loomAtom').onchange=e=>{state.atom=+e.target.value;inspect();rememberLab('architecture',state);};
  $('.loomGrid').onclick=e=>{
    const button=e.target.closest('[data-layout],[data-bridge]');
    if(!button)return;
    pause();
    if(button.dataset.layout)state.layout=button.dataset.layout;
    else state.bridge=+button.dataset.bridge;
    render();
    if(button.tagName==='BUTTON')$(button.dataset.layout?'#loomBars [aria-pressed=true]':'#loomKeys [aria-pressed=true]').focus({preventScroll:true});
  };
  function snapshot(){
    return {schema:graphSchema,scenario:architectureNote,parameters:{...state,strength:state.strength/10},carrierYears,
      events,selected:history,comparison,network:'Zero-based nodes A0..15, B16..31. Display labels A1..16, B1..16. Unit backbone, 0.02 contacts. Pull nodes 0 and 31.',
      molecule:'Isolated PM7 glucosepane; C/N inheritance model, no H/O dates',cids:m.cids,atomIndex:'one-based',
      refs:['10428377','12757388','15677467'].map(k=>refs[k])};
  }
  $('#loomSave').onclick=()=>downloadFile('collagen-history.json',JSON.stringify(snapshot()),'application/json');
  $('#loomSVG').onclick=()=>figureFile('collagen-network',$('#loomNetwork svg'),snapshot());
  render();
  document.addEventListener('visibilitychange',pause);
  return ()=>{pause();document.removeEventListener('visibilitychange',pause);view.dispose();};
}
