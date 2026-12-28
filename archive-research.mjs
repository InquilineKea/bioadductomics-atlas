// Optional data refresh only. The normal build reads the reviewed snapshots.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';

const file=name=>new URL(`sources/${name}.json`,import.meta.url);
const read=name=>JSON.parse(fs.readFileSync(file(name)));
const save=(name,value)=>fs.writeFileSync(file(name),JSON.stringify(value,null,2)+'\n');
async function download(url){
  const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)});
  assert(res.ok,`${url}: ${res.status}`);
  return res;
}
async function nist(){
  const pm7=read('modes'),output=[];
  for(const [id,cas,name] of [['formaldehyde',50000,'Formaldehyde'],['glyoxal',107222,'Ethanedial'],['acrolein',107028,'Acrolein'],['mgo',78988,'Methyl glyoxal']]){
    const url=`https://cccbdb.nist.gov/energy3x.asp?casno=${cas}&charge=0&method=8&basis=6`;
    const html=await (await download(url)).text();
    const text=html.slice(html.lastIndexOf('You are here:')).replace(/<script[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    assert(text.includes(`(${name}) using model chemistry: B3LYP/cc-pVTZ`));
    const parts=text.split('Energy calculated at B3LYP/cc-pVTZ').slice(1);
    assert.equal(parts.length,id==='acrolein'?2:1);
    if(parts.length===2)assert(text.includes('CS trans')&&text.includes('CS cis'));
    for(const [i,p] of parts.entries()){
      const atoms=[...p.split('Cartesians')[1].split('Atom - Atom')[0].matchAll(/([CHO])\d+ ([-.\d]+) ([-.\d]+) ([-.\d]+)/g)].map(([,a,...v])=>[a,...v.map(Number)]);
      const frequency=p.split('Dep U ')[1].split('Unscaled')[0];
      const bands=[...frequency.matchAll(/(\d+) ([AB](?: [12gu]|['"])) (\d+) (\d+) ([.\d]+) ([.\d]+|&nbsp;) (?:[.\d]+|&nbsp;) (?:[.\d]+|&nbsp;)/g)]
        .map(([,n,s,f,scaled,ir,raman],k)=>{
          assert.equal(+n,k+1);
          return [s.replace(' ',''),+f,+scaled,+ir,raman==='&nbsp;'?null:+raman];
        });
      const charges=[...p.split('Mulliken CHELPG AIM ESP')[1].split('Electric dipole')[0].matchAll(/(\d+) ([CHO]) ([-.\d]+)/g)].map(([,n,a,q],k)=>{
        assert.equal(atoms[k][0],a);return +q;
      });
      const tensor=p.split('Change units.').at(-1).match(/x y z x ([-.\d]+) ([-.\d]+) ([-.\d]+) y ([-.\d]+) ([-.\d]+) ([-.\d]+) z ([-.\d]+) ([-.\d]+) ([-.\d]+)/);
      const dipole=+p.match(/x y z Total &nbsp; [-.\d]+ [-.\d]+ [-.\d]+ ([-.\d]+)/)[1];
      const energy=+p.match(/Energy at 0K ([-.\d]+)/)[1];
      assert.equal(atoms.map(a=>a[0]).sort().join(''),[...pm7[id].atoms].sort().join(''));
      assert.equal(bands.length,pm7[id].modes.length,frequency);
      assert.equal(charges.length,atoms.length);
      const zpe=+p.match(/Unscaled Zero Point Vibrational Energy \(zpe\) ([.\d]+)/)[1];
      assert(Math.abs(bands.reduce((s,b)=>s+b[1]/2,0)-zpe)<bands.length*.26);
      output.push({id,url,conformer:parts.length===1?'':i?'cis':'trans',atoms,charges,bands,dipole,energy,zpe,polar:tensor?.slice(1).map(Number)});
      console.log(id,i,atoms.length,bands.length,dipole,zpe);
    }
  }
  save('benchmarks',output);
}
const extra='39173621 34208049 22076378 29192920 41000060 26400086 24902585 23975029 21491109 37373128 29309825 29181026 38983090 28249157 31992511 27959528 23107776 9492388 30150385 21748595'.split(' ');
extra.push('11978796','10428377','12757388','29140697','18231610','23441119','22300851','23993091','2022748');
extra.push('10801974','10386878','3973770','34011166');
extra.push('27384346','33147986');
const api='https://www.ebi.ac.uk/europepmc/webservices/rest/';
async function bibliography(){
  const refs=read('references'),papers={},added={};
  const ids=[...new Set([...Object.keys(refs).filter(id=>refs[id].pmid),...extra])];
  for(let i=0;i<ids.length;i+=30){
    const batch=ids.slice(i,i+30);
    const q='SRC:MED AND ('+batch.map(id=>'EXT_ID:'+id).join(' OR ')+')';
    const {resultList}=await (await download(api+'search?format=json&resultType=core&pageSize=35&query='+encodeURIComponent(q))).json();
    for(const p of resultList.result){
      const id=p.id;
      assert(p.pmid===id&&batch.includes(id));
      const authors=(p.authorList?.author||[]).map(a=>a.fullName||a.collectiveName).filter(Boolean);
      if(!refs[id]){
        assert(extra.includes(id)&&authors.length&&p.pubYear&&p.title);
        added[id]={title:p.title.replace(/<[^>]+>/g,''),author:authors[0]+(authors.length>1?' et al.':''),
          year:p.pubYear,journal:p.journalInfo.journal.medlineAbbreviation,pmid:id,url:`https://pubmed.ncbi.nlm.nih.gov/${id}/`};
      }
      const flags=(p.pubTypeList?.pubType||[]).filter(s=>/retract|erratum|correct|concern/i.test(s));
      const notices=(p.commentCorrectionList?.commentCorrection||[]).map(c=>[c.type,c.id]).filter(([type])=>type&&/retract|erratum|correct|concern/i.test(type));
      papers[id]={authors,pmc:p.pmcid,doi:p.doi,flags:flags.length?flags:undefined,notices:notices.length?notices:undefined};
    }
    assert(batch.every(id=>papers[id]));
  }
  const anchors='38942948 36197742 31672919 35011250 34157651 29478872 28380375 22542751 39173621 24916017 22076378 15677467 10976109 39891998 40827554 29394048 30369833 19093874 22542751 23378590 24902585 26400086 38983090 28249157 31992511 42963374 41743125 28485537 31791064 34795246 30278231 29309825 34115837 41000060 23107776 3805008 24134651 28592682 30150385 28846053'.split(' ');
  for(const id of new Set([...anchors,...extra,'23787467','22689617','18324789','41844803','42035904'])){
    if(!papers[id])continue;
    await wait(180);
    const result=await (await download(`${api}MED/${id}/references?format=json&pageSize=1000`)).json();
    if(result.hitCount)papers[id].cites=[...new Set(result.referenceList.reference.filter(x=>x.source==='MED'&&x.id!==id&&papers[x.id]).map(x=>x.id))];
  }
  console.log('Papers',ids.length,'direct citation edges',Object.values(papers).flatMap(p=>p.cites||[]).length);
  save('literature',{retrieved:new Date().toISOString().slice(0,10),added,papers});
}
if(process.argv[2]==='nist')await nist();
else if(process.argv[2]==='papers')await bibliography();
else throw Error('Choose nist or papers for an explicit data-only refresh.');
