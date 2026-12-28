const line=(x,y,u,v,stroke='currentColor',w=2)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${stroke}" stroke-width="${w}" fill="none"/>`;
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const txt=(x,y,s,size=13,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="currentColor" font-size="${size}">${s}</text>`;
const svg=(width,height,label,body)=>`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const grad=(id,colors,vertical=false)=>`<linearGradient id="${id}" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const paint=id=>`url(#${id})`;

// A cutaway helix: base pairs lie between the two rear and front half turns.
function dna(prefix,n=3,unit=156,r=49){
  let rear='', front='', pairs='';
  for(let i=0;i<n*2;i++){
    const x=i*unit/2;
    const dx=unit/4;
    for(const side of [-1,1]){
      const path=`M${x} ${side*r} C${x+dx*.87} ${side*r} ${x+dx*1.13} ${-side*r} ${x+2*dx} ${-side*r}`;
      const body=`<path d="${path}" stroke="${paint(prefix+(side===1?'front':'rear'))}" stroke-width="${unit*.092}" fill="none" stroke-linecap="round"/>
      <path d="${path}" stroke="#fff8e1" opacity=".4" stroke-width="${unit*.012}" transform="translate(0,-3)" fill="none"/>`;
      if(side===1)front+=body; else rear+=body;
    }
    for(let j=0;j<6;j++){
      const px=x+j*unit/12,py=r*Math.cos(j*Math.PI/6);
      if(Math.abs(py)<1)continue;
      pairs+=line(px,py,px,0,'#dfa053',unit*.034)+line(px,-py,px,0,'#b66040',unit*.034);
    }
  }
  return `<defs>${grad(prefix+'front',['#a03a29','#f17b51','#ffab70','#ed7044','#ae3826'],true)}${grad(prefix+'rear',['#ad462d','#97332c','#d8623f'],true)}</defs>${rear}${pairs}${front}`;
}

// Helical ribbon faces and connecting loops are drawn separately for depth.
function fold(p) {
  const fill=(id,d)=>`<path d="${d}" fill="${paint(p+id)}" stroke="#0f564e" stroke-opacity=".32" stroke-width=".8"/>`;
  function helix(x,y,angle,n,step,h,light=false) {
    let back='',face='';
    for(let i=0;i<n;i++){
      const a=i*step;
      back+=fill('dark',`M${a} 0 Q${a-2} ${h-2} ${a+step} ${h-3} L${a+step+4} ${h-21} Q${a+13} ${h-20} ${a+12} -5Z`);
      face+=fill(light?'mint':'teal',`M${a-4} ${h-9} C${a-1} ${h+14} ${a+step+10} 22 ${a+step+10} 0 Q${a+step+8} -11 ${a+step-1} -9 C${a+step-9} -7 ${a-8} ${h-31} ${a-4} ${h-9}Z`);
      face+=`<path d="M${a-3} ${h-11} C${a-5} ${h-29} ${a+step-7} -6 ${a+step} -7" opacity=".6" stroke="#c7f2d8" stroke-width="1.8" fill="none"/>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${angle})">${back}${face}</g>`;
  }
  const loop=(d,light=false)=>`<path d="${d}" fill="none" stroke="#104c48" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${paint(p+(light?'mint':'teal'))}" stroke-width="9" stroke-linecap="round"/><path d="${d}" transform="translate(-1 -2)" fill="none" stroke="#cdffeb" opacity=".52" stroke-width="1.8"/>`;
  const arrow=(x,y,a,w)=>`<g transform="translate(${x} ${y}) rotate(${a})">${fill('sheet',`M0 0 Q${w*.5} -13 ${w} 4 L${w-4} -6 L${w+33} 21 L${w-8} 34 L${w-5} 24 Q${w/2} 9 0 21Z`)}</g>`;
  return `<defs>
    ${grad(p+'teal',['#094641','#12726b','#55b1a2','#8dd2b7','#288277','#094941'],true)}
    ${grad(p+'dark',['#367f75','#072f32','#0e5854','#25857c'],true)}
    ${grad(p+'mint',['#16776b','#5fb99d','#b6e7c4','#66b99e','#1f766f'],true)}
    ${grad(p+'sheet',['#135e58','#62b29a','#c2e4ac','#328673','#064d46'])}</defs>
    ${loop('M128 191C52 163 81 112 153 113S145 39 228 72S343 92 366 148S382 236 319 260S330 361 208 331')}
    ${helix(140,121,-22,5,31,65,true)}
    ${helix(235,235,29,4,28,59)}
    ${loop('M236 297C303 316 341 326 381 260S468 181 420 142S347 159 306 110')}
    ${helix(384,112,66,4,29,64)}
    ${loop('M134 113C184 93 225 183 211 250S140 298 142 248S86 232 84 279S153 362 207 326',true)}
    ${arrow(179,102,64,114)}${arrow(271,245,-114,138)}${arrow(248,82,66,135)}
    ${loop('M248 83C256 34 299 52 297 88C293 137 350 156 339 203S270 239 317 265',true)}
    ${helix(142,133,63,5,31,70)}
    ${helix(188,300,-31,4,34,76,true)}
    ${loop('M145 281C86 318 129 351 166 299S221 269 252 260C296 246 276 178 325 176S365 215 397 216')}
    ${helix(347,255,-39,3,30,57)}
    ${loop('M187 175C218 182 157 264 226 280C306 299 302 378 373 329S363 305 415 268',true)}`;
}

function cover(p) {
  let grid='';
  for(const radius of [108,167,207])grid+=`<circle cx="315" cy="221" r="${radius}" fill="none" stroke="#3b736b" opacity=".21" ${radius===167?'stroke-dasharray="2 6"':''}/>`;
  for(let k=0;k<72;k++)grid+=`<path d="M315 14v${k%3?4:10}" stroke="#3b736b" opacity=".32" transform="rotate(${5*k} 315 221)"/>`;
  const tag=(x,y,x2,y2,s,right=false)=>`<g color="#1b4f49"><path d="M${x} ${y}L${x2+(right?-42:42)} ${y2}H${x2}" stroke="currentColor" fill="none"/>${dot(x,y,4,'#fcf6e5')}${dot(x,y,2,'#15554e')}${txt(x2,y2-8,s,13,right?'end':'start')}</g>`;
  return svg(656,442,'Conceptual plate: a folded green protein joined to orange DNA at one highlighted covalent link',`
  <defs><radialGradient id="${p}field"><stop stop-color="#93cbad" stop-opacity=".42"/><stop offset="1" stop-color="#a9d7c0" stop-opacity="0"/></radialGradient>
  <radialGradient id="${p}pin" cx=".35" cy=".3" r=".68"><stop stop-color="#fff5bf"/><stop offset=".44" stop-color="#ffbf35"/><stop offset="1" stop-color="#c96910"/></radialGradient></defs>
  ${dot(313,220,218,paint(p+'field'))}${grid}
  <g transform="translate(350 395) rotate(-51)">${dna(p,3,144,47)}</g>
  <g transform="translate(5 2) scale(1.025)">${fold(p)}</g>
  <g class="pin">${line(410,226,458,259,'#99541e',11)}${line(410,224,458,257,'#f6b549',7)}
  ${dot(410,225,12,paint(p+'pin'))}${dot(458,259,12,paint(p+'pin'))}<circle cx="434" cy="242" r="45" fill="none" stroke="#ae551d" stroke-dasharray="3 4" stroke-width="1.3"/></g>
  ${tag(161,117,23,55,'Protein')}${tag(509,142,465,54,'DNA')}${tag(436,244,642,326,'Covalent link',true)}
  <g fill="none" stroke="#39726a" opacity=".58"><path d="M37 352h14m-7 -7v14M405 74h12m-6 -6v12M587 215h12m-6 -6v12"/></g>`);
}

const formulas={
  G:['M16 66L51 46L85 66L120 46M48 48V14M54 48V14M82 65V97M88 65V97',[[51,12,'O'],[85,111,'O'],[128,49,'H']],'Methylglyoxal'],
  O:['M15 76L40 61L65 76L88 62M104 62L127 76M93 46V21M99 46V21',[[96,18,'O'],[96,61,'S']],'Methionine sulfoxide side chain'],
  D:['',[],'Protein tethered to DNA'],
  A:['M42 43L49 81L89 81L99 43L78 30M61 30L42 43M42 40L15 28M42 47L12 34M99 39L123 27M101 46L127 32',[[69,31,'NH'],[9,29,'O'],[132,29,'O']],'Succinimide ring'],
  L:['M5 69L21 59L37 69L53 59L69 69L85 59L101 69L117 59L133 69M101 64L116 54M85 59V40M131 68V87M136 68V87',[[85,36,'OH'],[133,102,'O']],'4-Hydroxynonenal'],
  M:['M13 70L36 56L71 75L105 56L127 69M70 68L99 52M33 56V26M39 56V26M102 56V26M108 56V26',[[36,22,'O'],[105,22,'O'],[9,83,'O⁻'],[130,83,'O⁻']],'Fumarate'],
  N:['M23 68L48 53V25L74 10L100 25V54L74 69L48 53M54 49V29M74 17L94 29M94 50L74 62M100 25L117 15M100 54L121 65M23 68L23 94',[[126,15,'OH'],[128,80,'NO₂']],'3-Nitrotyrosine ring'],
  X:['M14 58L38 44L62 58V85L38 99L14 85ZM20 61L38 51M56 61V82M20 81L38 92M38 44V22L58 11M35 22L15 11M39 17L19 6M62 58L78 49M92 49L109 58L130 45M106 58V82M112 58V82',[[69,12,'OH'],[9,10,'O'],[85,51,'O'],[109,96,'O']],'Aspirin']
};
function molecule(k,p) {
  if(k==='E'||k==='Y')return familySymbol(k);
  const [d,labels,name]=formulas[k];
  const body=k==='D'?`<g transform="translate(16 94) rotate(-33)">${dna(p,2,68,22)}</g>`:
    `<path d="${d}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2.1"/>`+labels.map(([x,y,t])=>txt(x,y,t,14)).join('');
  return svg(144,114,name,`<g transform="translate(6 7) scale(.91)">${body}</g>`);
}

function chain(x,y,w,color) {
  return `<path d="M${x} ${y}q${w*.125} -28 ${w*.25} 0t${w*.25} 0t${w*.25} 0t${w*.25} 0" stroke="${color}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
}
function bondArt(r) {
  const a='#1c7068',b='#c65736',gold='#c68425';
  const d=r.family==='D',bridge=r.type==='Residue bridge';
  let form=chain(20,35,220,a)+line(130,35,130,74,gold,4)+dot(130,35,7,a)+dot(130,66,9,gold);
  if(d){
    form+=chain(20,98,220,b)+chain(20,98,220,'none').replace('q27.5 -28','q27.5 28').replace('stroke="none"',`stroke="${b}"`);
    for(let i=1;i<20;i++)form+=line(20+i*11,98+14*Math.sin(i*Math.PI/5),20+i*11,98-14*Math.sin(i*Math.PI/5),b,2);
    form+=line(130,70,130,98,gold,4)+dot(130,98,7,gold);
  } else if(bridge)form+=line(130,70,130,98,gold,4)+chain(20,98,220,a)+dot(130,98,7,a);
  else form+=`<path d="M119 72L119 85L130 92L141 85V72L130 65Z" fill="#f3b54a" stroke="#a46c16" stroke-width="2"/>`;
  return svg(260,130,'Schematic: '+r.type,form);
}

function probe(){
  return svg(390,157,'Free 4-propargylmescaline: an aminoethyl group, two methoxy groups and a para propargyloxy chain. The amine and reporting alkyne are distinct.',`
    <g fill="none" stroke="#153d3a" stroke-width="2.2" stroke-linejoin="round">
      <path d="M130 74L148 43H184L202 74L184 105H148ZM141 74L154 51M179 51L192 74M155 97H179"/>
      <path d="M130 74L101 57L73 74L48 60 M184 43L196 23 M184 105L196 125 M202 74H228M245 74L270 57L298 74"/>
      <path d="M298 74L329 92M300 70L331 88M296 78L327 96" stroke="#af4b2b"/>
    </g>
    <g color="#153d3a">${txt(195,20,'OCH₃',16,'start')}${txt(195,139,'OCH₃',16,'start')}${txt(236,80,'O',16)}</g>
    <g color="#106658">${txt(34,64,'H₂N',17)}${line(35,75,35,101,'currentColor',1)}${txt(12,118,'Primary amine',14,'start')}</g>
    <g color="#af4b2b">${line(315,96,315,114,'currentColor',1)}${txt(315,132,'Alkyne tag',14)}</g>`);
}

// The colored atom or fragment is the chemical difference between sibling products.
const products={
  hyp3:['Pro C3','OH','3-Hyp · ring position only'],hyp4:['Pro C4','OH','4-Hyp · ring position only'],
  hyl:['Lys C5','OH','5-Hydroxylysine'],hyl3:['Lys C3','OH','3-Hydroxylysine'],hyl4:['Lys C4','OH','4-Hydroxylysine'],
  hyasp:['Asp C3','OH','3-Hydroxyaspartate'],hyasn:['Asn C3','OH','3-Hydroxyasparagine'],
  hyarg:['Arg C3','OH','C3 example only'],hyhis:['His C3','OH','3-Hydroxyhistidine'],hyleu:['Leu C5','OH','Hydroxyl assignment only'],
  fl:['Lys-NH','CH₂-C(O)-…','Glucose'],cml:['Lys-NH₂⁺','CH₂-COO⁻','Glycoxidation'],gala:['Lys-NH','C(O)-CH₂OH','Glyoxal chemistry'],
  soh:['Cys-S','OH','Sulfenic acid'],ss:['Cys-S','S-Cys','Disulfide capture'],so2:['Cys-S(=O)','OH','Further oxidation'],
  dglys:['dG-NH','CH₂-NH-Lys','Lysine nitrogen'],dgcys:['dG-NH','CH₂-S-Cys','Cysteine sulfur'],dgtrp:['dG-NH','CH₂-Trp','Tryptophan ring'],
  deam:['-NH-CH(CH₂COO⁻)','CO-','Asp · α-link'],isoasp:['-NH-CH(COO⁻)','CH₂-CO-','isoAsp · β-link'],rasp:['D-Asp','D-isoAsp','Racemized products'],
  hne:['Cys-S','CH(R)-CH₂-CHO','Michael addition'],hneimine:['Lys-N','CH-CH=CH-R','Schiff base'],hnep:['Lys-N','pentylpyrrole','Ring formation'],
  acetyl:['Lys-NH','C(O)-CH₃','Acetyl-CoA'],succinyl:['Lys-NH','C(O)-(CH₂)₂-COO⁻','Succinyl-CoA'],pgk:['Lys-NH','C(O)-CH(OH)-CH₂-OPO₃²⁻','1,3-Bisphosphoglycerate'],
  nitro:['Tyr','NO₂','Nitration'],chloro:['Tyr','Cl','Chlorination'],bromo:['Tyr','Br','Bromination'],
  hba1c:['Val1-NH','CH₂-C(O)-…','Glucose'],hbv:['Val1-NH','CH₂-CH₂-OH','Ethylene oxide'],aa:['Val1-NH','CH₂-CH₂-C(O)NH₂','Acrylamide']
};
function productArt(id) {
  const [a,b]=products[id];
  const size=Math.min(18,247/((a.length+b.length+3)*.58));
  let inner='';
  if(id==='hyp3'||id==='hyp4'){
    inner=`<g color="#18584f">
      <path d="M102 46L130 71L158 46L150 12H110Z M102 46H66 M130 71L165 84 M166 83L186 67 M170 86L190 70 M165 84L197 88" stroke="currentColor" fill="none" stroke-width="2.7"/>
      ${dot(102,46,10,'var(--paper)')}${txt(102,51,'N',16)}${txt(195,68,'O',16)}
      ${txt(118,85,'2',12)}${txt(144,49,'3',12)}${txt(142,27,'4',12)}${txt(117,27,'5',12)}</g>`;
    // C2 is the alpha carbon. Count around the pyrrolidine ring from nitrogen.
    const c3=id==='hyp3',y=c3?46:12;
    inner+=line(c3?158:150,y,198,y,'#ae451b',3)+`<g color="#ae451b">${txt(202,y+6,'OH',18,'start')}</g>`;
  }else if(['nitro','chloro','bromo','hnep'].includes(id)){
    inner=id==='hnep'?`<path d="M112 32L91 43L98 69H126L133 43L112 32M98 46L102 62M126 46L122 62M133 43L153 32L173 43L193 32L213 43L231 33" fill="none" stroke="currentColor" stroke-width="2.4"/>
      ${dot(112,32,9,'var(--tint)')}${txt(112,37,'N',17)}${line(103,30,80,18)}${txt(74,22,'Lys chain',14,'end')}`:
      `<g color="#214844"><path d="M82 47L102 14H142L162 47L142 80H102ZM91 47L106 21M137 21L153 47M106 73H138M82 47H55M162 47H185" fill="none" stroke="currentColor" stroke-width="2.4"/>${txt(51,52,'R',17,'end')}${txt(203,52,'OH',18)}</g>${line(142,14,169,4,'currentColor',2.5)}${txt(174,10,b,18,'start')}`;
  }else{
    const mid=130+(a.length-b.length)*size*.273;
    inner=`<g font-family="Consolas,monospace"><g color="#214844">${txt(mid-10,51,a,size,'end')}</g>
      ${id==='rasp'?txt(mid,51,'/',size):line(mid-9,45,mid+9,45)}
      ${id==='hneimine'?line(mid-9,49,mid+9,49):''}${txt(mid+10,51,b,size,'start')}</g>`;
  }
  return svg(260,92,products[id][2]+': '+byId(id).motif,`<g transform="translate(6 5) scale(.95)">${inner}</g>`);
}
