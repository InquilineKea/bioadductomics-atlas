#!/usr/bin/env node
// Run from any working directory: node validate-visual-catalogue.mjs
// Structural integrity checks only; this does not prove chemical identity or literature claims.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {rnaRecords} from './field-data.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const failures=[],warnings=[], assetPaths=new Set(), sourceIds=new Set();
const fail=(m)=>failures.push(m), warn=(m)=>warnings.push(m);
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const jread=(p)=>JSON.parse(read(p));
const data=jread('visual-catalogue-data.json');
const source=(p,pre)=>read(p).split(/\r?\n/).filter(v=>v.trim()&&!v.trim().startsWith('#')).map(v=>pre+v.split('|')[0].trim().replace(/^\+/,'').replace(/\*$/,''));
for(const id of [...source('records.txt','p-'),...source('lesions.txt','d-'),...rnaRecords.map(r=>'r-'+r.id),...jread('expanded-chemistry.json').entries.map(r=>'x-'+r.id)]){
 if(sourceIds.has(id))fail('Duplicate source ID '+id);
 sourceIds.add(id);
}
const seen=new Set(); const categories={Protein:'p-',DNA:'d-',RNA:'r-',Expanded:'x-'};
const counts={records:0,byKind:{},models:0,localPlates:0,startingOrUnassigned:0,contextOnlyModels:0,separatelyStoredPrecursors:0,otherReferenceKeys:0};
function safeRelative(p){
 if(typeof p!=='string'||!p||p.startsWith('/')||p.includes('\\')||p.split('/').includes('..')||/^[a-z]+:/i.test(p)) return false;
 return true;
}
function asset(p,id){
 if(!safeRelative(p))return fail(id+' invalid asset path '+String(p));
 const fn=path.join(root,p);
 if(!fs.existsSync(fn)||!fs.statSync(fn).isFile())return fail(id+' missing asset '+p);
 if(p.endsWith('.svg')&&!read(p).includes('<svg'))fail(id+' invalid SVG '+p);
 if(p.endsWith('.png')&&!fs.readFileSync(fn).subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))fail(id+' invalid PNG '+p);
 assetPaths.add(p);
}
for(const r of data){
 counts.records++;
 if(seen.has(r.id))fail('Duplicate gallery ID '+r.id);
 seen.add(r.id);
 if(!sourceIds.has(r.id))fail('Gallery record absent from source catalogue '+r.id);
 if(!categories[r.kind]||r.id!==categories[r.kind]+r.code)fail('Kind/code mismatch '+r.id);
 counts.byKind[r.kind]=(counts.byKind[r.kind]||0)+1;
 for(const k of ['id','code','kind','name','family','target','motif','evidence','description','original'])if(typeof r[k]!=='string'||!r[k].trim())fail(r.id+' missing '+k);
 if(!Array.isArray(r.refs)||!r.refs.length)fail(r.id+' has no source keys');
 else for(const ref of r.refs){if(typeof ref!=='string'||!ref.trim())fail(r.id+' empty reference');else if(!/^\d+$/.test(ref))counts.otherReferenceKeys++}
 if(r.model){
  counts.models++;
  if(!r.model.source||!r.model.relationship)fail(r.id+' lacks model provenance or relationship');
  if(/\bprecursor\b|related family|free[- ]base analogue|free remnant|representative family/i.test(r.model.kind||'')||/^(?:precursor\b|related family|free[- ]base analogue|free remnant|representative family)|\bprecursor (?:molecule|reference|structure|only)\b/i.test(r.model.relationship||''))counts.contextOnlyModels++;
  asset(r.model.path,r.id);
 }
 if(r.precursorModel){counts.separatelyStoredPrecursors++;if(!r.precursorModel.source||!r.precursorModel.relationship)fail(r.id+' incomplete retained precursor provenance');asset(r.precursorModel.path,r.id+' precursor')}
 if(r.plate){
  counts.localPlates++;
  asset(r.plate.path,r.id);
  if(!r.plate.label||!(r.plate.sourceNote||r.plate.type))fail(r.id+' local plate has no label or scope');
  if(r.plate.sourceRecord&&r.plate.sourceRecord!==r.id)fail(r.id+' plate source ID mismatch');
 }
 if(!r.model&&!r.plate)counts.startingOrUnassigned++;
 try{
  const orig=decodeURIComponent(r.original.split('#')[0].split('?')[0]);
  if(!safeRelative(orig)||!fs.existsSync(path.join(root,orig)))fail(r.id+' original record file missing '+orig);
 }catch{fail(r.id+' malformed original record URL')}
}
for(const id of sourceIds)if(!seen.has(id))fail('Source record missing from gallery '+id);
const main=read('visual-catalogue.html');
for(const match of main.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+)["']/g)){
 const p=match[1].split('?')[0];
 if(safeRelative(p)&&/\.(?:js|css)$/.test(p))asset(p,'gallery entrypoint');
}
const manifest='chemical-plates/manifest.json';
if(fs.existsSync(path.join(root,manifest))){
 const m=jread(manifest);
 for(const v of Object.values(m))if(v.path)asset(v.path,'chemical plate manifest');
}
if(fs.existsSync(path.join(root,'coverage-audit-data.json'))){
 const more=jread('coverage-audit-data.json').records;const ids=new Set(),pmids=new Set();
 for(const r of more){if(ids.has(r.id))fail('Duplicate coverage ID '+r.id);ids.add(r.id);if(!seen.has(r.related))fail('Missing related catalogue record '+r.related);for(const p of r.pmids||[]){if(!/^\d+$/.test(p))fail('Invalid coverage PMID '+p);pmids.add(p)}for(const v of r.structures||[]){if(v.asset)asset(v.asset,r.id);if(v.image)asset(v.image,r.id)}}
 counts.coveragePriorities=ids.size;counts.coverageSourcePMIDs=pmids.size;
}
if(fs.existsSync(path.join(root,'structure-descriptors.json'))){
 const v=jread('structure-descriptors.json'),byId=new Map(data.map(r=>[r.id,r]));
 if(v.schema!=='adductome-reference-descriptors/1')fail('Unexpected descriptor schema');
 for(const [id,q] of Object.entries(v.records||{})){
  const r=byId.get(id);if(!r?.model)fail('Descriptor without molecular reference '+id);
  else if(r.model.path!==q.path||(r.model.smiles&&r.model.smiles!==q.smiles))fail('Stale or mismatched descriptor graph '+id);
  if(!Number.isFinite(q.exactMassDa)||q.exactMassDa<=0||!Number.isInteger(q.formalCharge)||!Number.isInteger(q.heavyAtoms)||!q.formula||!q.graphSource)fail('Invalid graph descriptor '+id);
 }
 counts.graphDescriptors=Object.keys(v.records||{}).length;
}
if(counts.otherReferenceKeys)warn('Non-PMID source keys retained: '+counts.otherReferenceKeys+'. These are not validated literature identifiers by this script.');
console.log(JSON.stringify({ok:failures.length===0,...counts,uniqueCheckedAssets:assetPaths.size,failures,warnings},null,2));
if(failures.length)process.exitCode=1;
