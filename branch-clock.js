// One tagged site, not a mass balance over all the molecules in a crosslink.
// Both descendants have the same exit rate, so their sum is a single state.
const forkKeys=historyKeys.filter(k=>laterSteps(k).length>=2);
function forkLink(key){
  const origin=forkKeys.includes(key)?key:priorSteps(key)[0]?.from;
  return forkKeys.includes(origin)?jump('Simulate the fork',labHref('fork',origin)+(origin===key?'':'&left='+key)):'';
}
function branchAdvance(state,dt,k,r,h,u){
  const rate=Math.max(k,r+h+u);
  if(!rate||!dt)return state;
  // Uniformization: P = I + Q / rate. Sum the Poisson series on a short
  // interval, then square the transition matrix to span the requested time.
  const levels=Math.max(0,Math.ceil(Math.log2(rate*dt/.25))),x=rate*dt/2**levels;
  const p=[[1-k/rate,k/rate,0],[(r+u)/rate,1-(r+h+u)/rate,h/rate],[u/rate,0,1-u/rate]];
  const apply=([a,b,c],m)=>[0,1,2].map(j=>a*m[0][j]+b*m[1][j]+c*m[2][j]);
  let transition=p.map((_,i)=>{
    let term=[0,1,2].map(j=>Number(i===j)),weight=Math.exp(-x);
    const sum=vScale(term,weight);
    for(let n=1;n<=12;n++){
      term=apply(term,p);weight*=x/n;
      for(let j=0;j<3;j++)sum[j]+=weight*term[j];
    }
    return sum;
  });
  for(let i=0;i<levels;i++)transition=transition.map(row=>{
    const next=apply(row,transition);
    return vScale(next,1/(next[0]+next[1]+next[2]));
  });
  return apply(state,transition);
}
function branchTrajectory({k,r,a,b,half,change,frac}){
  const h=a+b,u=turnoverRate(half),start=[1,0,0];
  const atSwitch=branchAdvance(start,change,k,r,h,u);
  return t=>{
    const elapsed=Math.max(0,t-change);
    const [free,early,late]=t<change?branchAdvance(start,t,k,r,h,u):branchAdvance(atSwitch,elapsed,k*frac,r,h,u);
    // Keep only lineages already marked at the switch. A return to bare,
    // even if followed by another addition, ends the original lineage.
    const carried=t<change?null:Math.exp(-u*elapsed)*(atSwitch[2]+atSwitch[1]*siteFraction(h,r,elapsed));
    return {time:t,free,early,left:h?late*a/h:0,right:h?late*b/h:0,late,carried};
  };
}
const branchColors=['#97bdb2','#f3c37f','#348b93','#d66b4a'];
function branchPlot(series,change){
  const end=series.at(-1).time,x=t=>55+562*t/(end||1),y=f=>237-211*f;
  if(!end)return svg(662,140,'Initial state: all sites bare',txt(331,65,'Year 0 · all sites bare',22)+txt(331,103,'Increase the observation time to follow the pool.',18));
  const layers=['right','left','early','free'];
  const base=series.map(()=>0);
  let art=layers.map((key,j)=>{
    const lo=series.map(({time},i)=>`${x(time)},${y(base[i])}`);
    const hi=series.map((s,i)=>`${x(s.time)},${y(base[i]+=s[key])}`);
    return `<polygon fill="${branchColors[3-j]}" points="${lo.concat(hi.reverse()).join(' ')}"><title>${key} sites</title></polygon>`;
  }).join('');
  for(const v of [0,.25,.5,.75,1]){
    art+=line(55,y(v),617,y(v),'#ffffff55',1)+txt(46,y(v)+5,100*v+'%',14,'end');
    if(end||!v)art+=txt(x(v*end),259,+(v*end).toFixed(2),14);
  }
  if(change<=end)art+=`<path d="M${x(change)} 22V237" stroke="#fff9e6" stroke-dasharray="5 4" stroke-width="2"/>`+
    txt(x(change),15,'Switch',13,change<end/2?'start':'end');
  return svg(662,290,'Fractions of the site pool through time, stacked to 100 percent',art+txt(338,284,'Years since the pool was made',15));
}
function branchClockLab(params){
  const origin=labChoice(params,'id',forkKeys,'fl'),edges=laterSteps(origin);
  const ids=edges.map(e=>e.to),items=ids.map(k=>[k,fieldRecord(k).name]);
  const left=labChoice(params,'left',ids),right=labChoice(params,'right',ids.filter(k=>k!==left));
  const inputs=[
    ['years','Time observed (years)',80,110,1],['change','Change exposure at year',50,110,1],
    ['exposure','New formation (% of initial)',20,200,1],['half','Replacement half-life (y; 0 = off)',40,200,.5],
    ['k','First mark',.04,.2,.001],['r','Early return to bare',.06,.2,.001],
    ['a','Branch A',.025,.2,.001],['b','Branch B',.015,.2,.001]
  ];
  const input=([id,title,initial,max,step])=>ranges('fork-'+id,title,0,max,initial,step);
  $('#workArea').innerHTML=`<div class="labControls" id="forkChoices">
    ${labSelect('forkOrigin','First mark',forkKeys.map(k=>[k,fieldRecord(k).name]),origin)}
    ${labSelect('forkLeft','A · next product',items,left)}${labSelect('forkRight','B · next product',items,right)}
    <button id="forkExport">Trajectory ↓</button></div>
    <div class="labSplit forkLayout"><div><div class="labStage">
      <div class="stageCaption"><small>Scenario · site fractions</small><b id="forkTotal"></b></div>
      <div id="forkPlot"></div><div id="forkLegend"></div></div>
      <div id="forkMemory" class="labPaper"></div></div>
    <div class="labPaper" id="forkDials"><h3>Exposure &amp; replacement</h3>${inputs.slice(0,4).map(input).join('')}
      <h3>Assumed rates / year</h3>${inputs.slice(4).map(input).join('')}
      <div class="labChips"><button id="forkStop">Stop new marks at switch</button><button id="forkReset">Reset rates &amp; time</button></div>
    </div></div>
    <div class="twoLab" id="forkEvidence"></div>
    <p class="labNote">Initially bare sites acquire one mark. That mark can return to bare or take one of two paths. Replacement resets every state. Only first-mark formation changes at the switch. The two products persist until replacement by assumption, not because they are known to be irreparable. Other paths, partner depletion and later products are omitted. Comparing steps from different systems does not establish competition in tissue. No rate here was fitted to the cited studies.</p>`;
  const dial=id=>$('#fork-'+id),first=$('#forkLeft'),second=$('#forkRight');
  for(const [key,,,max] of inputs){
    const n=Number(params.get(key));
    if(params.has(key)&&n>=0&&n<=max)dial(key).value=n;
  }
  function update(){
    readRanges();
    const values=Object.fromEntries(inputs.map(([key])=>[key,+dial(key).value]));
    const {years,change,exposure,k,r,a,b,half}=values;
    const settings={change,k,r,a,b,half,frac:exposure/100};
    const at=branchTrajectory(settings);
    const series=Array.from({length:101},(_,i)=>at(years*i/100));
    const now=series.at(-1),chosen=[first,second].map(el=>edges.find(e=>e.to===el.value));
    const state={id:origin,left:first.value,right:second.value,...values};
    rememberLab('fork',state);
    $('#forkTotal').textContent=percent(now.late)+' in later products';
    $('#forkPlot').innerHTML=branchPlot(series,change);
    $('#forkLegend').innerHTML=['Bare',fieldRecord(origin).name,...chosen.map((e,i)=>'AB'[i]+' · '+fieldRecord(e.to).name)].map((name,i)=>
      `<div><i style="background:${branchColors[i]}"></i>${name}<strong>${percent([now.free,now.early,now.left,now.right][i])}</strong></div>`).join('');
    const contrasts=[['Selected assumptions',now],['No early return',atWithout({r:0})],['No replacement',atWithout({half:0})],['Unchanged exposure',atWithout({frac:1})]];
    function atWithout(changes){return branchTrajectory({...settings,...changes})(years);}
    $('#forkMemory').innerHTML=`<h3>When did today’s damage start?</h3><p>${now.carried===null?'The exposure change is still in the future.':now.late<1e-12?'No appreciable later products to date.':
      `<b>${percent(now.carried/now.late)}</b> of later products trace back to a mark already present at the switch. Its conversion can occur later.`}</p>`+
      finiteTable(['Change one assumption','First mark','A + B'],contrasts.map(([title,s])=>[title,percent(s.early),percent(s.late)]))+
      `<div class="labChips">${labLink('secondary',origin)}${jump('Compare repair',labHref('repair',origin)+'&against='+first.value)}${labLink('clock')}${labLink('accumulation')}</div>`;
    $('#forkExport').onclick=()=>downloadFile('branch-clock.json',JSON.stringify({schema:graphSchema,scenario:true,
      scope:'Hypothetical site fractions, time in years. Only early return and replacement reset a site. No fitted rates.',
      settings,origin,branches:chosen,series,contrasts,sources:Object.fromEntries([...new Set(chosen.flatMap(e=>e.refs))].map(k=>[k,refs[k]]))}),'application/json');
  }
  function choices(changed){
    if(first.value===second.value)(changed===first?second:first).value=ids.find(k=>k!==changed.value);
    $('#forkEvidence').innerHTML=[first,second].map((el,i)=>{
      const edge=edges.find(e=>e.to===el.value);
      return `<div class="labPaper"><small>Branch ${'AB'[i]} / ${edge.grade}</small><h3>${edge.step}</h3>
        <p>${fieldLink(origin)} → ${fieldLink(edge.to)}</p><p>${edge.note} ${cite(edge.refs)}</p>
        <small>${stepEvidence[edge.grade]}</small><div class="labChips">${labLink('secondary',edge.to)}${labLink('knowledge',edge.to)}</div></div>`;
    }).join('');
    update();
  }
  $('#forkOrigin').onchange=e=>{
    const state=new URLSearchParams({tool:'fork',id:e.target.value});
    for(const [k] of inputs)state.set(k,dial(k).value);
    location.hash='#studio?'+state;
  };
  first.onchange=second.onchange=e=>choices(e.target);
  $('#forkDials').oninput=update;
  $('#forkStop').onclick=()=>{dial('exposure').value=0;update();};
  $('#forkReset').onclick=()=>{for(const [k,,initial] of inputs)dial(k).value=initial;update();};
  choices();
}
