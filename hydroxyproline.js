const hypScans={pucker:'Ring pucker · χ₂',psi_exo:'Backbone ψ · exo',psi_endo:'Backbone ψ · endo',
  phi_exo:'Backbone φ · exo',phi_endo:'Backbone φ · endo'};
const hypFields={ff99SB:'ff99SB',ff14SB:'ff14SB',ff19SB:'ff19SB',C36m:'CHARMM36m',C36mGP:'CHARMM36mGP'};
const hypSign=n=>(n>0?'+':'')+n.toFixed(2);
const hypPercent=n=>(n*100).toFixed(1)+'%';
const hypSource=`https://github.com/${hypBench.repo}/tree/${hypBench.revision}`;

// Ace-Hyp-NMe, zero-based atom order of the archived xTB geometries.
function hypGeometry(){
  const atoms=hypBench.atoms;
  const bonds=[[0,4],[4,5,2],[4,6],[6,7],[6,16],[7,11],[11,14],[14,16],[14,19],[7,9],[9,10,2],[9,21],[21,23],
    [0,1],[0,2],[0,3],[7,8],[11,12],[11,13],[14,15],[16,17],[16,18],[19,20],[21,22],[23,24],[23,25],[23,26]];
  const colors=atoms.map((el,i)=>i===19?'#ffb84b':[7,11,14,16].includes(i)?'#68d9bb':atomStyle[el][1]);
  return {atoms,bonds:bonds.map(([a,b,n=1])=>[a,b,n]),colors,modes:[],highlights:[14,19],
    frame:hypBench.scans.pucker.points[10].xyz,xyz:[]};
}

function hypCurve(scan,ff,i){
  const {points,mm}=hypBench.scans[scan],selected=points[i];
  const series=[['DFT',points.map(p=>p.dft),'#106658'],[hypFields[ff],mm[ff],'#bd4e2e']];
  if(scan==='pucker')series.push(['DFT · water',points.map(p=>p.water),'#4663a5']);
  const values=series.flatMap(s=>s[1]),low=Math.floor(Math.min(0,...values)),high=Math.ceil(Math.max(...values));
  const x=p=>54+510*(p.angle-points[0].angle)/(points.at(-1).angle-points[0].angle);
  const y=n=>258-189*(n-low)/(high-low);
  const tick=Math.ceil((high-low)/5);
  let art=`<rect width="594" height="303" fill="#fffcf4" rx="12"/>`+
    txt(15,25,hypScans[scan]+' · kcal/mol',18,'start')+
    series.map(([label,,color],j)=>{
      const left=[16,132,370][j];
      return line(left,47,left+26,47,color,4)+txt(left+34,53,label,17,'start');
    }).join('');
  for(let n=Math.ceil(low/tick)*tick;n<=high;n+=tick)
    art+=line(54,y(n),564,y(n),n?'#dce3db':'#8ea59c',n?1:2)+txt(44,y(n)+6,n,17,'end');
  art+=line(x(selected),64,x(selected),265,'#c18123',2);
  for(const [,curve,color] of series){
    art+=`<polyline points="${points.map((p,j)=>x(p)+','+y(curve[j])).join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`;
    art+=points.map((p,j)=>dot(x(p),y(curve[j]),j===i?7:4,color)).join('');
  }
  points.forEach((p,j)=>{
    const a=j?(x(points[j-1])+x(p))/2:34,b=j+1<points.length?(x(p)+x(points[j+1]))/2:586;
    if(j===points.length-1||j%2===0&&j<points.length-2)art+=txt(x(p),288,p.angle+'°',17);
    art+=`<rect data-hyp-point="${j}" x="${a}" y="60" width="${b-a}" height="237" fill="transparent"><title>${p.angle}° · DFT ${p.dft.toFixed(2)} · ${hypFields[ff]} ${mm[ff][j].toFixed(2)}</title></rect>`;
  });
  return svg(594,303,'Relative energy by angle, '+hypScans[scan],art);
}

function hypLab(params){
  const {scans,dynamics,minima,sensitivity}=hypBench;
  let scan=labChoice(params,'scan',Object.keys(hypScans));
  let ff=labChoice(params,'ff',Object.keys(hypFields),'C36m');
  const start=()=>scans[scan].points.findIndex(p=>p.angle===({chi2:30,psi:-90,phi:-80})[scans[scan].xkey]);
  let i=+labChoice(params,'point',scans[scan].points.map((_,j)=>String(j)),String(start()));
  $('#workArea').innerHTML=`<div class="labControls">
    ${labSelect('hypScan','Scan',Object.entries(hypScans),scan)}
    ${labSelect('hypField','Force field',Object.entries(hypFields),ff)}
    <button id="hypWorst">Largest difference</button><button id="hypPsi">ψ exo at −90°</button>
    <button id="hypSave">Scan SVG ↓</button><button id="hypData">Data JSON ↓</button></div>
    <div class="twoLab hypPair">
      <div class="labStage"><div class="stageCaption"><small>Ace–(2S,4R)-Hyp–NMe</small><b id="hypPucker"></b></div>
        ${labCanvas('hypView','4-hydroxyproline with acetyl and N-methylamide caps')}
        <p id="hypAngles"></p><p>Gold · hydroxyl oxygen &nbsp; / &nbsp; Teal · ring carbons</p>
        <div class="labChips"><button id="hypH" aria-pressed="false">Hydrogens</button><button id="hypReset">Fit 3D</button></div></div>
      <div class="labPaper"><div id="hypCurve"></div>
        <div class="hypDial"><button id="hypBack" aria-label="Previous geometry">−</button>
          ${ranges('hypPoint','Angle',0,scans[scan].points.length-1,i)}
          <button id="hypNext" aria-label="Next geometry">+</button></div>
        <div id="hypNumbers" aria-live="polite"></div><small id="hypDetail"></small></div></div>
    <p class="labNote">Each point is a separate calculation, not a frame in a trajectory. The five-membered ring bends in two directions: χ₂ below zero is endo, above zero is exo. The gold rings mark C4 and its oxygen. Drag the molecule to rotate. Differences are calculated before rounding.</p>
    <div class="twoLab"><div class="labPaper">${calculated('Explicit water · 300 K')}
      <h3>How often is the ring endo?</h3>
      <p>Choose a row to change the force field on the curve. Bars show the fraction of simulated time in the endo state.</p>
      <div id="hypMD"></div><p id="hypRuns"></p>
      <small>OpenMM 8.6.1 · 2 × 20 ns per field. Seeds 1 and 2 used exo and endo input structures, respectively. The pucker can change during equilibration. First 1 ns discarded per run. CHARMM36m and GP sampled just 6 and 10 transitions respectively. Treat both estimates as uncertain.</small>
      <p>${reported('Different system · NMR')} A collagen-like triple helix at 310.15 K gave <b>6% endo for Hyp</b> and 58% for Pro. This is not an experimental target for the capped molecule above. ${cite(['26220399','40534127'])}</p>
    </div><div class="labPaper">${calculated('Electronic energies · kcal/mol')}
      <h3>Does the preferred shape change?</h3>
      <p>At ψ = 150°, endo minus exo is <b>${hypSign(minima.gas)}</b> in vacuum and <b>${hypSign(minima.water)}</b> in continuum water. Negative values favor endo. Even the gas-phase result varies by method.</p>
      ${finiteTable(['Gas method','Endo − exo'],Object.entries(sensitivity).map(([name,row])=>[name,hypSign(row.endo_minus_exo)]))}
      <p>These are single points on two reference geometries with the ring free to relax at the xTB stage. They are not the lowest points picked from the restrained scan or free energies from time spent in each state.</p>
      <small>PySCF · B3LYP-D3(BJ)/def2-SVP for the curves, fixed GFN2-xTB geometries. Energy zero is the exo reference (index 0) for each method. Blue: ddCOSMO water only on the χ₂ scan. All force-field errors use gas-phase DFT.</small>
      <div class="labChips">${outbound(hypSource,'Benchmark · '+hypBench.revision.slice(0,8))}${outbound(hypSource+'/dft-continuation/results','DFT tables')}${outbound(hypSource+'/md-pucker/results','MD tables')}</div>
    </div></div>
    <div class="labPaper"><small>Residue chemistry · +${elementMass.O.toFixed(6)} Da</small>
      <h3>One oxygen, several explanations</h3>
      <p>Normal collagen maturation commonly makes ${linkTo('hyp4','4-Hyp')}. ${linkTo('hyp3','3-Hyp')} has the same mass but a different hydroxyl position. Neither the curve nor the population above describes 3-Hyp. ${linkTo('hypox','Nonenzymatic hydroxylation')} has also been demonstrated in a model system. A mass shift alone does not establish damage. ${cite(['19940144','6256661'])}</p>
      <p>For comparison, synthetic 4-fluoroproline analogues can favor different positions in a collagen repeat depending on stereochemistry. Combining two individually favorable substitutions did not give a stable triple helix in the tested homotrimer. ${cite(['16277536'])}</p>
      <div class="labChips">${['hyl3','hyl4','hyl','hyasn','hyasp','hyarg','hyhis','hyleu'].map(k=>linkTo(k)).join('')}</div>
      <div class="labChips">${jump('Human Hyp sites',labHref('proteome')+'&view=sites&chem=hydroxylation&aa=P')}
        ${jump('Collagen I · Pro986',labHref('proteome','P02452')+'&pos=1164')}${jump('Compare isomers by MS',labHref('ms','hyp3'))}
        ${jump('All hydroxylation sites',labHref('proteome')+'&view=sites&chem=hydroxylation')}${labLink('architecture')}</div></div>`;
  const view=moleculeView($('#hypView')),model=hypGeometry(),slider=$('#hypPoint');
  const showH=()=>view.options('ball',$('#hypH').getAttribute('aria-pressed')==='true',false,false);
  function render(){
    const {points,mm,rmse}=scans[scan],p=points[i],field=hypFields[ff];
    $('#hypScan').value=scan;$('#hypField').value=ff;
    slider.max=points.length-1;slider.value=i;
    slider.setAttribute('aria-valuetext',p.angle+' degrees');
    $('#hypBack').disabled=!i;$('#hypNext').disabled=i===points.length-1;
    $('output[for="hypPoint"]').value=p.angle+'°';
    $('#hypPucker').textContent=Math.abs(p.chi2)<.001?'χ₂ = 0°':p.chi2<0?'Endo':'Exo';
    $('#hypAngles').textContent=`χ₂ ${p.chi2.toFixed(1)}°   /   φ ${p.phi.toFixed(1)}°   /   ψ ${p.psi.toFixed(1)}°`.replace(/-0\.0°/g,'0.0°');
    // Keep the same camera while stepping between geometries in the common input frame.
    model.xyz.splice(0,model.xyz.length,...p.xyz);
    view.load(model,true);showH();
    $('#hypCurve').innerHTML=hypCurve(scan,ff,i);
    const delta=mm[ff][i]-p.dft;
    $('#hypNumbers').innerHTML=[['Gas DFT',p.dft],[ff,mm[ff][i]],['MM − DFT',delta]].map(([k,n])=>
      `<div><small>${k}</small><b>${hypSign(n)}</b></div>`).join('');
    $('#hypDetail').textContent=`kcal/mol · ${p.water!=null?'Water DFT '+hypSign(p.water)+' · ':''}${points.length}-point gas RMSE ${rmse[ff].toFixed(2)} · #${p.index} ${p.source==='new'?'continuation':'original'}`;
    for(const el of document.querySelectorAll('#hypMD button'))el.setAttribute('aria-pressed',el.dataset.ff===ff);
    const d=dynamics[ff],{dipeptide_seed1:first,dipeptide_endo_seed2:second}=d.runs;
    $('#hypRuns').textContent=`${field} · ${first.water.toUpperCase()} · ${d.n_transitions} transitions in ${d.ns_analysed} ns. Endo fractions: seed 1, ${hypPercent(first.endo)}; seed 2, ${hypPercent(second.endo)}.`;
    rememberLab('hyp',{scan,ff,point:i});
  }
  $('#hypMD').innerHTML=Object.entries(dynamics).map(([k,d])=>`<button data-ff="${k}"><span>${hypFields[k]}</span><i><b style="width:${100*d.endo}%"></b></i><strong>${hypPercent(d.endo)}</strong></button>`).join('');
  $('#hypMD').onclick=e=>{
    const row=e.target.closest('button[data-ff]');
    if(row){ff=row.dataset.ff;render();}
  };
  $('#hypScan').onchange=e=>{scan=e.target.value;i=start();render();};
  $('#hypField').onchange=e=>{ff=e.target.value;render();};
  $('#hypCurve').onclick=e=>{
    const hit=e.target.closest('[data-hyp-point]');
    if(hit){i=+hit.dataset.hypPoint;render();}
  };
  slider.oninput=()=>{i=+slider.value;render();};
  $('#hypNext').onclick=()=>{i++;render();};
  $('#hypBack').onclick=()=>{i--;render();};
  $('#hypWorst').onclick=()=>{
    const {points,mm}=scans[scan],errors=points.map((p,j)=>Math.abs(mm[ff][j]-p.dft));
    i=errors.indexOf(Math.max(...errors));render();
  };
  $('#hypPsi').onclick=()=>{scan='psi_exo';ff='C36m';i=start();render();};
  $('#hypH').onclick=e=>{
    const btn=e.currentTarget;
    btn.setAttribute('aria-pressed',btn.getAttribute('aria-pressed')!=='true');showH();
  };
  $('#hypReset').onclick=()=>view.reset();
  const meta=()=>({source:hypSource,scan,ff,point:i,units:'degrees, angstrom, kcal/mol. Zero-based atom and point indices.',
    method:'Ace-4-Hyp-NMe. GFN2-xTB geometries, B3LYP-D3(BJ)/def2-SVP single points relative to exo #0. Gas MM minus gas DFT. Water DFT: ddCOSMO.'});
  $('#hypSave').onclick=()=>figureFile('4-hyp-'+scan,$('#hypCurve svg'),{...meta(),atoms:model.atoms,...scans[scan]});
  $('#hypData').onclick=()=>downloadFile('4-hyp-benchmark.json',JSON.stringify({...meta(),...hypBench}),'application/json');
  render();
  return ()=>view.dispose();
}
