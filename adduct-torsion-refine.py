import os,math,time,json,pathlib,concurrent.futures as cf
from rdkit import Chem, rdBase
from rdkit.Chem import AllChem,rdMolTransforms as T
from rdkit import RDLogger
RDLogger.DisableLog('rdApp.*')
OUT=pathlib.Path(__file__).parent
S={'K':'CCCC[NH3+]','C':'CS','W':'Cc1c[nH]c2ccccc12','S':'CO','T':'[C@H](O)C','E':'CCC(=O)[O-]','F':'Cc1ccccc1','A':'C','Q':'CCC(=O)N'}
MOD={'SNO':'CSN=O','sulfinate':'CS(=O)[O-]','SSG':'CSSC[C@H](NC(=O)CC[C@H]([NH3+])C(=O)[O-])C(=O)NCC(=O)[O-]','CML':'CCCC[NH2+]CC(=O)[O-]','carbamyl':'CCCCNC(=O)N','CEL_R':'CCCC[NH2+][C@H](C)C(=O)[O-]','CEL_S':'CCCC[NH2+][C@@H](C)C(=O)[O-]'}
# Each fragment is acetylated at N terminus and methylamidated at C terminus.
# Mapped atoms 1–5 form Cprev-N-CA-C-Nnext, the two central backbone torsions.
def fragment(seq,mod):
 a,b,c=seq
 first='N[C@@H]('+S[a]+')[C:1](=O)'
 central='[NH:2][C@@H:3]('+MOD.get(mod,S[b])+')[C:4](=O)'
 last='[N:5]1[C@@H](CCC1)C(=O)' if c=='P' else '[NH:5][C@@H]('+S[c]+')C(=O)'
 return 'CC(=O)'+first+central+last+'NC'
CASES=[('myoglobin','KCW','native'),('myoglobin','KCW','SNO'),('gapc1','SCT','native'),('gapc1','SCT','sulfinate'),('gapc1','SCT','SSG'),('albumin286','EKS','native'),('albumin286','EKS','CML'),('albumin286','EKS','carbamyl'),('albumin378','FKP','native'),('albumin378','FKP','CEL_R'),('albumin378','FKP','CEL_S')]
GRID=list(range(-165,180,30))
def wrap(x):return (x+180)%360-180
def scan(case):
 start=time.time(); name,seq,mod=case;sm=fragment(seq,mod); mol=Chem.AddHs(Chem.MolFromSmiles(sm)); maps={a.GetAtomMapNum():a.GetIdx() for a in mol.GetAtoms() if a.GetAtomMapNum()}; ph=[maps[i] for i in [1,2,3,4]]; ps=[maps[i] for i in [2,3,4,5]]
 p=AllChem.MMFFGetMoleculeProperties(mol,mmffVariant='MMFF94s');assert p is not None
 p.SetMMFFDielectricConstant(4.0); p.SetMMFFDielectricModel(1)
 ep=AllChem.ETKDGv3();ep.randomSeed=210001;ep.numThreads=1;ep.enforceChirality=True;ep.pruneRmsThresh=-1
 ids=list(AllChem.EmbedMultipleConfs(mol,numConfs=4,params=ep)); assert len(ids)>=2
 # Prescreen conformers to choose 2 low-energy distinct seeds. Both used per grid cell.
 seedens=[]
 for cid in ids:
  f=AllChem.MMFFGetMoleculeForceField(mol,p,confId=cid);f.Minimize(maxIts=250);seedens.append((f.CalcEnergy(),cid))
 chosen=[cid for e,cid in sorted(seedens)[:2]]
 seeds=[Chem.Conformer(mol.GetConformer(cid)) for cid in chosen]; rows=[]
 existing=OUT/(name+'-'+mod+'.json'); old={(r['phi'],r['psi']):r for r in json.loads(existing.read_text())['grid']} if existing.exists() else {}
 for phi in GRID:
  for psi in GRID:
   prior=old.get((phi,psi))
   if prior and prior['energy'] is not None:
    rows.append(prior); continue
   candidates=[]
   for seed in seeds:
    m=Chem.Mol(mol);m.RemoveAllConformers();cid=m.AddConformer(seed,assignId=True);conf=m.GetConformer(cid)
    try:
     T.SetDihedralDeg(conf,*ph,float(phi));T.SetDihedralDeg(conf,*ps,float(psi))
     f=AllChem.MMFFGetMoleculeForceField(m,p,confId=cid)
     for atoms,angle in [(ph,phi),(ps,psi)]:f.MMFFAddTorsionConstraint(*atoms,False,angle-.5,angle+.5,100.0)
     f.Initialize(); status=f.Minimize(maxIts=1200,forceTol=1e-3,energyTol=1e-6)
     out=[T.GetDihedralDeg(conf,*ph),T.GetDihedralDeg(conf,*ps)]
     err=max(abs(wrap(out[0]-phi)),abs(wrap(out[1]-psi)))
     # Unrestrained energy at constrained-relaxed coordinates, not including driving penalty.
     e=AllChem.MMFFGetMoleculeForceField(m,p,confId=cid).CalcEnergy()
     if math.isfinite(e) and err<=2.0: candidates.append((status,e,err,out))
    except (ValueError,RuntimeError):pass
   good=[x for x in candidates if x[0]==0]
   best=min(good,key=lambda c:c[1]) if good else None
   rows.append({'phi':phi,'psi':psi,'energy':round(best[1],6) if best else None,'error':round(best[2],4) if best else None,'actual':list(map(lambda v:round(v,4),best[3])) if best else None,'convergedStarts':len(good),'validStarts':len(candidates),'energySpread':round(max(x[1] for x in good)-min(x[1] for x in good),5) if len(good)>1 else None})
 es=[r['energy'] for r in rows if r['energy'] is not None];minimum=min(es) if es else None
 for r in rows:r['relative']=round(r['energy']-minimum,5) if r['energy'] is not None else None
 result={'name':name,'sequence':seq,'state':mod,'smiles':Chem.MolToSmiles(Chem.RemoveHs(mol)),'charge':Chem.GetFormalCharge(mol),'atomCount':mol.GetNumAtoms(),'forceField':'MMFF94s constant dielectric 4','seedConformerEnergies':[round(e,3) for e,i in sorted(seedens)],'chosenSeeds':chosen,'grid':rows,'convergedCells':len(es),'minimum':minimum,'seconds':round(time.time()-start,1)}
 (OUT/(name+'-'+mod+'.json')).write_text(json.dumps(result,separators=(',',':')))
 return name,mod,len(es),result['seconds']
if __name__=='__main__':
 with cf.ProcessPoolExecutor(max_workers=7) as pool:
  for f in cf.as_completed([pool.submit(scan,c) for c in CASES]):
   try:print(f.result(),flush=True)
   except Exception as e:print('ERROR',repr(e),flush=True)
