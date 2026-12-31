#!/usr/bin/env python3
"""Regenerate archived MMFF-style XYZ/SDF starting structures; no Rowan API is called."""
import json, pathlib, math, sys, importlib.util, concurrent.futures as cf, hashlib, zipfile
from rdkit import Chem,rdBase
from rdkit.Chem import AllChem,rdMolTransforms as T
HERE=pathlib.Path(__file__).resolve().parent
ROOT=pathlib.Path(sys.argv[1]).resolve() if len(sys.argv)>1 else HERE/"rowan-launch-regenerated"
ROOT.mkdir(parents=True,exist_ok=True)
SOURCE=HERE/"adduct-torsion-scan.py"
# Atom ordering, chiral SMILES, RDKit embedding policy match the archived generator.
spec=importlib.util.spec_from_file_location("scan",SOURCE); scan=importlib.util.module_from_spec(spec);spec.loader.exec_module(scan)
plan=json.loads((HERE/"rowan-torsion-benchmark.json").read_text())
folder=ROOT/"launch"; folder.mkdir(exist_ok=True)
def wrap(x): return (x+180)%360-180
def generate(job):
    model,cells=job; name,state=model["name"],model["state"]
    mol=Chem.AddHs(Chem.MolFromSmiles(scan.fragment(model["sequence"],state)))
    assert Chem.GetFormalCharge(mol)==model["netCharge"] and mol.GetNumAtoms()==model["atomCountWithH"]
    assert Chem.MolToSmiles(Chem.RemoveHs(mol))==model["mappedSmiles"]
    maps={a.GetAtomMapNum():a.GetIdx() for a in mol.GetAtoms() if a.GetAtomMapNum()}
    ph=[maps[i] for i in [1,2,3,4]]; ps=[maps[i] for i in [2,3,4,5]]
    p=AllChem.MMFFGetMoleculeProperties(mol,mmffVariant="MMFF94s");assert p
    p.SetMMFFDielectricConstant(4.0);p.SetMMFFDielectricModel(1)
    ep=AllChem.ETKDGv3();ep.randomSeed=210001;ep.numThreads=1;ep.enforceChirality=True;ep.pruneRmsThresh=-1
    ids=list(AllChem.EmbedMultipleConfs(mol,numConfs=4,params=ep)); assert len(ids)>=2
    ranks=[]
    for cid in ids:
        f=AllChem.MMFFGetMoleculeForceField(mol,p,confId=cid);f.Minimize(maxIts=250);ranks.append((f.CalcEnergy(),cid))
    seeds=[cid for e,cid in sorted(ranks)[:2]]
    rows=[]
    for cell in cells:
        for ix,seed in enumerate(seeds,1):
            m=Chem.Mol(mol);m.RemoveAllConformers();cid=m.AddConformer(Chem.Conformer(mol.GetConformer(seed)),assignId=True);conf=m.GetConformer(cid)
            phi,psi=cell["phi"],cell["psi"]
            T.SetDihedralDeg(conf,*ph,float(phi));T.SetDihedralDeg(conf,*ps,float(psi))
            f=AllChem.MMFFGetMoleculeForceField(m,p,confId=cid)
            for atoms,angle in ((ph,phi),(ps,psi)):f.MMFFAddTorsionConstraint(*atoms,False,angle-.5,angle+.5,100.0)
            f.Initialize(); status=f.Minimize(maxIts=350,forceTol=1e-3,energyTol=1e-6)
            if status: status=f.Minimize(maxIts=1200,forceTol=1e-3,energyTol=1e-6)
            angles=[T.GetDihedralDeg(conf,*ph),T.GetDihedralDeg(conf,*ps)]
            error=max(abs(wrap(x-y)) for x,y in zip(angles,[phi,psi]))
            e=AllChem.MMFFGetMoleculeForceField(m,p,confId=cid).CalcEnergy()
            coords=conf.GetPositions();assert all(math.isfinite(float(v)) for xyz in coords for v in xyz)
            # Limit sanity: no gross nonbonded overlaps, no wildly distorted covalent bonds, no chiral-center inversion.
            near=1e9
            for a in range(m.GetNumAtoms()):
                for b in range(a):
                    if m.GetBondBetweenAtoms(a,b):continue
                    near=min(near,math.dist(coords[a],coords[b]))
            bonds=[math.dist(coords[b.GetBeginAtomIdx()],coords[b.GetEndAtomIdx()]) for b in m.GetBonds()]
            geom=Chem.Mol(m)
            Chem.AssignAtomChiralTagsFromStructure(geom,confId=cid,replaceExistingTags=True)
            expected={a.GetIdx():a.GetChiralTag() for a in m.GetAtoms() if a.GetChiralTag()!=Chem.ChiralType.CHI_UNSPECIFIED}
            stereo=all(geom.GetAtomWithIdx(i).GetChiralTag()==t for i,t in expected.items())
            sanity=bool(near>=.6 and max(bonds)<=2.6 and min(bonds)>=.7 and stereo)
            eligible=error<=2 and math.isfinite(e) and sanity
            # A valid initial coordinate can be used for constrained quantum relaxation even if MMFF had not converged.
            # Keep explicit eligibility and optimizer status; report separately.
            stem=f"{name}-{state}_phi{phi:+d}_psi{psi:+d}_start{ix}"
            xyz=f"{m.GetNumAtoms()}\n{stem}; q={model['netCharge']}; multiplicity=1; phi={phi}; psi={psi}; MMFF converged={status==0}; angle error={error:.4f}; sanity={sanity}\n"
            xyz+="".join(f"{atom.GetSymbol()} {v[0]:.9f} {v[1]:.9f} {v[2]:.9f}\n" for atom,v in zip(m.GetAtoms(),coords))
            (folder/(stem+".xyz")).write_text(xyz)
            m.SetProp("_Name",stem)
            for key,value in {"charge":model["netCharge"],"multiplicity":1,"phi_target_deg":phi,"psi_target_deg":psi,"rowan_phi_indices_1based":",".join(str(i+1) for i in ph),"rowan_psi_indices_1based":",".join(str(i+1) for i in ps),"mmff_converged":status==0,"sanity":sanity}.items():m.SetProp(key,str(value))
            w=Chem.SDWriter(str(folder/(stem+".sdf")));w.write(m,confId=cid);w.close()
            rows.append({"cellId":cell["id"],"phase":cell["phase"],"model":name,"state":state,"phi":phi,"psi":psi,"start":ix,"sourceConformerId":int(seed),"xyz":"launch/"+stem+".xyz","sdf":"launch/"+stem+".sdf","charge":model["netCharge"],"multiplicity":1,"rowanPhiIndices1based":[i+1 for i in ph],"rowanPsiIndices1based":[i+1 for i in ps],"actualAnglesDeg":[round(x,5) for x in angles],"angleErrorDeg":round(error,5),"mmffConverged":status==0,"mmffEnergyKcalMol":round(e,7),"minimumNonbondedDistanceA":round(near,5),"minimumBondDistanceA":round(min(bonds),5),"maximumBondDistanceA":round(max(bonds),5),"stereoMatchesInput":stereo,"geometrySanityPass":sanity,"eligibleForReview":bool(eligible),"xyzSha256":hashlib.sha256(xyz.encode()).hexdigest()})
    return rows
if __name__=="__main__":
    jobs=[(m,[c for c in plan["uniqueCells"] if c["name"]==m["name"] and c["state"]==m["state"]]) for m in plan["models"]]
    rows=[]
    with cf.ProcessPoolExecutor(max_workers=4) as pool:
        for r in pool.map(generate,jobs):rows.extend(r);print("completed",len(rows),flush=True)
    plan["launchStructures"]=rows
    plan["launchProvenance"]={"rdkitVersion":rdBase.rdkitVersion,"source":"regenerated from archived fragment builder using 210001 ETKDGv3 seed, two low-energy prescreen conformers, constrained MMFF94s 350 then at most 1200 extra minimizer steps, not saved historical XYZ or quantum outputs. Geometry sanity screened for finite coordinates, stereochemistry and coarse contact/bond sanity. Final Rowan electronic-structure validation still necessary.","sourceScanSHA256":hashlib.sha256(SOURCE.read_bytes()).hexdigest()}
    plan["counts"].update({"xyzAndSdfPairs":len(rows),"eligibleForReview":sum(r["eligibleForReview"] for r in rows),"mmffConverged":sum(r["mmffConverged"] for r in rows),"geometrySanityPass":sum(r["geometrySanityPass"] for r in rows)})
    (ROOT/"rowan-torsion-benchmark.json").write_text(json.dumps(plan,indent=2)+"\n")
    print(plan["counts"],flush=True)
    with zipfile.ZipFile(ROOT/"rowan-torsion-launch.zip","w",compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        z.write(ROOT/"rowan-torsion-benchmark.json","rowan-torsion-benchmark.json")
        for p in sorted(folder.iterdir()):z.write(p,"launch/"+p.name)
