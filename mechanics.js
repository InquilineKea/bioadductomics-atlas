// Scalar Gaussian network. Each edge contributes k (e_i-e_j)(e_i-e_j)^T.
function springAnalysis(n,edges){
  const lap=Array.from({length:n},()=>new Float64Array(n));
  for(const [i,j,k] of edges){
    lap[i][i]+=k;lap[j][j]+=k;lap[i][j]-=k;lap[j][i]-=k;
  }
  const modes=symmetricModes(lap).filter(m=>m.value>1e-8);
  const mobility=lap.map((_,i)=>modes.reduce((s,m)=>s+m.u[i]**2/m.value,0));
  const compliance=(i,j)=>modes.reduce((s,m)=>s+(m.u[i]-m.u[j])**2/m.value,0);
  return {modes,mobility,compliance,components:n-modes.length};
}
function springGeometry(kind){
  const xyz=[],labels=[],chain=[],edges=[];
  if(kind==='fiber'){
    for(let strand=0;strand<3;strand++)for(let i=0;i<16;i++){
      const angle=2*Math.PI*(strand/3+i/10);
      xyz.push([3.25*Math.cos(angle),3.25*Math.sin(angle),2.9*i+.8*strand]);
      labels.push('ABC'[strand]+(i+1));chain.push(strand);
    }
  }else for(const [seq,res,...p] of pockets['1UBQ'].trace){
    xyz.push(p);labels.push(res+seq);chain.push(0);
  }
  xyz.forEach((p,i)=>xyz.slice(0,i).forEach((q,j)=>{
    if(i===j+1&&chain[i]===chain[j])edges.push([i,j,1]);
    else if(vNorm(vSub(p,q))<(kind==='fiber'?6.2:8))edges.push([i,j,.12]);
  }));
  return {xyz,labels,edges,chain};
}
const springChemistry=['glucosepane','pentosidine','diTyr','ss','des','hp','lal','midal'];
// Count connectivity after one backbone scission, ignoring all noncovalent
// contacts. The mechanical calculation above is for the intact backbone.
function cutFragments(n,edges,links,cut){
  const graph=Array.from({length:n},()=>[]);
  const chain=edges.filter(([i,j,k])=>k===1&&Math.min(i,j)!==cut);
  for(const [i,j] of chain.concat(links)){
    graph[i].push(j);graph[j].push(i);
  }
  const components=new Int32Array(n),sizes=[];
  for(let i=0;i<n;i++){
    if(components[i])continue;
    const queue=[i],id=sizes.length+1;
    components[i]=id;
    for(const v of queue)for(const j of graph[v])if(!components[j]){
      components[j]=id;queue.push(j);
    }
    sizes.push(queue.length);
  }
  return {sizes,tethered:components[cut]===components[cut+1]};
}
function mechanicsLab(params){
  const choices=springChemistry;
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('networkType','Geometry',[['fiber','Three idealized chains'],['fold','Ubiquitin · 1UBQ']],'fiber')}
    ${labSelect('linkChem','Constraint analogy',choices.map(k=>[k,byId(k).name]),labChoice(params,'id',choices))}
    ${ranges('spring','Added spring strength',.1,5,1,.1)}${scenario('Relative units')}</div>
    <div class="labSplit"><div><div class="labStage"><div class="stageCaption"><small>Gaussian network</small><b id="graphSize"></b></div>${labCanvas('springView','Elastic network')}</div>
    <div class="labControls" id="endpoints"></div><div class="labControls"><button id="lockSpring">Add constraint</button>
    <button id="unlockSpring">Undo</button><button id="emptySprings">Clear</button><button id="waveSpring">Animate</button></div>
    ${ranges('slowMode','Collective mode',1,10,1)}<p id="springInfo"></p>
    <div class="labPaper"><h3>Would a cut release the chain?</h3><div id="cutSite"></div>
    <p id="cutResult"></p><small>Separate topology test: remove one backbone edge, retain added constraints and ignore weak contacts. This does not simulate an enzyme, predict access or alter the motion above.</small></div></div>
    <div class="labPaper" id="mobility"></div></div>
    <p class="labNote">Select two nodes or tap them in the model. Gold rings mark endpoints. Teal → orange shows increasing mobility. Unit backbone springs; contacts below 6.2 Å (ideal bundle) or 8 Å (fold) carry 0.12. The trace of the Laplacian pseudoinverse estimates scalar fluctuation. Pair stiffness is inverse compliance, not tissue stiffness. Motion along a single display axis illustrates the scalar eigenvector. No masses or physical frequencies are assigned.</p>
    <p class="labNote">The bundle is a schematic, not a solved collagen structure. The protein option uses ${outbound('https://www.rcsb.org/structure/1UBQ','PDB 1UBQ')} Cα coordinates. Distances and neighbor counts are geometric checks, not solvent-accessible areas, proof of reaction, or a proteolysis model. The chemistry selector supplies context, not a fitted spring constant. Multi-arm junctions require multiple pair constraints.</p>`;
  let geometry,reference,links=[],mode,frame,playing=false,nextEndpoint='A';
  const view=moleculeView($('#springView'),indices=>{
    if(!indices.length)return;
    $('#endpoint'+nextEndpoint).value=indices.at(-1);
    nextEndpoint=nextEndpoint==='A'?'B':'A';update();
  });
  function draw(t){
    view.move(1.8*Math.sin(t*.003));
    frame=requestAnimationFrame(draw);
  }
  function toggle(){
    playing=!playing;$('#waveSpring').textContent=playing?'Pause':'Animate';
    if(playing)frame=requestAnimationFrame(draw);else{cancelAnimationFrame(frame);view.move(0);}
  }
  function cut(){
    const {edges,labels}=geometry,i=+$('#cutBond').value;
    const {sizes,tethered}=cutFragments(labels.length,edges,links,i);
    $('#cutResult').textContent=`${tethered?'Still tethered by another path':'Cut ends separate'} · ${sizes.length} connected fragments (${sizes.join(' + ')} nodes).`;
  }
  function update(){
    readRanges();
    const {xyz,edges,labels,chain}=geometry,n=xyz.length;
    const i=+$('#endpointA').value,j=+$('#endpointB').value,chem=$('#linkChem').value;
    const result=links.length?springAnalysis(n,edges.concat(links)):reference;
    const mobility=result.mobility,max=Math.max(...mobility);
    const colors=mobility.map(x=>[52+197*x/max,191-82*x/max,168-107*x/max])
      .map(v=>'#'+v.map(c=>Math.round(c).toString(16).padStart(2,'0')).join(''));
    const bonds=edges.filter(e=>e[2]===1).concat(links).map(([a,b])=>[a,b,1]);
    view.load({atoms:labels.map(()=>'C'),labels,colors,bonds,xyz,modes:[],trace:true,highlights:[i,j,...links.flatMap(e=>e.slice(0,2))]},true);
    const k=+$('#slowMode').value-1;mode=result.modes[k];view.mode(Array.from(mode.u,v=>[v,0,0]));
    $('#graphSize').textContent=`${n} nodes · ${links.length} added`;
    const distance=vNorm(vSub(xyz[i],xyz[j])),count=a=>xyz.filter(p=>vNorm(vSub(xyz[a],p))<8).length-1;
    $('#springInfo').textContent=`${labels[i]} / ${labels[j]} · ${distance.toFixed(2)} Å · ${chain[i]===chain[j]?'same chain':'different chains'} · ${count(i)} / ${count(j)} neighbors within 8 Å`;
    $('#lockSpring').disabled=i===j||links.some(([a,b])=>(i===a&&j===b)||(i===b&&j===a));
    $('#unlockSpring').disabled=$('#emptySprings').disabled=!links.length;
    cut();
    const sum=x=>x.reduce((s,v)=>s+v,0);
    $('#mobility').innerHTML=`${calculated('Scalar spring model')}<h2>${percent(1-sum(mobility)/sum(reference.mobility))} lower fluctuation</h2>
      <p>Rust: baseline · green: constrained. Node index → relative mobility.</p>
      ${lineChart([[reference.mobility,'#bf562d'],[mobility,'#0a7664']],n-1,Math.max(...reference.mobility))}
      ${finiteTable(['Quantity','Baseline','Constrained'],[['Mode '+(k+1)+' eigenvalue',reference.modes[k].value.toFixed(4),mode.value.toFixed(4)],
        ['Pair stiffness',...([reference,result].map(m=>i===j?'—':(1/m.compliance(i,j)).toFixed(3)))],
        ['Connected parts',reference.components,result.components],['Extra links / node',0,(links.length/n).toFixed(3)]])}
      <p>${linkTo(chem)} ${byId(chem).motif} ${cite(byId(chem).refs)}</p>
      ${['glucosepane','pentosidine'].includes(chem)?`<p>${reported('Human cortical bone')} Site-specific associations with mechanical properties were weak and not consistent across sexes. They do not calibrate these springs. ${cite(['42035904'])}</p>`:''}
      ${links.length?finiteTable(['Pair','Analogy','k'],links.map(([a,b,w,key])=>[labels[a]+' / '+labels[b],linkTo(key),w])):''}`;
  }
  function load(){
    geometry=springGeometry($('#networkType').value);
    const {labels,edges}=geometry;
    reference=springAnalysis(labels.length,edges);links=[];nextEndpoint='A';
    $('#endpoints').innerHTML=['A','B'].map((k,i)=>labSelect('endpoint'+k,'Node '+k,labels.map((l,j)=>[j,l]),i?Math.min(27,labels.length-1):4)).join('');
    const cuts=labels.flatMap((name,i)=>geometry.chain[i]===geometry.chain[i+1]?[[i,name+' / '+labels[i+1]]]:[]);
    $('#cutSite').innerHTML=labSelect('cutBond','Hypothetical cleavage',cuts,7);
    $('#cutBond').onchange=cut;
    $('#endpoints').onchange=update;update();
  }
  $('#networkType').onchange=load;$('#linkChem').onchange=$('#slowMode').oninput=update;
  $('#spring').oninput=readRanges;
  $('#waveSpring').onclick=toggle;
  $('#lockSpring').onclick=()=>{links.push([+$('#endpointA').value,+$('#endpointB').value,+$('#spring').value,$('#linkChem').value]);update();};
  $('#unlockSpring').onclick=()=>{links.pop();update();};
  $('#emptySprings').onclick=()=>{links=[];update();};
  load();return ()=>{cancelAnimationFrame(frame);view.dispose();};
}
