// Published table order is significant. A numbers are the authors' IDs;
// H numbers are local row handles for the review. Keep each mass convention.
const bloodTables={
  alb:{title:'Albumin · T3',ref:'27684351',table:'Table 1',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5555296/',
    notes:'Plasma validation samples. Concentrations are approximate pmol/mg HSA, not occupancy. Mass is the authors’ addition to T3 (Cys–S⁻), not a neutral peptide shift. A8 is a 6+ dimer; the other signals are 3+.',
    features:[
      [27.74,796.43069,-45.9899,1.31,'Cys34 → Gly'],
      [28.90,800.43140,-33.9878,.227,'Cys34 → dehydroalanine'],
      [27.55,805.76389,-17.9903,.236,'Cys34 → oxoalanine'],
      [28.01,808.73050,-9.0905,3.85,'Not Cys34'],
      [28.38,810.45390,-3.9203,5.71,'Not Cys34'],
      [26.56,811.76052,-.0004,13.5,'Labile feature'],
      [27.90,811.76066,0,211,'Unmodified T3'],
      [30.37,811.42490,2431.2483,7.07,'T3 dimer'],
      [27.32,816.41996,13.9779,11.5,'Cys34–Gln link'],
      [28.93,816.43214,15.0224,1.40,'Methylation outside Cys34'],
      [28.46,820.09202,26.0020,1.33,'Cyanide'],
      [27.35,822.42369,32.9970,9.96,'Sulfinic acid'],
      [27.17,823.39710,35.9173,.099,'Not Cys34'],
      [27.89,826.43575,45.0332,2.33,'Ethylene oxide'],
      [27.69,827.75501,48.9910,2.51,'Sulfonic acid'],
      [27.37,829.12640,53.1052,1.01,'Not Cys34'],
      [28.68,829.39790,53.9197,.876,'Not Cys34'],
      [28.92,829.43689,54.0366,1.32,'Acrylonitrile'],
      [27.25,829.75070,54.9781,.592,'A12 + Na'],
      [27.48,830.76845,58.0313,15,'Methyl isocyanate'],
      [28.93,835.10757,71.0487,1.87,'Methyl vinyl ketone'],
      [27.77,841.42510,90.0013,3.23,'S-mercaptoacetamide'],
      [28.33,841.75308,90.9852,2.74,'S-mercaptoacetic acid'],
      [27.37,845.42509,102.0012,10.9,'S-Cys (−H₂O)'],
      [29.39,847.10889,107.0526,.793,'Unknown','C7H7O'],
      [27.36,847.76685,109.0265,.259,'Unknown'],
      [28.39,849.06977,112.9353,.944,'Unknown','HO3S2'],
      [28.35,850.09820,116.0206,1.016,'S-hCys (−H₂O)'],
      [26.70,851.42890,120.0127,2470,'S-Cys'],
      [27.77,851.75702,120.9970,17.9,'S-Cys (NH₂ → OH)'],
      [27.76,853.78457,127.0797,1.30,'Unknown'],
      [26.72,856.10035,134.0270,17.9,'S-hCys'],
      [27.10,856.10011,134.0263,69.1,'S-hCys'],
      [27.73,857.09988,137.0256,2.52,'Unknown','C4H9O3S'],
      [26.45,858.75406,141.9881,7.02,'A29 + Na'],
      [26.53,862.09027,151.9968,11.3,'Not Cys34'],
      [26.60,864.07784,157.9595,1.98,'A29 + K'],
      [27.21,864.43218,159.0225,2.36,'S-Cys-Gly (−H₂O)'],
      [27.68,865.43144,162.0203,.660,'S-(N-acetyl)Cys'],
      [26.20,870.43575,177.0332,217,'S-Cys-Gly'],
      [26.74,872.73090,183.9187,.630,'Not Cys34'],
      [26.71,894.44253,249.0536,8.77,'S-γ-Gln-Cys'],
      [26.38,913.44937,306.0741,9.46,'S-glutathione']
    ].map(([minutes,mz,added,pmolPerMg,label,proposedComposition],i)=>({
      id:'A'+(i+1),minutes,mz,added,pmolPerMg,label,proposedComposition,charge:i===7?6:3,
      standard:[7,8,9,12,15,29,32,33,40,43].includes(i+1),
      unresolved:['Unknown','Not Cys34','Labile feature'].includes(label)
    }))},
  hb:{title:'Hemoglobin · Val',ref:'30857166',table:'Table 4',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6473736/',
    notes:'Review of N-terminal valine derivatives. The measured ion is the detached FTH derivative [M+H]⁺. Added mass is nominal Da on Val–NH, not an exact neutral shift. H numbers indicate table order, not site or chain assignments.',
    features:[
      [16.6,503.1,15,'Methylation'],[17.9,517.1,29,'Ethylation'],
      [12.3,519.1,31,'Unknown'],[15.7,519.1,31,'Unknown'],
      [14.1,533.1,45,'Ethylene oxide'],[18,542.1,54,'Acrylonitrile'],
      [14.2,547.1,59,'Carboxymethylation / glyoxal'],[16.6,559.1,71,'Methyl vinyl ketone'],
      [12.9,560.1,72,'Acrylamide'],[14.5,561.1,73,'Acrylic acid / carboxyethylation'],
      [12.6,561.1,73,'Methylglyoxal'],[12.4,563.1,75,'Glycidol'],[18.1,573.1,85,'Ethyl vinyl ketone'],
      [12.2,576.1,88,'Glycidamide'],[13,577.1,89,'Unknown'],[11.3,593.1,105,'Unknown'],
      [15.1,595.1,107,'Unknown'],[17,595.1,107,'4-Hydroxybenzyl'],[22.2,615.1,127,'1-Octen-3-one'],
      [14.8,617.1,129,'Unknown'],[13.9,625.1,137,'Unknown'],[15.2,631.1,143,'Unknown'],
      [11.2,651.1,163,'Unknown'],[16.4,659.1,171,'Unknown'],[11.2,686.1,198,'Unknown']
    ].map(([minutes,mz,added,label],i)=>({id:'H'+(i+1),minutes,mz,added,label,charge:1,unresolved:label==='Unknown'}))}
};

function bloodPlot(table,visible,selected){
  const all=table.features;
  const bounds=k=>[Math.floor(Math.min(...all.map(f=>f[k]))),Math.ceil(Math.max(...all.map(f=>f[k])))];
  const [lo,hi]=bounds('mz'),[a,b]=bounds('minutes');
  const x=f=>70+464*(f.mz-lo)/(hi-lo),y=f=>292-250*(f.minutes-a)/(b-a);
  let body=txt(14,19,'Retention / min',16,'start')+txt(534,350,'Observed m/z',17,'end');
  for(let j=0;j<=4;j++){
    const u=70+j*116,v=292-j*62.5;
    body+=line(u,42,u,292,'#53726b',1)+line(70,v,534,v,'#53726b',1)+
      txt(u,319,+(lo+(hi-lo)*j/4).toFixed(1),16)+txt(54,v+5,+(a+(b-a)*j/4).toFixed(2),16,'end');
  }
  for(const f of [...visible.filter(f=>f!==selected),selected]){
    const r=f===selected?9:6;
    body+=`<g data-feature="${f.id}" style="cursor:pointer"><title>${f.id}: ${f.label}, ${f.mz} m/z at ${f.minutes} min</title>
      ${dot(x(f),y(f),r,f.unresolved?'#ffb854':'#73daca')}${f===selected?`<circle cx="${x(f)}" cy="${y(f)}" r="14" stroke="#fff" stroke-width="2" fill="none"/>`:''}</g>`;
  }
  return svg(570,360,table.title+' reported features, m/z by retention time',body);
}
function featureLab(params,save){
  const start=labChoice(params,'carrier',['alb','hb']);
  $('#lifeBody').innerHTML=`<div class="labControls">
    ${labSelect('bloodSet','Published dataset',Object.entries(bloodTables).map(([k,d])=>[k,d.title]),start)}
    ${labSelect('bloodFilter','Show',[['all','Every row'],['unknown','Unresolved only']],labChoice(params,'show',['all','unknown']))}
    ${labSelect('bloodID','Signal',[])}
    <button id="bloodExample">Two peaks at 519.1</button><button id="bloodSave">Export visible ↓</button></div>
    <div class="lifeSplit"><div class="labStage"><div class="stageCaption"><small>Measured features</small><b id="bloodCount"></b></div>
      <div id="bloodPlot"></div><p>Gold · unresolved in source &nbsp; / &nbsp; Mint · annotated or control</p></div>
      <div class="labPaper" id="bloodRead" aria-live="polite"></div></div>
    <p class="labNote">Each dot is a table entry, not an individual person. Retention time depends on the assay. An annotation is not proof of a unique exposure, and an unresolved feature may have been identified since publication.</p>`;
  const dataset=$('#bloodSet'),filter=$('#bloodFilter'),select=$('#bloodID');
  let visible;
  function inspect(){
    const carrier=dataset.value,t=bloodTables[carrier],alb=carrier==='alb';
    const f=visible.find(x=>x.id===select.value);
    const twins=visible.filter(x=>x!==f&&x.mz===f.mz);
    $('#bloodPlot').innerHTML=bloodPlot(t,visible,f);
    $('#bloodRead').innerHTML=`<small>${f.id} / ${f.unresolved?'Unresolved in this table':f.standard?'Matched standard':'Table annotation'}</small>
      <h3>${f.label}</h3><div class="lifeMotif">${f.mz.toFixed(alb?5:1)} m/z · ${f.minutes.toFixed(2)} min</div>
      <p>${f.charge}+ ion · ${f.added.toFixed(alb?4:0)} Da reported addition${alb?` · ≈ ${f.pmolPerMg} pmol/mg HSA`:''}.</p>
      ${f.proposedComposition?`<p>Proposed composition: ${f.proposedComposition}. This is not a structure.</p>`:''}
      ${twins.map(o=>`<button class="text" data-feature="${o.id}">Same reported m/z: ${o.id} at ${o.minutes} min · ${Math.abs(f.minutes-o.minutes).toFixed(1)} min apart ↗</button>`).join('')}
      <p>${t.notes} ${outbound(t.url,t.table)} ${cite([t.ref])}</p>
      <div class="labChips">${jump('Carrier history',lifeURL('recorders',{carrier}))}
      ${alb&&f.charge===3&&f.id!=='A7'?jump('Test neutral difference',labHref('unknown')+'&delta='+((f.mz-t.features[6].mz)*3).toFixed(5)):''}</div>
      ${alb&&f.charge===3&&f.id!=='A7'?'<small>Neutral comparison uses 3 × (observed m/z − A7 m/z), assuming the same charge and ion type. Not a structure assignment.</small>':''}`;
    save({carrier,show:filter.value,id:f.id});
  }
  function draw(id){
    const t=bloodTables[dataset.value];
    visible=t.features.filter(f=>filter.value==='all'||f.unresolved);
    select.innerHTML=visible.map(f=>`<option value="${f.id}">${f.id} · ${f.mz} / ${f.minutes} min</option>`).join('');
    select.value=(visible.find(f=>f.id===id)||visible.find(f=>f.label==='Unknown')).id;
    $('#bloodCount').textContent=`${visible.filter(f=>f.unresolved).length} unresolved / ${visible.length} shown`;
    inspect();
  }
  $('#bloodExample').onclick=()=>{dataset.value='hb';filter.value='unknown';draw('H3');};
  $('#bloodPlot').onclick=$('#bloodRead').onclick=e=>{
    const target=e.target.closest('[data-feature]');
    if(target){select.value=target.dataset.feature;inspect();}
  };
  dataset.onchange=()=>draw();filter.onchange=()=>draw(select.value);select.onchange=inspect;
  $('#bloodSave').onclick=()=>{
    const {features,...source}=bloodTables[dataset.value];
    lifeExport('blood-features',{...source,selected:select.value,features:visible},[source.ref]);
  };
  draw(params.get('id'));
}
