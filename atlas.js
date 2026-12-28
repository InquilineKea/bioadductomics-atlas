const $=s=>document.querySelector(s);
const page=$('#main'), dialog=$('#detail');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=x=>String(x).padStart(2,'0');
const allRefs=Object.values(refs).sort((a,b)=>a.number-b.number);
const byId=id=>rows.find(r=>r.id===id);
const displayName=r=>r.name.replace(/^(Histidinohydroxy|Dehydrohydroxy|Dehydro)(?=lysino|mero)/,'$1<wbr>');
const names={K:'Lys Lysine',R:'Arg Arginine',C:'Cys Cysteine',H:'His Histidine',M:'Met Methionine',W:'Trp Tryptophan',Y:'Tyr Tyrosine',F:'Phe Phenylalanine',N:'Asn Asparagine',D:'Asp Aspartate',Q:'Gln Glutamine',E:'Glu Glutamate',S:'Ser Serine',T:'Thr Threonine',P:'Pro Proline',G:'Gly Glycine',A:'Ala Alanine',I:'Ile Isoleucine',L:'Leu Leucine',V:'Val Valine',U:'Sec Selenocysteine','^':'N-term Amino terminus','*':'Chain Backbone','!':'Free Free amino acid','?':'Other Unresolved site'};
names['~']='Sugar Glycan';
const short=k=>names[k].split(' ')[0];
const long=k=>names[k].split(' ').slice(1).join(' ');
const targets=r=>[...new Set(r.target)].map(short).join(' · ');
const families={
  G:['Glycation','Sugars & dicarbonyls','#99511d','#fae9cc','A sugar can leave a single mark, or tether two residues that sit close together.'],
  O:['Oxidation','Oxygen & radicals','#267264','#daeee4','From reversible sulfur switches to broken backbones and aromatic bridges.'],
  D:['DNA–protein links','Bases & strand ends','#ad462e','#f9dfd3','Trace a crosslink to its DNA partner: a base, an exposed sugar or a strand end.'],
  A:['Molecular aging','Time & water','#435f91','#e2e9f9','A chain can change handedness, length or connectivity without acquiring a new molecule.'],
  L:['Lipoxidation','Lipid fragments','#8f4f61','#f4e0e3','Lipid fragments can leave behind a second reactive group after they attach.'],
  M:['Metabolite marks','Methylation, acylation & TCA adducts','#576e2a','#e9efd2','Compare spontaneous capture of metabolites with enzyme-directed methylation and acylation. A product need not be damage.'],
  N:['Nitrogen & halogens','Nitrosation to chlorination','#2c6783','#daedf3','Aromatic substitutions and short-lived thiol or amine adducts record different oxidants.'],
  X:['Exposures','Drugs & environmental agents','#73518b','#eee4f2','Some covalent marks record a past exposure more clearly than a biological effect.'],
  E:['Matrix & LOX','Collagen & elastin','#92502c','#f9e3d4','Lysyl oxidases make aldehydes. Spontaneous condensation can then join two, three or four sites in normal matrix maturation.'],
  Y:['Glycans','Sugar chains & their anchors','#1a677c','#d9edf0','Changes to attached sugars differ from the direct glycation of amino acids.'],
  B:['Comparators','Enzyme chemistry','#77554a','#f2e8e0','What changes when an enzyme directs the attachment?']
};
const keys=Object.keys(families), core=keys.slice(0,-1);
const tone=k=>`style="--accent:${families[k][2]};--tint:${families[k][3]}"`;
const subset=k=>rows.filter(r=>r.family===k);
const dnaRows=subset('D');
const contacts={
  G:['Guanine','dglys triazino dgcys dgtrp dgmgo acetaldehyde acrdna croton hnedna mdg oxo oxos sp spr ogtyr ogh hole uvag tg deb dbe mustard musth mebac pt cr'],
  A:['Adenine','dahis dacys uvag dbe'],
  C:['Cytosine','dccys fc uvc dnmt'],
  T:['Thymine','thytyr thylys uvt'],
  S:['Sugar','ap pua tfam c4ap dob tal lactone parp hmces lyase'],
  P:['Phosphate','cr top1 top2 spo11'],
  '?':['Unassigned','mdadna otherdpc']
};
const dnaSites=Object.fromEntries(Object.entries(contacts).map(([k,[name]])=>[k,name]));
const matchesDNA=(r,d)=>contacts[d]?.[1].split(' ').includes(r.id);
const tabs={home:'Overview',index:'Index',studio:'Research lab',molecules:'3D lab',links:'Crosslinks',omics:'Adductomics',bases:'DNA damage',plates:'Plates',map:'Residues',dna:'DNA–protein',scheck:'Scheck lab',rare:'Rare cases',sources:'Sources'};
const rareIds=['4pm','tg2','serotonin','midal','mica','dcil','nos','sonos','kyn','ccr','cbd','ffi'];
const base='https://sites.tufts.edu/scheckresearchgroup/publications/';
const outbound=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
const cite=ids=>ids.map(id=>`<a class="cite" title="${esc(refs[id].title)}" target="_blank" rel="noopener noreferrer" href="${esc(refs[id].url)}">[${refs[id].number}]</a>${paperNotice(id)}`).join(' ');
const linkTo=(id,label)=>`<button class="text" data-entry="${id}">${label||byId(id).name} ↗</button>`;
const formatted=(ref,compact=false)=>`<div class="reference"><span>${pad(ref.number)}</span><div>${outbound(ref.url,esc(ref.title))}<small>${esc(ref.author)} &nbsp;·&nbsp; ${esc(ref.journal)} &nbsp;·&nbsp; ${ref.year}${!compact?' &nbsp;·&nbsp; '+(ref.url.includes('doi.org')?esc(ref.url.split('doi.org/')[1]):'Source link'):''}${!compact&&ref.pmid?' &nbsp; '+outbound('https://pubmed.ncbi.nlm.nih.gov/'+ref.pmid+'/','PubMed'):''}</small>${paperNotice(ref.pmid)}</div></div>`;
const head=(k,title,deck)=>`<div class="intro"><div class="eyebrow">${k}</div><h1>${title}</h1><p>${deck}</p></div>`;
const jump=(label,href)=>`<a class="jump" href="${href}">${label} <span>→</span></a>`;
const overview=`Explore damage to proteins, DNA and RNA. Follow a chemical change from a single bond to its effects on a molecule, a cell or an aging tissue.`;
const proteinCover=`<img src="${coverSrc}" width="700" height="460" alt="Two protein ribbons joined by a dityrosine crosslink. Gold highlights the carbon–carbon bond between the two tyrosine rings.">`;
const countText=`${rows.length} protein records &nbsp; / &nbsp; ${lesions.length} DNA &nbsp; / &nbsp; ${rnaRecords.length} RNA &nbsp; / &nbsp; ${allRefs.length} sources`;

function home(){
  return `<div class="hero"><div class="wrap spread"><div class="heroCopy">
    <div class="eyebrow">Residua 3.0 &nbsp; / &nbsp; The Chemical Lives of Amino Acids</div>
    <h1>The Protein<br><em>Damage</em> Atlas</h1><p>Explore damage to proteins, DNA and RNA. Zoom from knee cartilage to the atoms of a crosslink and hear a calculated vibration.</p>
    <div class="actions"><a class="primary" href="${labHref('universe')}">Explore 11 scales <span>→</span></a>${jump('Human proteome',labHref('proteome'))}${jump('Chemical lives',labHref('lineage'))}${jump('3D lab','#molecules')}</div>
    </div><a class="cover" href="#links?group=bridge&id=diTyr">${proteinCover}<div class="fig"><b>Fig. 01</b> &nbsp; Explore the dityrosine crosslink &nbsp; ↗</div></a></div></div>
    <section class="wrap chapters">${labDirectory()}${dnaInvitation()}<div class="sectionHead"><h2>Browse by chemistry</h2><small>${countText}</small></div>
    <div class="plates">${core.map((k,i)=>`<a href="${k==='D'?'#dna':'#index?f='+k}" class="plate" ${tone(k)}>
      <div class="drawing"><span>${pad(i+1)}</span>${molecule(k,'tile'+k)}<span>↗</span></div>
      <div class="plateLabel"><h3>${families[k][0]}</h3><small>${subset(k).length} records</small></div><p>${families[k][1]}</p></a>`).join('')}</div>
    <div class="sectionHead"><h2>Closer looks</h2></div><div class="features">
      ${[['scheck','Rebecca A. Scheck','How does glycation find one arginine among many? Read the eight-study trail and the complete Tufts group list.'],['rare','The mescaline analogue','See why attaching a small amine to one protein is chemically different from stitching two proteins together.'],['map','From lysine to a lesion','Choose one of the 20 common residues, selenocysteine or a chain end to see where its chemistry leads.']].map(([k,t,d],i)=>`<a href="#${k}"><b>0${i+1} / ${tabs[k]}</b><h3>${t} ↗</h3><p>${d}</p></a>`).join('')}
    </div><p class="note">This curated atlas groups related structures. It includes model systems, preparation artifacts and clearly marked enzyme comparators. Counts describe this collection, not biological frequency. ${jump('Read the scope','#sources')}</p></section>`;
}

const panels={
  G:['Three ways to modify lysine','Lysine ε-amine','fl cml gala','CML and GALA have the same elemental composition. Follow the bond from the lysine nitrogen: in CML it leads to a methylene, in GALA directly to a carbonyl.'],
  O:['A fork at sulfur','Cysteine thiol','soh ss so2','Sulfenic acid can react with a second thiol to form a disulfide or gain another oxygen to become sulfinic acid. The second route is generally harder to reverse.'],
  D:['One carbon between two partners','Deoxyguanosine + formaldehyde','dglys dgcys dgtrp','The methylene group can connect a base to three different residue types. These are model nucleoside products, not measurements of their relative abundance in a cell.'],
  A:['How a backbone takes a detour','Asparagine via succinimide','deam isoasp rasp','Read the chain from left to right. In isoAsp a methylene moves into the backbone. The same cyclic intermediate can also racemize, allowing either linkage to have D configuration.'],
  L:['Which end of the aldehyde reacts?','4-Hydroxynonenal · HNE','hne hneimine hnep','Addition at the double bond leaves a free aldehyde. Condensation at the carbonyl gives an imine. A mature pyrrole is a different outcome. R denotes the remaining hydroxyalkyl chain.'],
  M:['From metabolism to a lysine amide','Lysine ε-amine','acetyl succinyl pgk','Each transfer replaces a basic amino group with an amide. An acidic chain or phosphate can also introduce negative charge. A modified site does not by itself reveal how the group arrived.'],
  N:['Three marks beside the phenol','Tyrosine aromatic ring','nitro chloro bromo','The highlighted substituents occupy the same ring position. R is the rest of the tyrosine residue. Each product points to a different chemical exposure, but no single signal identifies an entire pathway.'],
  X:['A record in red blood cells','Hemoglobin β-chain amino terminus','hba1c hbv aa','The terminal nitrogen of valine, not its hydrocarbon side chain, reacts. A sugar, an epoxide and an unsaturated amide can each leave a different signature on this site.']
};
panels.E=['From an amine to a matrix junction','Lysyl oxidase supplies the aldehydes','aldol hp des','LOX and LOXL1–4 are amine oxidases. The aldehydes they generate can react without a second enzyme. Count participating sites, not chains: two for the aldol, three for HP and four for desmosine.'];
panels.Y=['A glycan can change after assembly','Protein-associated carbohydrate','igggal siamove avidinox','Oxidation can destroy a terminal sugar. Migration moves an acetyl group without changing mass. In engineered avidin, an aldehyde on an attached sugar can capture another protein.'];
function panel(k,print=false){
  const [title,origin,ids,caption]=panels[k];
  const outcomes=ids.split(' ').map(id=>{
    const r=byId(id);
    const picture=products[id]?`<small>${products[id][2]}</small>${productArt(id)}<strong>${r.name}</strong>`:
      `<small>${junctions[id].center}</small>${miniBond(r)}<strong>${r.name}</strong>`;
    return print?`<div>${picture}</div>`:`<button data-entry="${id}">${picture} <span>↗</span></button>`;
  }).join('');
  const idsUsed=[...new Set(ids.split(' ').flatMap(id=>byId(id).refs.slice(0,1)))];
  return `<article class="pathway" ${tone(k)}><div class="eyebrow">${pad(core.indexOf(k)+1)} &nbsp; / &nbsp; ${families[k][0]}</div><h2>${title}</h2>
  <div class="origin">${origin}</div><div class="outcomes">${outcomes}</div>
  <p>${caption} ${cite(idsUsed)}</p></article>`;
}
function plates(){
  return `<section class="wrap reading">${head('Molecular comparisons','Reaction plates','Each plate compares three outcomes. Color marks the changing fragment. Select a product for the evidence behind it. These are abbreviated structures, not balanced equations.')}
    <div class="pick">${core.map(k=>`<button data-plate="${k}" ${tone(k)}>${families[k][0]}</button>`).join('')}</div>
    ${core.map(k=>panel(k)).join('')}</section>`;
}
function matrix(print=false){
  const cols=core.map(k=>`<th ${tone(k)}>${families[k][0]}</th>`).join('');
  return `<div class="matrix"><table><thead><tr><th>Site</th>${cols}<th>All</th></tr></thead><tbody>${Object.keys(names).map(a=>{
    const hits=rows.filter(r=>r.target.includes(a));
    const cell=(k,n)=>n?`<a aria-label="${long(a)}: ${n} ${k?families[k][0]:'total'} records" href="${print?'#print'+(k||hits[0].family):'#index?a='+encodeURIComponent(a)+(k?'&f='+k:'')}" style="--n:${Math.min(87,12+Math.sqrt(n)*15)}%">${n}</a>`:'<span>·</span>';
    return `<tr><th><b>${short(a)}</b> ${long(a)}</th>${core.map(k=>`<td ${tone(k)}>${cell(k,hits.filter(r=>r.family===k).length)}</td>`).join('')}<td>${cell('',hits.length)}</td></tr>`;
  }).join('')}</tbody></table></div>`;
}
const mapNote=`Counts refer to records, not molecules or rates. One bridge can appear in several rows. Pro and Lys include their hydroxylated forms; Sugar includes glycan sites. All includes the ${subset('B').length} comparator records. A dot means no entry.`;
function mapPage(){
  return `<section class="wrap">${head('Site directory','Residue map','Which reactions can reach the same amino acid? Select a number to open the matching records.')}<p class="note">${mapNote}</p>${matrix()}<p class="note">N-term marks an amino terminus; Chain marks the peptide backbone. A precursor or partner can be indexed even if it contributes only after an intermediate forms. Some reactions are selective for free amino acids.</p></section>`;
}

function dnaIntro(){
  return `<div class="storyGrid"><div><div class="eyebrow">DNA–protein crosslinks &nbsp; / &nbsp; DPCs</div><h1>Where DNA meets <em>protein</em></h1><p>A DNA–protein crosslink joins a protein to a nucleobase, sugar or phosphate. The bond can persist after the molecules would normally separate, obstructing replication or transcription. ${cite(['26032357','43173076'])}</p></div>
  <div class="strandArt">${cover('dna')}</div></div>`;
}
const contactNote=`The base groups include derivatives and analogues. Sugar covers abasic sites and sugar-derived strand ends. One record can appear under several partners. An unassigned partner means that this guide does not specify the point of attachment.`;
function contactIndex(print=false){
  const targets=Object.keys(contacts).map(d=>{
    const rr=dnaRows.filter(r=>matchesDNA(r,d));
    const label=`<span class="base">${d}</span><strong>${dnaSites[d]}</strong>`;
    return print?`<div>${label}<p>${rr.map(r=>'#'+r.number).join(' · ')}</p></div>`:
      `<button data-base="${d}" aria-pressed="false">${label}<small>${rr.length} entries</small></button>`;
  }).join('');
  return `<div class="contactIndex">${targets}</div><p class="contactNote">${contactNote}</p>`;
}
function contactPage(){
  const pairs=[['dG','dglys','dgcys',null,'dgtrp'],['dA',null,'dacys','dahis',null],['dC',null,'dccys',null,null],['dT',null,null,null,null]];
  return `<h1>DNA contact directory</h1><p>Find a partner, then look up its numbered records in the DNA–protein chapter. Numbers refer to records, not literature citations.</p>
  ${contactIndex(true)}<h2>Six methylene bridges</h2><p>One formaldehyde study resolved six amino acid–nucleoside pairings. A dash means no methylene product reported in this panel, not an impossible link. ${cite(['20178313'])}</p>
  <table class="pairs"><thead><tr><th>DNA</th><th>Lys</th><th>Cys</th><th>His</th><th>Trp</th></tr></thead><tbody>${pairs.map(([base,...ids])=>`<tr><th>${base}</th>${ids.map(id=>id?`<td class="found">#${byId(id).number}</td>`:'<td>–</td>').join('')}</tr>`).join('')}</tbody></table>
  <p class="note">The same guanine–lysine pair also yielded two fused-ring products (#${byId('triazino').number}). Changing the reaction changes the map: a thymine–tyrosine contact can result from radical chemistry (#${byId('thytyr').number}). ${cite(['20178313','2545260'])}</p>`;
}
const dnaNotes=[
  ['At the base','Formaldehyde can join guanine to lysine through a single carbon. Oxidized guanine can also capture a residue directly. Different routes leave different bonds.','20178313 18081286'],
  ['At the sugar','An abasic site has lost its base but retains a reactive sugar. A histone can bind before DNA breaks and remain attached to the new end afterward.','35271268 38232149'],
  ['At the phosphate','TOP1 normally binds a 3′ end and TOP2 a 5′ end. These are enzyme intermediates. Damage arises if the covalent complex cannot resolve.','41743125 43173076']
];
const notes=items=>`<div class="features">${items.map(([t,d,ids],i)=>`<div><b>0${i+1}</b><h3>${t}</h3><p>${d} ${cite(ids.split(' '))}</p></div>`).join('')}</div>`;
const repair=`<b>What happens next?</b> Some imines hydrolyze. SPRTN or the proteasome can shrink a trapped protein to a peptide, but that does not necessarily remove the last DNA adduct. Depending on the bond and context, further hydrolysis, nuclease processing or lesion bypass may follow. Stable noncovalent binding is not a DPC. ${cite(['42963374','32683310','41995195'])}`;
const probePlate=()=>`<div class="probe">${probe()}<div><h3>Reading the 4PM probe</h3><p>The primary amine is the proposed point of attachment. The alkyne lets researchers tag and detect the probe. It is not evidence of a second protein bond. ${cite(['PPR979464','rangan'])}</p></div></div>`;

const scheckIntro=`Spontaneous does not mean random. Rebecca A. Scheck and colleagues showed how the chemical neighborhood of an arginine helps decide what forms there.`;
function fork(print=false){
  const arm=(id,from,to)=>`<div><small>${from}</small>${print?`<strong>${to}</strong>`:linkTo(id,to)}</div>`;
  return `<div class="fork"><div class="trunk"><b>Methylglyoxal</b><small>Selected outcomes, not a single reaction sequence</small></div>
  <div class="branches">${arm('mgh1','One Arg','MG-H1')}${arm('midal','Arg + Arg','MIDAL')}${arm('mica','Cys + Arg','MICA')}${arm('dgmgo','Lys + DNA','dG–MGO–Lys')}</div>
  <small>Different studies, different partners. ${cite(['34083524','41678812','30323285','38752800'])}</small></div>`;
}
function story([n,title,text,id,extra],print=false){
  const ref=refs[lab[n-1]];
  return `<article class="milestone"><div><strong>${ref.year}</strong><small>${esc(ref.author)} · #${n}</small></div><div><h3>${title}</h3><p>${text} ${cite([lab[n-1],...(extra?extra.split(' '):[])])}</p>${print?'':linkTo(id,'Open '+byId(id).name)+' · '+jump('Explore study',labHref('scheck',n))}</div></article>`;
}
function scheckPage(){
  return `<section class="wrap reading">${head('Research trail &nbsp; / &nbsp; 2018–2026','Rebecca A. Scheck',scheckIntro)}
    ${fork()}<div class="sectionHead"><h2>Eight glycation publications</h2>${labLink('scheck','21')}</div>${stories.map(s=>story(s)).join('')}
    <div class="sectionHead"><h2>Full group bibliography</h2></div>
    <p class="note">All 27 numbered listings on the ${outbound(base,'Tufts publication page')}, including work before Tufts. Number 1 is listed under Rebecca Abram. Other fields, from semiconductors to education, appear here for completeness, not as evidence of protein damage. Journal dates can differ from online dates. For #22 the group lists 2025 and Crossref gives 2026.</p>
    ${[...lab].reverse().map(id=>formatted(refs[id])).join('')}</section>`;
}
const rareIntro=`An amine can become part of a protein without linking that protein to another. The mescaline analogue 4-propargylmescaline (4PM) illustrates why the distinction matters.`;
const rareNotes=[
  ['What was measured','A 2025 preprint reported probe-associated proteins in primary human astrocytes. A 2026 abstract reported less labeling with a transglutaminase 2 inhibitor. These are candidate targets.','PPR979464 rangan'],
  ['What remains open','The proposed bond joins the analogue to glutamine. Enrichment alone cannot assign that bond to a named residue, demonstrate a protein–protein bridge or establish altered target function.','PPR979464 rangan'],
  ['What is established','For serotonin, a different amine, researchers mapped histone H3 Gln5 modification and measured enhanced TFIID binding in a defined context. That result cannot be transferred to 4PM.','30867594']
];
const older=`<b>What about mescaline itself?</b> A 1978 mouse lymphocyte study reported reduced lectin stimulation and suggested protein conjugation. It did not establish that a mapped covalent lesion caused the response. The parent compound, the alkyne probe and the tested cells differ. ${cite(['728225'])}`;
function comparison(){
  return `<div class="compare">${[['4pm','Proposed monoamine adduct','Gln — 4PM','One site · enzyme implicated'],['tg2','Transglutaminase crosslink','Gln — Lys','Two residues · enzyme-catalyzed'],['midal','Spontaneous crosslink','Arg — MIDAL — Arg','Two residues · non-enzymatic']].map(([id,title,motif,cap])=>`<div>${bondArt(byId(id))}<strong>${motif}</strong><h3>${title}</h3><small>${cap} ${cite(byId(id).refs.slice(0,1))}</small></div>`).join('')}</div>`;
}
function rarePage(){
  return `<section class="wrap">${head('Unusual chemistry &nbsp; / &nbsp; Evidence check','One attachment or <em>two?</em>',rareIntro)}
  ${probePlate()}${comparison()}${notes(rareNotes)}<p class="note">${older}</p>
  <div class="sectionHead"><h2>Rare cases &amp; comparators</h2>${jump('Expanded collection',labHref('unusual'))}</div><div class="records">${rareIds.map(id=>card(byId(id))).join('')}</div></section>`;
}

const levelKey={
  Human:'Human samples or measurements; not necessarily causal.',Tissue:'Tissue or animal evidence.',Cells:'A cell-based observation, often after experimental exposure.',Model:'Isolated molecules, proteins or reconstructed systems.',Review:'Chemistry summarized in the literature; context varies.',Preprint:'Preliminary evidence; not treated here as peer-reviewed.',Caution:'Assignment, preparation or interpretation needs particular care.',Artifact:'A processing product, not a native lesion.',Enzyme:'Comparator: a directed reaction, not a spontaneous modification.'
};
const scope=`A narrative field guide, curated 28 December 2026. The unit is a named product, closely related set of products or mechanistic comparison. Not an exhaustive census of compounds, sites, exposures or papers. Chemical change does not necessarily mean damage.`;
const method=`Sources include the Tufts group list, Europe PMC searches by Scheck’s author name and ORCID 0000-0003-0916-0572, PubMed and PMC articles, publisher records and Crossref metadata. Searches paired residue or lesion names with glycation, oxidation, lipoxidation, protein aging, acylation, DNA–protein crosslinks, histones and phenethylaminylation. Primary reports anchor unusual claims; reviews organize families. Preprints are kept where no later paper was identified. This is not a systematic review or prevalence ranking.`;
const limits=`The focus is covalent chemistry, including metal coordination and spontaneous capture of enzymatically produced reactants. Enzyme traps, the 4PM hypothesis and preparation artifacts are labeled separately. Unfolding, aggregation and cleavage by proteases are not independent adducts. Diagrams show connectivity or selected fragments, not atomic models. Arms count participating sites, not distinct chains. A small diagram shows one representative choice when several contacts are possible.`;
const legend=()=>`<div class="legend">${Object.entries(levelKey).map(([k,v])=>`<p><b>${k}.</b> ${v}</p>`).join('')}</div>`;
function sourcesPage(){
  return `<section class="wrap reading">${head('Scope &amp; evidence','Source library',scope)}<p>${method}</p><p>${limits}</p>
    ${legend()}<p class="note">The first 27 references follow ${outbound(base,'the Scheck group list')}. The rest follow first use in the catalogue and essays. Each entry links to its DOI, PubMed record or repository. Reading the atlas needs no internet connection; opening a paper does.</p>
    <div class="sectionHead"><h2>${allRefs.length} references</h2>${jump('Citations, notices & export',labHref('evidence'))}</div>${searchBox('Search titles, authors, DOI or year')}<div id="sourceList"></div></section>`;
}
function showSources(value=''){
  const keep=allRefs.filter(r=>normalize(Object.values(r).join(' ')).includes(normalize(value)));
  $('#sourceList').innerHTML=keep.map(r=>formatted(r)).join('')||'<p>No references match. Try another author or title.</p>';
}
function card(r){
  return `<button class="record" data-entry="${r.id}" ${tone(r.family)}><div class="recordMeta"><span>${families[r.family][0]}</span><small>${r.level} ↗</small></div><h3>${r.name}</h3>${junctions[r.id]?`<div class="previewBond">${miniBond(r)}<small>Inspect ${isJunction(r)?'link':'change'} ↗</small></div>`:''}<div class="motif">${r.motif}</div><p>${r.text}</p><div class="bottom"><span>${targets(r)}</span><small>№ ${String(r.number).padStart(3,'0')}</small></div></button>`;
}
const capType=r=>r.level==='Enzyme'||r.family==='B'?'Enzyme comparator':r.level==='Artifact'?'Preparation artifact':r.type==='Other change'?r.group:r.type;
function openRecord(id) {
  const r=byId(id);
  const item=keys.includes(r?.family)?r:null;
  if(!item)return;
  const fig=id==='4pm'?probe():products[id]?productArt(id):r.family==='B'?bondArt(r):molecule(r.family,'dlg');
  const caption=id==='4pm'?'Free 4-propargylmescaline':products[id]?'Abbreviated product · '+products[id][2]:r.family!=='B'?`Family illustration · ${formulas[r.family]?.[2]||families[r.family][0]}`:'Connectivity sketch · not to scale';
  dialog.innerHTML=`<div class="inside" ${tone(r.family)}><button class="close" aria-label="Close record" autofocus>×</button>
  <div class="eyebrow">№ ${r.number} &nbsp; / &nbsp; ${families[r.family][0]}</div><h2 id="detailTitle">${displayName(r)}</h2>
  ${junctions[id]?viewer(r):`<div class="sketch">${fig}<small>${caption}</small></div>`}<div class="chem">${r.motif}</div><p>${r.text}</p>
  ${measurementSummary(r)}
  ${modelLinks(r.id)}
  ${repairCard(r.id)}
  ${researchLinks(r.id)}
  ${r.family==='D'?baseCompanions(r.id):''}
  <dl><dt>Origin</dt><dd>${r.driver}</dd><dt>Category</dt><dd>${capType(r)}</dd><dt>Sites</dt><dd>${[...new Set(r.target)].map(k=>`<a href="#index?a=${encodeURIComponent(k)}">${long(k)} ↗</a>`).join(' · ')}</dd><dt>Evidence</dt><dd>${levelKey[r.level]}</dd></dl>
  <h3>Read the evidence</h3>${r.refs.map(key=>formatted(refs[key],true)).join('')}
  <div class="actions">${jump('See this family','#index?f='+r.family)}<button class="text" data-entry="${rows[r.number%rows.length].id}">Next record →</button></div></div>`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
function searchBox(ph){
  return `<label class="search"><svg viewBox="0 0 22 22" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="9" cy="9" r="6.5"/><path d="M14 14l6 6"/></svg><input type="search" id="query" placeholder="${ph}" aria-label="${ph}"></label>`;
}
function select(id,title,items,value){
  return `<select aria-label="${title}" id="${id}"><option value="">${title}</option>${Object.entries(items).map(([k,t])=>`<option value="${k}" ${value===k?'selected':''}>${t}</option>`).join('')}</select>`;
}
const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[‐‑–—-]/g,'').replaceAll('hydroxylproline','hydroxyproline').replace(/\s+/g,' ').trim();
const searchable=rows.map(r=>normalize([r.id,r.name,r.driver,r.motif,r.text,r.group,r.type,targets(r),...[...r.target].map(k=>long(k)),families[r.family][0],michaelIds.has(r.id)?'Michael addition':'',isJunction(r)?'crosslink':'',junctions[r.id]?.center,topology(r),...r.refs.map(k=>refs[k].author)].join(' ')));
function indexPage(isDNA,params){
  const list=isDNA?dnaRows:rows;
  const groups=[...new Set(list.map(r=>r.group))];
  return `<section class="wrap">${isDNA?dnaIntro()+notes(dnaNotes)+`<p class="note">${repair}</p>${dnaInvitation()}<div class="sectionHead"><h2>${list.length} DNA–protein records</h2></div>`:head('Protein catalogue','Atlas index','Search a residue, reactant or product. For damage to DNA itself, open the <a href="#bases">DNA damage explorer ↗</a>.')}
    ${isDNA?contactIndex():''}
    <div class="filters">${searchBox('Try MIDAL, mescaline, Lys…')}
    ${isDNA?select('partner','DNA partner',dnaSites,params.get('d')):''}
    ${isDNA?select('group','All routes',Object.fromEntries(groups.map(g=>[g,g])),params.get('g')):
    select('family','All families',Object.fromEntries(keys.map(k=>[k,families[k][0]])),params.get('f'))}
    ${select('site','All sites',Object.fromEntries(Object.keys(names).map(k=>[k,long(k)])),params.get('a'))}
    ${select('level','All evidence',Object.fromEntries(Object.keys(levelKey).filter(k=>list.some(r=>r.level===k)).map(k=>[k,k])),params.get('e'))}
    ${isDNA?'':select('kind','All changes',{'DNA link':'DNA links','Residue bridge':'Residue bridges','Glycan link':'Glycan links','Lipid tether':'Lipid tethers','Peptide or amino acid link':'Small partners',michael:'Michael routes','Other change':'Other changes'},params.get('k'))}
    <button id="clear" class="text">Reset</button></div>
    <div class="resultTop"><span id="count" aria-live="polite"></span><a href="#sources">Evidence key ↗</a></div><div id="results"></div></section>`;
}
function filterIndex(isDNA,update=true){
  const query=$('#query').value, f=$('#family')?.value, group=$('#group')?.value,a=$('#site').value,e=$('#level').value,k=$('#kind')?.value;
  const d=$('#partner')?.value;
  for(const b of page.querySelectorAll('[data-base]'))b.setAttribute('aria-pressed',b.dataset.base===d);
  const terms=normalize(query).split(' ');
  const matches=rows.filter((r,i)=>(!isDNA||r.family==='D')&&(!d||matchesDNA(r,d))&&(!group||r.group===group)&&(!f||r.family===f)&&(!a||r.target.includes(a))&&(!e||r.level===e)&&(!k||(k==='michael'?michaelIds.has(r.id):r.type===k))&&terms.every(t=>searchable[i].includes(t)));
  const params=new URLSearchParams();
  for(const [key,v] of Object.entries({q:query,f,g:group,a,e,k,d}))if(v)params.set(key,v);
  if(update)history.replaceState(null,'','#'+(isDNA?'dna':'index')+(params.size?'?'+params:''));
  $('#count').textContent=`${matches.length} of ${isDNA?dnaRows.length:rows.length} records`;
  let output='';
  for(const fam of keys){
    const found=matches.filter(r=>r.family===fam);
    if(!found.length)continue;
    const collection={E:'lox',Y:'glycan',L:'lipid',G:'ages',M:'metabolic'}[fam];
    if(!isDNA)output+=`<div class="band" ${tone(fam)}><h2>${families[fam][0]}</h2><p>${families[fam][4]} ${collection?`<a href="#links?group=${collection}">Compare diagrams ↗</a>`:''}</p></div>`;
    for(const g of new Set(found.map(r=>r.group))){
      output+=`<h3 class="group">${g}</h3><div class="records">${found.filter(r=>r.group===g).map(card).join('')}</div>`;
    }
  }
  $('#results').innerHTML=output||'<p class="note">No records match these filters. Use Reset to see the whole collection.</p>';
}
function route(){
  if(disposeModel){disposeModel();disposeModel=null;}
  if(disposeStudio){disposeStudio();disposeStudio=null;}
  const [key,query]=location.hash.slice(1).split('?');
  const k=Object.hasOwn(tabs,key)?key:'home';
  const params=new URLSearchParams(query);
  if(dialog.open)dialog.close();
  $('nav').innerHTML=Object.entries(tabs).map(([id,t])=>`<a href="#${id}" ${k===id?'aria-current="page"':''}>${t}</a>`).join('');
  document.title=tabs[k]+' · Residua 3.0 · The Protein Damage Atlas';
  const dna=k==='dna';
  if(k==='studio')openStudio(params);
  else if(k==='index'||dna){
    page.innerHTML=indexPage(dna,params);
    $('#query').value=params.get('q')||'';
    filterIndex(dna,false);
    $('.filters').oninput=()=>filterIndex(dna);
    $('#clear').onclick=()=>{for(const field of document.querySelectorAll('.filters input,.filters select'))field.value='';filterIndex(dna);};
  } else {
    page.innerHTML=({home,molecules:modelPage,links:linksPage,omics:omicsPage,bases:basesPage,plates,map:mapPage,scheck:scheckPage,rare:rarePage,sources:sourcesPage})[k]();
    if(k==='molecules')initModel(params);
    if(k==='links')initLinks(params);
    if(k==='omics')initOmics(params);
    if(k==='bases')initBases(params);
    if(k==='sources'){showSources();$('#query').oninput=ev=>showSources(ev.target.value);}
  }
  window.scrollTo(0,0);
  page.focus({preventScroll:true});
  setMenu(false);
}
function setMenu(active){
  $('.menu').setAttribute('aria-expanded',String(active));
  $('nav').classList.toggle('shown',active);
}
$('.menu').onclick=()=>setMenu(!$('nav').classList.contains('shown'));
document.addEventListener('click',ev=>{
  if(ev.target.closest('nav a'))setMenu(false);
  const baseChoice=ev.target.closest('[data-base]');
  if(baseChoice){
    const partner=$('#partner');
    partner.value=partner.value===baseChoice.dataset.base?'':baseChoice.dataset.base;
    filterIndex(true);
    $('.filters').scrollIntoView();
  }
  const plate=ev.target.closest('[data-plate]');
  if(plate)document.querySelectorAll('.pathway')[core.indexOf(plate.dataset.plate)].scrollIntoView();
  const b=ev.target.closest('[data-entry]');
  if(b)openRecord(b.dataset.entry);
  else if(ev.target===dialog||ev.target.closest('.close')||ev.target.closest('dialog a[href^="#"]'))dialog.close();
});
window.addEventListener('hashchange',route);
route();

// Only the optional archive export calls this. Browser printing keeps the current view.
function makeBook(){
  if($('#book').childElementCount)return;
  const pages=[],toc=[];
  function leaf(section,body,id=''){
    pages.push(`<section class="leaf" ${id?`id="${id}"`:''}><div class="folio"><b>Residua &nbsp; / &nbsp; ${section}</b><span>THE PROTEIN DAMAGE ATLAS</span></div><div class="paper">${body}</div><div class="folio end"><span>28 DEC 2026 &nbsp; / &nbsp; FIELD EDITION</span><b>${pad(pages.length+1)}</b></div></section>`);
  }
  function add(key,text){toc.push([key,text,pages.length+1]);}
  leaf('Molecular field guide',`<div class="bookcover"><h1>The Protein<br><em>Damage</em> Atlas</h1><p>${overview}</p>${proteinCover}<div class="fig"><b>Plate 01</b> &nbsp; Dityrosine protein–protein crosslink · schematic</div><small>${countText}</small></div>`);
  leaf('Reader’s guide',`<h1>Contents</h1><div class="toc"></div><p class="note">${scope}</p><p>Read a record from its origin to the molecular change and its consequence. Site labels can include precursors or alternative partners. Numbers in brackets open primary literature and reviews listed in the source library.</p>`,'contents');
  add('sites','Residue map');
  leaf('Site directory',`<h1>Residue map</h1><p>${mapNote}</p>${matrix(true)}`,'sites');
  add('trail','Rebecca A. Scheck · the glycation studies');
  leaf('Research trail',`<h1>Rebecca A. Scheck</h1><p>${scheckIntro}</p>${fork(true)}${stories.slice(0,4).map(s=>story(s,true)).join('')}`,'trail');
  leaf('Research trail',`<h1>From sites to bridges</h1>${stories.slice(4).map(s=>story(s,true)).join('')}<p class="note">The first 27 references follow the ${outbound(base,'Scheck group publication page')}, including work before Tufts. Entry 1 is listed under Rebecca Abram; #22 has a 2025 group date and a 2026 Crossref date. Publications outside glycation are included for context.</p><p>A substitution that mimics glycation may not reproduce the structure of a real adduct. This limitation depends on both the site and the chemistry. ${cite(['42232114'])}</p>`);
  add('probe','Rare cases · 4-propargylmescaline');
  leaf('Evidence check',`<h1>One attachment or two?</h1><p>${rareIntro}</p>${probePlate()}${comparison()}${notes(rareNotes)}<p class="note">${older}</p>`,'probe');
  add('where','Three ways to tether a protein to DNA');
  leaf('DNA–protein links',`${dnaIntro()}${notes(dnaNotes)}<p class="note">${repair}</p><p>In the catalogue, dG, dA and dC denote the deoxynucleosides of guanine, adenine and cytosine. AP means an abasic site. Chemical capture and enzyme comparators are grouped separately.</p>`,'where');
  leaf('DNA–protein links',contactPage());
  add('dna-lesions','DNA damage · '+lesions.length+' lesions and routes');
  printBases(leaf);
  add('mode-guide','3D lab · molecular vibrations');
  printModels(leaf);
  add('reactions','Reaction plates · ten molecular comparisons');
  for(let i=0;i<core.length;i+=2){
    leaf('Reaction plates',panel(core[i],true)+panel(core[i+1],true),i?'':'reactions');
  }
  add('measurements','Adductomics · masses, rates & free energies');
  printMeasurements(leaf);
  add('lab-guide','Research lab · structures, aging, RNA & analysis');
  printStudio(leaf);
  printResearch(leaf);
  const printAtlas=(name,id,render)=>{
    add(id,name);
    let first=true;
    render((title,html)=>{
      leaf(name,`<div class="researchPrint"><h1>${title}</h1>${html}</div>`,first?id:'');
      first=false;
    });
  };
  printAtlas('Molecular universe','scales',printUniverse);
  printAtlas('Second-generation damage','later',printSecondGeneration);
  printAtlas('Unknown chemistry · evidence profiles','profiles',printKnowledge);
  for(const k of keys){
    const list=subset(k),n=Math.ceil(list.length/6);
    add('print'+k,families[k][0]+' · '+list.length+' records');
    for(let i=0;i<n;i++){
      const part=list.slice(Math.round(i*list.length/n),Math.round((i+1)*list.length/n));
      const entries=part.map(r=>`<article class="printrow"><div><small>№ ${String(r.number).padStart(3,'0')} &nbsp; / &nbsp; ${r.level}</small><h3>${displayName(r)}</h3>${junctions[r.id]?miniBond(r):`<b>${targets(r)}</b>`}</div><div><strong>${r.motif}</strong><p>${r.text} ${cite(r.refs)}</p><small>${r.driver} &nbsp; · &nbsp; ${r.group}</small></div></article>`).join('');
      leaf(`Catalogue &nbsp; / &nbsp; ${pad(i+1)} of ${pad(n)}`,`<div class="catalogue" ${tone(k)}><div class="chap"><div><h1>${families[k][0]}</h1><p>${families[k][4]}</p></div>${k==='B'?bondArt(part[0]):molecule(k,'bk'+k+i)}</div>${entries}</div>`,i?'':'print'+k);
    }
  }
  add('scope','Reading the evidence');
  leaf('Methods & limitations',`<h1>Reading the evidence</h1><p>${scope}</p><p>${method}</p><p>${limits}</p>${legend()}<p class="note">Family vignettes depict methylglyoxal, methionine sulfoxide, DNA, succinimide, 4-hydroxynonenal, fumarate, a nitrotyrosine fragment, aspirin, an elastin junction and a branched glycan. They identify chapters, not each individual product.</p>`,'scope');
  add('library','Source library · '+allRefs.length+' references');
  const sheets=Math.ceil(allRefs.length/10);
  for(let i=0;i<sheets;i++){
    const part=allRefs.slice(Math.round(i*allRefs.length/sheets),Math.round((i+1)*allRefs.length/sheets));
    leaf('Source library',`<h1>References <em>${part[0].number}–${part.at(-1).number}</em></h1><div class="bibliography">${part.map(r=>formatted(r)).join('')}</div>`,i?'':'library');
  }
  $('#book').innerHTML=pages.join('');
  $('.toc').innerHTML=toc.map(([id,t,p])=>`<a href="#${id}">${t}<b>${pad(p)}</b></a>`).join('');
}
