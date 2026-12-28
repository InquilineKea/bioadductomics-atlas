// A full, unweighted Cartesian ORCA Hessian is in Eh / bohr^2. Distances in
// the atlas are in angstroms; the compliance calculation below uses SI.
const bohrAngstrom=.529177210544,atomicKg=1.66053906892e-27;
const curvatureSI=4.359744722206e-18/(bohrAngstrom*1e-10)**2;
const wavenumberSI=2*Math.PI*29979245800;
function parseHessian(text,reference){
  const n=reference.atoms.length,dim=3*n;
  const lines=text.split(/\r?\n/).map(s=>s.split('#')[0].trim()).filter(Boolean);
  if(lines[0]!=='$orca_hessian_file')throw Error('Select a text ORCA .hess file, not the input deck or log.');
  function section(key){
    const i=lines.indexOf(key);
    if(i<0||i!==lines.lastIndexOf(key))throw Error('Expected one '+key+' section.');
    let end=i+1;
    while(end<lines.length&&!lines[end].startsWith('$'))end++;
    return lines.slice(i+1,end).map(s=>s.split(/\s+/));
  }
  function number(token){
    const v=Number(token?.replace(/[Dd]/,'E'));
    if(!Number.isFinite(v)||!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[EeDd][+-]?\d+)?$/.test(token))
      throw Error('Invalid numeric field in the force file.');
    return v;
  }
  const [count,...atoms]=section('$atoms'),xyz=[],mass=[];
  if(count?.length!==1||+count[0]!==n||atoms.length!==n)throw Error('Atom count differs from the selected model.');
  for(const [i,row] of atoms.entries()){
    if(row.length!==5||row[0].toUpperCase()!==reference.atoms[i].toUpperCase())
      throw Error('Element or atom order mismatch at atom '+(i+1)+'.');
    const [m,...p]=row.slice(1).map(number);
    if(m<.8*reference.mass[i]||m>Math.max(1.25*reference.mass[i],2.02)||p.some(x=>Math.abs(x)>1e4))
      throw Error('Check coordinates and isotope masses at atom '+(i+1)+'.');
    mass.push(m);xyz.push(vScale(p,bohrAngstrom));
  }
  // Repeated element symbols alone cannot detect a permuted atom block.
  const bonded=new Set(reference.bonds.map(([a,b])=>Math.max(a,b)*n+Math.min(a,b)));
  for(let i=1;i<n;i++)for(let j=0;j<i;j++){
    const radius=k=>atomStyle[reference.atoms[k]][3];
    const ratio=vNorm(vSub(xyz[i],xyz[j]))/(radius(i)+radius(j));
    if(bonded.has(i*n+j)?ratio<.65||ratio>1.3:ratio<1.15)
      throw Error(`Unexpected connectivity at atoms ${j+1} and ${i+1}. Check order, protonation and bohr units.`);
  }
  const [size,...blocks]=section('$hessian');
  if(size?.length!==1||+size[0]!==dim)throw Error('Expected a full '+dim+' by '+dim+' Cartesian Hessian.');
  const matrix=Array.from({length:dim},()=>new Float64Array(dim));
  let offset=0;
  for(let start=0;start<dim;){
    const cols=blocks[offset++];
    if(!cols||cols.some((col,i)=>+col!==start+i||+col>=dim))throw Error('Incomplete or unordered Hessian columns.');
    for(let i=0;i<dim;i++){
      const row=blocks[offset++];
      if(!row||row.length!==cols.length+1||+row[0]!==i)throw Error('Incomplete or unordered Hessian rows.');
      for(let j=0;j<cols.length;j++)matrix[i][start+j]=number(row[j+1]);
    }
    start+=cols.length;
  }
  if(offset!==blocks.length)throw Error('Extra Hessian block.');
  for(let i=0;i<dim;i++)for(let j=0;j<=i;j++){
    const x=matrix[i][j],y=matrix[j][i];
    if(Math.abs(x-y)>1e-6||Math.abs(x)>100)throw Error('Asymmetric or out-of-range Cartesian Hessian.');
    matrix[i][j]=matrix[j][i]=(x+y)/2;
  }
  return {atoms:reference.atoms,bonds:reference.bonds,mass,xyz,matrix};
}

function hessianModes({atoms,bonds,mass,xyz,matrix}){
  const roots=mass.map(Math.sqrt),m=k=>roots[Math.floor(k/3)];
  const center=vScale(xyz.map((v,i)=>vScale(v,mass[i])).reduce(vAdd),1/mass.reduce((a,b)=>a+b,0));
  const axes=[[1,0,0],[0,1,0],[0,0,1]],rigid=[];
  for(const rotate of [false,true])for(const axis of axes){
    let v=xyz.flatMap((p,i)=>vScale(rotate?cross3(axis,vSub(p,center)):axis,roots[i]));
    for(const u of rigid)v=vSub(v,vScale(u,vDot(u,v)));
    if(vNorm(v)<1e-7)throw Error('Only nonlinear molecules with six independent rigid motions are supported.');
    rigid.push(normalized(v));
  }
  // Apply P D P in mass-weighted coordinates, not a blind deletion of the
  // first six eigenvalues (which could discard an imaginary vibration).
  const d=matrix.map((row,i)=>row.map((x,j)=>x/(m(i)*m(j))));
  for(const q of rigid){
    const dq=d.map(row=>vDot(row,q)),qdq=vDot(q,dq);
    for(let i=0;i<d.length;i++)for(let j=0;j<=i;j++){
      d[i][j]=d[j][i]=d[i][j]-q[i]*dq[j]-q[j]*dq[i]+q[i]*q[j]*qdq;
    }
  }
  const eigen=symmetricModes(d),factor=Math.sqrt(curvatureSI/atomicKg)/wavenumberSI;
  if(eigen[0].value < -1e-10)throw Error('Imaginary vibration detected. This is not a stable harmonic model.');
  const modes=eigen.filter(r=>r.value>1e-10).map(({value,u})=>({f:factor*Math.sqrt(value),u:Array.from(u,x=>10000*x)}));
  if(modes.length!==d.length-6||modes.at(-1).f>10000)throw Error('Unresolved soft modes or invalid frequency scale. Check the full Hessian and units.');
  return {atoms,bonds,mass,xyz,modes};
}

// One-based alpha carbons, identified on the two amino-acid arms of each
// isolated crosslink. They are not protein sequence numbers.
const forceAnchors={glucosepane:[24,29],pentosidine:[15,22],ss:[9,10],diTyr:[17,18],lan:[10,11],lal:[12,14]};
function pairResponse(model,a,b){
  const delta=vSub(model.xyz[a],model.xyz[b]),distance=vNorm(delta);
  if(!distance)throw Error('Choose two distinct atoms.');
  const axis=vScale(delta,1/distance),relaxed=model.xyz.map(()=>[0,0,0]);
  // Unit, opposite axial forces have zero net force and torque. The static
  // compliance is their squared projection onto each mode divided by omega^2.
  const modes=model.modes.map(({f},i)=>{
    const v=modeVectors(model,i),projection=vDot(axis,vSub(v[a],v[b]));
    const amplitude=projection/(atomicKg*(wavenumberSI*f)**2);
    for(let j=0;j<v.length;j++)for(let d=0;d<3;d++)relaxed[j][d]+=v[j][d]*amplitude;
    return {mode:i+1,cm:f,compliance:projection*amplitude};
  });
  const compliance=modes.reduce((s,r)=>s+r.compliance,0);
  if(!(compliance>0&&Number.isFinite(compliance)))throw Error('Pair compliance is undefined.');
  for(const row of modes)row.share=row.compliance/compliance;
  const ranked=modes.slice().sort((x,y)=>y.share-x.share);
  return {distance,compliance,stiffness:1/compliance,modes,ranked,relaxed};
}
function staticPull(model,response,extensionPm){
  // 1 m/N = 1 pm/pN. Project onto each resting bond, not its magnified image.
  const forcePn=extensionPm*response.stiffness;
  const displacementPm=response.relaxed.map(p=>vScale(p,forcePn));
  const bonds=model.bonds.map(([a,b])=>{
    const delta=vSub(model.xyz[a],model.xyz[b]);
    return {atoms:[a+1,b+1],changePm:vDot(vSub(displacementPm[a],displacementPm[b]),delta)/vNorm(delta)};
  }).sort((a,b)=>Math.abs(b.changePm)-Math.abs(a.changePm));
  const energyKJmol=.5*forcePn*extensionPm*6.02214076e-4;
  return {extensionPm,forcePn,energyKJmol,displacementPm,bonds};
}
function compareForceModes(native,model){
  const x=centroid(native.xyz),y=centroid(model.xyz);
  const rotation=fitRotation(model.xyz.map(v=>vSub(v,y)),native.xyz.map(v=>vSub(v,x)));
  const pairs=native.atoms.map((_,i)=>[i,i]),t=modeTracking(native,model,pairs,rotation);
  const rms=Math.sqrt(native.xyz.reduce((s,p,i)=>s+vNorm(vSub(vSub(p,x),rotatePoint(rotation,vSub(model.xyz[i],y))))**2,0)/pairs.length);
  const matches=t.assigned.map((j,i)=>({pm7:i+1,active:j+1,overlap:t.overlap[i][j],
    difference:model.modes[j].f-native.modes[i].f}));
  return {matches,rotation,rms};
}
