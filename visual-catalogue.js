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
 const col=mapColor[r.kind]||'#287866',kind=r.kind;
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 260" role="img" aria-label="'+esc(r.name)+' reaction-site schematic; not atom-resolved molecular structure"><rect width="560" height="260" rx="8" fill="#fff"/><rect x="0" y="0" width="560" height="29" rx="7" fill="'+col+'"/>'+lines("REACTION-SITE SCHEMATIC · not atom-resolved",280,19,11,64,1,'white');
 if(r.junction&&r.junction.arms.length>=2){
  const arms=r.junction.arms, n=arms.length,center= r.junction.center||r.motif,cy=135;
  const left=arms.slice(0,Math.ceil(n/2)),right=arms.slice(Math.ceil(n/2));
  function nodes(a,x,side){return a.map((v,i)=>{let y=a.length===1?135:66+i*142/(a.length-1);return arrow(x+(side==='left'?70:-70),y,side==='left'?196:364,cy,col,r.junction.kind==='change')+box(x-69,y-27,138,54,'#edf5ef',col)+lines(pretty(v),x,y-2,13,18,2)}).join('')}
  s+=nodes(left,76,'left')+nodes(right,484,'right')+box(192,97,176,76,'#fff1dd','#c39350')+lines(center,280,124,14,21,3)+label(r.junction.kind==='change'?'Chemical change; connectors show relation':'Named linkage / partners; no atomic bridge asserted',280,223,10,r.junction.kind==='change'?'#6d5c3d':'#526c62');
 } else if(kind==='DNA'||kind==='RNA'){
  const site=r.target,produ=r.motif;
  s+='<path d="M25 102 Q90 79 155 102 T285 102 T415 102 T535 102" stroke="#749cb7" stroke-width="5" fill="none"/>';
  if(kind==='DNA')s+='<path d="M25 185 Q90 162 155 185 T285 185 T415 185 T535 185" stroke="#749cb7" stroke-width="5" fill="none"/>'+[45,112,180,380,448,515].map(x=>arrow(x,109,x,179,'#bdd3df',true)).join('');
  s+=box(35,55,145,64,'#e7f1f8','#789fbe')+lines(kind==='DNA'?String(site).split('').map(c=>bases[c]||c).join(' '):site,107,79,13,21,3);
  s+=arrow(182,87,375,87,col)+ '<path d="M365 82L375 87L365 92" fill="none" stroke="'+col+'" stroke-width="2.5"/>';
  s+=box(378,55,146,64,'#ffe9d8','#c49057')+lines(produ,451,81,14,19,2);
  s+=box(190,140,180,52,'#f0f5f7','#c5d6de')+lines(r.driver,280,160,12,25,2);
  s+=label(kind==='DNA'?'Base/site annotation; strand geometry is schematic':'Starting RNA unit → reported product; not polymer structure',280,231,10);
 }else{
  let t=kind==='Protein'?String(r.target).split('').map(v=>names[v]||v).join(' / '):r.target;
  s+=box(24,76,154,90,'#e7f2eb','#8bb6a1')+lines('Site: '+t,101,101,13,20,3);
  s+=arrow(178,121,205,121,col)+'<path d="M197 115L207 121L197 127" fill="none" stroke="'+col+'" stroke-width="2.5"/>';
  s+=box(210,63,326,116,'#fff5e8','#c9a26c')+lines(r.motif,373,90,15,36,4);
  s+=label('Reaction / product motif from the source catalogue',373,197,11)+label('Site letters may represent alternatives, not simultaneous attachments.',280,231,10);
 }
 return s+'</svg>';
}
function picture(r,compact=false){
 let model=r.model;let labelText=model?model.kind:'Reaction-site schematic (not a resolved molecular structure)';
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
 const g=id=>document.getElementById(id);let limit=48,selected=null,last=[];
 function render(){let q=g('vc-query').value.toLowerCase().trim().split(/\s+/).filter(Boolean),k=g('vc-kind').value,v=g('vc-visual').value;last=d.filter(r=>(!k||r.kind===k)&&(!v||(v==='model'?!!r.model:!r.model))&&q.every(t=>JSON.stringify(r).toLowerCase().includes(t)));if(selected){let r=d.find(r=>r.id===selected);if(r&&!last.includes(r)){last=[r,...last]}else if(r){last=[r,...last.filter(t=>t!==r)]}}g('vc-list').innerHTML=last.slice(0,limit).map(card).join('');g('vc-count').textContent=last.length+' / '+d.length+' records · '+last.filter(r=>r.model).length+' with molecular reference or residue model';g('vc-more').hidden=last.length<=limit}
 function fromHash(){let id=decodeURIComponent(location.hash.slice(1));selected=d.find(v=>v.id===id)?.id||null;if(selected){const r=d.find(x=>x.id===selected);g('vc-query').value='';g('vc-kind').value=r.kind;g('vc-visual').value=''}render();if(selected)requestAnimationFrame(()=>g(selected)?.scrollIntoView({block:'start'}))}
 ['vc-query','vc-kind','vc-visual'].forEach(id=>g(id).addEventListener('input',()=>{selected=null;limit=48;render()}));g('vc-more').onclick=()=>{limit+=48;render()};g('vc-reset').onclick=()=>{selected=null;limit=48;g('vc-query').value='';g('vc-kind').value='';g('vc-visual').value='';history.replaceState(null,'',location.pathname+location.search);render()};g('vc-download').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='adductome-visual-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};window.addEventListener('hashchange',fromHash);fromHash();
}
fetch(base).then(r=>{if(!r.ok)throw Error('Data unavailable');return r.json()}).then(d=>{if(document.getElementById('vc-list'))gallery(d);else rootThumbs(d)}).catch(e=>{let x=document.getElementById('vc-count');if(x)x.textContent='Unable to load catalogue data: '+e.message;console.error(e)})
})();