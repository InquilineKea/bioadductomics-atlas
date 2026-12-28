// Optional data-only refresh. No upstream analysis scripts or trajectories are needed.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';

const repo='InquilineKea/hyp-pucker-benchmark-continuation';
const revision='df47bb469624631a9212a321085bf3463e556d97';
const inputs={
  'dft-continuation/inputs/qm_geometries.json':'e1bf781611738b00373623768a2504886b3672e0effd813d94ec57ef2c7f1531',
  'dft-continuation/results/all_scans_analysis.json':'0bf77770e78c84fd83d043547e34bd4213c2db51a153db9dbf9bd0ae283873bd',
  'dft-continuation/results/cosmo_pucker_analysis.json':'b868c4d2778691a29d822af615f9bf9cd0a0bb42ac82bfa489c7fa2d7c2466ff',
  'md-pucker/results/pucker_md_analysis.json':'6cc8f09702d493c90e5ee6c125f987d7701a3e9c4af08e002886bfaaf0bde07d'
};
const [geometry,ledger,solvent,md]=await Promise.all(Object.entries(inputs).map(async([path,sha])=>{
  const r=await fetch(`https://raw.githubusercontent.com/${repo}/${revision}/${path}`,{redirect:'error',signal:AbortSignal.timeout(30000)});
  assert(r.ok,`${path}: ${r.status}`);
  const data=Buffer.from(await r.arrayBuffer());
  assert.equal(createHash('sha256').update(data).digest('hex'),sha,path);
  return JSON.parse(data);
}));
assert.equal(ledger.n_done,ledger.n_planned);
assert.equal(ledger.not_done.length,0);
assert.deepEqual(md.dft_reference.scan,solvent.pucker);
const scans={};
for(const [name,{index,x,xkey,dft,mm,source,rmse}] of Object.entries(ledger.scans)){
  const points=index.map((n,i)=>{
    const p=geometry.points[n];
    assert.equal(p.scan,name);
    // The +180 psi endpoint is stored just above -180 in the geometry.
    assert(Math.abs((p[xkey]-x[i]+540)%360-180)<.001,`${name}/${n}`);
    return {index:n,angle:x[i],source:source[i],xyz:p.xyz,phi:p.phi,psi:p.psi,chi2:p.chi2,dft:dft[i]};
  });
  scans[name]={xkey,points,mm,rmse};
}
for(const [i,p] of solvent.pucker.entries()){
  const row=scans.pucker.points[i];
  assert.equal(row.index,p.index);
  assert.equal(row.dft,p.gas_rel_kcal);
  row.water=p.water_rel_kcal;
}
const benchmark={
  repo,revision,sha256:inputs,completed:ledger.n_done,atoms:geometry.symbols,torsions:geometry.torsion_atoms,
  scans,sensitivity:ledger.sensitivity,minima:solvent.endo_minus_exo_minima,
  dynamics:md.force_fields,discardPs:md.discard_ps,convention:md.convention
};
writeFileSync(new URL('./sources/hyp-benchmark.json',import.meta.url),JSON.stringify(benchmark));
console.log(benchmark.completed,'planned jobs completed;',Object.values(scans).flatMap(s=>s.points).length,'scan geometries');
