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
function art(r){
 if(r.model)return '<img loading="lazy" decoding="async" src="'+esc(r.model.path)+'" alt="'+esc(r.name+' — '+r.model.relationship)+'" width="560" height="260">';
 if(r.plate)return '<img class="vc-local-art" loading="lazy" decoding="async" src="'+esc(r.plate.path)+'" alt="'+esc(r.plate.label+'; local connectivity only')+'" width="520" height="230">';
 return schematic(r);
}
function picture(r,compact=false){
 const p=r.plate,model=r.model,kind=model?'resolved':p?'local':'reference';
 const tag=model?'Molecular reference':p?'Local bond / group':'Starting site only';
 const title=model?model.kind:p?p.label:'No atom-resolved product assigned';
 const note=model?model.relationship:p?'Local connectivity only; any R labels are unspecified substituents.':'Parent moiety shown when identified; not the modified product.';
 const href=compact?'visual-catalogue.html#'+encodeURIComponent(r.id):model?model.path:p?p.path:'#'+encodeURIComponent(r.id);
 return '<figure class="vc-picture vc-'+kind+'"><a class="vc-visual-link" href="'+esc(href)+'">'+art(r)+'</a><figcaption><span class="vc-figure-tag">'+esc(tag)+'</span><strong>'+esc(title)+'</strong><small>'+esc(note)+'</small>'+(compact?' <a href="visual-catalogue.html#'+esc(r.id)+'">Inspect ↗</a>':model?' <a href="'+esc(model.source)+'">Source ↗</a>':'')+'</figcaption></figure>';
}

function card(r){
 let ref=r.refs.filter(v=>/^\d+$/.test(v)).map(v=>'<a href="https://pubmed.ncbi.nlm.nih.gov/'+esc(v)+'/">PMID '+esc(v)+'</a>').join(' · ');
 return '<article class="vc-card" id="'+esc(r.id)+'"><div class="vc-meta"><span>'+esc(r.kind)+' · '+esc(r.family)+'</span><span>'+esc(r.evidence)+'</span></div><h3>'+esc(r.name)+'</h3>'+picture(r)+ (r.model?'<details><summary>Starting reference and model notes</summary>'+schematic(r)+(r.model.smiles?'<p class="vc-smiles">'+esc(r.model.formula||'')+' · '+esc(r.model.smiles)+'</p>':'')+'</details>':'')+'<p><b>Site:</b> '+esc(r.target)+' · <b>Motif:</b> '+esc(r.motif)+'</p><p>'+esc(r.description)+'</p>'+(r.extra?'<details><summary>Interpretation</summary><p>'+esc(r.extra)+'</p></details>':'')+'<p class="vc-refs">'+ref+' · <a href="'+esc(r.original)+'">Original record ↗</a></p></article>';
}
const base='visual-catalogue-data.json?v=chemical-plates-3';
function rootThumbs(d){
 const map=new Map(d.map(r=>[r.id,r]));let articles=[...document.querySelectorAll('article.record[data-id],article.ex-record[data-id]')],obs;
 function insert(el){const key=(el.classList.contains('ex-record')?'x-':'p-')+el.dataset.id,r=map.get(key);if(!r||(el.querySelector('.vc-picture')||el.querySelector('img[src^="lipidation-structures/"]')))return;const title=el.querySelector('h3');if(title)title.insertAdjacentHTML('afterend',picture(r,true))}
 if('IntersectionObserver'in window){obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){insert(e.target);obs.unobserve(e.target)}}),{rootMargin:'400px'});articles.forEach(a=>obs.observe(a))}else articles.forEach(insert)
}
function gallery(d){
 const dialog=document.createElement('dialog');dialog.className='vc-zoom';dialog.innerHTML='<button class="vc-close" type="button" aria-label="Close enlarged image">×</button><h2></h2><div class="vc-zoom-art"></div><p></p>';document.body.appendChild(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 document.getElementById('vc-list').addEventListener('click',ev=>{const a=ev.target.closest('.vc-visual-link');if(!a)return;const r=d.find(x=>x.id===a.closest('.vc-card')?.id);if(!r)return;ev.preventDefault();dialog.querySelector('h2').textContent=r.name;dialog.querySelector('.vc-zoom-art').innerHTML=art(r);dialog.querySelector('p').textContent=(r.model?r.model.relationship:r.plate?r.plate.label+' — local group only, R labels are unspecified substituents.':'Unmodified site reference(s), not the product.')+' '+r.motif+(r.junction?.detail?' · '+r.junction.detail:'');dialog.showModal();});

 const g=id=>document.getElementById(id);let limit=48,selected=null,last=[];
 function render(){let q=g('vc-query').value.toLowerCase().trim().split(/\s+/).filter(Boolean),k=g('vc-kind').value,v=g('vc-visual').value;last=d.filter(r=>(!k||r.kind===k)&&(!v||(v==='model'?!!r.model:v==='local'?!!r.plate:!r.model&&!r.plate))&&q.every(t=>JSON.stringify(r).toLowerCase().includes(t)));if(g('vc-sort').value==='picture')last.sort((a,b)=>(b.model?2:b.plate?1:0)-(a.model?2:a.plate?1:0));if(selected){let r=d.find(r=>r.id===selected);if(r&&!last.includes(r)){last=[r,...last]}else if(r){last=[r,...last.filter(t=>t!==r)]}}g('vc-list').innerHTML=last.slice(0,limit).map(card).join('');g('vc-count').textContent=last.length+' / '+d.length+' records · '+last.filter(r=>r.model).length+' molecular references · '+last.filter(r=>r.plate).length+' local bond drawings · '+last.filter(r=>!r.model&&!r.plate).length+' unresolved / starting sites';g('vc-more').hidden=last.length<=limit}
 function fromHash(){let id=decodeURIComponent(location.hash.slice(1));selected=d.find(v=>v.id===id)?.id||null;if(selected){const r=d.find(x=>x.id===selected);g('vc-query').value='';g('vc-kind').value=r.kind;g('vc-visual').value=''}render();if(selected)requestAnimationFrame(()=>g(selected)?.scrollIntoView({block:'start'}))}
 ['vc-query','vc-kind','vc-visual','vc-sort'].forEach(id=>g(id).addEventListener('input',()=>{selected=null;limit=48;render()}));g('vc-more').onclick=()=>{limit+=48;render()};g('vc-reset').onclick=()=>{selected=null;limit=48;g('vc-query').value='';g('vc-kind').value='';g('vc-visual').value='';g('vc-sort').value='picture';history.replaceState(null,'',location.pathname+location.search);render()};g('vc-download').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='adductome-visual-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};window.addEventListener('hashchange',fromHash);fromHash();
}
fetch(base).then(r=>{if(!r.ok)throw Error('Data unavailable');return r.json()}).then(d=>{if(document.getElementById('vc-list'))gallery(d);else rootThumbs(d)}).catch(e=>{let x=document.getElementById('vc-count');if(x)x.textContent='Unable to load catalogue data: '+e.message;console.error(e)})
})();