// A spectroscopic wavenumber in cm^-1 times c in cm/s gives cycles per second.
const physicalHz=wavenumber=>wavenumber*29979245800;
function audibleMode(wavenumber,mapping){
  const base=mapping==='octaves'?physicalHz(wavenumber)/2**35:wavenumber;
  const lift=Math.max(0,Math.ceil(Math.log2(80/base)));
  return {hz:base*2**lift,lift};
}
const toneCycles=1024;
const soundNote='The same calculated mode supplies the pitch and the atomic motion. At 1×, one visible cycle spans 1,024 cycles of the tone. Pulse makes the tone swell once per visible cycle; turn it off for a steady sine wave. This is a sonification, not recorded sound or IR intensity. The pitch uses 1 Hz per cm⁻¹ or the physical frequency divided by 2³⁵. Tones below 80 Hz are raised by whole octaves.';
function modeStrip(i=0,partner=''){
  return `<div class="modeStrip" id="modeStrip${i}">
    <span>${partner?`${partner} · `:''}<b></b><span class="stripWave"></span></span>
    <input type="range" min="1" step="1" aria-label="Select mode for ${partner||'displayed molecule'}" title="Slide through calculated modes">
    <span class="stripRates"><b></b><span></span></span>
    ${partner?'':'<button type="button" id="bigSound" aria-pressed="false">Hear mode</button>'}
  </div>`;
}
function soundControls(pair=false){
  return `<div class="modeAudio" role="group" aria-label="Normal mode sound">
    <div class="soundRow"><button type="button" id="listenMode" aria-pressed="false">Hear ${pair?'modes':'mode'}</button>
      <output id="toneHz" aria-label="Audible pitch" title="Mapped pitch, not an acoustic measurement"></output></div>
    <div class="soundRow">
      ${pair?`<select id="toneSide" aria-label="Listen to"><option value="both">Both</option><option value="0">Before</option><option value="1">After</option></select>`:''}
      ${pair?'<label><input type="checkbox" id="stereo"> Stereo L / R</label>':''}
      <select id="toneScale" aria-label="Pitch mapping"><option value="number">1 cm⁻¹ → 1 Hz</option><option value="octaves">Down 35 octaves</option></select>
      <label>Volume <input id="toneVolume" type="range" value="25" min="0" max="100" aria-label="Tone volume"></label>
    </div>
    <div class="soundRow pulseRow"><label title="The tone swells at the positive peak of each displayed vibration"><input id="pulseMode" type="checkbox" checked> Pulse with motion</label>
      <span id="motionRatio" title="Tone cycles per visible cycle"></span></div>
    <small id="toneNotice" role="status"></small>
  </div>`;
}

function selectedMode(model,index,rotation){
  const vectors=modeVectors(model,index);
  return {index,count:model.modes.length,mode:model.modes[index],
    vectors:rotation?vectors.map(v=>rotatePoint(rotation,v)):vectors};
}

// One phase per displayed eigenvector. Sample the audio clock rather than counting
// rendered frames: a slow canvas must not make a vibration drift behind its tone.
function modePlayer(views,onPlay){
  const scale=$('#toneScale'),side=$('#toneSide'),volume=$('#toneVolume'),notice=$('#toneNotice');
  const phaseControl=$('#modePhase'),speed=$('#modeSpeed'),amp=$('#modeAmp'),pulse=$('#pulseMode');
  const toggles=[$('#listenMode'),$('#bigSound')].filter(Boolean);
  const Audio=window.AudioContext||window.webkitAudioContext;
  let context,enabled=false,playing=false,voices=[],tracks=[],frame,clock,last;
  const now=()=>clock?clock.currentTime:performance.now()/1000;
  const level=()=>.14*(Number(volume.value)/100)**1.5;
  function advance(){
    const t=now();
    if(playing)for(const track of tracks)track.phase=(track.phase+(t-last)*track.rate)%1;
    last=t;
  }
  function draw(newMode=false){
    const amplitude=amp?Number(amp.value):.24;
    tracks.forEach((track,i)=>{
      const motion=Math.sin(2*Math.PI*track.phase);
      if(phaseControl)phaseControl.value=360*track.phase;
      if(newMode)views[i].mode(track.vectors,amplitude*motion);
      else views[i].move(amplitude*motion);
      if(track.voice){
        const envelope=pulse.checked ? .65+.35*motion : 1;
        track.voice.gain.gain.setTargetAtTime(level()*envelope/voices.length,context.currentTime,.008);
      }
    });
  }
  function animate(){
    advance();draw();frame=requestAnimationFrame(animate);
  }
  function stop(){
    for(const {osc,gain} of voices){
      const t=context.currentTime;
      gain.gain.setTargetAtTime(0,t,.006);
      osc.stop(t+.045);
    }
    voices=[];
  }
  function unavailable(){
    stop();enabled=false;
    notice.textContent='Sound unavailable. Allow audio in this browser or try another browser.';
  }
  function tune(selected){
    if(!playing||!enabled||!selected.length){stop();return;}
    try{
      if(!context)context=new Audio();
      if(context.state!=='running')context.resume().catch(()=>{if(enabled&&playing){unavailable();update();}});
      if(voices.length!==selected.length){
        stop();
        for(const track of selected){
          const osc=context.createOscillator(),gain=context.createGain();
          osc.frequency.value=track.hz;
          gain.gain.value=0;
          const pan=side&&context.createStereoPanner?.();
          if(pan)osc.connect(pan).connect(gain);else osc.connect(gain);
          gain.connect(context.destination);
          osc.onended=()=>{osc.disconnect();if(pan)pan.disconnect();gain.disconnect();};
          osc.start();voices.push({osc,gain,pan});
        }
      }
      const t=context.currentTime;
      selected.forEach((track,i)=>{
        track.voice=voices[i];
        track.voice.osc.frequency.setValueAtTime(track.hz,t);
        if(track.voice.pan)track.voice.pan.pan.setValueAtTime(selected.length===2&&$('#stereo').checked?2*i-1:0,t);
      });
    }catch{unavailable();}
  }
  function update(modes){
    advance();
    if(modes)tracks=modes.map((m,i)=>({...m,phase:tracks[i]?.phase||0}));
    const ratio=toneCycles/Number(speed?.value||1);
    $('#motionRatio').textContent=`1 : ${ratio.toLocaleString('en-US')} slow motion`;
    tracks.forEach((track,i)=>{
      const {f}=track.mode,{hz,lift}=audibleMode(f,scale.value);
      track.voice=null;track.hz=hz;track.rate=hz/ratio;
      track.pitch=hz.toFixed(2)+' Hz'+(lift?` (+${lift} oct)`:'');
      const strip=$('#modeStrip'+i),range=strip.querySelector('input');
      const name=`Mode ${track.index+1}`,wave=f.toFixed(2)+' cm⁻¹';
      range.max=track.count;range.value=track.index+1;
      range.setAttribute('aria-valuetext',`${name}, ${wave}, ${track.pitch}`);
      strip.querySelector('b').textContent=name;
      strip.querySelector('.stripWave').textContent=wave;
      strip.querySelector('.stripRates b').textContent=track.pitch;
      strip.querySelector('.stripRates span').textContent=track.rate.toFixed(2)+' cycles/s';
    });
    const selected=tracks.filter((_,i)=>!side||side.value==='both'||i===+side.value);
    $('#toneHz').textContent=selected.map(t=>t.pitch).join(' / ');
    tune(selected);
    clock=voices.length?context:null;last=now();
    for(const button of toggles){
      button.setAttribute('aria-pressed',enabled);
      button.textContent=enabled?(playing?'Mute':'Sound on'):side?'Hear modes':'Hear mode';
    }
    draw(!!modes);
  }
  function playback(value){
    cancelAnimationFrame(frame);
    playing=value;last=now();
    update();onPlay(playing);
    if(playing)frame=requestAnimationFrame(animate);
  }
  for(const button of toggles){
    button.disabled=!Audio;
    button.onclick=()=>{
      notice.textContent='';enabled=!enabled;
      if(enabled&&!playing)playback(true);
      else update();
    };
  }
  if(!Audio)notice.textContent='This browser does not support Web Audio.';
  for(const field of [scale,side,speed,$('#stereo')])if(field)field.onchange=()=>update();
  if(side)$('#stereo').disabled=!Audio?.prototype.createStereoPanner;
  volume.oninput=pulse.onchange=()=>draw();
  const pause=()=>{if(playing)playback(false);};
  const onVisibility=()=>{if(document.hidden)pause();};
  document.addEventListener('visibilitychange',onVisibility);
  window.addEventListener('pagehide',pause);
  return {
    select(...modes){update(modes);},
    toggle(){playback(!playing);},
    seek(degrees){
      pause();
      for(const track of tracks)track.phase=degrees/360;
      draw();
    },
    clear(){enabled=false;pause();tracks=[];},
    draw,
    dispose(){
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange',onVisibility);
      window.removeEventListener('pagehide',pause);
      enabled=playing=false;stop();
      if(context&&context.state!=='closed')context.close();
    }
  };
}
