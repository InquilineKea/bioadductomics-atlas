import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {shifts,experiments,delta,mass as elementMass} from './measurements.mjs';
import {rnaRecords,tissueStudies,pathways} from './field-data.mjs';
import {studySources,surveySources,adductBench,scheckData} from './studies.mjs';
import {residueSources,hydroxySources,landmarks,tissueClocks,siteStudies} from './residue-data.mjs';
import {applyFigurePatches,HMCES_MARKER} from './figure-patches.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = file => fs.readFileSync(file, 'utf8');
// The portable checkout needs only the cited metadata, not local research downloads.
const literature=JSON.parse(read('sources/literature.json'));
const livesSources={
  27684351:{author:'Grigoryan H et al.',year:'2016',journal:'Anal Chem',doi:'10.1021/acs.analchem.6b02553',pmc:'PMC5555296',
    title:'Adductomics Pipeline for Untargeted Analysis of Modifications to Cys34 of Human Serum Albumin.'},
  24060753:{author:'Gautieri A, Redaelli A, Buehler MJ & Vesentini S',year:'2014',journal:'Matrix Biol',doi:'10.1016/j.matbio.2013.09.004',
    title:'Age- and diabetes-related nonenzymatic crosslinks in collagen fibrils: candidate amino acids involved in Advanced Glycation End-products.'},
  25153614:{author:'Depalle B, Qin Z, Shefelbine SJ & Buehler MJ',year:'2015',journal:'J Mech Behav Biomed Mater',doi:'10.1016/j.jmbbm.2014.07.008',pmc:'PMC4653952',
    title:'Influence of cross-link structure, density and mechanical properties in the mesoscale deformation mechanisms of collagen fibrils.'}
};
for(const [pmid,{doi,pmc,...metadata}] of Object.entries({...studySources,...surveySources,...residueSources,...hydroxySources,...livesSources})){
  literature.added[pmid]={pmid,...metadata,url:'https://doi.org/'+doi};
  literature.papers[pmid]={doi,pmc};
}
const benchmarks=JSON.parse(read('sources/benchmarks.json'));
const hypBench=JSON.parse(read('sources/hyp-benchmark.json'));
const solution=JSON.parse(read('sources/solution.json'));
const dictionary = new Map(Object.entries({...JSON.parse(read('sources/references.json')),...literature.added}));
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
    ['ssg','oxssg','sscy','gshdha','cysdha','onegsh','onecar','ublys','dhagly'].includes(id) ? 'Peptide or amino acid link' :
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
const collagen=JSON.parse(read('sources/collagen.json'));
const {complexes,humanIndex}=JSON.parse(read('sources/structure-atlas.json'));
const residueIndex=JSON.parse(read('sources/residue-index.json'));
Object.assign(residueIndex,{landmarks,tissueClocks,siteStudies});
const {proteins}=residueIndex;
assert.equal(Object.keys(proteins).length,humanIndex.entries.length);
for(const [id,,length] of humanIndex.entries){
  const {seq,features=[],huvec=[]}=proteins[id];
  assert(seq.length===length&&/^[ACDEFGHIKLMNPQRSTUVWY]+$/.test(seq),id);
  for(const [start,end,layer] of features){
    assert(start>=1&&end>=start&&end<=length,id);
    if(layer==='ptm')assert(start===end&&seq[start-1]==='K',id);
  }
  for(const [n] of huvec)assert(seq[n-1]==='K',id);
}
for(const s of siteStudies){
  const {seq}=proteins[s.id];
  if(s.peptide){
    s.start=seq.indexOf(s.peptide)+1;
    s.end=s.start+s.peptide.length-1;
    assert(s.start&&s.start-1===seq.lastIndexOf(s.peptide),s.peptide);
  }else assert.equal(seq[s.start-1],s.aa,`${s.id} ${s.aa}${s.start}`);
  assert(!s.record||rows.some(r=>r.id===s.record),s.record);
}
const electrons=JSON.parse(read('sources/electrons.json'));
const glucoseDensity=JSON.parse(read('sources/glucosepane-density.json'));
assert.equal(glucoseDensity.blocks.length,electrons.glucosepane.charges.length);
const fieldKeys=new Set([...rows.map(r=>r.id),...lesions.map(r=>'d:'+r.id),...rnaRecords.map(r=>'r:'+r.id)]);
assert.equal(fieldKeys.size,rows.length+lesions.length+rnaRecords.length);
for(const r of [...rnaRecords,...tissueStudies]){
  r.refs.forEach(id=>ids.add(id));
  if(r.dna)assert(fieldKeys.has('d:'+r.dna),r.id);
}
for(const entry of [...pathways,...tissueStudies])assert(entry.links.every(k=>fieldKeys.has(k)),entry.id);
// Keep existing bibliography numbers stable when appending the hydration study.
for(const id of Object.keys(literature.added))if(id!==adductBench.hydration.ref)ids.add(id);
assert.equal(humanIndex.entries.length,20414);
for(const protein of Object.values(pockets))for(const site of protein.sites){
  ids.add(site.ref);
  assert((site.related||[]).every(k=>fieldKeys.has(k)),site.record);
  assert(fieldKeys.has(site.record)&&site.atoms[site.focus][0]===`${protein.chain}:${site.res}${site.seq}`,protein.name);
}
console.log(`${rnaRecords.length} RNA records, ${tissueStudies.length} tissue panels, ${pathways.length} networks, ${new Set(Object.values(pockets).map(p=>p.pdb)).size} protein structures`);
ids.add(adductBench.hydration.ref);
for(const d of [...Object.values(adductBench),...Object.values(scheckData),...Object.values(complexes)])assert(ids.has(d.ref),d.ref);
const refs={};
const batches=[surveySources,residueSources,hydroxySources,livesSources];
const bibliography=[...[...ids].filter(id=>!batches.some(batch=>Object.hasOwn(batch,id))),...batches.flatMap(Object.keys)];
for(const [i,id] of bibliography.entries()){
  const entry=dictionary.get(id);
  assert(entry?.author && entry.year && entry.journal && entry.title && /^https:\/\//.test(entry.url),id);
  refs[id]={...entry,number:i+1};
}
assert.equal(new Set(Object.values(refs).map(e=>e.url)).size,ids.size);
for(const s of siteStudies)assert(s.refs.every(id=>refs[id]),s.id);
for(const [,,papers] of Object.values(tissueClocks))assert(papers.every(id=>refs[id]));
for(const [id,p] of Object.entries(literature.papers)){
  if(!p.cites?.length)continue;
  assert(refs[id]&&p.cites.every(k=>k!==id&&refs[k]),`Unresolved citation at ${id}`);
}
for(const {siteEstimate:s,system} of experiments){
  if(!s)continue;
  const residue=pockets[s.chain].trace.find(([seq])=>seq===s.seq);
  assert(residue&&system.toUpperCase().endsWith(residue[1]+s.seq)&&s.k>0,system);
}
const structures=JSON.parse(read('sources/modes.json'));
for(const [k,d] of Object.entries(solution)){
  assert(d.orders.length===structures[k].bonds.length&&d.orders.every(x=>x>0&&x<4));
  for(const [key,charge] of [['gas',0],['water',0],['plus',1],['minus',-1]]){
    const {q,heat}=d[key];
    assert(q.length===structures[k].atoms.length&&Number.isFinite(heat));
    assert(Math.abs(q.reduce((s,v)=>s+v,0)-charge)<.003);
  }
}
for(const item of benchmarks){
  const m=structures[item.id];
  assert(item.url.startsWith('https://cccbdb.nist.gov/energy3x.asp?')&&m.modes.length===item.bands.length);
  assert(item.atoms.map(a=>a[0]).sort().join('')===[...m.atoms].sort().join(''));
  assert(item.charges.length===m.atoms.length&&Math.abs(item.charges.reduce((s,q)=>s+q,0))<.005);
  assert(item.polar?.length===9&&item.polar.every(Number.isFinite)&&Number.isFinite(item.energy));
  assert(item.bands.every(([,f,scaled,ir,raman])=>f>0&&scaled>0&&ir>=0&&(raman===null||raman>=0)));
  assert(Math.abs(item.bands.reduce((s,b)=>s+b[1]/2,0)-item.zpe)<item.bands.length*.26);
}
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
const embedded={rows,lab,stories,refs,shifts,experiments,lesions,structures,electrons,pockets,rnaRecords,tissueStudies,pathways,elementMass,benchmarks,hypBench,solution,literature,collagen,adductBench,scheckData,complexes,humanIndex,glucoseDensity,residueIndex};
const data=JSON.stringify(embedded).replaceAll('<','\\u003c');
const coverSrc='data:image/svg+xml;base64,'+fs.readFileSync('crosslink.svg').toString('base64');
const scripts=['illustrations','bonds','omics','lesions','molecular-view','mode-audio','molecules','spatial','field-guide','assays','peptides','mass-splits',
  'lab-math','tracking','resonance','quantum','mechanisms','lifetimes','twins','coordinates','mechanics','landscape','histories','detective','evidence','connections','space',
  'adduct-bench','force-matrix','force-lab','scheck-lab','structural-tour','residue-map','proteome','knowledge','universe','branch-clock','architecture','bridge-gallery','hydroxyproline',
  'chemical-lives','isomers','blood-features','exposome','outcomes','studio'];
const html = read('layout.html').replace('/*STYLES*/',()=>['atlas.css','bonds.css','lesions.css','molecules.css','studio.css','research.css','proteome.css','chemical-lives.css'].map(read).join('\n'))
  .replace('/*DATA*/',()=>`const {${Object.keys(embedded).join(',')}}=${data};`)
  .replace('/*ART*/',()=>scripts.map(name=>read(name+'.js')).join('\n')).replace('/*APP*/',()=>`const coverSrc='${coverSrc}';\n`+read('atlas.js'));
// Preserve the full offline atlas; GitHub Pages serves the separate lightweight entrance.
// Figure patches that used to run outside the build now run inside it, so a clean build keeps them.
fs.writeFileSync('Protein Damage Atlas.html',applyFigurePatches(html));
await import('./build-entrance.mjs');

// Declared outputs. A build that drops one of these used to finish silently with exit code 0;
// it now throws, so the failure is visible. Each entry is a file and a string that must survive.
export const DECLARED_OUTPUTS=[
  ['Protein Damage Atlas.html',HMCES_MARKER,'experimental HMCES 6OE7 DNA-protein crosslink figure'],
  ['index.html','adduct-ramachandran.html\">Ramachandran shifts','Ramachandran shifts entry in the main navigation'],
  ['index.html','crosslink-atlas.html#research-bench','crosslink research bench link'],
];
for(const [file,marker,what] of DECLARED_OUTPUTS){
  const body=read(file);
  assert.equal(body.split(marker).length-1,1,`build dropped a declared output: ${what} is not in ${file}`);
}
console.log(`${DECLARED_OUTPUTS.length} declared outputs present`);
console.log(`${rows.length} entries, ${ids.size} sources, ${lab.length} group publications`);
console.log(`${lesions.length} DNA records, ${lesions.filter(l=>l.formula).length} neutral shifts, ${new Set(lesions.flatMap(l=>l.refs)).size} DNA references`);
console.log(`${shifts.length} mass assignments, ${experiments.length} kinetic entries, ${experiments.filter(e=>e.equilibrium).length} free energies`);
for(const f of new Set(rows.map(r=>r.family)))console.log(f,rows.filter(r=>r.family===f).length);
