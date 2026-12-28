const graphSchema='residua/2.7';
const graphRecord=k=>'record:'+k;
const yearOf=id=>parseInt(refs[id].year);
const graphDimensions={source:'Record source',site:'Site anchor',rate:'Kinetics',repair:'Repair profile',
  tissue:'Tissue context',history:'Later step',claim:'Claim review',structure:'Structure link',quantum:'Published calculations'};
// References date the supporting literature, not the existence of a mark or
// the date a curator assigned it. Keep contextual associations directional.
function damageGraph(){
  const nodes=new Map(),edges=[];
  function node(id,type,label,key){
    if(!nodes.has(id))nodes.set(id,{id,type,label,key});
    return id;
  }
  function edge(from,to,relation,ids,scope,dimension){
    const sources=[...new Set(ids)];
    edges.push({from,to,relation,scope,dimension,sources,firstYear:Math.min(...sources.map(yearOf))});
  }
  for(const [id,p] of Object.entries(refs)){
    const key=node('paper:'+id,'Paper',p.author+' · '+p.year,id);
    Object.assign(nodes.get(key),{title:p.title,year:yearOf(id),url:p.url,doi:literature.papers[id]?.doi});
  }
  for(const k of allFields()){
    const r=fieldRecord(k),id=node(graphRecord(k),fieldDomain(k),r.name,k);
    for(const ref of r.refs)edge(id,'paper:'+ref,'References',[ref],'Record bibliography · '+r.level,'source');
    for(const [ref,topic,text] of recordClaims(k))edge(id,'paper:'+ref,topic,[ref],text,'claim');
    const profile=profileByKey.get(k);
    if(profile)edge(id,node('repair:'+profile.outcome,'Repair',profile.outcome),'Repair outcome',profile.refs,
      profile.route+' · '+profile.scope+'. '+profile.result,'repair');
    if(!k.includes(':'))for(const code of new Set(r.target))
      edge(id,node('target:'+code,'Target',long(code)),'Lists target',[...r.refs],'Catalogue target or partner, not site-localized evidence');
  }
  for(const p of pathways)for(const k of p.links)
    edge(node('path:'+p.id,'Pathway',p.name,p.id),graphRecord(k),'Groups',fieldRecord(k).refs,'Editorial pathway membership, not a direct reaction');
  for(const t of tissueStudies)for(const k of t.links)
    edge(graphRecord(k),node('tissue:'+t.id,'Tissue',t.tissue+' · '+t.name,t.id),'Context',t.refs,t.species+' · '+t.context+'; not necessarily measured for this record','tissue');
  for(const [id,p] of Object.entries(pockets))for(const s of p.sites){
    const site=node('site:'+id+':'+s.seq,'Site',p.name+' · '+s.res+s.seq,id);
    const [accession,positions]=proteinAccessions[id];
    Object.assign(nodes.get(site),{pdb:p.pdb,chain:p.chain,position:s.seq,accession,uniprotPosition:positions[s.seq],mapping:mappingURL(p.pdb)});
    edge(graphRecord(s.record),site,'Mapped example',[s.ref],s.note,'site');
    edge(site,node('protein:'+id,'Protein',p.name,id),'Reference structure',[s.ref],p.pdb+' chain '+p.chain+' · reference coordinates, not an adduct structure');
  }
  for(const e of experiments)edge(graphRecord(e.id),'paper:'+e.ref,'Kinetic entry',[e.ref],e.system+' · '+e.rate+' · '+e.conditions,'rate');
  for(const [key,records] of Object.entries({hydration:['glucosepane'],rings:['mgh1','mgh2','mgh3'],quinone:Object.values(adductBench.quinone.marks)})){
    const panel=adductBench[key],study=node('quantum:'+key,'Calculation',panel.source,records[0]);
    for(const k of records)edge(graphRecord(k),study,'Published calculation',[panel.ref],panel.method,'quantum');
    edge(study,'paper:'+panel.ref,'Tabulated by',[panel.ref],panel.source);
  }
  for(const [id,info] of Object.entries(tourCases)){
    const d=complexes[id],structure=node('structure:'+id,'Complex',id+' · '+info.label,id);
    Object.assign(nodes.get(structure),{pdb:id,accession:info.accession,url:d.url,digest:d.digest});
    edge(graphRecord(info.record),structure,id==='6VZX'?'Synthetic comparator':'Deposited example',[d.ref],info.story,'structure');
    edge(structure,'paper:'+d.ref,'Primary structure study',[d.ref],info.method);
  }
  for(const [n,title,,key] of stories){
    const study=node('study:'+lab[n-1],'Study',title,n);
    edge(graphRecord(key),study,'Study context',[lab[n-1]],'Selected Scheck study · '+title);
    edge(study,'paper:'+lab[n-1],'Group bibliography',[lab[n-1]],'Tufts list · #'+n);
  }
  for(const e of historyEdges)edge(graphRecord(e.from),graphRecord(e.to),e.step,e.refs,e.grade+' · '+e.note,'history');
  for(const [keys,axis,state,ids,note] of knowledgeFindings)for(const k of keys.split(' ')){
    for(const id of ids.split(' '))edge(graphRecord(k),'paper:'+id,knowledgeAxes[axis][0], [id],
      'Atlas assessment: '+knowledgeScale[state][1]+' · '+note);
  }
  for(const s of shifts)edge(graphRecord(s.id),node('shift:'+s.formula,'Mass shift',s.formula+' · '+fmtMass(s.da)+' Da',s.id),
    'Shares increment',[sourceFor(s)],'Calculated net formula · '+s.basis);
  for(const [id,p] of Object.entries(literature.papers))for(const ref of p.cites||[]){
    if(nodes.has('paper:'+id)&&nodes.has('paper:'+ref))
      edge('paper:'+id,'paper:'+ref,'Cites',[id],'Europe PMC reference list · not endorsement');
  }
  return {schema:graphSchema,snapshot:literature.retrieved,nodes:[...nodes.values()],edges};
}
function graphSlice(graph,year){
  const visible=graph.edges.filter(e=>e.firstYear<=year).map(e=>({...e,sources:e.sources.filter(k=>yearOf(k)<=year)}));
  const links=new Map(),coverage=new Map();
  for(const e of visible){
    for(const id of [e.from,e.to]){
      if(!links.has(id))links.set(id,[]);
      links.get(id).push(e);
    }
    if(e.dimension){
      if(!coverage.has(e.from))coverage.set(e.from,{});
      const row=coverage.get(e.from);
      row[e.dimension]=(row[e.dimension]||0)+1;
    }
  }
  return {visible,links,coverage};
}
function graphFan(center,rows){
  const height=Math.max(140,rows.length*43+22);
  const shortened=(str,n)=>esc(str.length>n?str.slice(0,n-1)+'…':str);
  return svg(690,height,'Selected entry and connected records',
    rows.map(({neighbor,e,incoming},i)=>{
      const y=30+43*i,c=incoming?'#9f4928':'#136c5e';
      return `<g data-graph="${esc(neighbor.id)}" class="graphNode"><path d="M162 ${height/2} C235 ${height/2} 174 ${y} 260 ${y}" stroke="${c}" stroke-width="1.6" fill="none"/>
        <rect x="254" y="${y-18}" width="431" height="38" rx="5" fill="${incoming?'#f7e7db':'#deeee5'}"/>
        ${dot(254,y,5,c)}${txt(269,y-2,shortened(neighbor.label,46),15,'start')}
        ${txt(269,y+13,(incoming?'← ':'→ ')+shortened(e.relation,31)+' · '+e.firstYear,12,'start')}<title>${esc(neighbor.label+' · '+e.scope)}</title></g>`;
    }).join('')+`<rect x="3" y="${height/2-35}" width="173" height="70" rx="8" fill="#143f3c"/>
      <g color="#f7f4e7">${txt(90,height/2-6,shortened(center.label,20),14)}${txt(90,height/2+15,center.type,13)}</g>`);
}
function releaseWindow(hours){
  return experiments.filter(e=>e.kinetics?.off>0).map(e=>({id:e.id,ref:e.ref,system:e.system,conditions:e.conditions,
    off:e.kinetics.off,halfSeconds:Math.LN2/e.kinetics.off,remaining:Math.exp(-e.kinetics.off*3600*hours)}));
}
const boundFraction=value=>value<.0001?'&lt;0.01%':percent(value);
function releaseTable(hours){
  return finiteTable(['System','Reported k off / s⁻¹','Calculated t½ / s','Still bound at '+hours+' h'],
    releaseWindow(hours).map(e=>[e.system+' · '+e.conditions+' '+cite([e.ref]),e.off,displayNumber(e.halfSeconds),boundFraction(e.remaining)]));
}
function graphLab(params){
  const graph=damageGraph(),lookup=new Map(graph.nodes.map(n=>[n.id,n]));
  const records=graph.nodes.filter(n=>n.id.startsWith('record:')),years=Object.keys(refs).map(yearOf);
  const min=Math.min(...years),max=Math.max(...years),dimensions=Object.entries(graphDimensions);
  const first=graphRecord(labChoice(params,'id',allFields(),'fl'));
  let focus=first,offset=0,filtered=[],slice;
  const dimensionMenu=(id,label)=>labSelect(id,label,[['','Any'],...dimensions],'');
  $('#workArea').innerHTML=`<div class="labControls">${searchBox('Record, paper, pathway or target')}
    ${labSelect('nodeChoice','Explore a node',graph.nodes.map(n=>[n.id,n.type+' · '+n.label]),focus)}
    ${ranges('asOf','Papers through',min,max,max)}<button id="nowGraph">Latest</button>
    <button id="saveGraph">Graph JSON ↓</button></div>
    <div id="graphCount" class="motive"></div>
    <div class="labSplit"><div class="labPaper"><div class="labControls" id="graphFilters"></div>
    <div id="fan"></div><div class="labChips"><button id="graphBack">Previous</button><span id="graphPage"></span><button id="graphMore">Next</button></div>
    <small>Teal → outgoing · Rust ← incoming. Select a neighbor to move the center. Dates refer to the earliest linked source.</small></div>
    <div class="labPaper" id="nodeRead"></div></div>
    <details class="labPaper" open><summary>Sources and interpretation over time</summary><div id="datedClaims"></div></details>
    <div class="labPaper"><h2>Where are the gaps?</h2>${jump('Compare eight evidence fields',labHref('knowledge'))}<div class="labControls">
    ${labSelect('gapDomain','Domain',[['','All'],...[...new Set(records.map(n=>n.type))].map(v=>[v,v])],'')}
    ${dimensionMenu('hasData','Has')}${dimensionMenu('needsData','Missing')}
    <label><input type="checkbox" id="oneSource"> One record source</label><button id="saveGaps">Filtered JSON ↓</button></div>
    <div id="gaps"></div><small>Numbers count indexed links, not independent experiments. A dash means not linked here by this year. “Later step” means an outgoing transformation. A repair profile can explicitly document a gap.</small></div>
    <p class="labNote">This is a retrospective index, not a reconstruction of contemporary consensus. Names, scope notes, publication warnings and linked dossiers reflect today’s curation. A date filter limits cited support, not the text of those notes. Membership in a pathway or tissue panel alone is not evidence of a reaction or human detection.</p>
    <div class="labPaper" id="washout"><h2>Chemical release after washout</h2><small>All years · independent of the graph cutoff</small>${ranges('releaseHours','Hours without rebinding',0,72,1,.25)}
    <div id="releaseRead"></div><p>Model: exp(−k off × time) for the listed reversible systems. No competing chemistry or rebinding. Loss of an adduct is not necessarily native structure or function restored. No rate is inferred for an unmeasured substrate.</p>${labLink('repair','fl')}</div>`;
  const year=()=>+$('#asOf').value;
  function gaps(){
    const req=$('#hasData').value,missing=$('#needsData').value,domain=$('#gapDomain').value;
    filtered=records.flatMap(n=>{
      const counts=slice.coverage.get(n.id)||{};
      return (!domain||domain===n.type)&&(!req||counts[req])&&(!missing||!counts[missing])&&
        (!$('#oneSource').checked||counts.source===1)?[{id:n.id,label:n.label,counts}]:[];
    });
    $('#gaps').innerHTML=`<b>${filtered.length} / ${records.length} records</b>`+
      finiteTable(['Record',...dimensions.map(d=>d[1])],filtered.map(n=>[
        `<button class="text" data-graph="${esc(n.id)}">${esc(n.label)}</button>`,...dimensions.map(([k])=>n.counts[k]||'—')]));
  }
  function neighbors(){
    const kind=$('#edgeFilter').value,center=lookup.get(focus);
    const links=(slice.links.get(focus)||[]).filter(e=>!kind||e.relation===kind);
    const rows=links.slice(offset,offset+8).map(e=>({neighbor:lookup.get(e.from===focus?e.to:e.from),e,incoming:e.to===focus}));
    $('#fan').innerHTML=rows.length?graphFan(center,rows):'No links by this date.';
    $('#graphBack').disabled=!offset;$('#graphMore').disabled=offset+8>=links.length;
    $('#graphPage').textContent=links.length?`${offset+1}–${offset+rows.length} of ${links.length}`:'0 links';
    $('#nodeRead').innerHTML=`<small>${esc(focus)}</small><h2>${esc(center.label)}</h2>`+
      (focus.startsWith('record:')?`<div class="labChips">${fieldLink(center.key)}${labLink('knowledge',center.key)}${labLink('evidence',center.key)}${labLink('repair',center.key)}</div>`:
        center.type==='Paper'&&yearOf(center.key)<=year()?formatted(refs[center.key],true):
        center.type==='Site'?jump('Inspect '+center.label,labHref('protein',center.key)+'&site='+center.position):
        center.type==='Complex'?labLink('tour',center.key):center.type==='Study'?labLink('scheck',center.key):
        center.type==='Calculation'?labLink('bench',center.key):
        ['Tissue','Pathway','Protein','Mass shift'].includes(center.type)?labLink(({Tissue:'aging',Pathway:'network',Protein:'protein','Mass shift':'unknown'})[center.type],center.key):'')+
      `<div class="edgeRead">${rows.map(({neighbor,e})=>`<p><button class="text" data-graph="${esc(neighbor.id)}">${esc(neighbor.label)}</button> · ${esc(e.relation)}<br>${esc(e.scope)} ${cite(e.sources)}</p>`).join('')}</div>`;
  }
  function inspect(id){
    focus=id;offset=0;
    if(![...$('#nodeChoice').options].some(o=>o.value===id)){$('#query').value='';search();}
    $('#nodeChoice').value=id;
    const links=slice.links.get(id)||[];
    $('#graphFilters').innerHTML=labSelect('edgeFilter','Relationship',[['','All links'],...[...new Set(links.map(e=>e.relation))].map(v=>[v,v])],'');
    $('#edgeFilter').onchange=()=>{offset=0;neighbors();};
    const refsHere=[...new Set(links.flatMap(e=>e.sources))].sort((a,b)=>yearOf(a)-yearOf(b));
    $('#datedClaims').innerHTML=refsHere.length?finiteTable(['Year','Paper','Role / interpretation'],refsHere.map(ref=>[
      yearOf(ref),esc(refs[ref].title)+' '+cite([ref]),[...new Set(links.filter(e=>e.sources.includes(ref)).map(e=>e.dimension==='claim'?e.scope:e.relation))].join(' · ')])):'No dated source in this slice.';
    neighbors();
  }
  function search(){
    const q=normalize($('#query').value);
    const matches=graph.nodes.filter(n=>normalize([n.id,n.label,n.type,n.accession,n.type==='Paper'?refs[n.key].title:''].join(' ')).includes(q));
    const el=$('#nodeChoice');
    el.replaceChildren(...matches.map(n=>new Option(n.type+' · '+n.label,n.id)));
    el.disabled=!matches.length;
    if(!matches.length)el.add(new Option('No match · previous view retained',''));
    return matches;
  }
  function update(){
    readRanges();slice=graphSlice(graph,year());
    $('#graphCount').textContent=`Through ${year()} · ${slice.visible.length} / ${graph.edges.length} links · ${records.filter(n=>slice.coverage.get(n.id)?.source).length} records with a cited source`;
    inspect(focus);gaps();
  }
  $('#query').oninput=()=>{const [first]=search();if(first)inspect(first.id);};
  $('#nodeChoice').onchange=e=>inspect(e.target.value);
  $('#graphBack').onclick=()=>{offset-=8;neighbors();};
  $('#graphMore').onclick=()=>{offset+=8;neighbors();};
  $('#workArea').onclick=e=>{const el=e.target.closest('[data-graph]');if(el){inspect(el.dataset.graph);$('#graphCount').scrollIntoView({block:'center'});}};
  for(const id of ['gapDomain','hasData','needsData','oneSource'])$('#'+id).onchange=gaps;
  $('#asOf').oninput=update;
  $('#nowGraph').onclick=()=>{$('#asOf').value=max;update();};
  $('#saveGraph').onclick=()=>downloadFile('residua-graph.json',JSON.stringify({...graph,through:year(),edges:slice.visible}),'application/json');
  $('#saveGaps').onclick=()=>downloadFile('residua-gaps.json',JSON.stringify({schema:graphSchema,through:year(),dimensions:graphDimensions,filtered}),'application/json');
  $('#releaseHours').oninput=()=>{
    readRanges();
    const hours=+$('#releaseHours').value,systems=releaseWindow(hours);
    $('#releaseRead').innerHTML=`<p>${systems.filter(e=>e.remaining<=.5).length} of ${systems.length} systems reach at least 50% dissociation in this window.</p>`+releaseTable(hours);
  };
  update();$('#releaseHours').oninput();
  if(params.has('washout'))requestAnimationFrame(()=>$('#washout')?.scrollIntoView({block:'center'}));
}
