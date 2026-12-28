const studyChoices={
  16:['What is present when DJ-1 acts?',[
    ['Free methylglyoxal','Prevention','Less available MGO can lower subsequent glycation without removing a single stable mark.','graph','hemithio'],
    ['A pre-existing stable AGE','Erasure not shown','The tested stable protein and peptide products were not removed. A smaller endpoint signal with enzyme present throughout is not the same test.','repair','mgh1'],
    ['A labile lysine product','A different substrate','The later DJ-1 / SIRT2 study concerns lysine-derived intermediates. It does not demonstrate general cleavage of mature AGEs.','evidence','hemithio']]],
  20:['Which sample gave the signal?',[
    ['Acid hydrolysate','FFI can arise during workup','A fluorescent hydrolysate product does not establish an intact protein bridge. Compare the preparation history, not just the final spectrum.','graph','ffi'],
    ['Intact protein','An unresolved structure','One mass increment can fit different bond patterns. Intact mass alone cannot prove which residues are joined.','unknown','midal']]],
  23:['Which evidence is available?',[
    ['A +144 Da peak','No unique precursor','A single Arg product and an Arg–Arg bridge can have the same neutral mass shift.','unknown','thp'],
    ['Product progression','A precursor pool','The study connects the +144 pool to argpyrimidine (+80). It does not assign every +144 species to THP.','secondary','apy'],
    ['One-carbon coproduct','Formate rather than CO₂','The neutral difference is consistent with formic acid plus water. That mass balance alone would not have identified the released species.','graph','apy']]],
  24:['What has been localized?',[
    ['Only +58.005479 Da','Several structures remain','Arg and Lys products can share this increment. The neutral mass cannot decide the residue or the connectivity.','unknown','ghdh'],
    ['Arginine','GH-DH or CMA?','Localizing the increment to Arg still leaves a cyclic diol and an open-chain alternative. The preprint favors GH-DH in its models.','evidence','ghdh'],
    ['Lysine','A separate assignment','CML and GALA are isobaric. The preprint also flags reductive sample preparation as a possible contributor, not a refutation of tissue CML.','unknown','cml']]]
};
function dialPlot(hour,selected){
  const col=hour===24?1:2;
  return svg(570,222,'Reported unmodified intact ubiquitin percentages',scheckData.dial.rows.map((r,i)=>{
    const y=46+58*i;
    return txt(65,y+5,r[0],16,'end')+line(82,y,502,y,'#dce6dc',19)+line(82,y,82+4.2*r[col],y,i===selected?'#b45028':'#167466',19)+
      txt(562,y+5,r[col].toFixed(1)+'%',15,'end');
  }).join('')+txt(292,205,`Unmodified · ${hour} h · 0–100% of intact protein`,15));
}
function studyDial(){
  const {rows,source}=scheckData.dial;
  $('#studyPanel').innerHTML=`<div class="labSplit"><div class="labPaper">
    <div class="labControls">${labSelect('dialVariant','Ubiquitin',rows.map(([k],i)=>[i,k]),1)}
    ${labSelect('dialTime','Intact readout',[[24,'24 hours'],[48,'48 hours']],24)}</div>
    <div id="dialGraph" class="scienceFigure"></div><p id="dialResult"></p>
    <small>${source}. The intact LC-MS signal counts remaining unmodified protein, not occupancy at a particular arginine.</small></div>
    <div class="labPaper" id="dialSite"></div></div>`;
  function update(){
    const hour=+$('#dialTime').value,col=hour===24?1:2,i=+$('#dialVariant').value,row=rows[i],delta=row[col]-rows[0][col];
    $('#dialGraph').innerHTML=dialPlot(hour,i);
    $('#dialResult').textContent=`${row[0]}: ${row[col].toFixed(1)}% unmodified. `+(i?`${Math.abs(delta).toFixed(1)} percentage points ${delta>0?'above':'below'} WT.`:'Wild-type reference.');
    $('#dialSite').innerHTML=`${reported('R42 · 24 h only')}<h3>Among the R42 products</h3>`+
      finiteTable(['Mass','Share (%)','Check identity'],row.slice(3).map(([v,e],j)=>['+'+[54,72,144][j],`${v.toFixed(1)} ± ${e.toFixed(1)}`,
        jump('Isobars',labHref('unknown',['mgh1','mgdh','thp'][j]))]))+
      `<small>Reported ± values. The three bins may not sum to 100% after rounding. ${hour===48?'No 48 h site distribution is inferred.':''}</small>
      <p>R54 served as a site comparison. These variants changed R42 glycation without a corresponding loss of chain formation in the reported in vitro assay.</p>
      ${jump('See WT Arg42 in 3D',labHref('protein','1UBQ')+'&site=42')}`;
  }
  $('#dialVariant').onchange=$('#dialTime').onchange=update;update();
}
function studyPeptide(){
  const {rows,source}=scheckData.peptide;
  $('#studyPanel').innerHTML=`<div class="labPaper"><h3>One sequence, two clocks · Ac–LESRHYA</h3>
    <div class="labControls">${labSelect('peptideClock','Series',[['Continuous','Continuous exposure'],['After dilution','After dilution']],'Continuous')}
    <div id="peptideTimes"></div></div><div id="peptideReport"></div>
    <small>${source}. LC-MS percentages as reported, not absolute concentrations. Blank cells are unreported here, not zeros.</small></div>`;
  function show(){
    const series=$('#peptideClock').value,selected=rows.filter(r=>r[0]===series),times=[...new Set(selected.map(r=>r[1]))];
    $('#peptideTimes').innerHTML=labSelect('studyHour','Reported snapshot',times.map(t=>[t,t+' h']),times[0]);
    function snapshot(){
      const h=+$('#studyHour').value;
      $('#peptideReport').innerHTML=`<p>${series==='Continuous'?'Hours from first exposure.':'Hours after dilution, following 3 h of exposure. This is not the continuous series.'}</p>`+
        finiteTable(['Product','Nominal shift','Modified (%)','Challenge the assignment'],['mgdh','mgh1','pool'].map(k=>{
          const r=selected.find(a=>a[1]===h&&a[2]===k),id=k==='pool'?'thp':k;
          return [k==='pool'?'Unresolved pool':linkTo(k),'+'+Math.round(shifts.find(s=>s.id===id).da),
            !r?'—':r[5]?'&lt;'+r[3]:r[3]+' ± '+r[4],labLink('unknown',id)];
        }))+`<p>A boronic acid probe supported the early +72 diol assignment. NMR supported MG-H1 at +54. Later +72 material can have different connectivity. ${linkTo('cea')}</p>`;
    }
    $('#studyHour').onchange=snapshot;snapshot();
  }
  $('#peptideClock').onchange=show;show();
}
function studyBridge(){
  const b=scheckData.bridge;
  $('#studyPanel').innerHTML=`<div class="twoLab"><div class="labPaper">${reported('Peptide 3 · LC-MS')}
    <h3>Two denominators</h3>${finiteTable(['System','Time','Reported %'],b.rows.map(([s,h,v,e])=>[s,h+' h',v+' ± '+e]))}
    <p>The first two values track the bridge in the reaction mixture. The third tracks survival of an already purified bridge. They are not successive samples of one curve.</p>
    <small>${b.source}</small></div><div class="labPaper">${scenario('Exponential comparison only')}
    ${ranges('bridgeDay','Days after isolation',0,10,4,.25)}<div id="survivalRead"></div>
    <small>Uses the authors’ approximate 3.3-day half-life. A half-life alone does not establish first-order loss, functional repair or persistence in cells.</small></div></div>`;
  $('#bridgeDay').oninput=()=>{
    readRanges();
    const t=+$('#bridgeDay').value,f=x=>2**(-x/b.reportedHalfDays);
    $('#survivalRead').innerHTML=`<h2>${percent(f(t))} remaining</h2>`+
      svg(530,175,'Hypothetical decay and observed day four survival',
        line(30,135,500,135,'#849d91',1)+`<polyline fill="none" stroke="#14665b" stroke-width="3" points="${Array.from({length:101},(_,i)=>`${30+4.7*i},${135-110*f(i/10)}`).join(' ')}"/>`+
        dot(30+t*47,135-110*f(t),6,'#14665b')+dot(218,135-1.1*b.rows[2][2],6,'#b45028')+txt(265,159,'Days 0–10 · rust: observed at day 4',15));
  };
  $('#bridgeDay').oninput();
}
function studySite(){
  const p=pockets['1UBQ'],sites=p.sites.filter(s=>s.res==='ARG');
  $('#studyPanel').innerHTML=`<div class="labSplit"><div class="labStage"><div class="stageCaption"><small>1UBQ · WT reference</small><b>Ubiquitin</b></div>
    ${labCanvas('studyView','Wild-type ubiquitin trace')}</div><div class="labPaper">${calculated('Structural context · not a rate')}
    ${labSelect('studySite','Arginine',sites.map(s=>[s.seq,'Arg'+s.seq]),42)}<div id="studyArea"></div></div></div>`;
  const view=moleculeView($('#studyView'));
  $('#studySite').onchange=()=>{
    const s=sites.find(s=>s.seq===+$('#studySite').value);
    view.load(proteinModel(p,s,true));
    $('#studyArea').innerHTML=`<h2>${s.area.toFixed(2)} Å²</h2><p>Estimated accessible area at CZ, not the whole side chain. This later ubiquitin example illustrates why a single exposure value does not predict a product. It is not a reconstruction of the 2018 panel.</p>
      ${jump('Atomic neighborhood',labHref('protein','1UBQ')+'&site='+s.seq)} ${jump('Compare the 2025 study',labHref('scheck','21'))} ${cite(['40827554'])}`;
  };
  $('#studySite').onchange();return ()=>view.dispose();
}
function scheckLab(params){
  const n=+labChoice(params,'id',stories.map(s=>String(s[0])),'21');
  const [,title,text,id,extra]=stories.find(s=>s[0]===n),ref=lab[n-1];
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('studyPick','Glycation study',stories.map(([i,name])=>[i,refs[lab[i-1]].year+' · '+name]),n)}
    ${jump('All 27 publications','#scheck')}<button id="studyDownload">Three datasets ↓</button></div>
    <div class="labChips">${n===24?scenario('Preprint · provisional'):n===20?reported('Review'):reported('Published study')} ${linkTo(id)}
    ${labLink('graph',id)} ${labLink('evidence',id)} ${shifts.some(s=>s.id===id)?labLink('unknown',id):''}</div>
    <div id="studyPanel"></div><h3>${title}</h3><p>${text} ${cite([ref,...(extra?extra.split(' '):[])])}</p>${formatted(refs[ref])}`;
  $('#studyPick').onchange=e=>labGo('scheck',e.target.value);
  $('#studyDownload').onclick=()=>downloadFile('scheck-observations.json',JSON.stringify({
    schema:graphSchema,scheckData,sources:Object.values(scheckData).map(d=>refs[d.ref])
  }),'application/json');
  const special={11:studySite,14:studyPeptide,21:studyDial,25:studyBridge}[n];
  if(special)return special();
  const [question,choices]=studyChoices[n];
  $('#studyPanel').innerHTML=`<div class="labPaper"><h2>${question}</h2><div class="flowLine">
    ${choices.map(([label],i)=>`<button data-reading="${i}">${label}</button>`).join('')}</div><div id="studyFinding"></div></div>`;
  function read(i){
    const [,heading,note,tool,key]=choices[i];
    for(const b of page.querySelectorAll('[data-reading]'))b.setAttribute('aria-pressed',+b.dataset.reading===i);
    $('#studyFinding').innerHTML=`<h3>${heading}</h3><p>${note}</p>${labLink(tool,key)} ${cite([ref,...(n===16?['41414978']:n===20?['6585821']:[])])}`;
  }
  $('#studyPanel').onclick=e=>{if(e.target.hasAttribute('data-reading'))read(+e.target.dataset.reading);};
  read(0);
}
