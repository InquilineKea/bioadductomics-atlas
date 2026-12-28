// Orthographic 3-D renderer. The depth buffer is shared by spheres and bond
// cylinders so occlusion is independent of draw order, even in a ring.
const atomStyle={
  C:['Carbon','#77929e',1.70,.76],H:['Hydrogen','#f9f8ef',1.20,.31],
  O:['Oxygen','#f65948',1.52,.66],N:['Nitrogen','#4588fc',1.55,.71],
  S:['Sulfur','#ffc533',1.80,1.05],P:['Phosphorus','#ff9239',1.80,1.07],
  Cl:['Chlorine','#63d65f',1.75,1.02],Br:['Bromine','#bc563e',1.85,1.20],
  F:['Fluorine','#98e579',1.47,.57],I:['Iodine','#b180d5',1.98,1.39],
  B:['Boron','#ffbda3',1.92,.84],Si:['Silicon','#dbc3ac',2.10,1.11]
};
const vAdd=(a,b)=>a.map((v,i)=>v+b[i]);
const vSub=(a,b)=>a.map((v,i)=>v-b[i]);
const vScale=(a,s)=>a.map(v=>v*s);
const vNorm=a=>Math.hypot(...a);
const vDot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const rotatePoint=(matrix,p)=>matrix.map(row=>vDot(row,p));
const rgbColor=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const atomCode=(m,i)=>m.atoms[i]+(i+1);
const modelCenter=xyz=>[0,1,2].map(k=>{
  const axis=xyz.map(v=>v[k]);
  return (Math.max(...axis)+Math.min(...axis))/2;
});
// Start face-on along the two largest axes of the centered structure. The
// optimizer's coordinate frame can otherwise put a flat base pair edge-on.
function modelAxes(xyz){
  const mean=vScale(xyz.reduce(vAdd),1/xyz.length);
  const points=xyz.map(p=>vSub(p,mean));
  const unit=v=>vScale(v,1/vNorm(v));
  function axis(previous){
    const orthogonal=p=>previous?vSub(p,vScale(previous,vDot(p,previous))):p;
    // A unit-axis seed can outlength every residual in a small planar
    // molecule and point straight out of the molecular plane.
    const longest=values=>values.map(orthogonal).reduce((a,b)=>vNorm(a)>vNorm(b)?a:b);
    const seed=longest(points);
    let v=unit(vNorm(seed)>1e-8?seed:longest([[1,0,0],[0,1,0],[0,0,1]]));
    for(let step=0;step<15;step++){
      const next=orthogonal(points.reduce((s,p)=>vAdd(s,vScale(p,vDot(p,v))),[0,0,0]));
      if(vNorm(next)<1e-8)break;
      v=unit(next);
    }
    return v;
  }
  const a=axis(),b=axis(a);
  const c=a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);
  return [a,b,c];
}
function modeVectors(m,index){
  const mode=m.modes[index];
  if(!mode)return m.xyz.map(()=>[0,0,0]);
  // Convert the mass-weighted eigenvector, not the frequency, to Cartesian motion.
  return m.mass.map((mass,i)=>vScale(mode.u.slice(3*i,3*i+3),.0001/Math.sqrt(mass)));
}
function moleculeView(canvas,onPick=()=>{},onZoom=()=>{},sync){
  const ctx=canvas.getContext('2d');
  let width=0,height=0,pixels,depth,owners,dpr;
  let model,center,fit,colors,rotation,zoom,pan,selected=[],pointers=new Map(),press,opening;
  let vectors=[],motion=0,style='ball',labels=false,hydrogens=true,arrows=false;
  let surface,highlights=[];
  const render=()=>{
    if(!model||!width)return;
    depth.fill(-Infinity);owners.fill(-1);pixels.data.fill(0);
    const size=Math.min(width*.388/fit[0],height*.415/fit[1])*zoom;
    const project=p=>{
      const [x,y,z]=rotatePoint(rotation,vSub(p,center));
      return [width/2+pan[0]+size*x,height/2+pan[1]-size*y,size*z];
    };
    const pos=model.xyz.map((v,i)=>project(vAdd(v,vScale(vectors[i],motion))));
    const visible=i=>hydrogens||model.atoms[i]!=='H';
    const radius=model.atoms.map((el,i)=>size*(model.trace?(highlights.includes(i)?1.9:.59):style==='space'?atomStyle[el][2]:style==='stick'?.125:el==='H'?.225:atomStyle[el][2]*.21));
    // At each pixel intersect a viewing ray with the front of a capsule.
    function paintObject(a,b,r,color,owner){
      const [ax,ay,az]=a,dx=b[0]-ax,dy=b[1]-ay,dz=b[2]-az;
      const flat=dx*dx+dy*dy,length=Math.sqrt(flat+dz*dz),r2=r*r;
      const xmin=Math.max(0,Math.floor(Math.min(ax,b[0])-r)),xmax=Math.min(width-1,Math.ceil(Math.max(ax,b[0])+r));
      const ymin=Math.max(0,Math.floor(Math.min(ay,b[1])-r)),ymax=Math.min(height-1,Math.ceil(Math.max(ay,b[1])+r));
      const bytes=pixels.data;
      for(let y=ymin;y<=ymax;y++){
        for(let x=xmin;x<=xmax;x++){
          let u=x-ax,v=y-ay,t=0;
          if(flat>1e-8){
            const perp=u*dy-v*dx,disc=r2*flat-perp*perp;
            if(disc<0)continue;
            t=Math.min(1,Math.max(0,(u*dx+v*dy+dz*Math.sqrt(disc)/length)/flat));
            u-=t*dx;v-=t*dy;
          }else if(dz>0)t=1;
          const z2=r2-u*u-v*v;
          if(z2<0)continue;
          const w=Math.sqrt(z2),z=az+t*dz+w,n=y*width+x;
          if(depth[n]>=z)continue;
          depth[n]=z;owners[n]=owner;
          const light=.36+.64*Math.max(0,(-.42*u-.61*v+.67*w)/r);
          const h=Math.max(0,(-.24*u-.36*v+.901*w)/r);
          const shine=109*Math.pow(h,28)+16*(1-w/r),p=4*n;
          bytes[p]=light*color[0]+shine;bytes[p+1]=light*color[1]+shine;
          bytes[p+2]=light*color[2]+shine;bytes[p+3]=255;
        }
      }
    }
    if(style!=='space')for(const [i,j,order] of model.bonds){
      if(!visible(i)||!visible(j))continue;
      const [x,y]=vSub(pos[i],pos[j]),len=Math.hypot(x,y)||1;
      for(let k=0;k<order;k++){
        const offset=(k-(order-1)/2)*.178*size/len;
        const shift=[-y*offset,x*offset,0];
        const a=vAdd(pos[i],shift),b=vAdd(pos[j],shift),mid=vScale(vAdd(a,b),.5);
        const r=size*(model.trace?.57:order>1?.066:style==='stick'?.118:.093);
        paintObject(a,mid,r,colors[i],-1);paintObject(b,mid,r,colors[j],-1);
      }
    }
    for(let i=0;i<pos.length;i++)if(visible(i))paintObject(pos[i],pos[i],radius[i],colors[i],i);
    if(surface){
      // Each sample is a small, depth-tested patch of the implicit surface.
      const layer=new Uint8ClampedArray(pixels.data);
      const r=Math.max(1,size*surface.radius),bytes=pixels.data;
      for(const [p,normal,color] of surface.points){
        const [x,y,z]=project(p);
        if(x<-r||y<-r||x>width+r||y>height+r)continue;
        const [nx,ny,nz]=rotatePoint(rotation,normal);
        const shade=.42+.58*Math.max(0,-.38*nx+.53*ny+.75*nz);
        for(let j=Math.max(0,Math.ceil(y-r));j<=Math.min(height-1,y+r);j++){
          const w=Math.sqrt(r*r-(j-y)**2);
          for(let i=Math.max(0,Math.ceil(x-w));i<=Math.min(width-1,x+w);i++){
            const t=j*width+i;
            if(z<=depth[t])continue;
            depth[t]=z;
            const a=layer[4*t+3]?surface.opacity:1;
            for(let k=0;k<3;k++)bytes[4*t+k]=a*shade*color[k]+(1-a)*layer[4*t+k];
            bytes[4*t+3]=255;
          }
        }
      }
    }
    ctx.putImageData(pixels,0,0);
    ctx.save();
    ctx.font=`600 ${13*dpr}px Calibri, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
    function stroke(a,b,color,w=1.6){
      ctx.strokeStyle=color;ctx.lineWidth=w*dpr;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    }
    function tag(x,y,label,color){
      ctx.fillStyle='#0c252be6';const w=ctx.measureText(label).width/2+4*dpr;
      ctx.fillRect(x-w,y-9*dpr,2*w,18*dpr);ctx.fillStyle=color;ctx.fillText(label,x,y+dpr*.5);
    }
    ctx.setLineDash([3*dpr,5*dpr]);
    if(style!=='space')for(const [i,j] of model.contacts||[]){
      const a=pos[i],b=pos[j],delta=vSub(b,a);
      for(let s=0;s<1;s+=.065){
        const p=vAdd(a,vScale(delta,s));
        if(depth[Math.round(p[1])*width+Math.round(p[0])]<=p[2]+1)stroke(p,vAdd(p,vScale(delta,.03)),'#8cebd1',2);
      }
    }
    if(selected.length===2)stroke(pos[selected[0]],pos[selected[1]],'#ffce71',2);
    ctx.setLineDash([]);
    for(let i=0;i<pos.length;i++){
      if(!visible(i))continue;
      const [x,y]=pos[i],picked=selected.includes(i);
      if(picked||highlights.includes(i)){
        ctx.lineWidth=2*dpr;ctx.strokeStyle=picked?'#fff':'#ffd387';ctx.beginPath();ctx.arc(x,y,radius[i]+4*dpr,0,Math.PI*2);ctx.stroke();
      }
      if(picked||labels&&owners[Math.round(y)*width+Math.round(x)]===i)
        tag(x,y,model.labels?.[i]||atomCode(model,i),picked?'#ffd387':'#fff');
      if(arrows&&vNorm(vectors[i])>.065){
        const a=project(model.xyz[i]),b=project(vAdd(model.xyz[i],vScale(vectors[i],.86)));
        const dx=b[0]-a[0],dy=b[1]-a[1],angle=Math.atan2(dy,dx);
        if(Math.hypot(dx,dy)<5*dpr)continue;
        stroke(a,b,'#13373a',4.5);stroke(a,b,'#ffdc76',2.4);
        for(const offset of [-.46,.46])stroke(b,[b[0]-8*dpr*Math.cos(angle+offset),b[1]-8*dpr*Math.sin(angle+offset)],'#ffdc76',2.4);
      }
    }
    const leg=32*dpr,origin=[46*dpr,height-44*dpr];
    if(surface?.arrow){
      const [a,b]=surface.arrow.map(project);
      stroke(a,b,'#112f30',5);stroke(a,b,'#ffe690',2.5);
      tag(b[0],b[1],'μ','#ffe690');
    }
    ['X','Y','Z'].forEach((s,i)=>{
      const color=['#ff9779','#a2ecc4','#93c5ff'][i];
      const dir=[rotation[0][i],-rotation[1][i]];
      stroke(origin,vAdd(origin,vScale(dir,leg)),color);
      ctx.fillStyle=color;ctx.fillText(s,...vAdd(origin,vScale(dir,leg+9*dpr)));
    });
    if(!model.schematic){
      const angstrom=[.05,.1,.2,.5,1,2,5,10,20,50,100].filter(v=>v*size<width*.21).at(-1)||.05;
      const end=width-24*dpr,start=end-angstrom*size,y=height-22*dpr;
      stroke([start,y],[end,y],'#c0dacf');ctx.fillStyle='#c0dacf';ctx.fillText(angstrom+' Å',(start+end)/2,y-12*dpr);
    }
    ctx.restore();
  };
  function updateCamera(){
    render();
    if(sync&&width)sync({rotation,zoom,pan:vScale(pan,1/dpr)});
  }
  function setSize(rect){
    if(!rect.width||!rect.height)return;
    dpr=Math.min(2,Math.max(1.5,devicePixelRatio),1650/rect.width);
    width=canvas.width=Math.round(rect.width*dpr);height=canvas.height=Math.round(rect.height*dpr);
    depth=new Float32Array(width*height);owners=new Int32Array(width*height);
    pixels=ctx.createImageData(width,height);render();
  }
  const observer=new ResizeObserver(()=>setSize(canvas.getBoundingClientRect()));
  observer.observe(canvas);
  function turn(x,y){
    const [a,b,c]=rotation;
    const row=(u,v,r)=>vAdd(vScale(u,Math.cos(r)),vScale(v,Math.sin(r)));
    const z=row(c,a,-x);
    rotation=[row(a,c,x),row(b,z,y),row(z,b,-y)];
  }
  function reset(){
    const extent=model.frame||model.xyz;
    rotation=modelAxes(extent);
    turn(-.18,.27);
    const projected=extent.map(p=>rotatePoint(rotation,p));
    const mid=modelCenter(projected);
    center=rotation.map((_,i)=>rotation.reduce((sum,row,j)=>sum+row[i]*mid[j],0));
    fit=[0,1].map(k=>Math.max(...projected.map((p,i)=>Math.abs(p[k]-mid[k])+(model.padding??(style==='space'?atomStyle[model.atoms[i]][2]:.52)))));
    // Leave room above and below for a moderately tilted molecule.
    fit[1]=Math.max(fit[1],fit[0]*.45);
    opening={center,rotation};
    pan=[0,0];zoom=1;onZoom(zoom);updateCamera();
  }
  function magnify(k,point=[width/2,height/2]){
    const old=zoom;
    zoom=Math.max(.2,Math.min(12,k*zoom));
    const delta=vSub(point,[width/2,height/2]);
    pan=vAdd(delta,vScale(vSub(pan,delta),zoom/old));
    onZoom(zoom);
  }
  function point(ev){
    const r=canvas.getBoundingClientRect();
    return [(ev.clientX-r.left)*dpr,(ev.clientY-r.top)*dpr];
  }
  function pick(ev){
    const [x,y]=point(ev).map(Math.floor);
    const i=owners[y*width+x];
    pickIndex(i);
  }
  function pickIndex(i){
    selected=i>=0?selected.includes(i)?selected.filter(n=>n!==i):[...selected.slice(-1),i]:[];
    onPick(selected);render();
  }
  canvas.onpointerdown=ev=>{
    canvas.focus({preventScroll:true});canvas.setPointerCapture(ev.pointerId);
    const p=point(ev);pointers.set(ev.pointerId,p);
    press=pointers.size===1?p:null;
  };
  canvas.onpointermove=ev=>{
    if(!pointers.has(ev.pointerId))return;
    const p=point(ev),prev=pointers.get(ev.pointerId),d=vSub(p,prev);
    if(press&&vNorm(vSub(p,press))>4*dpr)press=null;
    if(pointers.size===2){
      const anchor=[...pointers.values()].find(v=>v!==prev);
      magnify(vNorm(vSub(p,anchor))/Math.max(1,vNorm(vSub(prev,anchor))),anchor);
    }else if(ev.shiftKey||ev.buttons===2)pan=vAdd(pan,d);
    else turn(d[0]/(126*dpr),-d[1]/(126*dpr));
    pointers.set(ev.pointerId,p);updateCamera();
  };
  canvas.onpointerup=ev=>{if(press&&pointers.has(ev.pointerId))pick(ev);pointers.delete(ev.pointerId);press=null;};
  canvas.onpointercancel=canvas.onlostpointercapture=ev=>{pointers.delete(ev.pointerId);press=null;};
  canvas.oncontextmenu=ev=>ev.preventDefault();
  canvas.onwheel=ev=>{ev.preventDefault();magnify(Math.exp(-ev.deltaY*(ev.deltaMode?.05:.0016)),point(ev));updateCamera();};
  canvas.ondblclick=reset;
  canvas.onkeydown=ev=>{
    const step={ArrowLeft:[-.17,0],ArrowRight:[.17,0],ArrowUp:[0,.17],ArrowDown:[0,-.17]}[ev.key];
    if(step)turn(...step);
    else if('+-='.includes(ev.key))magnify(ev.key==='-'?.8:1.25);
    else if(ev.key==='Home')reset();
    else return;
    ev.preventDefault();updateCamera();
  };
  return {
    setSize,
    load(m,keepCamera=false){
      const preserve=keepCamera&&model?.xyz===m.xyz;
      model=m;selected=[];pointers.clear();press=null;motion=0;
      surface=null;highlights=m.highlights||[];
      vectors=modeVectors(m,-1);colors=m.atoms.map((el,i)=>rgbColor(m.colors?.[i]||atomStyle[el][1]));
      if(preserve)render();else reset();
    },
    mode(v,distance=0){
      const peak=Math.max(...v.map(vNorm))||1;
      vectors=v.map(p=>vScale(p,1/peak));motion=distance;render();
    },
    move(distance){motion=distance;render();},
    sweep(t){
      const focus=highlights.length?modelCenter(highlights.map(i=>model.xyz[i])):opening.center;
      center=vAdd(vScale(opening.center,1-t),vScale(focus,t));
      rotation=opening.rotation;turn(.75*t,-.2*t);
      zoom=1+.75*t;render();
    },
    displace(offsets){vectors=offsets;motion=1;render();},
    options(s,h,l,a){
      const changed=s!==style;
      style=s;hydrogens=h;labels=l;arrows=a;
      if(!h){selected=selected.filter(i=>model.atoms[i]!=='H');onPick(selected);}
      if(changed)reset();else render();
    },
    surface(value){surface=value;render();},
    camera(state){rotation=state.rotation;zoom=state.zoom;pan=vScale(state.pan,dpr||1);onZoom(zoom);render();},
    reset,pickIndex,zoom(k){magnify(k);updateCamera();},
    focus(i){center=model.xyz[i];pan=[0,0];zoom=Math.min(8,Math.max(zoom,fit[0]/2.4));onZoom(zoom);render();},
    clear(){selected=[];onPick(selected);render();},
    dispose(){observer.disconnect();}
  };
}
