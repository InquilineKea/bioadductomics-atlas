from pathlib import Path
from collections import defaultdict
import hashlib,math,json,numpy as np
ROOT=Path(__file__).parent
IDS=['2NRL','2NRM','4Z0H','6QUN','6QUQ','1LZ1','1HNL','1AO6']
CANON={'SNC':'CYS','CSD':'CYS'}
def parse(pid):
 d=defaultdict(dict)
 for l in (ROOT/(pid+'.pdb')).read_text().splitlines():
  if not l.startswith(('ATOM  ','HETATM')): continue
  rr=l[17:20].strip()
  if l.startswith('HETATM') and rr not in CANON: continue
  if l[26]!=' ' or float(l[54:60])<=0:continue
  num=int(l[22:26]); ch=l[21]; a=l[12:16].strip();alt=l[16]
  d[ch,num].setdefault(a,[]).append((rr,alt,float(l[54:60]),np.array([float(l[i:i+8]) for i in (30,38,46)])))
 return dict(d)
def atom(d,ch,n,a,alt=None):
 v=d[ch,n][a]
 # Choose requested coherent conformer at the central site; otherwise highest occupancy with blank/A tie-breaks.
 if alt is not None:
  v=[x for x in v if x[1] in (' ',alt)]
  if not v:raise KeyError(a)
 return max(v,key=lambda x:(x[2],x[1]==' ',x[1]=='A'))
def angle(a,b,c,d):
 b0=a-b;b1=c-b;b2=d-c;b1/=np.linalg.norm(b1)
 v=b0-np.dot(b0,b1)*b1;w=b2-np.dot(b2,b1)*b1
 return math.degrees(math.atan2(np.dot(np.cross(b1,v),w),np.dot(v,w)))
def angles(d,c,n,override=None):
 try:
  selected=[]
  for k,ats in [(n-1,['C']),(n,['N','CA','C']),(n+1,['N'])]:
   r=d[c,k]; preferred=override if k==n and override is not None else None
   if preferred is None:
    ca=r.get('CA',[]);preferred=max(ca,key=lambda x:(x[2],x[1]==' ',x[1]=='A'))[1] if ca else ' '
   vals=[atom(d,c,k,a,preferred) for a in ats]
   if len({x[1] for x in vals if x[1]!=' '})>1:return None
   selected.extend(vals)
  p=[x[3] for x in selected]
  if not all(1.1<=np.linalg.norm(p[j]-p[j+1])<=1.8 for j in (0,3)):return None
  return [angle(*p[:4]),angle(*p[1:])]
 except (KeyError,ValueError):return None
def comp(label,ref,mod,ch,sites,alt=None,note=''):
 a,b=D[ref],D[mod];out=[];mismatch=[]
 for c,n in sorted(a):
  if c!=ch or (ch,n) not in b:continue
  try: aa=atom(a,ch,n,'CA')[0];bb=atom(b,ch,n,'CA')[0]
  except KeyError:continue
  aa,bb=CANON.get(aa,aa),CANON.get(bb,bb)
  if aa!=bb:mismatch.append([n,aa,bb]);continue
  x=angles(a,ch,n);y=angles(b,ch,n,alt if n in sites else None)
  # If site has alternative geometry, use coherent selected alt also for adjacent peptide endpoint.
  if alt and abs(n-sites[0])==1:
   # exact neighboring residue torsions require alt central atom as adjacent endpoint. Recalculate.
   p=[]
   try:
    for k,ats in [(n-1,['C']),(n,['N','CA','C']),(n+1,['N'])]:
     preferred=alt if k==sites[0] else atom(b,ch,k,'CA')[1]
     p.extend(atom(b,ch,k,z,preferred)[3] for z in ats)
    if all(1.1<=np.linalg.norm(p[j]-p[j+1])<=1.8 for j in (0,3)):y=[angle(*p[:4]),angle(*p[1:])]
   except (KeyError,ValueError): y=None
  if x is not None and y is not None:out.append({'n':n,'res':aa,'ref':[round(v,3) for v in x],'mod':[round(v,3) for v in y]})
 return {'label':label,'refPdb':ref,'modPdb':mod,'refChain':ch,'modChain':ch,'sites':sites,'rows':out,'mismatched':mismatch,'note':note}
D={p:parse(p) for p in IDS}
P=[comp('Myoglobin: unmodified → S-nitrosylated Cys10 (alt '+a+')','2NRL','2NRM','A',[10],a,'Blackfin tuna. Same paper, 0.91/1.09 Å; the modified site has three deposited alternative coordinates (A 0.40, B/C 0.30 occupancy).') for a in 'ABC']
for ch in 'OR':
 P += [comp('AtGAPC1: reduced → glutathionylated Cys149 (chain '+ch+')','4Z0H','6QUQ',ch,[149],note='Arabidopsis thaliana. Deposited Cys149–GSH disulfide; 2.30 Å reference, 2.99 Å target. Distinct experiments, not a matched solution ensemble.'),
       comp('AtGAPC1: reduced → Cys149 sulfinate (chain '+ch+')','4Z0H','6QUN',ch,[149],note='Arabidopsis thaliana. Deposited CSD residue; 2.30 Å reference, 3.00 Å target. Irreversibly oxidized comparator.'),
       comp('AtGAPC1: sulfinate → glutathionylated (chain '+ch+')','6QUN','6QUQ',ch,[149],note='Same 2019 paper; two different oxidative modification states, not conversion dynamics.')]
P.append(comp('Human lysozyme: native → glutathionylated C77A folding mimic','1LZ1','1HNL','A',[95,77],note='Cys77→Ala removes the native Cys77–Cys95 crosslink; Cys95 is linked to GSH in the folding mimic. Residue 77 omitted because identity differs. Cannot isolate effects of GSH from mutation and missing disulfide.'))
sites=[]
for name,p,ch,site in [('myoglobin','2NRL','A',10),('gapc1','4Z0H','O',149),('albumin286','1AO6','A',286),('albumin378','1AO6','A',378)]:
 sites.append({'name':name,'pdb':p,'chain':ch,'site':site,'angle':[round(v,3) for v in angles(D[p],ch,site)],'sequence':[CANON.get(atom(D[p],ch,i,'CA')[0],atom(D[p],ch,i,'CA')[0]) for i in range(site-1,site+2)]})
for c in P:
 l=[math.hypot(*[((a-b+180)%360-180) for a,b in zip(r['mod'],r['ref'])]) for r in c['rows']]
 print(c['label'],len(l),'median',round(float(np.median(l)),2),'sites',[(r['n'],round(l[i],2)) for i,r in enumerate(c['rows']) if r['n'] in c['sites']],'mismatches',c['mismatched'][:5],'largest',[(c['rows'][i]['n'],round(l[i],1)) for i in np.argsort(l)[-3:][::-1]])
print('sites',sites)
out={'source':{p:{'url':'https://files.rcsb.org/download/'+p+'.pdb','sha256':hashlib.sha256((ROOT/(p+'.pdb')).read_bytes()).hexdigest()} for p in IDS},'comparisons':P,'fragmentAnchors':sites,'method':'Author-number and canonical amino-acid match; coherent alternate residue conformer; C–N continuity 1.1–1.8 Å. Crystal PDB coordinates only. Angles rounded to 0.001 degrees.'}
(ROOT/'ramachandran-expansion-data.json').write_text(json.dumps(out,separators=(',',':')))
