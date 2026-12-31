(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={K:'Lys',R:'Arg',C:'Cys',H:'His',M:'Met',W:'Trp',Y:'Tyr',F:'Phe',N:'Asn',D:'Asp',Q:'Gln',E:'Glu',S:'Ser',T:'Thr',P:'Pro',G:'Gly',A:'Ala',I:'Ile',L:'Leu',V:'Val',U:'Sec','^':'N-terminus','*':'Backbone','!':'Free amino acid','?':'Unresolved','~':'Glycan'};
const bases={G:'Guanine',C:'Cytosine',A:'Adenine',T:'Thymine',U:'Uracil',M:'5mC',S:'Sugar',P:'Phosphate',Z:'6-TG'};
const mapColor={Protein:'#287866',DNA:'#356ba1',RNA:'#a56b37',Expanded:'#7a6096'};
function wrap(s,n=28,max=3){let v=String(s??'').replace(/\s+/g,' ').trim(),words=v.match(/.{1,}/g)||[],line='',out=[];for(let w of (words[0]||'').split(' ')){if((line+' '+w).trim().length>n&&line){out.push(line);line=''};while(w.length>n){if(line){out.push(line);line=''}out.push(w.slice(0,n));w=w.slice(n)}line=(line+' '+w).trim()}if(line)out.push(line);if(out.length>max){out=out.slice(0,max);out[max-1]=out[max-1].slice(0,n-1)+'…'}return out}
const lines=(s,x,y,size=13,n=27,max=3,fill='#183c37')=>wrap(s,n,max).map((v,i)=>'<text font-family="system-ui,sans-serif" font-size="'+size+'" text-anchor="middle" x="'+x+'" y="'+(y+i*(size+5))+'" fill="'+fill+'">'+esc(v)+'</text>').join('');
const box=(x,y,w,h,fill='#e9f3eb',stroke='#8bad9d')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="13" fill="'+fill+'" stroke="'+stroke+'"/>';
const label=(s,x,y,size=12,fill='#516b62')=>lines(s,x,y,size,38,2,fill);
const arrow=(x1,y1,x2,y2,col='#527b70',dash=false)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+col+'" stroke-width="2.5" '+(dash?'stroke-dasharray="4 4"':'')+'/>';
function pretty(s){return s.split('/').map(a=>names[a]||a).join(' / ')}
function schematic(r){
 const kind=r.kind,col=mapColor[kind]||'#287866',j=r.junction;
 const e=esc,baseKind=kind==='DNA'||kind==='RNA';
 const atoms=Object.keys(names).filter(v=>v.length===1&&/[A-Z]/.test(v));
 const ext={Lys:'K',Arg:'R',Cys:'C',His:'H',Met:'M',Trp:'W',Tyr:'Y',Phe:'F',Asn:'N',Asp:'D',Gln:'Q',Glu:'E',Ser:'S',Thr:'T',Val:'V',Pro:'P',Sec:'U'};
 const refBase={G:'Guanine',A:'Adenine',C:'Cytosine',T:'Thymine',U:'Uracil',M:'5-methylcytosine',Z:'6-thioguanine',S:'2-deoxyribose',P:'Phosphate'};
 function fromSite(raw,forceBase=false){
  let v=String(raw).trim(),k=forceBase?v:null;
  if(forceBase&&Object.hasOwn(refBase,k))return {key:'base-'+k,label:refBase[k]};
  if(!forceBase){
   const gly={GlcNAc:['square','#2c75c7'],GalNAc:['square','#f4c344'],Gal:['circle','#f4c344'],GlcN:['square','#2c75c7'],Mannose:['circle','#41a66d'],Sialic:['diamond','#8e63a8'],PolySia:['diamond','#8e63a8']};
   if(gly[v])return {label:v,shape:gly[v][0],color:gly[v][1]};
   const known={Hyl:'p-hyl',Allysine:null};if(v==='Hyl')return {path:'catalogue-structures/reassessed-p-hyl.svg',label:'Hydroxylysine'};
   if(v==='Allysine')return {path:'catalogue-structures/model-allysine.svg',label:'Allysine'};
   if(v==='LysSite')return {key:'K',label:'Lys-derived site (parent)'};
   if(v==='N-Cys')return {key:'C',label:'N-terminal Cys'};
   if(v==='N-Pro')return {key:'P',label:'N-terminal Pro'};
   if(v==='Thymine'||v==='G-N7'||v==='6-TG'||v==='AP')return {key:'base-'+({Thymine:'T','G-N7':'G','6-TG':'Z',AP:'S'}[v]),label:v==='AP'?'Abasic sugar reference':v};
   if(atoms.includes(v))return {key:v,label:names[v]};
   let p=Object.keys(ext).find(a=>v===a||new RegExp('^'+a+'[0-9]+$').test(v));
   if(p)return {key:ext[p],label:v};
   if(['FreeCys','FreeArg','Nterm','EndAsp'].includes(v)){
    if(v==='Nterm')return {label:'N-terminus',formula:'H₂N–CH(R)–C(=O)–'};
    return {key:v==='FreeCys'?'C':v==='FreeArg'?'R':'D',label:v};
   }
   if(v==='^')return {label:'N-terminus',formula:'H₂N–CH(R)–C(=O)–'};
   if(v==='*')return {label:'Peptide backbone',formula:'–C(=O)–NH–CH(R)–'};
  }
  return {label:v==='?'?'Site unresolved':v};
 }
 let sites=[];
 if(j&&j.arms?.length>=2){sites=j.arms.map(a=>{if(!a.includes('/'))return fromSite(a,false);let alt=a.split('/'),example=alt.map(v=>fromSite(v,false)).find(v=>v.key||v.path);return { ...(example||{}),label:alt.map(v=>names[v]||v).join(' / ')+(example?' · '+example.label+' shown':''),alternatives:true};});}
 else if(baseKind){
  let t=String(r.target),parts=t.replace(/^\^/,'').split(/[=+~\/!:\s]+/).filter(Boolean);sites=parts.map(p=>fromSite(p,true));
 }else if(kind==='Expanded'){sites=[fromSite(r.target==='N-terminus'?'Nterm':r.target,false)];}
 else {let t=String(r.target);sites=[...t].filter(v=>v!=='!').map(v=>fromSite(v,false));if(t.includes('!'))sites.push({label:'Free amino acid'});}
 if(!sites.length)sites=[{label:'Site unresolved'}];
 const unique=sites.length>3?sites.slice(0,2).concat([{label:'+'+(sites.length-2)+' other sites'}]):sites;
 const visible=unique.filter(s=>s.key||s.path||s.formula||s.shape);
 if(!visible.length)return '<div class="vc-unassigned"><span>Structure not assigned</span><small>'+e(r.motif)+'</small></div>';
 const n=visible.length,span=540/n;
 let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 195" class="vc-site-svg" role="img" aria-label="'+e(r.name)+': starting-site references, not the modified product">';
 visible.forEach((site,i)=>{
  let x=10+i*span+span/2,iw=Math.min(span-5,310),ih=151;
  if(site.key||site.path)out+='<image href="'+e(site.path||('site-reference/'+site.key+'.svg'))+'" x="'+(x-iw/2)+'" y="3" width="'+iw+'" height="'+ih+'" preserveAspectRatio="xMidYMid meet"/>';
  else if(site.shape){let q=site.shape==='square'?'<rect x="'+(x-34)+'" y="38" width="68" height="68" rx="2"':site.shape==='diamond'?'<path d="M'+x+' 28 l44 44 -44 44 -44 -44Z"':'<circle cx="'+x+'" cy="72" r="33"';out+=q+' fill="'+site.color+'" stroke="#32473e" stroke-width="1.5"/>';}
  else if(site.formula)out+=lines(site.formula,x,80,Math.min(21,span/7),Math.max(8,Math.floor(span/10)),2,'#233b33');
  out+=lines(site.label,x,169,Math.min(17,Math.max(12,span/10)),Math.max(12,Math.floor(span/8)),2,'#233b33');
 });
 return out+'</svg>';
}

const pictureKind={model:{tag:'Molecular reference',tone:'resolved'}, local:{tag:'Local connectivity',tone:'local'}, context:{tag:'Related / precursor',tone:'context'}, schematic:{tag:'Starting site / unresolved',tone:'reference'}};
const referenceOnly=m=>!!m&&(/\bprecursor\b|related family|free[- ]base analogue|free remnant|representative family/i.test(m.kind||'')||/^(?:precursor\b|related family|free[- ]base analogue|free remnant|representative family)|\bprecursor (?:molecule|reference|structure|only)\b/i.test(m.relationship||''));
function hasRelatedReference(r){return !!r.precursorModel||referenceOnly(r.model);}
function primaryKind(r){
 if(r.model&&!referenceOnly(r.model))return 'model';
 if(r.plate)return 'local';
 if(r.model)return 'context';
 return 'schematic';
}
function primary(r){
 const k=primaryKind(r);
 if(k==='model'||k==='context'){const m=r.model;return {k,path:m.path,title:m.kind||'Molecular reference',note:m.relationship||'Model scope not separately specified in this record.',source:m.source,smiles:m.smiles,formula:m.formula};}
 if(k==='local'){const p=r.plate;return {k,path:p.path,title:p.label||'Local group',note:'Local connectivity only; any R groups are unspecified substituents. Not a complete product.',source:p.source||null,smiles:p.smiles};}
 return {k,title:'No atom-resolved product assigned',note:'Identified starting moieties only; not the modified product.'};
}
function targetText(r){
 if(!r.target)return 'Unspecified';
 if(r.kind==='Protein'){const t=String(r.target);if(t==='?')return 'Site unresolved';
 if(t.length<=12&&[...t].every(a=>Object.hasOwn(names,a)))return [...t].map(a=>names[a]).join(' · ');
 }
 return String(r.target);
}
function sourceLinks(r){
 return [...new Set(r.refs||[])].map(v=>{
 const key=String(typeof v==='object'?(v.id||v.pmid||v.key||''):v);
 if(!key)return '';
 if(/^\d+$/.test(key))return '<a href="https://pubmed.ncbi.nlm.nih.gov/'+key+'/">PMID '+key+'</a>';
 if(/^PPR\d+$/i.test(key))return '<a href="https://europepmc.org/article/PPR/'+esc(key.toUpperCase())+'">Europe PMC '+esc(key.toUpperCase())+'</a>';
 return '<a href="'+esc(r.original||'./')+'" title="Catalogue source key; see original record for bibliographic context">Source key: '+esc(key)+'</a>';
 }).filter(Boolean).join(' · ');
}
function art(r){
 const p=primary(r);
 if(p.path)return '<img class="vc-art-'+p.k+'" loading="lazy" decoding="async" src="'+esc(p.path)+'" alt="'+esc(r.name+' — '+p.title+'; '+p.note)+'" width="560" height="260">';
 return schematic(r);
}
function picture(r,compact=false){
 const p=primary(r),pk=pictureKind[p.k];
 const href=compact?'visual-catalogue.html#'+encodeURIComponent(r.id):p.path||'#'+encodeURIComponent(r.id);
 return '<figure class="vc-picture vc-'+pk.tone+'"><a class="vc-visual-link" href="'+esc(href)+'" aria-label="Enlarge '+esc(r.name)+'">'+art(r)+(compact?'':'<span class="vc-magnify" aria-hidden="true">⤢</span>')+'</a><figcaption><span class="vc-figure-tag">'+esc(pk.tag)+'</span><strong>'+esc(p.title)+'</strong><small>'+esc(p.note)+'</small>'+(compact?' <a href="visual-catalogue.html#'+esc(r.id)+'">Inspect gallery ↗</a>':p.source?' <a href="'+esc(p.source)+'">Structure provenance ↗</a>':'')+'</figcaption></figure>';
}
function alternateArt(r){
 const p=primary(r);
 const options=[];
 if(r.precursorModel&&r.precursorModel.path&&r.precursorModel.path!==p.path)options.push([r.precursorModel,'Precursor / earlier contextual reference']);
 if(r.model&&r.model.path!==p.path)options.push([r.model,referenceOnly(r.model)?'Related / precursor reference':'Additional molecular model']);
 if(r.plate&&r.plate.path!==p.path)options.push([r.plate,'Local bond / group drawing']);
 return options.map(([m,tag])=>'<figure class="vc-secondary"><img loading="lazy" decoding="async" src="'+esc(m.path)+'" alt="'+esc(tag)+'"><figcaption><strong>'+esc(tag)+'</strong> · '+esc(m.kind||m.label||'')+'<small>'+esc(m.relationship||m.sourceNote||'Display context separate from the primary figure.')+'</small>'+(m.source?' <a href="'+esc(m.source)+'">Source ↗</a>':'')+'</figcaption></figure>').join('');
}
function compareBtn(r,chosen=false){return '<button type="button" class="vc-pin" data-pin="'+esc(r.id)+'" aria-pressed="'+chosen+'" aria-label="'+(chosen?'Remove ':'Compare ')+esc(r.name)+(chosen?' from comparison':'')+'">'+(chosen?'✓ Selected':'+ Compare')+'</button>';}
function card(r,chosen=false,study=false){
 const ref=sourceLinks(r),p=primary(r),alt=alternateArt(r),model=r.model;
 return '<article class="vc-card" id="'+esc(r.id)+'" data-kind="'+esc(r.kind)+'" data-visual="'+p.k+'"><div class="vc-card-top"><div class="vc-meta"><span class="vc-domain-badge">'+esc(r.kind)+'</span><span title="Source evidence label, not an evidence score">'+esc(r.evidence||'Unlabelled')+'</span></div>'+compareBtn(r,chosen)+'</div><p class="vc-family">'+esc(r.family)+'</p><h3>'+esc(r.name)+'</h3>'+picture(r)+'<div class="vc-card-motif"><span>'+esc(targetText(r))+'</span><b>'+esc(r.motif||'Motif not assigned')+'</b></div><details class="vc-notes"'+(study?' open':'')+'><summary>Evidence &amp; molecular context</summary><p><b>Driver:</b> '+esc(r.driver||'Not specified')+'</p><p>'+esc(r.description)+'</p>'+(r.junction?.detail?'<p><b>Junction:</b> '+esc(r.junction.detail)+'</p>':'')+(r.extra?'<p><b>Interpretation:</b> '+esc(r.extra)+'</p>':'')+(p.smiles?'<p class="vc-smiles"><b>Displayed graph:</b> '+esc(p.formula||'')+' '+esc(p.smiles)+'</p>':'')+(alt?'<div class="vc-alternate"><p><b>Additional contextual figures</b></p>'+alt+'</div>':'')+(p.k!=='schematic'?'<div class="vc-starting-notes"><b>Starting references (if assigned)</b>'+schematic(r)+'</div>':'')+'</details><p class="vc-refs">'+(ref?ref+' · ':'')+'<a href="'+esc(r.original||'./')+'">Original record ↗</a></p></article>';
}
const base='visual-catalogue-data.json?v=swarm-visual-3';
function rootThumbs(d){
 const map=new Map(d.map(r=>[r.id,r]));let articles=[...document.querySelectorAll('article.record[data-id],article.ex-record[data-id]')],obs;
 function insert(el){const key=(el.classList.contains('ex-record')?'x-':'p-')+el.dataset.id,r=map.get(key);if(!r||(el.querySelector('.vc-picture')||el.querySelector('img[src^="lipidation-structures/"]')))return;const title=el.querySelector('h3');if(title)title.insertAdjacentHTML('afterend',picture(r,true))}
 if('IntersectionObserver'in window){obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){insert(e.target);obs.unobserve(e.target)}}),{rootMargin:'400px'});articles.forEach(a=>obs.observe(a))}else articles.forEach(insert)
}
const presets={
 glycation:{ids:['p-cml','p-cel','p-glucosepane'],note:'Compare individual lysine modifications against the Lys–Arg glucosepane crosslink. The molecular pictures represent residue or isolated reference models rather than protein-scale geometry.'},
 sulfur:{ids:['p-soh','p-so2','p-so3'],note:'Sulfenic, sulfinic and sulfonic forms differ by oxidation state and oxygen count. The drawings use isolated residue-scale references; they do not estimate their relative abundance or kinetics.'},
 uv:{ids:['d-tt','d-tc','d-cc'],note:'Compare pyrimidine composition in representative cyclobutane dimer connectivity. Stereochemistry and actual DNA sequence context are not assigned by these local figures.'},
 artifact:{ids:['d-og','d-ogprep'],note:'The same 8-oxoguanine chemical reference can appear in an authentic lesion or an analysis artifact. An identical molecular drawing does not establish when it formed.'}
};
function gallery(d){
 const g=id=>document.getElementById(id),byId=new Map(d.map(r=>[r.id,r]));
 const keys=['model','local','context','schematic'],resLabels=Object.fromEntries(keys.map(k=>[k,pictureKind[k].tag]));
 const state={limit:48,selected:null,last:[],chosen:[],preset:null,study:false,zoom:null,level:1};
 const searchable=new Map(d.map(r=>[r.id,[r.id,r.name,r.kind,r.family,r.group,r.target,targetText(r),r.driver,r.motif,r.evidence,r.description,r.extra,r.junction?.detail,JSON.stringify(r.refs||[]),r.model?.formula,r.model?.smiles,r.model?.relationship,r.plate?.label,r.precursorModel?.relationship,r.precursorModel?.kind,r.precursorModel?.formula,r.precursorModel?.smiles].filter(Boolean).join(' ').toLowerCase().replace(/[-–—]/g,'-')]));
 function domainSummary(){g('vc-total').textContent=d.length;g('vc-domain-summary').innerHTML=['Protein','DNA','RNA','Expanded'].map(k=>'<div><b>'+d.filter(r=>r.kind===k).length+'</b><span>'+esc(k==='Expanded'?'Expanded chemistry':k)+'</span></div>').join('');keys.forEach(k=>g('vc-key-'+k).textContent=d.filter(r=>primaryKind(r)===k).length);}
 function options(select,vals,label,prev){select.innerHTML='<option value="">'+label+'</option>'+[...new Set(vals.filter(Boolean))].sort((a,b)=>String(a).localeCompare(b)).map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');select.value=vals.includes(prev)?prev:'';}
 function updateFacets(){const list=d.filter(r=>!g('vc-kind').value||r.kind===g('vc-kind').value);options(g('vc-family'),list.map(r=>r.family),'All families',g('vc-family').value);options(g('vc-evidence'),list.map(r=>r.evidence),'All labels',g('vc-evidence').value);}
 function syncCompareURL(){const u=new URL(location.href);if(state.chosen.length)u.searchParams.set('compare',state.chosen.join(','));else u.searchParams.delete('compare');history.replaceState(null,'',u.pathname+u.search+u.hash);}
 const originalChosen=new URLSearchParams(location.search).get('compare');
 if(originalChosen)state.chosen=[...new Set(originalChosen.split(','))].filter(id=>byId.has(id)).slice(0,3);
 function galleryButtons(){for(const b of g('vc-list').querySelectorAll('[data-pin]')){const r=byId.get(b.dataset.pin),on=state.chosen.includes(r.id);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Remove '+r.name+' from comparison':'Compare '+r.name);b.textContent=on?'✓ Selected':'+ Compare';}}
 function compareCell(r,content){return '<td class="vc-compare-col" data-visual="'+primaryKind(r)+'">'+content+'</td>';}
 function compareRow(label,fn){return '<tr><th scope="row">'+esc(label)+'</th>'+state.chosen.map(id=>{let r=byId.get(id);return compareCell(r,fn(r));}).join('')+'</tr>';}
 function renderCompare(){
 const selected=state.chosen.map(id=>byId.get(id)).filter(Boolean);g('vc-compare-clear').disabled=!selected.length;
 g('vc-compare-dock').hidden=!selected.length;g('vc-compare-counter').textContent=selected.length+' / 3 selected';g('vc-compare-names').textContent=selected.map(r=>r.name).join(' · ');
 const samePreset=state.preset&&presets[state.preset]&&presets[state.preset].ids.every(id=>state.chosen.includes(id))&&state.chosen.length===presets[state.preset].ids.length;
 g('vc-compare-context').textContent=samePreset?presets[state.preset].note:selected.length===1?'Add one or two more records to make a contrast.':selected.length?'The table aligns metadata for comparison; the drawings may have different molecular contexts and are not to scale.':'';
 if(!selected.length){g('vc-compare-table').innerHTML='<p class="vc-compare-empty">No selected records. Use a curated contrast above or tap <strong>+ Compare</strong> on any card below.</p>';galleryButtons();return;}
 const head='<thead><tr><th scope="col">Record</th>'+selected.map(r=>'<th scope="col"><div class="vc-compare-title"><b>'+esc(r.name)+'</b><button type="button" class="vc-remove" data-remove="'+esc(r.id)+'" aria-label="Remove '+esc(r.name)+' from comparison">×</button></div><a href="#'+esc(r.id)+'">Go to record ↗</a></th>').join('')+'</tr></thead>';
 g('vc-compare-table').innerHTML='<table class="vc-compare-grid" style="--vc-compare-n:'+selected.length+'"><caption class="vc-sr-only">Comparison of '+selected.map(r=>esc(r.name)).join(', ')+'</caption>'+head+'<tbody>'+compareRow('Drawing',r=>'<button type="button" class="vc-compare-picture" data-open="'+esc(r.id)+'" aria-label="Enlarge '+esc(r.name)+'">'+art(r)+'</button>')+compareRow('Figure scope',r=>{const p=primary(r);return '<span class="vc-figure-tag">'+esc(resLabels[p.k])+'</span><b>'+esc(p.title)+'</b><small>'+esc(p.note)+'</small>'+(p.source?' <a href="'+esc(p.source)+'">Structure source ↗</a>':'');})+compareRow('Attachment / site',r=>'<b>'+esc(targetText(r))+'</b><small>Code: '+esc(r.target||'—')+'</small>')+compareRow('Chemistry',r=>'<b>'+esc(r.motif||'Not assigned')+'</b><small>'+esc(r.family)+' · '+esc(r.group||r.kind)+'</small>')+compareRow('Driver',r=>esc(r.driver||'Not specified'))+compareRow('Evidence label',r=>esc(r.evidence||'Not labelled')+'<small>Catalogue source label; not a score.</small>')+compareRow('What the record says',r=>esc(r.description||'No separate record description.')+(r.extra?'<details><summary>Interpretation</summary>'+esc(r.extra)+'</details>':'')+(r.junction?.detail?'<small>'+esc(r.junction.detail)+'</small>':''))+compareRow('Additional context',r=>{const alt=alternateArt(r);return alt||'—';})+compareRow('Cited sources',r=>(sourceLinks(r)||'No source key shown')+'<small><a href="'+esc(r.original||'./')+'">Original record ↗</a></small>')+'</tbody></table>';
 galleryButtons();
 }
 function togglePin(id){if(!byId.has(id))return;const i=state.chosen.indexOf(id);if(i>=0)state.chosen.splice(i,1);else if(state.chosen.length<3)state.chosen.push(id);else{g('vc-compare-context').textContent='Three records selected. Remove one before adding another.';g('vc-compare-counter').textContent='Limit: 3 — remove one';g('vc-compare-dock').classList.add('vc-dock-attention');setTimeout(()=>g('vc-compare-dock').classList.remove('vc-dock-attention'),2000);return;}state.preset=null;syncCompareURL();renderCompare();}
 function newFilter(){state.selected=null;state.limit=48;if(location.hash){const u=new URL(location.href);u.hash='';history.replaceState(null,'',u.pathname+u.search);}render();}
 function render(){
 const terms=g('vc-query').value.toLowerCase().trim().replace(/[-–—]/g,'-').split(/\s+/).filter(Boolean),kind=g('vc-kind').value,fam=g('vc-family').value,fig=g('vc-visual').value,ev=g('vc-evidence').value;
 state.last=d.filter(r=>(!kind||r.kind===kind)&&(!fam||r.family===fam)&&(!fig||(fig==='related-any'?hasRelatedReference(r):primaryKind(r)===fig))&&(!ev||r.evidence===ev)&&terms.every(t=>searchable.get(r.id).includes(t)));
 const order=g('vc-sort').value;
 if(order==='picture'){const rank={model:3,local:2,context:1,schematic:0};state.last.sort((a,b)=>rank[primaryKind(b)]-rank[primaryKind(a)]);}
 else if(order==='name')state.last.sort((a,b)=>a.name.localeCompare(b.name));
 if(state.selected){const r=byId.get(state.selected);if(r)state.last=[r,...state.last.filter(x=>x!==r)];}
 const visible=state.last.slice(0,state.limit);
 g('vc-list').innerHTML=visible.length?visible.map(r=>card(r,state.chosen.includes(r.id),state.study)).join(''):'<div class="vc-empty"><b>No matching records.</b><p>Try another name, remove a family or evidence filter, or search a molecular motif.</p><button type="button" class="vc-button" data-empty-reset>Reset filters</button></div>';
 g('vc-count').textContent=state.last.length+' / '+d.length+' records · showing '+visible.length+' · '+keys.map(k=>state.last.filter(r=>primaryKind(r)===k).length+' '+({model:'molecular',local:'local',context:'related',schematic:'unresolved'}[k])).join(' · ');
 g('vc-more').hidden=state.last.length<=state.limit;
 for(const b of document.querySelectorAll('[data-resolution]'))b.setAttribute('aria-pressed',String(b.dataset.resolution===fig));
 }
 function fromHash(){let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch{}state.selected=byId.has(id)?id:null;if(state.selected){const r=byId.get(state.selected);g('vc-query').value='';g('vc-kind').value=r.kind;g('vc-family').value='';g('vc-evidence').value='';g('vc-visual').value='';updateFacets();}render();if(state.selected)requestAnimationFrame(()=>g(state.selected)?.scrollIntoView({block:'start'}));}
 function reset(){state.selected=null;state.limit=48;['vc-query','vc-kind','vc-family','vc-evidence','vc-visual'].forEach(id=>g(id).value='');g('vc-sort').value='picture';const u=new URL(location.href);u.hash='';history.replaceState(null,'',u.pathname+u.search);updateFacets();render();}
 // Inspection canvas. All figures are existing molecular drawings or explicitly labelled starting references.
 const dialog=document.createElement('dialog');dialog.className='vc-zoom';dialog.setAttribute('aria-labelledby','vc-zoom-title');dialog.innerHTML='<div class="vc-zoom-head"><div><p class="vc-eyebrow">Structure inspection</p><h2 id="vc-zoom-title"></h2></div><button class="vc-close" type="button" aria-label="Close enlarged image">×</button></div><div class="vc-zoom-actions"><button type="button" data-previous aria-label="Previous filtered record">← Previous</button><button type="button" data-next aria-label="Next filtered record">Next →</button><label>Zoom <input type="range" min="1" max="3" step=".25" value="1" aria-label="Image magnification"></label><output>100%</output><button type="button" data-fit>Fit</button><button type="button" data-pin-dialog>+ Compare</button></div><div class="vc-zoom-scroller" tabindex="0" role="region" aria-label="Scrollable enlarged structure"><div class="vc-zoom-art"></div></div><div class="vc-zoom-info"></div>';document.body.appendChild(dialog);
 const range=dialog.querySelector('input'),scroller=dialog.querySelector('.vc-zoom-scroller'),zoomArt=dialog.querySelector('.vc-zoom-art');
 function setZoom(n){state.level=n;range.value=n;dialog.querySelector('output').textContent=Math.round(n*100)+'%';zoomArt.style.width=(100*n)+'%';zoomArt.classList.toggle('vc-zoom-expanded',n>1);if(n===1){scroller.scrollLeft=0;scroller.scrollTop=0;}}
 function zoomButtons(){const idx=state.last.findIndex(r=>r.id===state.zoom?.id);dialog.querySelector('[data-previous]').disabled=idx<=0;dialog.querySelector('[data-next]').disabled=idx<0||idx>=state.last.length-1;const pin=dialog.querySelector('[data-pin-dialog]'),on=state.chosen.includes(state.zoom.id);pin.setAttribute('aria-pressed',String(on));pin.textContent=on?'✓ Selected':'+ Compare';}
 function openZoom(r){if(!r)return;state.zoom=r;const p=primary(r);dialog.querySelector('h2').textContent=r.name;zoomArt.innerHTML=art(r);const alt=alternateArt(r);dialog.querySelector('.vc-zoom-info').innerHTML='<span class="vc-figure-tag">'+esc(resLabels[p.k])+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.note)+'</p><dl class="vc-zoom-dl"><dt>Motif</dt><dd>'+esc(r.motif||'—')+'</dd><dt>Site / target</dt><dd>'+esc(targetText(r))+'</dd><dt>Evidence label</dt><dd>'+esc(r.evidence||'—')+'</dd></dl><p>'+esc(r.description||'')+'</p>'+(r.junction?.detail?'<p>'+esc(r.junction.detail)+'</p>':'')+(p.smiles?'<p class="vc-smiles"><b>Displayed graph:</b> '+esc(p.formula||'')+' '+esc(p.smiles)+'</p>':'')+(alt?'<div class="vc-alternate">'+alt+'</div>':'')+'<p class="vc-refs">'+(p.source?'<a href="'+esc(p.source)+'">Structure provenance ↗</a> · ':'')+sourceLinks(r)+' · <a href="'+esc(r.original||'./')+'">Original record ↗</a></p>';setZoom(1);zoomButtons();if(!dialog.open)dialog.showModal();}
 function step(delta){const i=state.last.findIndex(r=>r.id===state.zoom?.id);if(i>=0&&state.last[i+delta])openZoom(state.last[i+delta]);}
 dialog.querySelector('.vc-close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.querySelector('[data-previous]').onclick=()=>step(-1);dialog.querySelector('[data-next]').onclick=()=>step(1);range.addEventListener('input',()=>setZoom(Number(range.value)));dialog.querySelector('[data-fit]').onclick=()=>setZoom(1);dialog.querySelector('[data-pin-dialog]').onclick=()=>{if(state.zoom){togglePin(state.zoom.id);zoomButtons();}};
 g('vc-list').addEventListener('click',ev=>{const pin=ev.target.closest('[data-pin]');if(pin){togglePin(pin.dataset.pin);return;}const a=ev.target.closest('.vc-visual-link');if(a){const r=byId.get(a.closest('.vc-card')?.id);if(r){ev.preventDefault();openZoom(r);}return;}if(ev.target.closest('[data-empty-reset]'))reset();});
 g('vc-compare-table').addEventListener('click',ev=>{const remove=ev.target.closest('[data-remove]'),open=ev.target.closest('[data-open]');if(remove)togglePin(remove.dataset.remove);else if(open)openZoom(byId.get(open.dataset.open));});
 for(const b of document.querySelectorAll('[data-preset]'))b.addEventListener('click',()=>{const p=presets[b.dataset.preset];if(!p)return;state.chosen=p.ids.filter(id=>byId.has(id));state.preset=b.dataset.preset;syncCompareURL();renderCompare();});
 for(const b of document.querySelectorAll('[data-resolution]'))b.addEventListener('click',()=>{g('vc-visual').value=g('vc-visual').value===b.dataset.resolution?'':b.dataset.resolution;newFilter();g('vc-browser').scrollIntoView({behavior:'smooth'});});
 g('vc-compare-clear').onclick=()=>{state.chosen=[];state.preset=null;syncCompareURL();renderCompare();};
 g('vc-compare-open').onclick=()=>g('vc-comparison').scrollIntoView({behavior:'smooth'});
 ['vc-query','vc-family','vc-visual','vc-evidence','vc-sort'].forEach(id=>g(id).addEventListener('input',newFilter));
 g('vc-kind').addEventListener('input',()=>{g('vc-family').value='';g('vc-evidence').value='';updateFacets();newFilter();});
 function setView(study){state.study=study;g('vc-list').dataset.view=study?'study':'gallery';g('vc-view-study').setAttribute('aria-pressed',String(study));g('vc-view-gallery').setAttribute('aria-pressed',String(!study));render();}
 g('vc-view-gallery').onclick=()=>setView(false);g('vc-view-study').onclick=()=>setView(true);
 g('vc-more').onclick=()=>{state.limit+=48;render();};g('vc-reset').onclick=reset;
 g('vc-download').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(state.last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='adductome-visual-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 window.addEventListener('hashchange',fromHash);domainSummary();updateFacets();fromHash();renderCompare();
}
fetch(base).then(r=>{if(!r.ok)throw Error('Data unavailable');return r.json()}).then(d=>{if(!Array.isArray(d))throw Error('Catalogue is not an array');if(document.getElementById('vc-list'))gallery(d);else rootThumbs(d)}).catch(e=>{let x=document.getElementById('vc-count');if(x)x.textContent='Unable to load catalogue data: '+e.message;console.error(e)});
})();