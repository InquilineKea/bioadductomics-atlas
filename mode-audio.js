// A spectroscopic wavenumber in cm^-1 times c in cm/s gives cycles per second.
const physicalHz=wavenumber=>wavenumber*29979245800;
function audibleMode(wavenumber,mapping){
  const base=mapping==='octaves'?physicalHz(wavenumber)/2**35:wavenumber;
  const lift=Math.max(0,Math.ceil(Math.log2(80/base)));
  return {hz:base*2**lift,lift};
}
const soundNote='Sound is a pitch mapping, not a recording. Use 1 Hz per cm⁻¹ or divide the physical frequency by 2³⁵. Tones below 80 Hz are raised by whole octaves, marked next to the pitch. Volume and animation speed are independent of the calculated vibration.';
function soundControls(pair=false){
  return `<div class="modeAudio" role="group" aria-label="Normal mode sound">
    <div class="soundRow"><button type="button" id="listenMode" aria-pressed="false">Hear ${pair?'modes':'mode'}</button>
      <output id="toneHz" aria-label="Audible pitch" title="Mapped pitch, not an acoustic measurement"></output></div>
    <div class="soundRow">
      ${pair?`<select id="toneSide" aria-label="Listen to"><option value="both">Both</option><option value="0">Before</option><option value="1">After</option></select>`:''}
      <select id="toneScale" aria-label="Pitch mapping"><option value="number">1 cm⁻¹ → 1 Hz</option><option value="octaves">Down 35 octaves</option></select>
      <label>Volume <input id="toneVolume" type="range" value="25" min="0" max="100" aria-label="Tone volume"></label>
    </div>
    <small id="toneNotice" role="status"></small>
  </div>`;
}

// Keep a single audio graph per open viewer. Only an explicit gesture enables it.
function modeAudio(setPlaying){
  const scale=$('#toneScale'),side=$('#toneSide'),volume=$('#toneVolume'),notice=$('#toneNotice');
  const toggles=[$('#listenMode'),$('#bigSound')].filter(Boolean);
  const Audio=window.AudioContext||window.webkitAudioContext;
  let context,enabled=false,playing=false,voices=[],frequencies=[];
  const level=()=>.14*(Number(volume.value)/100)**1.5;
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
    update();
  }
  function update(){
    const pitches=frequencies.map(f=>audibleMode(f,scale.value));
    const selected=side&&side.value!=='both'?pitches.filter((_,i)=>i===+side.value):pitches;
    $('#toneHz').textContent=selected.map(p=>p.hz.toFixed(2)+' Hz'+(p.lift?` (+${p.lift} oct)`:'')).join(' / ');
    for(const button of toggles){
      button.setAttribute('aria-pressed',enabled);
      button.textContent=enabled?(playing?'Mute':'Sound on'):side?'Hear modes':'Hear mode';
    }
    if(!playing||!enabled){stop();return;}
    try{
      if(!context)context=new Audio();
      if(context.state!=='running')context.resume().catch(()=>{if(enabled&&playing)unavailable();});
      const t=context.currentTime;
      if(voices.length!==selected.length){
        stop();
        voices=selected.map(({hz})=>{
          const osc=context.createOscillator(),gain=context.createGain();
          osc.frequency.value=hz;
          gain.gain.value=0;
          osc.connect(gain);gain.connect(context.destination);
          osc.onended=()=>{osc.disconnect();gain.disconnect();};
          osc.start();
          return {osc,gain};
        });
      }
      voices.forEach(({osc,gain},i)=>{
        osc.frequency.setTargetAtTime(selected[i].hz,t,.008);
        gain.gain.setTargetAtTime(level()/voices.length,t,.008);
      });
    }catch{unavailable();}
  }
  for(const button of toggles){
    button.disabled=!Audio;
    button.onclick=()=>{
      notice.textContent='';enabled=!enabled;
      if(enabled&&!playing)setPlaying(true);
      else update();
    };
  }
  if(!Audio)notice.textContent='This browser does not support Web Audio.';
  scale.onchange=volume.oninput=update;
  if(side)side.onchange=update;
  const pause=()=>{if(playing)setPlaying(false);};
  const onVisibility=()=>{if(document.hidden)pause();};
  document.addEventListener('visibilitychange',onVisibility);
  window.addEventListener('pagehide',pause);
  return {
    select(...values){frequencies=values;update();},
    playback(value){playing=value;update();},
    dispose(){
      document.removeEventListener('visibilitychange',onVisibility);
      window.removeEventListener('pagehide',pause);
      enabled=playing=false;stop();
      if(context&&context.state!=='closed')context.close();
    }
  };
}
