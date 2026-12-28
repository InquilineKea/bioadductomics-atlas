// Optional data-only refresh. Review revisions before changing any pin.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';

async function checked(url,digest,release){
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(60000)});
  assert(response.ok,`${url} ${response.status}`);
  if(release)assert.equal(response.headers.get('x-uniprot-release'),release);
  const text=await response.text();
  assert.equal(createHash('sha256').update(text).digest('hex'),digest,url);
  return text;
}
const entries={
  '2L7U':['21565706','1dc0b291920b53616773b82f47cd88cc3ede07ec21a1c6cbd15955da440696e3',25,112],
  '1EBM':['10706276','1a6e3cf96700a88e73d7a47c9388bc9f9c57f1b7090995eb9a8b55519c4d8196',1,344],
  '6VZX':['32820897','6451ee1fdd03b9335c70dbbcc416c68b3d63000cd728b0bf2ed71c99d354e2c6',1,72]
};
const pairs=['A','B','C'].map((c,i)=>[`${c}:LYS11 NZ`,`${'BCA'[i]}:GLU13 CD`]);
function extract(pdb,block,size){
  const atoms=block.split('\n').filter(l=>/^(ATOM  |HETATM)/.test(l)&&' A'.includes(l[16])&&
    ['C','O','N','S','P'].includes(l.slice(76,78).trim())&&!['HOH','ACE','NH2'].includes(l.slice(17,20)))
    .map(l=>[l[21]+':'+l.slice(17,20).trim()+l.slice(22,26).trim(),l.slice(12,16).trim(),l.slice(76,78).trim(),
      ...[30,38,46].map(i=>Number(l.slice(i,i+8)))]);
  assert(atoms.every(a=>a.slice(3).every(Number.isFinite)));
  const trace=atoms.filter(([,name])=>name==='CA'||name==="C1'").map(([label,,, ...p])=>[label,...p]);
  assert.equal(new Set(trace.map(r=>r[0])).size,size);
  assert.equal(trace.length,size);
  const target=pdb==='1EBM'?'C:8OG25':'B:KPI4';
  const centers=pdb==='6VZX'?atoms.filter(a=>pairs.flat().includes(a[0]+' '+a[1])):
    atoms.filter(([label,name])=>label===target&&(pdb==='1EBM'?/^[CNO]\d$/.test(name):/^(NZ|CX1|C1|CX2|O1|O2)$/.test(name)));
  assert.equal(centers.length,pdb==='1EBM'?12:6);
  const near=new Set(atoms.filter(a=>centers.some(b=>Math.hypot(...a.slice(3).map((v,i)=>v-b[3+i]))<=5)).map(a=>a[0]));
  return {trace,pocket:atoms.filter(a=>near.has(a[0])),markers:centers.map(a=>a[0]+' '+a[1])};
}
const complexes={};
for(const [id,[ref,digest,count,size]] of Object.entries(entries)){
  const url=`https://files.rcsb.org/download/${id}.pdb`,text=await checked(url,digest);
  assert(text.includes('PMID   '+ref));
  const blocks=text.split('ENDMDL').filter(s=>s.includes('ATOM  '));
  assert.equal(blocks.length,count);
  const models=blocks.map(s=>extract(id,s,size));
  complexes[id]={url,ref,digest,models};
  if(id==='6VZX'){
    const links=text.split('\n').filter(l=>l.startsWith('LINK')&&l.includes(' NZ ')).map(l=>
      [0,30].map(i=>l[i+21]+':'+l.slice(i+17,i+20).trim()+l.slice(i+22,i+26).trim()+' '+l.slice(i+12,i+16).trim()));
    assert.equal(links.length,pairs.length);
    for(const pair of pairs)assert(links.some(link=>pair.every(a=>link.includes(a))));
    complexes[id].pairs=pairs;
  }
  console.log(id,models.length,'models,',size,'trace sites');
}
const url='https://rest.uniprot.org/uniprotkb/stream?query=%28proteome%3AUP000005640%29%20AND%20%28reviewed%3Atrue%29&format=tsv&fields=accession,gene_primary,length,xref_pdb';
const digest='1812b6246e4c919cf53b1392a1c1b4882a903baf4fec14d857daef24e33a0596',release='2026_04';
const [header,...lines]=(await checked(url,digest,release)).trimEnd().split('\n');
assert.equal(header,'Entry\tGene Names (primary)\tLength\tPDB');
const entriesByGene=lines.map(line=>{
  const [id,gene,length,pdb='']=line.split('\t');
  assert(/^[A-Z0-9]{6,10}$/.test(id)&&!/[\t<>&"]/.test(gene)&&Number(length)>0&&/^(?:[0-9A-Z]{4};)*$/.test(pdb),line.slice(0,80));
  return [id,gene,+length,pdb.slice(0,-1)];
});
assert.equal(new Set(entriesByGene.map(r=>r[0])).size,20414);
const humanIndex={url,digest,release,license:'https://creativecommons.org/licenses/by/4.0/',credit:'UniProt Consortium',
  columns:['accession','primary gene','length','PDB IDs (; separated)'],entries:entriesByGene};
fs.writeFileSync(new URL('sources/structure-atlas.json',import.meta.url),JSON.stringify({complexes,humanIndex})+'\n');
