function figureFile(name,svgNode,metadata){
  const figure=svgNode.cloneNode(true);
  figure.setAttribute('color','#163f3a');
  figure.setAttribute('font-family','Georgia, serif');
  const info=document.createElementNS('http://www.w3.org/2000/svg','metadata');
  info.textContent=JSON.stringify({schema:graphSchema,...metadata});
  figure.prepend(info);
  downloadFile(name+'.svg',new XMLSerializer().serializeToString(figure),'image/svg+xml');
}
// Multisets preserve repeated neighborhoods. No stereo, charges or hydrogen
// labels: a collision is deliberately visible, not resolved by jitter.
function localFingerprint(m,radius){
  const env=m.atoms.map(()=>[]),counts=new Map();
  for(const [a,b,order] of m.bonds){
    if(m.atoms[a]==='H'||m.atoms[b]==='H')continue;
    env[a].push([b,order]);env[b].push([a,order]);
  }
  let tags=m.atoms;
  for(let i=0;i<=radius;i++){
    tags.forEach((tag,k)=>{if(m.atoms[k]!=='H')counts.set(tag,(counts.get(tag)||0)+1);});
    if(i<radius)tags=tags.map((tag,k)=>tag+'('+env[k].map(([j,n])=>n+tags[j]).sort().join(',')+')');
  }
  return counts;
}
function sharedEnvironments(a,b){
  let both=0,total=0;
  for(const k of new Set([...a.keys(),...b.keys()])){
    const x=a.get(k)||0,y=b.get(k)||0;
    both+=Math.min(x,y);total+=Math.max(x,y);
  }
  return both/total;
}
function similarityPoints(a,b,radius){
  const fingerprints=Object.fromEntries(modelIds.map(k=>[k,localFingerprint(structures[k],radius)]));
  return modelIds.map(id=>{
    const fp=fingerprints[id];
    return {id,x:sharedEnvironments(fp,fingerprints[a]),y:sharedEnvironments(fp,fingerprints[b])};
  });
}
function similarityFigure(points,a,b,active){
  const grid=[0,.25,.5,.75,1].map(u=>line(60,350-300*u,630,350-300*u,'#c4d5c7',1)+line(60+570*u,50,60+570*u,350,'#c4d5c7',1)+
    txt(50,355-300*u,u,14,'end')+txt(60+570*u,370,u,14)).join('');
  const draw=p=>{
    const color=p.id===active?'#ae4720':p.id===a||p.id===b?'#d19321':'#0c7366';
    return `<g data-model-key="${p.id}" class="graphNode"><title>${esc(molecularNames[p.id])} · ${p.x.toFixed(3)} / ${p.y.toFixed(3)}</title>
      <circle cx="${60+570*p.x}" cy="${350-300*p.y}" r="${p.id===active?9:5.8}" fill="${color}" stroke="#fcf9f1" stroke-width="1.25" fill-opacity=".85"/></g>`;
  };
  return svg(665,411,'Structural similarity to two references',grid+txt(60,24,'↑ '+esc(molecularNames[b]),15,'start')+
    txt(630,400,esc(molecularNames[a])+' →',15,'end')+points.filter(p=>p.id!==active).map(draw).join('')+draw(points.find(p=>p.id===active)));
}
function spaceLab(params){
  const choices=labOptions(modelIds),id=labChoice(params,'id',modelIds,'propionyl');
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('spaceA','Horizontal reference',choices,'lysine')}
    ${labSelect('spaceB','Vertical reference',choices,'glucosepane')}
    ${labSelect('spaceRadius','Neighborhood depth',[[0,'Atoms only'],[1,'One bond'],[2,'Two bonds']],2)}
    <button id="spaceFigure">SVG ↓</button><button id="spaceData">Scores ↓</button></div>
    <div class="labSplit"><div class="labPaper"><h3>${modelIds.length} isolated structures</h3><div class="scienceFigure" id="spacePlot"></div>
    <p>Each axis runs from no shared features to identical counts. Select a point, or use the molecule list for coincident points. Rust marks the selection.</p></div>
    <div><div class="labStage">${labCanvas('spaceView','Selected isolated molecule')}</div>
    <div class="labControls">${labSelect('spaceModel','Selected molecule',choices,id)}</div><div id="spaceRead"></div></div></div>
    <div class="labPaper" id="spaceMatches"></div>
    <p class="labNote">Each heavy atom contributes an element label and a recursively sorted neighborhood at every depth up to the one chosen, including formal bond orders. Multiset Jaccard = summed minimum counts / summed maximum counts. This compares whole models, not just the altered group. Ignores stereochemistry, charge, hydrogen labels and conformation. Identical scores cannot establish identity, reactivity or a common pathway.</p>`;
  const view=moleculeView($('#spaceView'));
  function draw(){
    const a=$('#spaceA').value,b=$('#spaceB').value,r=+$('#spaceRadius').value,k=$('#spaceModel').value;
    const points=similarityPoints(a,b,r),p=points.find(v=>v.id===k),fp=localFingerprint(structures[k],r);
    const scores=points.map(v=>({...v,similarity:sharedEnvironments(fp,localFingerprint(structures[v.id],r))})).sort((x,y)=>y.similarity-x.similarity);
    $('#spacePlot').innerHTML=similarityFigure(points,a,b,k);
    view.load(structures[k]);
    $('#spaceRead').innerHTML=`<b>${p.x.toFixed(3)} / ${p.y.toFixed(3)}</b> · ${scores.filter(s=>s.x===p.x&&s.y===p.y).length} at this point
      <div class="labChips">${jump('3D model','#molecules?id='+k)}${labLink('sound',k)}${shifts.some(s=>s.id===k)?labLink('unknown',k):''}</div>`;
    $('#spaceMatches').innerHTML='<h3>Closest to '+molecularNames[k]+'</h3>'+finiteTable(['Model','Similarity','Horizontal','Vertical'],
      scores.filter(s=>s.id!==k).map(s=>[`<button class="text" data-model-key="${s.id}">${molecularNames[s.id]}</button>`,...[s.similarity,s.x,s.y].map(n=>n.toFixed(4))]));
    const meta={a,b,radius:r,selected:k,metric:'Heavy-atom environment multiset Jaccard',scores};
    $('#spaceFigure').onclick=()=>figureFile('chemical-space',$('#spacePlot svg'),meta);
    $('#spaceData').onclick=()=>downloadFile('chemical-space.json',JSON.stringify(meta),'application/json');
  }
  $('#workArea').onchange=draw;
  $('#workArea').onclick=e=>{
    const el=e.target.closest('[data-model-key]');
    if(el){$('#spaceModel').value=el.dataset.modelKey;draw();}
  };
  draw();return view.dispose;
}
