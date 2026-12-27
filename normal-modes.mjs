// Optional offline regeneration from the archived, hydrogen-complete starting geometries.
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';

const root=fileURLToPath(new URL('.',import.meta.url));
const scratch=path.join(root,'proof','mopac');
const dataFile=path.join(root,'sources','conformers.json');
const output=path.join(root,'sources','modes.json');
const program='C:/Program Files/moe2026/bin-win64/openmopac.exe';
const digest='1ddb0bc4e3edec5a84f3415d37e4c1062e8bddcfdfe817518029150b21fad9f9';
const elements={1:'H',6:'C',7:'N',8:'O',16:'S',17:'Cl',35:'Br'};
// PubChem CID; proton path in one-based PubChem atom numbers, when changing tautomer.
const targets={
  guanine:[135398634,[2,11,5]],adenine:[190,[1,9,2]],cytosine:[597,[2,5,6,8,4]],thymine:[1135],
  og:[135420630],oa:[5355054],cu:[1174],hx:[135398638,[2,9,4]],xan:[1188,[4,11,6]],
  mt:[65040,[2,6,5,8,4]],hmcy:[70751,[3,7,6,9,5]],fcy:[10986305,[3,6,7,8,4]],
  cacy:[77213,[4,7,8,9,5]],ohc:[3014752,[3,6,7,8,5]],clc:[3083758,[3,6,7,9,5]],
  brc:[75233,[3,6,7,9,5]],clg:[135665267,[3,12,6]],o6mg:[65275,[2,10,3]],
  fu:[304590],tgly:[18058],gh:[45071972],ea:[104994,[2,12,5]],
  formaldehyde:[712],acrolein:[7847],mda:[10964],mgo:[880],glyoxal:[7860],hne:[5283344],
  lysine:[5962],cml:[123800],cysteine:[5862],ss:[67678],met:[6137],meto:[158980],
  lan:[98504],lal:[29269],tyrosine:[6057],diTyr:[107904],pentosidine:[119593],glucosepane:[135565852],
  kme1:[164795],kme2:[193344],kme3:[440120],arginine:[6322],rme1:[132862],adma:[123831],sdma:[169148],
  cysme:[24417],histidine:[6274],his1me:[92105],his3me:[64969],
  acetyl:[92832],propionyl:[6451345],butyryl:[49866729],isobutyryl:[131852761],crotonyl:[91811002],
  bhb:[155487381],malonyl:[89403503],succinyl:[46947876],glutaryl:[122689848],succination:[25060473]
};
// The first PubChem rotamer did not converge reliably for these side chains.
const alternate={
  acetyl:'00016AA000000048',propionyl:'0062709100000033',butyryl:'02F8E7E90000002F',
  isobutyryl:'07DBE9D90000002C',crotonyl:'0578ECBA0000000C',malonyl:'0554306F00000072',
  glutaryl:'07501938000000A1',sdma:'000294BC00000095'
};
const plus=(a,b)=>a.map((v,i)=>v+b[i]);
const minus=(a,b)=>a.map((v,i)=>v-b[i]);
const scale=(a,k)=>a.map(v=>v*k);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const unit=v=>scale(v,1/Math.hypot(...v));
const mean=rows=>scale(rows.reduce(plus),1/rows.length);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const triples=arr=>Array.from({length:arr.length/3},(_,i)=>arr.slice(3*i,3*i+3));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const bondsAt=(m,index)=>m.bonds.filter(([a,b])=>a===index||b===index);
const other=(bond,index)=>bond[0]===index?bond[1]:bond[0];

async function archive(){
  const data=fs.existsSync(dataFile)?read(dataFile):{};
  for(const [id,[cid]] of Object.entries(targets)){
    const conformer=alternate[id];
    if(data[id]?.cid===cid&&data[id].conformer===conformer)continue;
    const record=conformer?`conformers/${conformer}/JSON`:`compound/cid/${cid}/record/JSON?record_type=3d`;
    const res=await fetch(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/${record}`,{signal:AbortSignal.timeout(20000)});
    assert(res.ok,`${id}: PubChem ${res.status}`);
    const p=(await res.json()).PC_Compounds[0],c=p.coords[0],v=c.conformers[0];
    assert(p.id.id.cid===cid&&!p.charge&&p.atoms.element.length<100&&p.atoms.element.every(n=>elements[n]));
    assert(c.aid.every((n,i)=>n===i+1)&&p.atoms.aid.every((n,i)=>n===i+1));
    const xyz=c.aid.map((_,i)=>[v.x[i],v.y[i],v.z[i]]);
    const bonds=p.bonds.aid1.map((n,i)=>[n-1,p.bonds.aid2[i]-1,p.bonds.order[i]]);
    assert(xyz.flat().every(Number.isFinite)&&bonds.every(([a,b,k])=>xyz[a]&&xyz[b]&&[1,2,3].includes(k)));
    data[id]={cid,conformer,atoms:p.atoms.element.map(n=>elements[n]),bonds,xyz};
    fs.writeFileSync(dataFile,JSON.stringify(data));
    console.log('Archived',id,cid);
    await new Promise(resolve=>setTimeout(resolve,300));
  }
}

function prepare(id,data){
  const m=structuredClone(data[id]);
  const [cid,transfer]=targets[id];
  assert(m.cid===cid&&m.conformer===alternate[id],`${id}: run --archive for the selected starting conformer`);
  if(transfer){
    const indices=transfer.map(n=>n-1),from=indices[0],to=indices.at(-1);
    const nh=bondsAt(m,from).find(b=>m.atoms[other(b,from)]==='H');
    assert(nh&&m.atoms[to]==='N'&&bondsAt(m,to).length===2,id);
    const h=other(nh,from);
    const neighbors=bondsAt(m,to).map(b=>m.xyz[other(b,to)]);
    m.xyz[h]=plus(m.xyz[to],unit(minus(m.xyz[to],mean(neighbors))));
    nh[nh.indexOf(from)]=to;
    for(let i=1;i<indices.length;i++){
      const edge=bondsAt(m,indices[i]).find(b=>other(b,indices[i])===indices[i-1]);
      assert.equal(edge[2],i%2?1:2,id);
      edge[2]=3-edge[2];
    }
  }
  return {...m,cids:[cid]};
}

// Align the Watson-Crick edges, then optimize both isolated bases without constraints.
function pair(data,purine,pyrimidine,first,second){
  const a=prepare(purine,data),b=prepare(pyrimidine,data),n=a.atoms.length;
  const orient=(m,indices,sign)=>{
    const [p,q]=indices.map(i=>m.xyz[i-1]);
    const y=unit(minus(q,p)),z=unit(cross(minus(mean(m.xyz),p),y)),x=cross(y,z);
    return m.xyz.map(point=>{
      const r=minus(point,p);
      return [sign*(1.47+dot(x,r)),dot(y,r),sign*dot(z,r)];
    });
  };
  return {atoms:a.atoms.concat(b.atoms),cids:[a.cid,b.cid],xyz:orient(a,first,-1).concat(orient(b,second,1)),
    bonds:a.bonds.concat(b.bonds.map(([i,j,k])=>[i+n,j+n,k])),
    contacts:first.map((v,i)=>[v-1,n+second[i]-1])};
}
function arrayField(text,key){
  const start=text.lastIndexOf('\n '+key);
  assert(start>=0,key);
  const match=text.slice(start).match(/^\s*[^\n=]*\[(\d+)\]=\s*([\d+\-.\s]+)/);
  assert(match,key);
  const values=match[2].match(/[+-]?\d+(?:\.\d*)?/g).map(Number);
  assert.equal(values.length,+match[1],key);
  return values;
}
async function calculate(id,m,attempt=0){
  const ef=alternate[id];
  const stem=`${id}-${ef||'opt'}-${attempt}`;
  const filename=ext=>path.join(scratch,stem+'.'+ext);
  const coords=m.xyz.map((v,i)=>m.atoms[i]+' '+v.map(x=>x.toFixed(8)+' 1').join(' '));
  const job=`PM7 ${ef?'EF ':''}PRECISE GNORM=0.01 XYZ AUX THREADS=1\n${id}\nIsolated neutral geometry\n${coords.join('\n')}\n\nPM7 FORCE PRECISE GEO_DAT="${stem}.arc" AUX THREADS=1\n${id}\nHarmonic analysis\n\n`;
  fs.writeFileSync(filename('mop'),job);
  await promisify(execFile)(program,[stem+'.mop'],{cwd:scratch,timeout:480000,env:{SystemRoot:process.env.SystemRoot,
    TEMP:scratch,TMP:scratch,OMP_NUM_THREADS:'1',MKL_NUM_THREADS:'1',PATH:path.dirname(program)}});
  const aux=fs.readFileSync(filename('aux'),'utf8').replaceAll('\r','');
  const out=fs.readFileSync(filename('out'),'utf8');
  assert(out.includes('JOB ENDED NORMALLY')&&aux.includes('MOPAC_VERSION=23.2.0'),id);
  const gradient=Number([...out.matchAll(/GRADIENT NORM\s*=\s*([\d.]+)/g)].at(-1)?.[1]);
  assert(aux.includes('ATOM_X_FORCE:'),`${id}: missing FORCE geometry (gradient ${gradient})`);
  const dim=3*m.atoms.length,xyz=triples(arrayField(aux,'ATOM_X_FORCE:')),mass=arrayField(aux,'ISOTOPIC_MASSES');
  const freq=arrayField(aux,'VIB._FREQ:'),vectors=arrayField(aux,'NORMAL_MODES['),dipoles=arrayField(aux,'VIB._T_DIP:');
  assert(xyz.length===m.atoms.length&&mass.length===xyz.length&&vectors.length===dim*dim&&freq.length===dim);
  // FORCE prints 3N-6 vibrations first, then the 6 rigid-body coordinates. Never sort the latter in.
  const modes=freq.slice(0,dim-6).map((f,i)=>{
    const u=vectors.slice(i*dim,(i+1)*dim);
    assert(Math.abs(dot(u,u)-1)<0.001);
    return {f,dip:dipoles[i],u:u.map(x=>Math.round(x*10000))};
  });
  if(modes[0].f<=0&&attempt<3){
    const d=triples(modes[0].u).map((v,i)=>scale(v,1/Math.sqrt(mass[i])));
    const k=(attempt%2?-1:1)*0.23*(attempt+1)/Math.max(...d.map(v=>Math.hypot(...v)));
    return calculate(id,{...m,xyz:xyz.map((v,i)=>plus(v,scale(d[i],k)))},attempt+1);
  }
  if(gradient>=.15&&attempt<3)return calculate(id,{...m,xyz},attempt+1);
  assert(gradient<0.15,`${id} residual gradient ${gradient}`);
  assert(modes.every((v,i)=>v.f>0&&v.dip>=0&&(!i||v.f>=modes[i-1].f)),`${id}: nonminimum ${modes[0].f}`);
  for(const [i,j] of m.bonds)assert(Math.hypot(...minus(xyz[i],xyz[j]))<2.25,`${id}: broken bond`);
  for(const [i,j] of m.contacts||[]){
    const dist=Math.hypot(...minus(xyz[i],xyz[j]));
    assert(dist>2.45&&dist<3.45,`${id}: contact ${dist}`);
  }
  return {atoms:m.atoms,bonds:m.bonds,contacts:m.contacts,cids:m.cids,xyz,mass,gradient,modes};
}
if(process.argv.includes('--archive'))await archive();
else{
  assert.equal(createHash('sha256').update(fs.readFileSync(program)).digest('hex'),digest);
  fs.mkdirSync(scratch,{recursive:true});
  const data=read(dataFile),results=fs.existsSync(output)?read(output):{};
  const pairs={gc:['guanine','cytosine',[3,1,6],[2,3,1]],at:['adenine','thymine',[4,5],[3,1]],
    ogc:['og','cytosine',[5,1,7],[2,3,1]],oga:['og','adenine',[3,1],[4,5]]};
  const requested=process.argv.slice(2);
  const ids=[...Object.keys(pairs),...Object.keys(targets)];
  const queue=requested.length?requested:ids.filter(id=>!results[id]).reverse();
  assert(queue.every(id=>ids.includes(id))&&new Set(queue).size===queue.length);
  async function worker(){
    while(queue.length){
      const id=queue.shift();
      try{
        const model=pairs[id]?pair(data,...pairs[id]):prepare(id,data);
        const result=await calculate(id,model);
        console.log(id,result.modes.length,result.modes[0].f,result.gradient);
        results[id]=result;
        fs.writeFileSync(output,JSON.stringify(Object.fromEntries(ids.filter(k=>results[k]).map(k=>[k,results[k]]))));
      }catch(error){console.error(id,error.message.slice(0,155));process.exitCode=1;}
    }
  }
  await Promise.all(Array.from({length:4},worker));
}
