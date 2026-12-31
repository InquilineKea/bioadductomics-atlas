import assert from 'node:assert/strict';
import fs from 'node:fs';
import {simulate,occupancyBounds,correctedTrue,fragmentMass,ionTable,compatibleSites,delta58,delta54,CONTROL,PRESETS,claims} from './measurement-rigor.mjs';
const near=(a,b)=>Math.abs(a-b)<1e-10;
let n=0;
for(const total of [20,100,300])for(const p of [0,.05,.3,1])for(const a of [0,.03,.2,.9])for(const rM of [.05,.65,1])for(const rU of [.1,.85,1])for(const k of [.1,1,10]){
 const v=simulate({total,p,a,rM,rU,k});
 assert.ok(near(v.afterM+v.afterU,total),'mass balance');
 assert.ok(near(v.tracer,p),'perfect tracer removes simulated artifact');
 assert.ok(near(v.early,p+a*(1-p)),'pre-workup standards still contain artifact');
 assert.ok(v.raw>=0&&v.raw<=1);
 n++;
}
assert.equal(simulate({total:0,p:0,a:0,rM:1,rU:1,k:1}).raw,null,'no denominator');
assert.equal(simulate({total:100,p:0,a:1,rM:1,rU:1,k:1}).tracer,null,'nonidentifiable complete conversion');
assert.throws(()=>simulate({total:100,p:-1,a:0,rM:1,rU:1,k:1}));
assert.throws(()=>simulate({total:100,p:.2,a:0,rM:0,rU:1,k:1}));
assert.equal(correctedTrue(.05,.1),null);
assert.ok(near(occupancyBounds(.08,.05).low,.03/.95));
assert.equal(occupancyBounds(.02,.05).low,0);
assert.equal(occupancyBounds(.02,.05).limited,true);
assert.equal(occupancyBounds(1,1).nonIdentifiable,true);
assert.ok(Math.abs(delta58-58.005479)<1e-6);
assert.ok(Math.abs(delta54-54.010565)<1e-6);
for(const site of [2,5]){
 const rows=ionTable(site);
 assert.equal(rows.length,10);
 assert.deepEqual(compatibleSites([]),[2,5]);
 assert.deepEqual(compatibleSites(rows.filter(r=>!r.diagnostic)),[2,5]);
 assert.deepEqual(compatibleSites(rows.filter(r=>r.diagnostic)),[site]);
 const contradictory=[...ionTable(2).filter(r=>r.diagnostic).slice(0,1),...ionTable(5).filter(r=>r.diagnostic).slice(0,1)];
 assert.deepEqual(compatibleSites(contradictory),[]);
}
const A=simulate(CONTROL),B=simulate(PRESETS.protein);
assert.ok(near(B.signalM/A.signalM,2)&&near(B.raw,A.raw));
const masked=simulate(PRESETS.masked);
assert.ok(near(masked.signalM/A.signalM,1)&&near(masked.p/A.p,2));
assert.equal(Object.keys(claims).length,5);
for(const v of Object.values(claims))assert.equal(new Set(v.gates).size,v.gates.length);
const html=fs.readFileSync(new URL('./measurement-rigor.html',import.meta.url),'utf8');
const script=fs.readFileSync(new URL('./measurement-rigor.mjs',import.meta.url),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
for(const m of script.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),'JS target missing: '+m[1]);
for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),'Broken section link: '+m[1]);
console.log(n+' parameter cases; model boundaries, both site hypotheses, presets, all UI IDs and section links passed.');