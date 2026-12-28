// Vertical charge differences on the same rounded neutral geometry as the viewer.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

const program='C:/Program Files/moe2026/bin-win64/openmopac.exe';
assert.equal(createHash('sha256').update(fs.readFileSync(program)).digest('hex'),'1ddb0bc4e3edec5a84f3415d37e4c1062e8bddcfdfe817518029150b21fad9f9');
const dir=fileURLToPath(new URL('proof/mopac/',import.meta.url));
const data=JSON.parse(fs.readFileSync(new URL('sources/modes.json',import.meta.url)));
const out={};
for(const id of ['formaldehyde','glyoxal','acrolein','mgo','lysine','cysteine','cml','acetyl','succination','pentosidine','glucosepane']){
  const m=data[id];
  function run(suffix,charge=0,solvent=false){
    const name=`vertical-${id}-${suffix}`;
    const xyz=m.atoms.map((el,i)=>el+' '+m.xyz[i].map(x=>x.toFixed(5)+' 0').join(' ')).join('\n');
    const flags=`PM7 1SCF PRECISE XYZ AUX THREADS=1 CHARGE=${charge}${charge?' UHF DOUBLET':''}${solvent?' EPS=78.4':''}`;
    fs.writeFileSync(dir+name+'.mop',`${flags}\n${name}\nFixed geometry\n${xyz}\n\n`);
    execFileSync(program,[name+'.mop'],{cwd:dir,timeout:60000});
    const aux=fs.readFileSync(dir+name+'.aux','utf8'),text=fs.readFileSync(dir+name+'.out','utf8');
    assert(/JOB ENDED NORMALLY/.test(text)&&!/UNABLE TO ACHIEVE SCF|SCF FAILED|NOT CONVERGED/i.test(text),name);
    if(solvent)assert(/DIELECTRIC CONSTANT|COSMO/i.test(text));
    function array(key){
      const field=aux.match(new RegExp(`\\n ${key}\\[(\\d+)\\]=\\s*(?:#[^\\n]+\\n)?([\\s+\\d.D-]+)`));
      assert(field,key);
      const values=field[2].trim().replaceAll('D','e').split(/\s+/).map(Number);
      assert.equal(values.length,+field[1]);assert(values.every(Number.isFinite));
      return values;
    }
    const q=array('ATOM_CHARGES');
    assert.equal(q.length,m.atoms.length);
    assert(Math.abs(q.reduce((s,x)=>s+x,0)-charge)<.003);
    const heat=Number(aux.match(/HEAT_OF_FORMATION:KCAL\/MOL=([^\s]+)/)[1].replace('D','e'));
    assert(Number.isFinite(heat));
    return {q,heat,array};
  }
  const gas=run('neutral'),water=run('water',0,true),plus=run('cation',1),minus=run('anion',-1);
  const ao=gas.array('AO_ATOMINDEX'),density=gas.array('TOTAL_DENSITY_MATRIX');
  assert.equal(density.length,ao.length*(ao.length+1)/2);
  const orders=m.bonds.map(([i,j])=>{
    let w=0;
    for(let a=0;a<ao.length;a++)if(ao[a]===i+1)for(let b=0;b<ao.length;b++)if(ao[b]===j+1){
      const k=Math.max(a,b);
      w+=density[k*(k+1)/2+Math.min(a,b)]**2;
    }
    return +w.toFixed(4);
  });
  out[id]={gas,water,plus,minus,orders};
  console.log(id,gas.heat,water.heat,Math.max(...orders));
}
fs.writeFileSync(new URL('sources/solution.json',import.meta.url),JSON.stringify(out,null,2)+'\n');
