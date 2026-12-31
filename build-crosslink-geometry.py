import json,math,pathlib,hashlib,re,numpy as np
root=pathlib.Path(__file__).resolve().parent
# Run with Python and NumPy; fetch public original PDB files if absent.
import urllib.request
for entry in ['1LI1','6ZWJ','6ZWF','7B0L','6OE7','6NUA','8D2M','1TRZ','3LPV','1A2E','1FHZ','1VAS','1A31']:
 p=root/(entry+'.pdb')
 if not p.exists(): p.write_bytes(urllib.request.urlopen('https://files.rcsb.org/download/'+entry+'.pdb',timeout=45).read())
def parse(p):
 s=(root/(p+'.pdb')).read_text(); atoms=[]
 for l in s.splitlines():
  if l.startswith(('ATOM  ','HETATM')):
   try:
    a={'atom':l[12:16].strip(),'alt':l[16].strip(),'res':l[17:20].strip(),'chain':l[21].strip(),'seq':int(l[22:26]),'ins':l[26].strip(),'xyz':[float(l[i:i+8]) for i in (30,38,46)],'occ':float(l[54:60]),'elem':l[76:78].strip()}
   except:continue
   atoms.append(a)
 return s,atoms
raw={p:parse(p) for p in ['1LI1','6ZWJ','6ZWF','7B0L','6OE7','6NUA','8D2M','1TRZ','3LPV','1A2E','1FHZ','1VAS','1A31']}
def atom(p,ch,seq,an,alt=''):
 m=[a for a in raw[p][1] if a['chain']==ch and a['seq']==seq and a['atom']==an and not a['ins'] and a['alt']==alt]
 if not m and alt:m=[a for a in raw[p][1] if a['chain']==ch and a['seq']==seq and a['atom']==an and not a['ins'] and not a['alt']]
 if len(m)!=1:raise Exception((p,ch,seq,an,alt,len(m)))
 return m[0]
def trace(p):
 a=raw[p][1];d={}
 for x in a:
  if x['atom'] not in ('CA','P') or x['elem'] not in ('C','P') or x['res'] in ('PO4','ACT','GOL','SO4','ATP','ADP'):continue
  key=(x['chain'],x['seq'],x['ins'],x['atom']); old=d.get(key)
  if old is None or x['occ']>old['occ']:d[key]=x
 return list(d.values())
def align(moving,fixed):
 a={(x['seq'],x['atom']):x['xyz'] for x in trace(moving) if x['chain']=='A' and x['atom']=='CA'};b={(x['seq'],x['atom']):x['xyz'] for x in trace(fixed) if x['chain']=='A' and x['atom']=='CA'}
 k=sorted(a.keys()&b.keys());X=np.array([a[i] for i in k]);Y=np.array([b[i] for i in k]);xc=X.mean(0);yc=Y.mean(0);U,S,Vt=np.linalg.svd((X-xc).T@(Y-yc));R=U@Vt
 if np.linalg.det(R)<0:U[:,-1]*=-1;R=U@Vt
 delta=yc-xc@R;rms=float(np.sqrt(np.mean(np.sum((X@R+delta-Y)**2,axis=1))))
 return R,delta,len(k),rms
trans={p:align(p,'6ZWJ') for p in ['6ZWF','7B0L']}
def xy(p,a):
 c=np.array(a['xyz']);
 if p in trans:
  R,d,_,_=trans[p];c=c@R+d
 return [round(float(v),3) for v in c]
def pair(p,label,a,b,kind,ref=None):
 x=atom(p,*a);y=atom(p,*b);return {'label':label,'a':{**x,'xyz':xy(p,x)},'b':{**y,'xyz':xy(p,y)},'distance':round(math.dist(x['xyz'],y['xyz']),3),'kind':kind,'linkRecord':ref}
def source(p):
 s=raw[p][0];res=re.search(r'REMARK   2 RESOLUTION\.\s+([\d.]+) ANGSTROMS',s);return {'pdb':p,'pdbURL':'https://www.rcsb.org/structure/'+p,'rawURL':'https://files.rcsb.org/download/'+p+'.pdb','resolution':float(res.group(1)) if res else None,'sha256':hashlib.sha256(s.encode()).hexdigest(),'coordinateMethod':('Rigid chain A C-alpha least-squares alignment to 6ZWJ; underlying distances from raw PDB' if p in trans else 'Deposited PDB coordinates, no structure modification'),'alignment':{'reference':'6ZWJ','matchedCA':trans[p][2],'rmsd_A':round(trans[p][3],4)} if p in trans else None}
def link(p,ch,seq,an,ch2,seq2,an2):
 for l in raw[p][0].splitlines():
  if not l.startswith('LINK'):continue
  if l[12:16].strip()==an and l[21].strip()==ch and l[22:26].strip()==str(seq) and l[42:46].strip()==an2 and l[51].strip()==ch2 and l[52:56].strip()==str(seq2):return l.rstrip()
 raise Exception(('missing LINK',p,ch,seq,an,ch2,seq2,an2))
def scene(p,key,title,record,desc,sites,pairs,primary,case_source,trace_chains=None):
 selected=[]
 for x in raw[p][1]:
  if (x['chain'],x['seq']) in set(sites) and x['elem'] not in ('H','D') and x['res'] not in ('HOH','WAT'):
   selected.append({**x,'xyz':xy(p,x)})
 tr=[(x['chain'],x['seq'],x['ins'],x['res'],x['atom'],*xy(p,x)) for x in trace(p) if trace_chains is None or x['chain'] in trace_chains]
 return {**source(p),'key':key,'title':title,'record':record,'description':desc,'study':case_source,'trace':tr,'atoms':selected,'pairs':pairs,'primary':primary}
sc=[]
# Historical NC1 geometry: no forced covalent link. Measure every chain pair.
p='1LI1';chains='ABCDEF';ps=[]
for a in chains:
 for b in chains:
  ps.append(pair(p,f'{a}:Met93 SD – {b}:Lys211 NZ',(a,93,'SD'),(b,211,'NZ'),'Proximity in historical coordinate model; no deposited LINK'))
sc.append(scene(p,'collagen','Collagen IV NC1 hexamer · historical structure','p-sulfil','The deposited 2002 entry contains six NC1 chains and Met93/Lys211 positions but no specific LINK record or Hyl211 chemical representation. The 2009 chemistry study independently established S=N joining Met93 and hydroxylysine211. Distances below are geometry, not covalent bond lengths or occupancy.',[(a,n) for a in chains for n in (93,211)],ps,4,'https://pubmed.ncbi.nlm.nih.gov/19729652/'))
# NOS matched citrate structures, alt conformers explicit
for p,key,title,alt in [('6ZWJ','nos-oxidized','NOS · oxidized citrate model','B'),('7B0L','nos-low-dose','NOS · independent low-dose structure','')]:
 pairs=[pair(p,'Lys8 NZ – CSO38 OD',('A',8,'NZ',alt),('A',38,'OD',alt),'Deposited inter-residue LINK',link(p,'A',8,'NZ','A',38,'OD')),pair(p,'CSO38 OD – SG',('A',38,'OD',alt),('A',38,'SG',alt),'Within modified residue; measured geometry'),pair(p,'Lys8 NZ – CSO38 SG',('A',8,'NZ',alt),('A',38,'SG',alt),'End-to-end separation; oxygen-mediated bridge'),pair(p,'Lys8 Cα – Cys38 Cα',('A',8,'CA',alt),('A',38,'CA',alt),'Backbone reference distance')]
 sc.append(scene(p,key,title,'p-nos','Deposited Lys8 NZ–CSO38 OD LINK and modified Cys sulfur/oxygen geometry. Uses the explicitly linked alternate state. Direct O–S within-residue measurement is distinct from total N–S span.',[('A',8),('A',38)],pairs,0,'https://doi.org/10.1038/s41586-021-03513-3',['A']))
p='6ZWF';ps=[]
for a in 'AB':
 for b in 'AB':
  ps.append(pair(p,f'Lys8 NZ alt {a} – Cys38 SG alt {b}',('A',8,'NZ',a),('A',38,'SG',b),'Reduced structure, independent alternative conformers; no covalent LINK'))
ps.append(pair(p,'Lys8 Cα – Cys38 Cα (A/A)',('A',8,'CA','A'),('A',38,'CA','A'),'Backbone reference distance'))
sc.append(scene(p,'nos-reduced','NOS · reduced citrate model','p-nos','Reduced citrate structure. Both endpoint residues have alternative conformations. Distances are computed for four geometrical combinations, not assumed joint occupancies or separate trajectories. No inter-residue LINK is deposited.',[('A',8),('A',38)],ps,0,'https://doi.org/10.1038/s41586-021-03513-3',['A']))
for p,key,title,chain,seq,n in [('6OE7','hmces','Human HMCES · AP DNA thiazolidine','B',109,'CYS'),('6NUA','yedk','YedK homolog · AP DNA thiazolidine','D',4,'CYS'),('8D2M','yedk-c2a','YedK C2A · Schiff-base intermediate','C',4,'ALA')]:
 ps=[pair(p,f'{n}2 backbone N – lesion C1′',('A',2,'N'),(chain,seq,"C1'"),'Deposited DNA–protein LINK',link(p,'A',2,'N',chain,seq,"C1'"))]
 if n=='CYS':ps.append(pair(p,'Cys2 SG – lesion C1′',('A',2,'SG'),(chain,seq,"C1'"),'Deposited DNA–protein LINK',link(p,'A',2,'SG',chain,seq,"C1'")))
 ps.append(pair(p,f'{n}2 Cα – lesion C1′',('A',2,'CA'),(chain,seq,"C1'"),'Backbone-to-lesion reference distance'))
 desc='Two deposited links from Cys2 backbone N and side-chain sulfur to the AP sugar carbon close a thiazolidine.' if n=='CYS' else 'Mutant homolog structure trapping a Schiff-base intermediate: one deposited N–C1′ linkage; sulfur absent in Ala. A distinct construct, not a filmed native trajectory or the human protein.'
 study='https://www.rcsb.org/structure/'+p
 sc.append(scene(p,key,title,'p-hmces',desc,[('A',2),(chain,seq)],ps,0,study,['A',chain]))
# Append explicit source-backed disulfide, metal coordination and nucleic-acid junctions.
p='1TRZ';ps=[];sites=[]
for a,i,b,j,scope in [('A',6,'A',11,'intrachain'),('A',7,'B',7,'interchain'),('A',20,'B',19,'interchain'),('C',6,'C',11,'intrachain'),('C',7,'D',7,'interchain'),('C',20,'D',19,'interchain')]:
 rec=[l.rstrip() for l in raw[p][0].splitlines() if l.startswith('SSBOND') and l[15].strip()==a and l[17:21].strip()==str(i) and l[29].strip()==b and l[31:35].strip()==str(j)]
 if len(rec)!=1:raise Exception((p,a,i,b,j,rec))
 ps.append(pair(p,f'{a}:Cys{i} SG – {b}:Cys{j} SG', (a,i,'SG'),(b,j,'SG'),'Deposited SSBOND — '+scope,rec[0]));sites.extend([(a,i),(b,j)])
sc.append(scene(p,'insulin','Human insulin · physiological disulfides','p-ss','Two insulin copies in the asymmetric unit: each has one intrachain and two interchain disulfides. Normal structural bridges, not a representative sample of pathological non-native disulfides. The deposited SSBOND records are shown.',sites,ps,0,'https://www.rcsb.org/structure/1TRZ',['A','B','C','D']))
for p,k,title,record,L,R,Z,desc in [
 ('3LPV','cis-intra','Cisplatin · adjacent intrastrand GG coordination','d-ptgg',('A',6,'N7'),('A',7,'N7'),('A',49,'PT1'),'Both guanines are on chain A, adjacent residue positions 6 and 7; two deposited Pt–N7 coordination links. Not an ordinary organic covalent bridge.'),
 ('1A2E','cis-inter','Cisplatin · opposing-strand GG coordination','d-cisicl',('A',5,'N7'),('B',15,'N7'),('A',101,'PT1'),'Guanines are on distinct DNA chains A and B; two deposited Pt–N7 coordination links. Different assemblies/sequences from the intrastrand model; not a controlled paired comparison.')]:
 # LINK records can list platinum first or last.
 def either(a,b):
  try:return link(p,*a,*b)
  except:return link(p,*b,*a)
 ps=[pair(p,'First guanine N7 – platinum',L,Z,'Deposited metal coordination LINK',either(L,Z)),pair(p,'Second guanine N7 – platinum',R,Z,'Deposited metal coordination LINK',either(R,Z)),pair(p,'Guanine N7 – N7 separation',L,R,'Geometry only; metal-mediated')]
 s=scene(p,k,title,record,desc,[L[:2],R[:2],Z[:2]],ps,0,'https://www.rcsb.org/structure/'+p,['A','B']);s['showAllSites']=True;sc.append(s)
p='1FHZ';pairs=[];sites=[('A',5),('B',15),('B',21)]
for A,B in [(('A',5,'C5'),('B',21,'C4')),(('A',5,'C6'),('B',21,'C3')),(('B',15,'C5'),('B',21,"C4'")),(('B',15,'C6'),('B',21,"C5'"))]:
 pairs.append(pair(p,f'{A[0]}:{A[1]} {A[2]} – PSO {B[2]}',A,B,'Deposited covalent LINK',link(p,*A,*B)))
pairs.append(pair(p,'Crosslinked thymine C5 – C5',('A',5,'C5'),('B',15,'C5'),'Geometry only; psoralen-mediated'))
s=scene(p,'psoralen','Psoralen · interstrand thymine crosslink','d-psoral','Covalent HMT psoralen adduct crystallized in a Holliday-junction construct. Four deposited thymine–PSO LINK records across the two DNA chains; not a simple undistorted duplex or a native spontaneous lesion.',sites,pairs,0,'https://www.rcsb.org/structure/1FHZ',['A','B']);s['showAllSites']=True;sc.append(s)
p='1VAS';ps=[pair(p,'Adjacent thymine C5 – C5',('B',207,'C5'),('B',208,'C5'),'Deposited covalent LINK',link(p,'B',207,'C5','B',208,'C5')),pair(p,'Adjacent thymine C6 – C6',('B',207,'C6'),('B',208,'C6'),'Deposited covalent LINK',link(p,'B',207,'C6','B',208,'C6'))]
s=scene(p,'cpd','Cyclobutane thymine photodimer · DNA-bound repair complex','d-tt','Adjacent thymines on chain B joined by two deposited C–C LINK records. The structure is a T4 endonuclease V repair complex, not free DNA; repair enzyme backbone retained as context.',[('B',207),('B',208)],ps,0,'https://www.rcsb.org/structure/1VAS');sc.append(s)
p='1A31';ps=[pair(p,"DNA 5IU C3′ – phosphotyrosine O3P",('C',10,"C3'"),('A',723,'O3P'),'Deposited DNA–protein LINK',link(p,'C',10,"C3'",'A',723,'O3P')),pair(p,'PTR O3P – phosphate P',('A',723,'O3P'),('A',723,'P'),'Within modified residue; geometry'),pair(p,'PTR phosphate P – Tyr OH',('A',723,'P'),('A',723,'OH'),'Phosphotyrosine local geometry')]
s=scene(p,'top1','Human topoisomerase I · captured phosphotyrosyl intermediate','p-top1','Deposited reconstituted human Top1 covalent DNA complex. Tyr723 is modeled as PTR; LINK attaches DNA 3′ carbon via the phosphate oxygen. Normal catalytic connectivity captured structurally, not evidence that every Top1-DNA intermediate is persistent damage.',[('C',10),('A',723)],ps,0,'https://www.rcsb.org/structure/1A31');sc.append(s)

# default 1LI1 A/E pair is index 4
out={'schemaVersion':1,'scope':'Selected public deposited coordinates; local heavy atoms and backbone C-alpha or DNA phosphate trace, not full assembly unless indicated. No inferred bond from distance. No energetic, solvent, repair or occupancy prediction. Rigid alignment preserves distances approximately (3 decimal output). PDB files accessible via cited raw links.','scenes':sc}
(root/'crosslink-geometry-data.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
for s in sc:print(s['pdb'],len(s['trace']),len(s['atoms']),s['alignment'],[(x['label'],x['distance']) for x in s['pairs'][:5]])
