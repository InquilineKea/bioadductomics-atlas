// Optional offline extraction from the job that supplied the glucosepane modes.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const raw=fs.readFileSync('proof/mopac/glucosepane-0.aux');
const digest=createHash('sha256').update(raw).digest('hex');
assert.equal(digest,'50fa3cbdc48e95a839287dd80e6aca7abb8081e7686157245dd82bd16b2b3230');
const job=raw.toString().split('START OF MOPAC FILE').at(-1).replace(/^ #.*\r?\n/gm,'');
const model=JSON.parse(fs.readFileSync('sources/modes.json')).glucosepane;
const {basis,charges}=JSON.parse(fs.readFileSync('sources/electrons.json')).glucosepane;
function field(name,numeric=true){
  const match=job.match(new RegExp(`\\n ${name}\\[(\\d+)\\]=([^=]+?)\\n [A-Z]`));
  assert(match,`Missing FORCE field: ${name}`);
  const [,length,body]=match;
  const values=numeric?body.match(/[-+]?\d+(?:\.\d*)?(?:D[-+]\d+)?/g).map(t=>Number(t.replace('D','e'))):body.trim().split(/\s+/);
  assert.equal(values.length,+length,name);
  return values;
}
assert(job.includes('MOPAC_VERSION=23.2.0')&&job.includes('METHOD=PM7'));
assert.deepEqual(field('ATOM_X_FORCE:ANGSTROMS'),model.xyz.flat());
assert.deepEqual(field('ATOM_EL',false),model.atoms);
assert.deepEqual(field('AO_ATOMINDEX'),basis.map(row=>row[0]+1));
assert.deepEqual(field('ATOM_SYMTYPE',false),basis.map(row=>row[1]));
assert.deepEqual(field('ATOM_PQN'),basis.map(row=>row[2]));
assert.deepEqual(field('AO_ZETA'),basis.map(row=>row[3]));
assert.deepEqual(field('ATOM_CHARGES'),charges);
const packed=field('TOTAL_DENSITY_MATRIX');
assert.equal(packed.length,basis.length*(basis.length+1)/2);
// Lower triangle by row. The diagonal reports AO populations, not net charges.
const value=(a,b)=>a>=b?packed[a*(a+1)/2+b]:value(b,a);
const populations=field('AO_CHARGES'),core=field('ATOM_CORE');
assert.equal(populations.length,basis.length);
assert(populations.every((x,i)=>Math.abs(x-value(i,i))<.0001));
const blocks=model.atoms.map((_,atom)=>{
  const indices=basis.flatMap(([i],j)=>i===atom?[j]:[]);
  const net=core[atom]-indices.reduce((sum,i)=>sum+value(i,i),0);
  assert(Math.abs(net-charges[atom])<.00025,`Population mismatch at atom ${atom+1}`);
  return indices.map(i=>indices.map(j=>value(i,j)));
});
const density={method:'OpenMOPAC 23.2.0 PM7 · FORCE · TOTAL_DENSITY_MATRIX · same-atom AO blocks in electrons.glucosepane.basis order; no interatomic products or core density',
  auxSha256:digest,blocks};
fs.writeFileSync('sources/glucosepane-density.json',JSON.stringify(density));
console.log('Matched geometry, AO order and populations:',basis.length,'orbitals in',blocks.length,'atomic blocks');
