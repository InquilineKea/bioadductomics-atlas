// Optional data refresh. Store only polymer heavy atoms; a revision needs review.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';

const entries=[
  ['1QSU','EKG triple helix',1.75,'10966815','f5309cae1ab89ffc31e9255f1b3d09e18a4c0b908f68404635864c173d3b63e4'],
  ['1BKV','T3-785 triple helix',2,'10331873','26fce5704d9fb9357d3c7a5573683c2d0542b005fe2cd54f31ace5c44430c347']
];
const collagen={};
for(const [pdb,name,resolution,pmid,digest] of entries){
  const url=`https://files.rcsb.org/download/${pdb}.pdb`;
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)});
  assert(response.ok,url);
  const text=await response.text();
  assert.equal(createHash('sha256').update(text).digest('hex'),digest,`${pdb}: review changed coordinates`);
  assert(text.includes('X-RAY DIFFRACTION')&&text.includes('PMID   '+pmid));
  const lines=text.split('\n').filter(l=>(l.startsWith('ATOM  ')||l.startsWith('HETATM')&&l.slice(17,20)==='HYP')&&
    ' A'.includes(l[16])&&l.slice(76,78).trim()!=='H');
  assert.equal(lines.filter(l=>l.slice(12,16).trim()==='CA').length,89);
  collagen[pdb]={pdb,name,resolution,pmid,digest,url,coordinates:lines.map(l=>l.trimEnd()).join('\n')};
}
fs.writeFileSync(new URL('sources/collagen.json',import.meta.url),JSON.stringify(collagen)+'\n');
