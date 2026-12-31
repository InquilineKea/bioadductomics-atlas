import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const local=path=>new URL(path,import.meta.url);
const html=readFileSync(local('./damage-control-network.html'),'utf8');
const inline=(id,kind='')=>html.match(new RegExp('<script id="'+id+'"'+kind+'>([\\s\\S]*?)<\\/script>'))[1];
const data=JSON.parse(inline('network-data',' type="application/json"'));
const app=inline('network-app');
assert.equal(data.routes.length,13);
const sourceSet=new Set(Object.keys(data.sources));
const used=new Set();
for(const route of data.routes){
 const ids=new Set(route.nodes.map(n=>n.id));
 assert.equal(ids.size,route.nodes.length,route.id+' duplicate node');
 for(const n of route.nodes)if(n.img)assert(existsSync(local(n.img[0])),n.img[0]);
 for(const e of route.edges){assert(ids.has(e.from));assert(ids.has(e.to));assert(e.claim&&e.limit&&e.refs.length);for(const i of e.refs){assert(sourceSet.has(String(i)),String(i));used.add(String(i))}}
}
assert.equal(used.size,sourceSet.size,'retained sources without link references');
const pure=app.slice(app.indexOf('const defaults='),app.indexOf('let pinned='))+app.slice(app.indexOf('const cKeys='),app.indexOf('function renderCoupling'));
const {simulate,couple,compareCoupling,observability,defaults,symmetricEigenvalues}=new Function(pure+'\nreturn {simulate,couple,compareCoupling,observability,defaults,symmetricEigenvalues}')();
const near=(x,y,tol=1e-9)=>assert(Math.abs(x-y)<=tol,x+' vs '+y);
let cases=0,maxPrimary=0,maxCoupled=0;
for(const shape of ['single','spread'])for(const amp of [0,.5,1,2])for(const duration of [3,12,18])for(const ks of [[0,0,0,0,0,0],[.9,.9,.9,.9,.9,.3],[.28,.30,.22,.10,.10,.02],[.02,.65,.01,.9,.9,.01],[.9,.02,.90,0,.9,0]]){
 const s={amp,duration,shape,detox:ks[0],adduct:ks[1],repair:ks[2],turnover:ks[3],fix:ks[4],slow:ks[5]},run=simulate(s);
 near(run.last.input,amp*duration);assert(run.err<1e-9);maxPrimary=Math.max(maxPrimary,run.err);
 for(const q of run.points)assert(Math.min(q.p,q.l,q.f,q.d,q.r,q.t,q.z)>=-1e-11);
 const other=simulate({...s,repair:s.turnover,turnover:s.repair});
 near(Math.max(...run.points.map((q,i)=>Math.abs(q.burden-other.points[i].burden))),0);
 for(const c of [{yield:0,clearB:0,captureB:0,clearY:0},{yield:1,clearB:.9,captureB:.9,clearY:.5},{yield:.65,clearB:.30,captureB:.15,clearY:.05}]){
  const cmp=compareCoupling(s,c);near(cmp.a.generated,c.yield*run.last.r);assert(cmp.a.err<1e-9);maxCoupled=Math.max(maxCoupled,cmp.a.err);
  for(const q of cmp.a.points)assert(Math.min(q.b,q.y,q.x,q.z)>=-1e-11);
  if(cmp.alternative){near(Math.max(...cmp.a.points.map((p,i)=>Math.max(Math.abs(p.b-cmp.alternative.points[i].b),Math.abs(p.y-cmp.alternative.points[i].y)))),0)}
  if(c.yield===0)assert(cmp.a.points.every(q=>Math.abs(q.b)+Math.abs(q.y)+Math.abs(q.x)+Math.abs(q.z)<1e-12))
  cases++
 }
}
const c={yield:.65,clearB:.3,captureB:.15,clearY:.05};
const expected={endpoint:1,burden:5,resolved:5,tracer:6,coupled:6,freeYield:6};
const ranks=Object.fromEntries(Object.keys(expected).map(mode=>[mode,observability(defaults,c,mode).rank]));assert.deepEqual(ranks,expected);
assert.equal(observability(defaults,{...c,yield:0},'coupled').rank,5,'zero-yield measurement must not break symmetry');
assert.equal(observability({...defaults,amp:0},c,'tracer').rank,0,'zero exposure has no reaction-rate signal');
const eig=symmetricEigenvalues([[3,.1],[.1,1]]);near(eig[0],2+Math.sqrt(1.01));near(eig[1],2-Math.sqrt(1.01));
console.log(JSON.stringify({routes:data.routes.length,edges:data.routes.reduce((n,r)=>n+r.edges.length,0),nodes:data.routes.reduce((n,r)=>n+r.nodes.length,0),sources:used.size,cases,maxPrimary,maxCoupled,ranks},null,2));
