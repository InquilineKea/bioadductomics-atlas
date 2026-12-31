import math,json,pathlib,hashlib,re,urllib.request
import numpy as np
root=pathlib.Path(__file__).resolve().parent
# label, pdb, proximal chain, distal chain, Lys site; offset only for continuous M1 chain
specs=[
 ('K6 free','2XK5','A','B',6,0,1,'Distal Gly76 is unmodeled; the junction cannot be measured here.'),
 ('K6 · TAB2 NZF bound','7E62','B','A',6,0,1,'Receptor-bound geometry; TAB2 is omitted from display.'),
 ('K11','3NOB','E','F',11,0,1,'One of the two explicitly linked pairs in this asymmetric unit.'),
 ('K27 · RDC model 1','5UJN','B','A',27,0,1,'RDC ensemble model, not an independent time sample.'),
 ('K27 · RDC model 2','5UJN','B','A',27,0,2,'Second coordinate model in the deposition, not chronological motion.'),
 ('K29','4S22','A','B',29,0,1,'One of two explicitly linked pairs in this asymmetric unit.'),
 ('K33 · TRABID NZF1 bound','5AF6','A','B',33,0,1,'Receptor-bound geometry; TRABID omitted. Deposited coordinates show the joined atoms, without an explicit LINK line.'),
 ('K48','1AAR','B','A',48,0,1,'Bovine ubiquitin, compact crystal snapshot, not the whole solution ensemble.'),
 ('K63 free','2JF5','A','B',63,0,1,'Both joining atoms modeled without a specific LINK line.'),
 ('K63 · Fab bound','3DVN','X','Y',63,0,1,'One antibody-bound pair; Fab omitted.'),
 ('M1 linear','2W9N','A','A',1,76,1,'Continuous peptide backbone, Gly76 C to Met77 N; not a lysine isopeptide. Proximal residue numbers shifted by 76 in PDB.')
]
def fetch(p):
 f=root/(p+'.pdb')
 if not f.exists():urllib.request.urlretrieve('https://files.rcsb.org/download/'+p+'.pdb',f)
 return f.read_bytes()
def parse(raw,model):
 a={}; active=True; wanted=model; has_models=False
 for l in raw.decode().splitlines():
  if l.startswith('MODEL'):
   has_models=True;active=int(l[10:14])==wanted
  elif l.startswith('ENDMDL'):active=False
  elif active and l.startswith(('ATOM  ','HETATM')) and l[17:20] not in ('HOH','DOD'):
   if l[76:78].strip()=='H':continue
   try:
    k=(l[21],int(l[22:26]),l[12:16].strip())
    xyz=[float(l[i:i+8]) for i in (30,38,46)]; occ=float(l[54:60])
   except ValueError:continue
   if not k in a or occ>a[k]['occ']:
    a[k]={'xyz':xyz,'occ':occ,'alt':l[16].strip(),'res':l[17:20],'elem':l[76:78].strip()}
 assert a
 return a
data=[]
for label,p,prox,distal,site,offset,model,note in specs:
 raw=fetch(p);a=parse(raw,model);txt=raw.decode()
 def pick(ch,i,atom):return a.get((ch,i,atom))
 def coords(ch,offset):return [[i,*v['xyz']] for i in range(1,77) if (v:=pick(ch,i+offset,'CA'))]
 P=coords(prox,offset);D=coords(distal,0)
 assert len(P)>65 and len(D)>65,(p,len(P),len(D))
 pn='N' if site==1 else 'NZ'
 atom1=pick(prox,site+offset,pn);atom2=pick(distal,76,'C')
 source=[]
 for l in txt.splitlines():
  if l.startswith('LINK'):
   x=(l[21],int(l[22:26]),l[12:16].strip());y=(l[51],int(l[52:56]),l[42:46].strip())
   if {x,y}=={(prox,site+offset,pn),(distal,76,'C')}:source.append(l.strip())
 bond=None if atom1 is None or atom2 is None else math.dist(atom1['xyz'],atom2['xyz'])
 if bond is not None:assert 1.1<bond<1.6,(label,bond)
 status='missing atom' if bond is None else ('deposited LINK' if source else ('continuous peptide' if site==1 else 'primary-identified linkage, no explicit LINK'))
 # local neighborhood atoms from both endpoints, actual coordinates
 local=[]
 for role,ch,i,n in [('P',prox,site+offset,site),('D',distal,76,76)]:
  for (cc,rr,an),v in a.items():
   if cc==ch and rr==i:local.append([role,n,an,v['elem'],*v['xyz']])
 resolution=re.search(r'REMARK   2 RESOLUTION\.\s+([\d.]+) ANGSTROMS',txt)
 # Both sets aligned to same proximal C-alpha coordinates (positions 1-70) for comparability.
 data.append({'label':label,'type':'M1' if site==1 else 'K'+str(site),'pdb':p,'model':model,'note':note,'method':'RDC / NMR-derived models' if p=='5UJN' else 'X-ray','resolution':float(resolution.group(1)) if resolution else None,'chains':[prox,distal],'site':site,'offset':offset,'status':status,'link':source,'bond':bond,'P':P,'D':D,'local':local,'sha256':hashlib.sha256(raw).hexdigest()})
ref=next(s for s in data if s['label']=='K48')
for s in data:
 p={i:xyz for i,*xyz in s['P']};q={i:xyz for i,*xyz in ref['P']}
 k=sorted(set(p)&set(q)&set(range(1,71)));X=np.array([p[i] for i in k]);Y=np.array([q[i] for i in k])
 x0,y0=X.mean(0),Y.mean(0);U,S,V=np.linalg.svd((X-x0).T@(Y-y0));R=U@V
 if np.linalg.det(R)<0:U[:,-1]*=-1;R=U@V
 b=y0-x0@R
 def move(x):return [round(float(v),3) for v in np.array(x)@R+b]
 # Use same fixed core positions 1–70 for centroid stats, excluding tail variation.
 P=np.array([xyz for i,*xyz in s['P'] if 1<=i<=70]);D=np.array([xyz for i,*xyz in s['D'] if 1<=i<=70])
 s['centroid']=round(float(np.linalg.norm(P.mean(0)-D.mean(0))),3)
 s['alignRMSD']=round(float(np.sqrt(np.mean(np.sum((X@R+b-Y)**2,axis=1)))),4)
 s['P']=[[i,*move(x)] for i,*x in s['P']];s['D']=[[i,*move(x)] for i,*x in s['D']]
 s['local']=[[role,i,n,e,*move(x)] for role,i,n,e,*x in s['local']]
 if s['bond'] is not None:
  x=next(a[4:] for a in s['local'] if a[:3]==['P',s['site'],'N' if s['site']==1 else 'NZ'])
  y=next(a[4:] for a in s['local'] if a[:3]==['D',76,'C'])
  assert abs(math.dist(x,y)-s['bond'])<.002
  s['bond']=round(s['bond'],3)
 print(s['label'],s['pdb'],s['status'],s['bond'],s['centroid'],s['alignRMSD'],len(s['P']),len(s['D']))
(root/'ubiquitin-topology-data.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
