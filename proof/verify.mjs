import fs from 'node:fs';
import {execFileSync,spawn} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {forceFixture} from './force-fixture.mjs';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const profile=fileURLToPath(new URL('./viewer',import.meta.url));
const edge=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
  '--headless','--mute-audio','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-extensions',
  '--disable-sync','--disable-background-networking','--disable-component-update','--disable-breakpad',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost','--remote-debugging-port=0',
  `--user-data-dir=${profile}`,'about:blank'
],{stdio:['ignore','ignore','pipe']});
let sock,seq=0,sessionId;
const pending=new Map(),issues=[];
function send(method,params={},target=sessionId){
  return new Promise((resolve,reject)=>{
    pending.set(++seq,{resolve,reject});
    sock.send(JSON.stringify({id:seq,method,params,sessionId:target}));
  });
}
async function run(expression,userGesture=false){
  const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function shot(file){
  const r=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync('proof/'+file+'.png',Buffer.from(r.data,'base64'));
}
const metrics=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
async function visit(path){
  await run(`location.hash=${JSON.stringify(path)}`);
  await wait(80);
  const state=await run(`[$('nav a[aria-current]').textContent,document.body.scrollWidth-innerWidth,document.querySelectorAll('.record').length]`);
  if(state[1]>0)issues.push([path,state]);
  return state;
}
try{
  const url=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Browser startup timed out')),18000);
    edge.stderr.on('data',chunk=>{
      const address=chunk.toString().match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[a-f0-9-]+)/i);
      if(address){clearTimeout(timer);resolve(address[1]);}
    });
  });
  sock=new WebSocket(url);
  await new Promise(res=>sock.onopen=res);
  sock.onmessage=ev=>{
    const msg=JSON.parse(ev.data);
    if(msg.method==='Runtime.exceptionThrown')issues.push(msg.params.exceptionDetails.exception?.description);
    if(!pending.has(msg.id))return;
    const task=pending.get(msg.id);pending.delete(msg.id);
    if(msg.error)task.reject(Error(msg.error.message));else task.resolve(msg.result);
  };
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  sessionId=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await send('Page.enable');await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await metrics(1440,1000);
  await send('Page.navigate',{url:pathToFileURL('Protein Damage Atlas.html').href});
  await wait(500);
  console.log('Loaded:',await run('document.title'),issues);
  assert(await run(`$('.hero .primary').hash==='#studio?tool=universe'&&!$('a[href$=".pdf"],button.print')`));
  assert(await run(`Array.from(document.querySelectorAll('.labTrails a')).every(a=>Object.hasOwn(studioTools,new URLSearchParams(a.hash.split('?')[1]).get('tool')))`));
  await shot('home');
  const check=await run(`({badSites:rows.filter(r=>[...r.target].some(c=>!names[c])),lab:lab.length,sources:allRefs.length,invalidSources:allRefs.filter(r=>!r.title||!r.journal||!r.year||r.title.includes('&lt;')).length})`);
  console.log(check);
  assert.deepEqual(check,{badSites:[],lab:27,sources:await run('Object.keys(refs).length'),invalidSources:0});
  assert(check.sources>=434);
  const count=await run('rows.length');
  assert(count>=326);
  // Sample actual Web Audio output upstream of the muted browser's speakers.
  await run(`(()=>{
    window.audioProbes=[];
    window.channels=[];
    window.panners=[];
    const pan=AudioContext.prototype.createStereoPanner;
    AudioContext.prototype.createStereoPanner=function(){
      const node=pan.call(this);panners.push(node);return node;
    };
    window.soundBuffers=[];
    const makeBuffer=AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource=function(){
      const node=makeBuffer.call(this);soundBuffers.push(node);return node;
    };
    const connect=GainNode.prototype.connect;
    GainNode.prototype.connect=function(dest,...args){
      if(dest===this.context.destination){
        const analyser=this.context.createAnalyser();
        analyser.fftSize=4096;connect.call(this,analyser);audioProbes.push(analyser);
        if(channels.length<2){
          const splitter=this.context.createChannelSplitter(2);
          connect.call(this,splitter);
          channels.push([0,1].map(i=>{
            const channel=this.context.createAnalyser();
            channel.fftSize=4096;splitter.connect(channel,i);return channel;
          }));
        }
      }
      return connect.call(this,dest,...args);
    };
    window.signal=(node=audioProbes.at(-1))=>{
      const a=new Float32Array(node.fftSize);
      node.getFloatTimeDomainData(a);
      const crossings=a.reduce((n,v,i)=>n+(v>0&&a[i-1]<=0),0);
      return {peak:Math.max(...a),hz:crossings*node.context.sampleRate/a.length,state:node.context.state};
    };
    // Observe inputs to the real renderer, without changing its camera or timing.
    const render=moleculeView;
    moleculeView=(canvas,...args)=>{
      const view=render(canvas,...args),{move,mode}=view;
      view.mode=(vectors,d)=>{canvas.vectors=vectors;canvas.samples=[];mode(vectors,d);};
      view.move=d=>{
        if(canvas.samples&&audioProbes.length&&canvas.samples.length<150){
          canvas.samples.push([audioProbes.at(-1).context.currentTime,d]);
        }
        move(d);
      };
      return view;
    };
    window.sameVector=(selector,id,n,rotation)=>{
      const m=structures[id],u=m.modes[n-1].u,actual=$(selector).vectors;
      const expected=m.mass.map((mass,i)=>{
        const p=u.slice(i*3,i*3+3).map(x=>x/10000/Math.sqrt(mass));
        return rotation?rotatePoint(rotation,p):p;
      });
      return [1,-1].some(sign=>expected.every((p,i)=>p.every((v,j)=>Math.abs(actual[i][j]-sign*v)<1e-10)));
    };
  })()`);
  const checkPitch=async expected=>{
    await wait(300);
    const sample=await run('signal()');
    assert(sample.state==='running'&&sample.peak>.001&&Math.abs(sample.hz-expected)<16,JSON.stringify({sample,expected}));
  };
  // Fit the measured displacements to a sine at the expected display rate.
  // Let phase vary: switching eigenvectors must not force a return to rest.
  const checkMotion=async(selector,rate,amplitude)=>{
    const samples=await run(`$(${JSON.stringify(selector)}).samples`);
    assert(samples.length>=4,`${selector}: insufficient motion samples`);
    const [start]=samples[0];
    const residuals=Array.from({length:360},(_,p)=>Math.sqrt(samples.reduce((sum,[t,d])=>{
      const prediction=amplitude*Math.sin(2*Math.PI*((t-start)*rate+p/360));
      return sum+(d-prediction)**2;
    },0)/samples.length));
    assert(Math.min(...residuals)<.015,`${selector}: expected ${rate} cycles/s, error ${Math.min(...residuals)} A: ${JSON.stringify(samples.filter((_,i)=>i%5===0))}`);
  };
  const studioKeys=await run('Object.keys(studioTools)');
  assert.equal(studioKeys.length,41);
  const control=async(key,expression)=>{
    const result=await run(`(async()=>{${expression}})()`,true);
    assert(result,`${key} failed: ${JSON.stringify(issues)}`);
  };
  // Capture generated documents in memory without creating user downloads.
  const captureExport=async(button,check)=>control('Export '+button,`
    let file;
    const save=downloadFile;
    try{
      downloadFile=(name,text,type)=>{file={name,text,type};};
      $('#${button}').click();
    }finally{downloadFile=save;}
    if(!file)return false;
    const svg=file.type==='image/svg+xml'?new DOMParser().parseFromString(file.text,'image/svg+xml'):null;
    if(svg&&(!svg.querySelector('svg[viewBox]')||svg.querySelector('parsererror')))return false;
    const data=JSON.parse(svg?svg.querySelector('metadata').textContent:file.text);
    return ${check};`);
  const studioCheck=async key=>{
    await visit('studio?tool='+key);
    const check=await run(`!!$('#workArea')?.childElementCount&&!$('#workArea').innerText.includes('undefined')`);
    if(!check)assert.fail(`${key} failed: ${JSON.stringify(issues)} ${await run(`$('#workArea')?.innerText.match(/.{0,75}undefined.{0,75}/g) || $('#workArea')?.innerText.slice(0,300)`)}`);
  };
  const lifeViews=await run(`Object.entries(lifeSections).flatMap(([tool,views])=>Object.keys(views).map(view=>'studio?tool='+tool+'&view='+view))`);
  const checkLifeLayouts=async()=>{
    for(const path of lifeViews){
      await visit(path);
      assert(await run(`!!$('#lifeBody')?.childElementCount&&!/NaN|undefined/.test($('#lifeBody').innerText)&&
        [...document.querySelectorAll('#lifeBody .labPaper,#lifeBody .labStage')].every(e=>e.scrollWidth<=e.clientWidth+1)`),path+JSON.stringify(issues));
    }
  };
  for(const key of studioKeys){
    await studioCheck(key);
    await shot('lab-'+key);
    if(key==='lineage'){
      await run(`$('.lifeTabs').scrollIntoView()`);await shot('chemical-tree');
      await control('Shared crosslink and residue filtering',`
        if($('#treeRecords').value!=='glucosepane')return false;
        $('[data-partner="R"]').click();
        if($('#treeRecords').value!=='glucosepane'||!location.hash.includes('aa=R'))return false;
        for(const aa of lifeResidues){
          $('#lifeAlphabet [data-aa="'+aa+'"]').click();
          if(!$('#treeRecords').value||!$('#treeEntry .cite'))return false;
        }
        $('#treeQuery').value='not a derivative';$('#treeQuery').oninput();
        return $('#treeRecords').disabled;`);
      await visit('studio?tool=lineage&view=origins&id=cml');
      await captureExport('routeSave',`data.paths.length===4&&data.sources['8626637']&&data.reverse`);
      await visit('studio?tool=lineage&view=later&id=allysine&depth=1');
      await control('Expand a generation',`
        if($('#routePick').options.length!==3)return false;
        $('#routeDepth').value=3;$('#routeDepth').oninput();
        return $('#routePaths').textContent.includes('Merodesmosine')&&$('#routePaths').textContent.includes('Histidinohydroxymerodesmosine');`);
    }
    if(key==='isomers'){
      await control('Mass-neutral comparisons',`
        for(const option of $('#silentID').options){
          $('#silentID').value=option.value;$('#silentID').onchange();
          if(!$('#silentRead .cite')||!$('#silentRead').textContent.includes('0.000000'))return false;
        }
        return true;`);
      await visit('studio?tool=isomers&view=stereo&id=asp&state=0');
      await control('Independent linkage and inversion',`
        $('#stereoLink').click();$('#stereoFlip').click();
        if(!$('#stereoRead').textContent.includes('D-isoAsp'))return false;
        for(const option of $('#stereoID').options){
          $('#stereoID').value=option.value;$('#stereoID').onchange();
          const before=$('#stereoRead svg').outerHTML;$('#stereoFlip').click();
          if(before===$('#stereoRead svg').outerHTML)return false;
        }
        return true;`);
    }
    if(key==='exposome'){
      await captureExport('exSave',`data.routes.length===26&&data.sources['30857166']`);
      await visit('studio?tool=exposome&view=recorders&carrier=hb&days=120');
      assert(await run(`$('#pulseValues').textContent.includes('Red cells 0.0%')&&$('#carrierRead mark').textContent==='V'`));
      await visit('studio?tool=exposome&view=dark&carrier=alb&id=A12');
      await captureExport('bloodSave',`data.features.length===43&&data.selected==='A12'&&data.sources['27684351']`);
      const next=await run(`$('#bloodRead a[href*="delta="]').hash.slice(1)`);
      await control('Distinct peaks at one m/z',`
        $('#bloodExample').click();$('#bloodRead [data-feature="H4"]').click();
        return $('#bloodID').value==='H4'&&$('#bloodRead').textContent.includes('3.4 min apart');`);
      await run(`$('#lifeBody').scrollIntoView()`);await shot('blood-signals');
      await visit(next);
      assert(await run(`Math.abs(+$('#queryDelta').value-31.98983)<.002`));
      await visit('studio?tool=exposome&view=artifacts');
      await control('Select reduction',`$('#workupClear').click();[...$('#workupSteps').children].find(b=>b.textContent==='Reduction').click();
        return $('#workupRead').textContent.includes('A43')&&!$('#workupRead').textContent.includes('FFI');`);
    }
    if(key==='outcomes'){
      await captureExport('censusSave',`data.study.id==='boneLinks'&&data.study.values[0][2]===24.9`);
      await control('Compare axes',`
        $('#censusScale').value='log';
        for(const o of $('#censusPanel').options){
          $('#censusPanel').value=o.value;$('#censusPanel').onchange();
          if(!$('#censusNote .cite')||$('#censusBars').innerHTML.includes('NaN'))return false;
        }
        return true;`);
      await visit('studio?tool=outcomes&view=effects&id=glucosepane');
      await captureExport('effectSave',`data.finding.kind==='Prediction'&&data.sources['24060753']&&data.sources['42035904']`);
      await visit('studio?tool=outcomes&view=recovery&id=meto2&days=30&half=30');
      assert(await run(`$('#replacementRead').textContent.startsWith('50%')&&$('#repairProfile').textContent.includes('Sulfone')`));
      await visit('studio?tool=outcomes&view=access');
      await captureExport('accessSave',`data.selected===58&&data.anchors[0].author===34&&data.anchors[0].atom==='SG'`);
      await run(`$('.lifeTabs').scrollIntoView()`);await shot('site-crowding');
      await control('Observation versus residue compatibility',`
        if(!$('#accessRead').textContent.includes('Experimental model'))return false;
        $('#accessAgent').value='fl';$('#accessAgent').onchange();
        if(!$('#accessRead').textContent.includes('outside the selected'))return false;
        $('#accessProtein').value='3L1G';$('#accessProtein').onchange();
        return $('#accessRead').textContent.includes('Human sample');`);
      await control('Reference chain neighborhoods',`
        for(const o of $('#accessProtein').options){
          $('#accessProtein').value=o.value;$('#accessProtein').onchange();
          for(const s of $('#accessSite').options){
            $('#accessSite').value=s.value;$('#accessSite').onchange();
            if(!$('#accessRead .cite')||/NaN|undefined/.test($('#lifeBody').innerHTML))return false;
          }
        }
        return true;`);
    }
    if(key==='hyp'){
      await control('Ring pucker and scan state',`
        if($('#hypPucker').textContent!=='Exo'||!$('#hypDetail').textContent.includes('Water DFT'))return false;
        const before=$('#hypView').toDataURL();
        $('#hypCurve [data-hyp-point="1"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
        if($('#hypPucker').textContent!=='Endo'||before===$('#hypView').toDataURL())return false;
        $('#hypMD [data-ff="ff14SB"]').click();
        if(!$('#hypRuns').textContent.includes('786 transitions')||$('#hypField').value!=='ff14SB')return false;
        for(const name of Object.keys(hypScans)){
          $('#hypScan').value=name;$('#hypScan').onchange({target:$('#hypScan')});$('#hypWorst').click();
          if(!$('#hypNumbers').textContent||$('#hypNumbers').textContent.includes('NaN'))return false;
        }
        $('#hypPsi').click();
        return $('#hypNumbers').textContent.includes('+3.79')&&location.hash.includes('scan=psi_exo')&&
          $('#hypDetail').textContent.includes('continuation')&&!$('#hypDetail').textContent.includes('Water DFT');`);
      await captureExport('hypSave',`data.scan==='psi_exo'&&data.points[data.point].index===19&&data.points[data.point].angle===-90&&data.ff==='C36m'`);
      await captureExport('hypData',`data.completed===73&&data.dynamics.C36m.n_transitions===6&&data.scans.pucker.points.length===13`);
      await visit('studio?tool=proteome&view=sites&chem=hydroxylation&aa=P');
      assert(await run(`$('#siteCount').innerText.startsWith('367 ')&&!!$('#siteScope a[href*="tool=hyp"]')`));
      await visit('studio?tool=proteome&id=P02452&pos=1164');
      await control('Collagen hydroxylation layer',`
        if(!$('#residueCard').innerText.includes('Pro986'))return false;
        $('[data-layer="hydroxylation"]').click();
        return !$('#residueCard').innerText.includes('Pro986');`);
      await visit('studio?tool=ms&id=hyp3');
      assert(await run(`$('#msPosition').value==='7'&&!!$('[data-ms="hyp4"]')&&!!$('[data-ms="hypox"]')`));
      await visit('index?q=hydroxylproline');
      assert(await run(`['hyp3','hyp4','hypox'].every(id=>!!$('[data-entry="'+id+'"]'))`));
      await run(`$('[data-entry="hyp4"]').click()`);
      assert(await run(`!!$('#detail a[href="#studio?tool=hyp"]')&&$('#detail').textContent.includes('4-Hyp')`));
      await run(`$('#detail').close()`);
    }
    if(key==='architecture'){
      await control('Bridge clocks and connectivity',`
        if(!$('#loomPicked').textContent.includes('37 y retained')||!$('#loomTitle').textContent.includes('formed at 52'))return false;
        $('#loomBreak').click();
        if(!$('#loomRead').textContent.includes('still connects'))return false;
        $('#loomBars [data-layout=cluster]').click();
        if(!$('#loomRead').textContent.includes('no covalent path'))return false;
        $('#loomBars [data-layout=spread]').click();
        $('#loomColor').value='source';$('#loomColor').onchange({target:$('#loomColor')});
        return $('#loomLegend').textContent.includes('sugar')&&location.hash.includes('cut=4')&&$('#loomMolecule').width>0;`);
      await run(`$('.loomTransport').scrollIntoView()`);await shot('collagen-time-machine');
      await captureExport('loomSave',`data.selected.bridgeAge===33&&data.selected.atoms.length===62&&data.events.length===8&&
        data.comparison[0].fragments.tethered&&!data.comparison[1].fragments.tethered&&data.refs.every(r=>r.url.startsWith('https:'))`);
      await captureExport('loomSVG',`svg.querySelectorAll('[data-bridge]').length===8&&data.parameters.age===85`);
      await control('Early sugar, delayed closure and atom picking',`
        const age=n=>{$('#loomAge').value=n;$('#loomAge').dispatchEvent(new Event('input'));};
        $('#loomStop').click();age(19);
        if(!$('#loomInspector').hidden||!$('#loomTotal').textContent.includes('0 bridges'))return false;
        age(50);
        if(!$('#loomTotal').textContent.includes('4 bridges')||!$('#loomKeys').textContent.includes('Closes at 52'))return false;
        age(52);$('#loomKeys [data-bridge="5"]').click();
        if(!$('#loomDates').textContent.includes('0 y'))return false;
        age(85);$('#loomNetwork [data-bridge="1"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
        if(!$('#loomTitle').textContent.includes('formed at 24'))return false;
        $('#loomAtom').value=1;$('#loomAtom').dispatchEvent(new Event('change'));
        if(!$('#loomPicked').textContent.includes('no date assigned')||!$('#loomActions a[href*="labels=0"]'))return false;
        $('#loomPlay').click();
        if($('#loomAge').value!=='17'||!$('#loomInspector').hidden)return false;
        await new Promise(resolve=>setTimeout(resolve,400));$('#loomPlay').click();
        if(+$('#loomAge').value<=17||$('#loomPlay').textContent!=='Play years')return false;
        age(100);
        return $('#loomTotal').textContent==='5 bridges'&&$('#loomPlay').textContent==='Replay from 17';`);
      await visit('studio?tool=architecture&age=85&bridge=5&layout=loop&cut=4&atom=13');
      assert(await run(`$('#loomPicked').textContent.includes('glucose C5')&&$('#loomActions a[href*="carbon=4"]')!==null`));
      await visit(await run(`$('#loomActions a[href*="carbon=4"]').hash`));
      assert(await run(`$('#fragmentNote').textContent.includes('C5 → C13')`));
      for(const id of ['glucosepane','pentosidine','ss','lan','lal','diTyr']){
        await visit('studio?tool=architecture&view=gallery&id='+id);
        await control('Gallery '+id,`
          const bond=$('#bridgeBond'),id=${JSON.stringify(id)};
          if(!bond||$('#bridgeModel').width===0||$('.bridgeShelf [aria-current] span').textContent!==molecularNames[id])return false;
          for(const n of [bond.options.length-1,0]){
            $('#bridgeInk [data-edge="'+n+'"] path').dispatchEvent(new MouseEvent('click',{bubbles:true}));
            if(+bond.value!==n||!$('#bridgeLength').textContent.startsWith(bond.selectedOptions[0].textContent))return false;
          }
          return !$('#plateRead').innerText.includes('NaN')&&!!$('#plateActions a[href*="tool=force"]');`);
      }
      await run(`$('.bridgeShelf').scrollIntoView()`);await shot('crosslink-gallery');
      await captureExport('plateSVG',`data.id==='diTyr'&&data.selected.join(',')==='9,10,1'&&
        svg.querySelectorAll('[data-edge]').length===data.sideChainBonds.length`);
      await visit(await run(`$('#plateActions a[href*="tool=force"]').hash`));
      assert(await run(`$('#pullA').value==='8'&&$('#pullB').value==='9'&&$('#forceModel').value==='diTyr'`));
    }
    if(key==='universe'){
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
      await control('Camera handoff',`
        $('#scaleRun').click();
        await new Promise(resolve=>setTimeout(resolve,350));
        if(!$('#scaleArt').style.transform.startsWith('scale(1.'))return false;
        $('[data-stop="4"]').click();
        if(!$('.scaleAfter')||$('#scaleView').hidden)return false;
        $('#scaleRun').click();
        $('#scaleView').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
        return $('#scaleRun').textContent==='Play journey';`);
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      await control('Eleven scales',`
        for(const [n,b] of [...document.querySelectorAll('[data-stop]')].entries()){
          b.click();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          if(+$('#scaleRange').value!==n+1||$('#scaleView').hidden!==(n<4)||$('#scaleArt').hidden!==(n>=4)||
            !$('#scaleCard a')||document.querySelectorAll('#scaleCard dd').length!==4)throw Error('Scale metadata '+n);
          if(n===5&&!$('#scaleCard').textContent.includes('1.328'))return false;
          if(n===8){
            const before=$('#scaleView').toDataURL();
            $('#isoDensity').value=.04;$('#isoDensity').dispatchEvent(new Event('input'));
            if(!$('#scaleCard').textContent.includes('0.040')||$('#scaleView').toDataURL()===before)throw Error('Density contour');
          }
          if(n===9){
            const before=$('#scaleView').toDataURL();
            $('#scalePhase').value='lumo';$('#scalePhase').dispatchEvent(new Event('change'));
            if(!$('#scaleCard').textContent.includes('LUMO')||$('#scaleView').toDataURL()===before)throw Error('Orbital phase');
          }
        }
        return sameVector('#scaleView','glucosepane',1);`);
      await control('Mode in the journey',`
        $('#bigSound').click();
        $('#modeStrip0 input').value=96;$('#modeStrip0 input').dispatchEvent(new Event('input'));
        return sameVector('#scaleView','glucosepane',96)&&$('#scalePiano').hash.endsWith('mode=96');`);
      const pitch=await run('structures.glucosepane.modes[95].f');
      await checkPitch(pitch);await checkMotion('#scaleView',pitch/1024,.24);
      await captureExport('scaleSave',`data.scene===11&&data.mode===96&&data.cm===structures.glucosepane.modes[95].f&&data.scenes[10].scale.includes('96')`);
      await run(`$('#scaleBack').click();`);
      await wait(200);
      assert(await run(`$('#scaleMode').hidden&&signal().peak<.001`));
      await run(`$('[data-stop="8"]').click();$('#universeStage').scrollIntoView({block:'center'})`);
      await shot('valence-density');
      assert(await run(`window.dispatchEvent(new Event('beforeprint'));$('#book').childElementCount===0`));
      const sceneLink=await run('location.hash.slice(1)');
      await visit('studio?tool=universe');
      await visit(sceneLink);
      assert(await run(`$('#scaleRange').value==='9'&&$('#isoDensity').value==='0.04'&&$('#scalePhase').value==='lumo'`));
    }
    if(key==='knowledge'){
      await control('Coverage lenses',`
        if(!$('#auditRead').textContent.includes('Glucosepane')||!$('[data-audit="glucosepane"]'))return false;
        for(const b of page.querySelectorAll('[data-lens]')){
          b.click();
          if(!$('#auditGrid [aria-current]')||!$('#auditRead .auditAsk'))return false;
        }
        $('[data-audit="k2p"] button').click();
        if(!$('#auditRead').textContent.includes('Missouri'))return false;
        $('#auditReset').click();
        $('#auditAxis').value='spectra';$('#auditState').value='direct';$('#auditState').onchange();
        return !!$('[data-audit="d:og"]')&&!$('[data-audit="glucosepane"]');`);
      await captureExport('auditSave',`data.profiles.length>0&&data.profiles.every(p=>p.cells.spectra.state==='direct'&&data.sources[p.cells.spectra.refs[0]].url&&p.question)`);
      await control('Profile search',`
        $('#auditReset').click();$('#query').value='r:ceg';$('#query').oninput();
        $('[data-audit="r:ceg"] [data-axis="site"]').click();
        return $('#auditRead details[open]').textContent.includes('transcript');`);
      const profileLink=await run('location.hash.slice(1)');
      await visit('studio?tool=knowledge');
      await visit(profileLink);
      assert(await run(`$('#query').value==='r:ceg'&&$('#auditRead details[open]').textContent.includes('transcript')`));
    }
    if(key==='secondary'){
      await captureExport('allSteps',`data.historyChapters.length===11&&data.historyEdges.length===87&&data.historyEdges.every(e=>data.records[e.to]&&data.sources[e.refs[0]])`);
      await control('Branch atlas',`
        for(const b of page.querySelectorAll('[data-chapter]')){
          b.click();
          if(!$('#chapterRead [aria-pressed=true]')||!$('#historyRead [data-parent]'))return false;
        }
        $('[data-chapter="8"]').click();$('[data-outcome="arginoline"]').click();
        if(!$('#historyRead').textContent.includes('Proposed route'))return false;
        $('[data-parent="hlknl"]').click();
        if($('#historyNode').value!=='hlknl')return false;
        $('#historyNode').value='fl';$('#historyNode').dispatchEvent(new Event('change'));
        return !!$('[data-history="glucosepane"]');`);
      await visit('studio?tool=secondary&id=glucosepane&chapter=9&carbon=4');
      assert(await run(`$('#carbonTrack').value==='4'&&$('#historyRead').textContent.includes('C4 remains')`));
    }
    if(key==='bench'){
      await captureExport('benchSVG',`data.selected==='CML'&&data.points.length===20&&Math.abs(data.rho-.440767)<.00001`);
      await captureExport('benchSave',`data.sources.some(r=>r.pmid==='27092586')&&data.adductBench.hydration.rows.length===10`);
      await captureExport('waterSVG',`data.selected==='II'&&data.rows[1][5]===-6.93`);
      await control(key,`
        $('#benchSubstrate').value='CEL';$('#benchSubstrate').onchange();
        $('#ringPH').value=7.7;$('#ringPH').oninput();
        $('#benchMedium').value='water';$('#benchMedium').onchange();
        return $('#benchRead').textContent.includes('No paired AUC')&&$('#ringRead').innerText.includes('50.00%')&&
          $('#deckPreview').textContent.includes('CPCM(Water)');`);
      await visit('studio?tool=bench&id=glucosepane');
      await control('Hydration controls',`
        if($('#workArea').firstElementChild.id!=='hydrationPanel'||!$('#waterRead').innerText.includes('581.80'))return false;
        $('#waterChoice').value='VII';$('#waterChoice').onchange();
        return $('#waterRead').innerText.includes('3330.83')&&$('#waterRead').innerText.includes('-12.95');`);
      await shot('glucosepane-water');
    }
    if(key==='fork'){
      await control('Two competing paths',`
        $('#forkStop').click();
        if(!$('#forkMemory').textContent.includes('100.00%'))return false;
        $('#forkLeft').value=$('#forkRight').value;$('#forkLeft').dispatchEvent(new Event('change'));
        return $('#forkLeft').value!==$('#forkRight').value&&$('#forkPlot svg')&&$('#forkEvidence').textContent.includes('cleavage');`);
      await captureExport('forkExport',`data.series.length===101&&data.settings.frac===0&&data.branches[0].to==='cmlfl'&&Math.abs(data.series.at(-1).carried-data.series.at(-1).late)<1e-8`);
      const state=await run('location.hash.slice(1)');
      await visit('studio?tool=fork&id=soh&left=sulfenamide');
      assert(await run(`$('#forkLeft').value==='sulfenamide'&&$('#forkRight').options.length===4`));
      await visit(state);
      assert(await run(`$('#forkLeft').value==='cmlfl'&&$('#fork-exposure').value==='0'`));
    }
    if(key==='force'){
      await control('Static load',`
        const old=$('#loadedView').toDataURL();
        $('#extensionPm').value=-1;$('#extensionPm').oninput();
        return $('#loadedView').toDataURL()!==old&&$('#pullCurve').textContent.includes('-2.36');`);
      await captureExport('pullSave',`data.staticLoad.extensionPm===-1&&data.staticLoad.displacementPm.length===62&&data.staticLoad.energyKJmol>0`);
      await run(`$('#pullExperiment').scrollIntoView({block:'center'})`);await shot('static-pull');
      await captureExport('pullPlotSave',`data.contributions.length===180&&data.atomPairOneBased.join(',')==='24,29'&&data.selectedModeOneBased===1`);
      await control('Axial response',`
        if(!sameVector('#forceView','glucosepane',1))return false;
        $('#pullChoices [data-pull-mode="2"]').click();
        if(!sameVector('#forceView','glucosepane',2))return false;
        $('#pullLabel').value='H';$('#pullLabel').onchange();
        return $('#forceMatch').innerText.includes('PM7 #2')&&$('#forcePiano a').href.includes('labels=');`);
      await captureExport('pullSave',`data.isotopeElement==='H'&&Math.abs(data.stiffnessNewtonsPerMetre-2.368)<.001&&data.comparison.matches.length===180`);
      await visit('studio?tool=force&id=ss');
      await control('Cystine response',`
        $('#sulfurPair').click();
        return $('#forceValue').textContent.includes('197.9')&&sameVector('#forceView','ss',22);`);
      await visit('studio?tool=force&id=formaldehyde&import=1');
      await control('Local force file',`
        const load=async text=>{
          const dt=new DataTransfer();dt.items.add(new File([text],'synthetic.hess'));
          $('#forceFile').files=dt.files;await $('#forceFile').onchange();
        };
        await load(${JSON.stringify(forceFixture())});
        if(!$('#forceStatus').innerText.includes('Loaded 6 positive modes'))return false;
        $('#leadingMode').click();
        await load(${JSON.stringify(forceFixture(-1))});
        if(!$('#forceStatus').innerText.includes('Imaginary')||$('#forcePiano a'))return false;
        $('#listenMode').click();
        const v=$('#forceView').vectors;
        return $('#modeStrip0 input').value==='6'&&v[0][0]*v[1][0]<0&&Math.abs(v[0][0]*16+v[1][0]*12)<1e-8;`);
      await checkPitch(1566.93538);await checkMotion('#forceView',1566.93538/1024,.24);
      await captureExport('pullSave',`data.source.sha256==='ee0748055a8b54207cf403545d402d3be7ea60091a510372d3035312135e18a4'&&data.selectedModeOneBased===6`);
      await control('Return from local Hessian',`
        $('#forceRestore').click();$('#leadingMode').click();
        return $('#forceOrigin').textContent.includes('PM7')&&sameVector('#forceView','formaldehyde',+$('#modeStrip0 input').value);`);
    }
    if(key==='proteome'){
      await control('Residue tracks',`
        if($('#positionName').textContent!=='K92'||!$('.seqScale .overlap')||!$('#residueCard a[href*="3L1G"]'))return false;
        for(const toggle of document.querySelectorAll('.siteSwitches button')){
          toggle.click();
          if(toggle.getAttribute('aria-pressed')!=='false'||!location.hash.includes(toggle.dataset.layer))return false;
          if(toggle.dataset.layer==='access'&&$('#residueCard a[href*="3L1G"]'))return false;
          if(toggle.dataset.layer==='damage'&&$('#residueCard').textContent.includes('Fructosyllysine'))return false;
          if(toggle.dataset.layer==='rna'&&$('.proteinContext').textContent.includes('nTPM'))return false;
          if(toggle.dataset.layer==='ms'&&$('.proteinContext').textContent.includes('MS intensity'))return false;
          toggle.click();
        }
        $('.seqScale button[data-res="166"]').click();
        if(!location.hash.includes('pos=166')||$('.samePosition'))return false;
        $('#seqGoto').value=92;$('#seqGoto').onchange();
        $('#sharePosition').click();
        return $('#investigationHash').value===location.hash&&!!$('.samePosition');`);
      await captureExport('savePosition',`data.sequence.length===175&&data.sites[0].site==='K92'&&
        data.sites[0].context.some(f=>f.pdb==='3L1G'&&f.atom==='NZ'&&f.area>0)&&data.sources['25636230'].url.includes('10.1007')`);
      await run(`$('.siteSwitches').scrollIntoView({block:'start'})`);
      await shot('sequence-map');
      await control(key,`
        const search=$('#proteinQuery');
        search.value='pep:AHDGGR';search.oninput();
        if($('#positionName').textContent!=='A1209'||document.querySelectorAll('.peptideHit').length!==6)return false;
        $('#seqLetters [data-res="1211"]').click();
        if(!$('#residueCard').innerText.includes('racemization'))return false;
        search.value='1ebm';search.oninput();
        if(!$('#humanFocus a[href*="1EBM"]')||!$('#humanFocus').textContent.includes('OGG1'))return false;
        search.value='ALB';search.oninput();
        return !!$('#humanFocus a[href*="site=34"]')&&$('#humanFocus').textContent.includes('P02768');`);
      await captureExport('proteinSave',`data.entries[0][0]==='P02768'&&data.license.includes('by/4.0')`);
      await visit('studio?tool=proteome&view=sites&chem=glycation&partner=ptm&life=retained');
      await control('Glycation overlap',`
        if(!$('#siteFound a[href*="P02511&pos=92"]')||document.querySelectorAll('#siteFound article').length!==1)return false;
        $('[data-preset="functional"]').click();$('#shareSites').click();
        return $('#investigationHash').value.includes('partner=functional')&&$('#investigationHash').value.includes('life=retained')&&
          $('#siteFound').innerText.includes('mimic')&&$('#siteFound').innerText.includes('acetyllysine');`);
      await captureExport('siteSave',`data.sites.length===1&&data.sites[0].marks[0].refs.includes('11369851')&&
        data.sites[0].time.tissue==='lens'&&data.sites[0].damage[0].record==='fl'&&data.sources['24128140'].url`);
      await run(`$('#investigationHash').hidden=true;$('.residueTabs').scrollIntoView()`);await shot('glycation-overlap');
      await control('Filtered site export and cell half-lives',`
        let csv;
        const save=downloadFile;
        try{downloadFile=(name,text)=>{csv=text;};$('#siteCsv').click();}finally{downloadFile=save;}
        if(csv.split('\\r\\n').length!==2||!csv.includes('P02511')||!csv.includes('10.1021/bi400638s'))return false;
        $('[data-preset="cells"]').click();
        if(!$('#siteCount').textContent.startsWith('43 '))return false;
        $('#siteMore').click();
        if(!$('#sitePage').textContent.startsWith('13'))return false;
        $('[data-preset="all"]').click();
        $('#rs-q').value='TUBB4B K58';$('#rs-q').dispatchEvent(new Event('input',{bubbles:true}));
        if(!$('#siteFound a[href*="P68371&pos=58"]'))return false;
        $('#rs-grade').value='human';$('#rs-grade').dispatchEvent(new Event('input',{bubbles:true}));
        return $('#siteSave').disabled&&$('#siteCsv').disabled&&!$('#siteFound article');`);
      await visit('studio?tool=proteome&id=P02511&pos=92&hide=binding,life');
      assert(await run(`!$('.seqScale .binding')&&!$('.proteinContext a[href*="clock"]')&&$('#positionName').innerText==='K92'`));
      await visit(await run(`$('#residueCard a[href*="competition"]').hash`));
      assert(await run(`$('#backbone').value===residueIndex.proteins.P02511.seq.slice(84,99)&&$('#mark7').parentElement.textContent.includes('K8')`));
      await visit('studio?tool=protein&id=3L1G&site=92');
      assert(await run(`$('#pdbSite').value==='92'&&!!$('a[href*="P02511&pos=92"]')&&$('#workArea').innerText.includes('56.27')`));
    }
    if(key==='scheck'){
      await captureExport('studyDownload',`data.scheckData.dial.rows.length===3&&data.sources.every(r=>r.pmid)`);
      await control(key,`
        $('#dialTime').value=48;$('#dialTime').onchange();
        return $('#dialResult').innerText.includes('27.0%')&&$('#dialSite').innerText.includes('No 48 h');`);
      for(const n of [11,14,16,20,23,24,25]){
        await visit('studio?tool=scheck&id='+n);
        await control('Scheck #'+n,`
          if($('#studyPick').value!=='${n}')return false;
          if(${n}===14){
            $('#peptideClock').value='After dilution';$('#peptideClock').onchange();
            return $('#peptideReport').innerText.includes('13.88')&&!$('#peptideReport').innerText.includes('25.3');
          }
          if(${n}===11)return $('#studyArea').innerText.includes('6.42');
          if(${n}===25)return $('#survivalRead').innerText.includes('remaining');
          const before=$('#studyFinding').innerText;
          $('[data-reading="1"]').click();
          return $('#studyFinding').innerText!==before;`);
      }
    }
    if(key==='tour'){
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
      await control('Camera sweep',`
        $('#tourPlay').click();
        const canvas=$('#tourCanvas'),frame=()=>canvas.toDataURL(),before=frame();
        await new Promise(resolve=>setTimeout(resolve,500));
        $('#tourPlay').click();
        return before!==frame()&&$('#tourPlay').innerText==='Play tour';`);
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      await control('NMR ensemble',`
        $('#nmrMember').value=25;$('#nmrMember').oninput({target:$('#nmrMember')});
        $('[data-scene="3"]').click();
        return $('#tourRead').innerText.includes('A:LYS90')&&$('#tourRead').innerText.includes('24');`);
      await captureExport('tourSave',`data.id==='2L7U'&&data.model===25&&data.counts[0][1]===24`);
      await visit('studio?tool=tour&id=6VZX&scene=3');
      await shot('helix3D');
      await captureExport('tourSave',`data.activeZeroBased.length===3&&data.result.fluctuation<data.base.fluctuation`);
      await control('Helix mechanics',`
        $('[data-lock="1"]').click();$('#helixMode').value=7;$('#helixMode').oninput();$('#helixPlay').click();
        return $('#tourRead').textContent.includes('2 extra springs · mode 7')&&$('#tourCanvas').vectors.length===72;`);
      await visit('studio?tool=tour&id=1EBM');
      await control('OGG1 pair',`
        $('[data-scene="2"]').click();
        return $('#tourRead').textContent.includes('2.77 Å')&&$('#tourRead').textContent.includes('A:GLY42');`);
      await shot('bound-oxoguanine');
      await control('Free-base mode',`
        $('[data-scene="3"]').click();$('#listenMode').click();const input=$('#modeStrip0 input');
        input.value=21;input.oninput();
        return sameVector('#tourCanvas','og',21);`);
      await checkPitch(761.9);await checkMotion('#tourCanvas',761.9/1024,.24);
      await run(`$('[data-scene="1"]').click()`);
      assert(await run(`audioProbes.at(-1).context.state==='closed'`));
    }
    if(key==='graph')await captureExport('saveGraph',`data.nodes.some(n=>n.id==='site:1AO6:34'&&n.uniprotPosition===58)&&data.nodes.some(n=>n.id==='paper:10976109'&&n.url===refs['10976109'].url)`);
    if(key==='space')await captureExport('spaceFigure',`data.scores.length===65&&data.selected==='propionyl'`);
    if(key==='twins')await captureExport('twinSave',`data.population.forms.reduce((n,[,v])=>n+v,0)===data.settings.count`);
    if(key==='spectra')await captureExport('saveIR',`data.unscaledCm===structures[data.id].modes[data.mode-1].f&&data.observed.length>0`);
    if(key==='unknown')await captureExport('saveMatches',`data.visiblePairs.length===10&&data.remaining===5`);
    if(key==='graph')await control(key,`
      const node=$('#nodeChoice');
      node.value='record:glucosepane';node.onchange({target:node});
      if(!$('#datedClaims').innerText.includes('Bone collagen'))return false;
      $('#asOf').value=2006;$('#asOf').oninput();
      if($('#datedClaims').innerText.includes('Bone collagen')||!$('#datedClaims').innerText.includes('dermal'))return false;
      $('#nowGraph').click();$('#hasData').value='repair';$('#needsData').value='history';$('#hasData').onchange();
      if(!$('#gaps [data-graph="record:meto2"]')||$('#gaps [data-graph="record:meto"]'))return false;
      $('#gaps [data-graph="record:meto2"]').click();
      $('#releaseHours').value=0;$('#releaseHours').oninput();
      return node.value==='record:meto2'&&$('#releaseRead').innerText.includes('100.00%');`);
    if(key==='space')await control(key,`
      if(document.querySelectorAll('#spacePlot [data-model-key]').length!==modelIds.length)return false;
      $('#spaceMatches [data-model-key="lysine"]').click();
      return $('#spaceRead').textContent.includes('1.000 /')&&$('#spaceModel').value==='lysine';`);
    if(key==='twins')await control(key,`
      if(!$('#twinRead').innerText.includes('1000 simulated'))return false;
      $('#nextMarked').click();$('#birthEvent').click();
      if(!$('#eventState').innerText.includes('0000'))return false;
      $('#lastEvent').click();
      if(!$('#individual [data-event]'))return false;
      $('#hazardon').value=0;$('#hazardon').dispatchEvent(new Event('input',{bubbles:true}));
      if(!$('#twinSave').disabled)return false;
      $('#twinOptions').requestSubmit();
      return $('#twinRead h2').textContent.includes('0.00%')&&$('#individual').innerText.includes('No chemical events')&&
        $('#forms h3').innerText.includes('1 sampled')&&!$('#twinSave').disabled;`);
    if(key==='twins'){
      await visit('studio?tool=twins&id=hne');
      await captureExport('twinSave',`data.settings.estimates.length===5&&data.expected[0]>.95&&data.individual.state[0]===1&&data.settings.sites.slice(1).every(([,k])=>k==='hne')`);
      await control('Albumin history',`
        $('#individual [data-event]').click();
        return $('#carrierTime').textContent.includes('Step 1')&&$('#eventState').innerText.includes('10000')&&$('#twinRead').innerText.includes('95.81%');`);
    }
    if(key==='compare'){
      assert(await run(`Object.keys(transformations).every(k=>{
        const {a,b,pairs,rotation,delta}=alignModels(k);
        return delta.every(Number.isFinite)&&pairs.every(([i,j])=>a.atoms[i]===b.atoms[j])&&
          Math.abs(vDot(cross3(rotation[0],rotation[1]),rotation[2])-1)<1e-6&&
          a.bonds.every(([i,j])=>{const mapping=Object.fromEntries(pairs);return !(i in mapping&&j in mapping)||b.bonds.some(([x,y])=>x===mapping[i]&&y===mapping[j]||y===mapping[i]&&x===mapping[j])})
      })`));
      assert(await run(`(()=>{
        const before=['#side0','#side1'].map(id=>$(id).toDataURL());
        $('#side0').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));
        return ['#side0','#side1'].every((id,i)=>$(id).toDataURL()!==before[i]);
      })()`));
      assert(await run(`$('#matchMode').click();$('#superpose').click();[...document.querySelectorAll('[data-map]')].slice(0,4).forEach(b=>b.click());$('#geometry').textContent.includes('°')&&!!$('.overlay')`));
      await visit('studio?tool=compare&id=butyryl');
      assert(await run(`!audioProbes.length&&$('#toneHz').value.includes(' / ')`));
      await run(`$('#band1').value=37;$('#band1').onchange();$('#listenMode').click()`,true);
      await checkPitch(1024.42);
      assert(await run(`audioProbes.length===2&&signal(audioProbes[0]).peak>.001`));
      assert(await run(`sameVector('#side0','lysine',52)&&sameVector('#side1','butyryl',38,alignModels('butyryl').rotation)`));
      await wait(370);
      await checkMotion('#side0',1864.35/1024,.24);
      await checkMotion('#side1',1024.42/1024,.24);
      await run(`$('#stereo').click()`);
      // Let pre-pan samples leave the analyser windows, then measure both
      // frequency and isolation. AudioParam values alone cannot prove routing.
      await wait(300);
      assert.deepEqual(await run(`panners.slice(-2).map(node=>node.pan.value)`),[-1,1]);
      const stereo=await run(`channels.map(pair=>pair.map(node=>signal(node)))`);
      for(const [i,hz] of [1864.35,1024.42].entries()){
        assert(stereo[i][i].peak>.001&&Math.abs(stereo[i][i].hz-hz)<16,JSON.stringify(stereo));
        assert(stereo[i][1-i].peak<.00001,JSON.stringify(stereo));
      }
      await run(`$('#toneSide').value='1';$('#toneSide').onchange()`);
      await checkPitch(1024.42);
      assert.equal(await run(`$('#toneHz').value`),'1024.42 Hz');
      await run(`$('#plot1 [data-band="84"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
      await checkPitch(2668.12);
      assert(await run(`$('#band1').value==='84'&&sameVector('#side1','butyryl',85,alignModels('butyryl').rotation)&&$('#modeStrip1 input').value==='85'`));
      await run(`$('#modeStrip0 input').value=16;$('#modeStrip0 input').dispatchEvent(new Event('input'));$('#toneSide').value='0';$('#toneSide').onchange()`);
      await checkPitch(529.98);
      assert(await run(`sameVector('#side0','lysine',16)&&$('#side0').parentElement.querySelector('a').hash.endsWith('mode=16')`));
      await run(`$('#matchMode').click();$('#toneSide').value='both';$('#toneSide').onchange()`);
      await checkPitch(await run(`structures.butyryl.modes[+$('#band1').value].f`));
      await run(`$('#listenMode').scrollIntoView({block:'center'})`);
      await shot('pair-audio');
    }
    if(key==='electrons'){
      assert(await run(`(()=>{
        const c=$('#orbView'),a=c.toDataURL();
        $('#orbType').value='lumo';$('#orbType').onchange();const b=c.toDataURL();
        $('#orbType').value='potential';$('#orbType').onchange();
        return a!==b&&b!==c.toDataURL()&&$('#orbLegend').textContent.includes('e/Å')&&$('#chargeAtom').length===structures.og.atoms.length;
      })()`));
      await shot('lab-potential');
    }
    if(key==='network'){
      assert(await run(`$('#branch').value='RNA';$('#branch').onchange();$('#web button').click();$('#edgeDetail').innerText.includes('Carboxyethylguanosine')&&[...document.querySelectorAll('[data-node]')].every(b=>b.dataset.node.startsWith('r:'))`));
      assert(await run(`reactionSteps.every(([a,b])=>pathways.some(p=>p.links.includes(a)&&p.links.includes(b)))`));
      await visit('studio?tool=network&id=glucose&node=fl');
      assert(await run(`$('[data-follow="ddo"]').click();$('[data-follow="glucosepane"]').click();$('#edgeDetail h3').textContent==='Glucosepane'`));
    }
    if(key==='aging')assert(await run(`$('.tissueChart').textContent.includes('2000')&&document.querySelectorAll('.anatomy a').length===7`));
    if(key==='kinetics')assert(await run(`(()=>{
      const base={on:1,concentration:1,repair:0,halfLife:0,off:0};
      $('#irreversible').click();$('#conc').value=0;$('#conc').dispatchEvent(new Event('input',{bubbles:true}));
      return Math.abs(reactionModel(base).fraction(Math.LN2)-.5)<1e-12&&reactionModel({...base,off:1}).limit===.5&&$('#rateResults').innerText.includes('0.000%')&&$('#rateResults').innerText.includes('Not inferred')&&shiftedRate(1,50,20,30)>1&&shiftedRate(1,50,20,20)===1;
    })()`));
    if(key==='protein')assert(await run(`$('[data-neighbor]').click();$('#readSite1').textContent.includes('CYS34 SG')&&Object.values(pockets).every(p=>p.sites.every(s=>s.atoms[s.focus][0].endsWith(s.res+s.seq)&&s.area>=0))`));
    if(key==='rna')assert(await run(`$('#rnaEvidence').value='Artifact';$('#rnaEvidence').dispatchEvent(new Event('input',{bubbles:true}));$('#rnaDetail').innerText.includes('thiouridines')&&document.querySelectorAll('[data-rna]').length===1`));
    if(key==='ms')assert(await run(`(async()=>{
      const seq='PEPTIDE',p=composition([...[...seq].map(c=>residueFormula[c]),'H2O']);
      if(Math.abs(p.mass-799.359964)>1e-6||Math.abs(isotopeEnvelope(p,2)[0][1]-400.687258)>1e-6)return false;
      const dt=new DataTransfer();dt.items.add(new File(['mz,intensity\\n98.06004,400\\n98.060045,350'],'ms.csv'));
      $('#peakFile').files=dt.files;await $('#peakFile').onchange();
      return document.querySelectorAll('.foundIon').length===1&&$('#precursorHits').textContent.includes('GALA')&&document.querySelectorAll('[data-localize]').length===2;
    })()`));
    if(key==='spectra')assert(await run(`$('[data-ir="1746.1"]').click();$('#bandComparison').textContent.includes('1841.02')&&$('#bandComparison').textContent.includes('94.92')`));
    if(key==='unusual')assert(await run(`$('#query').value='pulcherosine';$('#query').dispatchEvent(new Event('input',{bubbles:true}));!!$('#rareList [data-entry="pulcher"]')`));
    if(key==='sound'){
      await control(key,`
        if(soundBuffers.length||!$('#playingNotes').textContent.includes('995.76'))return false;
        $('#pinNote').click();$('#keys button').click();$('#pinNote').click();$('#playChord').click();
        if(soundBuffers.length!==2||soundBuffers.at(-1).buffer.duration!==4)return false;
        $('#soundMap').value='octaves';$('#soundMap').onchange();
        if($('#exportWhat').textContent!=='Chord'||!$('#playingNotes').textContent.includes(' / '))return false;
        $('#stopNotes').click();$('#allHeavy').click();$('#sweep').click();
        return $('#massState').textContent.includes('H15')&&soundBuffers.at(-1).buffer.duration>15;`);
      await wait(300);
      assert(await run(`$('#playingNotes').textContent.startsWith('Mode '+$('#pianoMode').value+' ·')&&
        $('#exportWhat').textContent==='Sweep'&&$('#playingNotes').textContent.includes('Hz')&&soundBuffers.at(-1).context.state==='running'`));
      await run(`$('#stopNotes').click();$('#resetMass').click();$('#bondRanks button').click()`,true);
      assert(await run(`$('#playingNotes').textContent.startsWith('Mode '+(+$('#bondRanks button').dataset.note+1)+' ')`));
      await control('Glide and beats',`
        $('#beat').click();
        if(!$('#exportWhat').textContent.includes('Beat pair'))return false;
        $('#stopNotes').click();$('#allHeavy').click();$('#glide').click();
        return $('#exportWhat').textContent.includes('glissando')&&$('#playingNotes').textContent.includes('Illustrative glide');`);
    }
    if(key==='sound'){
      await visit('studio?tool=sound&id=propionyl&group=donor');
      await control('Local sonification',`
        $('#playFragment').click();
        return $('#fragmentNotes').children.length===6&&Math.abs(soundBuffers.at(-1).buffer.duration-1.32)<.001;`);
      await captureExport('fragmentSave',`data.atomsOneBased.join(',')==='12,13,14'&&data.modes.every(m=>m.share>=0&&m.share<=1)`);
    }
    if(key==='mechanism'){
      assert(await run(`soundBuffers.every(n=>n.context.state==='closed')`));
      for(const id of await run('Object.keys(mechanismPaths)')){
        await visit('studio?tool=mechanism&id='+id);
        await control(key,`
          for(const btn of page.querySelectorAll('[data-step]')){
            btn.click();if(!$('#reactionFrame').innerText.includes('balanced'))return false;
          }
          return $('#stageType').textContent.includes('PM7');`);
      }
      await visit('studio?tool=mechanism&id=glucosepane&step=ddo');
      assert(await run(`$('#reactionFrame').textContent.includes('Dideoxyosone')`));
      await run(`$('#tracer').value='5';$('#nextStep').click();$('#traceLinks a').click()`);
      await wait(150);
      assert(await run(`$('#soundModel').value==='glucosepane'&&$('#isotope').value==='17'&&$('#massState').textContent.startsWith('C18')`));
    }
    if(['metabolism','secondary','cell'].includes(key))await control(key,`
      const nodes=page.querySelectorAll('button[data-path],button[data-zone]');
      for(const btn of nodes){
        const name=btn.dataset.zone?'zone':'path',id=btn.dataset[name];
        page.querySelector('button[data-'+name+'="'+id+'"]').click();
        if(!page.querySelector('[data-example],[data-route-key]'))return false;
      }
      return nodes.length>5;`);
    if(key==='metabolism')await control(key,`
      $('#routeDomain').value='RNA';$('#routeDomain').dispatchEvent(new Event('input',{bubbles:true}));
      return !!$('[data-route-key="r:ceg"]')&&!$('[data-route-key="mgh1"]')&&$('#branchProduct').innerText.includes('RNA');`);
    if(key==='cell'){
      await visit('studio?tool=metabolism&id=succinyl');
      await run(`$('#branchRead a[href*="tool=cell&id=succinyl"]').click()`);
      await wait(150);
      await control('Cell map to TCA',`
        if($('#zoneBranch').value!=='6'||!$('#environment .sharedExample[data-example="succinyl"]'))return false;
        $('#zoneKeys [data-zone="2"]').click();
        return !!$('#environment .sharedExample[data-example="h3succ"][aria-pressed=true]')&&location.hash.includes('id=h3succ');`);
      await shot('cell-branch');
    }
    if(key==='accumulation')await control(key,`
      $('#reroll').click();
      if(!$('#historyReport').textContent.includes('Seed 18'))return false;
      $('#historyKind').selectedIndex=0;$('#historyKind').onchange();
      for(let i=0;i<5;i++)$('#stress'+i).value=0;
      $('#stress1').dispatchEvent(new Event('input',{bubbles:true}));
      return $('#historyReport').textContent.includes('0 / 138 sites');`);
    if(key==='clock')await control(key,`
      if(!$('#strata').innerText.includes('74.36%')||!$('#comparePools').innerText.includes('11.7'))return false;
      $('#retained').click();
      if(!$('#strata h2').innerText.includes('100.00%'))return false;
      $('#cutAge').value=8;$('#cutAge').dispatchEvent(new Event('input',{bubbles:true}));
      if(!$('#strata h2').innerText.startsWith('0.00%'))return false;
      $('#birth').value=0;
      $('#clockPreset').value=6;$('#clockPreset').dispatchEvent(new Event('change'));
      if(!$('#timeline').textContent.includes('74 y mean residence'))return false;
      $('#clockPreset').value=4;$('#clockPreset').dispatchEvent(new Event('change'));
      return $('#timeline').textContent.includes('80 years mean')&&$('#timeline').textContent.includes('100.00%');`);
    if(key==='repair')await control(key,`
      $('[data-pair="fl,glucosepane"]').click();
      if(!$('#fateRead').innerText.includes('FN3K')||!$('#fateRead').innerText.includes('No route assigned'))return false;
      $('#repairOutcome').value='Excision';$('#repairOutcome').dispatchEvent(new Event('input',{bubbles:true}));
      if(!$('[data-fate="d:spiro"]')||$('[data-fate="meto"]'))return false;
      $('#repairOutcome').value='';$('#query').value='sulfiredoxin';$('#query').dispatchEvent(new Event('input',{bubbles:true}));
      return !!$('[data-fate="so2"]')&&$('#fateRead').textContent.includes('peroxiredoxins');`);
    if(key==='secondary')await control(key,`
      $('#carbonTrack').value=4;$('#carbonTrack').onchange();
      $('[data-history="cmlfl"]').click();
      if(!$('#historyRead').innerText.includes('leaves with erythronic acid'))return false;
      $('[data-history="glucosepane"]').click();
      if(!$('#historyRead').innerText.includes('remains on this branch'))return false;
      $('#historyNode').value='d:og';$('#historyNode').onchange({target:$('#historyNode')});
      return $('#carbonChoice').hidden&&!!$('[data-history="d:spiro"]')&&!!$('[data-history="d:gh"]');`);
    if(key==='springs')await control(key,`$('#endpointB').value=11;$('#endpoints').onchange();
      const before=$('#mobility').innerText;$('#lockSpring').click();
      if(!$('#cutResult').textContent.includes('Still tethered'))return false;
      const change=$('#mobility').innerText!==before&&$('#graphSize').textContent.includes('1 added');
      $('#unlockSpring').click();return change&&$('#mobility').innerText===before&&$('#cutResult').textContent.includes('ends separate');`);
    if(key==='springs'){
      await control('Collagen',`
        $('#networkType').value='1QSU';$('#networkType').onchange();
        if(!$('#anchorRead').innerText.includes('9.33')||!$('#graphSize').innerText.includes('89 nodes'))return false;
        $('#endpointB').value=73;$('#endpoints').onchange();
        return $('#anchorRead').innerText.includes('Missing side-chain anchor');`);
      await shot('crystal');
      await control('Local import',`
        const files=new DataTransfer();files.items.add(new File([collagen['1BKV'].coordinates],'test.pdb'));
        $('#importKind').value='other';$('#structureFile').files=files.files;await $('#importGeometry').onclick();
        return $('#networkType').value==='local'&&$('#importState').textContent.includes('1–89');`);
    }
    if(key==='competition'){
      await control(key,`$('#mark1').value='butyryl';$('#mark4').value='kme1';$('#formSites').onchange();
        if(!$('#formRead').innerText.includes('84.057515')||!$('#states').innerText.includes('occupied'))return false;
        $('#tryMethyl').click();
        return $('#splitRead').innerText.includes('16 of 18')&&$('#splitRead').querySelectorAll('.occupied').length===3;`);
      await shot('two-lysines');
    }
    if(key==='periodic')await control(key,`const n=page.querySelectorAll('.tiles button').length;
      $('#facet').value='Fate';$('#tileSite').value='K';$('#massOnly').click();
      return n===rows.length&&!!$('#tileGrid [data-entry="propionyl"]')&&!$('#tileGrid [data-entry="succination"]');`);
    if(key==='periodic'){
      await visit('studio?tool=periodic&branch=6&axis=repair');
      await control('Evidence tiles',`
        if(document.querySelectorAll('#tileGrid .chemTile').length!==2)return false;
        const item=$('#tileGrid [data-entry="succinyl"]').parentElement;
        const state=knowledgeProfile('succinyl').cells.repair.state;
        $('[data-rating="'+state+'"]').click();
        return location.hash.includes('state='+state)&&!!$('#tileGrid a[href*="id=succinyl&field=repair"]');`);
    }
    if(key==='unknown')await captureExport('saveMatches',`data.peptideAlternatives.some(g=>g.ids.includes('kme1')&&g.ids.includes('acetyl'))`);
    if(key==='unknown')await control(key,`
      if([...document.querySelectorAll('#ambiguity [data-entry]')].map(el=>el.dataset.entry).join(',')!=='propionyl,acrma')return false;
      const encode=async values=>{
        const stream=new Blob([new Float64Array(values)]).stream().pipeThrough(new CompressionStream('deflate'));
        return btoa(String.fromCharCode(...new Uint8Array(await new Response(stream).arrayBuffer())));
      };
      const arr=async (code,v)=>'<binaryDataArray><cvParam accession="MS:'+code+'"/><cvParam accession="MS:1000523"/><cvParam accession="MS:1000574"/><binary>'+await encode(v)+'</binary></binaryDataArray>';
      const xml='<mzML><spectrum defaultArrayLength="2"><cvParam accession="MS:1000511" value="2"/>'+await arr(1000514,[140.107,218.08])+await arr(1000515,[100,1])+'</spectrum></mzML>';
      const dt=new DataTransfer();dt.items.add(new File([xml],'test.mzML'));
      $('#msEvidence').files=dt.files;await $('#msEvidence').onchange();
      if(!$('#msNotice').innerText.includes('2 peaks')||$('#matches [data-entry]').dataset.entry!=='propionyl'||!$('#matches').innerText.includes('Present'))return false;
      $('#observedRT').value='5';$('#standardRows').value='propionyl,3,\\nacrma,5,';$('#standards').oninput();
      if($('#matches [data-entry]').dataset.entry!=='acrma'||!$('#matches').innerText.includes('Outside'))return false;
      $('#clearEvidence').click();$('#openList').value='42.0105 42.0106 17';$('#openList').oninput();
      if(!$('#histogram [data-bin]')||!$('#bridgeMass').textContent.includes('m/z')||$('#matches').innerText.includes('Present'))return false;
      $('[data-case="midal"]').click();
      if(!$('#ambiguity h2').innerText.startsWith('4 assignments'))return false;
      $('#hypothesisB').value=$('#hypothesisA').value;
      $('#hypothesisB').dispatchEvent(new Event('change',{bubbles:true}));
      if($('#hypothesisA').value===$('#hypothesisB').value)return false;
      $('#knownSite').value='K';$('#knownSite').oninput();
      if(!$('#ambiguity').innerText.includes('mass cannot separate'))return false;
      $('#standardRows').value='ddo,4,\\nhmg,4.3,';$('#observedRT').value='4.15';$('#standards').oninput();
      if(!$('#ambiguity').innerText.includes('Overlapping windows'))return false;
      $('#knownSite').value='R';$('#knownKind').value='Residue bridge';$('#knownKind').oninput();
      return $('#matches [data-entry]').dataset.entry==='midal'&&$('#ambiguity h2').innerText.startsWith('1 assignment');`);
    if(key==='quantum')await captureExport('bandSave',`data.bands.length===6&&data.bands[0].pmMode===2&&data.stats.scaled.mae<data.stats.harmonic.mae`);
    if(key==='quantum')await control(key,`
      $('#bandSubset').value='stretch';$('#bandSubset').onchange();
      if($('#bandResiduals').querySelectorAll('a').length!==3)return false;
      $('#electronicState').value='0';$('#electronicState').onchange();
      if(!$('#stateValues').textContent.includes('1.326')||!$('#geometrySource').textContent.includes('calculation'))return false;
      $('#electronicState').value='2';$('#electronicState').onchange();
      if(!$('#stateValues').textContent.includes('1.323')||!$('#geometrySource').textContent.includes('Experiment'))return false;
      for(let i=0;i<benchmarks.length;i++){
        $('#dftModel').value=i;$('#dftModel').onchange();
        if(page.querySelectorAll('#dftTable tbody tr').length!==benchmarks[i].bands.length)return false;
      }
      return $('#ntos').innerText.includes('64.00%')&&$('#solvent').innerText.includes('1.9296');`);
    if(key==='evidence')await control(key,`
      if(allFields().some(k=>recordPapers(k).some(id=>!refs[id])))return false;
      const db=JSON.parse(JSON.stringify(atlasDataset()));
      if(db.schema!=='residua/2.8'||db.rows.length!==rows.length||db.lab.length!==27||!db.claimHistory.dgmgo||db.graph.edges.length<2100||
        db.knowledge.profiles.length!==allFields().length||db.universe.length!==11||db.glucoseDensity.blocks.length!==62||
        Object.keys(db.forceAnchors).length!==6||!db.adductBench.hydration||
        db.complexes['2L7U'].models.length!==25||db.humanIndex.entries.length!==20414||!db.adductBench.rings)return false;
      $('#dossier').value='hemithio';$('#dossier').onchange();
      if(!$('#claimTrail').textContent.includes('SIRT2'))return false;
      $('#paperFilter').value='lab';$('#paperFilter').onchange();
      if(document.querySelectorAll('#pubList button').length!==27)return false;
      $('#paperFilter').value='flag';$('#paperFilter').onchange();
      if(!Object.values(publisherCorrections).every(([doi])=>Object.keys(refs).some(k=>paperNotice(k).includes(doi))))return false;
      $('#pubList [data-paper="23335782"]').click();
      return $('#pubRead').innerText.includes('43122497')&&paperGraph('29394048').includes('28412346')&&bibtexFor('39173621').includes('10.1016/j.str.2024.07.018');`);
    assert.deepEqual(issues,[]);
  }
  console.log('Research tools checked:',studioKeys.length,issues);
  assert(await run(`audioProbes.every(p=>p.context.state==='closed')`));
  await visit('studio?tool=sound&id=propionyl&mode=20');
  await control('Follow isotope rank change',`
    $('#allHeavy').click();
    return $('#pianoMode').value==='22'&&$('#massState').innerText.includes('native #20 → #22');`);
  await run(`$('#compareIsotopes').click()`);
  await wait(280);
  await control('Isotope comparison',`
    $('#listenMode').click();
    return $('#modeStrip1 input').value==='22'&&$('#trackRead').innerText.includes('0.901')&&$('#mixRead').innerText.includes('0.9838')&&sameVector('#side0','propionyl',20);`);
  await checkPitch(443.51319);
  await checkMotion('#side1',443.51319/1024,.24);
  await captureExport('trackFigure',`data.beforeMode===20&&data.afterMode===22`);
  await captureExport('trackExport',`Math.abs(data.isotopeTransform.Jtranspose[19][21]-.98375)<.0001`);
  await control('Isotope motion',`
    const m=structures.propionyl,x=isotopeModel(m,new Set(m.atoms.flatMap((s,i)=>s==='H'?[i]:[])));
    const v=modeVectors(x,21).flat(),w=$('#side1').vectors.flat();
    if(Math.abs(Math.abs(vDot(v,w)/vDot(v,v))-1)>1e-8)return false;
    $('#sameRank').click();if($('#modeStrip1 input').value!=='20')return false;
    $('#matchMode').click();$('#overlapMap').scrollIntoView({block:'center'});
    return $('#modeStrip1 input').value==='22';`);
  await shot('isotope-tracking');
  await visit('studio?tool=accumulation&id=1AO6&rates=hne');
  await control('Albumin estimates',`
    if($('#poolSite').length!==5||!$('#historyReport').textContent.includes('CYS34: 2.89%'))return false;
    $('#hneDose').value=0;$('#hneDose').dispatchEvent(new Event('input',{bubbles:true}));
    return $('#historyReport').textContent.includes('0 / 5 sites');`);
  await visit('studio?tool=protein&id=2CV5-A&site=79');
  assert(await run(`['kme2','kme3','succinyl'].every(k=>$('#workArea a[href="#molecules?id='+k+'"]'))`));
  await visit('studio?tool=protein&id=1HK0&site=111');
  assert(await run(`$('#pdbSite').value==='111'&&!!$('#workArea a[href="#molecules?id=cysme"]')`));
  await visit('studio?tool=network&id=tca&node=aco2sc');
  assert(await run(`$('#edgeDetail h3').textContent.includes('Aconitase')`));
  await visit('studio?tool=ms&id=propionyl');
  assert(await run(`['propionyl','acetonyl','acrma'].every(k=>$('[data-ms="'+k+'"]'))`));
  await visit('molecules?id=propionyl&mode=34');
  assert(await run(`$('#toneHz').value==='995.76 Hz'&&$('#frequency').textContent==='995.76'&&
    $('#terahertz').textContent==='29.852 THz'&&$('#listenMode').getAttribute('aria-pressed')==='false'`));
  await run(`$('#listenMode').click()`,true);
  await checkPitch(995.76);
  await shot('mode-audio');
  await run(`$('#nextMode').click()`);
  await checkPitch(1035.92);
  assert(await run(`sameVector('.modelStage canvas','propionyl',35)`));
  await run(`$('#toneScale').value='octaves';$('#toneScale').onchange()`);
  await checkPitch(1035.92*29979245800/2**35);
  await run(`$('#modeSpeed').value='.5';$('#modeSpeed').onchange();$('#modeStrip0 input').value=90;$('#modeStrip0 input').dispatchEvent(new Event('input'))`);
  const pitch=2825.89*29979245800/2**35;
  await checkPitch(pitch);
  assert(await run(`sameVector('.modelStage canvas','propionyl',90)&&$('#modeSelect').value==='89'&&$('#frequency').textContent==='2825.89'`));
  await wait(450);
  await checkMotion('.modelStage canvas',pitch/2048,.2);
  await run(`$('#toneScale').value='number';$('#toneScale').onchange();$('#modeSpeed').value=1;$('#modeSpeed').onchange();
    $('#modePlot [data-band="33"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
  await checkPitch(995.76);
  const pulse=await run(`(async()=>{
    const levels=[];
    for(let i=0;i<24;i++){
      await new Promise(r=>setTimeout(r,50));
      levels.push([$('.modelStage canvas').samples.at(-1)[1],signal().peak]);
    }
    const extremes=levels.sort((a,b)=>a[0]-b[0]);
    $('#pulseMode').click();
    return [extremes[0],extremes.at(-1)];
  })()`);
  assert(pulse[1][1]>1.6*pulse[0][1],JSON.stringify(pulse));
  await checkPitch(995.76);
  await checkMotion('.modelStage canvas',995.76/1024,.2);
  await run(`$('#playMode').click()`);
  await wait(230);
  assert.equal(await run(`signal().peak`),0);
  await run(`$('#playMode').click();$('#listenMode').click()`,true);
  assert(await run(`$('#listenMode').getAttribute('aria-pressed')==='false'&&$('#playMode').getAttribute('aria-pressed')==='true'`));
  await run(`$('#listenMode').click();$('[data-model="butyryl"]').click()`,true);
  await wait(230);
  assert(await run(`signal().peak===0&&$('#playMode').getAttribute('aria-pressed')==='false'`));
  console.log('Offline Web Audio: pitch, active eigenvectors, scaled motion, synchronized pulse, comparison and audio lifecycle checked.');
  await visit('molecules');await wait(200);await shot('3d-lab');
  const rendered=await run(`(()=>{
    const canvas=$('.modelStage canvas'),rect=canvas.getBoundingClientRect();
    const img=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);
    const filled=img.data.filter((v,i)=>i%4===3&&v>0).length;
    return {filled,x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2),modes:totalModes,models:modelIds.length}
  })()`);
  console.log('3D viewer:',rendered);
  assert(rendered.filled>8000&&rendered.models===65&&rendered.modes===4191);
  const {x,y}=rendered;
  const canvasHash=`(()=>{const c=$('.modelStage canvas');const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=7;for(let i=0;i<a.length;i+=44)h=(h*31+a[i])|0;return h})()`;
  const rest=await run(canvasHash);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1,buttons:1});
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:x+74,y:y+51,buttons:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:x+74,y:y+51,button:'left',buttons:0});
  assert.notEqual(await run(canvasHash),rest);
  await send('Input.dispatchMouseEvent',{type:'mouseWheel',x,y,deltaX:0,deltaY:-145});
  await wait(150);
  assert(await run(`parseInt($('#zoomRead').textContent)>100`));
  assert(await run(`$('#fitModel').click();$('#zoomRead').textContent==='100%'`));
  assert.equal(await run(canvasHash),rest);
  assert(await run(`$('#pickAtom').value=2;$('#pickAtom').dispatchEvent(new Event('change'));$('#pickAtom').value=17;$('#pickAtom').dispatchEvent(new Event('change'));$('#pickedAtoms').textContent.includes('2.989')`));
  assert(await run(`$('#clearAtoms').click();$('#nextMode').click();$('#moreDetail').click();$('#modePlot svg').getAttribute('aria-label').includes('inverse centimeters')&&!$('#lessDetail').disabled`));
  await run(`$('#vectorArrows').click();$('#modePhase').value=90;$('#modePhase').dispatchEvent(new Event('input'))`);
  await shot('3d-motion');
  await run(`$('#playMode').click()`);await wait(200);
  assert(await run(`Number($('#modePhase').value)!==90`));
  assert(await run(`$('#restMode').click();$('#vectorArrows').click();$('#modePhase').value==='0'`));
  assert.deepEqual(await run(`(()=>{
    const bad=[];
    for(const id of modelIds){
      const m=structures[id],n=m.atoms.length;
      const s=$('#modelChoice');s.value=id;s.dispatchEvent(new Event('change'));
      if(!$('#modelName').textContent||$('#modeSelect').length!==3*n-6||!$('#modelContext').textContent.includes('Starting geometry'))bad.push(id);
      if(transformations[id]&&byId(id)?.family==='M'){
        const original=structures[transformations[id][0]];
        const delta=composition(m.atoms).mass-composition(original.atoms).mass;
        if(Math.abs(delta-recordMass(byId(id))[0].da)>1e-8)bad.push(id);
      }
      for(const {u,f} of m.modes){
        for(const scale of ['number','octaves']){
          const {hz,lift}=audibleMode(f,scale);
          if(!(hz>=80&&hz<4000)||Math.abs(hz/2**lift-(scale==='number'?f:f*29979245800/2**35))>1e-8)bad.push(id);
        }
        const moment=[0,0,0];
        for(let i=0;i<n;i++)for(let j=0;j<3;j++){
          const a=(j+1)%3,b=(j+2)%3;
          moment[j]+=(m.xyz[i][a]*u[3*i+b]-m.xyz[i][b]*u[3*i+a])*Math.sqrt(m.mass[i])/10000;
        }
        if(Math.hypot(...moment)>.025)bad.push(id);
      }
    }
    return [...new Set(bad)];
  })()`),[]);
  await visit('molecules?id=glucosepane&mode=10');await shot('3d-glucosepane');
  assert(await run(`$('#modeSelect').value==='9'&&moleculeTrajectory(structures.gc,1,.2).trim().split('\\n').length===32*31`));
  assert(await run(`(async()=>{const dt=new DataTransfer();dt.items.add(new File([moleculeTrajectory(structures.og,-1,0)],'og.xyz'));$('#modelFile').files=dt.files;await $('#modelFile').onchange({target:$('#modelFile')});return !$('#localModel').hidden&&$('#modePanel').hidden&&$('#pickAtom').length===18})()`));
  assert(await run(`$('#modelStyle').value='space';$('#modelStyle').dispatchEvent(new Event('change'));$('#maxModel').click();!!$('.expandedModel')`));
  await run(`$('#maxModel').click()`);
  assert(await run(`rows.every(r=>r.refs.every(id=>refs[id]?.url.startsWith('https://'))&&(!isJunction(r)||junctions[r.id]))&&Object.keys(junctions).every(id=>byId(id))`));
  console.log('Diagrams:',await run(`[Object.keys(junctions).length,rows.filter(isJunction).length,rows.filter(r=>r.type==='Residue bridge').length]`));
  console.log('Catalogue:',await visit('index'));
  assert.equal(await run(`document.querySelectorAll('.record').length`),count);
  assert.equal(await run(`$('#query').value='mescaline';$('#query').dispatchEvent(new Event('input',{bubbles:true}));$('.record').dataset.entry`),'4pm');
  await run(`$('.record').click()`);assert(await run(`dialog.open&&dialog.innerText.includes('astrocytes')`));
  await shot('case');
  await run(`$('.close').click();$('#clear').click()`);
  for(const [q,expected] of [['protein methylation','cysme kme1 kme2 kme3 rme1 adma sdma'],['butyrate','butyryl'],['propionate','propionyl'],['TCA cycle','succination succinyl h3succ ita d2hg l2hg']]){
    await run(`$('#query').value=${JSON.stringify(q)};$('#query').dispatchEvent(new Event('input',{bubbles:true}))`);
    const hits=await run(`[...page.querySelectorAll('.record')].map(b=>b.dataset.entry)`);
    for(const key of expected.split(' '))assert(hits.includes(key),q+': '+key);
  }
  await run(`$('#clear').click()`);
  assert.equal(await run(`document.querySelectorAll('.record').length`),count);
  assert.deepEqual(await run(`(()=>{
    const bad=[];
    for(const r of rows){
      openRecord(r.id);
      if(!dialog.open||$('#detailTitle').textContent!==r.name||dialog.textContent.includes('undefined')||dialog.scrollWidth>dialog.clientWidth+1)bad.push(r.id);
      const view=dialog.querySelector('.bondView');
      if(!view)continue;
      if(view.querySelectorAll('[data-focus]').length!==junctions[r.id].arms.length+1)bad.push(r.id);
      for(const el of view.querySelectorAll('[data-focus]')){
        el.dispatchEvent(new MouseEvent('click',{bubbles:true}));
        if(!el.classList.contains('selected')||view.textContent.includes('undefined'))bad.push(r.id);
      }
    }
    dialog.close();
    return bad;
  })()`),[]);
  await visit('map');await shot('matrix');
  await run(`$('.matrix tbody td a').click()`);await wait(150);
  assert(await run(`$('#site').value==='K'&&$('#family').value==='G'&&document.querySelectorAll('.record').length>1`));
  await shot('index');
  await visit('plates');await shot('plates');
  assert.equal(await run(`page.querySelectorAll('.outcomes button').length`),30);
  await visit('links?group=lox&id=des');await shot('links');
  assert.equal(await run(`page.querySelectorAll('.endpoint').length`),4);
  assert(await run(`$('.bondBar button').click();$('.bondView').classList.contains('separate')`));
  assert(await run(`$('.bondBar button').click();!$('.bondView').classList.contains('separate')`));
  assert(await run(`Object.keys(bondGroups).every(k=>{page.querySelector('[data-topic="'+k+'"]').click();return !!$('#focusPlate h2')})`));
  await visit('links?group=glycan&id=avidinox');await shot('glycan');
  assert(await run(`$('[data-choice]').selectedIndex=1;$('[data-choice]').dispatchEvent(new Event('change',{bubbles:true}));$('.bondCanvas').textContent.includes('N-term')`));
  await visit('omics');await shot('omics');
  assert(await run(`page.querySelectorAll('.dataRow:not(.gridTitles)').length===shifts.length`));
  assert(await run(`$('[data-shift]').click();!!$('[data-entry="cml"]')&&!!$('[data-entry="ghdh"]')&&!!$('[data-entry="gala"]')`));
  await shot('cml');
  assert(await run(`$('#mSite').value='R';$('#mSite').dispatchEvent(new Event('input',{bubbles:true}));!$('[data-entry="cml"]')&&!!$('[data-entry="cma"]')&&!!$('[data-entry="ghdh"]')`));
  assert(await run(`$('#mClear').click();$('#windowDa').value='-0.1';$('#windowDa').dispatchEvent(new Event('input',{bubbles:true}));$('#exportData').disabled`));
  assert(await run(`$('#mClear').click();$('#obs').value='36';$('#obs').dispatchEvent(new Event('input',{bubbles:true}));!!$('[data-entry="mdax"]')&&!$('[data-entry="mda"]')`));
  assert(await run(`$('#mClear').click();$('[data-mode="rates"]').click();page.querySelectorAll('.dataRow:not(.gridTitles)').length===experiments.length&&!!$('[data-entry="midal"]')`));
  assert(await run(`$('#mSite').value='H';$('#mSite').dispatchEvent(new Event('input',{bubbles:true}));!!$('[data-entry="hne"]')&&!$('#measureList').textContent.includes('glutathione')`));
  await run(`$('#mClear').click()`);
  await shot('rates');
  assert(await run(`$('[data-mode="energy"]').click();page.querySelectorAll('.energyBar').length===freeEnergies.length&&freeEnergies.every(e=>Number.isFinite(e.equilibrium.dg))&&Math.abs(freeEnergies.find(e=>e.id==='hne').equilibrium.dg+33.97)<0.01&&measurementCSV(freeEnergies,'energy').split('\\n').length===freeEnergies.length+1`));
  await shot('energies');
  await visit('bases');
  const dnaCount=await run('lesions.length');
  assert(dnaCount>=136);
  assert(await run(`$('#baseChoices').children.length===lesions.length&&comparisonPaths.flat().every(id=>lesionById(id))&&Object.values(repairTopics).every(([,ids])=>ids.split(' ').every(id=>lesionById(id)))`));
  await shot('base-explorer');
  assert(await run(`$('[data-stage="copy"]').click();$('#duplexArt').textContent.includes('8-oxoG')&&$('figcaption').textContent.includes('Alternative insertion')`));
  await shot('base-copying');
  assert(await run(`$('[data-stage="before"]').click();!$('#duplexArt').textContent.includes('8-oxoG')`));
  const checkBases=`(()=>{
    const bad=[];
    // Chromium throttles history writes during this artificial burst of clicks.
    const replace=history.replaceState;
    history.replaceState=()=>{};
    try{for(const l of lesions){
      page.querySelector('[data-lesion="'+l.id+'"]').click();
      const record=$('#baseRecord');
      if(record.querySelector('h2').textContent!==l.name||record.querySelectorAll('.reference').length!==l.refs.length||
        record.textContent.includes('undefined')||record.scrollWidth>record.clientWidth+1||!levelKey[l.level])bad.push(l.id);
      for(const stage of record.querySelectorAll('[data-stage]')){
        stage.click();
        const art=$('#duplexArt svg'),box=art.getBBox();
        if(stage.getAttribute('aria-pressed')!=='true'||box.x<0||box.y<-4||box.x+box.width>401||box.y+box.height>257)bad.push([l.id,stage.dataset.stage]);
      }
    }}finally{history.replaceState=replace}
    return bad;
  })()`;
  const badDNA=await run(checkBases);
  console.log('DNA records checked:',dnaCount,'exceptions',badDNA.slice(0,4));
  assert.deepEqual(badDNA,[]);
  assert(await run(`$('#baseReset').click();$('[data-site="AT"]').click();!!$('[data-lesion="oa"]')&&!$('[data-lesion="og"]')&&!!$('[data-lesion="gt8"]')`));
  assert(await run(`$('#dnaRoute').value='Oxidized purines';$('#dnaRoute').dispatchEvent(new Event('input',{bubbles:true}));$('#baseChoices').children.length===4`));
  assert(await run(`$('#baseReset').click();$('#query').value='+15.994915';$('#query').dispatchEvent(new Event('input',{bubbles:true}));$('#dnaTol').value=0;$('#dnaTol').dispatchEvent(new Event('input',{bubbles:true}));!!$('[data-lesion="og"]')&&!!$('[data-lesion="oa"]')&&!$('[data-lesion="fapyg"]')`));
  assert(await run(`$('#dnaTol').value=-1;$('#dnaTol').dispatchEvent(new Event('input',{bubbles:true}));$('#dnaExport').disabled`));
  assert(await run(`$('#baseReset').click();$('#dnaShow').value='unusual';$('#dnaShow').dispatchEvent(new Event('input',{bubbles:true}));$('#baseChoices').children.length===lesions.filter(l=>l.unusual).length&&!!$('[data-lesion="ia"]')`));
  assert(await run(`$('#baseReset').click();$('#dnaRepair').value='direct';$('#dnaRepair').dispatchEvent(new Event('input',{bubbles:true}));!!$('[data-lesion="spore"]')&&!$('[data-lesion="og"]')`));
  assert(await run(`$('#baseReset').click();$('#dnaEvidence').value='Artifact';$('#dnaEvidence').dispatchEvent(new Event('input',{bubbles:true}));!!$('[data-lesion="ogprep"]')&&!$('[data-lesion="og"]')`));
  assert(await run(`$('#baseReset').click();$('#query').value='hydantoin';$('#query').dispatchEvent(new Event('input',{bubbles:true}));!!$('[data-lesion="spiro"]')&&!!$('[data-lesion="gh"]')&&!$('[data-lesion="tt"]')`));
  assert(await run(`dnaCSV(lesions).split('\\r\\n').length===lesions.length+1&&dnaCSV(lesions).includes('15.994915')`));
  await visit('bases?id=gct');await shot('base-loop');
  await visit('bases?id=apad');await shot('base-link');
  assert(await run(`$('#baseRecord [data-entry="ap"]').click();dialog.open&&!!dialog.querySelector('a[href="#bases?id=apad"]')`));
  await run('dialog.close()');
  await visit('omics?mode=energy');
  assert(await run(`freeEnergies.find(e=>e.id==='sscy').equilibrium.dg>6&&measurementCSV(shifts,'mass').includes('58.005479')`));
  assert(await run(`(async()=>{
    let csv='';
    const save=HTMLAnchorElement.prototype.click,create=URL.createObjectURL;
    URL.createObjectURL=blob=>{csv=blob.text();return create(blob)};
    HTMLAnchorElement.prototype.click=function(){if(this.download!=='Residua-energy.csv')throw Error('Wrong export type')};
    try{$('#exportData').click();return (await csv).includes('Calculated_dG_standard_kJ_mol');}
    finally{HTMLAnchorElement.prototype.click=save;URL.createObjectURL=create;}
  })()`));
  console.log('DNA:',await visit('dna'));await shot('dna');
  assert.equal(await run(`document.querySelectorAll('.record').length`),50);
  assert(await run(`dnaRows.every(r=>Object.keys(contacts).some(d=>matchesDNA(r,d)))`));
  assert(await run(`document.querySelector('[data-base="A"]').click();$('#site').value='H';filterIndex(true);page.querySelectorAll('.record').length===1&&$('.record').dataset.entry==='dahis'`));
  await visit('scheck');await shot('scheck');
  assert.equal(await run(`page.querySelectorAll('.reference').length`),27);
  await visit('rare');await shot('rare');
  await visit('sources');assert.equal(await run(`page.querySelectorAll('.reference').length`),await run('allRefs.length'));
  await metrics(1024,800);await visit('molecules?id=oga');await shot('tablet-3d');await visit('links');await visit('omics');await visit('bases?id=ih');await shot('tablet-bases');
  await visit('studio?tool=proteome&id=P02452&pos=1211');
  await run(`$('.siteSwitches').scrollIntoView()`);await shot('tablet-sequence');
  await visit('studio?tool=architecture&layout=loop&cut=4');
  await run(`$('.loomTransport').scrollIntoView()`);await shot('tablet-loops');
  await checkLifeLayouts();
  await metrics(390,844);
  await checkLifeLayouts();
  await run(`$('#accessMap').scrollIntoView({block:'center'})`);await shot('phone-crowding');
  for(const key of studioKeys){
    await studioCheck(key);
    if(key==='hyp'){
      await run(`$('.hypPair').scrollIntoView()`);await shot('phone-hyp');
      assert(await run(`$('#hypNext').click();$('#hypPoint').value==='11'&&$('#hypView').clientWidth>280&&document.body.scrollWidth<=innerWidth`));
    }
    if(key==='architecture'){
      await run(`$('.loomTransport').scrollIntoView()`);await shot('phone-time-machine');
      await run(`$('#loomBreak').click();$('#loomBars [data-layout=loop]').click();$('#loomInspector').scrollIntoView()`);
      await shot('phone-bridge');
      assert(await run(`$('#loomMolecule').clientWidth>280&&$('#loomNetwork').scrollWidth<=$('#loomNetwork').clientWidth&&document.body.scrollWidth<=innerWidth`));
      await visit('studio?tool=architecture&view=gallery&id=glucosepane');
      await run(`$('.bridgeShelf').scrollIntoView()`);await shot('phone-gallery');
      assert(await run(`$('#plateNext').click();$('#bridgeLength').textContent.includes('N7 – C18')&&$('#bridgeInk').scrollWidth<=$('#bridgeInk').clientWidth`));
    }
    if(key==='universe'){
      await shot('phone-universe');
      assert(await run(`$('#scaleRun').getBoundingClientRect().bottom<=innerHeight`));
      await visit('studio?tool=universe&scene=11&mode=96');
      assert(await run(`$('#modeStrip0 input').offsetWidth>200&&$('#modeStrip0').scrollWidth<=$('#modeStrip0').clientWidth+1&&sameVector('#scaleView','glucosepane',96)`));
      await shot('phone-universe-mode');
    }
    if(key==='knowledge'){
      await shot('phone-knowledge');
      assert(await run(`$('#auditGrid').scrollWidth<=$('#auditGrid').clientWidth+1`));
    }
    if(['compare','kinetics','network','ms','mechanism','periodic','sound','springs','evidence','accumulation','unknown','cell','repair','clock','secondary','graph','twins','space','scheck','tour','proteome','bench','fork','force'].includes(key))await shot('phone-'+key);
    if(key==='proteome'){
      await run(`$('.sequenceStage').scrollIntoView()`);await shot('phone-sequence');
      await control('Phone sequence',`
        for(const id of Object.keys(residueIndex.landmarks)){
          $('#spotlight').value=id;$('#spotlight').dispatchEvent(new Event('change'));
          if(document.body.scrollWidth>innerWidth||$('#seqSlide').clientWidth<200||$('#positionName').innerText.slice(1)!==String(residueIndex.landmarks[id].focus))return false;
        }
        return true;`);
      await visit('studio?tool=proteome&view=sites&chem=glycation&partner=functional&life=retained');
      await run(`$('#siteCount').scrollIntoView()`);await shot('phone-overlap');
      assert(await run(`$('#siteFound').scrollWidth<=$('#siteFound').clientWidth+1&&$('#siteFound').innerText.includes('K92')`));
    }
    if(key==='competition'){
      await visit('studio?tool=competition&example=methyl');
      await run(`$('#jumpMethyl').click()`);
      assert(await run(`document.body.scrollWidth<=innerWidth&&$('#splitRead').innerText.includes('16 of 18')&&
        $('.splitStrip').scrollWidth<=$('.splitStrip').clientWidth&&getComputedStyle($('#splitRead td')).whiteSpace==='nowrap'`));
      await shot('phone-methyl');
    }
    if(key==='tour'){
      await visit('studio?tool=tour&id=1EBM&scene=3');
      assert(await run(`$('#modeStrip0 input').offsetWidth>200&&$('#modeStrip0').scrollWidth<=$('#modeStrip0').clientWidth+1`));
    }
    if(key==='force'){
      await shot('phone-force');
      assert(await run(`$('#modeStrip0 input').offsetWidth>200&&$('#modeStrip0').scrollWidth<=$('#modeStrip0').clientWidth+1`));
    }
  }
  await visit('molecules?id=ogc');await wait(120);await shot('phone-3d');
  const touch=await run(`(()=>{const b=$('.modelStage canvas').getBoundingClientRect();return Math.round(b.top+b.height/2)})()`);
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  for(const [type,dist] of [['touchStart',42],['touchMove',71],['touchEnd',0]]){
    await send('Input.dispatchTouchEvent',{type,touchPoints:dist?[{id:1,x:180-dist,y:touch},{id:2,x:180+dist,y:touch}]:[]});
  }
  assert(await run(`parseInt($('#zoomRead').textContent)>125`));
  await send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await visit('molecules?id=butyryl&mode=1');
  assert.equal(await run(`$('#toneHz').value`),'108.40 Hz (+3 oct)');
  await run(`$('#modeStrip0').scrollIntoView({block:'center'});$('#bigSound').click()`,true);
  await checkPitch(108.4);await shot('phone-audio');
  assert(await run(`[$('.modeAudio'),$('#modeStrip0')].every(el=>el.scrollWidth<=el.clientWidth+1)`));
  await run(`$('#maxModel').click();$('#modeStrip0 input').value=38;$('#modeStrip0 input').dispatchEvent(new Event('input'));$('#modeStrip0 input').dispatchEvent(new Event('change'))`);
  await checkPitch(1024.42);
  assert(await run(`sameVector('.modelStage canvas','butyryl',38)&&$('#bigPlay').textContent.includes('1024.42')&&$('#modeStrip0 input').offsetWidth>100&&location.hash.endsWith('&mode=38')`));
  await shot('phone-expanded');
  await run(`$('#maxModel').click();$('#restMode').click()`);
  await wait(200);
  assert(await run(`signal().peak===0&&$('#modePhase').value==='0'`));
  for(const k of ['home','index','map','plates','dna','scheck','rare','sources','links?group=lox&id=des','omics?mass=58.00548','omics?mode=energy']){
    await visit(k);
    if(k.startsWith('links'))assert(await run(`$('.linkChoices').scrollWidth<=$('.linkChoices').clientWidth+1`));
    if(['home','index','rare'].includes(k))await shot('phone-'+k);
    if(k.includes('?'))await shot('phone-'+k.split('?')[0]+(k.includes('energy')?'-energy':''));
  }
  await visit('links?group=bridge&id=midal');await run(`$('#focusPlate [data-entry]').click()`);await shot('phone-bond');
  assert(await run('dialog.open&&dialog.scrollWidth<=dialog.clientWidth+1'));
  assert.deepEqual(await run(`rows.filter(r=>{openRecord(r.id);return dialog.scrollWidth>dialog.clientWidth+1}).map(r=>r.id)`),[]);
  await visit('bases?id=spiro');await shot('phone-bases');
  await run(`$('[data-lesion="spiro"]').click()`);await wait(100);await shot('phone-base-card');
  assert.deepEqual(await run(checkBases),[]);
  await metrics(340,720);await visit('bases?id=ih');await visit('molecules?id=cml');
  await visit('molecules?id=butyryl&mode=1');
  assert(await run(`$('#modeStrip0').scrollWidth<=$('#modeStrip0').clientWidth+1&&$('#modeStrip0 input').offsetWidth>200`));
  await visit('studio?tool=compare&id=butyryl');
  assert(await run(`[...document.querySelectorAll('.modeStrip')].every(el=>{
    el.querySelector('input').value=1;el.querySelector('input').dispatchEvent(new Event('input'));
    return el.scrollWidth<=el.clientWidth+1&&el.querySelector('input').offsetWidth>200;
  })`));
  await run(`$('.pairStrips').scrollIntoView({block:'center'})`);await shot('narrow-pair');
  assert.deepEqual(issues,[]);
  console.log('Interactive atlas verified on desktop, tablet and phone.');
  if(process.argv.includes('--pdf'))await exportBook(count,dnaCount,rendered);
}finally{
  if(sock?.readyState===1){sessionId=undefined;sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await wait(400);sock.close();}
  else edge.kill();
}

async function exportBook(count,dnaCount,rendered){
  await visit('home');await run('makeBook()');
  await metrics(794,1123);
  await send('Emulation.setEmulatedMedia',{media:'print'});
  await run('document.fonts.ready.then(()=>true)');
  await wait(150);
  const book=await run(`(()=>{const pages=[...document.querySelectorAll('.leaf')];return {pages:pages.length,entries:document.querySelectorAll('.printrow').length,over:pages.flatMap((p,i)=>{let foot=p.querySelector('.end').getBoundingClientRect().top;const nodes=[...p.querySelectorAll('.paper *')];let delta=Math.max(...nodes.map(n=>n.getBoundingClientRect().bottom-foot));return delta>-4?[[i+1,delta]]:[]})}})()`);
  console.log('Print',book,'Issues',issues);
  assert(await run(`document.querySelectorAll('.measurePaper .dataRow:not(.gridTitles)').length===shifts.length+experiments.length&&[...document.querySelectorAll('#book a[href^="#"]')].every(a=>document.getElementById(a.hash.slice(1)))`));
  const matrixPage=await run(`[...document.querySelectorAll('.leaf')].findIndex(p=>p.id==='printE')+1`);
  assert(await run(`document.querySelectorAll('.basePrintRow svg').length===lesions.length&&document.querySelectorAll('.bibliography .reference').length===allRefs.length`));
  assert.equal(await run(`document.querySelectorAll('.modeTable tbody tr').length`),2*rendered.models);
  assert(await run(`document.querySelectorAll('.rnaPrint').length===rnaRecords.length`));
  assert(await run(`document.querySelectorAll('.profilePrint tbody tr').length===allFields().length&&
    document.querySelectorAll('.scalePrint').length===11&&document.querySelectorAll('.chapterPrint').length===10&&
    document.querySelectorAll('.stepPrint').length===historyEdges.length&&[...document.querySelectorAll('.printStructures img')].every(img=>img.naturalWidth>400)`));
  const studies=await run(`[...document.querySelectorAll('.leaf')].flatMap((p,i)=>p.querySelector('.researchPrint')?[i+1]:[])`);
  for(const i of [1,2,3,9,10,11,12,29,33,37,38,39,40,43,53,...studies,matrixPage+2,matrixPage+3,book.pages-1]){
    await run(`document.querySelectorAll('.leaf')[${i-1}].scrollIntoView()`);await wait(50);await shot(`page-${i}`);
  }
  if(book.over.length||issues.length||book.entries!==count)throw Error('Check proof');
  const {data}=await send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true,generateTaggedPDF:true,generateDocumentOutline:true});
  fs.writeFileSync('Protein Damage Atlas.pdf',Buffer.from(data,'base64'));
  const pdf=execFileSync('pdftotext',['-layout','-enc','UTF-8','Protein Damage Atlas.pdf','-'],{encoding:'utf8'});
  assert.equal(pdf.split('\f').filter(s=>s.trim()).length,book.pages);
  for(const title of ['From knee to fibril','Two different bridges','From density to motion','Second-generation damage','Atlas of unknown chemistry','Evidence profiles'])assert(pdf.includes(title),title);
  for(const title of ['When rankings disagree','Counting different things','The human structure index','A history on albumin','Inside a recognition pocket','Three covalent restraints'])assert(pdf.includes(title),title);
  for(const title of ['Water around glucosepane','What lets a bridge stretch?'])assert(pdf.includes(title),title);
  for(const title of ['Evidence through time','Release after washout','Neighbors by structure','Lives of a protein','Two collagen helices'])assert(pdf.includes(title),title);
  for(const title of ['Follow a vibration','Molecular archaeology','What survives repair?','Branches after damage','The ambiguity audit'])assert(pdf.includes(title),title);
  for(const term of ['Carbon accounting','Isotope listening plate','Six carbons in a bridge','Five sites on albumin','What counts as repair?','Chemical reversal','Carbonyl benchmarks','43122497','Acetylation and ubiquitination'])assert(pdf.includes(term),term);
  assert(['Monomethyllysine','propionylation','n-butyrylation','Aconitase succination','56.026215','70.041865','116.010959','35 octaves'].every(value=>pdf.includes(value)));
  const numbers=[...pdf.matchAll(/№\s*(\d+)/g)].map(m=>Number(m[1]));
  assert.deepEqual(numbers,Array.from({length:count},(_,i)=>i+1));
  const dnaNumbers=[...pdf.matchAll(/\bD(\d{3})\s*·/g)].map(m=>Number(m[1]));
  assert.deepEqual(dnaNumbers,Array.from({length:dnaCount},(_,i)=>i+1));
  assert(['58.005479','Rates & free energies','MIDAL','Merodesmosine','AvidinOX','LOXL2','Molecular vibrations','Calculated modes','1874.88','Frontier orbitals','Damage to RNA','K2P in the lens','Localizing a mass shift','Pulcherosine'].every(value=>pdf.includes(value)));
  console.log(`PDF verified: ${book.pages} pages, ${numbers.length} protein and ${dnaNumbers.length} DNA records in order.`);
}
