// Preserve every public hash link to the byte-for-byte standalone application.
const routes=new Set(['home','index','studio','molecules','links','omics','bases','plates','map','dna','scheck','rare','sources']);
function forward(){const hash=location.hash.slice(1),route=hash.split('?')[0];if(routes.has(route)){location.replace(new URL('Protein%20Damage%20Atlas.html'+location.hash,location.href).href);return true}return false}
if(!forward()){
 addEventListener('hashchange',forward);
 const $=id=>document.getElementById(id),cards=Array.from(document.querySelectorAll('.record')),normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[‐‑–—-]/g,'').replace(/\s+/g,' ').trim(),texts=cards.map(r=>normalize(r.dataset.id+' '+r.dataset.target+' '+r.textContent));
 let page=0;const per=12,q=$('query'),family=$('family'),residue=$('residue'),evidence=$('evidence');
 function render(reset=false){if(reset)page=0;let terms=normalize(q.value).split(' ').filter(Boolean),matched=cards.filter((r,i)=>(!family.value||r.dataset.family===family.value)&&(!residue.value||r.dataset.target.includes(residue.value))&&(!evidence.value||r.dataset.level===evidence.value)&&terms.every(t=>texts[i].includes(t)));let pages=Math.max(1,Math.ceil(matched.length/per));page=Math.max(0,Math.min(page,pages-1));const visible=new Set(matched.slice(page*per,(page+1)*per));cards.forEach(r=>r.hidden=!visible.has(r));$('result-count').textContent=matched.length+' of '+cards.length+' records'+(matched.length?' · '+(page*per+1)+'–'+Math.min((page+1)*per,matched.length):' · try a broader query');$('page-count').textContent=(page+1)+' / '+pages;$('prev').disabled=page===0;$('next').disabled=page===pages-1;$('more').disabled=page===pages-1;document.querySelectorAll('.family-chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.family===family.value)))}
 [q,family,residue,evidence].forEach(x=>x.addEventListener('input',()=>render(true)));
 function next(d,scroll=false){page+=d;render();if(scroll)$('result-count').scrollIntoView({block:'center',behavior:'auto'})}
 $('next').onclick=()=>next(1);$('prev').onclick=()=>next(-1);$('more').onclick=()=>next(1,true);$('clear').onclick=()=>{[q,family,residue,evidence].forEach(x=>x.value='');render(true);q.focus()};
 document.querySelectorAll('.family-chip').forEach(b=>b.onclick=()=>{family.value=family.value===b.dataset.family?'':b.dataset.family;render(true)});

 // The map and comparator operate on the exact same canonical cards as catalogue filters.
 document.querySelectorAll('.matrix-cell').forEach(b=>b.onclick=()=>{q.value='';evidence.value='';family.value=b.dataset.matrixFamily;residue.value=b.dataset.matrixResidue;render(true);$('catalogue').scrollIntoView({block:'start',behavior:'auto'});});
 const ca=$('compare-a'),cb=$('compare-b'),find=x=>cards.find(c=>c.dataset.id===x),byName=(re)=>cards.find(c=>re.test(c.querySelector('h3').textContent));
 if(ca&&cb){
  ca.value=(byName(/carboxymethyllysine/i)||cards[0]).dataset.id;cb.value=(byName(/glycolyllysine/i)||cards[1]).dataset.id;
  const compare=()=>{const a=find(ca.value),b=find(cb.value);if(!a||!b)return;const out=$('compare-readout');out.replaceChildren(...[a,b].map((r,i)=>{const clone=r.cloneNode(true);clone.hidden=false;clone.removeAttribute('data-id');clone.removeAttribute('id');clone.classList.remove('record');clone.classList.add('compare-card');const lab=document.createElement('div');lab.className='compare-letter';lab.textContent=i===0?'A / '+r.dataset.id:'B / '+r.dataset.id;clone.prepend(lab);return clone}));const overlap=[...new Set(a.dataset.target)].filter(x=>b.dataset.target.includes(x));const names=overlap.map(x=>Array.from(residue.options).find(op=>op.value===x)?.textContent||x);$('compare-interpret').textContent=(a===b?'Same catalogue record selected.':names.length?'Shared indexed targets: '+names.join(', ')+'.':'No shared indexed target codes.')+' '+(a.dataset.family===b.dataset.family?'Same catalogue chemistry family.':'Different chemistry families.')+' '+(a.dataset.level===b.dataset.level?'Same evidence category.':'Different evidence categories; these are not direct severity rankings.');};
  [ca,cb].forEach(x=>x.addEventListener('change',compare));$('compare-swap').onclick=()=>{[ca.value,cb.value]=[cb.value,ca.value];compare()};compare();
 }
 render();
}
