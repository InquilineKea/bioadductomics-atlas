// PDBe SIFTS UniProt segments joined to residue_listing by chain and
// entity sequence index, not by applying an offset to author numbering.
const proteinAccessions={
  '1AO6':['P02768',{34:58,67:91,146:170,242:266,288:312,510:534,195:219,199:223,525:549}],
  '1UBQ':['P0CG48',{1:609,42:650,54:662,72:680,74:682}],
  '1HK0':['P07320',{54:55,143:143,111:111}],
  '3L1G':['P02511',{92:92}],
  '2HHB':['P68871',{1:2}],
  '2CV5':['P62805',{91:92}],
  '2CV5-A':['P68431',{79:80}]
};
const mappingURL=pdb=>'https://www.ebi.ac.uk/pdbe/api/mappings/uniprot/'+pdb.toLowerCase();
function referenceLinks(id,site){
  const [accession,positions]=proteinAccessions[id],p=pockets[id];
  return `${outbound('https://www.uniprot.org/uniprotkb/'+accession+'/entry','UniProt '+accession)} · ${p.chain}:${site.res}${site.seq} → ${positions[site.seq]} ·
    ${outbound(mappingURL(p.pdb),'PDBe SIFTS')} · ${outbound('https://alphafold.ebi.ac.uk/entry/'+accession,'AlphaFold DB')}
    ${id==='1UBQ'?'<p>Mapped to one repeat of polyubiquitin C. The full precursor is not the 76-residue crystal chain.</p>':''}`;
}
// Accept a single row per atom in the common AlphaFold mmCIF layout.
// Refuse unsupported quoting and split rows rather than guessing coordinates.
function cifAtomLines(text){
  const lines=text.split(/\r?\n/),start=lines.findIndex(l=>l.trim().startsWith('_atom_site.'));
  const fields=[];
  let i=start;
  while(lines[i]?.trim().startsWith('_atom_site.'))fields.push(lines[i++].trim().slice(11));
  const records=[];
  for(;i<lines.length;i++){
    const line=lines[i].trim();
    if(!line)continue;
    if(line.startsWith('#')||line.startsWith('_')||line==='loop_')break;
    const row=line.split(/\s+/);
    if(row.length!==fields.length)throw Error('Expected a single space-separated mmCIF atom row per line.');
    const get=(...keys)=>keys.map(k=>row[fields.indexOf(k)]).find(v=>v&&v!=='.'&&v!=='?')||'';
    if((get('pdbx_PDB_model_num')||'1')!=='1')continue;
    records.push([get('group_PDB'),get('label_alt_id'),get('label_comp_id'),get('auth_asym_id','label_asym_id'),
      get('auth_seq_id','label_seq_id'),get('pdbx_PDB_ins_code'),get('label_atom_id'),get('type_symbol'),
      ...['Cartn_x','Cartn_y','Cartn_z','B_iso_or_equiv'].map(k=>get(k))]);
  }
  return records;
}
function parseCoordinates(text,prediction=false){
  if(typeof text!=='string'||text.length>8e6)throw Error('Use an uncompressed coordinate file up to 8 MB.');
  const atoms=[],residues=new Map();
  function atom([kind,alt,res,chain,seq,ins,name,el,x,y,z,b]){
    if(kind!=='ATOM'&&!(kind==='HETATM'&&res==='HYP')||alt&&alt!=='A'||!atomStyle[el]||el==='H')return;
    if(!/^(ALA|ARG|ASN|ASP|CYS|GLN|GLU|GLY|HIS|HYP|ILE|LEU|LYS|MET|PHE|PRO|SER|THR|TRP|TYR|VAL)$/.test(res))return;
    chain=chain||'_';
    const xyz=[x,y,z].map(Number);
    if(!/^[\w-]{1,12}$/.test(chain)||!/^[-]?\d{1,7}$/.test(seq)||!/^[A-Za-z]?$/.test(ins)||
      !/^[A-Z0-9]{1,5}$/.test(name)||![x,y,z].every(Boolean)||!xyz.every(v=>Number.isFinite(v)&&Math.abs(v)<1e5))
      throw Error('Invalid coordinate or residue identifier.');
    const key=chain+':'+res+seq+ins;
    if(!residues.has(key))residues.set(key,{key,chain,res,seq:+seq,ins,atoms:{}});
    const row=residues.get(key);
    if(row.atoms[name])throw Error('Duplicate atom at '+key+'. Supply one model with unique chain IDs.');
    if(prediction&&name==='CA'&&(!b||!(+b>=0&&+b<=100)))throw Error('Expected Cα pLDDT from 0 to 100 in the B-factor field.');
    const point={el,xyz};
    row.atoms[name]=point;atoms.push(point);
    if(name==='CA'&&prediction)row.plddt=+b;
  }
  if(text.includes('_atom_site.'))cifAtomLines(text).forEach(atom);
  else for(const line of text.split(/\r?\n/)){
    if(line.startsWith('ENDMDL'))break;
    if(!/^(ATOM  |HETATM)/.test(line))continue;
    atom([[0,6],[16,17],[17,20],[21,22],[22,26],[26,27],[12,16],[76,78],[30,38],[38,46],[46,54],[60,66]]
      .map(([a,b])=>line.slice(a,b).trim()));
  }
  const rows=[...residues.values()].filter(r=>r.atoms.CA?.el==='C');
  if(rows.length<12)throw Error('Need 12 or more protein Cα positions with element fields in PDB or single-row mmCIF format.');
  return {rows,atoms,prediction};
}
function traceNetwork(source,start=0){
  const rows=source.rows.slice(start,start+128);
  if(rows.length<12)throw Error('Leave at least 12 residues in the window.');
  const xyz=rows.map(r=>r.atoms.CA.xyz),edges=[];
  for(let i=0;i<rows.length;i++)for(let j=0;j<i;j++){
    const d=vNorm(vSub(xyz[i],xyz[j])),a=rows[j],b=rows[i];
    const connected=i===j+1&&a.chain===b.chain&&b.seq===a.seq+1&&d>2.5&&d<4.3;
    if(connected||d<8)edges.push([i,j,connected?1:.12]);
  }
  if(!edges.some(e=>e[2]===1))throw Error('No consecutive chain positions in this window.');
  return {rows,xyz,labels:rows.map(r=>r.key),chain:rows.map(r=>r.chain),edges,source};
}
const bridgeAnchors={
  gola:['LYS','LYS'],midal:['ARG','ARG'],glucosepane:['LYS','ARG'],pentosidine:['LYS','ARG'],
  diTyr:['TYR','TYR'],ss:['CYS','CYS']
};
const endpointAtoms={LYS:'NZ',ARG:'CZ',TYR:'CZ',CYS:'SG'};
function anchorArea(point,atoms){
  const r=atomStyle[point.el][2]+1.4;
  const obstacles=atoms.filter(p=>p!==point&&vNorm(vSub(p.xyz,point.xyz))<r+atomStyle[p.el][2]+1.4);
  let exposed=0;
  for(let i=0;i<960;i++){
    const z=1-(2*i+1)/960,w=Math.sqrt(1-z*z),angle=i*2.39996323;
    const probe=vAdd(point.xyz,vScale([w*Math.cos(angle),w*Math.sin(angle),z],r));
    if(!obstacles.some(p=>vNorm(vSub(probe,p.xyz))<atomStyle[p.el][2]+1.4))exposed++;
  }
  return 4*Math.PI*r*r*exposed/960;
}
function geometryScreen(g,i,j,key,reach){
  const selected=[g.rows[i],g.rows[j]],required=bridgeAnchors[key];
  const anchors=selected.map(r=>r.atoms[endpointAtoms[r.res]]);
  const distance=anchors.every(Boolean)&&i!==j?vNorm(vSub(anchors[0].xyz,anchors[1].xyz)):null;
  const status=!required?'No pair rule for this chemistry':i===j?'Select two different sites':
    [...required].sort().join()!==selected.map(r=>r.res).sort().join()?'Residue types do not match':
    distance===null?'Missing side-chain anchor':distance>reach?'Outside assumed reach':'Inside assumed reach';
  return {status,distance,sites:selected.map((r,n)=>({label:r.key,plddt:r.plddt,anchor:endpointAtoms[r.res],
    area:anchors[n]?anchorArea(anchors[n],g.source.atoms):null}))};
}
function anchorTable(result){
  return `<b>${result.status}</b>`+(result.distance===null?'':` · anchor span ${result.distance.toFixed(2)} Å`)+
    finiteTable(['Site','Anchor','Area / Å²','pLDDT'],result.sites.map(s=>[s.label,s.anchor||'—',s.area===null?'Unknown':s.area.toFixed(2),s.plddt??'—']));
}
