// Synthetic formaldehyde in ORCA block layout, not an electronic calculation.
// A mass-proportional Cartesian restraint plus a single C=O spring gives
// five equal projected frequencies and one analytically known stretch.
export function forceFixture(k=.5){
  const atoms=['O 16 -1.14 0 0','C 12 1.14 0 0','H 1 2.21 1.76 0','H 1 2.21 -1.76 0'];
  const lines=['$orca_hessian_file','','$hessian','12'];
  for(let first=0;first<12;first+=5){
    const cols=Array.from({length:Math.min(5,12-first)},(_,i)=>i+first);
    lines.push(cols.join(' '));
    for(let i=0;i<12;i++){
      lines.push([i,...cols.map(j=>{
        const base=i===j?0.02*[16,12,1,1][Math.floor(i/3)]:0;
        const stretch=[0,3].includes(i)&&[0,3].includes(j)?(i===j?k:-k):0;
        return (base+stretch).toExponential(10).replace('e','D');
      })].join('  '));
    }
  }
  return [...lines,'','# Geometry in bohr','$atoms','4',...atoms,'$end'].join('\r\n');
}
