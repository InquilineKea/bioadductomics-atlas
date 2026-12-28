// Map homologous heavy atoms by chemical identity, not by file order.
// Positive indices are one-based atom numbers in the product. Zero means lost.
const transformations={
  og:['guanine',[1,3,5,6,4,7,8,9,10,12,11],'C8 gains a carbonyl. The adjoining nitrogen gains a proton; the five-membered ring changes bond order.'],
  ogc:['gc',[1,3,5,6,4,7,8,9,10,12,11,0,0,0,0,0,18,19,20,21,22,23,24,25],'Oxidation changes the exposed edge of guanine. Three contacts to cytosine remain in this isolated pair.'],
  oga:['ogc',[1,2,3,4,5,6,7,8,9,10,11,12],'Partner exchange, not a chemical conversion of C into A. Only 8-oxoG is aligned. Inspect the two contacts on its Hoogsteen edge.'],
  cu:['cytosine',[1,3,0,4,6,8,5,7],'Deamination exchanges an exocyclic amino group for a carbonyl. The N3 donor pattern changes.'],
  oa:['adenine',[2,3,4,5,6,7,8,9,10,11],'Oxidation adds an oxygen on the five-membered ring of adenine.'],
  hx:['adenine',[2,4,5,3,0,6,7,8,9,10],'Loss of the exocyclic amino group gives the 6-oxo base hypoxanthine.'],
  hmcy:['mt',[2,3,4,5,6,7,8,9,10],'The methyl substituent becomes hydroxymethyl. This can also be a regulated enzymatic step.'],
  fcy:['hmcy',[2,1,3,5,4,7,6,10,8,9],'The hydroxymethyl carbon becomes an aldehyde, a potential partner for amines.'],
  cacy:['fcy',[2,3,4,5,6,7,8,9,10,11],'Further oxidation forms a carboxyl group. The neutral model is not the dominant ionization state at physiological pH.'],
  meto:['met',[1,2,4,5,6,7,8,9,10],'Sulfur acquires oxygen. Only one stereochemical realization of the sulfoxide is shown.'],
  cml:['lysine',[1,2,6,5,7,8,9,10,11,12],'Carboxymethylation extends the terminal nitrogen. One lysine is modified; there is no second protein partner.'],
  kme1:['lysine',[1,2,4,3,5,6,7,8,9,10],'The first methyl group replaces one hydrogen on the lysine side-chain nitrogen.'],
  kme2:['lysine',[1,2,4,3,5,7,6,9,8,12],'Both methyl groups occupy the same side-chain nitrogen.'],
  kme3:['lysine',[1,2,4,3,7,11,6,12,5,13],'Three methyl groups give a quaternary ammonium. The free model has a carboxylate countercharge, unlike the uncharged starting lysine model.'],
  rme1:['arginine',[1,2,4,3,5,6,7,8,9,10,11,12],'One terminal guanidino nitrogen gains a methyl. Formal double-bond placement depends on the neutral tautomer shown.'],
  adma:['arginine',[1,2,3,4,5,6,7,8,9,10,11,12],'Both methyls occupy a single terminal nitrogen. Compare the same mass distributed across two nitrogens in SDMA.'],
  sdma:['arginine',[1,2,4,3,5,6,7,8,9,10,11,12],'Each terminal nitrogen gains one methyl. Formal guanidino bond orders also reflect the selected tautomer.'],
  cysme:['cysteine',[1,2,3,4,5,6,7],'The thiol becomes a methyl thioether. This is a free analogue, not the whole lens crystallin.'],
  his3me:['histidine',[1,2,3,4,5,6,7,8,11,9,10],'Nπ is the ring nitrogen closer to the side chain. Proximity labels avoid conflicting numeric names for methylhistidines.'],
  his1me:['histidine',[1,2,4,5,3,6,7,8,11,9,10],'Nτ is the ring nitrogen farther from the side chain. Ring bond orders also reflect the choice of tautomer.'],
  acetyl:['lysine',[1,2,5,4,6,7,8,9,10,11],'The two-carbon acetyl group forms a side-chain amide. A different carbonyl carbon belongs to the free amino acid backbone.'],
  propionyl:['lysine',[1,2,5,4,6,7,8,9,10,11],'Propionylation joins the three-carbon group directly through its carbonyl carbon. Acrolein addition gives the same mass with different bonds.'],
  butyryl:['lysine',[1,3,5,4,6,8,7,10,9,13],'The four-carbon chain is unbranched. Compare isobutyryllysine at identical mass.'],
  isobutyryl:['lysine',[2,3,5,4,6,8,7,10,9,13],'The carbon next to the amide carbonyl carries two methyl groups, unlike n-butyryllysine.'],
  crotonyl:['lysine',[1,2,5,4,6,7,8,9,10,11],'A trans double bond distinguishes the crotonyl side chain from a saturated butyryl group.'],
  bhb:['lysine',[3,4,6,5,7,9,8,11,10,15],'This β-hydroxybutyryl model has an R center at the carbon bearing the hydroxyl.'],
  malonyl:['lysine',[1,2,7,6,8,9,10,11,12,13],'One methylene separates the amide carbonyl and the added carboxyl. The model shows the neutral acid.'],
  succinyl:['lysine',[1,2,7,6,8,9,10,11,12,13],'An amide joins a four-carbon group to lysine. The terminal carboxyl is shown protonated. Compare cysteine succination, a thioether.'],
  glutaryl:['lysine',[1,3,7,6,8,10,9,12,11,16],'Three methylenes separate the carbonyls, one more than in succinyllysine. The model shows the neutral acid.'],
  succination:['cysteine',[1,3,6,8,11,10,14],'Fumarate addition gives a thioether with both carboxyl groups retained. Only one geometry of the new stereocenter is shown.'],
  ss:['cysteine',[1,3,5,7,9,11,13],'The reference is one free cysteine. The product includes a second cysteine joined through a disulfide.'],
  diTyr:['tyrosine',[3,1,5,7,13,17,11,15,21,25,9,23,19],'One tyrosine is aligned to its counterpart in the dimer. Coupling joins two ring carbons.'],
  glucosepane:['lysine',[3,4,11,7,22,23,20,24,19,28],'Align the lysine arm of the product. The added portion includes a sugar-derived core and an arginine partner.']
};
const centroid=points=>vScale(points.reduce(vAdd),1/points.length);
const cross3=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const normalized=v=>vScale(v,1/(vNorm(v)||1));

// Horn quaternion fit. Jacobi rotations diagonalize the symmetric 4 by 4
// matrix even for an almost planar ring (where power iteration can oscillate).
function fitRotation(from,to){
  const [[a,b,c],[d,e,f],[g,h,i]]=[0,1,2].map(k=>[0,1,2].map(j=>from.reduce((s,p,n)=>s+p[k]*to[n][j],0)));
  const m=[[a+e+i,f-h,g-c,b-d],[f-h,a-e-i,b+d,g+c],[g-c,b+d,e-a-i,h+f],[b-d,g+c,h+f,i-a-e]];
  const q=m.map((r,j)=>r.map((_,k)=>Number(k===j)));
  for(let t=0;t<48;t++){
    let l=0,r=1;
    for(let j=0;j<4;j++)for(let k=j+1;k<4;k++)if(Math.abs(m[j][k])>Math.abs(m[l][r]))[l,r]=[j,k];
    if(Math.abs(m[l][r])<1e-11)break;
    const angle=.5*Math.atan2(2*m[l][r],m[r][r]-m[l][l]),u=Math.cos(angle),v=Math.sin(angle);
    const mix=row=>{[row[l],row[r]]=[u*row[l]-v*row[r],v*row[l]+u*row[r]];};
    m.forEach(mix);q.forEach(mix);
    for(let j=0;j<4;j++)[m[l][j],m[r][j]]=[u*m[l][j]-v*m[r][j],v*m[l][j]+u*m[r][j]];
  }
  const best=m.reduce((p,row,k)=>row[k]>m[p][p]?k:p,0);
  const [w,x,y,z]=q.map(row=>row[best]);
  return [[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],
    [2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],
    [2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]];
}
function alignModels(id){
  const [start,map]=transformations[id],a=structures[start],b=structures[id];
  const pairs=map.flatMap((n,i)=>n?[[i,n-1]]:[]);
  const fixed=pairs.map(([i])=>a.xyz[i]),moving=pairs.map(([,j])=>b.xyz[j]);
  const p=centroid(fixed),q=centroid(moving);
  const rotation=fitRotation(moving.map(x=>vSub(x,q)),fixed.map(x=>vSub(x,p)));
  const xyz=b.xyz.map(x=>vAdd(p,rotatePoint(rotation,vSub(x,q))));
  const frame=a.xyz.concat(xyz);
  const delta=pairs.map(([i,j])=>vNorm(vSub(a.xyz[i],xyz[j])));
  const changes=(m,n,lookup)=>m.bonds.filter(([i,j,k])=>m.atoms[i]!=='H'&&m.atoms[j]!=='H'&&
    !n.bonds.some(([x,y,t])=>t===k&&((x===lookup[i]&&y===lookup[j])||(x===lookup[j]&&y===lookup[i]))));
  const lost=changes(a,b,Object.fromEntries(pairs)),gained=changes(b,a,Object.fromEntries(pairs.map(([i,j])=>[j,i])));
  const highlight=list=>[...new Set(list.flatMap(([i,j])=>[i,j]))];
  return {a:{...a,frame,highlights:highlight(lost)},b:{...b,frame,xyz,highlights:highlight(gained)},pairs,delta,rotation,lost,gained};
}
function geometryValue(points){
  const [a,b,c,d]=points;
  if(!b)return a.map(v=>v.toFixed(2)).join(', ')+' Å';
  if(!c)return vNorm(vSub(a,b)).toFixed(3)+' Å';
  const u=normalized(vSub(a,b)),v=normalized(vSub(c,b));
  if(!d)return (Math.acos(Math.max(-1,Math.min(1,vDot(u,v))))*180/Math.PI).toFixed(1)+'°';
  const n=cross3(u,v),m=cross3(vSub(d,c),v);
  if(Math.min(vNorm(n),vNorm(m))<1e-6)return 'Undefined';
  return (Math.atan2(vDot(cross3(n,m),v),vDot(n,m))*180/Math.PI).toFixed(1)+'°';
}
function comparisonLab(params){
  if(params.has('isotope'))return isotopeComparison(params);
  const id=labChoice(params,'id',Object.keys(transformations)),[start,,note]=transformations[id];
  const {a,b,pairs,delta,rotation,lost,gained}=alignModels(id);
  const tracking=modeTracking(a,b,pairs,rotation);
  const rms=Math.hypot(...delta)/Math.sqrt(delta.length);
  const bondText=(m,list)=>list.map(([i,j,k])=>atomCode(m,i)+(k===2?'=':'–')+atomCode(m,j)).join(' · ')||'None';
  const panel=(m,i,k)=>`<div class="comparePanel"><div class="stageCaption"><small>${i?'02 / After':'01 / Before'}</small>
    <a href="#molecules?id=${k}">${molecularNames[k]} ↗</a></div>${labCanvas('side'+i,molecularNames[k])}</div>`;
  const frequency=(m,i,k)=>{
    const strongest=m.modes.reduce((s,v,j)=>m.modes[s].dip>v.dip?s:j,0);
    return `<div><div class="labControls"><b>${molecularNames[k]}</b><select id="band${i}" aria-label="Mode of ${molecularNames[k]}">${m.modes.map(({f},j)=>`<option value="${j}" ${j===strongest?'selected':''}>${j+1} · ${f.toFixed(2)} cm⁻¹</option>`).join('')}</select></div><div id="plot${i}"></div></div>`;
  };
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('pair','Transformation',Object.entries(transformations).map(([k,[s]])=>[k,molecularNames[s]+' → '+molecularNames[k]]),id)}
    <button id="alignReset">Fit both</button><label><input type="checkbox" id="superpose"> Overlay</label>
    <label><input type="checkbox" id="tintMotion"> Color by displacement</label><label id="blendBox" hidden>Blend <input type="range" min="0" max="100" value="50" id="blend"></label></div>
    <div class="compareStage">${panel(a,0,start)}${panel(b,1,id)}</div>
    <div class="pairStrips">${modeStrip(0,'Before')}${modeStrip(1,'After')}</div>
    <div class="labControls compareButtons"><button id="comparePlay">Play both</button><button id="matchMode">Match by motion</button>
      <label><input type="checkbox" id="followMotion"> Track left slider</label><span id="correspondence"></span></div>
    <div class="compareSound">${soundControls(true)}</div>
    ${trackingPanel()}
    <div class="labControls"><b>${pairs.length} shared heavy atoms · RMSD ${rms.toFixed(3)} Å</b><span>Drag or zoom either view. Gold rings mark changed connectivity.</span></div>
    <div class="twoLab"><div class="labPaper"><h3>What changed?</h3><p>${note}</p>
    <small>Absent or reordered in the product</small><p>${bondText(a,lost)}</p><small>New or reordered in the product</small><p>${bondText(b,gained)}</p>
    ${labRelated(id==='ogc'||id==='oga'?'og':id)}</div>
    <div class="labPaper"><h3>Measure the shared frame</h3><p>Select up to four mapped atoms for position, distance, angle or torsion. Coordinates refer to the aligned, resting models.</p>
    <div id="mapping" class="labChips">${pairs.map(([i,j],k)=>`<button data-map="${k}" title="Displacement ${delta[k].toFixed(3)} Å">${atomCode(a,i)} / ${atomCode(b,j)}</button>`).join('')}</div>
    <p id="geometry" role="status"></p></div></div>
    <div class="labPaper"><h3>Compare vibrations</h3>
    <div class="twoLab">${frequency(a,0,start)}${frequency(b,1,id)}</div>
    <p class="labNote">Select a stick to change that molecule’s mode. Pitches are shown before / after. ${soundNote}</p></div>
    <p class="labNote">Rigid least-squares alignment uses the mapped heavy atoms only. Blue to orange spans zero to maximum displacement within this pair. Gold rings include changes in formal bond order and unmatched partner atoms. The overlay blends two endpoints, not a reaction path. Mode similarity is the absolute cosine of Cartesian displacements on the mapped atoms, not proof of common assignment. Each model moves at its own scaled rate.</p>`;
  const views=[],models=[a,b],buttons=[...page.querySelectorAll('[data-map]')];
  let chosen=[];
  const player=modePlayer(views,playing=>$('#comparePlay').textContent=playing?'Pause both':'Play both');
  const drawTracking=trackingControls(a,b,tracking,(i,j)=>{
    $('#band0').value=i;$('#band1').value=j;$('#followMotion').checked=false;modes();
  });
  function measure(k){
    if(k>=0)chosen=chosen.includes(k)?chosen.filter(n=>n!==k):[...chosen.slice(-3),k];
    buttons.forEach((el,n)=>el.setAttribute('aria-pressed',chosen.includes(n)));
    $('#geometry').textContent=chosen.length?models.map((m,i)=>chosen.map(k=>atomCode(m,pairs[k][i])).join('–')+' : '+geometryValue(chosen.map(k=>m.xyz[pairs[k][i]]))).join('   →   '):'Choose a mapped atom.';
  }
  function modes(match=false){
    const left=selectedMode(a,+$('#band0').value);
    const partner=tracking.assigned[left.index];
    const right=selectedMode(b,match?(partner<0?tracking.ranked[left.index][0]:partner):+$('#band1').value,rotation);
    const s=tracking.overlap[left.index][right.index];
    // The sign of an eigenvector is arbitrary. Align the positive directions.
    if(s<0)right.vectors=right.vectors.map(p=>vScale(p,-1));
    player.select(left,right);
    drawTracking(left.index,right.index);
    for(const [i,track] of [left,right].entries()){
      $('#band'+i).value=track.index;
      $('#plot'+i).innerHTML=frequencyPlot(models[i],track.index,1);
      $('#side'+i).parentElement.querySelector('a').href=`#molecules?id=${i?id:start}&mode=${track.index+1}`;
    }
    $('#correspondence').textContent=`Motion similarity ${Math.abs(s).toFixed(3)} · Selected difference ${(right.mode.f-left.mode.f).toFixed(2)} cm⁻¹`;
  }
  function load(){
    models.forEach((m,i)=>{
      const colors=[];
      if($('#tintMotion').checked)pairs.forEach((pair,k)=>{
        const t=delta[k]/(Math.max(...delta)||1);
        colors[pair[i]]='#'+[62+193*t,172-65*t,240-181*t].map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
      });
      views[i].load({...m,colors});
    });
    chosen=[];measure();modes();
  }
  for(let i=0;i<2;i++){
    views.push(moleculeView($('#side'+i),indices=>measure(pairs.findIndex(p=>p[i]===indices.at(-1))),undefined,state=>views[1-i]?.camera(state)));
    const band=$('#band'+i);
    band.onchange=()=>{if(i)$('#followMotion').checked=false;modes($('#followMotion').checked);};
    $('#modeStrip'+i+' input').oninput=e=>{band.value=+e.target.value-1;band.onchange();};
    $('#plot'+i).onclick=e=>{band.value=pickBand(e,models[i],+band.value);band.onchange();};
  }
  load();
  if(params.has('atom')){
    const mapped=pairs.findIndex(([i])=>i===+params.get('atom'));
    if(mapped>=0)views[0].pickIndex(pairs[mapped][0]);
  }
  buttons.forEach((el,k)=>el.onclick=()=>measure(k));
  $('#alignReset').onclick=()=>views[0].reset();
  $('#pair').onchange=e=>labGo('compare',e.target.value);
  $('#tintMotion').onchange=load;
  $('#blend').oninput=()=>{
    const mix=$('#superpose').checked;
    $('#side1').style.opacity=mix?$('#blend').value/100:1;
    $('#side0').style.opacity=mix?1-$('#blend').value/100:1;
  };
  $('#superpose').onchange=e=>{
    $('.compareStage').classList.toggle('overlay',e.target.checked);
    $('#blendBox').hidden=!e.target.checked;$('#blend').oninput();
  };
  $('#matchMode').onclick=()=>modes(true);
  $('#followMotion').onchange=e=>{if(e.target.checked)modes(true);};
  $('#comparePlay').onclick=player.toggle;
  return ()=>{player.dispose();views.forEach(v=>v.dispose());};
}

// Sample a real Slater basis in the FORCE coordinate frame. NDDO coefficients
// are used directly: this is a visualization, not an ab initio density.
function orbitalGrid(m,data,which,level,densityBlocks=null){
  const step=.165,bohr=.52917721;
  const min=[0,1,2].map(k=>Math.min(...m.xyz.map(p=>p[k]))-3.2);
  const [nx,ny,nz]=min.map((v,k)=>Math.ceil((Math.max(...m.xyz.map(p=>p[k]))+3.2-v)/step)+1);
  const grid=new Float32Array(nx*ny*nz),stride=nx*ny,points=[];
  const fact=x=>x>1?x*fact(x-1):1;
  const terms=m.atoms.map(()=>[]);
  for(const [i,type,n,z,h,l] of data.basis){
    const c=(densityBlocks?1:which==='homo'?h:l)*Math.sqrt((2*z)**(2*n+1)/(4*Math.PI*fact(2*n)));
    if(c)terms[i].push([type,n,z,c]);
  }
  m.xyz.forEach((p,i)=>{
    const block=densityBlocks?.[i],values=block?new Float64Array(block.length):null;
    const origin=vSub(p,min).map(x=>x/step);
    const [x0,y0,z0]=origin.map(x=>Math.max(1,Math.floor(x-22)));
    const [x1,y1,z1]=origin.map((x,k)=>Math.min([nx,ny,nz][k]-2,Math.ceil(x+22)));
    for(let k=z0;k<=z1;k++)for(let j=y0;j<=y1;j++)for(let x=x0;x<=x1;x++){
      const dx=(x-origin[0])*step/bohr,dy=(j-origin[1])*step/bohr,dz=(k-origin[2])*step/bohr;
      const r=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-10;
      if(r>6.7)continue;
      const a=dx/r,b=dy/r,d=dz/r;
      let psi=0,u=0;
      for(const [name,n,z,c] of terms[i]){
        const angular=name==='S'?1:name==='PX'?1.73205*a:name==='PY'?1.73205*b:name==='PZ'?1.73205*d:
          name==='X2'?1.93649*(a*a-b*b):name==='Z2'?1.11803*(3*d*d-1):3.87298*(name==='XY'?a*b:name==='YZ'?b*d:a*d);
        const value=angular*c*r**(n-1)*Math.exp(-z*r);
        if(block)values[u++]=value;
        else psi+=value;
      }
      // One-center NDDO display approximation: sum chi_A^T P_AA chi_A.
      if(block)for(let a=0;a<u;a++)for(let b=0;b<u;b++)psi+=values[a]*block[a][b]*values[b];
      grid[k*stride+j*nx+x]+=psi;
    }
  });
  // Interpolate grid-edge crossings; sample normals from the local gradient.
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const t=k*stride+j*nx+i,p=grid[t],s=Math.sign(p);
    if(Math.abs(p)<level)continue;
    const normal=normalized([1,nx,stride].map(n=>s*(grid[t-n]-grid[t+n])));
    for(const n of [-1,1,-nx,nx,-stride,stride]){
      const q=grid[t+n];
      if(s*q>=level)continue;
      const v=[i,j,k];
      v[Math.abs(n)===1?0:Math.abs(n)===nx?1:2]+=Math.sign(n)*(p-s*level)/(p-q);
      points.push([vAdd(min,vScale(v,step)),normal,s>0?[87,234,202]:[255,135,82]]);
    }
  }
  return {points,radius:step*.94};
}
function chargeSurface(m,data){
  const points=[],radii=m.atoms.map(el=>atomStyle[el][2]);
  for(const [i,center] of m.xyz.entries()){
    const count=Math.ceil(600*radii[i]**2);
    for(let j=0;j<count;j++){
      const z=(2*j+1)/count-1,r=Math.sqrt(1-z*z),phi=j*2.39996323;
      const normal=[r*Math.cos(phi),r*Math.sin(phi),z],p=vAdd(center,vScale(normal,radii[i]));
      let value=0,buried=false;
      for(let k=0;k<m.xyz.length;k++){
        const q=m.xyz[k],dist=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
        if(i!==k&&dist<radii[k]){buried=true;break;}
        value+=data.charges[k]/dist;
      }
      if(buried)continue;
      const tint=value>0?[57,141,255]:[255,73,45];
      points.push([p,normal,tint.map(c=>238+(c-238)*Math.min(1,Math.abs(value)*7))]);
    }
  }
  return {points,radius:.104};
}
function electronLab(params){
  const id=labChoice(params,'id',modelIds,'og'),m=structures[id],data=electrons[id];
  const [h,l]=data.energies;
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('orbModel','Molecule',modelIds.map(k=>[k,molecularNames[k]]),id)}
    ${labSelect('orbType','Surface',[['homo','HOMO'],['lumo','LUMO'],['potential','Charge potential']], 'homo')}
    <button id="orbReset">Fit view</button>${jump('3D lab','#molecules?id='+id)}</div>
    <div class="labSplit"><div class="labStage"><div class="stageCaption"><small>OpenMOPAC / PM7</small><b>${molecularNames[id]}</b></div>${labCanvas('orbView','Rotatable electronic surface')}
      <p id="orbLegend"></p></div><div class="labPaper"><small>Frontier energy gap</small><h2>${(l-h).toFixed(3)} eV</h2>
      <div class="energyLevels"><p>LUMO · MO ${data.first+1} <b>${l.toFixed(3)} eV</b></p><p>HOMO · MO ${data.first} <b>${h.toFixed(3)} eV</b></p></div>
      <label id="contourLabel">Orbital contour <output id="isoRead"></output><input type="range" id="iso" min=".018" max=".09" step=".003" value=".036"></label>
      <label>Surface opacity over atoms<input type="range" id="opacity" min="0" max="1" step=".05" value=".7"></label>
      <label><input type="checkbox" id="dipole" checked> Dipole · ${vNorm(data.dipole).toFixed(2)} D</label>
      ${labSelect('chargeAtom','Atomic charge',data.charges.map((q,i)=>[i,`${atomCode(m,i)} · ${q.toFixed(4)} e`]),0)}
      <p id="chargeRead"></p></div></div>
    <p class="labNote">Gas-phase PM7, one neutral conformer. The sign of an orbital is arbitrary; colors show phase, not charge. The orbital gap is not an optical excitation energy. Contours approximate the NDDO orbital by normalized Slater functions with the printed coefficients and exponents, without overlap correction. The potential is a partial-charge approximation on van der Waals spheres, not a quantum electrostatic potential. The gold line runs from the centroid toward the positive dipole pole; length normalized for display. ${outbound(mopacPaper,'Method')}</p>`;
  const view=moleculeView($('#orbView'),picks=>{
    if(picks.length)$('#chargeAtom').value=picks.at(-1);
    $('#chargeRead').textContent=picks.map(i=>`${atomCode(m,i)}: ${data.charges[i].toFixed(4)} e`).join(' · ');
  });
  let field;
  function paint(){
    const mid=centroid(m.xyz);
    field.opacity=+$('#opacity').value;
    field.arrow=$('#dipole').checked&&vNorm(data.dipole)>.01?[mid,vAdd(mid,vScale(normalized(data.dipole),2.8))]:null;
    view.surface(field);
  }
  function calculate(){
    const type=$('#orbType').value,level=+$('#iso').value,potential=type==='potential';
    $('#contourLabel').hidden=potential;
    $('#isoRead').textContent='±'+level.toFixed(3)+' bohr⁻³ᐟ²';
    field=potential?chargeSurface(m,data):orbitalGrid(m,data,type,level);
    $('#orbLegend').textContent=!field.points.length?'No surface at this contour. Lower the threshold.':potential?
      'Red −0.143 · white 0 · blue +0.143 e/Å  /  Σ qᵢ/rᵢ':'Mint + phase  /  Coral − phase  ·  '+type.toUpperCase();
    paint();
  }
  view.load({...m,padding:2.1});view.options('stick',true,false,false);calculate();
  $('#orbModel').onchange=e=>labGo('electrons',e.target.value);
  $('#orbReset').onclick=view.reset;
  $('#chargeAtom').onchange=e=>{view.clear();view.pickIndex(+e.target.value);};
  $('#orbType').onchange=$('#iso').onchange=calculate;
  $('#opacity').oninput=$('#dipole').onchange=paint;
  return view.dispose;
}

function proteinModel(protein,site,trace=false){
  const xyz=[],atoms=[],labels=[],colors=[],bonds=[],highlights=[];
  if(trace){
    protein.trace.forEach(([n,res,...p],i)=>{
      xyz.push(p);atoms.push('C');labels.push(`${protein.chain}:${res}${n} CA`);
      colors.push(n===site.seq?'#ffbd4b':protein.sites.some(s=>s.seq===n)?'#f67a58':'#78c9bc');
      if(site.seq===n)highlights.push(i);
      if(i&&protein.trace[i-1][0]===n-1&&vNorm(vSub(xyz[i-1],p))<4.3)bonds.push([i-1,i,1]);
    });
  }else{
    site.atoms.forEach(([res,name,el,...p],i)=>{
      xyz.push(p);atoms.push(el);labels.push(res+' '+name);
      const focus=res===site.atoms[site.focus][0];
      colors.push(focus&&el==='C'?'#ffb662':atomStyle[el][1]);
      if(site.focus===i)highlights.push(i);
      for(let j=0;j<i;j++){
        const d=vNorm(vSub(p,xyz[j]));
        if(d>.75&&d<1.16*(atomStyle[el][3]+atomStyle[atoms[j]][3]))bonds.push([i,j,1]);
      }
    });
  }
  return {xyz,atoms,labels,colors,bonds,highlights,trace,modes:[],padding:trace?2:.58};
}
function proteinLab(params){
  const id=labChoice(params,'id',Object.keys(pockets),'1AO6'),protein=pockets[id];
  const site=protein.sites.find(s=>s.seq===+params.get('site'))||protein.sites[0];
  const name=s=>`${s.res}${s.seq}`;
  const neighbors=site.atoms.map(([key,atom,,...p],i)=>({key,i,atom,d:vNorm(vSub(p,site.atoms[site.focus].slice(3)))}))
    .filter(a=>a.key!==site.atoms[site.focus][0]).sort((a,b)=>a.d-b.d);
  const closest=neighbors.filter((v,i)=>neighbors.findIndex(n=>n.key===v.key)===i);
  const records=[site.record,...(site.related||[])];
  const models=[...new Set(records.flatMap(linksToModel))];
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('pdbId','Structure',Object.entries(pockets).map(([k,p])=>[k,p.name+' · '+p.pdb]),id)}
    ${labSelect('pdbSite','Anchor',protein.sites.map(s=>[s.seq,name(s)+' / '+s.atoms[s.focus][1]]),site.seq)}
    <button id="pdbFit">Fit both</button>${outbound('https://www.rcsb.org/structure/'+protein.pdb,`${protein.pdb} · ${protein.resolution.toFixed(2)} Å`)}</div>
    <p>${referenceLinks(id,site)}</p><div class="labChips">${jump('Human proteome',labHref('proteome',proteinAccessions[id][0])+'&pos='+proteinAccessions[id][1][site.seq])}${twinSystems[id]?labLink('twins',id):''}${jump('Import coordinates',labHref('springs')+'&import=1')}${jump('Collagen · 1QSU',labHref('springs')+'&model=1QSU')}</div>
    <div class="twoLab">${['Chain '+protein.chain+' · Cα trace',name(site)+' · 7 Å neighborhood'].map((label,i)=>`<div class="labStage"><div class="stageCaption"><small>0${i+1} / ${i?'Site':'Fold'}</small><b>${label}</b></div>
    ${labCanvas('protein'+i,label)}<p id="readSite${i}">${i?'Pick two atoms to measure · Amber carbon: selected residue':'Gold: selected site · Coral: other mapped sites'}</p></div>`).join('')}</div>
    <div class="twoLab"><div class="labPaper"><small>Reference coordinates · not an adduct structure</small><h3>${protein.name} / ${name(site)}</h3>
    <p>${site.note} ${cite(site.related?byId(site.record).refs:[site.ref])}</p><div class="labChips">${records.map(k=>linkTo(k)).join('')}${site.record==='mgh1'?jump('Scheck lab','#scheck'):''}${id==='1AO6'?jump('HNE network',labHref('network','hne')):''}</div>
    ${models.length?`<small>Hear modes of isolated molecules, not the protein</small><div class="labChips">${models.map(k=>jump(molecularNames[k],'#molecules?id='+k)).join('')}</div>`:''}
    <p><b>${site.area.toFixed(2)} Å²</b> estimated solvent-accessible area of ${site.atoms[site.focus][1]} alone. A buried anchor can become exposed in other conformations.</p></div>
    <div class="labPaper"><small>Nearest heavy atom per neighboring residue</small><h3>Distances from ${site.atoms[site.focus][1]}</h3>
    <div class="labChips">${closest.slice(0,12).map(a=>`<button data-neighbor="${a.i}">${a.key} ${a.atom} · ${a.d.toFixed(2)} Å</button>`).join('')}</div></div></div>
    <p class="labNote">Experimental X-ray structures from the Protein Data Bank. Coordinates are shown as deposited; no lesion is docked. The Cα trace connects consecutive resolved positions; the local view includes the selected residue and heavy atoms within 7 Å, with distance-inferred sticks. Neighbors are not necessarily interacting. Accessibility samples 960 points on the anchor with a 1.4 Å probe against ATOM records of the deposited asymmetric unit, including other chains. Alternate A or blank, no symmetry mates, waters or ligands. This estimate is not a reaction probability.</p>`;
  const views=[true,false].map((trace,i)=>{
    const model=proteinModel(protein,site,trace);
    const view=moleculeView($('#protein'+i),picks=>{
      $('#readSite'+i).textContent=picks.length?picks.map(k=>model.labels[k]).join(' ↔ ')+' · '+geometryValue(picks.map(k=>model.xyz[k])):'Select an atom.';
    });
    view.load(model);return view;
  });
  $('#pdbFit').onclick=()=>views.forEach(v=>v.reset());
  $('#pdbId').onchange=e=>labGo('protein',e.target.value);
  $('#pdbSite').onchange=e=>location.hash=labHref('protein',id)+'&site='+e.target.value;
  for(const b of page.querySelectorAll('[data-neighbor]'))b.onclick=()=>{
    views[1].clear();views[1].pickIndex(site.focus);views[1].pickIndex(+b.dataset.neighbor);
  };
  return ()=>views.forEach(v=>v.dispose());
}
