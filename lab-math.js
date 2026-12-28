// Cyclic Jacobi diagonalization for small real symmetric matrices. Eigenvectors
// are stored as rows. Refuse unconverged answers rather than plotting them.
function symmetricModes(matrix){
  const n=matrix.length,a=matrix.map(row=>Float64Array.from(row));
  const vectors=a.map((_,i)=>{const u=new Float64Array(n);u[i]=1;return u;});
  const tol=Math.max(1,...a.map((row,i)=>Math.abs(row[i])))*1e-13;
  for(let sweep=0;sweep<60;sweep++){
    let count=0;
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const b=a[i][j];
      if(Math.abs(b)<tol)continue;
      count++;
      const tau=(a[j][j]-a[i][i])/(2*b);
      const t=(tau<0?-1:1)/(Math.abs(tau)+Math.hypot(1,tau)),c=1/Math.hypot(1,t),s=c*t;
      a[i][i]-=t*b;a[j][j]+=t*b;a[i][j]=a[j][i]=0;
      for(let k=0;k<n;k++){
        if(k!==i&&k!==j){
          const x=a[i][k],y=a[j][k];
          a[k][i]=a[i][k]=c*x-s*y;a[k][j]=a[j][k]=s*x+c*y;
        }
        const x=vectors[i][k],y=vectors[j][k];
        vectors[i][k]=c*x-s*y;vectors[j][k]=s*x+c*y;
      }
    }
    if(!count)return vectors.map((u,i)=>({u,value:a[i][i]})).sort((x,y)=>x.value-y.value);
  }
  throw Error('Eigenvalue solver did not converge.');
}
const heavyMass={H:2.01410177812,C:13.00335483507,N:15.00010889888,O:17.99915961286,S:33.967867004};
function isotopeModel(m,sites){
  const mass=m.mass.map((v,i)=>sites.has(i)?heavyMass[m.atoms[i]]:v);
  if(!mass.every(v=>v>0))throw Error('No isotope mass for that atom.');
  // Restore orthogonality lost to the 1e-4 archive rounding. If U contains
  // unlabelled modes, the new dynamical matrix is B B^T, with
  // B = sqrt(M/M') U diag(f). B^T B has the same nonzero eigenvalues.
  const columns=[];
  for(const {u} of m.modes){
    const v=Float64Array.from(u,x=>x/10000);
    for(const old of columns){
      const projection=vDot(v,old);
      for(let i=0;i<v.length;i++)v[i]-=projection*old[i];
    }
    const norm=vNorm(v);
    if(!(norm>.99))throw Error('Inconsistent mode normalization.');
    columns.push(v.map(x=>x/norm));
  }
  const ratio=mass.map((v,i)=>Math.sqrt(m.mass[i]/v));
  const b=columns.map((v,j)=>v.map((x,k)=>x*m.modes[j].f*ratio[Math.floor(k/3)]));
  const gram=b.map(x=>b.map(y=>vDot(x,y)));
  const modes=symmetricModes(gram).map(({value,u})=>{
    if(!(value>0))throw Error('Non-positive vibrational frequency.');
    const f=Math.sqrt(value),vector=new Float64Array(b[0].length);
    u.forEach((factor,i)=>{for(let j=0;j<vector.length;j++)vector[j]+=factor*b[i][j]/f;});
    return {f,u:Array.from(vector,x=>x*10000)};
  });
  return {...m,mass,modes};
}
function bondParticipation(m,i,[a,b]){
  const v=modeVectors(m,i),direction=normalized(vSub(m.xyz[a],m.xyz[b]));
  const relative=vSub(v[a],v[b]),stretch=vDot(relative,direction);
  return {stretch:Math.abs(stretch),transverse:vNorm(vSub(relative,vScale(direction,stretch)))};
}
const population=(f,temperature)=>temperature>0?1/Math.expm1(1.438776877*f/temperature):0;
function vibrationEnergy(frequencies,temperature){
  // hc N_A converts cm^-1 to kJ/mol. Includes the zero-point contribution.
  const zpe=frequencies.reduce((s,f)=>s+.00598132828*f,0);
  const thermal=temperature===0?0:frequencies.reduce((s,f)=>s+.008314462618*temperature*
    Math.log(-Math.expm1(-1.438776877*f/temperature)),0);
  return {zpe,free:zpe+thermal};
}
function finiteTable(headers,rows){
  return `<div class="labScroll"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function lineChart(series,axis,maxY=1){
  const grid=Array.from({length:5},(_,i)=>line(64,28+i*50,665,28+i*50,'#cad8cf',1)+
    txt(54,33+i*50,displayNumber(maxY*(4-i)/4),14,'end')+txt(64+i*150,250,displayNumber(axis*i/4),14)).join('');
  return svg(700,268,'Curves from zero to '+axis,grid+series.map(([values,color])=>
    `<polyline points="${values.map((v,i)=>`${64+600*i/(values.length-1)},${228-v/maxY*200}`).join(' ')}" fill="none" stroke="${color}" stroke-width="3"/>`).join(''));
}
const scienceTag=(kind,text)=>`<span class="scienceTag ${kind}">${text}</span>`;
const calculated=text=>scienceTag('predicted',text||'Calculated');
const scenario=text=>scienceTag('scenario',text||'Hypothetical');
const reported=text=>scienceTag('reported',text||'Reported');
const ranges=(id,label,min,max,value,step=1)=>`<label>${label} <output for="${id}">${value}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
function readRanges(){
  for(const range of page.querySelectorAll('#workArea input[type=range]')){
    const output=range.parentElement.querySelector('output');
    if(output)output.value=range.value;
  }
}
const labOptions=ids=>ids.map(id=>[id,molecularNames[id]]);
const labLink=(key,id)=>jump(studioTools[key][0],labHref(key,id));
const modeLink=(id,n)=>jump('Animate PM7 mode '+(n+1),`#molecules?id=${id}&mode=${n+1}`);
function downloadFile(name,data,type){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
