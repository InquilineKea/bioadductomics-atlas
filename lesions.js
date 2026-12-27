const baseNames={G:'Guanine',C:'Cytosine',A:'Adenine',T:'Thymine',M:'5-Methylcytosine',Z:'6-Thioguanine',S:'Deoxyribose',P:'Phosphate',U:'Uracil analogue'};
const baseLabels={M:'5mC',Z:'6-TG',S:'N',P:'N'};
const partnerOf={G:'C',C:'G',M:'G',Z:'C',A:'T',T:'A',U:'A',S:'N',P:'N'};
const baseLabel=b=>baseLabels[b]||b;
const lesionKey=l=>'D'+String(l.number).padStart(3,'0');
const lesionById=id=>lesions.find(l=>l.id===id);
const baseRoutes=[...new Set(lesions.map(l=>l.route))];
const outcomeLabels={Miscoding:'Possible miscoding',Block:'Polymerase block',Distortion:'Helix distortion',Link:'Strand tether',Break:'Strand end',Loss:'Base loss',Mark:'Regulated mark',Variable:'Variable or unresolved'};
const baseKinds={
  '=':'Same-strand bridge','~':'Same-strand loop','+':'Tandem lesions','/':'Interstrand link','!':'Opposed-site link',
  '^':'Base–sugar tether',':':'Incoming nucleotide'
};
const baseGuide='A lesion is a chemical change, not a guaranteed mutation. The partner drawn after damage is the original opposite base. A copying example shows one possible insertion on a new strand, not a prediction. Sequence, repair and polymerase choice all matter.';
const dnaScope='A curated survey of named products, isomers and distinct routes, not a count of unique compounds or an exhaustive inventory. “Unusual” highlights distinctive chemistry, not measured rarity. Evidence tags describe the cited context, not frequency or a confidence score.';
const dnaMassGuide='Neutral monoisotopic ΔM is relative to the indicated starting residue or combination, including any pre-existing 5mC. It is not the m/z of a free nucleoside. Zero means no net change in composition; a missing value means no assignment here.';
const comparisonPaths=[
  'og fapyg spiro gh iz oa poolg','ogprep og','spiro gh ia ih iz oz','oa fapya isoG cda oag oaa poola','cdg cda alpha',
  'tgly ogtg ltg dht tmh urea buib formamide','hmu fu cau hmcy fcy cacy','cgly ohc ohu ugly hydc imidc dhu chd',
  'cu mt hx xan oxa poolu','hmcy fcy cacy mcg mchyd mcim mt','nitrog nimi nitgg clg brg','clc clu brc bra brg',
  'tt tc cc tmcpd dark spore ta aaUV','tt uv64 tc64 dewar chd','n7mg mefapy o6mg o6cm cmdg apbase',
  'n1mg n3ma n1ma n3mc n3mt o4mt','o4mt o2et n3et o4et pte','cedg cmgdg mg2 cmdg gxdg gx2 o6cm',
  'etid acgg crg croicl','m1 opdg acrg crg hneg','ea ec eg eg23','faG faA fagg','gt8 gc8 gtn gct ogtg',
  'ptgg ptag cisicl mito must','apbase lact c4 apad apgd apnick puend','dobend tald puend pgend pend pte',
  'oag oaa nitgg apad coli','acricl croicl hneicl acrg crg hneg','psoral cisicl mito must coli',
  'bp af aff al phip abp thio','poolg poola poolu poolfu'
].map(s=>s.split(' '));
function dnaSite(l){
  const op=l.site.match(/[^A-Z]/)?.[0]||'';
  const [a,b]=l.site.replace(op,'');
  const name=baseKinds[op]||(l.effect==='Break'?'Strand end':a==='S'?'Sugar site':a==='P'?'Backbone':'Single site');
  const left=baseLabel(a),right=baseLabel(b);
  const pair=op===':'?`${left} + incoming ${right}`:op==='!'?`${left} : ${right}`:
    op==='/'?`${a==='S'?'Sugar':left} ↔ ${right}`:op==='~'?'G · C · T':
    op==='='||op==='+'?`5′-${a==='S'?'N':left}${right}-3′`:
    a==='S'||a==='P'?baseNames[a]:`${left} : ${partnerOf[a]}`;
  return {op,a,b,pair,name};
}
const baseMatches=(l,k)=>{
  if(!k)return true;
  const site=l.site.replace('M','C').replace('Z','G');
  if(k==='GC'||k==='AT')return [...k].some(b=>site.includes(b));
  if(k==='back')return /[SP^]/.test(site)||l.effect==='Break'||l.id==='alpha';
  return site.includes(k);
};
function baseCompanions(id){
  const matched=lesions.filter(l=>l.related.includes(id));
  return matched.length?`<p class="baseRel">DNA chemistry: ${matched.map(l=>`<a href="#bases?id=${l.id}">${l.name} ↗</a>`).join(' · ')}</p>`:'';
}
function dnaInvitation(){
  return `<a href="#bases" class="dnaInvitation"><span class="miniHelix"><svg viewBox="0 0 218 66" aria-hidden="true"><g transform="translate(8 33)">${dna('baseRibbon',2,101,23)}</g></svg></span>
    <span><b>DNA damage explorer</b><small>${lesions.length} lesions and routes · Follow a base from pairing to damage and repair.</small></span><span aria-hidden="true">→</span></a>`;
}

// The rung shapes locate the altered sites; they are not chemical structures.
function duplex(l,stage='lesion',mini=false){
  const {op,a,b,pair,name}=dnaSite(l),before=stage==='before',copy=stage==='copy'&&l.copy;
  const same=['=','~','+'].includes(op),across=op==='/'||op==='!',pool=op===':';
  const top=op==='~'?0:1,second=op==='!'?top:2;
  const left=['A','G','C','T'];
  left[top]=a;
  if(same)left[second]=b;
  if(op==='~')left[1]='C';
  if(op==='/')left[second]=partnerOf[b];
  const right=left.map(k=>partnerOf[k]);
  if(op==='!')right[top]=b;
  if(copy)right[top]=l.copy;
  const x=[62,49,49,62],y=[39,98,157,216];
  const red='#ad452b',gold='#db9635',muted='#9fae9f',ink='#163a38';
  const hues={A:'#986119',T:'#315f8a',G:'#14695f',C:'#37694a',M:'#37694a',Z:'#14695f'};
  const affected=(side,i)=>side?across&&i===second||pool&&i===top:!pool&&(i===top||same&&i===second);
  const color=(k,hot)=>hot?red:hues[k]||'#566d68';
  let picture='';
  for(const side of [0,1]){
    const at=i=>side?400-x[i]:x[i];
    const rail=side?'#547e87':'#568476';
    picture+=txt(at(0),14,side?'3′':'5′',15)+txt(at(3),248,side?'5′':'3′',15);
    for(let i=0;i<3;i++){
      const broken=!before&&!side&&i===top&&l.effect==='Break';
      const edge=!before&&!side&&a==='P'&&i===top;
      if(broken){
        picture+=line(at(i),y[i],at(i),y[i]+19,red,4)+line(at(i+1),y[i+1]-19,at(i+1),y[i+1],rail,4);
        picture+=`<path d="M36 131l25 -8" stroke="${red}" stroke-width="2"/>`;
      }else{
        picture+=line(at(i),y[i],at(i+1),y[i+1],rail,4)+dot((at(i)+at(i+1))/2,y[i]+29.5,edge?8:5,edge?red:rail);
      }
    }
    for(let i=0;i<4;i++){
      const k=(side?right:left)[i],hit=affected(side,i),changed=hit&&!before;
      const incoming=side&&i===top&&copy,flag=hit||incoming,px=at(i),py=y[i],dir=side?-1:1;
      const sugar=!side&&changed&&(k==='S'||op==='^'||l.id==='alpha'||l.id==='tald');
      const vacant=k==='S'&&changed,main=changed&&!same&&!across&&a!=='P'&&!vacant;
      const label=vacant?(same?'dL':'AP'):main?l.symbol:baseLabel(k);
      const fill=vacant?'#fcf3e7':color(k,changed);
      const inner=side?220:180,outer=px+dir*26,w=Math.abs(outer-inner);
      const mid=(inner+outer)/2;
      picture+=`<g opacity="${flag||i===top||((same||across)&&i===second)?1:.43}">
        ${line(px,py,outer,py,sugar?red:rail,3)}
        <path transform="translate(${px} ${py})" d="M0 -15 L15 -4 L9 12 L-9 12 L-15 -4Z" fill="${sugar?'#f8ccb3':'#f6f8ef'}" stroke="${sugar?red:rail}" stroke-width="2.4"/>
        <rect x="${Math.min(outer,inner)}" y="${py-18}" width="${w}" height="36" rx="${/[AGZ]/.test(k)?17:6}" fill="${fill}" ${vacant?`stroke="${red}" stroke-dasharray="4 3" stroke-width="2"`:''}/>
        <text x="${mid}" y="${py+6}" text-anchor="middle" font-size="${Math.min(21,(w-7)/(label.length*.59))}" fill="${vacant?red:'#fffdf6'}">${label}</text>
        ${incoming?`<rect x="${inner-4}" y="${py-22}" width="${w+8}" height="44" rx="12" fill="none" stroke="${gold}" stroke-width="2.8"/>`:''}
      </g>`;
    }
  }
  for(let i=0;i<4;i++){
    const changed=affected(0,i)||affected(1,i);
    if((left[i]==='S'&&!before)||op==='!'&&i===top&&!before)continue;
    const normal=(!changed||before)&&!['P','S'].includes(left[i])&&!(op==='!'&&i===top);
    const count=normal?('GCMZ'.includes(left[i])?3:2):1;
    for(let j=0;j<count;j++)picture+=line(185,y[i]+(j-(count-1)/2)*8,215,y[i]+(j-(count-1)/2)*8,normal?muted:red,1.8).replace('<path','<path stroke-dasharray="4 3"');
  }
  if(!before){
    let path='';
    if(op==='=')path='M126 116V139';
    if(op==='~')path='M134 56C214 70 214 124 134 140';
    if(op==='/')path=`M${a==='S'?62:140} ${a==='S'?107:115} L260 140`;
    if(op==='!')path='M180 98H220';
    if(op==='^')path='M43 85C29 55 114 57 127 81';
    if(path)picture+=`<path d="${path}" stroke="#fff6de" stroke-width="10" fill="none"/><path d="${path}" stroke="${gold}" stroke-linecap="round" stroke-width="5" fill="none"/>`;
  }
  const label=`${pair}, ${name}. ${before?'Reference state':l.name}${copy?', example insertion '+l.copy:''}`;
  return svg(400,255,esc(label),`<g color="${ink}">${picture}</g>`).replace('<svg ',`<svg class="duplex${mini?' compact':''}" `);
}
function baseCaption(l,stage){
  const {op,a,b}=dnaSite(l);
  if(stage==='before'){
    if(op==='!')return 'Noncanonical starting register · opposed purines';
    if(op===':')return 'Reference duplex · before analogue incorporation';
    if(a==='S'||a==='P')return 'Reference backbone · N means unspecified base';
    return `${baseNames[a]} · ${baseLabel(a)} opposite ${partnerOf[a]}`;
  }
  if(stage==='copy')return `${l.symbol} : ${l.copy} · ${l.copy===partnerOf[a]?'Original partner retained':'Alternative insertion'} on the new strand`;
  if(op===':')return `Template ${a} · incoming ${l.symbol} on the right`;
  if(op==='+')return `${l.symbol} · neighbors, no new bond between them`;
  if(op==='^')return `${l.symbol} · base linked to its own sugar`;
  if(op==='/'||op==='!')return `${l.symbol} · strand tether, register schematic`;
  if(op==='='||op==='~')return `${l.symbol} · ${op==='~'?'bridge skips C':'linked neighbors on one strand'}`;
  if(l.effect==='Break'||a==='P')return `${l.symbol} · ${a==='P'?'phosphate':'sugar'} damage`;
  if(a==='S')return `${l.symbol} · base missing, partner unspecified`;
  return `${l.symbol} opposite original ${partnerOf[a]} · pairing not assumed`;
}
function dnaReading(){
  return `<p>${baseGuide}</p><p>Read the left strand from 5′ to 3′. Rust marks the changed site; gold marks a new bond or outlines an example insertion. Dashes locate the partner, not a measured hydrogen-bond count. N means unspecified. Flanking letters and link positions are illustrative.</p>
    <p><b>Repair shorthand.</b> BER: base excision repair. NER: nucleotide excision repair. ICL: interstrand crosslink. AP: abasic site. Bypass means copying past a lesion, not removing it.</p>
    <p>${dnaMassGuide}</p><p>${dnaScope}</p>`;
}
const repairTopics={
  ber:['Base excision','og fapyg spiro gh fapya tgly hmu fu cau dht ohc ohu ugly dhu cu mt hx apbase fcy cacy nimi n3ma ea ogtg lact poolu poolfu'],
  ner:['Nucleotide excision','cda cdg tt tc cc uv64 gt8 gtn gct cedg acrg hneg ptgg ptag bp'],
  direct:['Direct reversal','tt uv64 spore o6mg o6cm n1mg n1ma n3mc o4mt n3mt ea'],
  icl:['Unhooking','apad psoral cisicl mito must coli'],
  pool:['Pool sanitization','poolg poola']
};
function basesPage(){
  const filters={unusual:'Unusual chemistry',copy:'Copying examples',links:'Covalent links',mass:'Known mass shifts',protein:'Protein connections'};
  return `<section class="wrap baseAtlas">
    <div class="baseHead">${head('Duplex chemistry · '+lesions.length+' records','DNA damage explorer','Choose a base or pair. Follow the chemistry, see what a polymerase might read, and compare repair routes.')}
      <a href="#dna">DNA–protein crosslinks ↗</a></div>
    <div class="baseMenu">
      <div class="baseButtons" role="group" aria-label="Starting sites">${Object.entries({'':'All sites',GC:'G · C',AT:'A · T',G:'Guanine',C:'Cytosine',A:'Adenine',T:'Thymine',back:'Backbone'}).map(([k,label])=>`<button data-site="${k}">${label}</button>`).join('')}</div>
      <div class="baseFilters">${searchBox('8-oxoG, hydantoin, +15.9949…')}
        ${select('dnaRoute','All routes',Object.fromEntries(baseRoutes.map(r=>[esc(r),esc(r)])))}
        ${select('dnaOutcome','All effects',outcomeLabels)}
        ${select('dnaRepair','All repair topics',Object.fromEntries(Object.entries(repairTopics).map(([k,[name]])=>[k,name])))}
        ${select('dnaShow','All records',filters)}
        ${select('dnaEvidence','All evidence',Object.fromEntries([...new Set(lesions.map(l=>l.level))].map(k=>[k,k])))}
        <button class="text" id="baseReset">Reset</button>
      </div>
      <div id="baseMass" hidden>Neutral shift · tolerance ± <input id="dnaTol" aria-label="Mass tolerance in Da" type="number" min="0" step="any" value="0.005"> Da <a id="proteinMass">Compare protein shifts ↗</a></div>
    </div>
    <div class="baseLayout">
      <aside><div class="baseCount"><span id="dnaTotal" role="status"></span><button id="dnaExport" class="text">CSV ↓</button></div>
        <div id="baseChoices" aria-label="DNA records"></div></aside>
      <article id="baseRecord" tabindex="-1"></article>
    </div>
    <details class="baseHelp"><summary>How to read the diagrams, evidence and mass shifts</summary>
      ${dnaReading()}<p>Pair filters match either target in a multi-site lesion. For nucleotide incorporation, they include the template and incoming precursor. 5mC counts with C, and 6-thioguanine with G. Repair topics include experimental substrates and nonhuman examples, not a universal route for every species.</p>
      <p>Search for a name, atom, repair protein, evidence source or signed mass difference in Da. The search includes the chemical description. ${cite(['23378590','28057600','26519467','35692690'])} <a href="#sources">Evidence key and bibliography ↗</a></p>
    </details>
  </section>`;
}
function dnaRecord(l,index,hits,stage){
  const site=dnaSite(l),n=hits.length;
  const related=[...new Set(comparisonPaths.filter(set=>set.includes(l.id)).flat())].filter(id=>id!==l.id).slice(0,6);
  const stages={before:site.op===':'?'Reference':'Before',lesion:site.op===':'?'Incorporated':'Lesion'};
  if(l.copy)stages.copy='Copying';
  return `<div class="baseStepper"><span>${lesionKey(l)} · ${esc(l.route)}</span>
    <div><button data-step="-1" aria-label="Previous DNA record" ${n===1?'disabled':''}>←</button> ${index+1} / ${n} <button data-step="1" aria-label="Next DNA record" ${n===1?'disabled':''}>→</button></div></div>
    <h2>${l.name}</h2>
    <div class="baseTags"><b>${site.pair}</b><span>${site.name}</span><span>${outcomeLabels[l.effect]}</span><span title="${esc(levelKey[l.level])}">${l.level}</span></div>
    <div class="baseDetail">
      <div><figure class="baseFigure">
        <div class="stages">${Object.entries(stages).map(([k,v])=>`<button data-stage="${k}" aria-pressed="${stage===k}">${v}</button>`).join('')}</div>
        <div id="duplexArt">${duplex(l,stage)}</div><figcaption>${baseCaption(l,stage)}</figcaption>
      </figure>
      <div class="baseMassRow">${l.formula?`<span>Neutral ΔM · ${l.formula}</span><a href="#bases?q=${encodeURIComponent(fmtMass(l.da))}&amp;show=mass">${fmtMass(l.da)} Da ↗</a>`:'No neutral mass shift assigned'}</div></div>
      <div class="baseNotes"><h3>Chemical change</h3><p>${l.change}</p><h3>Pairing & copying</h3><p>${l.impact}</p><h3>Repair & interpretation</h3><p>${l.fate}</p>
        <div class="baseCite">${l.level} · ${cite(l.refs)} <details><summary>Study details</summary>${l.refs.map(k=>formatted(refs[k],true)).join('')}</details></div></div>
    </div>
    ${modelLinks(l.id)}
    ${researchLinks('d:'+l.id)}
    ${related.length?`<div class="baseRel"><b>Compare</b>${related.map(id=>`<a href="#bases?id=${id}" title="${esc(lesionById(id).name)}">${lesionById(id).symbol} ↗</a>`).join('')}</div>`:''}
    ${l.related.length?`<div class="baseRel"><b>Protein links</b>${l.related.map(id=>linkTo(id)).join('')}</div>`:''}
    <a class="returnList" href="#baseChoices">↑ Back to matching records</a>`;
}
function dnaCSV(hits){
  const titles=['ID','Name','Route','Starting context','Topology','Effect','Evidence','Change','Pairing and copying','Repair and interpretation','Example insertion','Formula delta','Delta_Da','Sources'];
  const content=hits.map(l=>[lesionKey(l),l.name,l.route,dnaSite(l).pair,dnaSite(l).name,l.effect,l.level,l.change,l.impact,l.fate,l.copy,l.formula,l.da?.toFixed(6)??'',l.refs.map(k=>refs[k].url).join(' ')]);
  return [titles,...content].map(row=>row.map(v=>`"${v.replaceAll('"','""')}"`).join(',')).join('\r\n');
}
function initBases(params){
  const query=$('#query'),list=$('#baseChoices'),plate=$('#baseRecord'),tol=$('#dnaTol');
  const fields={q:query,route:$('#dnaRoute'),effect:$('#dnaOutcome'),repair:$('#dnaRepair'),show:$('#dnaShow'),level:$('#dnaEvidence'),tol};
  for(const [k,field] of Object.entries(fields))if(params.has(k))field.value=params.get(k);
  const buttons=[...page.querySelectorAll('[data-site]')];
  let site=buttons.find(btn=>btn.dataset.site===params.get('site'))?.dataset.site||'';
  let hits=[],current,stage=params.get('stage');
  const searchIndex=lesions.map(l=>{
    const s=dnaSite(l);
    return normalize([l.name,l.id,l.symbol,l.route,l.change,l.impact,l.fate,l.formula,s.name,s.pair,baseNames[s.a],baseNames[s.b],
      ...l.refs.map(id=>refs[id].author),...l.related.map(id=>byId(id).name)].join(' ')).replace(/[′'·]/g,'');
  });
  function save(){
    const url=new URLSearchParams();
    if(site)url.set('site',site);
    for(const [k,field] of Object.entries(fields))if(field.value&&!(k==='tol'&&field.value==='0.005'))url.set(k,field.value);
    if(current)url.set('id',current.id);
    if(stage!=='lesion')url.set('stage',stage);
    history.replaceState(null,'','#bases?'+url);
  }
  function show(id,mode){
    current=hits.find(l=>l.id===id)||hits[0];
    stage=mode==='before'||mode==='copy'&&current?.copy?mode:'lesion';
    save();
    if(!current){
      plate.innerHTML='<p class="note">No DNA records match. Try a broader search or reset the filters.</p>';
      return;
    }
    const item=list.querySelector(`[data-lesion="${current.id}"]`);
    list.querySelector('[aria-current]')?.removeAttribute('aria-current');
    item.setAttribute('aria-current','true');
    if(item.offsetTop<list.scrollTop||item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=item.offsetTop-list.clientHeight/3;
    plate.innerHTML=dnaRecord(current,hits.indexOf(current),hits,stage);
  }
  function filter(id,mode){
    const raw=query.value.trim().replace('−','-');
    const mass=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw);
    const terms=normalize(raw).replace(/[′'·]/g,'').split(' ');
    const windowDa=tol.valueAsNumber;
    const invalid=mass&&(!Number.isFinite(windowDa)||windowDa<0||!Number.isFinite(+raw));
    const {route,effect,repair,level,show:view}=fields;
    const repairSet=repairTopics[repair.value]?.[1].split(' ');
    const matches={unusual:l=>l.unusual,copy:l=>l.copy,mass:l=>l.formula,protein:l=>l.related.length,links:l=>'=~/!^'.includes(dnaSite(l).op)&&dnaSite(l).op};
    hits=invalid?[]:lesions.filter((l,i)=>baseMatches(l,site)&&(!route.value||route.value===l.route)&&(!effect.value||effect.value===l.effect)&&
      (!level.value||level.value===l.level)&&(!view.value||matches[view.value](l))&&(!repairSet||repairSet.includes(l.id))&&
      (mass?l.da!==null&&Math.abs(+l.da.toFixed(6)-Number(raw))<=windowDa+1e-10:terms.every(t=>searchIndex[i].includes(t))));
    if(mass)hits.sort((a,b)=>Math.abs(a.da-Number(raw))-Math.abs(b.da-Number(raw)));
    $('#baseMass').hidden=!mass;
    $('#proteinMass').hidden=invalid;
    $('#proteinMass').href='#omics?mass='+encodeURIComponent(raw)+'&tol='+windowDa;
    $('#dnaTotal').textContent=invalid?'Check tolerance':`${hits.length} of ${lesions.length} records`;
    $('#dnaExport').disabled=!hits.length;
    for(const btn of buttons)btn.setAttribute('aria-pressed',btn.dataset.site===site);
    list.innerHTML=hits.map(l=>`<button data-lesion="${l.id}"><span>${l.name}</span><small>${dnaSite(l).pair} · ${mass||view.value==='mass'?fmtMass(l.da)+' Da':esc(l.route)}</small></button>`).join('');
    list.scrollTop=0;
    show(id,mode);
  }
  $('.baseMenu').oninput=()=>filter();
  $('.baseAtlas').onclick=ev=>{
    const btn=ev.target.closest('button,.returnList');
    if(!btn)return;
    const data=btn.dataset;
    if(btn.classList.contains('returnList')){
      ev.preventDefault();list.querySelector('[aria-current]')?.focus({preventScroll:true});
      $('.baseMenu').scrollIntoView();return;
    }
    if(btn.id==='dnaExport'){
      const anchor=document.createElement('a');
      anchor.href=URL.createObjectURL(new Blob(['\ufeff',dnaCSV(hits)],{type:'text/csv;charset=utf-8'}));
      anchor.download='Residua-DNA.csv';anchor.click();setTimeout(()=>URL.revokeObjectURL(anchor.href),1000);
    }else if(btn.id==='baseReset'){
      for(const field of Object.values(fields))field.value=field===tol?'0.005':'';
      site='';filter();
    }else if(data.site!==undefined){site=data.site;filter();}
    else if(data.lesion){
      show(data.lesion);
      if(matchMedia('(max-width:850px)').matches){plate.focus({preventScroll:true});plate.scrollIntoView();}
    }else if(data.step){
      show(hits[(hits.indexOf(current)+Number(data.step)+hits.length)%hits.length].id);
      plate.querySelector(`[data-step="${data.step}"]`).focus({preventScroll:true});
    }else if(data.stage){
      stage=data.stage;save();
      for(const tab of plate.querySelectorAll('[data-stage]'))tab.setAttribute('aria-pressed',tab===btn);
      $('#duplexArt').innerHTML=duplex(current,stage);
      plate.querySelector('figcaption').textContent=baseCaption(current,stage);
    }
  };
  filter(params.get('id'),stage);
}

function printBases(leaf){
  const og=lesionById('og');
  leaf('DNA damage · reader’s guide',`<div class="basePrintIntro"><h1>DNA damage explorer</h1><p>${lesions.length} records across ${baseRoutes.length} routes. Start with one guanine: oxidation changes which side of the base a polymerase can read. ${cite(og.refs)}</p>
    <div class="baseSequence">${['before','lesion','copy'].map((stage,i)=>`<div><b>${['01 / Original','02 / Oxidized','03 / One bypass'][i]}</b>${duplex(og,stage)}<small>${baseCaption(og,stage)}</small></div>`).join('')}</div>
    ${dnaReading()}<h2>Route directory</h2><div class="routeDirectory">${baseRoutes.map(route=>{
      const items=lesions.filter(l=>l.route===route);
      return `<a href="#dna-${items[0].id}">${esc(route)} <b>${lesionKey(items[0])}</b></a>`;
    }).join('')}</div></div>`,'dna-lesions');
  const sheets=Math.ceil(lesions.length/5);
  for(let i=0;i<sheets;i++){
    const part=lesions.slice(Math.round(i*lesions.length/sheets),Math.round((i+1)*lesions.length/sheets));
    leaf(`DNA damage · ${i+1} / ${sheets}`,`<div class="baseSheet">${part.map(l=>`<article class="basePrintRow" id="dna-${l.id}">
      <div>${duplex(l,'lesion',true)}<small>${dnaSite(l).pair} · ${l.symbol}</small></div>
      <div><small>${lesionKey(l)} · ${esc(l.route)} · ${l.level}${l.da!==null?' · '+fmtMass(l.da)+' Da':''}</small><h3>${l.name}</h3>
      <p>${l.change} ${l.impact} ${l.fate} ${cite(l.refs)}</p></div></article>`).join('')}</div>`);
  }
}
