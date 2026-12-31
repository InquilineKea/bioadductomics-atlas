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
 const isBridge=!!j&&j.arms.length>=2&&j.kind!=='change',isMulti=!j&&sites.length>1;
 const unique=sites.length>4?sites.slice(0,3).concat([{label:'+'+(sites.length-3)+' other sites'}]):sites;
 const n=unique.length, W=560, H=288, start=14, span=(W-2*start)/n;
 let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 288" class="vc-site-svg" role="img" aria-label="'+e(r.name)+'; reference site and reported chemistry, not a resolved product"><rect width="560" height="288" rx="7" fill="#fff"/>';
 out+='<path d="M18 29 H542" stroke="#dde4e0" stroke-width="1"/>'+lines(isBridge?'LINKAGE PARTNERS':j?.kind==='change'?'STARTING / COMPARISON STATES':'SITE REFERENCE'+(n>1?'S':''),280,19,11,50,1,col);
 unique.forEach((site,i)=>{
  let x=start+i*span+span/2, iw=Math.min(span-8,190), ih=100;
  if(site.key||site.path)out+='<image href="'+e(site.path||('site-reference/'+site.key+'.svg'))+'" x="'+(x-iw/2)+'" y="39" width="'+iw+'" height="'+ih+'" preserveAspectRatio="xMidYMid meet"/>';
  else if(site.shape){let q=site.shape==='square'?'<rect x="'+(x-21)+'" y="60" width="42" height="42" rx="2"':site.shape==='diamond'?'<path d="M'+x+' 53 l28 28 -28 28 -28 -28Z"':'<circle cx="'+x+'" cy="81" r="23"';out+=q+' fill="'+site.color+'" stroke="#294238" stroke-width="1.5"/>'+lines('Glycan symbol',x,126,10,22,1,'#516b62');}
  else if(site.formula)out+=lines(site.formula,x,91,Math.min(15,span/7),Math.max(8,Math.floor(span/8)),2,'#263d36');
  else{
   out+=lines('No single structure assigned',x,82,12,Math.max(12,Math.floor(span/8)),2,'#697974');
  }
  out+=lines(site.label,x,153,Math.min(15,Math.max(10,span/9)),Math.max(11,Math.floor(span/8)),2,'#233b33');
  if(i<n-1)out+='<path d="M'+(start+(i+1)*span)+' 44 V174" stroke="#edf0ee"/>';
 });
 out+='<path d="M18 183 H542" stroke="#dfe6e2"/><rect x="18" y="193" width="5" height="69" rx="2" fill="'+col+'"/>';
 let motif=j?.center&&j.center!==r.motif?j.center+'  ·  '+r.motif:r.motif;
 out+=lines(j?.kind==='change'?'REPORTED CHANGE':isBridge?'REPORTED LINKAGE':'REPORTED PRODUCT / MOTIF',280,206,11,54,1,col)+lines(motif,280,230,17,44,2,'#152e26');
 out+=lines(isBridge?'Partner references only; attachment positions not depicted.':isMulti?'Site references may be alternatives; no shared product graph is assigned.':'Reference structure above is not the modified product.',280,282,10,78,1,'#596b64');
 return out+'</svg>';
}
function picture(r,compact=false){
 let model=r.model;let labelText=model?model.kind:'Chemical site reference · reported motif, not a product structure';
 let primary=model?'<img loading="lazy" decoding="async" src="'+esc(model.path)+'" alt="'+esc(r.name+' — '+model.relationship)+'" width="560" height="260">':schematic(r);
 let target='visual-catalogue.html#'+encodeURIComponent(r.id);
 if(!compact)target=model?model.path:'#'+r.id;
 let extra='';
 if(!compact&&model)extra='<small>'+esc(model.relationship)+'</small> <a href="'+esc(model.source)+'">Structure / source ↗</a>';
 return '<figure class="vc-picture"><a class="vc-visual-link" href="'+esc(target)+'">'+primary+'</a><figcaption>'+esc(labelText)+(compact?' · <a href="visual-catalogue.html#'+esc(r.id)+'">View picture &amp; evidence ↗</a>':'')+'</figcaption>'+extra+'</figure>';
}
function card(r){
 let ref=r.refs.filter(v=>/^\d+$/.test(v)).map(v=>'<a href="https://pubmed.ncbi.nlm.nih.gov/'+esc(v)+'/">PMID '+esc(v)+'</a>').join(' · ');
 return '<article class="vc-card" id="'+esc(r.id)+'"><div class="vc-meta"><span>'+esc(r.kind)+' · '+esc(r.family)+'</span><span>'+esc(r.evidence)+'</span></div><h3>'+esc(r.name)+'</h3>'+picture(r)+ (r.model?'<details><summary>Reaction-site diagram and model notes</summary>'+schematic(r)+(r.model.smiles?'<p class="vc-smiles">'+esc(r.model.formula||'')+' · '+esc(r.model.smiles)+'</p>':'')+'</details>':'')+'<p><b>Site:</b> '+esc(r.target)+' · <b>Motif:</b> '+esc(r.motif)+'</p><p>'+esc(r.description)+'</p>'+(r.extra?'<details><summary>Interpretation</summary><p>'+esc(r.extra)+'</p></details>':'')+'<p class="vc-refs">'+ref+' · <a href="'+esc(r.original)+'">Original record ↗</a></p></article>';
}
const base='visual-catalogue-data.json';
function rootThumbs(d){
 const map=new Map(d.map(r=>[r.id,r]));let articles=[...document.querySelectorAll('article.record[data-id],article.ex-record[data-id]')],obs;
 function insert(el){const key=(el.classList.contains('ex-record')?'x-':'p-')+el.dataset.id,r=map.get(key);if(!r||(el.querySelector('.vc-picture')||el.querySelector('img[src^="lipidation-structures/"]')))return;const title=el.querySelector('h3');if(title)title.insertAdjacentHTML('afterend',picture(r,true))}
 if('IntersectionObserver'in window){obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){insert(e.target);obs.unobserve(e.target)}}),{rootMargin:'400px'});articles.forEach(a=>obs.observe(a))}else articles.forEach(insert)
}
function gallery(d){
 const dialog=document.createElement('dialog');dialog.className='vc-zoom';dialog.innerHTML='<button class="vc-close" type="button" aria-label="Close enlarged image">×</button><h2></h2><div class="vc-zoom-art"></div><p></p>';document.body.appendChild(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 document.getElementById('vc-list').addEventListener('click',ev=>{const a=ev.target.closest('.vc-visual-link');if(!a)return;const r=d.find(x=>x.id===a.closest('.vc-card')?.id);if(!r)return;ev.preventDefault();dialog.querySelector('h2').textContent=r.name;dialog.querySelector('.vc-zoom-art').innerHTML=r.model?'<img src="'+esc(r.model.path)+'" alt="'+esc(r.name)+'">':schematic(r);dialog.querySelector('p').textContent=(r.model?r.model.relationship:'Unmodified site reference(s). The reported motif does not assert an atom-resolved product.')+' '+r.motif+(r.junction?.detail?' · '+r.junction.detail:'');dialog.showModal();});

 const g=id=>document.getElementById(id);let limit=48,selected=null,last=[];
 function render(){let q=g('vc-query').value.toLowerCase().trim().split(/\s+/).filter(Boolean),k=g('vc-kind').value,v=g('vc-visual').value;last=d.filter(r=>(!k||r.kind===k)&&(!v||(v==='model'?!!r.model:!r.model))&&q.every(t=>JSON.stringify(r).toLowerCase().includes(t)));if(selected){let r=d.find(r=>r.id===selected);if(r&&!last.includes(r)){last=[r,...last]}else if(r){last=[r,...last.filter(t=>t!==r)]}}g('vc-list').innerHTML=last.slice(0,limit).map(card).join('');g('vc-count').textContent=last.length+' / '+d.length+' records · '+last.filter(r=>r.model).length+' with molecular reference or residue model';g('vc-more').hidden=last.length<=limit}
 function fromHash(){let id=decodeURIComponent(location.hash.slice(1));selected=d.find(v=>v.id===id)?.id||null;if(selected){const r=d.find(x=>x.id===selected);g('vc-query').value='';g('vc-kind').value=r.kind;g('vc-visual').value=''}render();if(selected)requestAnimationFrame(()=>g(selected)?.scrollIntoView({block:'start'}))}
 ['vc-query','vc-kind','vc-visual'].forEach(id=>g(id).addEventListener('input',()=>{selected=null;limit=48;render()}));g('vc-more').onclick=()=>{limit+=48;render()};g('vc-reset').onclick=()=>{selected=null;limit=48;g('vc-query').value='';g('vc-kind').value='';g('vc-visual').value='';history.replaceState(null,'',location.pathname+location.search);render()};g('vc-download').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='adductome-visual-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};window.addEventListener('hashchange',fromHash);fromHash();
}
fetch(base).then(r=>{if(!r.ok)throw Error('Data unavailable');return r.json()}).then(d=>{if(document.getElementById('vc-list'))gallery(d);else rootThumbs(d)}).catch(e=>{let x=document.getElementById('vc-count');if(x)x.textContent='Unable to load catalogue data: '+e.message;console.error(e)})
})();