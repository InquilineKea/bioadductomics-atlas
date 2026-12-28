import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {forceFixture} from './force-fixture.mjs';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const html=fs.readFileSync('Protein Damage Atlas.html','utf8');
const entrance=fs.readFileSync('index.html','utf8');
assert(entrance.length < html.length/10,'The landing must not embed the large runtime');
const data=JSON.parse(html.slice(html.indexOf('={"rows":')+1,html.indexOf(';\nconst line')));
const scripts=['molecular-view','mode-audio','molecules','spatial','field-guide','peptides','lab-math','resonance','quantum',
  'lifetimes','mechanics','mechanisms','landscape','histories','tracking','detective','evidence','connections','space','twins','coordinates',
  'structural-tour','residue-map','proteome','adduct-bench','force-matrix','knowledge','universe','assays','branch-clock','mass-splits','architecture','bridge-gallery','hydroxyproline',
  'chemical-lives','isomers','blood-features','exposome','outcomes'];
const source=scripts.map(k=>fs.readFileSync(k+'.js','utf8')).join('\n');
const api=runInNewContext(source+`\n({isotopeModel,modeVectors,symmetricModes,vibrationEnergy,transitionPairs,
  siteFraction,ageScenario,siteHistory,springAnalysis,springGeometry,ledger,mechanismPaths,reactiveFragment,
  fateGroups,downstream,metabolicBranches,cellularZones,competitionSites,formulaCandidates,peptideShifts,
  soundSamples,pcmWave,modeScore,diagnosticIons,modelAxes,donorMap,imineBarrier,excitedCoordinates,
  excitedFormaldehyde,claimHistory,cutFragments,referenceComparison,modeAssignment,modeTracking,bandProjection,
  synthesisCohort,cohortLayers,repairProfiles,historyEdges,ancestry,discriminate,ambiguitySearch,separationAudit,
  damageGraph,graphSlice,releaseWindow,localFingerprint,sharedEnvironments,similarityPoints,isotopeMixing,
  glideScore,noteCycles,beatPair,twinPreset,twinHistory,twinPopulation,twinSystems,proteinAccessions,
  parseCoordinates,traceNetwork,geometryScreen,proteinMatches,proteinCoverage,descriptorRanks,protonatedFraction,adductDeck,
  siteObservations,filterObservations,residueFeatures,siteBundle,chainPosition,siteGrades,
  tourCases,helixModes,depositedDistances,ensembleContacts,tourModel,carrierTrace,replayState,hneExpected,
  forceAnchors,parseHessian,hessianModes,pairResponse,compareForceModes,historyChapters,stepEvidence,historyComparisons,
  knowledgeAxes,knowledgeScale,knowledgeFilters,knowledgeProfile,knowledgeBundle,knowledgeFindings,
  universeScenes,orbitalGrid,staticPull,localModes,formaldehydeBands,bandErrors,
  collagenEvents,topologyComparison,bridgeHistory,atomOrigins,plateGraph,bridgePlates,hypGeometry,hypFields,
  derivativeGroups,lifeResidues,lineageEdges,lineagePaths,exposureGroups,artifactCases,bloodTables,bloodCarriers,
  silentCases,stereoSeries,effectCases,censusStudies,pulseRetention,traceCrowding,accessLayers,
  branchTrajectory,forkKeys,markAgeSummary,massSplits,splitPlacements,proteoformIons,contextBranches})`,data);
const near=(x,y,eps=1e-8)=>assert(Math.abs(x-y)<=eps,`${x} != ${y} within ${eps}`);
const {structures,rows,lesions,rnaRecords,refs,shifts}=data;
const landingIds=[...entrance.matchAll(/class="record" data-id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(landingIds.length,rows.length);
assert.deepEqual(new Set(landingIds),new Set(rows.map(r=>r.id)));
const byId=id=>rows.find(r=>r.id===id);
Object.assign(data,{byId,siteCodes:s=>s.sites||byId(s.id).target,short:k=>k});
const hyp=data.hypBench,hypModel=api.hypGeometry();
assert.deepEqual(hyp,JSON.parse(fs.readFileSync('sources/hyp-benchmark.json')));
assert.equal(hyp.completed,73);
assert.equal(Object.values(hyp.scans).flatMap(s=>s.points).length,52);
assert.equal(hyp.atoms.join(''),'CHHHCONCHCOCHHCHCHHOHNHCHHH');
function torsion([a,b,c,d]){
  const sub=(p,q)=>p.map((x,i)=>x-q[i]),dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
  const v=sub(c,b),axis=v.map(x=>x/Math.hypot(...v));
  const normal=u=>sub(u,axis.map(x=>x*dot(u,axis)));
  const l=normal(sub(a,b)),r=normal(sub(d,c));
  const cross=axis.map((x,i)=>axis[(i+1)%3]*l[(i+2)%3]-axis[(i+2)%3]*l[(i+1)%3]);
  return Math.atan2(dot(cross,r),dot(l,r))*180/Math.PI;
}
// Signed volume in CIP priority order: positive for S, negative for R.
function handedness([a,b,c,d]){
  const [u,v,w]=[a,b,c].map(p=>p.map((x,i)=>x-d[i]));
  return Math.sign(u.reduce((s,x,i)=>s+x*(v[(i+1)%3]*w[(i+2)%3]-v[(i+2)%3]*w[(i+1)%3]),0));
}
for(const [scan,{points,xkey,mm,rmse}] of Object.entries(hyp.scans)){
  for(const [i,p] of points.entries()){
    assert.equal(p.xyz.length,hyp.atoms.length);
    assert.equal(handedness([6,9,11,8].map(n=>p.xyz[n])),1,'2S');
    assert.equal(handedness([19,16,11,15].map(n=>p.xyz[n])),-1,'4R');
    assert.equal(p.water!=null,scan==='pucker');
    assert(!i||p.angle>points[i-1].angle);
    for(const k of ['phi','psi','chi2']){
      const angle=torsion(hyp.torsions[k].map(n=>p.xyz[n]));
      near((angle-p[k]+540)%360-180,0,.001);
      if(k===xkey)near((angle-p.angle+540)%360-180,0,.001);
    }
    for(const [a,b] of hypModel.bonds){
      const distance=Math.hypot(...p.xyz[a].map((x,k)=>x-p.xyz[b][k]));
      assert(distance>.9&&distance<1.7,`${p.index}: ${a}-${b}`);
    }
  }
  for(const ff of Object.keys(api.hypFields)){
    const errors=points.map((p,i)=>mm[ff][i]-p.dft);
    near(Math.hypot(...errors)/Math.sqrt(points.length),rmse[ff]);
  }
}
near(hyp.scans.psi_exo.mm.C36m[2]-hyp.scans.psi_exo.points[2].dft,3.7934313057);
near(hyp.minima.gas,.06103202);near(hyp.minima.water,-.24872337);
assert.equal(hyp.discardPs,1000);
for(const [ff,d] of Object.entries(hyp.dynamics)){
  const {dipeptide_seed1:first,dipeptide_endo_seed2:second}=d.runs;
  assert(api.hypFields[ff]&&first.ns_analysed===19&&second.ns_analysed===19&&first.water===second.water);
  near(d.endo,(first.endo+second.endo)/2);
  near(d.dG_endo_minus_exo_kcal,-.5962*Math.log(d.endo/(1-d.endo)),.0003);
  assert.equal(d.n_transitions,first.n_transitions+second.n_transitions);
}
const retainedBridges=age=>api.collagenEvents({age,interval:7,stop:50});
assert.equal(retainedBridges(19).length,0);
assert.equal(retainedBridges(50).filter(e=>e.closed).length,4);
assert.equal(retainedBridges(52).filter(e=>e.closed).length,5);
assert.equal(retainedBridges(100).length,5);
assert.equal(api.bridgeHistory(50,'spread',retainedBridges(50)[4]),null);
const history85=api.bridgeHistory(85,'spread',retainedBridges(85)[4]);
assert.equal(history85.bridgeAge,33);
assert.equal(history85.atoms[23].residence,73);
assert.equal(history85.atoms[28].residence,68);
assert.equal(history85.atoms[16].residence,37);
assert.equal(api.bridgeHistory(85,'loop',retainedBridges(85)[4]).atoms[28].residence,73);
for(const [arm,formula] of [['lysine','CCCCCCNN'],['arginine','CCCCCCNNNN'],['sugar','CCCCCC']]){
  const elements=structures.glucosepane.atoms.filter((_,i)=>api.atomOrigins[i]===arm);
  assert.equal(elements.sort().join(''),formula);
}
for(const [i,atom] of history85.atoms.entries()){
  assert.equal(atom.residence===null,['H','O'].includes(structures.glucosepane.atoms[i]));
  if(atom.donorCarbon)assert.equal(api.donorMap.glucosepane[atom.donorCarbon-1],i);
}
for(const empty of api.topologyComparison(0,4,1)){
  assert.equal(empty.ratio,1);
  assert.equal(empty.fragments.tethered,false);
}
const cutNetworks=api.topologyComparison(8,4,1),stiffer=api.topologyComparison(8,4,4);
for(const [i,c] of cutNetworks.entries()){
  assert.equal(new Set(c.links.flatMap(([a,b])=>[a,b])).size,16);
  assert(c.ratio>=1&&stiffer[i].ratio>=c.ratio);
  assert.equal(c.fragments.sizes.reduce((x,y)=>x+y),32);
  assert.equal(c.fragments.tethered,c.layout==='spread');
}
assert(api.topologyComparison(8,4,.1)[0].ratio>stiffer[1].ratio);
assert(api.topologyComparison(8,8,1)[1].fragments.tethered);
assert(api.topologyComparison(8,1,1)[2].fragments.tethered);
const junctionElements={glucosepane:'NC',pentosidine:'NC',ss:'SS',diTyr:'CC',lan:'SC',lal:'NC'};
for(const [id,{xy,join}] of Object.entries(api.bridgePlates)){
  const {edges,colors}=api.plateGraph(id),m=structures[id],anchors=api.forceAnchors[id];
  // Two amino and two carboxyl groups are omitted from a C-alpha to C-alpha drawing.
  const missing=m.atoms.filter((el,i)=>el!=='H'&&!xy[i+1]);
  assert.equal(missing.sort().join(''),'CCNNOOOO',id);
  assert.notEqual(colors[anchors[0]],colors[anchors[1]],id);
  assert.equal(edges.filter(([a,b])=>colors[a]!==colors[b]).length,join.length,id);
  for(const [i,[a,b]] of edges.entries()){
    assert(m.atoms[a-1]&&m.atoms[b-1]&&Math.hypot(...xy[a].map((x,j)=>x-xy[b][j]))>40,id);
    if(i<join.length){
      assert.equal(m.atoms[a-1]+m.atoms[b-1],junctionElements[id],id);
      assert.notEqual(colors[a],colors[b],id);
    }
  }
  const reached=new Set([anchors[0]]);
  for(const n of reached)for(const [a,b] of edges){
    if(n===a)reached.add(b);
    if(n===b)reached.add(a);
  }
  assert.equal(reached.size,Object.keys(xy).length,id);
}
const beforeHyp=Object.keys(refs).sort((a,b)=>refs[a].number-refs[b].number).slice(0,470);
assert.equal(createHash('sha256').update(beforeHyp.join(' ')).digest('hex'),'fc873d7b11b1bd1e3c5c97d7f139ea6f462948f26ad744ae5fd4f09be0d1b9a3');
const previous=beforeHyp.slice(0,451);
assert.equal(createHash('sha256').update(previous.join(' ')).digest('hex'),'7142d2f427c56b937c341146b12afb4c6a656f743aa6b925290e9464d8d1e51b');
const legacy=Object.keys(refs).sort((a,b)=>refs[a].number-refs[b].number).slice(0,438);
assert.equal(createHash('sha256').update(legacy.join(' ')).digest('hex'),'abb24a1869245e0eb3ee233cfbd9483e2ec73d19845c201c6edc3873088032f9');
const fixture=forceFixture(),parseForce=text=>api.parseHessian(text,structures.formaldehyde);
const local=api.hessianModes(parseForce(fixture));
const inverseMass=1/12+1/16;
near(local.xyz[1][0]-local.xyz[0][0],1.20652404,1e-6);
assert.equal(local.modes.length,6);
local.modes.forEach(({f},i)=>near(f,5140.48714*Math.sqrt(.02+(i===5?0.5*inverseMass:0)),.001));
const co=api.pairResponse(local,0,1);
near(co.ranked[0].share,1);
near(co.stiffness,1556.8931*(.5+.02/inverseMass),.001);
const stretch=api.staticPull(local,co,1),compressed=api.staticPull(local,co,-1);
near(stretch.forcePn,co.stiffness);
near(stretch.displacementPm[1][0]-stretch.displacementPm[0][0],1);
near(stretch.displacementPm[1][0]*12+stretch.displacementPm[0][0]*16,0);
near(stretch.energyKJmol,compressed.energyKJmol);
near(stretch.bonds[0].changePm,1);
near(compressed.bonds[0].changePm,-1);
const carbon13=api.isotopeModel(local,new Set([1]));
near(api.pairResponse(carbon13,0,1).stiffness,co.stiffness,1e-5);
assert.throws(()=>parseForce(fixture.replace('O 16','C 16')),/order/);
assert.throws(()=>parseForce(fixture.replace('-1.14','-8.14')),/connectivity/);
assert.throws(()=>parseForce(fixture.replace('-5.0000000000D-1','-4.0000000000D-1')),/Asymmetric/);
assert.throws(()=>parseForce(fixture.replace('5 6 7 8 9','6 7 8 9 10')),/columns/);
assert.throws(()=>api.hessianModes(parseForce(forceFixture(-1))),/Imaginary/);
const aligned=api.compareForceModes(local,{...local,xyz:local.xyz.map(([x,y,z])=>[z+3,x-2,y]),
  modes:local.modes.map(row=>({...row,u:row.u.map((_,i)=>row.u[i%3===0?i+2:i-1])}))});
near(aligned.rms,0);
near(Math.abs(aligned.matches[5].overlap),1);
for(const [id,[x,y]] of Object.entries(api.forceAnchors)){
  const model=structures[id],a=x-1,b=y-1;
  for(const i of [a,b]){
    const neighbors=k=>model.bonds.flatMap(([u,v])=>u===k?[v]:v===k?[u]:[]);
    assert.equal(model.atoms[i],'C');
    assert(neighbors(i).some(j=>model.atoms[j]==='N'));
    assert(neighbors(i).some(j=>model.atoms[j]==='C'&&neighbors(j).filter(h=>model.atoms[h]==='O').length===2));
  }
  const r=api.pairResponse(model,a,b);
  const pull=api.staticPull(model,r,.25);
  const axis=model.xyz[a].map((x,i)=>(x-model.xyz[b][i])/r.distance);
  near(axis.reduce((s,v,i)=>s+v*(pull.displacementPm[a][i]-pull.displacementPm[b][i]),0),.25);
  near(r.modes.reduce((s,q)=>s+q.share,0),1);
  near(api.pairResponse(model,b,a).stiffness,r.stiffness);
  const heavy=api.isotopeModel(model,new Set(model.atoms.flatMap((e,i)=>e==='H'?[i]:[])));
  near(api.pairResponse(heavy,a,b).stiffness/r.stiffness,1,.001);
}
assert(api.pairResponse(structures.ss,0,1).stiffness>40*api.pairResponse(structures.ss,8,9).stiffness);
const keys=new Set([...rows.map(r=>r.id),...lesions.map(r=>'d:'+r.id),...rnaRecords.map(r=>'r:'+r.id)]);
assert.equal(new Set(api.repairProfiles.map(p=>p.id)).size,api.repairProfiles.length);
for(const p of api.repairProfiles)assert(keys.has(p.id)&&p.refs.length&&p.refs.every(k=>refs[k]),p.id);
const parent=new Map();
for(const e of api.historyEdges){
  assert(api.stepEvidence[e.grade],e.grade);
  assert(keys.has(e.from)&&keys.has(e.to)&&!parent.has(e.to)&&e.refs.length&&e.refs.every(k=>refs[k]),e.to);
  parent.set(e.to,e.from);
}
for(const key of parent.keys()){
  const path=new Set();
  for(let at=key;at;at=parent.get(at)){assert(!path.has(at),'Cycle at '+at);path.add(at);}
  assert.equal(api.ancestry(key).path.length,path.size-1);
}
assert.equal(api.ancestry('glucosepane').path.at(-1).carbons,'123456');
assert.equal(api.ancestry('cmlfl').path.at(-1).carbons,'12');
assert.equal(api.historyChapters.length,11);
assert.equal(api.forkKeys.length,20);
assert.equal(api.lifeResidues.length,21);
for(const aa of api.lifeResidues)assert(Object.keys(api.derivativeGroups(aa)).length,aa);
for(const aa of ['K','R'])assert(api.derivativeGroups(aa).G.some(r=>r.id==='glucosepane'));
for(const e of api.lineageEdges()){
  assert((e.input||keys.has(e.from))&&keys.has(e.to)&&api.stepEvidence[e.grade]);
  assert(e.refs.length&&e.refs.every(id=>refs[id]));
  for(const path of api.lineagePaths(e.to,true,12))assert(path.length<12,'Unexpected ancestry cycle: '+e.to);
}
const cmlPaths=api.lineagePaths('cml',true,5);
assert.equal(cmlPaths.length,4);
assert(cmlPaths.some(p=>p[0].from==='fl'&&p[0].carbons==='12'));
assert(api.lineagePaths('ssg',true,6).some(p=>p[0].from==='thiosulfinate'));
for(const s of [...api.artifactCases,...api.effectCases]){
  assert(keys.has(s.record)&&s.refs.every(id=>refs[id]),s.record);
  if(s.protein)assert(data.residueIndex.proteins[s.protein].seq[s.pos-1]);
}
for(const c of api.silentCases)assert(keys.has(c.key),c.key);
for(const s of shifts.filter(s=>s.da===0))assert(api.silentCases.some(c=>c.key===s.id));
for(const [,ids,,,citations] of Object.values(api.stereoSeries)){
  assert(citations.split(' ').every(k=>refs[k]));
  const values=ids.split(' ').map(id=>shifts.find(m=>m.id===id).da);
  assert(values.every(v=>v===values[0]));
}
for(const {id,carrier,feature} of api.exposureGroups){
  assert(keys.has(id)&&(!carrier||api.bloodCarriers[carrier]),id);
  if(feature)assert(api.bloodTables[carrier].features.some(f=>f.id===feature));
}
for(const {id,start,end,pos} of Object.values(api.bloodCarriers)){
  const seq=data.residueIndex.proteins[id].seq;
  assert.equal(seq.slice(start-1,end),id==='P02768'?'ALVLIAFAQYLQQCPFEDHVK':'VHLTPEEKSAVTA');
  assert.equal(seq[pos-1],id==='P02768'?'C':'V');
}
const {alb,hb}=api.bloodTables;
assert.equal(alb.features.length,43);
assert.equal(hb.features.length,25);
for(const t of [alb,hb]){
  assert(refs[t.ref]&&t.features.every(f=>Number.isFinite(f.mz+f.minutes+f.added)&&f.mz>0));
  assert.equal(new Set(t.features.map(f=>f.id)).size,t.features.length);
}
assert.equal(alb.features[7].charge,6);
assert.equal(alb.features[28].pmolPerMg,2470);
near((alb.features[11].mz-alb.features[6].mz)*3,31.98983,.002);
assert.equal(hb.features.filter(f=>f.mz===519.1&&f.unresolved).length,2);
near(hb.features[3].minutes-hb.features[2].minutes,3.4);
near(api.pulseRetention(20).alb,.5);
near(api.pulseRetention(60).hb,.5);
near(api.pulseRetention(160).hb,0);
for(const s of api.censusStudies()){
  assert(s.links.every(k=>keys.has(k))&&s.refs.every(k=>refs[k]));
  assert(s.values.every(([,v])=>v>0));
}
const shell=[[1,'A',0,0,0],[2,'A',1,0,0],[3,'A',3,4,0],[4,'A',3,4,1]];
assert.equal(api.traceCrowding(shell,5)[0],1);
assert.equal(api.traceCrowding(shell,4)[0],0);
const hneLayers=api.accessLayers('1AO6','hne');
assert(hneLayers.eligible.includes(34)&&hneLayers.matched.some(f=>f.author===34&&f.canonical===58&&f.grade==='model'));
assert(!api.accessLayers('1AO6','fl').eligible.includes(34));
assert.equal(api.accessLayers('1HK0','gln').matched.length,0,'A mimicked modification is not an observed adduct');
assert(api.accessLayers('3L1G','fl').matched.some(f=>f.canonical===92&&f.grade==='human'));
for(const p of Object.values(data.pockets)){
  const counts=api.traceCrowding(p.trace,10);
  assert(p.sites.every(s=>p.trace.some(r=>r[0]===s.seq&&r[1]===s.res)));
  assert.equal(counts.reduce((a,b)=>a+b,0)%2,0);
}
console.log('Blood tables:',alb.features.length,hb.features.length,'rows;',api.repairProfiles.length,'repair profiles;',
  Object.values(data.pockets).reduce((n,p)=>n+p.trace.length,0),'C-alpha coordinates');
for(const key of api.forkKeys)assert(new Set(api.historyEdges.filter(e=>e.from===key).map(e=>e.to)).size>=2);
const branchSettings={k:.04,r:.06,a:.025,b:.015,half:40,change:50,frac:.2};
const noLater=api.branchTrajectory({...branchSettings,a:0,b:0});
const forkAt=api.branchTrajectory(branchSettings);
for(const t of [0,10,50,55,80,110]){
  const point=forkAt(t);
  near(point.free+point.early+point.left+point.right,1);
  near(point.left*3,point.right*5);
  if(t>=50)assert(point.carried>=0&&point.carried<=point.late+1e-10);
  near(noLater(t).early,api.ageScenario(t,0,50,.2,.04,.06,40).modified);
}
// Equal consecutive rates, no renewal or reversal: Erlang-2 arrival.
const doubleStep=api.branchTrajectory({...branchSettings,half:0,r:0,frac:1})(75);
near(doubleStep.free,Math.exp(-3));
near(doubleStep.early,3*Math.exp(-3));
near(doubleStep.late,1-4*Math.exp(-3));
const stopped=api.branchTrajectory({...branchSettings,frac:0})(100);
near(stopped.carried,stopped.late);
const unrenewed={age:80,born:10,k:.02,r:0,half:0,change:40,frac:1};
near(api.markAgeSummary(unrenewed,40).median,70+Math.log((1+Math.exp(-1.4))/2)/.02);
near(api.markAgeSummary({...unrenewed,frac:0},40).byCut,1);
assert.equal(api.markAgeSummary({...unrenewed,k:0},40).median,null);
for(const c of api.historyChapters)assert(c.question&&c.keys.length>=2&&c.keys.every(k=>parent.has(k)),c.title);
for(const c of api.historyComparisons)assert(keys.has(c.left)&&keys.has(c.right)&&c.refs.every(k=>refs[k]));
assert.notEqual(parent.get('r:ceg'),'d:cedg');
assert.equal(parent.get('cysmeox'),'cysme');
assert.equal(parent.get('fruchyl'),'hyl');
assert.equal(parent.get('r:dimroth'),'r:m1ar');
assert(!parent.has('pulcher'));
assert.equal(api.historyEdges.find(e=>e.to==='arginoline').grade,'Proposed route');
assert.equal(api.historyEdges.find(e=>e.to==='r:s4ud').grade,'Preparation risk');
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
const localC=api.localModes(m,new Set([1])),others=api.localModes(m,new Set([0,2,3]));
for(const {share,i} of localC)near(share+others[i].share,1);
const bandMap=api.formaldehydeBands();
assert.equal(new Set(bandMap.map(r=>r.dftRow)).size,6);
assert.equal(new Set(bandMap.map(r=>r.pmMode)).size,6);
near(api.bandErrors(bandMap,'pm7').errors[3],94.92);
near(api.bandErrors(bandMap,'scaled').errors[3],16.9);
// The wag moves H out of plane. For a symmetric stretch both C-H lengths
// must change in the same direction, unlike a rank-matched assignment.
assert(Math.abs(api.modeVectors(m,bandMap[0].pmMode-1)[2][2])>.5);
for(const j of [4,5]){
  const v=api.modeVectors(m,bandMap[j].pmMode-1);
  const d=[2,3].map(h=>m.xyz[h].reduce((s,x,i)=>s+(x-m.xyz[1][i])*(v[h][i]-v[1][i]),0));
  assert.equal(Math.sign(d[0]*d[1]),j===4?1:-1);
}
const [,vertical]=api.modelAxes(m.xyz);
const height=p=>p.reduce((s,x,i)=>s+x*vertical[i],0);
assert(Math.abs(height(m.xyz[2])-height(m.xyz[3]))>1.8,'Formaldehyde H atoms overlap in the default projection');
near(api.isotopeModel(m,new Set([2,3])).modes[3].f,1772.75,.01);
// Two local maxima can compete for one partner. A sign flip is immaterial.
assert.deepEqual([...api.modeAssignment([[.7,-.69],[.69,.01]])],[1,0]);
assert.deepEqual([...api.modeAssignment([[.1],[.96]])],[-1,0]);
near(api.bandProjection([1,0,0],[[.6,.8,0],[-.8,.6,0]]),1);
near(api.bandProjection([1,0,0],[[.6,.8,0],[.6,.8,0]]),.36);
near(api.bandProjection([0,0,1],[[1,0,0],[1,1,0]]),0);
// Scaling every mass by four has the analytic solution f' = f/2.
const artificial={...m,mass:[17.99915961286,13.00335483507,2.01410177812,2.01410177812].map(v=>v/4)};
api.isotopeModel(artificial,isotopeSites).modes.forEach(({f},i)=>near(f,m.modes[i].f/2));
const heavy=api.isotopeModel(artificial,isotopeSites);
const mix=api.isotopeMixing(artificial,heavy,api.modeTracking(artificial,heavy));
// M' = 4M: the same physical displacement doubles every normal coordinate.
mix.forEach((row,i)=>row.forEach((v,j)=>near(Math.abs(v),i===j?2:0,.001)));
for(const model of Object.values(structures)){
  const deuterated=api.isotopeModel(model,new Set(model.atoms.flatMap((el,i)=>el==='H'?[i]:[])));
  const track=api.modeTracking(model,deuterated);
  assert(!track.assigned.includes(-1)&&new Set(track.assigned).size===model.modes.length);
  if(model===structures.propionyl){
    assert.equal(track.assigned[19],21);
    near(Math.abs(track.overlap[19][21]),.90092,.0001);
    const glide=api.glideScore(model,deuterated,19,21,'number');
    const note=glide.notes[0],cycles=t=>api.noteCycles(note,t);
    near(cycles(4),2*(model.modes[19].f+deuterated.modes[21].f));
    near((cycles(4)-cycles(3.99999))*1e5,deuterated.modes[21].f,.0001);
    const samples=api.soundSamples(glide);
    for(const t of [.25,1.5,3.75])near(samples[24000*t],.12*Math.sin(2*Math.PI*cycles(t)),1e-7);
    const beat=api.beatPair(model,'number');
    near(beat.diff,2.97);
  }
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
for(const half of [0,.055,15,117])for(const change of [0,15,50,100])for(const age of [12,80]){
  const settings={age,born:12,change,frac:.5,k:.021,r:.03,half};
  const bins=api.cohortLayers(settings);
  assert(bins.every(b=>b.share>=0&&b.marked>=0&&b.marked<=b.share+1e-12));
  near(bins.reduce((s,b)=>s+b.share,0),1);
  near(bins.reduce((s,b)=>s+b.marked,0),api.ageScenario(age,12,change,.5,.021,.03,half).modified);
  near(api.synthesisCohort(settings,11).share,0);
  near(api.synthesisCohort(settings,30).share,half&&age>30?2**(-50/half):1);
  near(api.synthesisCohort(settings,12).marked,api.ageScenario(age,12,change,.5,.021,.03,0).modified*(half?2**(-(age-12)/half):1));
}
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
const methyl=shifts.find(s=>s.id==='kme1').da;
const dimethyl=shifts.find(s=>s.id==='kme2').da;
near(methyl*2,dimethyl);
assert(!api.massSplits('AKA',dimethyl,.005,false).some(g=>g.ids.length===2));
const methylPairs=api.massSplits('KKK',dimethyl,.005,false).find(g=>g.ids.join()==='kme1,kme1');
assert.equal(methylPairs.count,3);
assert.equal(api.splitPlacements(methylPairs).map(p=>p.join('-')).join(),'0-1,0-2,1-2');
const oneSite=api.proteoformIons('AKKQ',[0,dimethyl,0,0]);
const twoSites=api.proteoformIons('AKKQ',[0,methyl,methyl,0]);
assert.equal(oneSite.filter((ion,i)=>Math.abs(ion.mz-twoSites[i].mz)>1e-6).map(v=>v.name).join(),'b2,y2');
near(oneSite[2].mz-twoSites[2].mz,methyl);
near(twoSites[3].mz-oneSite[3].mz,methyl);
const succinylRoute=api.contextBranches.find(b=>b.name==='Succinyl-CoA');
assert.equal(succinylRoute.zones[2].join(),'h3succ');
assert.equal(succinylRoute.zones[3].join(),'succinyl');
assert(!succinylRoute.zones.flat().includes('succination'));
Object.assign(data,{sourceFor:s=>s.ref||byId(s.id).refs[0],long:k=>k,fmtMass:String,
  isJunction:r=>r.type!=='Other change',lesionById:id=>lesions.find(r=>r.id===id)});
const profiles=[...keys].map(api.knowledgeProfile),bundle=api.knowledgeBundle(profiles);
assert.equal(bundle.profiles.length,522);
assert.equal(Object.keys(api.knowledgeAxes).length,8);
for(const [ids,axis,state,sources] of api.knowledgeFindings){
  assert(ids.split(' ').every(k=>keys.has(k))&&api.knowledgeAxes[axis]&&api.knowledgeScale[state]);
  assert(sources.split(' ').every(k=>refs[k]));
}
for(const p of bundle.profiles){
  assert.equal(Object.keys(p.cells).length,8);
  assert(p.question.includes(p.name));
  for(const [axis,c] of Object.entries(p.cells)){
    assert(api.knowledgeAxes[axis]&&api.knowledgeScale[c.state]&&c.note);
    assert.equal(c.refs.length===0,c.state==='blank');
    assert(c.refs.every(k=>bundle.sources[k]?.url),p.key);
  }
}
for(const [lens,expected,excluded] of [['human','ceroid','4pm'],['bridge','midal','glucosepane'],
  ['bands','glucosepane','d:og'],['persistent','glucosepane','midal'],['conflict','ghdh','midal'],['team','k2p','glucosepane']]){
  const hits=profiles.filter(api.knowledgeFilters[lens][2]).map(p=>p.key);
  assert(hits.includes(expected)&&!hits.includes(excluded),lens);
}
assert.equal(api.knowledgeProfile('4pm').cells.structure.state,'open');
assert.equal(api.knowledgeProfile('midal').cells.kinetics.state,'gap');
assert.equal(api.knowledgeProfile('glucosepane').cells.spectra.state,'gap');
assert.equal(api.knowledgeProfile('glucosepane').cells.repair.state,'gap');
assert.equal(api.knowledgeProfile('k2p').cells.mechanism.state,'open');
assert.equal(api.knowledgeProfile('k2p').cells.mechanics.state,'blank');
assert.equal(api.knowledgeProfile('k2p').team.refs.length,2);
const blocks=data.glucoseDensity.blocks,basis=data.electrons.glucosepane.basis;
assert.equal(blocks.length,structures.glucosepane.atoms.length);
let electronCount=0;
for(const [atom,block] of blocks.entries()){
  assert.equal(block.length,basis.filter(([id])=>id===atom).length);
  const valence={H:1,C:4,N:5,O:6}[structures.glucosepane.atoms[atom]];
  near(valence-block.reduce((n,r,i)=>n+r[i],0),data.electrons.glucosepane.charges[atom],.00025);
  block.forEach((r,i)=>{electronCount+=r[i];r.forEach((x,j)=>near(x,block[j][i]));});
}
near(electronCount,170,.001);
const envelope=api.orbitalGrid(structures.glucosepane,data.electrons.glucosepane,'homo',.025,blocks);
assert(envelope.points.length>500&&envelope.points.every(([p,n,c])=>p.every(Number.isFinite)&&n.every(Number.isFinite)&&c[0]===87));
const scenes=api.universeScenes(0);
assert.equal(scenes.length,11);
assert(scenes.every(s=>s.time&&s.scale&&s.energy&&s.type&&s.resolution&&s.note&&(s.refs.length||s.method)&&s.refs.every(k=>refs[k])));
assert(scenes[5].scale.includes('1.328')&&scenes[5].note.includes('not glucosepane'));
const last=api.universeScenes(179)[10],cm=structures.glucosepane.modes[179].f;
near(parseFloat(last.time),1e12/(29979245800*cm),.00001);
near(parseFloat(last.energy),cm*.01196265656,.01);
console.log(profiles.length,'knowledge profiles;',api.historyEdges.length,'transformations;',scenes.length,'scales;',electronCount,'valence electrons');
const graph=api.damageGraph(),nodes=new Set(graph.nodes.map(n=>n.id));
console.log('Evidence graph:',graph.nodes.length,'nodes,',graph.edges.length,'links');
assert(graph.nodes.some(n=>n.type==='Complex'&&n.accession==='Q15109'));
assert.equal(graph.nodes.filter(n=>n.type==='Study').length,8);
assert(graph.edges.some(e=>e.from==='record:glucosepane'&&e.to==='quantum:hydration'&&e.firstYear===2017));
const hydration=data.adductBench.hydration;
assert.equal(hydration.rows.length,10);
assert.equal(hydration.rows.flatMap(row=>row[6]).length,14);
near(hydration.waterOH-hydration.rows[1][6][0][1],581.8);
near(hydration.rows[0][5]-hydration.rows[1][5],.34);
assert.equal(api.proteinCoverage().linked,8963);
assert.equal(api.proteinMatches('1ebm','all')[0][0],'O15527');
assert.equal(api.proteinMatches('ager','all')[0][0],'Q15109');
assert.equal(api.proteinMatches('','local').length,9);
assert.equal(api.proteinMatches('pep:ahdggr','all')[0][0],'P02452');
const {proteins,landmarks,siteStudies,tissues,msTissues}=data.residueIndex;
assert.equal(Object.keys(proteins).length,20414);
assert.equal(new Set(Object.values(landmarks).map(p=>p.group)).size,9);
assert.equal(tissues.length,51);
assert.equal(msTissues.length,20);
const observations=api.siteObservations(),sitesFor=f=>api.filterObservations(observations,f);
assert.equal(new Set(observations.map(r=>r.id+':'+r.n)).size,observations.length);
assert.equal(observations.length,999);
assert.equal(api.proteinMatches('','observed').length,295);
const hydroxylated=sitesFor({chem:'hydroxylation'});
assert.equal(hydroxylated.length,468);
assert.equal(new Set(hydroxylated.map(r=>r.id)).size,58);
assert.equal(sitesFor({chem:'hydroxylation',aa:'P'}).length,367);
assert.equal(sitesFor({q:'4-Hyp'}).length,274);
assert.equal(sitesFor({q:'3-Hyp'}).length,4);
assert.equal(sitesFor({q:'hydroxylproline'}).length,367);
assert.equal(sitesFor({q:'P02452 P1164',grade:'human'})[0].damage[0].record,'hyp3');
assert.equal(sitesFor({q:'P08123 P47'})[0].damage[0].record,'hyp4');
assert.equal(proteins.P02452.seq.slice(1156,1168),'GLPGPIGPPGPR');
assert.equal(sitesFor({q:'P02452 P190',chem:'hydroxylation'}).length,0);
assert(api.residueFeatures('P02452').some(f=>f.start===190&&f.record==='hyp4'&&f.grade==='annotation'));
for(const row of hydroxylated)for(const feature of row.damage){
  assert(feature.refs.length&&!['annotation','context'].includes(feature.grade));
  if(!feature.record)assert(/^Hydroxyproline(?:;|$)/.test(feature.label));
  else assert.equal(byId(feature.record).target,row.site[0]);
}
for(const id of ['hyp3','hyp4','hypox','hyl','hyl3','hyl4','hyarg','hyasp','hyasn','hyhis','hyleu'])
  near(api.peptideShifts.find(s=>s.id===id).da,15.99491461957);
for(const [id,,length] of data.humanIndex.entries){
  const {seq,rna,ms,version,hours,features=[],huvec=[]}=proteins[id];
  assert.equal(seq.length,length,id);
  assert(version>=1&&/^[ACDEFGHIKLMNPQRSTUVWY]+$/.test(seq),id);
  for(const [n,end,kind,,sources] of features){
    assert(1<=n&&n<=end&&end<=length&&sources.every(pmid=>/^\d+$/.test(pmid)),id);
    if(kind==='ptm')assert(n===end&&seq[n-1]==='K',id);
  }
  for(const [n,row] of huvec)assert(row>=4&&seq[n-1]==='K',id);
  if(ms&&rna)assert.equal(ms[0],rna[0],id);
  for(const [panel,tissueNames] of [[rna,tissues],[ms,msTissues]])if(panel){
    assert(/^ENSG\d+$/.test(panel[0]),id);
    for(const [k,[i,v]] of panel[1].entries())assert(tissueNames[i]&&v>0&&(!k||v<=panel[1][k-1][1]),id);
  }
  if(hours)assert(hours.length===4&&hours.every(p=>!p||p.length===2&&p.every(h=>h>0&&Number.isFinite(h))),id);
}
for(const f of siteStudies){
  assert(f.refs.length&&f.refs.every(k=>refs[k])&&api.siteGrades[f.grade],f.label);
  assert.equal(proteins[f.id].seq.slice(f.start-1,f.end),f.peptide||f.aa,f.id);
}
for(const [id,p] of Object.entries(landmarks))assert(api.residueFeatures(id).some(f=>f.start===p.focus),id);
assert.equal(proteins.P02511.seq.slice(90,103),'VKVLGDVIEVHGK');
assert.equal(proteins.P02489.seq.slice(163,173),'EEKPTSAPSS');
assert.equal(proteins.P02452.seq.slice(1208,1214),'AHDGGR');
assert.equal(sitesFor({chem:'glycation',grade:'human'}).filter(r=>['P02452','P08123'].includes(r.id)).length,35);
assert.equal(sitesFor({chem:'glycation',grade:'cells'}).filter(r=>proteins[r.id].huvec).length,293);
assert.equal(sitesFor({chem:'glycation'}).length,390);
assert.equal(sitesFor({chem:'glycation',partner:'ptm'}).length,56);
const retained=sitesFor({chem:'glycation',grade:'human',partner:'functional',life:'retained'});
assert.equal(retained.length,1);
const candidate=retained[0];
assert.equal(candidate.id+':'+candidate.site,'P02511:K92');
assert.equal(candidate.marks.length,1);
assert.equal(sitesFor({q:'CRYAB K92',proteinTissue:'kidney',tissue:'tongue'}).length,1);
assert.equal(sitesFor({q:'CRYAB K92',tissue:'kidney'}).length,0);
assert(candidate.marks[0].refs.includes('11369851')&&candidate.damage[0].refs.includes('25636230'));
assert(candidate.context.some(f=>f.grade==='model'&&f.refs.includes('24128140')));
assert(!sitesFor({chem:'glycation',partner:'ptm'}).some(r=>r.id==='P02489'&&r.n===166));
assert.equal(sitesFor({chem:'glycation',partner:'functional',grade:'cells'}).map(r=>r.site).sort().join(','),'K80,K92');
assert.equal(sitesFor({chem:'glycation',partner:'ptm',life:'cells',days:7}).length,43);
assert.equal(sitesFor({q:'ACO2',grade:'human'}).length,0);
assert.equal(sitesFor({q:'ACO2',grade:'model',life:'cells',cell:'Hepatocytes',days:7}).length,0);
assert.equal(sitesFor({q:'ACO2',grade:'model',life:'cells',cell:'B cells',days:7}).length,3);
assert.equal(sitesFor({q:'ALB K524',grade:'human'}).length,0);
assert.equal(sitesFor({q:'ALB K524',grade:'model'}).length,1);
assert(!observations.some(r=>r.id==='P0CG48'&&[680,682].includes(r.n)));
assert.equal(sitesFor({q:'TUBB4B K324',chem:'glycation'})[0].id,'P68371');
assert(!observations.some(r=>r.id==='P07437'&&r.n===324));
assert.equal(api.chainPosition('P02768',223),'Mature · K199');
assert.equal(api.chainPosition('P68871',2),'Mature · V1');
assert.equal(api.chainPosition('P68431',80),'Mature · K79');
assert.equal(api.chainPosition('P0CG48',650),'UBC repeat 9 · R42');
const siteExport=api.siteBundle(observations,{});
for(const {n,site,marks,damage,context,sequenceWindow,windowStart} of siteExport.sites){
  assert.equal(sequenceWindow[n-windowStart],site[0]);
  for(const f of [...damage,...marks,...context]){
    assert(f.start<=n&&n<=f.end&&f.refs.every(pmid=>siteExport.sources[pmid].url),site);
  }
}
console.log('Proteome:',Object.keys(proteins).length,'sequences;',observations.length,'observed positions;',candidate.id,candidate.site,'retained candidate');
for(const [id,{models,pairs,ref}] of Object.entries(data.complexes)){
  assert(refs[ref]&&keys.has(api.tourCases[id].record));
  const ds=models.map(m=>api.depositedDistances(id,m));
  if(id==='2L7U'){
    assert.equal(models.length,25);
    assert.equal(new Map(api.ensembleContacts(ds,4)).get('A:LYS90'),24);
    near(ds[0][0].d,2.74752,1e-5);
  }
  if(id==='1EBM')near(ds[0][0].d,2.76744,1e-5);
  if(id==='6VZX')assert(ds[0].length===3&&ds[0].every(r=>Math.abs(r.d-1.33)<.005));
  for(const [i,m] of models.entries()){
    assert(ds[i].length&&ds[i].every(p=>p.d>0&&p.d<=5));
    for(const level of [0,1,2]){
      const {a,b}=ds[i][0],scene=api.tourModel(m,level,pairs||[[a,b]]);
      assert(scene.highlights.length>=2&&scene.xyz.length===scene.atoms.length);
      assert(scene.bonds.every(([u,v])=>scene.xyz[u]&&scene.xyz[v]&&u!==v));
    }
  }
}
const unlinked=api.helixModes(0,[]),restrained=api.helixModes(1,[0]);
near(1/restrained.compliance[0]-1/unlinked.compliance[0],1,1e-7);
assert(restrained.fluctuation<unlinked.fluctuation);
const trace=data.complexes['6VZX'].models[0].trace;
for(const m of restrained.modes){
  // All nonzero modes must be orthogonal to rigid translations and rotations.
  for(const a of [0,1,2]){
    const b=(a+1)%3;
    near(m.vectors.reduce((sum,v)=>sum+v[a],0),0,1e-7);
    near(m.vectors.reduce((sum,v,i)=>sum+v[a]*trace[i][1+b]-v[b]*trace[i][1+a],0),0,1e-5);
  }
}
const ranks=api.descriptorRanks(1);
assert.equal(ranks.points.length,20);
near(ranks.rho,.44076724,1e-7);
assert.equal(ranks.points.find(p=>p.name==='Gln').x,19.5);
assert(!ranks.points.some(p=>p.name==='CEL'));
near(api.protonatedFraction(7.7,7.7),.5);
for(const [id,molecule] of Object.entries(structures)){
  const deck=api.adductDeck(id,true).trim().split('\n');
  assert(deck[1].includes('CPCM(Water)')&&deck[2]==='* xyz 0 1'&&deck.at(-1)==='*');
  assert.equal(deck.slice(3,-1).map(s=>s.split(' ')[0]).join(''),molecule.atoms.join(''));
}
for(const r of data.scheckData.dial.rows)near(r.slice(3).reduce((s,[v])=>s+v,0),100,.11);
assert.equal(nodes.size,graph.nodes.length);
for(const k of keys)assert(nodes.has('record:'+k));
for(const ref of Object.keys(refs))assert(nodes.has('paper:'+ref));
for(const e of graph.edges){
  assert(nodes.has(e.from)&&nodes.has(e.to)&&e.sources.length&&e.sources.every(k=>refs[k]),JSON.stringify(e));
  assert.equal(e.firstYear,Math.min(...e.sources.map(k=>parseInt(refs[k].year))));
}
const earlier=api.graphSlice(graph,2005);
assert(earlier.visible.length<graph.edges.length);
assert(earlier.visible.every(e=>e.sources.length&&e.sources.every(k=>+refs[k].year<=2005)));
assert(earlier.coverage.has('record:glucosepane')&&!earlier.coverage.has('record:midal'));
for(const [i,row] of api.releaseWindow(0).entries()){
  near(row.remaining,1);near(api.releaseWindow(row.halfSeconds/3600)[i].remaining,.5);
}
const points=api.similarityPoints('lysine','glucosepane',2);
assert.equal(points.length,Object.keys(structures).length);
assert(points.every(p=>p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1));
near(points.find(p=>p.id==='lysine').x,1);
near(points.find(p=>p.id==='glucosepane').x,points.find(p=>p.id==='lysine').y);
const reordered={atoms:[...m.atoms].reverse(),bonds:m.bonds.map(([i,j,b])=>[3-j,3-i,b])};
near(api.sharedEnvironments(api.localFingerprint(m,2),api.localFingerprint(reordered,2)),1);
for(const [id,p] of Object.entries(data.pockets)){
  const [acc,positions]=api.proteinAccessions[id];
  const letters={CYS:'C',HIS:'H',LYS:'K',MET:'M',ARG:'R',GLN:'Q',VAL:'V'};
  for(const s of p.sites)assert.equal(proteins[acc].seq[positions[s.seq]-1],letters[s.res],`${id} ${s.seq}`);
}
for(const [id,p] of Object.entries(data.collagen)){
  const g=api.traceNetwork(api.parseCoordinates(p.coordinates));
  assert.equal(g.rows.length,89);assert.equal(g.edges.filter(e=>e[2]===1).length,86);
  const base=api.springAnalysis(89,g.edges);
  assert.equal(base.components,1);
  const [i,j,k]=g.labels.flatMap((name,index)=>/LYS|ARG/.test(name)?[index]:[]);
  const after=api.springAnalysis(89,g.edges.concat([[i,j,1]]));
  near(1/after.compliance(i,j)-1/base.compliance(i,j),1,1e-7);
  if(id==='1QSU'){
    near(api.geometryScreen(g,i,j,'gola',12).distance,9.32858,.00001);
    assert.equal(api.geometryScreen(g,i,k,'gola',12).distance,null);
    assert.match(api.geometryScreen(g,i,j,'midal',12).status,/do not match/);
  }
}
const cif=['data_example','loop_',...'group_PDB type_symbol label_atom_id label_alt_id label_comp_id label_asym_id label_seq_id Cartn_x Cartn_y Cartn_z B_iso_or_equiv pdbx_PDB_model_num'.split(' ').map(k=>'_atom_site.'+k),
  ...Array.from({length:14},(_,i)=>`ATOM C CA . GLY A ${i+1} ${3.8*i} 1 2 93.5 1`),'#'].join('\n');
const predicted=api.parseCoordinates(cif,true);
assert.equal(predicted.rows[0].plddt,93.5);
assert.equal(api.traceNetwork(predicted,2).edges.filter(e=>e[2]===1).length,11);
assert.throws(()=>api.parseCoordinates(cif.replace('93.5','101'),true),/pLDDT/);
assert.throws(()=>api.parseCoordinates(cif.replace('GLY A','GLY <'),true),/identifier/);
for(const id of [...Object.keys(api.twinSystems),'hne']){
  const s=api.twinPreset(id),trace=api.carrierTrace(s);
  assert(trace.highlights.every((i,j)=>trace.labels[i]===s.sites[j][0]));
  for(let i=0;i<30;i++){
    const h=api.twinHistory(s,i),birth=api.replayState(s,h,0),end=api.replayState(s,h,h.events.length+1);
    assert(birth.state.every(k=>!k)&&birth.at===h.born);
    assert.deepEqual(end.state,h.state);
    assert(end.since.every((t,j)=>h.state[j]?t>=h.born&&t<=s.time:t===null));
  }
}
const hne=api.twinPreset('hne');
const exposure=1e-6*3600*hne.on*(hne.change+(hne.time-hne.change)*hne.factor);
api.hneExpected(hne).forEach((p,i)=>near(p,1-Math.exp(-exposure*hne.estimates[i].k2)));
const turnover={...hne,half:6,off:.05,count:30000},sampled=api.twinPopulation(turnover);
api.hneExpected(turnover).forEach((p,i)=>near(p,sampled.sites[i][1]/turnover.count,.012));
for(const id of Object.keys(api.twinSystems)){
  const s=api.twinPreset(id),p=api.twinPopulation(s);
  const labels=id==='1QSU'?api.parseCoordinates(data.collagen[id].coordinates).rows.map(r=>r.key):
    data.pockets[id].trace.map(([n,res])=>data.pockets[id].chain+':'+res+n);
  for(const [site,a,b] of s.sites){
    assert(labels.includes(site)&&keys.has(a));
    if(b)assert(api.historyEdges.some(e=>e.from===a&&e.to===b));
  }
  assert.equal(p.forms.reduce((n,[,count])=>n+count,0),s.count);
  assert.equal(p.bins.reduce((x,y)=>x+y),s.count);
  assert.deepEqual(api.twinHistory(s,17),api.twinHistory(s,17));
  assert.equal(api.twinPopulation({...s,on:0}).marked,0);
  assert.equal(api.twinPopulation({...s,next:0}).later,0);
}
// A single reversible mark with renewal has the analytic two-epoch solution.
const simple={...api.twinPreset('1AO6'),sites:[['A:LYS199','schiff']],count:30000};
const population=api.twinPopulation(simple);
const analytic=api.ageScenario(simple.time,0,simple.change,simple.factor,simple.on,simple.off,simple.half);
near(population.marked,analytic.modified,.012);near(population.meanAge,analytic.mean,.45);
const scan={mass:144.042259,tol:.005,c:0,site:'',kind:'',peaks:[],compare:api.referenceComparison('ddo,4,1.2\nhmg,4.4,',[4.1,1.21],[.2,.01])};
const all=api.ambiguitySearch(scan);
assert.equal(all.hits.length,4);assert.equal(all.remaining,3);assert.equal(all.untested,2);
assert.equal(api.ambiguitySearch({...scan,site:'R',kind:'Residue bridge'}).hits[0].id,'midal');
const pair=api.ambiguitySearch({...scan,site:'K'}).hits;
assert.equal(pair.length,2);
assert.equal(api.separationAudit(all.hits,[.2,.01]).length,6);
assert.deepEqual([...api.separationAudit(pair,[.2,.01])[0].disjoint],[false,null]);
assert.match(api.discriminate(...pair,[.2,.01])[3][1],/Overlapping/);
assert.match(api.discriminate(...pair,[.19,.01])[3][1],/Disjoint/);
assert.match(api.discriminate(...pair,[.19,.01])[4][1],/needed/);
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
