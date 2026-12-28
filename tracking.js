// Maximum sum of squared overlaps. Padding with zero-weight columns lets
// modes go unmatched when the product has fewer degrees of freedom.
function modeAssignment(overlap){
  const rows=overlap.length,cols=overlap[0].length,n=Math.max(rows,cols);
  const u=new Float64Array(rows+1),v=new Float64Array(n+1);
  const owner=new Int32Array(n+1),from=new Int32Array(n+1);
  for(let i=1;i<=rows;i++){
    const slack=new Float64Array(n+1).fill(Infinity),used=new Uint8Array(n+1);
    let j=0;
    owner[0]=i;
    do{
      used[j]=1;
      const k=owner[j];
      let step=Infinity,next=0;
      for(let t=1;t<=n;t++)if(!used[t]){
        const cost=1-(overlap[k-1][t-1]??0)**2-u[k]-v[t];
        if(cost<slack[t]){slack[t]=cost;from[t]=j;}
        if(slack[t]<step){step=slack[t];next=t;}
      }
      for(let t=0;t<=n;t++){
        if(used[t]){u[owner[t]]+=step;v[t]-=step;}
        else slack[t]-=step;
      }
      j=next;
    }while(owner[j]);
    while(j){owner[j]=owner[from[j]];j=from[j];}
  }
  const assigned=Array(rows).fill(-1);
  for(let j=1;j<=cols;j++)if(owner[j])assigned[owner[j]-1]=j-1;
  return assigned;
}
function modeTracking(a,b,pairs,rotation){
  const vectors=[a,b].map((m,side)=>m.modes.map(({u},i)=>{
    if(!pairs)return {v:normalized(u),coverage:1};
    const all=selectedMode(m,i,side?rotation:null).vectors;
    const part=pairs.flatMap(p=>all[p[side]]);
    return {v:normalized(part),coverage:vDot(part,part)/all.reduce((s,p)=>s+vDot(p,p),0)};
  }));
  const [left,right]=vectors;
  const overlap=left.map(x=>right.map(y=>vDot(x.v,y.v)));
  const assigned=modeAssignment(overlap);
  const ranked=overlap.map(row=>row.map((_,j)=>j).sort((i,j)=>Math.abs(row[j])-Math.abs(row[i])));
  return {left,right,overlap,assigned,ranked,pairs,rotation};
}
// Project onto the span, not onto a sum of non-orthogonal shared-atom
// vectors. Rotating a nearly degenerate basis need not change its span.
function bandProjection(vector,basis){
  const axes=[];
  for(const v of basis){
    let q=v;
    for(const axis of axes)q=vSub(q,vScale(axis,vDot(axis,q)));
    if(vNorm(q)>1e-8)axes.push(normalized(q));
  }
  return Math.min(1,axes.reduce((s,q)=>s+vDot(vector,q)**2,0));
}
// Q_after = J Q_before for identical Cartesian frames and equilibrium
// coordinates. The two mass metrics differ, so J need not be orthogonal.
function isotopeMixing(a,b,t){
  const scale=a.mass.map((mass,k)=>Math.sqrt(b.mass[k]/mass));
  return t.left.map(({v})=>{
    const x=v.map((c,k)=>c*scale[Math.floor(k/3)]);
    return t.right.map(q=>vDot(x,q.v));
  });
}
function correlationPlot(a,b,tracking,i,j){
  const {assigned,overlap}=tracking;
  const max=500*Math.ceil(Math.max(a.modes.at(-1).f,b.modes.at(-1).f)/500);
  const y=f=>245-210*f/max;
  const strand=(r,c,active)=>{
    if(c<0)return '';
    const y1=y(a.modes[r].f),y2=y(b.modes[c].f),s=Math.abs(overlap[r][c]);
    const color=active?'#c44c1d':'#096756';
    return `<g data-strand="${r}" opacity="${active?1:.12+.65*s*s}">
      <title>${r+1} → ${c+1} · ${s.toFixed(3)}</title>
      ${line(75,y1,107,y1,color,3)}${line(107,y1,335,y2,color,active?3:1.3)}${line(335,y2,367,y2,color,3)}
      ${active?txt(68,y1+4,'#'+(r+1),14,'end')+txt(375,y2+4,'#'+(c+1),14,'start')+
        `<circle class="trackDot" cx="107" cy="${y1}" r="5" fill="#ffb743" stroke="#953619" style="--rise:${y2-y1}px"/>`:''}</g>`;
  };
  return svg(448,275,'Mode correlations, frequency in inverse centimeters',
    txt(90,18,'Before',15)+txt(350,18,'After',15)+txt(219,18,max+' cm⁻¹',13)+
    [0,.25,.5,.75,1].map(f=>line(72,y(max*f),370,y(max*f),'#dce8e0',1)).join('')+
    assigned.map((c,r)=>strand(r,c,false)).join('')+strand(i,j,true)+txt(219,268,'0 cm⁻¹',13));
}
function trackingPanel(){
  return `<div class="labPaper"><div class="labControls"><h3>Follow a vibration</h3>
    ${numberInput('mixWindow','Band radius (± cm⁻¹)',5,0,100)}
    <button id="trackExport">Matrix ↓</button><button id="trackFigure">Figure SVG ↓</button>
    <button id="traceStrand">Trace selected pair</button></div>
    <div class="twoLab"><div id="correlation"></div>
    <div><canvas id="overlapMap" width="880" height="510" aria-label="Select a mode pair. Rows before, columns after. Use the two mode sliders for keyboard selection."></canvas>
    <small>Rows: before ↓ · columns: after → · pale to teal: |overlap| 0–1. Select any cell to audition that pair with sound enabled.</small></div></div>
    <div id="trackRead"></div><div class="labChips" id="motionChoices"></div><div id="mixRead"></div>
    <small>Green lines maximize total squared overlap with unique partners. Rust is the selected pair. Strongest individual and global matches can differ. A shared direction is not a spectroscopic assignment.</small></div>`;
}
function trackingControls(a,b,t,choose,isotope=false){
  const {overlap,assigned,ranked,left,right}=t,canvas=$('#overlapMap'),ctx=canvas.getContext('2d');
  const mixing=isotope?isotopeMixing(a,b,t):null;
  $('#traceStrand').onclick=()=>{
    const marker=$('#correlation .trackDot');
    marker.animate([{transform:'translate(0,0)'},{transform:`translate(228px,${marker.style.getPropertyValue('--rise')})`}],{duration:1900,fill:'forwards'});
  };
  $('#trackFigure').onclick=()=>figureFile('mode-correlation',$('#correlation svg'),{
    method:methodText,comparison:location.hash,beforeMode:i+1,afterMode:j+1,beforeCm:a.modes[i].f,afterCm:b.modes[j].f,
    signedOverlap:overlap[i][j],metric:isotope?'Isotope mass-weighted':'Mapped Cartesian',atomPairs:t.pairs,
    beforeMass:a.mass,afterMass:b.mass
  });
  const dx=canvas.width/right.length,dy=canvas.height/left.length;
  const background=document.createElement('canvas');
  background.width=canvas.width;background.height=canvas.height;
  const map=background.getContext('2d');
  overlap.forEach((row,r)=>row.forEach((v,c)=>{
    const s=Math.abs(v);
    map.fillStyle=`rgb(${247-235*s},${247-147*s},${231-144*s})`;
    map.fillRect(c*dx,r*dy,Math.ceil(dx),Math.ceil(dy));
  }));
  let i=0,j=0;
  canvas.onclick=e=>{
    const box=canvas.getBoundingClientRect();
    const index=(x,n)=>Math.min(n-1,Math.max(0,Math.floor(x*n)));
    choose(index((e.clientY-box.top)/box.height,left.length),index((e.clientX-box.left)/box.width,right.length));
  };
  $('#correlation').onclick=e=>{
    const r=e.target.closest('[data-strand]')?.dataset.strand;
    if(r!==undefined)choose(+r,+r===i?j:assigned[r]);
  };
  $('#motionChoices').onclick=e=>{if(e.target.dataset.partner)choose(i,+e.target.dataset.partner);};
  $('#trackExport').onclick=()=>downloadFile('mode-overlap.json',JSON.stringify({
    comparison:location.hash,method:methodText,assignment:'Maximum total squared overlap; null means unmatched. Signs of eigenvectors are arbitrary.',
    metric:isotope?'Normalized mass-weighted vectors, each at its own masses':'Aligned Cartesian vectors on shared heavy atoms',
    beforeAtoms:a.atoms,afterAtoms:b.atoms,zeroBasedAtomPairs:t.pairs||a.atoms.map((_,n)=>[n,n]),productRotation:t.rotation,
    beforeCm:a.modes.map(v=>v.f),afterCm:b.modes.map(v=>v.f),beforeMass:a.mass,afterMass:b.mass,
    signedOverlap:overlap,assignedOneBased:assigned.map(k=>k<0?null:k+1),selected:[i+1,j+1],
    isotopeTransform:mixing?{rows:'Native input modes',columns:'Isotope output modes',Jtranspose:mixing,displacement:0}:undefined,
    mappedFractions:[left,right].map(side=>side.map(q=>q.coverage))
  }),'application/json');
  function draw(r,c){
    i=r;j=c;
    const f=a.modes[i].f,g=b.modes[j].f,score=Math.abs(overlap[i][j]);
    ctx.drawImage(background,0,0);ctx.strokeStyle='#cc531e';ctx.lineWidth=3;
    ctx.strokeRect(j*dx,i*dy,dx,dy);
    ctx.strokeRect(0,i*dy,canvas.width,dy);ctx.strokeRect(j*dx,0,dx,canvas.height);
    $('#correlation').innerHTML=correlationPlot(a,b,t,i,j);
    const ids=[...new Set([assigned[i],...ranked[i].slice(0,4)])].filter(k=>k>=0);
    $('#motionChoices').innerHTML=ids.map(k=>`<button data-partner="${k}" aria-pressed="${j===k}">${k===assigned[i]?'Global · ':''}#${k+1} · ${Math.abs(overlap[i][k]).toFixed(3)}</button>`).join('');
    const out=$('#trackRead');
    if(!$('#mixWindow').checkValidity()){out.textContent='Choose a radius from 0 to 100 cm⁻¹.';return;}
    const radius=+$('#mixWindow').value;
    const band=right.filter((_,k)=>Math.abs(b.modes[k].f-g)<=radius);
    const projected=bandProjection(left[i].v,band.map(q=>q.v));
    if(mixing){
      const row=mixing[i],sum=row.reduce((s,v)=>s+v*v,0);
      const entries=row.map((value,k)=>({k,value,w:value**2/sum})).sort((x,y)=>y.w-x.w);
      const effective=1/entries.reduce((s,v)=>s+v.w**2,0);
      $('#mixRead').innerHTML=`<h3>Isotope coordinate mixing</h3><p>Effective output modes: ${effective.toFixed(2)} · input #${i+1}. Largest contributions:</p>`+
        finiteTable(['Mode','cm⁻¹','Signed J','Relative J²'],entries.slice(0,5).map(({k,value,w})=>[
          '#'+(k+1),b.modes[k].f.toFixed(2),value.toFixed(4),`<meter min="0" max="1" value="${w}"></meter> ${percent(w)}`]))+
        `<small>Duschinsky-style projection: J = L′ᵀ √(M′/M) L on vibrational coordinates. Same geometry, zero shift. J is not generally orthogonal; signs depend on the eigenvector convention. J² is normalized over output modes; inverse summed squared shares give the effective count. Not IR intensity or an electronic transition.</small>`;
    }else $('#mixRead').innerHTML='<p>Different atom sets: only directional mixing on the common frame is defined here. Full isotope coordinate mixing is available from the Sound lab.</p>';
    out.innerHTML=`<p><b>#${i+1} → #${j+1}</b> · ${f.toFixed(2)} → ${g.toFixed(2)} cm⁻¹ · Δ ${(g-f).toFixed(2)} cm⁻¹ · |overlap| ${score.toFixed(3)}.</p>
      <p>Squared projection onto this direction: ${percent(score*score)}. The span of ${band.length} mode${band.length===1?'':'s'} within ±${radius} cm⁻¹ captures ${percent(projected)}.${band.length>1?' Nearby vectors can mix, so compare their joint span.':''}</p>
      <small>${isotope?'All atoms · normalized mass-weighted components at each mass. This overlap is not an exact normal-coordinate transform.':
        `Mapped atoms carry ${percent(left[i].coverage)} and ${percent(right[j].coverage)} of total squared Cartesian motion. A large cosine on a small subset can mislead.`} ${assigned[i]<0?'No unique partner in the global assignment.':''}</small>`;
  }
  $('#mixWindow').oninput=()=>draw(i,j);
  return draw;
}
function isotopeComparison(params){
  const id=labChoice(params,'id',modelIds,'formaldehyde'),a=structures[id];
  const labels=new Set((params.get('isotope')||'').split(',').filter(k=>/^\d+$/.test(k)&&heavyMass[a.atoms[+k]]).map(Number));
  if(!labels.size)labels.add(a.atoms.findIndex(el=>heavyMass[el]));
  const b=isotopeModel(a,labels),t=modeTracking(a,b);
  const name=molecularNames[id],changed=[...labels].map(i=>atomCode(a,i)+' → '+Math.round(b.mass[i])+a.atoms[i]).join(' · ');
  $('#workArea').innerHTML=`<div class="labControls">${calculated('PM7 · isotope reweighting')} <a class="jump" id="isotopeEdit">Edit isotope sites →</a>
    ${jump('Compare modifications',labHref('compare'))}</div>
    <p class="motive">${changed}</p>
    <div class="compareStage">${['Original','Labelled'].map((label,i)=>`<div class="comparePanel"><div class="stageCaption"><small>${label}</small><b>${name}</b></div>${labCanvas('side'+i,label+' isotope model')}</div>`).join('')}</div>
    <div class="pairStrips">${modeStrip(0,'Before')}${modeStrip(1,'After')}</div>
    <div class="labControls"><button id="comparePlay">Play both</button><button id="matchMode">Follow motion</button><button id="sameRank">Compare same rank</button>
    <label><input id="followMotion" type="checkbox" checked> Track left slider</label></div>
    <div class="compareSound">${soundControls(true)}</div>${trackingPanel()}
    <p class="labNote">Gold rings indicate isotope sites. Same coordinates and reconstructed harmonic force constants; no electronic recalculation. ${soundNote}</p>`;
  const views=[];
  for(const [k,m] of [a,b].entries()){
    const view=moleculeView($('#side'+k),undefined,undefined,state=>views[1-k]?.camera(state));
    views.push(view);view.load({...m,highlights:k?[...labels]:[]});
  }
  const player=modePlayer(views,playing=>$('#comparePlay').textContent=playing?'Pause both':'Play both');
  const draw=trackingControls(a,b,t,choose,true);
  let current;
  function choose(i,j=t.assigned[i]){
    current=i;
    const right=selectedMode(b,j);
    if(t.overlap[i][j]<0)right.vectors=right.vectors.map(p=>vScale(p,-1));
    player.select(selectedMode(a,i),right);draw(i,j);
    $('#followMotion').checked=j===t.assigned[i];
    $('#isotopeEdit').href=labHref('sound',id)+'&labels='+[...labels].join(',')+'&mode='+(j+1);
  }
  $('#modeStrip0 input').oninput=e=>choose(+e.target.value-1,$('#followMotion').checked?undefined:+$('#modeStrip1 input').value-1);
  $('#modeStrip1 input').oninput=e=>choose(current,+e.target.value-1);
  $('#followMotion').onchange=e=>{if(e.target.checked)choose(current);};
  $('#matchMode').onclick=()=>choose(current);
  $('#sameRank').onclick=()=>choose(current,current);
  $('#comparePlay').onclick=player.toggle;
  choose(Math.max(0,Math.min(a.modes.length-1,(parseInt(params.get('mode'))||1)-1)));
  return ()=>{player.dispose();views.forEach(v=>v.dispose());};
}
