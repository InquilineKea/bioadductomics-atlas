import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const html=fs.readFileSync('index.html','utf8');
assert.equal(html,fs.readFileSync('Protein Damage Atlas.html','utf8'));
const data=JSON.parse(html.slice(html.indexOf('={"rows":')+1,html.indexOf(';\nconst line')));
const scripts=['molecular-view','mode-audio','molecules','spatial','field-guide','peptides','lab-math','resonance','quantum',
  'lifetimes','mechanics','mechanisms','landscape','detective','evidence'];
const source=scripts.map(k=>fs.readFileSync(k+'.js','utf8')).join('\n');
const api=runInNewContext(source+`\n({isotopeModel,modeVectors,symmetricModes,vibrationEnergy,transitionPairs,
  siteFraction,ageScenario,siteHistory,springAnalysis,springGeometry,ledger,mechanismPaths,reactiveFragment,
  fateGroups,downstream,metabolicBranches,cellularZones,competitionSites,formulaCandidates,peptideShifts,
  soundSamples,pcmWave,modeScore,diagnosticIons,modelAxes,donorMap,imineBarrier,excitedCoordinates,
  excitedFormaldehyde,claimHistory,cutFragments,referenceComparison})`,data);
const near=(x,y,eps=1e-8)=>assert(Math.abs(x-y)<=eps,`${x} != ${y} within ${eps}`);
const {structures,rows,lesions,rnaRecords,refs,shifts}=data;
const keys=new Set([...rows.map(r=>r.id),...lesions.map(r=>'d:'+r.id),...rnaRecords.map(r=>'r:'+r.id)]);
for(const [key,claims] of Object.entries(api.claimHistory)){
  assert(keys.has(key),key);
  for(const [id] of claims)assert(refs[id],`${key}: ${id}`);
}
const repair=api.fateGroups.find(([,ids])=>ids.split(' ').includes('dgmgo'));
assert.match(refs[repair[3]].title,/Methylglyoxal DNA-Protein Cross-Links: Formation and Repair/);
const sites=data.experiments.flatMap(e=>e.siteEstimate?[e.siteEstimate.seq]:[]);
assert.deepEqual(sites.sort((a,b)=>a-b),[34,67,105,288,367]);
for(const [group,column,ref] of [[api.metabolicBranches,3,4],[api.downstream,1,3],[api.cellularZones,1],[api.fateGroups,1,3],[Object.values(api.competitionSites),1]]){
  for(const item of group){
    for(const id of item[column].split(' '))assert(keys.has(id),id);
    if(ref&&item[ref])assert(refs[item[ref]],item[ref]);
  }
}
for(const [id,{steps}] of Object.entries(api.mechanismPaths)){
  for(const [i,step] of steps.entries()){
    assert.equal(api.ledger(step[3]),api.ledger(steps[0][3]),id);
    assert(keys.has(step[4]));
    if(i<steps.length-1){
      const m=api.reactiveFragment(id,i,0);
      assert(m.bonds.every(([a,b])=>m.atoms[a]&&m.atoms[b]&&a!==b));
    }
  }
  assert.equal(api.ledger(steps.at(-1)[3].split(' ')[0]),api.ledger(structures[id].atoms.join(' ')));
}
for(const [id,order] of Object.entries(api.donorMap)){
  const {atoms,bonds}=structures[id];
  assert.equal(new Set(order).size,order.length);
  for(const [i,atom] of order.entries()){
    assert.equal(atoms[atom],'C');
    if(i)assert(bonds.some(([a,b])=>a===order[i-1]&&b===atom||b===order[i-1]&&a===atom),id);
  }
}
// The reconstructed sugar chain must have OH groups at C2/C3 and both
// ends attached to the lysine nitrogen in the final glucosepane model.
const gp=structures.glucosepane,neighbors=i=>gp.bonds.filter(([a,b])=>a===i||b===i).map(([a,b])=>a===i?b:a);
const carbons=api.donorMap.glucosepane;
assert.deepEqual(Array.from(carbons,c=>neighbors(c).some(j=>gp.atoms[j]==='O')),[false,true,true,false,false,false]);
assert(neighbors(carbons[0]).some(i=>gp.atoms[i]==='N'&&neighbors(carbons[5]).includes(i)));
near(api.imineBarrier(),96.1152,.0001);
const isotopeSites=new Set([0,1,2,3]);
const m=structures.formaldehyde;
const [,vertical]=api.modelAxes(m.xyz);
const height=p=>p.reduce((s,x,i)=>s+x*vertical[i],0);
assert(Math.abs(height(m.xyz[2])-height(m.xyz[3]))>1.8,'Formaldehyde H atoms overlap in the default projection');
near(api.isotopeModel(m,new Set([2,3])).modes[3].f,1772.75,.01);
// Scaling every mass by four has the analytic solution f' = f/2.
const artificial={...m,mass:[17.99915961286,13.00335483507,2.01410177812,2.01410177812].map(v=>v/4)};
api.isotopeModel(artificial,isotopeSites).modes.forEach(({f},i)=>near(f,m.modes[i].f/2));
for(const model of Object.values(structures)){
  const deuterated=api.isotopeModel(model,new Set(model.atoms.flatMap((el,i)=>el==='H'?[i]:[])));
  deuterated.modes.forEach(({f,u},i)=>{
    assert(f>0&&f<=model.modes[i].f+1e-6);
    near(Math.hypot(...u),10000,1e-4);
  });
}
const dft=data.benchmarks[0];
assert.equal(dft.id,'formaldehyde');assert.equal(dft.bands[1][1],1824);
near(api.vibrationEnergy(dft.bands.map(b=>b[1]),0).free,5819.9*.01196265656,.012);
for(const row of api.excitedFormaldehyde){
  const [o,,h1,h2]=api.excitedCoordinates(row);
  near(Math.hypot(...o),row[1]);near(Math.hypot(...h1),row[2]);
  near(Math.asin(o[0]/row[1])*180/Math.PI,row[4]);
  near(Math.acos(h1.reduce((s,v,i)=>s+v*h2[i],0)/row[2]**2)*180/Math.PI,row[3]);
}
const t=[[.6,.2,.3],[.1,.9,.4]],pairs=api.transitionPairs(t);
for(let i=0;i<2;i++)for(let j=0;j<3;j++)near(pairs.reduce((s,p)=>s+Math.sqrt(p.weight)*p.hole[i]*p.particle[j],0)*Math.hypot(...t.flat()),t[i][j]);
for(const d of Object.values(data.solution)){
  for(const ion of ['plus','minus'])near(d[ion].q.reduce((s,q,i)=>s+q-d.gas.q[i],0),ion==='minus'?-1:1,.003);
}
near(api.siteFraction(0,0,50,.7),.7);
near(api.siteFraction(1,0,Math.LN2),.5);
near(api.ageScenario(50,0,30,1,.05,.01,20).modified,api.siteFraction(.05,.01+Math.LN2/20,50));
const stop=api.ageScenario(20,0,10,0,.05,0,0);
near(stop.modified,stop.old);near(stop.mean,20);
// Monte Carlo with a common turnover event should recover the marginal expectation.
let samples=0;
for(let i=0;i<6000;i++)samples+=Number(api.siteHistory([.25,.45],.1,.2,3,(i*2654435761)>>>0).marked.has(0));
near(samples/6000,api.siteFraction(.25,.3,3),.025);
const chain=api.springAnalysis(3,[[0,1,1],[1,2,1]]);
assert.equal(chain.components,1);near(chain.modes[0].value,1);near(chain.modes[1].value,3);near(chain.compliance(0,2),2);
for(const type of ['fiber','fold']){
  const {edges,xyz}=api.springGeometry(type),before=api.springAnalysis(xyz.length,edges);
  const split=api.cutFragments(xyz.length,edges,[],7);
  assert(!split.tethered);assert.equal(split.sizes.length,type==='fiber'?4:2);
  assert(api.cutFragments(xyz.length,edges,[[4,11,1]],7).tethered);
  const after=api.springAnalysis(xyz.length,edges.concat([[4,27,1]]));
  assert.equal(before.components,1);
  assert(after.mobility.every((x,i)=>x<=before.mobility[i]+1e-9));
  near(1/after.compliance(4,27)-1/before.compliance(4,27),1);
}
const compare=api.referenceComparison('propionyl,2.9,1.4\nacrma,3.2,',[3,1.2],[.2,.01]);
assert.equal(compare('acrma').agreements,1);assert.equal(compare('acrma').checks[1],null);
assert.equal(compare('propionyl').conflicts,1);assert.equal(compare('acetonyl').agreements,0);
assert.throws(()=>api.referenceComparison('propionyl,0,1.2',[3,1.2],[.2,.01]));
for(const [k,value] of [['dhagly',144.0535],['propionyl',56.026215],['succination',116.010959]]){
  const s=shifts.find(m=>m.id===k);near(s.da,value,.00005);
  assert(api.formulaCandidates(value,.001).some(hit=>hit.formula===s.formula));
}
const score=api.modeScore(structures.propionyl,[33,34],false,0,'number');
const wave=new DataView(api.pcmWave(api.soundSamples(score)));
assert.equal(wave.getUint32(24,true),24000);
assert.equal(wave.getUint32(40,true),4*24000*2);
function amplitude(f){
  let x=0,y=0;
  for(let i=0;i<96000;i++){
    const v=wave.getInt16(44+i*2,true)/32767;
    x+=v*Math.cos(2*Math.PI*f*i/24000);y+=v*Math.sin(2*Math.PI*f*i/24000);
  }
  return Math.hypot(x,y)/48000;
}
for(const hz of [995.76,1035.92])near(amplitude(hz),.06,.001);
assert(amplitude(400)<.0001);
console.log(`Checked ${keys.size} records, ${api.peptideShifts.length} peptide assignments, ${Object.keys(structures).length} isotope spectra, reaction balances, charge, NTO reconstruction, kinetics, collective modes and WAV peaks.`);
