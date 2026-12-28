// Hand-placed positions in the one-based PM7 atom order. Only the drawing
// coordinates and junction choices live here; the model supplies all bonds.
const bridgePlates={
  glucosepane:{
    arms:['Lys','Arg'],join:[[7,17],[7,18],[8,13],[9,18]],
    note:'Follow six glucose-derived carbons between the lysine and arginine nitrogens. Gold marks the interfaces of the proposed carbon map.',
    xy:{24:[119,213],23:[158,186],22:[197,213],20:[236,186],19:[275,213],7:[314,186],
      17:[303,131],16:[337,88],15:[392,88],14:[426,131],13:[415,186],18:[364,210],
      1:[417,43],2:[312,43],8:[462,217],21:[446,270],9:[389,267],10:[492,300],
      25:[544,270],26:[596,300],27:[648,270],29:[700,300]}
  },
  pentosidine:{
    arms:['Lys','Arg'],join:[[5,21],[5,16],[7,16],[8,20]],
    note:'The five-carbon contribution meets the residue nitrogens in a fused ring system. The drawing shows one neutral bonding representation, not a pH assignment.',
    xy:{15:[109,208],14:[149,183],12:[189,208],11:[229,183],13:[269,208],5:[309,183],
      21:[309,121],25:[363,90],24:[417,121],20:[417,183],16:[363,214],
      7:[374,271],23:[434,280],8:[461,227],6:[476,314],19:[532,282],17:[588,314],18:[644,282],22:[700,314]}
  },
  diTyr:{
    arms:['Tyr','Tyr'],join:[[9,10]],
    note:'A direct carbon–carbon bond connects two aromatic rings next to their phenolic groups. No sugar or other spacer is required.',
    xy:{17:[128,294],13:[198,294],11:[237,235],15:[307,235],9:[342,175],19:[307,115],23:[237,115],21:[202,175],1:[342,55],
      18:[692,76],14:[622,76],12:[583,135],16:[513,135],10:[478,195],20:[513,255],24:[583,255],22:[618,195],2:[478,315]}
  },
  ss:{
    arms:['Cys','Cys'],join:[[1,2]],
    note:'Two sulfur atoms make the disulfide. Compare the one-sulfur bridge in lanthionine. A native disulfide is not necessarily a damage product.',
    xy:{9:[130,241],11:[242,171],1:[354,216],2:[466,146],12:[578,191],10:[690,121]}
  },
  lan:{
    arms:['Cys','Dha'],join:[[1,9]],
    note:'One sulfur connects two beta carbons. The drawing assigns cysteine to the left side for illustration; the product alone does not identify the donor arm.',
    xy:{10:[146,228],8:[278,142],1:[410,228],9:[542,142],11:[674,228]}
  },
  lal:{
    arms:['Lys','Dha'],join:[[5,13]],
    note:'The lysine side-chain nitrogen bonds to the beta carbon of dehydroalanine (Dha). Compare this C–N bond with the C–S bond of lanthionine.',
    xy:{12:[116,220],10:[200,150],8:[284,220],9:[368,150],11:[452,220],5:[536,150],13:[620,220],14:[704,150]}
  }
};
const galleryHref=id=>labHref('architecture',id)+'&view=gallery';
function plateGraph(id){
  const {join,xy}=bridgePlates[id],model=structures[id];
  const edges=model.bonds.map(([a,b,order])=>[a+1,b+1,order]).filter(([a,b])=>xy[a]&&xy[b]);
  const isJoin=([a,b])=>join.some(pair=>pair.includes(a)&&pair.includes(b));
  const colors={};
  // Follow the depicted bonds inward from each C-alpha until a junction.
  forceAnchors[id].forEach((first,arm)=>{
    const queue=[first],color=arm?'#fc9765':'#72dec3';
    colors[first]=color;
    for(const n of queue)for(const edge of edges){
      if(isJoin(edge))continue;
      const [a,b]=edge,next=n===a?b:n===b?a:null;
      if(next&&!colors[next]){colors[next]=color;queue.push(next);}
    }
  });
  for(const n of Object.keys(xy))colors[n]??='#ffd070';
  return {edges:[...edges.filter(isJoin),...edges.filter(e=>!isJoin(e))],colors};
}
function bridgeDrawing(id,index,mini=false){
  const {arms,xy,join}=bridgePlates[id],{edges,colors}=plateGraph(id),m=structures[id];
  const anchors=forceAnchors[id];
  const ends=anchors.map((n,i)=>{
    const [x,y]=xy[n],side=i?1:-1,c=colors[n];
    const ribbon=Array.from({length:5},(_,j)=>{
      const top=21+j*66;
      return `<path d="M-32 ${top} Q-32 ${top+15} 32 ${top+33} V${top+59} Q32 ${top+44} -32 ${top+26}Z" fill="${c}"/>
        <path d="M-32 ${top+25}Q0 ${top+33} 32 ${top+55}" stroke="#0d383a" stroke-opacity=".4" fill="none" stroke-width="4"/>`;
    }).join('');
    return `<g transform="translate(${i?772:48} 0) scale(${-side} 1)"><rect x="-32" y="36" width="64" height="294" rx="30" fill="${c}" opacity=".36"/>${ribbon}</g>`+
      line(x+side*12,y,i?760:60,y,c,10)+`<g color="${c}">${txt(x,y>185?y-40:y+57,arms[i],26)}</g>`;
  }).join('');
  const bonds=edges.map(([a,b,order],j)=>{
    const [x,y]=xy[a],[u,v]=xy[b],len=Math.hypot(u-x,v-y);
    const dx=(v-y)*5/len,dy=(x-u)*5/len,active=!mini&&index===j;
    const color=j<join.length?'#ffce62':colors[a],offset=order===2?[-1,1]:[0];
    return `<g data-edge="${j}" style="cursor:pointer"><title>${atomCode(m,a-1)} to ${atomCode(m,b-1)}</title>`+
      line(x,y,u,v,active?'#fff4c959':'transparent',31)+offset.map(k=>
        line(x+k*dx,y+k*dy,u+k*dx,v+k*dy,active?'#fff5c1':color,order===2?5:j<join.length?12:8)).join('')+'</g>';
  }).join('');
  const nodes=Object.entries(xy).map(([n,[x,y]])=>{
    const el=m.atoms[n-1],label=anchors.includes(+n)?'Cα':el==='C'?'':el;
    const selected=!mini&&edges[index].slice(0,2).includes(+n);
    return (selected?`<circle cx="${x}" cy="${y}" r="23" stroke="#fff5c1" stroke-width="3" fill="none"/>`:'')+
      dot(x,y,label?17:9,colors[n])+(label?`<g color="#11393a">${txt(x,y+7,label,20)}</g>`:'');
  }).join('');
  return svg(820,370,molecularNames[id]+' side-chain connectivity',
    `<rect width="820" height="370" rx="15" fill="#103539"/><g font-family="Consolas,monospace">${ends}${bonds}<g pointer-events="none">${nodes}</g></g>`);
}

function galleryLab(params){
  const ids=Object.keys(bridgePlates),id=labChoice(params,'id',ids);
  const m=structures[id],plate=bridgePlates[id],record=byId(id),{edges,colors}=plateGraph(id);
  const options=edges.map(([a,b,order],i)=>[i,atomCode(m,a-1)+(order===2?' = ':' – ')+atomCode(m,b-1)]);
  let index=+labChoice(params,'bond',options.map(([i])=>String(i)));
  $('#workArea').innerHTML=`<div class="labChips">${jump('Collagen time machine',labHref('architecture'))}
      ${jump('All residue bridges','#links?group=bridge&id='+id)}<button id="plateSVG">Drawing SVG ↓</button></div>
    <div class="bridgeShelf">${ids.map(key=>`<a href="${galleryHref(key)}" ${id===key?'aria-current="true"':''}>
      ${bridgeDrawing(key,0,true)}<span>${molecularNames[key]}</span></a>`).join('')}</div>
    <div class="twoLab"><div class="labStage"><div class="stageCaption"><small>01 / Select a bond</small><b>${molecularNames[id]}</b></div>
      <div id="bridgeInk"></div><p>Teal and orange · residue arms &nbsp; / &nbsp; Gold · junction</p></div>
    <div class="labStage"><div class="stageCaption"><small>02 / Isolated PM7 geometry</small><b id="bridgeLength"></b></div>
      ${labCanvas('bridgeModel','Selected bond in the crosslink')}<p>Gold rings · selected pair &nbsp; / &nbsp; Drag to rotate</p></div></div>
    <div class="labControls">${labSelect('bridgeBond','Model atom numbers',options,index)}
      <button id="plateNext">${plate.join.length===1?'Select junction':'Next junction'}</button><button id="plateFit">Fit 3D</button><div class="labChips" id="plateActions"></div></div>
    <div class="twoLab"><div class="labPaper"><small>Structure · ${record.level} record</small><h3>${record.motif}</h3>
      <p>${plate.note}</p><p>${record.text} ${cite(record.refs)}</p>${linkTo(id)}
      ${id==='glucosepane'?jump('Date the six carbons',labHref('architecture')+'&color=source'):''}</div>
      <div class="labPaper" id="plateRead"></div></div>
    <p class="labNote">The ribbon drawing shows side-chain connectivity from one alpha carbon to the other. Hydrogen atoms, peptide backbones and stereochemistry are omitted. It does not specify whether both arms came from the same chain. Gold marks junction connectivity, not the order of reaction steps. The freely rotating model includes the terminal groups of an isolated molecule, not the illustrated protein surroundings.</p>`;
  const view=moleculeView($('#bridgeModel'));
  const palette=m.atoms.map((el,i)=>colors[i+1]||'#98abb2');
  function show(selected){
    index=selected;
    const [a,b]=edges[index],pair=options[index][1];
    const {distance,stiffness,ranked}=pairResponse(m,a-1,b-1);
    const lead=ranked[0];
    $('#bridgeInk').innerHTML=bridgeDrawing(id,index);
    $('#bridgeBond').value=index;
    $('#plateNext').disabled=plate.join.length===1&&index===0;
    $('#bridgeLength').textContent=pair+' · '+distance.toFixed(3)+' Å';
    view.load({...m,colors:palette,highlights:[a-1,b-1]},true);
    view.options('ball',false,false,false);
    $('#plateRead').innerHTML=`${calculated('PM7 · isolated model')}<h3>${pair}</h3>
      <p>Pulling along this pair gives a harmonic stiffness of ${stiffness.toFixed(2)} N/m. Mode ${lead.mode} (${lead.cm.toFixed(2)} cm⁻¹) contributes ${percent(lead.share)} of the calculated compliance.</p>
      <small>One geometry, all ${m.modes.length} modes. Not a bond-breaking force or a measured spectral assignment. ${outbound(mopacPaper,'OpenMOPAC')} · ${outbound('https://pubchem.ncbi.nlm.nih.gov/compound/'+m.cids[0],'Starting structure')}</small>`;
    $('#plateActions').innerHTML=jump('Pull this pair',labHref('force',id)+`&a=${a}&b=${b}&mode=${lead.mode}&pm=1`)+
      jump('Hear mode '+lead.mode,labHref('sound',id)+'&mode='+lead.mode)+jump('Compare both Cα atoms',labHref('force',id));
    rememberLab('architecture',{view:'gallery',id,bond:index});
  }
  $('#bridgeInk').onclick=e=>{
    const el=e.target.closest('[data-edge]');
    if(el)show(+el.dataset.edge);
  };
  $('#plateNext').onclick=()=>show(index>=plate.join.length?0:(index+1)%plate.join.length);
  $('#bridgeBond').onchange=e=>show(+e.target.value);
  $('#plateFit').onclick=()=>view.reset();
  $('#plateSVG').onclick=()=>figureFile(id+'-junction',$('#bridgeInk svg'),{
    id,atomNumbering:'One-based, isolated PM7 model. H and backbone substituents omitted.',selected:edges[index],
    junctions:plate.join,sideChainBonds:edges,cids:m.cids,refs:record.refs.map(k=>refs[k])});
  show(index);
  return ()=>view.dispose();
}
