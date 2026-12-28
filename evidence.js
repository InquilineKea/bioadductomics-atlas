const evidenceNotes={
  glucosepane:['Human matrix abundance and mechanical associations do not establish the effect of an individual bond.','How much change in mechanical properties is attributable to this bridge alone?'],
  cml:['Multiple convergent routes. Recovery can depend on reduction and sample preparation.','Which carbonyl source supplied the two-carbon group in a particular tissue?'],
  '4pm':['Preliminary enzyme-mediated probe attachment, not spontaneous protein–protein crosslinking.','What residue, linkage and functional consequence can be independently confirmed?'],
  cysme:['Site-specific human lens measurements; SAM transfer tested separately in a model.','Which route installs this mark in the intact lens?'],
  d2hg:['Cellular evidence and peptide standards. An author correction is linked.','Which sites have independently replicated occupancy measurements?'],
  l2hg:['Do not infer stereochemistry by mass. An author correction is linked.','Do orthogonal methods distinguish D and L products?'],
  midal:['Reversible linkage in specific systems, not a tissue clearance constant.','How persistent is the bridge on intact proteins under physiological turnover?'],
  hnek:['Two products on one residue do not constitute a bridge.','How does preparation change the recovered imine to Michael product ratio?'],
  'd:o6cm':['The earlier biochemical paper carries an expression of concern. Read the separate colon-cell report before drawing a conclusion.','Which results replicate across independent systems?']
};
// Evidence for a measurement is not automatically evidence for a mechanism.
const claimHistory={
  glucosepane:[
    ['10428377','Structure','Independent synthesis and characterization in a glucose / albumin model.'],
    ['11978796','Standard','Isotope-labelled reference standards; detection in human albumin and lens.'],
    ['12757388','Intermediate','The dicarbonyl was trapped on lysozyme. This does not assign every carbon in human tissue.'],
    ['15677467','Abundance','Human dermal collagen measurements. The kidney age trend differed.'],
    ['24060753','Structural prediction','Gautieri, Redaelli, Buehler and Vesentini predicted 14 candidate Lys–Arg pairs, not 14 experimentally localized crosslinks.'],
    ['27092586','Published DFT and MP2','Explicit waters at imidazole and hydroxyl sites were compared on a capped glucosepane model. These are not measurements of collagen stiffness.'],
    ['29929535','Joint disease','Circulating glucosepane and cartilage measures were associated in an animal study. Human plasma measurements do not locate a bridge in a knee.'],
    ['42035904','Site and function','Bone collagen I: some site-level mechanical correlations, weak or inconsistent between sexes.']
  ],
  cml:[
    ['3082871','Route','Oxidative cleavage of fructoselysine can yield CML and erythronic acid.'],
    ['8514858','Age association','Human skin collagen: a cross-sectional age contrast is not a formation rate.'],
    ['34795246','Site and function','Tubulin and histone sites were mapped. A phenotype after glyoxal exposure does not isolate the effect of one CML site.'],
    ['35626991','Assay and DFT','Global nucleophilicity ranks CML below lysine, unlike the fitted electrochemical response to 4-MBQ.']
  ],
  dehlnl:[['25153614','Fibril model','Dehydrolysinonorleucine represented a divalent enzymatic link in the Depalle and Buehler mesoscale study.']],
  lp:[['25153614','Fibril model','Lysyl pyridinoline represented a trivalent enzymatic link, not an AGE.']],
  albumin:[['27684351','Plasma measurement','The T3 table includes 43 signals, not 43 distinct Cys34 adducts. Several features localized outside Cys34 or reflected metal ions.']],
  cel:[['21565706','Bound peptide','Solution NMR of a CEL peptide with the RAGE V domain. Not a covalent link to the receptor.'],
    ['35626991','DFT','Global indices were calculated; the paired response area was not tabulated.']],
  pyrr:[['35626991','DFT','A calculated electronic descriptor, not an assay rate.']],
  pentosidine:[['35626991','DFT','Global reactivity indices, not a measure of collagen stiffness.']],
  'd:og':[['10706276','Structure','The engineered OGG1 complex contains an extrahelical damaged nucleotide. Recognition is not a DNA–protein crosslink.']],
  glnlys:[['32820897','Synthetic comparator','An engineered Glu–Lys isopeptide network traps a collagen mimetic. Not evidence of spontaneous collagen aging.']],
  hemithio:[
    ['30894531','Initial interpretation','Histone experiments reported a deglycase role for DJ-1.'],
    ['31653696','Alternative','Loss of labile adducts can follow depletion of free methylglyoxal.'],
    ['36820886','Reassessment','The Scheck group distinguished preventing glycation from erasing existing products.'],
    ['37060572','Kinetic evidence','Kinetic analysis favored glyoxalase activity over direct deglycation.'],
    ['41414978','Different substrate','A later report describes DJ-1 and SIRT2 activity on lysine-derived products, not direct removal of stable AGEs in general.']
  ],
  ghdh:[
    ['38942948','Review','Structural assignments require more than an intact mass.'],
    ['PPR1028642','Preprint','Cyclic GH-DH predominated over isobaric open-chain CMA in the tested systems. Tissue assignments remain separate questions.']
  ],
  mgh1:[
    ['34083524','Site context','Sequence context and a nearby tyrosine influenced product selection.'],
    ['40827554','Function','Site glycation was modulated in ubiquitin. Chain formation was not impaired in the reported in vitro assay.']
  ],
  dgmgo:[
    ['38752800','Cells','Detection of a dG–lysine product after exposure; the remnant alone does not name the protein.'],
    ['41995195','Processing','Isotope-dilution quantitation and evidence for SPRTN-dependent processing in cells.']
  ],
  cysme:[['22542751','Occupancy','Human lens γD-crystallin Cys110 approached 70% in the study. A separate SAM model does not prove the in vivo donor.']],
  '4pm':[
    ['PPR979464','Preprint','Probe-associated enrichment in human astrocytes; neither the residue nor an interprotein bridge is established.'],
    ['rangan','Abstract','Reduced labelling with a TGM2 inhibitor supports an enzyme hypothesis, not spontaneous crosslinking.']
  ],
  'd:o6cm':[
    ['23335782','Caution','Biochemical MGMT report; see the linked expression of concern.'],
    ['34115837','Cells','A separate report studied MGMT-dependent repair in colon epithelial cells.']
  ]
};
for(const id of ['mgh1','mgh2','mgh3']){
  (claimHistory[id]??=[]).unshift(['22591136','Titration and DFT','NMR pKₐ values and quantum energies refer to distinct substituents on the MG-H ring.']);
}
const recordClaims=k=>claimHistory[k==='cma'?'ghdh':k]||[];
function recordPapers(k){
  return [...new Set([...fieldRecord(k).refs,...recordClaims(k).map(([id])=>id),...fateOf(k)[2],
    ...profileByKey.get(k)?.refs||[],...[...priorSteps(k),...laterSteps(k)].flatMap(e=>e.refs),
    ...tissueStudies.filter(t=>t.links.includes(k)).flatMap(t=>t.refs),
    ...knowledgeFindings.filter(([keys])=>keys.split(' ').includes(k)).flatMap(row=>row[3].split(' '))])];
}
// Europe PMC lists page references but no notice PMID for these two papers.
const publisherCorrections={
  '16847857':['10.1002/anie.200890204','Figure 1b: the unmodified myoglobin label should read m/z 16962, not 16692.'],
  '20550124':['10.1021/tx100339e','The acetaldehyde drawing in Scheme 1 and the contents graphic was corrected to CH₃CHO.']
};
function paperNotice(id){
  const p=literature.papers[id];
  if(!p)return '';
  const notices=[...(p.flags||[]).map(esc),...(p.notices||[]).map(([type,n])=>{
    if(n)return outbound(`https://pubmed.ncbi.nlm.nih.gov/${n}/`,esc(type)+' '+esc(n));
    const correction=publisherCorrections[id];
    return correction?outbound('https://doi.org/'+correction[0],'Publisher correction'):esc(type)+' · check source';
  })];
  return notices.length?`<span class="noticeMark">${notices.join(' · ')}</span>`:'';
}
function bibtexFor(id){
  const r=refs[id],p=literature.papers[id];
  const fields={title:r.title,author:p?.authors?.join(' and ')||r.author,journal:r.journal,year:r.year,doi:p?.doi,url:r.url};
  return '@'+(r.pmid?'article':'misc')+'{residua'+id+',\n'+Object.entries(fields).filter(([,v])=>v)
    .map(([key,v])=>`  ${key} = {${String(v).replace(/[{}]/g,'').replace(/[&%#_]/g,'\\$&')}}`).join(',\n')+'\n}';
}
function atlasDataset(){
  return {schema:graphSchema,graph:damageGraph(),snapshot:literature.retrieved,
    provenance:{structures:methodText,benchmarks:'NIST CCCBDB B3LYP/cc-pVTZ; [symmetry, cm-1, scaled cm-1, IR km/mol, Raman A^4/u]',solution:'OpenMOPAC PM7 fixed geometry single points; heat kcal/mol, charges e, COSMO eps 78.4',experiments:rateNote},
    rows,lesions,rnaRecords,refs,lab,stories,evidenceNotes,claimHistory,shifts,experiments,tissueStudies,pathways,fateGroups,metabolicBranches,downstream,cellularZones,mechanismPaths,
    donorMap,transformations,competitionSites,physicalNotes,experimentalIR,cd2oReference,diagnosticIons,isobarTests,repairProfiles,historyEdges,residenceModels,
    chemicalLives:{lifeSides,originInputs,endpointAliases,silentCases,stereoSeries,exposureGroups,bloodCarriers,bloodTables,artifactCases,boneCrosslinks,effectCases},
    formaldehydeS1:{source:'29140697',columns:['method','CO_A','CH_A','HCH_deg','out_of_plane_deg'],values:excitedFormaldehyde},
    structures,electrons,pockets,proteinAccessions,collagen,twinSystems,benchmarks,solution,literature,publisherCorrections,
    humanIndex,residueIndex,complexes,adductBench,scheckData,forceAnchors,historyChapters,historyComparisons,stepEvidence,knowledge:knowledgeBundle(allFields().map(knowledgeProfile)),
    universe:universeScenes(0),glucoseDensity};
}
function paperGraph(id){
  const papers=literature.papers;
  const incoming=Object.keys(refs).filter(k=>papers[k]?.cites?.includes(id));
  const outgoing=(papers[id]?.cites||[]).filter(k=>refs[k]);
  const h=Math.max(110,32*Math.max(incoming.length,outgoing.length)+16),mid=h/2;
  const y=(i,n)=>mid+(i-(n-1)/2)*32;
  const graph=[incoming,outgoing].map((ids,side)=>ids.map((key,i)=>{
    const x=side?515:85,v=y(i,ids.length);
    return `<g data-paper="${key}">${line(x,v,300,mid,'#a6bcab')}${dot(x,v,11,side?'#a4472b':'#136e60')}
      ${txt(x+(side?19:-19),v+4,'#'+refs[key].number,14,side?'start':'end')}<title>${esc(refs[key].title)}</title></g>`;
  }).join('')).join('');
  return `<small>Citing (${incoming.length}) → selected → cited (${outgoing.length})</small>`+
    svg(600,h,'Direct citations, selected source in center',graph+dot(300,mid,33,'#113d3e')+
    `<text fill="white" font-size="16" x="300" y="${mid+6}" text-anchor="middle">#${refs[id].number}</text>`)+
    `<div class="labChips">${[...incoming,...outgoing].map(k=>`<button data-paper="${k}" title="${esc(refs[k].title)}">#${refs[k].number} · ${refs[k].year}</button>`).join('')}</div>`;
}
function evidenceLab(params){
  const fields=allFields(),papers=Object.keys(refs).sort((a,b)=>parseInt(refs[a].year)-parseInt(refs[b].year));
  const indexed=new Map(fields.map(k=>[k,recordPapers(k)]));
  const start=labChoice(params,'id',fields,'cml');
  $('#workArea').innerHTML=`<div class="labControls">${labSelect('dossier','Record',fields.map(k=>[k,fieldDomain(k)+' · '+fieldRecord(k).name]),start)}
    <button id="exportDB">Atlas JSON ↓</button><button id="exportBib">Filtered BibTeX ↓</button><a class="jump" id="evidenceGraph">Explore connections →</a></div>
    <div id="dashboard" class="twoLab"></div><div id="claimTrail"></div><h2>Publication trail</h2>
    <div class="labControls">${searchBox('Title, author, year or identifier')}
      ${labSelect('paperFilter','Collection',[['record','Record and context'],['all','All sources'],['lab','Scheck publication list'],['flag','Publication notices'],['graph','Indexed references']],'record')}
      <label>Open question<input id="askEvidence" placeholder="e.g. stereochemistry" type="search"></label></div>
    <div id="questionResults"></div><div class="fieldBrowser"><div class="branchList" id="pubList"></div><div class="labPaper" id="pubRead"></div></div>
    <p class="labNote">Europe PMC metadata snapshot ${literature.retrieved}. Direct references are available for selected papers only; missing edges or notices do not imply absence. The timeline uses publication years, not priority claims. Coauthor links use displayed name matches, not verified identities or lab affiliations. Questions are editorial. No association is automatically treated as causal.</p>`;
  const dossier=$('#dossier'),filter=$('#paperFilter'),query=$('#query');
  let chosen,hits;
  function summary(){
    const k=dossier.value,r=fieldRecord(k),protein=!k.includes(':'),studies=tissueStudies.filter(t=>t.links.includes(k)),exps=protein?recordRates(r):[];
    const sites=Object.entries(pockets).flatMap(([key,p])=>p.sites.filter(s=>s.record===k).map(s=>jump(key+' · '+s.seq,labHref('protein',key)+'&site='+s.seq)));
    const note=evidenceNotes[k],claims=recordClaims(k);
    $('#evidenceGraph').href=labHref('graph',k);
    $('#dashboard').innerHTML=`<div class="labPaper">${reported(r.level)}<h2>${r.name}</h2><p>${r.text||r.change} ${cite(r.refs)}</p>
      ${note?`<p>${note[0]}</p><small>Open question</small><p>${note[1]}</p>`:''}${fieldLink(k)}${repairCard(k)}</div>
      <div class="labPaper"><h3>Evidence and gaps</h3>${labLink('knowledge',k)}${finiteTable(['Field','Curated scope'],[
        ['System',levelKey[r.level]||r.level],['Motif or symbol',r.motif||r.symbol||r.product],['Reference sites',sites.join(' ')||'None mapped here'],
        ['Kinetic records',exps.length?jump(exps.length+' entries · check system','#omics?mode=rates'):'None curated'],
        ['Tissue panels',studies.map(t=>jump(t.name,labHref('aging',t.id))).join(' ')||'None linked'],
        ['Calculated model',structures[r.id]?jump('PM7 · isolated','#molecules?id='+r.id):'None by this ID'],
        ['Claim-level review',claims.length?claims.length+' notes below':'Not separately graded'],
        ['Causality in aging','Not inferred from detection']])}
      ${protein?measurementSummary(r):`<p>${r.impact||r.fate}</p>`}</div>`;
    $('#claimTrail').innerHTML=claims.length?`<h3>What changed with the evidence?</h3>`+
      finiteTable(['Paper','Question','Reported result and limits'],claims.map(([id,topic,text])=>[
        `<button class="text" data-paper="${id}">${refs[id].year} · #${refs[id].number}</button>`+paperNotice(id),topic,text])):'';
    filter.value='record';query.value='';chosen=r.refs[0];list();
  }
  function inspect(id){
    chosen=id;
    const out=$('#pubRead'),p=literature.papers[id];
    if(!refs[id]){out.textContent='No papers match.';return;}
    const authors=p?.authors||[];
    const shared=authors.map(a=>[a,papers.filter(k=>literature.papers[k]?.authors?.includes(a)).length]).filter(([,n])=>n>1);
    const linked=fields.filter(k=>indexed.get(k).includes(id));
    out.innerHTML=`${formatted(refs[id])}${publisherCorrections[id]?`<p>${publisherCorrections[id][1]}</p>`:''}
      ${p?.pmc&&/^PMC\d+$/.test(p.pmc)?outbound('https://pmc.ncbi.nlm.nih.gov/articles/'+p.pmc+'/','Article & figures at PMC'):''}
      <div class="labChips"><button id="oneBib">BibTeX ↓</button>${lab.includes(id)?jump('Scheck group · #'+(lab.indexOf(id)+1),'#scheck'):''}${linked.map(k=>`<button data-dossier="${k}">${fieldRecord(k).name}</button>`).join('')}</div>
      <h3>Direct citations</h3>${paperGraph(id)}<h3>Shared authors</h3>
      <div class="labChips">${shared.map(([a,n])=>`<button data-author="${esc(a)}">${esc(a)} · ${n}</button>`).join('')||'No shared name in the indexed metadata.'}</div>`;
    $('#oneBib').onclick=()=>downloadFile('residua-'+id+'.bib',bibtexFor(id),'application/x-bibtex');
    page.querySelectorAll('#pubList button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.paper===id));
  }
  function list(){
    const q=normalize(query.value);
    hits=papers.filter(k=>{
      const p=literature.papers[k],r=refs[k];
      if(filter.value==='record'&&!indexed.get(dossier.value).includes(k)||filter.value==='lab'&&!lab.includes(k)||filter.value==='flag'&&!paperNotice(k)||filter.value==='graph'&&!p?.cites?.length)return false;
      return normalize([k,r.year,r.title,r.journal,r.author,p?.doi,p?.authors?.join(' ')].join(' ')).includes(q);
    });
    $('#pubList').innerHTML=`<small>${hits.length} papers · earliest first</small>`+hits.map(k=>`<button data-paper="${k}"><small>${refs[k].year} · #${refs[k].number}</small>${esc(refs[k].title)}</button>`).join('');
    $('#exportBib').disabled=!hits.length;inspect(hits.includes(chosen)?chosen:hits[0]);
  }
  $('#workArea').onclick=e=>{
    const btn=e.target.closest('[data-paper],[data-dossier],[data-author]');if(!btn)return;
    if(btn.dataset.paper){
      chosen=btn.dataset.paper;
      if(!hits.includes(chosen)){filter.value='all';query.value='';list();}
      else inspect(chosen);
      if(btn.closest('#claimTrail'))$('#pubRead').scrollIntoView({block:'center'});
    }
    if(btn.dataset.dossier){dossier.value=btn.dataset.dossier;summary();}
    if(btn.dataset.author){filter.value='all';query.value=btn.dataset.author;list();}
  };
  $('#askEvidence').oninput=e=>{
    const q=normalize(e.target.value);
    $('#questionResults').innerHTML=q?Object.entries(evidenceNotes).filter(([,notes])=>normalize(notes[1]).includes(q)).map(([k,v])=>`<p><button data-dossier="${k}">${fieldRecord(k).name}</button> · ${v[1]}</p>`).join('')||'No matching curated question.':'';
  };
  $('#exportDB').onclick=()=>downloadFile('residua-v2.json',JSON.stringify(atlasDataset()),'application/json');
  $('#exportBib').onclick=()=>downloadFile('residua.bib',hits.map(bibtexFor).join('\n\n'),'application/x-bibtex');
  dossier.onchange=summary;filter.onchange=query.oninput=list;summary();
}
