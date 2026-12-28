// Optional, data-only refresh. Ordinary builds use the checked-in snapshot.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

const filename=fileURLToPath(new URL('./sources/pockets.json',import.meta.url));
const prior=fs.existsSync(filename)?JSON.parse(fs.readFileSync(filename)):{};
const targets=[
  ['1AO6','Serum albumin','A',[
    [34,'CYS','SG','hnec','16888752','HNE addition at the free thiol; compare cysteinylation and CRP capture.'],
    ...[67,146,242,288,510].map(i=>[i,'HIS','NE2','hneh','16888752','HNE Michael adduct observed. NE2 is a viewing anchor, not an assignment of imidazole regioselectivity.']),
    ...[195,199,525].map(i=>[i,'LYS','NZ',i===195?'hneimine':'hnek','16888752',i===195?'Schiff base detected in the albumin model.':'Both a Michael addition and a Schiff base were reported.'])
  ]],
  ['1UBQ','Ubiquitin','A',[
    [1,'MET','SD','dhmet','35580773','The N-terminal methionine can form dehydromethionine in oxidized ubiquitin.'],
    ...[42,54,72,74].map(i=>[i,'ARG','CZ','mgh1','40827554','Scheck lab · dialAGE. '+(i===42?'Substitutions around R42 modulated glycation.':i===54?'R54 served as a comparatively stable site in the R42 series.':'R72 and R74 were quantified together in the R42 series; these coordinates separate them, the measurement does not.')+' The product link gives an MGO example, not a unique isomer assignment.'])
  ]],
  ['1HK0','Lens γD-crystallin','X',[
    ...[54,143].map(i=>[i,'GLN','CD','gln','16891314','Interdomain glutamine investigated with deamidation mimics. A substitution is not a measured lesion in this crystal.']),
    [111,'CYS','SG','cysme','22542751','Cys110 in the mature lens sequence maps to Cys111 here (the second Cys in DCSCL). This structure contains no S-methyl group at the mapped position.']
  ]],
  ['3L1G','Lens αB-crystallin','A',[[92,'LYS','NZ','fl','25636230','Lens glycation maps to K92. The crystallized domain is a reference fragment, not the modified protein or a complete lens assembly.']]],
  ['2HHB','Deoxyhemoglobin β','B',[[1,'VAL','N','hba1c','19093874','The terminal amine is the HbA1c site, not the valine side chain. The heme is not displayed.']]],
  ['2CV5','Nucleosome · H4','B',[[91,'LYS','NZ','cmlh4','34795246','Mouse heart and kidney study: H4 Lys92 is Lys91 in mature H4. The position is mapped onto a human nucleosome, not a mouse CML structure.']]],
  ['2CV5','Nucleosome · H3','A',[[79,'LYS','NZ','h3succ','29211711','H3 Lys79 is a reported target of succinylation and DOT1L methylation. The free modified lysines are separate calculations, not modes of this histone.', ['kme2','kme3']]]]
];
const radii={H:1.2,C:1.7,O:1.52,N:1.55,S:1.8,P:1.8};
const dist=(a,b)=>Math.hypot(...a.xyz.map((x,k)=>x-b.xyz[k]));
function exposedArea(site,atoms){
  const r=radii[site.el]+1.4;
  const blockers=atoms.filter(a=>a!==site&&dist(a,site)<r+radii[a.el]+1.4);
  let clear=0;
  for(let i=0;i<960;i++){
    const z=1-(2*i+1)/960,w=Math.sqrt(1-z*z),theta=i*2.39996323;
    const p={xyz:[w*Math.cos(theta),w*Math.sin(theta),z].map((x,j)=>site.xyz[j]+r*x)};
    if(!blockers.some(a=>dist(p,a)<radii[a.el]+1.4))clear++;
  }
  return +(4*Math.PI*r*r*clear/960).toFixed(2);
}
const result={};
for(const [id,name,chain,targetsForChain] of targets){
  const key=result[id]?`${id}-${chain}`:id;
  const url=`https://files.rcsb.org/download/${id}.pdb`;
  const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)});
  assert(res.ok,url);
  const text=await res.text(),digest=createHash('sha256').update(text).digest('hex');
  if(id==='3L1G')assert.equal(digest,'da4e6461f67ab54243bf4b5b6abbbef00a8a852f1895735b36d3dae8865f61d0');
  if(prior[id])assert.equal(prior[id].digest,digest,`${id} deposited file changed; review before refreshing`);
  assert(text.slice(0,80).includes(id)&&text.includes('X-RAY DIFFRACTION'));
  const resolution=+text.match(/REMARK   2 RESOLUTION\.\s+([\d.]+) ANGSTROMS/)[1];
  const atoms=text.split('\n').filter(s=>s.startsWith('ATOM  ')&&' A'.includes(s[16])&&s.slice(76,78).trim()!=='H').map(s=>{
    const atom=s.slice(12,16).trim(),el=s.slice(76,78).trim(),seq=+s.slice(22,26);
    const xyz=[30,38,46].map(k=>+s.slice(k,k+8)),res=s.slice(17,20).trim();
    assert(radii[el]&&xyz.every(Number.isFinite)&&/^[A-Z0-9']+$/.test(atom)&&/^[A-Z]+$/.test(res));
    return {atom,el,seq,res,chain:s[21],key:`${s[21]}:${res}${seq}${s[26].trim()}`,xyz};
  });
  const trace=atoms.filter(a=>a.atom==='CA'&&a.chain===chain).map(a=>[a.seq,a.res,...a.xyz]);
  const sites=targetsForChain.map(([seq,res,anchor,record,ref,note,related])=>{
    const focus=atoms.find(a=>a.chain===chain&&a.seq===seq&&a.atom===anchor&&a.res===res);
    assert(focus&&trace.some(r=>r[0]===seq),`${id} ${seq}`);
    const near=atoms.filter(a=>a.key===focus.key||dist(a,focus)<=7);
    const area=exposedArea(focus,atoms);
    return {seq,res,record,related,ref,note,area,focus:near.indexOf(focus),atoms:near.map(a=>[a.key,a.atom,a.el,...a.xyz])};
  });
  result[key]={pdb:id,name,chain,resolution,trace,sites,digest};
  console.log(id,trace.length,sites.length,sites.map(s=>s.area));
}
fs.writeFileSync(filename,JSON.stringify(result));
