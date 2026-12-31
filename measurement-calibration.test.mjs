import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fits,calibrationComparison,interceptAudit,inverseBounds,identityCheck,idPresets,boundPresets,routes} from './measurement-calibration.mjs';
const near=(a,b)=>Math.abs(a-b)<1e-9;
let c=0;
for(let x=0;x<=95;x+=.5)for(const r of calibrationComparison(x)){
 assert.ok(near(r.matrixInverse,x));
 assert.ok(near(r.waterIncrement,x*r.slopeRatio));
 c++;
}
assert.ok(near(interceptAudit()[0].calculated,11.117071631429474));
assert.ok(near(interceptAudit()[1].calculated,.5545124644998423));
assert.ok(near(fits[2].m/fits[0].m,.7756390028400125));
let n=0;
for(const y of [0,1,3,12,30])for(const dy of [0,.5,2])for(const b of [0,1,8])for(const db of [0,.5,2])for(const r of [0,.2,.8,1])for(const dr of [0,.1,.4])for(const f of [0,.2,1,2])for(const df of [0,.1,.5]){
 const t=inverseBounds({y,dy,b,db,r,dr,f,df});
 if(t.state!=='incompatible'){assert.ok(t.low>=0);assert.ok(t.high>=t.low);}
 for(const Y of t.yb)for(const B of t.bb)for(const R of t.rb)for(const F of t.fb){
  const de=R*F,net=Y-B;
  if(net<0||de===0)continue;
  const x=net/de;
  assert.ok(t.state!=='incompatible'&&x>=t.low-1e-9&&x<=t.high+1e-9,'all feasible corners are enclosed');
 }
 n++;
}
assert.ok(inverseBounds(boundPresets.default).low>0);
assert.equal(inverseBounds(boundPresets.blank).low,0);
assert.equal(inverseBounds(boundPresets.unbounded).high,Infinity);
assert.equal(inverseBounds({y:0,dy:0,b:1,db:0,r:1,dr:0,f:1,df:0}).state,'incompatible');
assert.ok(identityCheck(idPresets.pass).compatible);
assert.ok(!identityCheck(idPresets.ratio).compatible);
assert.ok(!identityCheck(idPresets.weak).compatible);
assert.ok(!identityCheck(idPresets.interference).compatible);
assert.equal(identityCheck({quant:0,qual:0,sn:0,coelute:true,crossTalk:true,blank:true}).ratio,null);
assert.ok(identityCheck({...idPresets.pass,quant:1000,qual:87}).compatible);
assert.ok(identityCheck({...idPresets.pass,quant:1000,qual:162}).compatible);
assert.ok(!identityCheck({...idPresets.pass,quant:1000,qual:163}).compatible);
assert.equal(Object.keys(routes).length,8);
const html=fs.readFileSync(new URL('./measurement-rigor.html',import.meta.url),'utf8');
const script=fs.readFileSync(new URL('./measurement-calibration.mjs',import.meta.url),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
for(const m of script.matchAll(/\$\("([^"]+)"\)/g))assert.ok(ids.includes(m[1]),'JS target missing: '+m[1]);
for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),'Broken section link: '+m[1]);
console.log(c+' calibration fit evaluations, '+n+' interval parameter combinations with corner containment checks, boundary/preset, ID and UI static checks passed.');