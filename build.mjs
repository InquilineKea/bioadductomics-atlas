import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {shifts,experiments,delta,mass as elementMass} from './measurements.mjs';
import {rnaRecords,tissueStudies,pathways} from './field-data.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = file => fs.readFileSync(file, 'utf8');
// The portable checkout needs only the cited metadata, not local research downloads.
const dictionary = new Map(Object.entries(JSON.parse(read('sources/references.json'))));
const clean = text => text.replaceAll('&lt;','<').replaceAll('&gt;','>')
  .replace(/<[^>]*>/g,'').replaceAll('&amp;', '&').replace(/\s+/g,' ').trim();
for (const file of fs.readdirSync('sources').filter(n=>n.endsWith('.json')&&!['references.json','conformers.json','modes.json','electrons.json','pockets.json'].includes(n))) {
  const data = JSON.parse(read('sources/'+file));
  for (const p of data.resultList?.result || []) {
    if(dictionary.has(p.id))continue;
    const year = p.pubYear > 2026 ? p.firstPublicationDate.slice(0,4) + ' online' : p.pubYear;
    const journal = p.source === 'PPR' ? 'bioRxiv · preprint' :
      p.journalTitle || p.journalInfo?.journal?.medlineAbbreviation || p.journalInfo?.journal?.title;
    const authors = p.authorString?.split(', ') || [];
    const author = authors.length > 2 ? authors[0] + ' et al.' : authors.join(' & ').replace(/\.$/,'');
    const url = p.doi ? 'https://doi.org/'+p.doi : `https://pubmed.ncbi.nlm.nih.gov/${p.id}/`;
    dictionary.set(p.id,{title:clean(p.title),author,journal,year,url,pmid:p.pmid});
  }
}
const lab = '15548000 16847857 17455901 18683929 21067189 21766813 22667988 26091170 28041930 29792689 30290036 32196905 32943788 34083524 34704056 36820886 37377426 38291002 39214970 38942948 40827554 edu 41069153 PPR1028642 41678812 42018782 42880224'.split(' ');
const stories = [
  [11,'Why this site?', 'In a panel of proteins, surface exposure and pKₐ alone did not predict glycation. Sequence helped predict which sites reacted; surrounding structure influenced which products accumulated.', 'mgdh'],
  [14,'A neighbor can steer the reaction','The position of tyrosine helped determine whether methylglyoxal produced MG-H1 on a nearby arginine. Neighboring residues acted together rather than as independent switches.','mgh1'],
  [16,'Prevention is not erasure','Gao and colleagues found that DJ-1 depleted free methylglyoxal rather than stripping stable AGEs from their substrates. Earlier histone work and later studies of labile lysine adducts support other activities. Substrate and timing matter.','hemithio','30894531 41414978'],
  [20,'What survived the measurement?', 'The review maps AGE structures, possible routes and problems with identification. Acid workup can produce an apparent fluorophore, FFI, that was not a native protein crosslink. Online 2024; journal issue 2025.','ffi'],
  [21,'Change a site, test the function', 'The dialAGE study shifted arginine glycation on ubiquitin, including in mammalian cells. The tested changes did not disrupt polyubiquitin chain formation in vitro. A change in chemistry need not cause a loss of function.','mgh1'],
  [23,'Where the missing carbon goes','A methylglyoxal-derived +144 Da pool preceded argpyrimidine. Formate release challenged a proposed decarboxylation route. Nearby phosphorylated residues could promote this chemistry in peptides.','apy'],
  [24,'Two structures, one mass','Brutus and colleagues assigned a cyclic glyoxal diol rather than open-chain CMA in their models. Both give the same mass increment. The group lists this as a preprint, so its scope remains provisional.','ghdh'],
  [25,'Two arginines, one bridge','MIDAL adds two reversible Arg–Arg crosslink isomers to the AGE landscape. The authors demonstrated formation in living mammalian cells; abundance and function across native proteins remain open.','midal']
];
const rows = [];
let family, group;
for (const line of read('records.txt').trim().split(/\r?\n/)) {
  if (line.startsWith('#')) {
    family=line[1]; group=line.slice(3);
    continue;
  }
  const [code,target,name,driver,motif,level,text,refs] = line.split('|');
  const id=code.replace(/^\+/,'');
  const glycanLinks=['hsamine','avidinox','glucosidase','hcha','bikunin'];
  const type = family==='D' ? 'DNA link' : glycanLinks.includes(id) ? 'Glycan link' :
    ['ssg','oxssg','sscy','gshdha','cysdha','onegsh','onecar'].includes(id) ? 'Peptide or amino acid link' :
    ['povpc','ponpc','oxplma','hoda','koda'].includes(id) ? 'Lipid tether' :
    code.startsWith('+')||id==='sulfenamide' ? 'Residue bridge' : 'Other change';
  assert(!rows.some(r=>r.id===id) && /^[A-Z*^?!~]+$/.test(target) && refs, id);
  rows.push({id,target,name,driver,motif,level,text,refs:refs.split(' '),type,family,group});
}
const order='GODALMNXEYB';
rows.sort((a,b)=>order.indexOf(a.family)-order.indexOf(b.family));
rows.forEach((r,i)=>{r.number=i+1;});
for(const result of [...shifts,...experiments]){
  const record=rows.find(r=>r.id===result.id);
  assert(record,'Missing record: '+result.id);
  if(result.sites)assert([...result.sites].every(a=>record.target.includes(a)),result.id);
  if(result.ref&&!record.refs.includes(result.ref))record.refs.push(result.ref);
}
// Keep DNA-only lesions separate: base codes collide with amino-acid codes.
const lesions=[];
let route;
for(const line of read('lesions.txt').trim().split(/\r?\n/)){
  if(line.startsWith('#')){route=line.slice(1);continue;}
  const [code,site,symbol,name,effect,level,change,impact,fate,citations,formula='',copy='',links='',extra]=line.split('|');
  const id=code.replace(/\*$/,'');
  assert(route&&/^[a-zA-Z0-9]+$/.test(id)&&!lesions.some(l=>l.id===id)&&extra===undefined,id);
  assert(/^(?:[ACGTMZSP]|\^[AG]|[ACGTMS][+=~/!][ACGTM]|[AC]:[AGU])$/.test(site),site);
  assert([name,symbol,effect,level,change,impact,fate,citations].every(Boolean),id);
  assert(!copy||(/^[ACGT]$/.test(copy)&&site.length===1),id);
  const related=links?links.split(' '):[];
  assert(related.every(key=>rows.some(r=>r.id===key&&r.family==='D')),id);
  lesions.push({id,site,symbol,name,route,effect,level,change,impact,fate,refs:citations.split(' '),
    formula,da:formula?delta(formula):null,copy,related,unusual:code.endsWith('*'),number:lesions.length+1});
}
const ids=new Set([...lab,...rows.flatMap(r=>r.refs),'30894531','41414978','728225','42963374','32683310','42232114',...lesions.flatMap(l=>l.refs),'35692690']);
const pockets=JSON.parse(read('sources/pockets.json'));
const electrons=JSON.parse(read('sources/electrons.json'));
const fieldKeys=new Set([...rows.map(r=>r.id),...lesions.map(r=>'d:'+r.id),...rnaRecords.map(r=>'r:'+r.id)]);
assert.equal(fieldKeys.size,rows.length+lesions.length+rnaRecords.length);
for(const r of [...rnaRecords,...tissueStudies]){
  r.refs.forEach(id=>ids.add(id));
  if(r.dna)assert(fieldKeys.has('d:'+r.dna),r.id);
}
for(const entry of [...pathways,...tissueStudies])assert(entry.links.every(k=>fieldKeys.has(k)),entry.id);
for(const protein of Object.values(pockets))for(const site of protein.sites){
  ids.add(site.ref);
  assert((site.related||[]).every(k=>fieldKeys.has(k)),site.record);
  assert(fieldKeys.has(site.record)&&site.atoms[site.focus][0]===`${protein.chain}:${site.res}${site.seq}`,protein.name);
}
console.log(`${rnaRecords.length} RNA records, ${tissueStudies.length} tissue panels, ${pathways.length} networks, ${new Set(Object.values(pockets).map(p=>p.pdb)).size} protein structures`);
const refs={};
for(const [i,id] of [...ids].entries()){
  const entry=dictionary.get(id);
  assert(entry?.author && entry.year && entry.journal && entry.title && /^https:\/\//.test(entry.url),id);
  refs[id]={...entry,number:i+1};
}
assert.equal(new Set(Object.values(refs).map(e=>e.url)).size,ids.size);
const structures=JSON.parse(read('sources/modes.json'));
for(const [key,m] of Object.entries(structures)){
  const n=m.atoms.length;
  const el=electrons[key];
  assert(el.charges.length===n&&Math.abs(el.charges.reduce((a,b)=>a+b))<.003,key);
  assert(el.energies[0]<=el.energies[1]&&el.basis.every(([i,type,p,z,h,l])=>m.atoms[i]&&/^(S|PX|PY|PZ|X2|XZ|Z2|YZ|XY)$/.test(type)&&p>0&&z>0&&Number.isFinite(h+l)),key);
  assert(m.xyz.length===n&&m.mass.length===n&&m.gradient<.15&&m.modes.length===3*n-6,key);
  assert(m.xyz.every(p=>p.length===3&&p.every(Number.isFinite))&&m.mass.every(x=>x>0),key);
  for(const {u,f,dip} of m.modes){
    assert(f>0&&dip>=0&&u.length===3*n&&Math.abs(Math.hypot(...u)-10000)<4,key);
    // Reject scrambled atom ordering or accidentally included translations.
    for(let j=0;j<3;j++)assert(Math.abs(m.mass.reduce((s,w,i)=>s+Math.sqrt(w)*u[3*i+j],0))<40,key);
  }
}
console.log(`${Object.keys(structures).length} structures, ${Object.values(structures).reduce((s,m)=>s+m.modes.length,0)} modes`);
const embedded={rows,lab,stories,refs,shifts,experiments,lesions,structures,electrons,pockets,rnaRecords,tissueStudies,pathways,elementMass};
const data=JSON.stringify(embedded).replaceAll('<','\\u003c');
const scripts=['illustrations','bonds','omics','lesions','molecular-view','mode-audio','molecules','spatial','field-guide','assays','peptides','studio'];
const html = read('layout.html').replace('/*STYLES*/',()=>['atlas.css','bonds.css','lesions.css','molecules.css','studio.css'].map(read).join('\n'))
  .replace('/*DATA*/',()=>`const {${Object.keys(embedded).join(',')}}=${data};`)
  .replace('/*ART*/',()=>scripts.map(name=>read(name+'.js')).join('\n')).replace('/*APP*/',()=>read('atlas.js'));
// GitHub Pages serves index.html; keep the named download identical.
for(const file of ['index.html','Protein Damage Atlas.html'])fs.writeFileSync(file,html);
console.log(`${rows.length} entries, ${ids.size} sources, ${lab.length} group publications`);
console.log(`${lesions.length} DNA records, ${lesions.filter(l=>l.formula).length} neutral shifts, ${new Set(lesions.flatMap(l=>l.refs)).size} DNA references`);
console.log(`${shifts.length} mass assignments, ${experiments.length} kinetic entries, ${experiments.filter(e=>e.equilibrium).length} free energies`);
for(const f of new Set(rows.map(r=>r.family)))console.log(f,rows.filter(r=>r.family===f).length);
