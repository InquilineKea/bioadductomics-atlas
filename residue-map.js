const siteGrades={
  human:'Human sample',cells:'Human cells',model:'Experimental model',indexed:'UniProt · experimental citation',
  review:'Review',annotation:'UniProt · annotation',context:'Functional context',mouse:'Mouse only',pooled:'Pooled sites',calculated:'Calculated'
};
const siteLayers={
  damage:['Modifications','#ffac75'],hydroxylation:['Hydroxylation','#e0da85'],ptm:['Lysine PTMs','#70dec5'],function:['Functional sites','#86cafa'],
  binding:['Binding','#edcc7c'],access:['Accessibility','#c0cedc'],overlap:['Same-site marks','#ffdd6d'],
  evidence:['Evidence','#f7eedb'],life:['Protein lifetime'],ms:['Tissue protein'],rna:['Tissue RNA']
};
const cellTypes=['B cells','NK cells','Hepatocytes','Monocytes'];
const observedGrades=new Set(['human','cells','model','indexed']);
const damageClasses={glycation:'Glycation',hydroxylation:'Hydroxylation',redox:'Redox',aging:'Aging / deamidation',carbonyl:'Lipid carbonyls',bridge:'Maturation links',other:'Other chemistry'};
const hydroxyRecords={
  '3-hydroxyproline':'hyp3','4-hydroxyproline':'hyp4','3-hydroxylysine':'hyl3','4-hydroxylysine':'hyl4','5-hydroxylysine':'hyl',
  '3-hydroxyarginine':'hyarg',hydroxyarginine:'hyarg','3-hydroxyasparagine':'hyasn','3-hydroxyaspartate':'hyasp',
  '3-hydroxyhistidine':'hyhis','5-hydroxyleucine':'hyleu'
};
const proteinEntries=new Map(humanIndex.entries.map(row=>[row[0],row]));
const priorityGroups=Object.groupBy(Object.keys(residueIndex.landmarks),id=>residueIndex.landmarks[id].group);
const curatedSites=Object.groupBy(residueIndex.siteStudies,s=>s.id);
const proteinLabels=id=>residueIndex.landmarks[id]?.name||proteinEntries.get(id)[1].split(';')[0]||id;
const isModification=f=>Object.hasOwn(damageClasses,f.layer);
const siteLane=f=>isModification(f)&&f.layer!=='hydroxylation'?'damage':f.layer;
const observedSite=f=>isModification(f)&&observedGrades.has(f.grade)&&f.start===f.end;
const siteAt=(all,n)=>all.filter(s=>s.start<=n&&n<=s.end);
const residueLabel=(seq,n)=>seq[n-1]+n;
function chainPosition(id,n){
  const offset=residueIndex.landmarks[id]?.offset;
  if(!offset||n<=offset||id==='P0CG48'&&n>684)return '';
  return (id==='P0CG48'?'UBC repeat 9':'Mature')+' · '+residueIndex.proteins[id].seq[n-1]+(n-offset);
}
function residueFeatures(id){
  const {features=[],huvec=[]}=residueIndex.proteins[id];
  const all=[...(curatedSites[id]||[])];
  for(const [start,end,kind,label,pmids] of features){
    const feature={start,end,layer:kind==='deamidation'?'aging':kind,label,source:'UniProt',
      grade:pmids.length?'indexed':'annotation',refs:pmids};
    if(kind==='hydroxylation'){
      const species=label.split(';')[0].replace(/^\(\d[RS]\)-/,'').toLowerCase();
      feature.record=hydroxyRecords[species];
      feature.note=species==='hydroxyproline'?'Ring position unspecified. Not assigned to 3-Hyp or 4-Hyp.':
        'The chemistry link describes a product class. This annotation alone does not establish a route or damage.';
      if(!pmids.length)feature.note+=' No qualifying experimental citation in this annotation.';
    }
    all.push(feature);
  }
  for(const [n,row] of huvec)all.push({start:n,end:n,layer:'glycation',label:'Carboxymethyllysine',grade:'cells',
    refs:['34795246'],record:'cml',note:`Human endothelial cells · Supplementary Data 1, HUVEC sheet, row ${row}. Reported accession; a shared peptide need not resolve an isoform. This table pools conditions.`});
  for(const [key,[accession,positions]] of Object.entries(proteinAccessions)){
    if(accession!==id)continue;
    const p=pockets[key];
    for(const s of p.sites){
      const n=positions[s.seq],atom=s.atoms[s.focus][1];
      all.push({start:n,end:n,layer:'access',grade:'calculated',pdb:p.pdb,chain:p.chain,author:s.seq,key,atom,area:s.area,refs:[],
        label:`${atom} · ${s.area.toFixed(2)} Å²`,note:`${p.pdb} ${p.chain}:${s.res}${s.seq} · anchor atom only, 1.4 Å probe. Reference geometry, not a solved adduct or a reaction probability.`});
    }
  }
  return all.sort((a,b)=>a.start-b.start);
}
function sameSiteMarks(all){
  // Both sides must have source evidence at the same canonical position.
  const marks=new Set(all.filter(f=>f.layer==='ptm'&&f.grade==='indexed').map(f=>f.start));
  return new Set(all.filter(f=>observedSite(f)&&marks.has(f.start)).map(f=>f.start));
}
function proteinTime(id){
  const tissue=residueIndex.landmarks[id]?.retention;
  const context=residueIndex.tissueClocks[tissue];
  const hours=residueIndex.proteins[id].hours||[];
  const cells=hours.flatMap((pair,i)=>pair?[{cell:cellTypes[i],pair,hours:(pair[0]+pair[1])/2}]:[]);
  return {tissue,context,cells};
}
function siteObservations(){
  const result=[];
  for(const [id,gene] of humanIndex.entries){
    const entry=residueIndex.proteins[id];
    if(!entry.huvec&&!curatedSites[id]&&!entry.features?.some(f=>['redox','deamidation','hydroxylation'].includes(f[2])))continue;
    const all=residueFeatures(id);
    const positions=new Set(all.filter(observedSite).map(f=>f.start));
    for(const n of positions){
      const at=siteAt(all,n);
      const marks=at.filter(f=>f.layer==='ptm'&&f.grade==='indexed'&&f.start===f.end);
      const damage=at.filter(observedSite);
      result.push({id,gene,n,site:residueLabel(entry.seq,n),marks,damage,time:proteinTime(id),
        context:at.filter(f=>['function','access','binding'].includes(f.layer))});
    }
  }
  return result;
}
function filterObservations(rows,{chem,grade,partner,life,cell,days,tissue,proteinTissue,aa,q}){
  const terms=(q||'').trim().toUpperCase().replaceAll('HYDROXYLPROLINE','HYDROXYPROLINE')
    .replace(/\b([34])-?HYP\b/g,'$1-HYDROXYPROLINE').replace(/\bHYP\b/g,'HYDROXYPROLINE').split(/\s+/);
  return rows.flatMap(r=>{
    const {id,gene,site,time,context}=r;
    if(aa&&site[0]!==aa)return [];
    if(life==='retained'&&!time.context)return [];
    if(life==='cells'&&!time.cells.some(c=>(!cell||c.cell===cell)&&c.hours>=24*days))return [];
    if(tissue&&!residueIndex.proteins[id].rna?.[1].some(([i])=>residueIndex.tissues[i]===tissue))return [];
    if(proteinTissue&&!residueIndex.proteins[id].ms?.[1].some(([i])=>residueIndex.msTissues[i]===proteinTissue))return [];
    const damage=r.damage.filter(f=>(!chem||f.layer===chem)&&(!grade||f.grade===grade));
    if(!damage.length)return [];
    const marks=r.marks.filter(f=>{
      if(partner==='acetyl')return /^N6-acetyllysine\b/.test(f.label);
      if(partner==='functional')return context.some(c=>c.mark===f.label.split(';')[0]);
      return true;
    });
    if(['ptm','acetyl','functional'].includes(partner)&&!marks.length)return [];
    if(['function','binding','access'].includes(partner)&&!context.some(f=>f.layer===partner))return [];
    const search=[id,gene,proteinLabels(id),...damage.flatMap(f=>[f.label,f.record]),...marks.map(f=>f.label),...context.map(f=>f.label)].join(' ').toUpperCase();
    return terms.every(t=>/^[A-Z]\d+$/.test(t)&&t!==gene&&t!==id?t===site:search.includes(t))?[{...r,damage,marks}]:[];
  });
}
function residueCitation(ids){
  return ids.map(pmid=>refs[pmid]?cite([pmid]):outbound('https://pubmed.ncbi.nlm.nih.gov/'+pmid+'/','PMID '+pmid)).join(' ');
}
function siteBundle(rows,filters){
  const papers=new Set(['29449567','25613900']);
  const sites=rows.map(r=>{
    const {id,marks,damage,time,context}=r,{seq,version,rna,ms}=residueIndex.proteins[id];
    for(const f of [...marks,...damage,...context])f.refs.forEach(k=>papers.add(k));
    time.context?.[2].forEach(k=>papers.add(k));
    return {...r,version,uniprot:'https://www.uniprot.org/uniprotkb/'+id+'/entry',chain:chainPosition(id,r.n),sequenceWindow:seq.slice(Math.max(0,r.n-8),r.n+7),
      windowStart:Math.max(1,r.n-7),tissueMS:ms&&{source:'https://v25.proteinatlas.org/'+ms[0]+'/tissue',
        intensity:ms[1].map(([i,v])=>[residueIndex.msTissues[i],v])},
      tissueRNA:rna&&{source:'https://v25.proteinatlas.org/'+rna[0]+'/tissue',
        nTPM:rna[1].map(([i,v])=>[residueIndex.tissues[i],v])}};
  });
  return {schema:'residua/protein-sites/1',filters,sites,grades:siteGrades,release:humanIndex.release,
    inputs:residueIndex.inputs,license:humanIndex.license,attribution:'UniProt Consortium; Human Protein Atlas v25; Mathieson et al. (2018); Di Sanzo et al. (2021). See sources for experimental observations.',
    method:'Canonical 1-based positions. Same-site marks from separate studies do not establish competition or regulation. Tissue retention and primary-cell half-lives are separate contexts. Human Protein Atlas v25.1: top three positive tissues plus ties per assay. MS: median protein intensities in a 20-tissue single-donor panel. RNA: consensus nTPM across 51 tissues. Neither localizes a modification.',
    sources:Object.fromEntries([...papers].map(k=>[k,refs[k]||{url:'https://pubmed.ncbi.nlm.nih.gov/'+k+'/'}]))};
}
function siteCSV(bundle){
  const lines=[['UniProt','Gene','Canonical site','Chain label','Sequence version','Observation','System','Observation source','Observation note','Lysine PTMs','PTM sources','Functional evidence','Functional sources','Binding and structural context','Retention context','Retention sources','Cell half-lives (h)','Cell study','HPA v25.1 MS intensity','HPA v25.1 RNA nTPM','HPA source','UniProt source']];
  const values=rows=>rows?.map(([name,v])=>`${name}: ${v}`).join(' | ');
  for(const r of bundle.sites){
    const urls=list=>[...new Set(list.map(k=>bundle.sources[k].url))].join(' | ');
    const functions=r.context.filter(f=>f.mark&&r.marks.some(m=>m.label.split(';')[0]===f.mark));
    for(const f of r.damage)lines.push([r.id,r.gene,r.site,r.chain,r.version,f.label,siteGrades[f.grade],urls(f.refs),f.note,
      r.marks.map(m=>m.label).join(' | '),urls(r.marks.flatMap(m=>m.refs)),
      functions.map(c=>c.note).join(' | '),urls(functions.flatMap(c=>c.refs)),
      r.context.map(c=>[c.label,c.note,urls(c.refs)].filter(Boolean).join(' ')).join(' | '),
      r.time.context?.[1],urls(r.time.context?.[2]||[]),r.time.cells.map(c=>`${c.cell}: ${c.hours.toFixed(2)}`).join(' | '),
      r.time.cells.length?urls(['29449567']):'',values(r.tissueMS?.intensity),values(r.tissueRNA?.nTPM),
      r.tissueMS?.source||r.tissueRNA?.source,r.uniprot]);
  }
  return lines.map(row=>row.map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(',')).join('\r\n');
}
function investigationLink(){
  // The fragment works both on a local copy and on the published atlas.
  const field=$('#investigationHash');
  field.value=location.hash;
  field.hidden=false;
  field.select();
}
function siteSearch(params){
  const rows=siteObservations(),area=$('#residueLab');
  const options={
    chem:['Modification',[['','All observed classes'],...Object.entries(damageClasses)]],
    grade:['Evidence',[['','All experimental systems'],...[...observedGrades].map(k=>[k,siteGrades[k]])]],
    partner:['At the same position',[['','No requirement'],['ptm','Cited lysine PTM'],['functional','PTM with functional study'],['acetyl','Acetyllysine'],['binding','Binding feature'],['function','Functional feature'],['access','Structural anchor']]],
    aa:['Residue',[['','Any residue'],...[...new Set(rows.map(r=>r.site[0]))].sort().map(a=>[a,long(a)])]],
    life:['Protein lifetime',[['','Any / unknown'],['retained','Long-lived tissue pool'],['cells','Primary-cell half-life']]],
    cell:['Cell type',[['','Any primary cell'],...cellTypes.map(k=>[k,k])]],
    proteinTissue:['Peak tissue protein · MS',[['','Any / unknown'],...residueIndex.msTissues.map(k=>[k,k])]],
    tissue:['Peak tissue RNA',[['','Any / unknown'],...residueIndex.tissues.map(k=>[k,k])]]
  };
  area.innerHTML=`<div class="labChips" id="sitePresets"><button data-preset="lens">Glycation × PTMs in long-lived tissue</button>
    <button data-preset="functional">Only PTMs with functional studies</button>
    <button data-preset="cells">Half-life ≥ 7 days in cells</button><button data-preset="binding">Binding-site hits</button>
    <button data-preset="hyp">Hydroxyproline</button><button data-preset="all">All observations</button></div>
    <div class="labControls" id="siteFilters">${Object.entries(options).map(([k,[label,choices]])=>
      labSelect('rs-'+k,label,choices,labChoice(params,k,choices.map(c=>c[0])))).join('')}
    <label>Minimum days<input type="number" id="rs-days" min="0" max="36500" step="any" value="7"></label>
    <label>Gene, site or chemistry<input id="rs-q" type="search" placeholder="HBB, K92, CML"></label></div>
    <p class="labNote">Each row is one canonical position on one accession. PTM matches require a lysine annotation with an experimental citation. They suggest possible competition, not a regulatory effect or simultaneous occupancy. Pooled sites, projections and inferred annotations are excluded.</p>
    <div id="siteScope"></div><div class="labChips"><strong id="siteCount" role="status"></strong><button id="siteSave">JSON ↓</button><button id="siteCsv">CSV ↓</button>
    <button id="shareSites">Show link fragment</button><input aria-label="Investigation link fragment" id="investigationHash" readonly hidden></div>
    <div id="siteFound"></div><div class="labChips"><button id="siteBack">Previous</button><small id="sitePage"></small><button id="siteMore">Next</button></div>`;
  const get=k=>$('#rs-'+k);
  get('q').value=params.get('q')||'';
  if(params.has('days'))get('days').value=params.get('days');
  let start=0,matches,filters;
  const size=12;
  function render(){
    const slice=matches.slice(start,start+size);
    const count=new Set(matches.map(r=>r.id)).size;
    $('#siteCount').textContent=`${matches.length} position${matches.length===1?'':'s'} · ${count} protein${count===1?'':'s'}`;
    $('#siteSave').disabled=$('#siteCsv').disabled=!matches.length;
    $('#siteBack').disabled=!start;$('#siteMore').disabled=start+size>=matches.length;
    $('#sitePage').textContent=matches.length?`${start+1}–${start+slice.length} of ${matches.length}`:'';
    const label=f=>esc(f.label.split(';')[0])+' '+residueCitation(f.refs);
    $('#siteFound').innerHTML=slice.map(r=>{
      const {id,n,site,time}=r;
      const cellHours=time.cells.filter(c=>filters.life!=='cells'||(!filters.cell||c.cell===filters.cell)&&c.hours>=filters.days*24)
        .map(c=>`${c.cell} · ${(c.hours/24).toFixed(2)} d`).join('<br>');
      return `<article><div><small>${esc(r.gene.split(';')[0])} · ${id}</small><h3><a href="${labHref('proteome',id)}&pos=${n}">${esc(proteinLabels(id))} · ${site} ↗</a></h3>
        <small>${chainPosition(id,n)}</small></div><div><small>${[...new Set(r.damage.map(f=>siteGrades[f.grade]))].join(' / ')}</small>${r.damage.map(label).join('<br>')}</div>
        <div><small>Same-site PTMs</small>${r.marks.map(label).join('<br>')||'None indexed'}
        ${r.context.length?`<small>Context</small>${r.context.map(f=>`<div>${f.key?jump(`Calculated · ${f.pdb} ${esc(f.label)}`,labHref('protein',f.key)+'&site='+f.author):label(f)}${f.mark?`<p>${esc(f.note)}</p>`:''}</div>`).join('')}`:''}</div>
        <div><small>Lifetime context</small>${time.context?time.context[0]+' '+cite(time.context[2])+'<br>':''}${cellHours?cellHours+' '+cite(['29449567']):time.context?'':'Not indexed'}</div></article>`;
    }).join('')||'<p>No positions match these filters. Missing evidence does not rule out a modification.</p>';
  }
  function update(){
    filters=Object.fromEntries(Object.keys(options).map(k=>[k,get(k).value]));
    const cells=filters.life==='cells';
    for(const key of ['cell','days'])get(key).parentElement.hidden=!cells;
    filters.q=get('q').value;
    if(cells){
      filters.days=Math.max(0,Math.min(36500,+get('days').value||0));
      if(+get('days').value!==filters.days)get('days').value=filters.days;
    }
    else filters.cell='';
    $('#siteScope').innerHTML=(filters.life==='retained'?`<p>Long-lived pool = lens nuclear crystallins, skin collagen or lung elastin. This is tissue-level context, not the age of the sampled mark. ${cite(['18231610','10976109','2022748'])}</p>`:
      cells?`<p>Mean of two estimates in the same primary cell type, both R² &gt; 0.85. A modification can come from a different sample. ${cite(['29449567'])}</p>`:'')+
      (filters.chem==='hydroxylation'?`<p>Includes normal enzymatic modifications. A site does not identify the route. Unspecified hydroxyproline is not assigned to a ring carbon. ${jump('Explore 4-Hyp in 3D',labHref('hyp'))}</p>`:'')+
      (filters.partner==='functional'?'<p>Requires a curated study of the matching mark’s function, including engineered mimics. This is not proof that the modification regulates the protein in human tissue.</p>':'')+
      `<small>${outbound(residueIndex.inputs.uniprot[0],'UniProt Consortium')} · ${outbound('https://v25.proteinatlas.org/humanproteome/tissue/data','Human Protein Atlas v25.1')} ${cite(['25613900'])} · ${outbound(humanIndex.license,'CC BY 4.0')}. Peak = top three positive tissues plus ties per assay. MS: 20 tissues from one donor. RNA: 51 tissues. Neither locates a modification.</small>`;
    $('#investigationHash').hidden=true;
    rememberLab('proteome',{view:'sites',...filters});
    matches=filterObservations(rows,filters);start=0;render();
  }
  $('#sitePresets').onclick=e=>{
    const preset=e.target.dataset.preset;
    if(!preset)return;
    if(preset==='functional'){
      get('partner').value='functional';
      update();return;
    }
    for(const k of Object.keys(options))get(k).value='';
    get('q').value='';get('days').value=7;
    if(preset==='hyp'){
      get('chem').value='hydroxylation';get('aa').value='P';
    }else if(preset==='lens'||preset==='cells'){
      get('chem').value='glycation';get('partner').value='ptm';get('life').value=preset==='lens'?'retained':'cells';
    }else if(preset==='binding')get('partner').value='binding';
    update();
  };
  $('#siteSave').onclick=()=>downloadFile('residua-human-sites.json',JSON.stringify(siteBundle(matches,filters)),'application/json');
  $('#siteCsv').onclick=()=>downloadFile('residua-human-sites.csv',siteCSV(siteBundle(matches,filters)),'text/csv;charset=utf-8');
  $('#shareSites').onclick=investigationLink;
  $('#siteBack').onclick=()=>{start-=size;render();$('#siteCount').scrollIntoView();};
  $('#siteMore').onclick=()=>{start+=size;render();$('#siteCount').scrollIntoView();};
  $('#siteFilters').oninput=update;update();
}

function lifetimePanel(id){
  const {context,cells,tissue}=proteinTime(id);
  return `<div><small>Protein lifetime</small>${context?`<h3>${context[0]}</h3><p>${context[1]} ${cite(context[2])}</p>
      ${jump('Explore the residence model',labHref('clock',tissue))}
      ${tissue==='skin'?jump('Model a collagen bridge',labHref('architecture')):''}`:''}
    ${cells.length?`<h3>Primary-cell half-life</h3>${cells.map(({cell,pair,hours})=>`<div class="levelBar" title="Replicates: ${pair.join(' and ')} h"><span>${cell}</span><b style="--width:${100*hours/Math.max(...cells.map(c=>c.hours))}%"></b><strong>${hours.toFixed(1)} h</strong></div>`).join('')}
      <small>Mean of two estimates by gene, both R² &gt; 0.85. Not tissue turnover. ${cite(['29449567'])}</small>`:''}
    ${!context&&!cells.length?'<p>No tissue clock or paired cell estimates indexed for this entry. Unknown does not mean rapid turnover.</p>':''}</div>`;
}
function expressionPanel(id,assay){
  const data=residueIndex.proteins[id][assay],ms=assay==='ms';
  const tissues=ms?residueIndex.msTissues:residueIndex.tissues;
  const note=ms?'Median protein intensity · 20 tissues from one donor.':'Consensus RNA · 51 tissues, not a protein measurement.';
  return `<div><small>Tissue expression · ${ms?'Protein MS':'RNA'}</small>${data?`<h3>${ms?'Highest MS intensity':'Highest consensus nTPM'}</h3>
    ${data[1].map(([i,n])=>`<div class="levelBar"><span>${esc(tissues[i])}</span><b style="--width:${100*n/data[1][0][1]}%"></b><strong title="${n}">${ms?n.toExponential(2):n.toFixed(1)}</strong></div>`).join('')||'<p>No positive value in the panel.</p>'}
    <small>${outbound('https://v25.proteinatlas.org/'+data[0]+'/tissue','Human Protein Atlas v25.1 · '+data[0])} ${cite(['25613900'])} · ${outbound('https://www.proteinatlas.org/about/licence','CC BY 4.0')}. ${note} Top three positive values plus ties. Lens is outside this panel; these samples do not localize damage.</small>`:
    '<p>No positive value linked unambiguously to this entry. Multiple genes are not pooled.</p>'}</div>`;
}
function sequenceAtlas(id,requested,hidden,peptide,search){
  const root=$('#residueView'),{seq,version}=residueIndex.proteins[id],size=seq.length;
  const profile=residueIndex.landmarks[id],gene=proteinEntries.get(id)[1].split(';')[0];
  const features=residueFeatures(id),overlap=sameSiteMarks(features);
  const peptideStart=peptide?seq.indexOf(peptide)+1:0;
  let selected=Number.isInteger(requested)&&requested>0&&requested<=size?requested:
    peptideStart||profile?.focus||features.find(isModification)?.start||features[0]?.start||1;
  const layers=Object.keys(siteLayers),display=k=>!hidden.has(k);
  const link='https://www.uniprot.org/uniprotkb/'+id+'/entry';
  const spot=n=>residueLabel(seq,n);
  root.innerHTML=`<div class="labChips siteSwitches">${layers.map(k=>`<button data-layer="${k}" aria-pressed="${display(k)}">${siteLayers[k][0]}</button>`).join('')}</div>
    <div class="residueSpread"><div>
    <section class="sequenceStage labStage"><div class="seqHeader"><div><small>${id} · ${esc(gene)} · ${size.toLocaleString('en-US')} aa</small><h2>${esc(proteinLabels(id))}</h2></div>
      <span id="positionName"></span></div><div id="seqLanes"></div>
      <div class="sequenceRail"><div id="seqLetters"></div><input aria-label="Selected UniProt position" type="range" id="seqSlide" min="1" max="${size}" step="1"></div>
    <div class="seqFooter"><button id="prevResidue" aria-label="Previous annotated position">← Site</button>
      <label>UniProt <input aria-label="Go to UniProt position" type="number" id="seqGoto" min="1" max="${size}"></label>
      <button id="nextResidue" aria-label="Next annotated position">Site →</button></div>
      <small id="gradeKey">Evidence bar height: human sample, cells / indexed citation, model, then context. Select a position to see each source.</small></section>
    <div class="labChips" id="seqPick"></div><div class="proteinContext"></div>
    <details class="seqFull"><summary>Full canonical sequence · ${id} · SV ${version}</summary><pre></pre></details>
    </div><aside id="residueCard" class="labPaper"></aside></div>`;
  const slide=$('#seqSlide'),number=$('#seqGoto');
  $('.seqFull pre').textContent=seq.match(/.{1,50}/g).map((s,i)=>`${String(i*50+1).padStart(5)}  ${s.match(/.{1,10}/g).join(' ')}`).join('\n');
  const x=n=>size===1?50:(n-1)*100/(size-1);
  let positions=[];
  function tracks(){
    const visible=features.filter(f=>display(siteLane(f)));
    const raw=layers.filter(k=>display(k)&&siteLayers[k][1]).map(k=>{
      let items=visible.filter(f=>siteLane(f)===k);
      if(k==='overlap')items=[...overlap].map(start=>({start,end:start,label:'Modification + independently cited lysine PTM'}));
      if(k==='evidence')items=visible.filter(isModification);
      const points=new Map();
      for(const item of items){
        const old=points.get(item.start);
        const title=k==='evidence'?siteGrades[item.grade]:item.label;
        if(old){old.titles.add(title);old.end=Math.max(old.end,item.end);}
        else points.set(item.start,{...item,titles:new Set([title])});
      }
      return {k,points};
    });
    positions=[...new Set(raw.flatMap(({points})=>[...points.keys()]))].sort((a,b)=>a-b);
    const markers=raw.map(({k,points})=>{
      const [label,color]=siteLayers[k];
      return `<div class="seqLane" style="--mark:${color}"><span>${label}</span><div class="seqScale">${points.size?
        [...points].map(([n,f])=>{
          const title=spot(n)+' · '+[...f.titles].join(' / ');
          return `<button data-res="${n}" title="${esc(title)}" aria-label="${esc(title)}" style="left:${x(n)}%;--span:${x(f.end)-x(n)}%" class="${k==='evidence'?'grade-'+f.grade:k}"></button>`;
        }).join(''):'<em>Not indexed</em>'}</div><b>${points.size}</b></div>`;
    }).join('');
    const ticks=[...new Set([1,Math.round(size/2),size])];
    $('#seqLanes').innerHTML=`<div class="seqLane seqTicks"><span>Position</span><div>${ticks.map(n=>`<span>${n}</span>`).join('')}</div></div>
      ${markers||'<small>Enable a layer to see its positions.</small>'}<div class="seqGuide"><i></i></div>`;
    $('#gradeKey').hidden=!display('evidence')||!display('damage')&&!display('hydroxylation');
    $('#seqPick').innerHTML=positions.length?labSelect('positionPick','Jump to annotation',[['','Choose a position'],...positions.map(n=>
      [String(n),spot(n)+' · '+(visible.find(f=>f.start===n)?.label||'Same-site marks')])],'')+
      `<small>${positions.length} positions in visible layers</small>`:'<small>No annotations in the visible layers.</small>';
    if(positions.length)$('#positionPick').onchange=e=>{if(e.target.value)pick(+e.target.value);};
    $('.proteinContext').innerHTML=(display('life')?lifetimePanel(id):'')+
      ['ms','rna'].filter(display).map(k=>expressionPanel(id,k)).join('');
  }
  function inspect(n){
    const all=siteAt(features,n),visible=all.filter(f=>display(siteLane(f)));
    const note=display('overlap')&&overlap.has(n);
    const evidence=f=>display('evidence')?`<small class="sourceGrade">${siteGrades[f.grade]}</small>`:'';
    const panel=visible.map(f=>`<div class="positionFinding"><small>${siteLayers[siteLane(f)][0]}${f.end===f.start?'':` · ${f.start}–${f.end}`}</small>
      <h3>${esc(f.label)}</h3>${evidence(f)}
      ${f.note?`<p>${esc(f.note)}</p>`:''}${f.source?outbound(link,'UniProt')+' ':''}${residueCitation(f.refs)}
      ${f.record?linkTo(f.record,'Chemistry')+' '+jump('Knowledge profile',labHref('knowledge',f.record)):''}
      ${f.record==='hyp4'?jump('4-Hyp model',labHref('hyp')):''}
      ${f.key?jump('Open 3D neighborhood',labHref('protein',f.key)+'&site='+f.author)+' '+outbound(mappingURL(f.pdb),'SIFTS'):''}</div>`).join('');
    const el=$('#residueCard');
    const contest=id==='P68431'&&n===80?'H3':id==='P02768'&&n===223?'HSA':seq[n-1];
    el.innerHTML=`<small>${outbound(link,id)} · ${long(seq[n-1])}</small><h2>${spot(n)} <span>${chainPosition(id,n)}</span></h2>
      ${note?'<div class="samePosition"><b>Same lysine, different marks</b><p>Separate reports share this position. Competition and co-occupancy are not established.</p></div>':''}
      ${competitionSites[contest]?`<div class="labChips">${jump('Model alternative marks',labHref('competition',contest)+`&protein=${id}&pos=${n}`)}</div>`:''}
      ${panel||`<p>${all.length?'Annotations at this position are hidden.':'No annotation indexed here. This is not evidence of an unmodified residue.'}</p>`}
      ${id==='P15502'?`<p>Oxidation increased release of crosslink products during elastin proteolysis in vitro. No specific oxidized human position is assigned. ${cite(['21726534'])}</p>`:''}
      ${id==='P0CG48'?`<p>The 76-residue ubiquitin example maps to residues 609–684. ${jump('Scheck study',labHref('scheck','21'))}</p>`:''}
      <div class="labChips"><button id="savePosition">Export position ↓</button><button id="sharePosition">Show link fragment</button>
      <input aria-label="Investigation link fragment" id="investigationHash" readonly hidden></div>`;
    $('#sharePosition').onclick=investigationLink;
    $('#savePosition').onclick=()=>downloadFile(`${id}-${spot(n)}.json`,JSON.stringify({
      ...siteBundle([{id,gene,n,site:spot(n),time:proteinTime(id),marks:all.filter(f=>f.layer==='ptm'),
        damage:all.filter(isModification),context:all.filter(f=>['function','access','binding'].includes(f.layer))}],{allLayers:true}),
      sequence:seq
    }),'application/json');
  }
  function pick(n){
    if(!Number.isInteger(n)||n<1||n>size){number.value=selected;return;}
    selected=n;
    slide.value=number.value=n;
    $('#positionName').textContent=spot(n);
    $('#seqLanes').style.setProperty('--cursor',x(n)+'%');
    for(const b of root.querySelectorAll('.seqScale button'))b.setAttribute('aria-pressed',+b.dataset.res===n);
    const width=Math.min(size,matchMedia('(max-width:560px)').matches?9:15);
    const first=Math.max(1,Math.min(size-width+1,n-Math.floor(width/2)));
    $('#seqLetters').innerHTML=Array.from({length:width},(_,i)=>{
      const pos=first+i,matched=peptideStart&&pos>=peptideStart&&pos<peptideStart+peptide.length;
      return `<button data-res="${pos}" aria-pressed="${pos===n}" class="${positions.includes(pos)?'marked':''} ${matched?'peptideHit':''}">${seq[pos-1]}<small>${pos}</small></button>`;
    }).join('');
    if($('#positionPick'))$('#positionPick').value=positions.includes(n)?n:'';
    $('#prevResidue').disabled=!positions.some(p=>p<n);
    $('#nextResidue').disabled=!positions.some(p=>p>n);
    inspect(n);
    rememberLab('proteome',{id,pos:n,hide:[...hidden].join(','),...search()});
  }
  root.onclick=e=>{
    const target=e.target.closest('[data-res],[data-layer]');
    if(!target)return;
    const {res,layer}=target.dataset;
    if(res){
      const letter=target.closest('#seqLetters');
      pick(+res);
      if(letter)$('#seqLetters [aria-pressed=true]').focus({preventScroll:true});
    }else{
      if(hidden.has(layer))hidden.delete(layer);else hidden.add(layer);
      target.setAttribute('aria-pressed',display(layer));
      tracks();pick(selected);
    }
  };
  $('#prevResidue').onclick=()=>pick(positions.findLast(n=>n<selected));
  $('#nextResidue').onclick=()=>pick(positions.find(n=>n>selected));
  slide.oninput=()=>pick(+slide.value);
  number.onchange=()=>pick(+number.value);
  number.onkeydown=e=>{if(e.key==='Enter')pick(+number.value);};
  tracks();pick(selected);
}
