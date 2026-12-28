// Group by chemistry before expanding locations. Two copies of the same
// modification on i and j constitute one placement, not two permutations.
function massSplits(seq,mass,tolerance,hideArtifacts){
  const possible=peptideShifts.flatMap(shift=>{
    if(hideArtifacts&&byId(shift.id).level==='Artifact')return [];
    const sites=Array.from(seq,(_,i)=>i).filter(i=>siteCodes(shift).includes(seq[i]));
    return sites.length?[{shift,sites}]:[];
  });
  const matches=[];
  for(const [i,a] of possible.entries()){
    const error=mass-a.shift.da;
    if(Math.abs(error)<=tolerance)matches.push({ids:[a.shift.id],error,positions:[a.sites],count:a.sites.length});
    for(const b of possible.slice(i)){
      const residual=error-b.shift.da;
      if(Math.abs(residual)>tolerance)continue;
      const overlap=a.sites.filter(site=>b.sites.includes(site)).length;
      const count=(a.sites.length*b.sites.length-overlap)/(a===b?2:1);
      if(count)matches.push({ids:[a.shift.id,b.shift.id],error:residual,positions:[a.sites,b.sites],count});
    }
  }
  return matches.sort((a,b)=>a.ids.length-b.ids.length||Math.abs(a.error)-Math.abs(b.error));
}
function splitPlacements({ids,positions:[first,second]}){
  if(!second)return first.map(i=>[i]);
  return first.flatMap(i=>second.filter(j=>ids[0]===ids[1]?i<j:i!==j).map(j=>[i,j]));
}
function splitPanel(out,seq,mass,tol,{marks,hide=false,peaks=[],ppm=20}={}){
  const groups=massSplits(seq,mass,tol,hide),pair=groups.findIndex(g=>g.ids.length===2);
  const total=groups.reduce((s,g)=>s+g.count,0);
  const picked=marks?.flatMap((m,i)=>m?[{site:i,id:m.id}]:[]);
  const fixed=picked?.length?{ids:picked.map(m=>m.id),fixed:picked.map(m=>m.site),count:1,error:0}:null;
  const summary=groups.map(({ids,count,error})=>({ids,placements:count,errorMDa:error*1000}));
  if(!total){
    out.innerHTML='<small>No one- or two-site alternative in the peptide library at this mass and sequence.</small>';
    return summary;
  }
  const options=groups.map(({ids,count},i)=>[i,ids.join(' + ')+' · '+count+' placement'+(count===1?'':'s')]);
  const first=groups.findIndex(g=>fixed&&g.ids.join()!==fixed.ids.join());
  const other=fixed&&first>=0?first:pair>0?pair:Math.min(1,groups.length-1);
  out.innerHTML=`<h3>One mark or two?</h3><p>${groups.length} mass-compatible combinations · ${total} placements. Compare where their predicted fragments diverge.</p>
    <div class="splitChoices">${['A','B'].map((label,i)=>`<div>${i===0&&fixed?'<strong>A · Your proteoform</strong>':
      labSelect('split'+label,label+' · marks',options,i?other:0)}<div id="sites${label}"></div></div>`).join('')}</div>
    <div id="splitRead"></div>
    <small>Neutral shifts within ±${displayNumber(tol*1000)} mDa, one per residue. Searches this sequence independently of single-adduct site, linkage and standard filters. No terminal-only sites, bridges, isotope labels or neutral losses. Coexistence is hypothetical. Equal fragment masses cannot resolve structures.</small>`;
  const selected=[null,null],locations=[null,null];
  const label=(ids,sites)=>sites.map((site,j)=>seq[site]+(site+1)+' · '+ids[j]).join(' / ');
  function load(i){
    const side='AB'[i],el=$('#split'+side);
    const group=el?groups[+el.value]:fixed;
    const places=group.fixed?[group.fixed]:splitPlacements(group);
    selected[i]=group;
    const editor=$('#sites'+side);
    editor.innerHTML=labSelect('position'+side,'Placement '+side,places.map((s,j)=>[j,label(group.ids,s)]),0);
    const pos=$('#position'+side);
    const choose=()=>{locations[i]=places[+pos.value];};
    if(i===1&&places.length>1&&group.ids.join()===selected[0].ids.join()&&places[0].join()===locations[0].join())pos.value=1;
    choose();
    pos.onchange=()=>{choose();draw();};
    if(el)el.onchange=()=>{load(i);draw();};
  }
  function draw(){
    const output=$('#splitRead'),links=new Set();
    const traces=selected.map(({ids},i)=>{
      const deltas=Array(seq.length).fill(0);
      ids.forEach((id,j)=>{
        links.add(id);deltas[locations[i][j]]=peptideShifts.find(s=>s.id===id).da;
      });
      const ions=proteoformIons(seq,deltas);
      if(peaks.length)matchFragments(ions,peaks,ppm);
      return ions;
    });
    const changed=traces[0].flatMap((a,i)=>{
      const b=traces[1][i],diff=b.mz-a.mz;
      return Math.abs(diff)>1e-6?[[a.name,a.mz.toFixed(5),b.mz.toFixed(5),fmtMass(diff),
        ...(peaks.length?[[a.hit?'A':'',b.hit?'B':''].filter(Boolean).join(' + ')||'Neither']:[])]]:[];
    });
    output.innerHTML=`<div class="splitStrip">${locations.map((sites,i)=>`<div><b>${'AB'[i]}</b>`+
      Array.from(seq,(aa,j)=>`<span ${sites.includes(j)?'class="occupied"':''}>${aa}<small>${j+1}</small></span>`).join('')+'</div>').join('')}</div>
      <p>${changed.length?`${changed.length} of ${traces[0].length} singly charged b/y ions differ by more than 0.000001 m/z.`:'No distinguishing b/y masses at this precision.'}
      ${peaks.length?`Peak matches use ±${ppm} ppm, independently for each hypothesis. Overlapping windows can match the same peak.`:''}</p>
      ${changed.length?finiteTable(['Ion','A m/z','B m/z','B − A',...(peaks.length?['Matched']:[])],changed):''}
      <div class="labChips">${[...links].map(k=>linkTo(k)).join('')}</div>`;
  }
  load(0);load(1);draw();
  return summary;
}
