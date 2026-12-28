const humanStructures={
  Q15109:['2L7U','RAGE V domain · CEL-containing peptide'],
  O15527:['1EBM','OGG1 · oxidized DNA']
};
const offlineProteins=new Set([...Object.keys(humanStructures),...Object.values(proteinAccessions).map(p=>p[0])]);
function proteinMatches(query,scope){
  const q=query.trim().toUpperCase();
  const rows=humanIndex.entries.filter(([id,gene,,pdb])=>{
    if(scope==='local'&&!offlineProteins.has(id)||scope==='pdb'&&!pdb||scope==='none'&&pdb)return false;
    return !q||id.includes(q)||gene.toUpperCase().includes(q)||q.length===4&&pdb.split(';').includes(q);
  });
  if(q){
    const exact=([id,gene])=>id===q||gene.toUpperCase().split('; ').includes(q);
    return rows.filter(exact).concat(rows.filter(r=>!exact(r)));
  }
  return rows;
}
function proteinCoverage(){
  const withPDB=humanIndex.entries.filter(r=>r[3]);
  return {total:humanIndex.entries.length,linked:withPDB.length,unique:new Set(withPDB.flatMap(r=>r[3].split(';'))).size};
}
function proteomeLab(params){
  const scope=proteinCoverage(),initial=humanIndex.entries.find(r=>r[0]===params.get('id'))?.[0];
  $('#workArea').innerHTML=`<div class="labControls">
    <label>Gene, accession or PDB<input type="search" placeholder="AGER, ALB, P02768, 1EBM" id="proteinQuery"></label>
    ${labSelect('proteinScope','Coverage',[['all','All reviewed entries'],['local','In the offline atlas'],['pdb','With PDB links'],['none','No PDB link in snapshot']],initial?'all':'local')}
    <button id="proteinSave">Matching index ↓</button>${jump('Load local coordinates',labHref('springs')+'&import=1')}</div>
    <small>${scope.total.toLocaleString('en-US')} entries · ${scope.linked.toLocaleString('en-US')} with PDB cross-references · ${scope.unique.toLocaleString('en-US')} distinct PDB IDs · ${offlineProteins.size} accessions with offline examples</small>
    <div class="twoLab"><div class="labPaper"><div class="labControls"><button id="humanPrev">Previous</button><span id="humanCount" role="status"></span><button id="humanNext">Next</button></div>
      <div id="humanHits"></div></div><div class="labPaper" id="humanFocus"></div></div>
    <p class="labNote">Reviewed human reference proteome UP000005640 · UniProt release ${humanIndex.release}. This index lists canonical entry lengths and PDB cross-references, not coverage at each residue. A PDB entry can represent a fragment, variant or multi-protein complex. No PDB link does not mean no structure exists. UniProt, PDB and AlphaFold links require internet. Prediction availability was not checked.</p>
    <p class="labNote">${outbound(humanIndex.url,'UniProt Consortium · source TSV')} · ${outbound(humanIndex.license,'CC BY 4.0')} · reformatted and indexed in Residua.</p>`;
  const query=$('#proteinQuery'),filter=$('#proteinScope'),size=12;
  let results,start=0;
  function focus(row){
    const el=$('#humanFocus');
    if(!row){el.textContent='No matching entries. Try a shorter gene name or change the coverage filter.';return;}
    const [id,gene,length,pdb]=row,ids=pdb?pdb.split(';'):[],key=humanStructures[id];
    const local=Object.keys(proteinAccessions).filter(k=>proteinAccessions[k][0]===id);
    el.innerHTML=`<small>UniProt · ${id}</small><h2>${esc(gene)||id}</h2><p>${length} residues · ${ids.length} PDB cross-references</p>
      <div class="labChips">${outbound('https://www.uniprot.org/uniprotkb/'+id+'/entry','UniProt')}${outbound('https://alphafold.ebi.ac.uk/entry/'+id,'Check AlphaFold DB')}</div>
      ${key?`<h3>Bound modification</h3>${jump(key[0]+' · '+key[1],labHref('tour',key[0]))}<p>The modification is on the binding partner, not on the indexed human protein.</p>`:''}
      ${local.map(k=>{
        const p=pockets[k],positions=proteinAccessions[k][1];
        return `<h3>${p.name} · ${p.pdb}</h3>${finiteTable(['PDB site','UniProt','Site study'],p.sites.map(s=>[
          jump(p.chain+':'+s.res+s.seq,labHref('protein',k)+'&site='+s.seq),positions[s.seq],cite([s.ref])]))}
          <small>Reference coordinates, not solved adducts. Select a PDB site for its chemical context. ${k==='1UBQ'?'One repeat of polyubiquitin C.':''}</small>
          ${twinSystems[k]?labLink('twins',k):''}`;
      }).join('')}
      ${!key&&!local.length?'<p>No curated site correspondence in this edition. The links below do not assign a modification.</p>':''}
      ${ids.length?`<h3>PDB directory</h3><div class="structureList">${ids.map(k=>outbound('https://www.rcsb.org/structure/'+k,k)).join(' ')}</div>`:''}`;
    for(const button of page.querySelectorAll('[data-human]'))button.setAttribute('aria-pressed',button.dataset.human===id);
  }
  function show(){
    const part=results.slice(start,start+size);
    $('#humanHits').innerHTML=part.length?finiteTable(['Accession','Gene','PDB count'],part.map(([id,gene,,pdb])=>[
      `<button data-human="${id}">${id}</button>`,esc(gene)||'—',pdb?pdb.split(';').length:0])):'';
    $('#humanCount').textContent=part.length?`${start+1}–${start+part.length} / ${results.length}`:'0 entries';
    $('#humanPrev').disabled=start===0;$('#humanNext').disabled=start+size>=results.length;
    $('#proteinSave').disabled=!part.length;
    focus(part[0]);
  }
  function search(){
    start=0;results=proteinMatches(query.value,filter.value);
    if(!query.value&&filter.value==='local')results.sort(([a],[b])=>Number(b==='Q15109')-Number(a==='Q15109'));
    show();
  }
  $('#humanHits').onclick=e=>{
    const id=e.target.dataset.human;
    if(id)focus(results.find(r=>r[0]===id));
  };
  $('#humanNext').onclick=()=>{start+=size;show();};
  $('#humanPrev').onclick=()=>{start-=size;show();};
  query.value=initial||'';
  let defaultScope=!initial;
  query.oninput=()=>{if(defaultScope)filter.value=query.value?'all':'local';search();};
  filter.onchange=()=>{defaultScope=false;search();};
  $('#proteinSave').onclick=()=>downloadFile('human-structure-index.json',JSON.stringify({
    ...humanIndex,entries:results,filter:filter.value,query:query.value,scope:'Reviewed UP000005640; PDB links do not identify adduct sites'
  }),'application/json');
  search();
}
