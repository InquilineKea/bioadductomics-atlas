"""Exploratory C-alpha ANM test; no thermodynamic fit."""
import numpy as np, scipy.linalg as la, hashlib, json, pathlib
pairs=[(3,97),(9,164),(21,142)]
ids=['152L','3LZM','1LYD','1L35']
out={'method':'Chain A C-alpha ANM, candidate direct edges removed, 8/10/12 A cutoffs; unit or (4/d)^2 spring weights, six rigid modes projected out; no thermal stability fit','pairs':pairs,'records':[]}
for pdb in ids:
 p=pathlib.Path(pdb+'.pdb'); b=p.read_bytes()
 ca={}
 for l in b.decode().splitlines():
  if l.startswith('ATOM') and l[12:16].strip()=='CA' and l[21]=='A' and l[16] in [' ','A']:
   ca[int(l[22:26])]=list(map(float,[l[30:38],l[38:46],l[46:54]]))
 assert sorted(ca)==list(range(1,165)),(pdb,len(ca))
 q=np.array([ca[i] for i in range(1,165)]);n=len(q)
 ss=[l.strip() for l in b.decode().splitlines() if l.startswith('SSBOND')]
 B=np.zeros((3*n,3));ds=[]
 for c,(i,j) in enumerate(pairs):
  r=q[j-1]-q[i-1];dist=np.linalg.norm(r);ds.append(dist);u=r/dist;B[3*(i-1):3*i,c]=-u;B[3*(j-1):3*j,c]=u
 rec={'pdb':pdb,'sha256':hashlib.sha256(b).hexdigest(),'ssbond':ss,'caDistances':ds,'coords':np.round(q-q.mean(axis=0),4).tolist(),'cases':[]}
 for cutoff in [8,10,12]:
  for mode in ['unit','inverse_square']:
   H=np.zeros((3*n,3*n));nedge=0
   for i in range(n):
    for j in range(i+1,n):
     if (i+1,j+1) in pairs:continue
     r=q[j]-q[i];d=np.linalg.norm(r)
     if d>cutoff:continue
     nedge+=1; u=r/d;g=1 if mode=='unit' else (4/d)**2
     U=g*np.outer(u,u);a=slice(3*i,3*i+3);c=slice(3*j,3*j+3)
     H[a,a]+=U;H[c,c]+=U;H[a,c]-=U;H[c,a]-=U
   eig,vec=la.eigh(H); tol=1e-8*max(eig);good=eig>tol
   if good.sum()!=3*n-6:
    rec['cases'].append({'cutoff':cutoff,'weight':mode,'edges':nedge,'nullity':int((~good).sum()),'valid':False});continue
   P=vec[:,good].T@B;S=(P.T/eig[good])@P;rho=S/np.sqrt(np.outer(S.diagonal(),S.diagonal()))
   # Explicit linear solves for single/double on the projected positive subspace; compare Woodbury.
   errors=[]
   for a,c in [(0,1),(0,2),(1,2)]:
    P2=P[:,[a,c]];s0=S[np.ix_([a,c],[a,c])];F=P2
    M=np.diag(eig[good])+P2@P2.T
    C1=F.T@la.solve(M,F,assume_a='pos');C2=s0-s0@np.linalg.solve(np.eye(2)+s0,s0)
    errors.append(float(np.max(np.abs(C1-C2))))
   rec['cases'].append({'cutoff':cutoff,'weight':mode,'edges':nedge,'nullity':int((~good).sum()),'valid':True,'rho':rho.tolist(),'S':S.tolist(),'maxWoodburyError':max(errors)})
 out['records'].append(rec)
json.dump(out,open('t4-folded-overlap.json','w'),indent=1)
for r in out['records']:
 print(r['pdb'],r['caDistances'],r['ssbond'])
 for c in r['cases']:
  print(c['cutoff'],c['weight'],c['nullity'],np.round(np.array(c.get('rho',np.full((3,3),np.nan)))[np.triu_indices(3,1)],4), c.get('maxWoodburyError'))
