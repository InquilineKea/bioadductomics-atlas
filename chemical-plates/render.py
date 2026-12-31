"""Render the explicit local motif SMILES in manifest.json with RDKit."""
import json
from pathlib import Path
from rdkit import Chem
from rdkit.Chem import rdDepictor
from rdkit.Chem.Draw import rdMolDraw2D
p=Path(__file__).parent
for key,record in json.loads((p/'manifest.json').read_text()).items():
    m=Chem.MolFromSmiles(record['smiles'])
    if m is None: raise ValueError(key)
    rdDepictor.Compute2DCoords(m)
    dr=rdMolDraw2D.MolDraw2DSVG(520,230)
    o=dr.drawOptions();o.bondLineWidth=2.8;o.padding=.10;o.minFontSize=20;o.maxFontSize=34;o.clearBackground=False
    o.updateAtomPalette({16:(.57,.39,.02),15:(.68,.27,.06),7:(.08,.23,.74),8:(.78,.08,.11),34:(.57,.27,.17)})
    for a in m.GetAtoms():
        if a.GetAtomicNum()==0:
            o.atomLabels[a.GetIdx()]='R'+str(a.GetAtomMapNum() or '')
            a.SetAtomMapNum(0)
    dr.DrawMolecule(m);dr.FinishDrawing()
    (p/(key+'.svg')).write_text(dr.GetDrawingText())
