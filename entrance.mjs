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
 render();
}
