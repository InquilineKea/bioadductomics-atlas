// Each row names an exposure context, not a unique attribution from a marker.
const exposureGroups=[
  ['Air & diet','Ethylene oxide','hbv','hb','H5'],
  ['Air & diet','Acrylamide','aa','hb','H9'],
  ['Air & diet','Aromatic amines','arylamine'],
  ['Air & diet','Benzene or styrene','albumin','alb'],
  ['Air & diet','Smoke extract','crotonma','alb'],
  ['Air & diet','Acrolein · environmental or endogenous','acrolein'],
  ['Air & diet','Acrolein · albumin amines','acrma'],
  ['Medicines','Diclofenac','diclo'],
  ['Medicines','Benoxaprofen','benox'],
  ['Medicines','Mefenamic acid','mefamp'],
  ['Medicines','Acetaminophen','napqi'],
  ['Medicines','Aspirin','aspirin'],
  ['Medicines','Cannabidiol aerosol study','cbd'],
  ['Lipid oxidation','Peroxidized lipids','hnec','alb'],
  ['Lipid oxidation','Ketoaldehydes','one'],
  ['Lipid oxidation','Lipid-derived dialdehydes','mda'],
  ['Lipid oxidation','Oxidized phospholipids','koda'],
  ['Lipid oxidation','Nitrated fatty acids','nitrolipid','alb'],
  ['Lipid oxidation','Arachidonate oxidation','isolg'],
  ['Metabolism','Circulating glucose','hba1c','hb'],
  ['Metabolism','Dicarbonyl stress','mgdh'],
  ['Metabolism','Dopamine metabolism','dopal'],
  ['Metabolism','Fumarate accumulation','succination'],
  ['Metabolism','Itaconate metabolism','ita'],
  ['Metabolism','Inflammatory oxidation','cmlmpo'],
  ['Metabolism','Retinal photochemistry','a2e']
].map(([group,source,id,carrier,feature])=>({group,source,id,carrier,feature}));
function exposureCases(){
  return exposureGroups.map(c=>({...c,record:byId(c.id)}));
}
function exposureLab(params,save){
  const cases=exposureCases(),options=k=>[['','All'],...[...new Set(cases.map(k))].map(v=>[v,v])];
  const groups=options(c=>c.group),grades=options(c=>c.record.level);
  const start=labChoice(params,'id',cases.map(c=>c.id));
  $('#lifeBody').innerHTML=`<div class="labControls">${labSelect('exSource','Source family',groups,labChoice(params,'group',groups.map(r=>r[0])))}
    ${labSelect('exGrade','Evidence',grades,labChoice(params,'grade',grades.map(r=>r[0])))}
    <button id="exClear">Show all</button><button id="exSave">Export routes ↓</button></div>
    <div class="lifeSplit"><div class="labStage"><div class="stageCaption"><small>Exposure context</small><b id="exCount"></b></div>
      <div id="exList" class="lifePaths"></div></div><div class="labPaper" id="exRead"></div></div>
    <p class="labNote">A shared electrophile can originate inside or outside the body. These records describe selected routes, not measurements of an individual’s exposure or risk.</p>`;
  const group=$('#exSource'),grade=$('#exGrade');
  let hits;
  function inspect(id){
    const c=hits.find(x=>x.id===id)||hits[0],r=c?.record;
    for(const b of document.querySelectorAll('#exList button'))b.setAttribute('aria-pressed',b.dataset.ex===r?.id);
    $('#exRead').innerHTML=c?`<small>${c.group} · ${r.level}</small><h3>${c.source}</h3><div class="lifeMotif">${r.driver}<br>↓<br>${r.motif}</div>
      <p>${r.text} ${cite(r.refs)}</p><div class="labChips">${linkTo(c.id)}
      ${c.carrier?jump(bloodTables[c.carrier].title,lifeURL('recorders',{carrier:c.carrier})):''}
      ${c.feature?jump('Published peak '+c.feature,lifeURL('dark',{carrier:c.carrier,id:c.feature})):''}
      ${pathways.filter(p=>p.links.includes(c.id)).map(p=>jump(p.name+' network',labHref('network',p.id))).join('')}</div>`:
      '<p>No route in this selection. This is a coverage gap, not evidence against a reaction.</p>';
    save({id:c?.id,group:group.value,grade:grade.value});
  }
  function draw(){
    hits=cases.filter(c=>(!group.value||group.value===c.group)&&(!grade.value||grade.value===c.record.level));
    $('#exCount').textContent=hits.length+' routes';
    $('#exList').innerHTML=hits.map(c=>`<button data-ex="${c.id}"><small>${c.record.level}</small><span>${c.source} <i>→</i> ${c.record.name}</span></button>`).join('');
    $('#exSave').disabled=!hits.length;
    inspect(start);
    $('#exList [aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  }
  group.onchange=grade.onchange=draw;
  $('#exList').onclick=e=>{const b=e.target.closest('button');if(b)inspect(b.dataset.ex);};
  $('#exClear').onclick=()=>{group.value=grade.value='';draw();};
  $('#exSave').onclick=()=>lifeExport('exposome',{routes:hits},hits.flatMap(c=>c.record.refs));
  draw();
}

const bloodCarriers={
  alb:{id:'P02768',pos:58,pdb:'1AO6',author:34,site:'Albumin Cys34',start:45,end:65,
    targets:['sscy','crphsa','hnec','nitrolipid','so2','so3','ssg'],note:'The T3 peptide contains the free thiol. Some T3 signals localize elsewhere. Cys34 in the mature protein is C58 in the precursor.'},
  hb:{id:'P68871',pos:2,pdb:'2HHB',author:1,site:'Hemoglobin β-Val1',start:2,end:14,
    targets:['hba1c','hbv','aa'],note:'The free terminal amine, not the valine side chain, reacts. The β chain is shown for orientation. Detached valine signals need not distinguish α from β.'}
};
function pulseRetention(days){
  return {alb:2**(-days/20),hb:Math.max(0,1-days/120)};
}
function recorderLab(params,save){
  const keys=Object.keys(bloodCarriers),start=labChoice(params,'carrier',keys);
  const day=labChoice(params,'days',Array.from({length:161},(_,i)=>String(i)),'60');
  $('#lifeBody').innerHTML=`<div class="labControls">${labSelect('carrier','Molecular recorder',keys.map(k=>[k,bloodCarriers[k].site]),start)}
    ${ranges('pulseDays','Days since one pulse',0,160,+day)}${scenario('Stable mark · carrier loss only')}</div>
    <div class="lifeSplit"><div><div class="labStage"><div class="stageCaption"><small>Original pulse remaining</small><b id="pulseDay"></b></div>
      <div id="pulsePlot"></div><p id="pulseValues"></p></div>
      <p class="labNote">An instantaneous label reaches every carrier age equally. Albumin has an assumed 20-day exponential half-life; red cells start uniformly distributed in age with a fixed 120-day lifespan. No further input, chemical loss or repair. These are carrier scenarios, not adduct half-lives. ${cite(['30857166'])}</p></div>
      <div class="labPaper" id="carrierRead"></div></div>`;
  const carrier=$('#carrier'),slider=$('#pulseDays');
  let mark;
  function plot(){
    readRanges();
    const d=+slider.value,selected=pulseRetention(d),x=t=>68+2.78*t,y=f=>260-215*f;
    const grid=[0,.25,.5,.75,1].map(f=>line(68,y(f),513,y(f),'#526e68',1)+txt(59,y(f)+5,100*f+'%',16,'end')).join('')+
      [0,40,80,120,160].map(t=>txt(x(t),287,t+' d',17)).join('');
    const curves=keys.map((k,j)=>{
      const color=j?'#ffbc68':'#79e6cb';
      const points=Array.from({length:161},(_,t)=>x(t)+','+y(pulseRetention(t)[k])).join(' ');
      return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${carrier.value===k?5:2.5}"/>`+
        dot(x(d),y(selected[k]),7,color)+`<g color="${color}">${txt(128+218*j,25,j?'Red cells':'Albumin',18)}</g>`;
    }).join('');
    $('#pulsePlot').innerHTML=svg(560,310,'Two carrier retention scenarios',grid+line(x(d),35,x(d),260,'#fff',1)+curves);
    $('#pulseDay').textContent='Day '+d;
    $('#pulseValues').textContent=`Albumin ${(100*selected.alb).toFixed(1)}% · Red cells ${(100*selected.hb).toFixed(1)}%`;
    save({carrier:carrier.value,days:d,id:mark});
  }
  function render(id){
    const key=carrier.value,c=bloodCarriers[key],seq=residueIndex.proteins[c.id].seq;
    mark=c.targets.includes(id)?id:c.targets[0];
    const r=byId(mark);
    $('#carrierRead').innerHTML=`<small>${c.id} · ${c.start}–${c.end} precursor</small><h3>${c.site}</h3>
      <div class="lifeMotif">${seq.slice(c.start-1,c.pos-1)}<mark>${seq[c.pos-1]}</mark>${seq.slice(c.pos,c.end)}</div>
      <p>${c.note} ${cite([bloodTables[key].ref])}</p>
      ${labSelect('carrierMark','Possible chemical fate',c.targets.map(k=>[k,byId(k).name]),mark)}
      <p>${r.level} · ${r.text} ${cite(r.refs)}</p>
      <div class="labChips">${linkTo(mark)}${jump('Sequence',labHref('proteome',c.id)+'&pos='+c.pos)}
      ${jump('3D site',labHref('protein',c.pdb)+'&site='+c.author)}
      ${jump('All '+bloodTables[key].features.length+' signals',lifeURL('dark',{carrier:key}))}</div>`;
    $('#carrierMark').onchange=e=>render(e.target.value);
    plot();
  }
  carrier.onchange=()=>render();slider.oninput=plot;render(params.get('id'));
}

const artifactCases=[
  ['Storage','sscy','Signal can change','Thiol exchange can alter the apparent proportion of capped Cys34.','20074543 30028086'],
  ['Workup','pentosidine','Conversion risk','Pentosinane can contribute to recovered pentosidine during workup; the two starting amounts are not recoverable from one endpoint.','11279247'],
  ['Light','acetonyl','Preparation product','Citrate photochemistry can create amine adducts. An antibody result need not imply a metabolic donor.','20836085'],
  ['Reduction','hhmd','Preparation product','Histidine addition to an aldol-containing precursor can produce a four-residue junction during processing.','30733334'],
  ['Reduction','ssg','Signal can disappear','A43, the mixed glutathione disulfide, disappeared in reducing digests. Absence after reduction is not absence in plasma.','27684351'],
  ['Hydrolysis','ffi','Preparation product','Acid processing can create the apparent fluorescent crosslink from glycated material.','6585821 38942948'],
  ['Hydrolysis','hhl','Preparation product','Type I collagen hydrolysates can contain a junction not present in that form in the native fibril.','30733334'],
  ['Hydrolysis','d:cmdg','Conversion risk','Cyclic glyoxal products can yield a carboxymethyl derivative on handling. The recovered distribution may differ from the original one.','18078668'],
  ['Workup','siamove','Isomer risk','An O-acetyl group can migrate along a bound sialic acid. The positions change at constant mass.','33769035'],
  ['Workup','sialact','Deliberate stabilization','Acidic analysis can produce a cyclic ester between two sialic acids. This does not establish the linkage in untreated material.','22513219'],
  ['RNA handling','r:dimroth','Isomer risk','N1 to N6 rearrangement can move a methyl signature without changing its mass.','38531647 31504804'],
  ['RNA handling','r:s4ud','Preparation product','Isotope evidence implicated handling of isolated bacterial tRNA in the sulfur coupling.','38456039'],
  ['Ion analysis','sscy','Additional ion','A35 and A37 were annotated as Na and K forms of A29, not two more independent covalent lesions.','27684351'],
  ['Ion analysis','gala','Ambiguous structure','A shared elemental composition with CML is an identification problem, not evidence GALA is an artifact.','38942948']
].map(([stage,record,kind,note,refs])=>({stage,record,kind,note,refs:refs.split(' ')}));
function artifactLab(params,save){
  const stages=[...new Set(artifactCases.map(c=>c.stage))];
  const id=labChoice(params,'id',artifactCases.map(c=>c.record),'');
  const selected=new Set(stages.filter((s,i)=>params.has('steps')?params.get('steps').split(',').includes(String(i)):
    !id||artifactCases.some(c=>c.record===id&&c.stage===s)));
  $('#lifeBody').innerHTML=`<p>Which handling steps apply? Choose any combination to see what could appear, disappear or be misidentified. A warning is not proof of an artifact in your sample.</p>
    <div class="labChips" id="workupSteps">${stages.map((s,i)=>`<button data-handling="${i}">${s}</button>`).join('')}</div>
    <div class="labControls"><button id="workupAll">All steps</button><button id="workupClear">Clear</button><span id="workupCount"></span></div>
    <div class="lifeGrid" id="workupRead"></div>`;
  function render(){
    const hits=artifactCases.filter(c=>selected.has(c.stage)).sort((a,b)=>Number(b.record===id)-Number(a.record===id));
    $('#workupCount').textContent=hits.length+' cautions'+(hits.length?'':' · select a handling step');
    $('#workupRead').innerHTML=hits.map(c=>`<div class="labPaper"><small>${c.stage} / ${c.kind}</small><h3>${fieldLink(c.record)}</h3>
      <p>${c.note} ${cite(c.refs)}</p>${c.refs.includes('27684351')?jump('Check the ion',lifeURL('dark',{carrier:'alb',id:c.stage==='Reduction'?'A43':'A35'})):''}</div>`).join('');
    for(const b of document.querySelectorAll('#workupSteps button'))b.setAttribute('aria-pressed',selected.has(stages[+b.dataset.handling]));
    save({id,steps:selected.size?[...selected].map(s=>stages.indexOf(s)).join(','):'none'});
  }
  $('#workupSteps').onclick=e=>{
    const s=stages[e.target.dataset.handling];
    if(s){if(selected.has(s))selected.delete(s);else selected.add(s);render();}
  };
  $('#workupAll').onclick=()=>{stages.forEach(s=>selected.add(s));render();};
  $('#workupClear').onclick=()=>{selected.clear();render();};render();
}
