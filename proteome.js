const humanStructures={
  Q15109:['2L7U','RAGE V domain · CEL-containing peptide'],
  O15527:['1EBM','OGG1 · oxidized DNA']
};
const offlineProteins=new Set([...Object.keys(humanStructures),...Object.values(proteinAccessions).map(p=>p[0])]);
function proteinMatches(query,scope){
  const q=query.trim().toUpperCase();
  const peptide=q.startsWith('PEP:')?q.slice(4).trim():'';
  const rows=humanIndex.entries.filter(([id,gene,,pdb])=>{
    if(scope==='local'&&!offlineProteins.has(id)||scope==='pdb'&&!pdb||scope==='none'&&pdb)return false;
    const profile=residueIndex.landmarks[id],protein=residueIndex.proteins[id];
    if(scope==='priority'&&!profile||scope==='observed'&&!observedProteins.has(id))return false;
    if(peptide)return protein.seq.includes(peptide);
    return !q||id.includes(q)||gene.toUpperCase().includes(q)||q.length===4&&pdb.split(';').includes(q)||
      profile&&`${profile.group} ${profile.name}`.toUpperCase().includes(q);
  });
  if(q){
    const exact=([id,gene])=>id===q||gene.toUpperCase().split('; ').includes(q);
    return rows.filter(exact).concat(rows.filter(r=>!exact(r)));
  }
  return rows;
}
const observedProteins=new Set(siteObservations().map(s=>s.id));
function proteinCoverage(){
  const withPDB=humanIndex.entries.filter(r=>r[3]);
  return {total:humanIndex.entries.length,linked:withPDB.length,unique:new Set(withPDB.flatMap(r=>r[3].split(';'))).size};
}
function proteomeLab(params){
  const scope=proteinCoverage(),initial=proteinEntries.has(params.get('id'))?params.get('id'):'P02511';
  const sites=params.get('view')==='sites';
  $('#workArea').innerHTML=`<div class="residueTabs">
    <a href="${labHref('proteome')}" ${sites?'':'aria-current="page"'}>Sequence atlas</a>
    <a href="${labHref('proteome')}&view=sites&chem=glycation&partner=ptm&life=retained" ${sites?'aria-current="page"':''}>Find same-site marks</a>
    <small>${observedProteins.size} proteins with indexed experimental sites</small></div>
    <section id="residueLab"></section>`;
  if(sites){siteSearch(params);return;}
  const landmarks=Object.entries(priorityGroups).flatMap(([group,ids])=>ids.map(id=>[id,`${group} · ${proteinLabels(id)}`]));
  $('#residueLab').innerHTML=`<div class="labControls residueSearch">
    ${labSelect('spotlight','Featured proteins',[['','Choose a protein'],...landmarks],initial)}
    <label>Gene, protein group, ID or peptide<input type="search" placeholder="ALB, P02768, 1EBM, pep:AHDGGR" id="proteinQuery"></label>
    ${labSelect('proteinScope','Coverage',[['all','All reviewed entries'],['observed','Experimental sites'],['priority','Featured proteins'],['local','Local structures'],['pdb','With PDB links'],['none','No PDB link in snapshot']],'all')}
    <div id="matchChoice"></div></div>
    <div id="residueView"></div>
    <details id="proteinDirectory" class="labPaper"><summary>Protein directory &amp; structure links · ${scope.total.toLocaleString('en-US')} entries</summary>
    <div class="labChips"><button id="proteinSave">Matching index ↓</button>${jump('Load local coordinates',labHref('springs')+'&import=1')}</div>
    <small>${scope.linked.toLocaleString('en-US')} with PDB cross-references · ${scope.unique.toLocaleString('en-US')} distinct PDB IDs · ${offlineProteins.size} accessions with offline structures</small>
    <div class="twoLab"><div class="labPaper"><div class="labControls"><button id="humanPrev">Previous</button><span id="humanCount" role="status"></span><button id="humanNext">Next</button></div>
      <div id="humanHits"></div></div><div class="labPaper" id="humanFocus"></div></div>
    <p class="labNote">A PDB entry can represent a fragment, variant or multi-protein complex. No PDB link does not mean no structure exists. UniProt, PDB and AlphaFold links require internet. Prediction availability was not checked.</p></details>
    <p class="labNote">Canonical sequences and selected features from ${outbound(residueIndex.inputs.uniprot[0],'UniProt Consortium · UP000005640')} ${humanIndex.release} · ${outbound(humanIndex.license,'CC BY 4.0')}. A sequence is not evidence of modification. Unmarked positions have no matching annotation here. Use <b>pep:</b> for an exact peptide substring; the first occurrence in each protein is selected.</p>`;
  const query=$('#proteinQuery'),filter=$('#proteinScope'),size=12;
  let results,start=0,loaded=false;
  const hidden=new Set((params.get('hide')||'').split(',').filter(k=>Object.hasOwn(siteLayers,k)));
  function focus(row){
    const el=$('#humanFocus');
    $('#spotlight').value=row&&residueIndex.landmarks[row[0]]?row[0]:'';
    if(!row){
      el.textContent=$('#residueView').textContent='No matching entries. Try a different sequence or coverage filter.';
      rememberLab('proteome',{q:query.value,scope:filter.value});return;
    }
    const [id,gene,length,pdb]=row,ids=pdb?pdb.split(';'):[],key=humanStructures[id];
    $('#currentHit').value=id;
    const peptide=query.value.trim().toUpperCase().match(/^PEP:\s*(\w+)/)?.[1];
    const n=!loaded&&id===initial?+params.get('pos'):0;
    sequenceAtlas(id,n,hidden,peptide,()=>({q:query.value,scope:filter.value==='all'?'':filter.value}));
    loaded=true;
    const local=Object.keys(proteinAccessions).filter(k=>proteinAccessions[k][0]===id);
    el.innerHTML=`<small>UniProt · ${id}</small><h2>${esc(gene)||id}</h2><p>${length} residues · ${ids.length} PDB cross-references</p>
      <div class="labChips">${outbound('https://www.uniprot.org/uniprotkb/'+id+'/entry','UniProt')}${outbound('https://alphafold.ebi.ac.uk/entry/'+id,'Check AlphaFold DB')}</div>
      ${['P02452','P08123'].includes(id)?`<h3>Collagen I · Buehler studies</h3>
        <p>Fourteen glucosepane candidate pairs were predicted from a fibril model. A separate simulation varied crosslink density and mechanics. ${cite(['24060753','25153614'])}</p>
        <div class="labChips">${jump('Model vs human bone',lifeURL('effects',{id:'glucosepane'}))}${jump('Fibril mechanics',lifeURL('effects',{id:'dehlnl'}))}${labLink('hyp')}</div>`:''}
      <div class="labChips">${effectCases.filter(c=>c.protein===id).map(c=>jump(c.test,lifeURL('effects',{id:c.record,case:c.index}))).join('')}
        ${Object.entries(bloodCarriers).filter(([,c])=>c.id===id).map(([carrier])=>jump('Blood recorder',lifeURL('recorders',{carrier}))).join('')}</div>
      ${key?`<h3>Bound modification</h3>${jump(key[0]+' · '+key[1],labHref('tour',key[0]))}<p>The modification is on the binding partner, not on the indexed human protein.</p>`:''}
      ${local.map(k=>{
        const p=pockets[k],positions=proteinAccessions[k][1];
        return `<h3>${p.name} · ${p.pdb}</h3>${finiteTable(['PDB site','UniProt','Site study'],p.sites.map(s=>[
          jump(p.chain+':'+s.res+s.seq,labHref('protein',k)+'&site='+s.seq),positions[s.seq],cite([s.ref])]))}
          <small>Reference coordinates, not solved adducts. Select a PDB site for its chemical context. ${k==='1UBQ'?'One repeat of polyubiquitin C.':''}</small>
          ${jump('Map local crowding',lifeURL('access',{id:k}))}
          ${twinSystems[k]?labLink('twins',k):''}`;
      }).join('')}
      ${!key&&!local.length?'<p>No local structure for this entry. PDB links alone do not assign a modification.</p>':''}
      ${ids.length?`<h3>PDB directory</h3><div class="structureList">${ids.map(k=>outbound('https://www.rcsb.org/structure/'+k,k)).join(' ')}</div>`:''}`;
    for(const button of page.querySelectorAll('[data-human]'))button.setAttribute('aria-pressed',button.dataset.human===id);
  }
  function show(selected){
    const part=results.slice(start,start+size);
    $('#matchChoice').innerHTML=part.length?labSelect('currentHit',`${results.length.toLocaleString('en-US')} matches · ${start+1}–${start+part.length}`,
      part.map(([id,gene])=>[id,`${gene.split(';')[0]||'—'} · ${id}`]),part[0][0]):'No matches';
    if(part.length)$('#currentHit').onchange=e=>focus(proteinEntries.get(e.target.value));
    $('#humanHits').innerHTML=part.length?finiteTable(['Accession','Gene','PDB count'],part.map(([id,gene,,pdb])=>[
      `<button data-human="${id}">${id}</button>`,esc(gene)||'—',pdb?pdb.split(';').length:0])):'';
    $('#humanCount').textContent=part.length?`${start+1}–${start+part.length} / ${results.length}`:'0 entries';
    $('#humanPrev').disabled=start===0;$('#humanNext').disabled=start+size>=results.length;
    $('#proteinSave').disabled=!part.length;
    focus(part.find(([id])=>id===selected)||part[0]);
  }
  function search(selected){
    results=proteinMatches(query.value,filter.value);
    if(!query.value)results.sort(([a],[b])=>Number(!!residueIndex.landmarks[b])-Number(!!residueIndex.landmarks[a]));
    const index=selected?results.findIndex(([id])=>id===selected):0;
    start=Math.max(0,Math.floor(index/size)*size);show(selected);
  }
  $('#humanHits').onclick=e=>{
    const id=e.target.dataset.human;
    if(id)focus(results.find(r=>r[0]===id));
  };
  $('#humanNext').onclick=()=>{start+=size;show();};
  $('#humanPrev').onclick=()=>{start-=size;show();};
  query.value=params.get('q')||'';
  filter.value=labChoice(params,'scope',Array.from(filter.options,o=>o.value));
  query.oninput=filter.onchange=()=>search();
  $('#spotlight').onchange=e=>{
    if(!e.target.value)return;
    query.value='';filter.value='all';search(e.target.value);
  };
  $('#proteinSave').onclick=()=>downloadFile('human-structure-index.json',JSON.stringify({
    ...humanIndex,entries:results,filter:filter.value,query:query.value,scope:'Reviewed UP000005640; PDB links do not identify adduct sites'
  }),'application/json');
  search(initial);
}
