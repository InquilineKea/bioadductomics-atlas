const crosslinkIds=new Set(["p-midal","p-mica","p-glucosepane","p-pentosidine","p-pentosinane","p-gold","p-mold","p-godic","p-modic","p-dopdic","p-dogdic","p-dold","p-gola","p-gla","p-crossline","p-vesper","p-glucold","p-lystrio","p-argtrio","p-ppg1","p-ppg2","p-k2p","p-thiosulfinate","p-crphsa","p-oxssg","p-isodityr","p-trityr","p-pulcher","p-ss","p-sscy","p-ssg","p-sulfenamide","p-nos","p-sonos","p-ses","p-diTyr","p-diTrp","p-tyrtrp","p-hisx","p-tyrlys","p-hislys","p-hisarg","p-dopa5","p-dopa2","p-hnex","p-onex","p-mdax","p-koda","p-hpdpi","p-isoam","p-isobi","p-isotri","p-onegsh","p-onecar","p-gstpg","p-aia","p-aib","p-aiv","p-aiie","p-isopep","p-lal","p-lan","p-gshdha","p-hal","p-glnlys","p-glnterm","p-aspterm","p-cysdha","p-dcil","p-dglys","p-triazino","p-dgcys","p-dgtrp","p-dahis","p-dacys","p-dccys","p-dgmgo","p-acetaldehyde","p-acrdna","p-croton","p-hnedna","p-mdadna","p-ap","p-pua","p-tfam","p-c4ap","p-dob","p-tal","p-lactone","p-parp","p-fc","p-mdg","p-oxo","p-oxos","p-sp","p-spr","p-ogtyr","p-ogh","p-hole","p-thytyr","p-thylys","p-uvt","p-uvc","p-uvag","p-tg","p-deb","p-dbe","p-mustard","p-musth","p-mebac","p-pt","p-cr","p-otherdpc","p-top1","p-top2","p-spo11","p-dnmt","p-hmces","p-lyase","p-loxl2","p-ltq","p-aldol","p-dehlnl","p-lnl","p-dehhlnl","p-hlknl","p-hp","p-lp","p-pyrbone","p-arginoline","p-merodes","p-mdes","p-des","p-isodes","p-hhl","p-hhmd","p-sulfil","p-hsamine","p-avidinox","p-glucosidase","p-hcha","p-bikunin","p-tsg","p-ublys","p-tg2","d-apad","d-apgd","d-apnick","d-oag","d-oaa","d-nitgg","d-croicl","d-acricl","d-hneicl","d-fagg","d-psoral","d-cisicl","d-mito","d-must","d-coli","d-gt8","d-gc8","d-gtn","d-gct","d-acgg","d-ptgg","d-ptag","d-tt","d-tc","d-cc","d-tmcpd","d-uv64","d-tc64","d-dewar","d-dark","d-spore","d-ta","d-aaUV","d-cda","d-cdg","r-s4ud","r-se2ud","r-uur","r-rnp","r-rrpair","x-aldehyde-pair","x-diisocyanate-keratin","x-s-hcy","x-sumo","x-isg","p-tyrphot"]);
const massAmbiguityLinks={"p-fl":"p-fl","p-cml":"p-cml","p-cmlfl":"p-cml","p-cmllipid":"p-cml","p-cmlmpo":"p-cml","p-cmltub":"p-cml","p-cmlh4":"p-cml","p-cmllens":"p-cml","p-cmlrage":"p-cml","p-cel":"p-cel","p-gala":"p-gala","p-pyrr":"p-pyrr","p-cma":"p-cma","p-gh1":"p-gh1","p-mgh1":"p-mgh1","p-cea":"p-cea","p-apy":"p-apy","p-cmc":"p-cmc","p-glucosepane":"p-glucosepane","p-pentosidine":"p-pentosidine","p-godic":"p-godic","p-modic":"p-modic","p-dogdic":"p-dogdic","p-ffi":"p-ffi","p-oxssg":"p-oxssg","p-ssg":"p-oxssg","p-dhmet":"p-dhmet","p-isodityr":"p-isodityr","p-soh":"p-soh","p-so2":"p-so2","p-so3":"p-so3","p-ss":"p-ss","p-persulfide":"p-persulfide","p-meto":"p-meto","p-meto2":"p-meto2","p-dopa":"p-dopa","p-diTyr":"p-diTyr","p-nfk":"p-nfk","p-oxohis":"p-oxohis","p-dopa5":"p-dopa5","p-dopa2":"p-dopa2","p-allysine":"p-allysine","p-lox":"p-allysine","p-loxl1":"p-allysine","p-loxl2el":"p-allysine","p-loxl3":"p-allysine","p-gsa":"p-gsa","p-hyleu":"p-hyleu","p-sno":"p-sno","p-nitro":"p-nitro","p-nitro2":"p-nitro2","p-nitrow":"p-nitrow","p-chloro":"p-chloro","p-bromo":"p-bromo","p-deam":"p-deam","p-rser":"p-rser","p-gln":"p-gln","p-pyro":"p-pyro","p-dha":"p-dha","p-dhb":"p-dhb","p-pser":"p-pser","p-pthr":"p-pthr","p-lal":"p-lal","p-lan":"p-lan","p-kme1":"p-kme1","p-kme2":"p-kme2","p-kme3":"p-kme3","p-rme1":"p-rme1","p-adma":"p-adma","p-sdma":"p-sdma","p-cysme":"p-cysme","p-lenshis":"p-lenshis","p-his3me":"p-lenshis","p-his1me":"p-his1me","p-sacetyl":"p-sacetyl","p-acetyl":"p-acetyl","p-aspirin":"p-acetyl","p-propionyl":"p-propionyl","p-butyryl":"p-butyryl","p-isobutyryl":"p-isobutyryl","p-crotonyl":"p-crotonyl","p-bhb":"p-bhb","p-succinyl":"p-succinyl","p-h3succ":"p-succinyl","p-succination":"p-succination","p-aco2sc":"p-succination","p-keap2sc":"p-succination","p-methylmalonyl":"p-methylmalonyl","p-hmg":"p-hmg","p-mgl":"p-mgl","p-glutaryl":"p-glutaryl","p-malonyl":"p-malonyl","p-lactyl":"p-lactyl","p-formyl":"p-formyl","p-carb":"p-carb","p-homocys":"p-homocys","p-hbv":"p-hbv","p-hyp4":"p-hyp4","p-hyp3":"p-hyp3","p-hyl":"p-hyl","p-ngly":"p-ngly","p-ogly":"p-ogly","p-oglc":"p-oglc","p-cman":"p-cman","p-hyl3":"p-hyl3","p-hyl4":"p-hyl4","p-hyasn":"p-hyasn","d-og":"d-og","d-ogprep":"d-og","d-ogtg":"d-og","r-ogmr":"d-og","r-xrn":"d-og","r-brainrna":"d-og","r-g2447":"d-og","d-fapyg":"d-fapyg","d-spiro":"d-spiro","d-gh":"d-gh","d-oz":"d-oz","d-oa":"d-oa","r-a2451":"d-oa","r-a2602":"d-oa","d-fapya":"d-fapya","d-isoG":"d-isoG","d-cda":"d-cda","d-cdg":"d-cdg","d-tgly":"d-tgly","d-hmu":"d-hmu","d-fu":"d-fu","d-cau":"d-cau","d-dht":"d-dht","d-urea":"d-urea","d-formamide":"d-formamide","d-ohc":"d-ohc","r-c2063":"d-ohc","d-ohu":"d-ohu","d-dhu":"d-dhu","d-cu":"d-cu","d-mt":"d-mt","d-hx":"d-hx","d-xan":"d-xan","d-oxa":"d-oxa","d-alpha":"d-alpha","d-hmcy":"d-hmcy","d-fcy":"d-fcy","d-cacy":"d-cacy","d-nitrog":"d-nitrog","d-nimi":"d-nimi","d-clg":"d-clg","d-clc":"d-clc","d-clu":"d-clu","d-brg":"d-brg","d-bra":"d-bra","d-brc":"d-brc","d-n7mg":"d-n7mg","d-mefapy":"d-mefapy","d-o6mg":"d-o6mg","d-o6cm":"d-o6cm","d-n1mg":"d-n1mg","d-n3ma":"d-n3ma","d-n1ma":"d-n1ma","d-n3mc":"d-n3mc","d-o4mt":"d-o4mt","d-n3mt":"d-n3mt","d-o2et":"d-o2et","d-n3et":"d-n3et","d-o4et":"d-o4et","d-cedg":"d-cedg","d-m1":"d-m1","d-ea":"d-ea","d-ec":"d-ec","d-eg":"d-eg","d-eg23":"d-eg23","d-lact":"d-lact","d-poolu":"d-poolu","d-poolfu":"d-poolfu","r-brgr":"r-brgr","r-m1ar":"r-m1ar","r-m1gr":"r-m1gr","r-s4u":"r-s4u","x-ethyllysine":"x-ethyllysine","x-s-hcy":"x-s-hcy","x-s-palmitoyl":"x-s-palmitoyl","x-n-myristoyl":"x-n-myristoyl","x-farnesyl":"x-farnesyl","x-geranylgeranyl":"x-geranylgeranyl","x-citrulline":"x-citrulline","x-sulfotyrosine":"x-sulfotyrosine"};
const adductFateLinks={"p-cel":["mgo-protein"],"p-mgdh":["mgo-protein"],"p-mgh1":["mgo-protein"],"p-mgh2":["mgo-protein"],"p-mgh3":["mgo-protein"],"p-dgmgo":["mgo-dpc"],"d-cmgdg":["mgo-dpc"],"d-mg2":["mgo-dpc"],"p-hne":["hne-one"],"p-hneimine":["hne-one"],"p-hnep":["hne-one"],"p-hnex":["hne-one"],"p-one":["hne-one"],"p-onex":["hne-one"],"p-dopamine":["dopamine"],"p-homocys":["hcy"],"x-s-hcy":["hcy"],"p-glucosepane":["glucosepane"],"p-modic":["glucosepane"],"p-godic":["glucosepane"],"p-dogdic":["glucosepane"],"p-carb":["carbamyl"],"x-citrulline":["carbamyl"],"p-succination":["succination"],"p-keap2sc":["succination"],"p-aco2sc":["succination"],"p-soh":["cysteine-oxidation"],"p-so2":["cysteine-oxidation"],"p-so3":["cysteine-oxidation"],"p-ssg":["cysteine-oxidation"],"d-og":["og"],"d-ogprep":["og"],"d-poolg":["og"],"d-acrg":["acrolein"],"p-acrdna":["acrolein"],"p-acrolein":["acrolein"],"d-hneg":["acrolein"]};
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
 return '<article class="vc-card" id="'+esc(r.id)+'" data-kind="'+esc(r.kind)+'" data-visual="'+p.k+'"><div class="vc-card-top"><div class="vc-meta"><span class="vc-domain-badge">'+esc(r.kind)+'</span><span title="Source evidence label, not an evidence score">'+esc(r.evidence||'Unlabelled')+'</span></div>'+compareBtn(r,chosen)+'</div><p class="vc-family">'+esc(r.family)+'</p><h3>'+esc(r.name)+'</h3>'+picture(r)+'<div class="vc-card-motif"><span>'+esc(targetText(r))+'</span><b>'+esc(r.motif||'Motif not assigned')+'</b></div><details class="vc-notes"'+(study?' open':'')+'><summary>Evidence &amp; molecular context</summary><p><b>Driver:</b> '+esc(r.driver||'Not specified')+'</p><p>'+esc(r.description)+'</p>'+(r.junction?.detail?'<p><b>Junction:</b> '+esc(r.junction.detail)+'</p>':'')+(r.extra?'<p><b>Interpretation:</b> '+esc(r.extra)+'</p>':'')+(p.smiles?'<p class="vc-smiles"><b>Displayed graph:</b> '+esc(p.formula||'')+' '+esc(p.smiles)+'</p>':'')+(alt?'<div class="vc-alternate"><p><b>Additional contextual figures</b></p>'+alt+'</div>':'')+(p.k!=='schematic'?'<div class="vc-starting-notes"><b>Starting references (if assigned)</b>'+schematic(r)+'</div>':'')+'</details><p class="vc-refs">'+(ref?ref+' · ':'')+'<a href="'+esc(r.original||'./')+'">Original record ↗</a> · <a href="target-reactivity.html#'+encodeURIComponent(r.id)+'">Target &amp; reaction context ↗</a>'+((adductFateLinks[r.id]||[]).map((k,i)=>' · <a href="adduct-fate-atlas.html#'+encodeURIComponent(k)+'">Reaction fate'+((adductFateLinks[r.id]||[]).length>1?' '+(i+1):'')+' ↗</a>').join(''))+(massAmbiguityLinks[r.id]?' · <a href="mass-ambiguity-lab.html?reference='+encodeURIComponent(massAmbiguityLinks[r.id])+'#search">Mass-compatible alternatives ↗</a>':'')+' · <a href="research-console.html#'+encodeURIComponent(r.id)+'">Inspect &amp; compare ↗</a>'+(crosslinkIds.has(r.id)?' · <a href="crosslink-atlas.html#'+encodeURIComponent(r.id)+'">Crosslink topology ↗</a>':'')+'</p></article>';
}
const base='visual-catalogue-data.json?v=swarm-visual-4-diff';
function rootThumbs(d){
 const map=new Map(d.map(r=>[r.id,r]));let articles=[...document.querySelectorAll('article.record[data-id],article.ex-record[data-id]')],obs;
 function insert(el){const key=(el.classList.contains('ex-record')?'x-':'p-')+el.dataset.id,r=map.get(key);if(!r||(el.querySelector('.vc-picture')||el.querySelector('img[src^="lipidation-structures/"]')))return;const title=el.querySelector('h3');if(title)title.insertAdjacentHTML('afterend',picture(r,true))}
 if('IntersectionObserver'in window){obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){insert(e.target);obs.unobserve(e.target)}}),{rootMargin:'400px'});articles.forEach(a=>obs.observe(a))}else articles.forEach(insert)
}

const literal=x=>String(x??'').trim();
const known=x=>!!literal(x)&&!['?','unknown','unresolved','variable','not specified','n/a','—','-','none'].includes(literal(x).toLowerCase());
const refKeys=r=>[...new Set((r.refs||[]).map(v=>literal(typeof v==='object'?(v.id||v.pmid||v.key||''):v)).filter(known))];
const commonKeys=(a,b)=>refKeys(a).filter(v=>refKeys(b).includes(v));
function targetMatch(a,b){return known(a.target)&&known(b.target)&&a.kind===b.kind&&literal(a.target)===literal(b.target);}
function groupMatch(a,b){return known(a.family)&&known(b.family)&&known(a.group)&&known(b.group)&&a.kind===b.kind&&literal(a.family)===literal(b.family)&&literal(a.group)===literal(b.group);}
function exactMatch(a,b,key){return known(a[key])&&known(b[key])&&literal(a[key])===literal(b[key]);}
function drawingMatch(a,b){const x=primary(a),y=primary(b);return (known(x.path)&&known(y.path)&&x.path===y.path)||(known(x.smiles)&&known(y.smiles)&&x.smiles===y.smiles);}
const matchNames={target:'Exact target code within domain',group:'Exact family and subgroup within domain',motif:'Exact reported motif',driver:'Exact driver text',drawing:'Shared primary drawing or SMILES text',source:'Shared cited source key'};
function matched(a,b,axis){
 if(a.id===b.id)return false;
 if(axis==='target')return targetMatch(a,b);
 if(axis==='group')return groupMatch(a,b);
 if(axis==='motif'||axis==='driver')return exactMatch(a,b,axis);
 if(axis==='drawing')return drawingMatch(a,b);
 if(axis==='source')return commonKeys(a,b).length>0;
 return false;
}
function matchValue(a,b,axis){
 if(axis==='target')return a.kind+' · '+literal(a.target);
 if(axis==='group')return a.kind+' · '+a.family+' · '+a.group;
 if(axis==='motif'||axis==='driver')return literal(a[axis]);
 if(axis==='drawing'){const x=primary(a),y=primary(b);return x.path&&x.path===y.path?'Shared rendered asset':'Identical reported SMILES text';}
 if(axis==='source')return commonKeys(a,b).join(' · ');
 return '';
}
function comparisonPairs(records){const out=[];for(let i=0;i<records.length;i++)for(let k=i+1;k<records.length;k++)out.push({a:records[i],b:records[k],index:[i+1,k+1]});return out;}
function simpleFormula(formula){
 const s=literal(formula);
 if(!s||!/^(?:[A-Z][a-z]?[0-9]*)+$/.test(s))return null;
 const counts={};
 const symbols=new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '));
 for(const m of s.matchAll(/([A-Z][a-z]?)(\d*)/g)){
  const n=m[2]?Number(m[2]):1;
  if(!symbols.has(m[1])||!Number.isSafeInteger(n)||n<=0)return null;
  counts[m[1]]=(counts[m[1]]||0)+n;
 }
 return counts;
}
// Conservative scope class. A listed formula is not a reaction-balance or molecular-identity claim.
function formulaScope(r){
 if(primaryKind(r)!=='model'||!r.model||!r.model.formula||!targetMatch(r,r))return null;
 const s=literal(r.model.relationship).toLowerCase();
 if(/family|analogue|remnant|precursor|shared product|linked reference|illustrative residue|representative connectivity|source record determines scope/.test(s)&&!/isolated modified amino acid|isolated modified residue/.test(s))return null;
 if(/isolated modified amino acid|modified free amino acid|full isolated.*amino.acid|isolated modified residue/.test(s))return 'isolated residue';
 if(/isolated base/.test(s))return 'isolated base reference';
 // A generic database-listed lesion could denote a free base, a nucleoside or another fragment. Do not equate scopes by the lesion label alone.
 if(/modified nucleoside/.test(s))return 'isolated nucleoside';
 return null;
}
function formulaDifference(a,b){
 if(!targetMatch(a,b)||!formulaScope(a)||formulaScope(a)!==formulaScope(b))return {status:'unknown',title:'Not compared',detail:'Requires the same assigned target code and compatible isolated model scope; no local fragments or precursor formulas.'};
 const x=simpleFormula(a.model?.formula),y=simpleFormula(b.model?.formula);
 if(!x||!y)return {status:'unknown',title:'Not compared',detail:'A simple explicit molecular formula is missing or cannot be parsed without assumptions.'};
 const atoms=[...new Set([...Object.keys(x),...Object.keys(y)])].sort((u,v)=>u.localeCompare(v));
 const delta=atoms.map(e=>[e,(y[e]||0)-(x[e]||0)]).filter(([,n])=>n!==0);
 return {status:delta.length?'different':'equal-formula',title:delta.length?'Δ (right − left): '+delta.map(([e,n])=>(n>0?'+':'−')+Math.abs(n)+' '+e).join(' · '):'Same listed elemental counts',detail:a.model.formula+' → '+b.model.formula+' · Composition only; not reaction balance, mass shift, stereochemistry, or structure identity.'};
}
function literalDiff(a,b,key,label){
 if(!known(a[key])||!known(b[key]))return {status:'unknown',title:'Not fully specified',detail:(known(a[key])?literal(a[key]):'—')+' → '+(known(b[key])?literal(b[key]):'—')};
 const same=literal(a[key])===literal(b[key]);
 return {status:same?'same':'different',title:same?'Exact match':'Different '+label,detail:same?literal(a[key]):literal(a[key])+' → '+literal(b[key])};
}
function axes(a,b){
 const target=(!known(a.target)||!known(b.target))?{status:'unknown',title:'Site not fully assigned',detail:a.kind+' '+(a.target||'—')+' → '+b.kind+' '+(b.target||'—')}:{status:targetMatch(a,b)?'same':'different',title:targetMatch(a,b)?'Exact domain + target match':'Different target or domain',detail:a.kind+' · '+a.target+' → '+b.kind+' · '+b.target};
 const group=(!known(a.family)||!known(b.family)||!known(a.group)||!known(b.group))?{status:'unknown',title:'Subgroup incomplete',detail:a.family+' · '+(a.group||'—')+' → '+b.family+' · '+(b.group||'—')}:{status:groupMatch(a,b)?'same':'different',title:groupMatch(a,b)?'Exact family + subgroup match':'Different family or subgroup',detail:a.family+' · '+a.group+' → '+b.family+' · '+b.group};
 const pa=primary(a),pb=primary(b);
 const scope={status:pa.k===pb.k?'same':'different',title:pa.k===pb.k?'Same primary picture category':'Mixed picture scope',detail:pictureKind[pa.k].tag+' → '+pictureKind[pb.k].tag};
 let drawing;
 if(!pa.path&&!pa.smiles||!pb.path&&!pb.smiles)drawing={status:'unknown',title:'Molecular drawing not fully assigned',detail:'At least one record has no assigned primary molecular graph or local-plate asset.'};
 else if(drawingMatch(a,b))drawing={status:'shared',title:pa.path&&pa.path===pb.path?'Same rendered asset':'Identical SMILES text',detail:'Shared depiction or serialized graph only. Does not establish biological, stereochemical or polymer-site equivalence.'};
 else drawing={status:'different',title:'Different depiction or serialized graph',detail:'No identical path or SMILES string found. Not a fingerprint score, graph-isomorphism result, or structural distance.'};
 const shared=commonKeys(a,b),ra=refKeys(a),rb=refKeys(b);
 const refs=(!ra.length||!rb.length)?{status:'unknown',title:'At least one source list is absent',detail:ra.length+' → '+rb.length+' cited keys'}:{status:shared.length?'shared':'different',title:shared.length?shared.length+' shared source key'+(shared.length===1?'':'s'):'No shared cited key',detail:shared.length?shared.join(' · '):ra.length+' and '+rb.length+' listed source keys; not an evidence-quality score.'};
 return [
  ['Primary figure scope',scope],
  ['Displayed graph / asset',drawing],
  ['Listed elemental formula',formulaDifference(a,b)],
  ['Target / domain',target],
  ['Chemistry family / subgroup',group],
  ['Reported motif',literalDiff(a,b,'motif','reported motif')],
  ['Driver text',literalDiff(a,b,'driver','driver label')],
  ['Evidence label',literalDiff(a,b,'evidence','evidence label')],
  ['Cited source keys',refs]
 ];
}

const presets={
 glycation:{ids:['p-cml','p-cel','p-glucosepane'],note:'Compare individual lysine modifications against the Lys–Arg glucosepane crosslink. The molecular pictures represent residue or isolated reference models rather than protein-scale geometry.'},
 sulfur:{ids:['p-soh','p-so2','p-so3'],note:'Sulfenic, sulfinic and sulfonic forms differ by oxidation state and oxygen count. The drawings use isolated residue-scale references; they do not estimate their relative abundance or kinetics.'},
 uv:{ids:['d-tt','d-tc','d-cc'],note:'Compare pyrimidine composition in representative cyclobutane dimer connectivity. Stereochemistry and actual DNA sequence context are not assigned by these local figures.'},
 artifact:{ids:['d-og','d-ogprep'],note:'The same 8-oxoguanine chemical reference can appear in an authentic lesion or an analysis artifact. An identical molecular drawing does not establish when it formed.'},
 dopa:{ids:['p-dopa2','p-dopa5'],note:'Compare positional cysteinyl-DOPA connectivity while holding the listed residue pair and molecular formula fixed. The atom counts do not encode which ring carbon is substituted.'},
 hyl:{ids:['p-hyl3','p-hyl4','p-hyl'],note:'Hydroxylation sites differ even where listed elemental counts agree. Individual stereochemical assignments may remain unspecified; consult each model provenance.'},
 nitro:{ids:['p-nitro','p-nitro2'],note:'Compare 3-nitration and additional 5-nitration of tyrosine; atom-count differences are for the isolated residue drawings, not a measured protein mass shift.'}
};
function gallery(d){
 const g=id=>document.getElementById(id),byId=new Map(d.map(r=>[r.id,r]));
 const keys=['model','local','context','schematic'],resLabels=Object.fromEntries(keys.map(k=>[k,pictureKind[k].tag]));
 const state={limit:48,selected:null,last:[],chosen:[],preset:null,study:false,zoom:null,level:1,anchor:null,matchAxis:'target',matchLimit:6,descriptors:null};
 const searchable=new Map(d.map(r=>[r.id,[r.id,r.name,r.kind,r.family,r.group,r.target,targetText(r),r.driver,r.motif,r.evidence,r.description,r.extra,r.junction?.detail,JSON.stringify(r.refs||[]),r.model?.formula,r.model?.smiles,r.model?.relationship,r.plate?.label,r.precursorModel?.relationship,r.precursorModel?.kind,r.precursorModel?.formula,r.precursorModel?.smiles].filter(Boolean).join(' ').toLowerCase().replace(/[-–—]/g,'-')]));
 function domainSummary(){g('vc-total').textContent=d.length;g('vc-domain-summary').innerHTML=['Protein','DNA','RNA','Expanded'].map(k=>'<div><b>'+d.filter(r=>r.kind===k).length+'</b><span>'+esc(k==='Expanded'?'Expanded chemistry':k)+'</span></div>').join('');keys.forEach(k=>g('vc-key-'+k).textContent=d.filter(r=>primaryKind(r)===k).length);}
 function options(select,vals,label,prev){select.innerHTML='<option value="">'+label+'</option>'+[...new Set(vals.filter(Boolean))].sort((a,b)=>String(a).localeCompare(b)).map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');select.value=vals.includes(prev)?prev:'';}
 function updateFacets(){const list=d.filter(r=>!g('vc-kind').value||r.kind===g('vc-kind').value);options(g('vc-family'),list.map(r=>r.family),'All families',g('vc-family').value);options(g('vc-evidence'),list.map(r=>r.evidence),'All labels',g('vc-evidence').value);}
 function syncCompareURL(){const u=new URL(location.href);if(state.chosen.length){u.searchParams.set('compare',state.chosen.join(','));if(state.anchor&&state.chosen.includes(state.anchor))u.searchParams.set('anchor',state.anchor);else u.searchParams.delete('anchor');if(state.matchAxis!=='target')u.searchParams.set('match',state.matchAxis);else u.searchParams.delete('match');}else{['compare','anchor','match'].forEach(k=>u.searchParams.delete(k));}history.replaceState(null,'',u.pathname+u.search+u.hash);}
 const initialParams=new URLSearchParams(location.search);
 const originalChosen=initialParams.get('compare');
 if(originalChosen)state.chosen=[...new Set(originalChosen.split(','))].filter(id=>byId.has(id)).slice(0,3);
 const initialPreset=Object.keys(presets).find(k=>presets[k].ids.length===state.chosen.length&&presets[k].ids.every(id=>state.chosen.includes(id)));
 if(initialPreset)state.preset=initialPreset;
 if(state.chosen.includes(initialParams.get('anchor')))state.anchor=initialParams.get('anchor');
 if(Object.hasOwn(matchNames,initialParams.get('match')))state.matchAxis=initialParams.get('match');
 function galleryButtons(){for(const b of g('vc-list').querySelectorAll('[data-pin]')){const r=byId.get(b.dataset.pin),on=state.chosen.includes(r.id);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Remove '+r.name+' from comparison':'Compare '+r.name);b.textContent=on?'✓ Selected':'+ Compare';}}
 function compareCell(r,content){return '<td class="vc-compare-col" data-visual="'+primaryKind(r)+'">'+content+'</td>';}
 function compareRow(label,fn){return '<tr><th scope="row">'+esc(label)+'</th>'+state.chosen.map(id=>{let r=byId.get(id);return compareCell(r,fn(r));}).join('')+'</tr>';}
 
 function descriptorFor(r){
  const data=state.descriptors,model=r.model;
  if(!data||!model||!model.path||!['model','context'].includes(primaryKind(r)))return null;
  const rec=data.records&&Object.hasOwn(data.records,r.id)?data.records[r.id]:null;
  if(!rec||rec.path!==model.path||!rec.smiles||(model.smiles&&rec.smiles!==model.smiles))return null;
  if(typeof rec.formula!=='string'||!rec.formula)return null;
  if(!['exactMassDa','formalCharge','heavyAtoms','rings','hBondDonors','hBondAcceptors'].every(k=>Number.isFinite(rec[k])))return null;
  return rec;
 }
 function descriptorHTML(r){
  const x=descriptorFor(r);if(!x)return '';
  const rows=[['Computed formula',x.formula],['Exact mass (Da)',x.exactMassDa.toFixed(5)],['Formal charge',x.formalCharge],['Heavy atoms',x.heavyAtoms],['Ring count',x.rings],['H-bond donors',x.hBondDonors],['H-bond acceptors',x.hBondAcceptors]];
  return '<div class="vc-descriptors"><p><b>Computed properties of the depicted reference</b></p><dl>'+rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'+(x.formulaMatchesDeclared===false?'<p class="vc-descriptor-warning"><b>Declared formula differs:</b> '+esc(r.model.formula||'not given')+'. This descriptor uses the validated displayed graph.</p>':'')+'<small>'+esc(x.scope||'Isolated depicted reference graph')+'. Exact mass is not an adduct mass increment; these are deterministic graph descriptors, not measured binding, concentration or chemical reactivity.</small></div>';
 }
 function selectedRecords(){return state.chosen.map(id=>byId.get(id)).filter(Boolean);}
 function renderContrast(){
  const records=selectedRecords(),pairs=comparisonPairs(records);
  g('vc-contrast-box').hidden=!pairs.length;
  if(!pairs.length){g('vc-contrast-grid').innerHTML='';return;}
  const results=pairs.map(p=>axes(p.a,p.b));
  const differentOnly=g('vc-only-diff').checked;
  const rows=results[0].map(([label],i)=>{
   const vals=results.map(r=>r[i][1]);if(differentOnly&&vals.every(v=>v.status==='same'))return '';
   return '<tr><th scope="row">'+esc(label)+'</th>'+vals.map(v=>'<td><div class="vc-axis-result vc-axis-'+esc(v.status)+'"><b>'+esc(v.title)+'</b><small>'+esc(v.detail)+'</small></div></td>').join('')+'</tr>';
  }).join('');
  const head='<thead><tr><th scope="col">Contrast axis</th>'+pairs.map(p=>'<th scope="col"><span>'+p.index[0]+' → '+p.index[1]+'</span><b>'+esc(p.a.name)+' / '+esc(p.b.name)+'</b></th>').join('')+'</tr></thead>';
  g('vc-contrast-grid').innerHTML='<table class="vc-axis-grid" style="--vc-pairs:'+pairs.length+'"><caption class="vc-sr-only">Exact textual, depiction and source comparisons for the selected record pairs. No similarity score.</caption>'+head+'<tbody>'+rows+'</tbody></table><p class="vc-contrast-footnote">Exact matches are string or record-key matches. Different strings need not denote different chemistry; a shared citation and identical drawing by themselves do not establish equivalent biological evidence. No aggregate similarity score is computed.</p>';
 }
 function renderMatch(){
  const records=selectedRecords();
  g('vc-match-box').hidden=!records.length;
  if(!records.length){g('vc-match-list').innerHTML='';g('vc-match-count').textContent='';g('vc-match-more').hidden=true;return;}
  if(!state.chosen.includes(state.anchor))state.anchor=state.chosen[0];
  const anchor=byId.get(state.anchor),axis=state.matchAxis;
  g('vc-match-anchor').innerHTML=records.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+'</option>').join('');
  g('vc-match-anchor').value=state.anchor;
  g('vc-match-axis').value=axis;
  const matches=d.filter(r=>!state.chosen.includes(r.id)&&matched(anchor,r,axis));
  const visible=matches.slice(0,state.matchLimit),full=state.chosen.length>=3;
  g('vc-match-count').textContent=matches.length+' exact matches for '+anchor.name+' on '+matchNames[axis]+'. '+(full?'Remove a selected record to add another.':'Select a candidate to add it to the table.');
  g('vc-match-more').hidden=matches.length<=visible.length;
  g('vc-match-list').innerHTML=visible.length?visible.map(r=>'<article class="vc-match-card"><button type="button" class="vc-match-art" data-candidate-open="'+esc(r.id)+'" aria-label="Inspect '+esc(r.name)+'">'+art(r)+'</button><div><h3>'+esc(r.name)+'</h3><span>'+esc(resLabels[primaryKind(r)])+' · '+esc(r.evidence||'Unlabelled')+'</span><p><b>Matched:</b> '+esc(matchValue(anchor,r,axis))+'</p><p><b>Target / chemistry:</b> '+esc(r.target||'—')+' · '+esc(r.motif||'—')+'</p><div class="vc-match-actions"><a href="#'+esc(r.id)+'">Go to record ↗</a><button type="button" class="vc-button vc-quiet" data-candidate-pin="'+esc(r.id)+'" '+(full?'disabled':'')+'>+ Compare</button></div></div></article>').join(''):'<p class="vc-compare-empty">No unselected records have an exact match on this field. Try another axis; absence of a textual match does not imply absence of chemical similarity.</p>';
 }
 function shareURL(){
  const u=new URL(location.href);u.search='';u.hash='vc-comparison';
  if(state.chosen.length)u.searchParams.set('compare',state.chosen.join(','));
  if(state.anchor&&state.chosen.includes(state.anchor))u.searchParams.set('anchor',state.anchor);
  if(state.matchAxis!=='target')u.searchParams.set('match',state.matchAxis);
  return u.href;
 }
 function renderShare(){g('vc-compare-linkbar').hidden=!state.chosen.length;if(state.chosen.length)g('vc-compare-share').value=shareURL();g('vc-compare-copy-status').textContent='';}
 function renderCompare(){
 const selected=state.chosen.map(id=>byId.get(id)).filter(Boolean);g('vc-compare-clear').disabled=!selected.length;
 g('vc-compare-dock').hidden=!selected.length;g('vc-compare-counter').textContent=selected.length+' / 3 selected';g('vc-compare-names').textContent=selected.map(r=>r.name).join(' · ');
 const samePreset=state.preset&&presets[state.preset]&&presets[state.preset].ids.every(id=>state.chosen.includes(id))&&state.chosen.length===presets[state.preset].ids.length;
 g('vc-compare-context').textContent=samePreset?presets[state.preset].note:selected.length===1?'Add one or two more records to make a contrast.':selected.length?'The table aligns metadata for comparison; the drawings may have different molecular contexts and are not to scale.':'';
 if(!selected.length){g('vc-compare-table').innerHTML='<p class="vc-compare-empty">No selected records. Use a curated contrast above or tap <strong>+ Compare</strong> on any card below.</p>';galleryButtons();renderContrast();renderMatch();renderShare();return;}
 const head='<thead><tr><th scope="col">Record</th>'+selected.map(r=>'<th scope="col"><div class="vc-compare-title"><b>'+esc(r.name)+'</b><button type="button" class="vc-remove" data-remove="'+esc(r.id)+'" aria-label="Remove '+esc(r.name)+' from comparison">×</button></div><a href="#'+esc(r.id)+'">Go to record ↗</a></th>').join('')+'</tr></thead>';
 g('vc-compare-table').innerHTML='<table class="vc-compare-grid" style="--vc-compare-n:'+selected.length+'"><caption class="vc-sr-only">Comparison of '+selected.map(r=>esc(r.name)).join(', ')+'</caption>'+head+'<tbody>'+compareRow('Drawing',r=>'<button type="button" class="vc-compare-picture" data-open="'+esc(r.id)+'" aria-label="Enlarge '+esc(r.name)+'">'+art(r)+'</button>')+compareRow('Figure scope',r=>{const p=primary(r);return '<span class="vc-figure-tag">'+esc(resLabels[p.k])+'</span><b>'+esc(p.title)+'</b><small>'+esc(p.note)+'</small>'+(p.source?' <a href="'+esc(p.source)+'">Structure source ↗</a>':'');})+(selected.some(r=>descriptorFor(r))?compareRow('Computed reference properties',r=>descriptorHTML(r)||'No matching validated descriptor record for the displayed graph.'): '')+compareRow('Attachment / site',r=>'<b>'+esc(targetText(r))+'</b><small>Code: '+esc(r.target||'—')+'</small>')+compareRow('Chemistry',r=>'<b>'+esc(r.motif||'Not assigned')+'</b><small>'+esc(r.family)+' · '+esc(r.group||r.kind)+'</small>')+compareRow('Driver',r=>esc(r.driver||'Not specified'))+compareRow('Evidence label',r=>esc(r.evidence||'Not labelled')+'<small>Catalogue source label; not a score.</small>')+compareRow('What the record says',r=>esc(r.description||'No separate record description.')+(r.extra?'<details><summary>Interpretation</summary>'+esc(r.extra)+'</details>':'')+(r.junction?.detail?'<small>'+esc(r.junction.detail)+'</small>':''))+compareRow('Additional context',r=>{const alt=alternateArt(r);return alt||'—';})+compareRow('Cited sources',r=>(sourceLinks(r)||'No source key shown')+'<small><a href="'+esc(r.original||'./')+'">Original record ↗</a></small>')+'</tbody></table>';
 galleryButtons();renderContrast();renderMatch();renderShare();
 }
 function togglePin(id){if(!byId.has(id))return;const i=state.chosen.indexOf(id);if(i>=0)state.chosen.splice(i,1);else if(state.chosen.length<3)state.chosen.push(id);else{g('vc-compare-context').textContent='Three records selected. Remove one before adding another.';g('vc-compare-counter').textContent='Limit: 3 — remove one';g('vc-compare-dock').classList.add('vc-dock-attention');setTimeout(()=>g('vc-compare-dock').classList.remove('vc-dock-attention'),2000);return;}state.preset=null;state.matchLimit=6;syncCompareURL();renderCompare();}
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
 function openZoom(r){if(!r)return;state.zoom=r;const p=primary(r);dialog.querySelector('h2').textContent=r.name;zoomArt.innerHTML=art(r);const alt=alternateArt(r);dialog.querySelector('.vc-zoom-info').innerHTML='<span class="vc-figure-tag">'+esc(resLabels[p.k])+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.note)+'</p><dl class="vc-zoom-dl"><dt>Motif</dt><dd>'+esc(r.motif||'—')+'</dd><dt>Site / target</dt><dd>'+esc(targetText(r))+'</dd><dt>Evidence label</dt><dd>'+esc(r.evidence||'—')+'</dd></dl><p>'+esc(r.description||'')+'</p>'+(r.junction?.detail?'<p>'+esc(r.junction.detail)+'</p>':'')+(p.smiles?'<p class="vc-smiles"><b>Displayed graph:</b> '+esc(p.formula||'')+' '+esc(p.smiles)+'</p>':'')+(alt?'<div class="vc-alternate">'+alt+'</div>':'')+'<div class="vc-zoom-descriptor">'+descriptorHTML(r)+'</div><p class="vc-refs">'+(p.source?'<a href="'+esc(p.source)+'">Structure provenance ↗</a> · ':'')+sourceLinks(r)+' · <a href="'+esc(r.original||'./')+'">Original record ↗</a></p>';setZoom(1);zoomButtons();if(!dialog.open)dialog.showModal();}
 function step(delta){const i=state.last.findIndex(r=>r.id===state.zoom?.id);if(i>=0&&state.last[i+delta])openZoom(state.last[i+delta]);}
 dialog.querySelector('.vc-close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.querySelector('[data-previous]').onclick=()=>step(-1);dialog.querySelector('[data-next]').onclick=()=>step(1);range.addEventListener('input',()=>setZoom(Number(range.value)));dialog.querySelector('[data-fit]').onclick=()=>setZoom(1);dialog.querySelector('[data-pin-dialog]').onclick=()=>{if(state.zoom){togglePin(state.zoom.id);zoomButtons();}};
 g('vc-list').addEventListener('click',ev=>{const pin=ev.target.closest('[data-pin]');if(pin){togglePin(pin.dataset.pin);return;}const a=ev.target.closest('.vc-visual-link');if(a){const r=byId.get(a.closest('.vc-card')?.id);if(r){ev.preventDefault();openZoom(r);}return;}if(ev.target.closest('[data-empty-reset]'))reset();});
 g('vc-compare-table').addEventListener('click',ev=>{const remove=ev.target.closest('[data-remove]'),open=ev.target.closest('[data-open]');if(remove)togglePin(remove.dataset.remove);else if(open)openZoom(byId.get(open.dataset.open));});
 for(const b of document.querySelectorAll('[data-preset]'))b.addEventListener('click',()=>{const p=presets[b.dataset.preset];if(!p)return;state.chosen=p.ids.filter(id=>byId.has(id));state.preset=b.dataset.preset;state.anchor=state.chosen[0];state.matchLimit=6;syncCompareURL();renderCompare();});
 for(const b of document.querySelectorAll('[data-resolution]'))b.addEventListener('click',()=>{g('vc-visual').value=g('vc-visual').value===b.dataset.resolution?'':b.dataset.resolution;newFilter();g('vc-browser').scrollIntoView({behavior:'smooth'});});
 g('vc-compare-clear').onclick=()=>{state.chosen=[];state.preset=null;state.anchor=null;state.matchLimit=6;syncCompareURL();renderCompare();};
 g('vc-compare-open').onclick=()=>g('vc-comparison').scrollIntoView({behavior:'smooth'});
 g('vc-only-diff').addEventListener('input',renderContrast);
 g('vc-match-axis').addEventListener('input',()=>{state.matchAxis=g('vc-match-axis').value;state.matchLimit=6;syncCompareURL();renderMatch();renderShare();});
 g('vc-match-anchor').addEventListener('input',()=>{state.anchor=g('vc-match-anchor').value;state.matchLimit=6;syncCompareURL();renderMatch();renderShare();});
 g('vc-match-more').onclick=()=>{state.matchLimit+=6;renderMatch();};
 g('vc-match-list').addEventListener('click',ev=>{const pin=ev.target.closest('[data-candidate-pin]'),open=ev.target.closest('[data-candidate-open]');if(pin&&!pin.disabled)togglePin(pin.dataset.candidatePin);else if(open)openZoom(byId.get(open.dataset.candidateOpen));});
 g('vc-compare-copy').onclick=async()=>{const val=g('vc-compare-share').value;try{await navigator.clipboard.writeText(val);g('vc-compare-copy-status').textContent='Comparison URL copied.';}catch{g('vc-compare-share').focus();g('vc-compare-share').select();g('vc-compare-copy-status').textContent='Clipboard not available: copy the selected URL manually.';}};
 g('vc-compare-download').onclick=()=>{const records=selectedRecords(),pairs=comparisonPairs(records);const payload={schema:'adductome-compare-v1',comparisonURL:shareURL(),records,pairs:pairs.map(p=>({left:p.a.id,right:p.b.id,axes:Object.fromEntries(axes(p.a,p.b))})),referenceDescriptors:Object.fromEntries(records.filter(r=>descriptorFor(r)).map(r=>[r.id,descriptorFor(r)])),method:'Exact catalogue-field, primary-picture path / SMILES-text and citation-key comparisons; formula deltas only when isolated reference scope and target agree. Deterministic descriptor properties are graph-specific, not measured chemistry. No inferred similarity score or damage magnitude.'};const u=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='adductome-aligned-compare.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 ['vc-query','vc-family','vc-visual','vc-evidence','vc-sort'].forEach(id=>g(id).addEventListener('input',newFilter));
 g('vc-kind').addEventListener('input',()=>{g('vc-family').value='';g('vc-evidence').value='';updateFacets();newFilter();});
 function setView(study){state.study=study;g('vc-list').dataset.view=study?'study':'gallery';g('vc-view-study').setAttribute('aria-pressed',String(study));g('vc-view-gallery').setAttribute('aria-pressed',String(!study));render();}
 g('vc-view-gallery').onclick=()=>setView(false);g('vc-view-study').onclick=()=>setView(true);
 g('vc-more').onclick=()=>{state.limit+=48;render();};g('vc-reset').onclick=reset;
 g('vc-download').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(state.last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='adductome-visual-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 window.addEventListener('hashchange',fromHash);domainSummary();updateFacets();fromHash();renderCompare();
 fetch('structure-descriptors.json?v=swarm-visual-4-diff').then(r=>r.ok?r.json():null).then(data=>{if(!data||data.schema!=='adductome-reference-descriptors/1'||!data.records||typeof data.records!=='object')return;state.descriptors=data;renderCompare();if(state.zoom&&dialog.open){const mount=dialog.querySelector('.vc-zoom-descriptor');if(mount)mount.innerHTML=descriptorHTML(state.zoom);}}).catch(()=>{});
}
fetch(base).then(r=>{if(!r.ok)throw Error('Data unavailable');return r.json()}).then(d=>{if(!Array.isArray(d))throw Error('Catalogue is not an array');if(document.getElementById('vc-list'))gallery(d);else rootThumbs(d)}).catch(e=>{let x=document.getElementById('vc-count');if(x)x.textContent='Unable to load catalogue data: '+e.message;console.error(e)});
})();