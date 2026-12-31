#!/usr/bin/env python3
# Download the following PDB files from https://files.rcsb.org/download/{ID}.pdb beside this script:
# 1LIB 3JSQ 3JS1 1ERT 1ERU 1XOB 1XOA 6MPX 1LI1. Requires numpy.
import math, json, hashlib, pathlib, numpy as np
from collections import defaultdict
ROOT=pathlib.Path(__file__).resolve().parent
IDS=['1LIB','3JSQ','3JS1','1ERT','1ERU','1XOB','1XOA','6MPX','1LI1']
CANON={'HNC':'CYS'}
def parse(pid):
    data=defaultdict(dict); model=1
    for l in (ROOT/(pid+'.pdb')).read_text().splitlines():
        if l.startswith('MODEL '): model=int(l[10:14]);continue
        if not l.startswith(('ATOM  ','HETATM')):continue
        res=l[17:20].strip(); atom=l[12:16].strip(); ch=l[21]; num=int(l[22:26]); ins=l[26]; alt=l[16]; occ=float(l[54:60]);
        if l.startswith('HETATM') and res not in CANON:continue
        if occ<=0 or ins!=' ':continue
        key=(model,ch,num); r=data[key]; r['res']=CANON.get(res,res); r['raw']=res
        if atom not in r or (occ,alt==' ',alt=='A')>r[atom][1]:r[atom]=(np.array([float(l[30:38]),float(l[38:46]),float(l[46:54])]),(occ,alt==' ',alt=='A'),float(l[60:66]),alt)
    return dict(data)
def pos(r,k):return r[k][0]
def dist(a,b):return float(np.linalg.norm(a-b))
def torsion(a,b,c,d):
    v0=a-b; v1=c-b; v2=d-c; v1=v1/np.linalg.norm(v1);v=v0-np.dot(v0,v1)*v1;w=v2-np.dot(v2,v1)*v1
    return math.degrees(math.atan2(np.dot(np.cross(v1,v),w),np.dot(v,w)))
def angles(d,m,ch,n):
    try:
        a,b,c=(d[m,ch,i] for i in (n-1,n,n+1)); N,CA,C=(pos(b,k) for k in ('N','CA','C')); prev=pos(a,'C'); nex=pos(c,'N');
        if not(1.1<=dist(prev,N)<=1.8 and 1.1<=dist(C,nex)<=1.8):return None
        # No mixed nonblank alternative backbone conformers across a residue.
        for r,keys in ((a,['C']),(b,['N','CA','C']),(c,['N'])):
            if len({r[k][3] for k in keys if r[k][3]!=' '})>1:return None
        return [float(torsion(prev,N,CA,C)),float(torsion(N,CA,C,nex))]
    except KeyError:return None
def wrap(v):return (v+180)%360-180
def compare(label,ref,refch,mod,modch,sites,offset=0,limits=None):
    a,b=D[ref],D[mod]; out=[]; mism=[]
    for (m,ch,n),r in sorted(a.items()):
        if m!=1 or ch!=refch or (limits and not limits[0]<=n<=limits[1]):continue
        k=(1,modch,n+offset)
        if k not in b:continue
        if r['res']!=b[k]['res']:mism.append([n,r['res'],b[k]['res']]);continue
        x,y=angles(a,1,ch,n),angles(b,1,modch,n+offset)
        if x is None or y is None:continue
        delta=[wrap(v-u) for u,v in zip(x,y)]; out.append({'n':n,'targetN':n+offset,'res':r['res'],'targetRaw':b[k]['raw'],'ref':x,'mod':y,'delta':delta,'shift':math.hypot(*delta),'siteDistance':min(abs(n-s) for s in sites),'bRef':r['CA'][2],'bMod':b[k]['CA'][2]})
    return {'label':label,'refPdb':ref,'modPdb':mod,'refChain':refch,'modChain':modch,'sites':sites,'rows':out,'mismatched':mism,'median':float(np.median([r['shift'] for r in out])),'p90':float(np.percentile([r['shift'] for r in out],90))}
D={p:parse(p) for p in IDS}
P=[compare('FABP4: noncovalent HNE → covalent HNE (chain A)','3JSQ','A','3JS1','A',[117]),compare('FABP4: noncovalent HNE → covalent HNE (chain B)','3JSQ','A','3JS1','B',[117]),compare('FABP4: apo → noncovalent HNE','1LIB','A','3JSQ','A',[117]),compare('FABP4: apo → covalent HNE (chain A)','1LIB','A','3JS1','A',[117]),compare('FABP4: covalent chain A → covalent chain B (crystal-copy control)','3JS1','A','3JS1','B',[117]),compare('Human thioredoxin: reduced → oxidized disulfide','1ERT','A','1ERU','A',[32,35])]
for ch in ['A','B','D','E']: P.append(compare('Collagen IV NC1: recombinant α1 → native α1 chain '+ch,'6MPX','A','1LI1',ch,[93,211],limits=(2,225)))
# NMR ensembles are not paired model-by-model; keep independent points and circular means only.
ensemble=[]
for p in ['1XOB','1XOA']:
 for m,ch,n in sorted(D[p]):
    if ch!='A':continue
    a=angles(D[p],m,ch,n)
    if a:ensemble.append({'pdb':p,'model':m,'n':n,'res':D[p][m,ch,n]['res'],'angle':a})
def circ(a):return math.degrees(math.atan2(sum(math.sin(math.radians(x)) for x in a),sum(math.cos(math.radians(x)) for x in a)))
ENS=[]
for n in sorted(set(r['n'] for r in ensemble)):
    a,b=([r for r in ensemble if r['n']==n and r['pdb']==p] for p in ['1XOB','1XOA'])
    if not a or not b:continue
    x,y=([circ([r['angle'][i] for r in z]) for i in range(2)] for z in (a,b));delta=[wrap(v-u) for u,v in zip(x,y)];ENS.append({'n':n,'res':a[0]['res'],'ref':x,'mod':y,'delta':delta,'shift':math.hypot(*delta),'siteDistance':min(abs(n-s) for s in [32,35]),'refSamples':[r['angle'] for r in a],'modSamples':[r['angle'] for r in b]})
P.append({'label':'E. coli thioredoxin: reduced → oxidized, 20-model NMR ensembles','refPdb':'1XOB','modPdb':'1XOA','refChain':'A','modChain':'A','sites':[32,35],'rows':ENS,'mismatched':[],'median':float(np.median([r['shift'] for r in ENS])),'p90':float(np.percentile([r['shift'] for r in ENS],90)),'ensemble':True})
OUT={'source':{p:{'url':'https://files.rcsb.org/download/'+p+'.pdb','sha256':hashlib.sha256((ROOT/(p+'.pdb')).read_bytes()).hexdigest()} for p in IDS},'comparisons':P,'method':'Deposited PDB first model for crystals, all 20 models independently for NMR. Positive occupancy highest occupancy backbone atom; reject mixed nonblank altloc; consecutive author index and C-N distance 1.1–1.8 Å; canonical HNC maps to CYS; circular delta on torus. No refinement or energy calculations.'}
# Explicit coordinate checks: Cys-Cys disulfide and HNE chemical residue.
for p in ['1ERT','1ERU']:
 print(p,'SG-SG',dist(pos(D[p][1,'A',32],'SG'),pos(D[p][1,'A',35],'SG')))
for x in P:
 print(x['label'],len(x['rows']),'mismatches',x['mismatched'][:4], 'med',round(x['median'],2),'p90',round(x['p90'],2),'sites',[(r['n'],round(r['shift'],2),[round(v,1) for v in r['delta']]) for r in x['rows'] if r['n'] in x['sites']], 'largest',[(r['n'],round(r['shift'],1)) for r in sorted(x['rows'],key=lambda r:-r['shift'])[:5]])
(ROOT/'rama-results.json').write_text(json.dumps(OUT,separators=(',',':')))
import json, pathlib
p=pathlib.Path(__file__).parent
j=json.loads((p/'rama-results.json').read_text())
def rnd(o):
 if isinstance(o,float):return round(o,3)
 if isinstance(o,list):return [rnd(x) for x in o]
 if isinstance(o,dict):return {k:rnd(v) for k,v in o.items()}
 return o
for c in j['comparisons']:
 for r in c['rows']:
  r.pop('targetN',None); r.pop('targetRaw',None)
  r.pop('bRef',None);r.pop('bMod',None)
  r.pop('delta',None);r.pop('siteDistance',None);r.pop('shift',None)
 j['method']='Crystal first model; NMR all models independent. Deposited positive occupancy backbone; exact author residue index and matching canonical amino acid (HNC→CYS); consecutive residue index, C–N length 1.1–1.8 Å; reject mixed nonblank alternate backbone conformers; circular angular differences. Values rounded 0.001° for plotting; no refinement or energy minimization.'
(p/'ramachandran-data.json').write_text(json.dumps(rnd(j),separators=(',',':')))
print((p/'ramachandran-data.json').stat().st_size)
