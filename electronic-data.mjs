// Extract the frontier orbitals from the final FORCE job, not a previous optimization.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const models=JSON.parse(fs.readFileSync('sources/modes.json'));
const files=fs.readdirSync('proof/mopac').filter(s=>s.endsWith('.aux')).reverse();
const output={};
for(const [id,m] of Object.entries(models)){
  for(const file of files.filter(s=>s.startsWith(id+'-'))){
    const text=fs.readFileSync('proof/mopac/'+file,'utf8').split('START OF MOPAC FILE').at(-1);
    if(!text.includes('ATOM_X_FORCE:ANGSTROMS'))continue;
    function field(name,numeric=true){
      const match=text.match(new RegExp(`\\n ${name}\\[(\\d+)\\]=([^=]+?)\\n (?:[A-Z_]+(?:=|:|\\[)|#)`));
      assert(match,`${file} ${name}`);
      const list=numeric?match[2].match(/[-+]?\d+(?:\.\d*)?(?:D[-+]\d+)?/g).map(x=>Number(x.replace('D','e'))):match[2].trim().split(/\s+/);
      assert.equal(list.length,+match[1],name);
      return list;
    }
    const xyz=field('ATOM_X_FORCE:ANGSTROMS');
    if(!xyz.every((x,i)=>x===m.xyz[Math.floor(i/3)][i%3]))continue;
    const frame=field('ATOM_X_OPT:ANGSTROMS');
    assert.deepEqual(field('ATOM_EL',false),m.atoms);
    assert(xyz.every((x,i)=>Math.abs(x-frame[i]-xyz[i%3]+frame[i%3])<.001),id);
    const shell=field('ATOM_SYMTYPE',false),atom=field('AO_ATOMINDEX'),z=field('AO_ZETA'),n=field('ATOM_PQN');
    const occ=field('MOLECULAR_ORBITAL_OCCUPANCIES'),ev=field('EIGENVALUES'),c=field('EIGENVECTORS');
    const start=Number(text.match(/SET_OF_MOS=\s*(\d+)/)[1]),lumo=occ.indexOf(0);
    assert(lumo>0&&occ[lumo-1]===2&&ev[lumo]>=ev[lumo-1]&&c.length===occ.length*atom.length,id);
    const frontier=[lumo-1,lumo].map(i=>c.slice(i*atom.length,(i+1)*atom.length));
    assert(frontier.every(a=>Math.abs(Math.hypot(...a)-1)<.001),id);
    assert(Math.abs(frontier[0].reduce((s,v,i)=>s+v*frontier[1][i],0))<.001,id);
    const basis=atom.map((k,i)=>[k-1,shell[i],n[i],z[i],frontier[0][i],frontier[1][i]]);
    const charges=field('ATOM_CHARGES'),dipole=field('DIP_VEC:DEBYE');
    assert(Math.abs(charges.reduce((s,v)=>s+v,0))<.003,id);
    output[id]={basis,charges,dipole,first:start+lumo-1,energies:ev.slice(lumo-1,lumo+1)};
    break;
  }
  assert(output[id],`Missing matching FORCE geometry: ${id}`);
}
fs.writeFileSync('sources/electrons.json',JSON.stringify(output));
console.log(Object.keys(output).length,'electronic models; geometry, atom order, charge and orthonormality checked');
