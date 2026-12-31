#!/usr/bin/env python3
"""Deterministic descriptors of illustrated molecular-reference graphs only.

Run from anywhere with RDKit installed: python compute-structure-descriptors.py
Never computes values for local R-group plates or unassigned product structures.
"""
from collections import defaultdict
from pathlib import Path
import json
from rdkit import Chem, rdBase
from rdkit.Chem import rdMolDescriptors, Lipinski
ROOT=Path(__file__).resolve().parent
def read(name):
    return json.loads((ROOT/name).read_text(encoding="utf-8"))
def derive(data, source_examples, lipid_examples):
    examples=defaultdict(list)
    for item in source_examples:
        dep=item.get("depiction") or {}
        for ex in dep.get("examples",[]):
            if dep.get("path") and ex.get("smiles"):
                examples[dep["path"]].append((ex["smiles"],ex.get("formula"),"deleteriome-metabolites.json#"+item["id"]))
    for item in lipid_examples:
        if item.get("image") and item.get("smiles"):
            examples[item["image"]].append((item["smiles"],item.get("formula"),"lipidation-structures/manifest.json#"+item["id"]))
    derived={}
    skipped=[]
    for record in data:
        model=record.get("model")
        if not model:
            continue
        smi=model.get("smiles")
        declared=model.get("formula")
        graph_source="visual-catalogue-data.json#"+record["id"]
        if not smi:
            candidates=examples.get(model.get("path"),[])
            unique={x[0] for x in candidates}
            if len(unique)!=1:
                skipped.append({"id":record["id"],"reason":"No uniquely attributable depicted reference SMILES"})
                continue
            smi,declared,graph_source=candidates[0]
        try:
            mol=Chem.MolFromSmiles(smi)
            if mol is None or any(a.GetAtomicNum()==0 for a in mol.GetAtoms()):
                raise ValueError("Invalid graph or attachment placeholder")
            formula=rdMolDescriptors.CalcMolFormula(mol)
            derived[record["id"]]={
                "path":model["path"],"smiles":smi,"graphSource":graph_source,
                "formula":formula,"exactMassDa":round(rdMolDescriptors.CalcExactMolWt(mol),6),
                "formalCharge":sum(a.GetFormalCharge() for a in mol.GetAtoms()),
                "heavyAtoms":mol.GetNumHeavyAtoms(),"rings":rdMolDescriptors.CalcNumRings(mol),
                "hBondDonors":Lipinski.NumHDonors(mol),"hBondAcceptors":Lipinski.NumHAcceptors(mol),
                "scope":model.get("relationship","Reference graph only"),
                "formulaMatchesDeclared":None if not declared else formula==declared
            }
        except Exception as ex:
            skipped.append({"id":record["id"],"reason":str(ex)})
    return derived,skipped
def main():
    records,skipped=derive(read("visual-catalogue-data.json"),read("deleteriome-metabolites.json"),read("lipidation-structures/manifest.json")["records"])
    out={"schema":"adductome-reference-descriptors/1","method":{"tool":"RDKit "+rdBase.rdkitVersion,"graph":"SMILES as depicted in the cited reference or uniquely path-matched original depiction manifest.","mass":"Monoisotopic exact mass of the depicted graph, in Da. For charged graphs this is the mass of that charge state; not m/z, adduct added mass or change in protein mass.","hBond":"RDKit Lipinski H-bond acceptor/donor counts; graph-based conventions, not experimental or protein-context properties.","rings":"RDKit CalcNumRings; graph descriptor, not a physical conformational mode.","limit":"Isolated reference graphs only, including explicitly marked analogues. Protonation, salt, stereochemistry and tautomer choices may differ in biology. No descriptors for unresolved R-group plates. No predicted reactivity, pharmacology or damage severity."},"records":records,"skipped":skipped}
    (ROOT/"structure-descriptors.json").write_text(json.dumps(out,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    print(json.dumps({"graphs":len(records),"skipped":skipped,"declaredFormulaMismatches":[k for k,v in records.items() if v["formulaMatchesDeclared"] is False]},indent=2))
if __name__=="__main__":main()
