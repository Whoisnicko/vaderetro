// A small procedural mix: no downloads, microphone access or gameplay state changes.
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function localMix(listener,source){
 if(!listener||!source||Math.abs(listener.y-source.y)>2.2)return null;
 const dx=source.x-listener.x,dz=source.z-listener.z,d=Math.hypot(dx,dz);
 if(d>12)return null;
 return {gain:1/(1+(d/3.7)**2),pan:clamp((dx*Math.cos(listener.yaw??0)-dz*Math.sin(listener.yaw??0))/5,-.9,.9)};
}
export function cueTracker(){
 let epoch=null,events=new Set(),active=new Set(),seenSnapshot=false,bellRung=false;
 return (snapshot,ownId)=>{
  if(!snapshot||snapshot.phase!=='playing'||!['abbey','hospital','mansion'].includes(snapshot.map)){epoch=null;seenSnapshot=false;bellRung=false;events.clear();active.clear();return [];}
  if(snapshot.epoch!==epoch){epoch=snapshot.epoch;seenSnapshot=false;bellRung=false;events.clear();active.clear();}
  const listener=snapshot.players.find(p=>p.id===ownId);
  const cues=[],ongoing=new Set(),currentEvents=new Set();
  function add(kind,source){const mix=localMix(listener,source);if(mix&&seenSnapshot)cues.push({kind,...mix});}
  for(const state of snapshot.threats??[]){
   if(state.mode!=='windup')continue;
   const key=state.id+':'+state.due;
   ongoing.add(key);
   if(!active.has(key))add(state.id,snapshot.roles?.visibleEntities.find(e=>e.id===state.id));
  }
  active=ongoing;
  if(snapshot.map==='abbey'&&snapshot.mission?.orderSolved&&!bellRung){
   bellRung=true;
   if(listener&&seenSnapshot){
     const local=localMix(listener,{x:18,y:0,z:-14});
     cues.push({kind:'bell',gain:local?.gain??.22,pan:local?.pan??0});
   }
  }
  for(const event of snapshot.roles?.events??[]){
   const kind=({shoot:'shoot',repel:'repel',heal:'treat',purify:'treat',revive:'treat',reload:'reload'})[event.type];
   const key=[event.type,event.actor,event.target,event.at].join(':');currentEvents.add(key);
   if(kind&&!events.has(key))add(kind,snapshot.players.find(p=>p.role===event.actor));
  }
  events=currentEvents;seenSnapshot=true;return cues;
 };
}
export function renderCue(ctx,bus,{kind,gain,pan},noise){
 const at=ctx.currentTime+.014,level=ctx.createGain(),stereo=ctx.createStereoPanner();stereo.pan.value=pan;
 level.connect(stereo).connect(bus);
 const settings={
  devourer:[72,36,.48,'triangle',.24,380],apparition:[415,780,.63,'sine',.19,1100],
  shoot:[148,57,.16,'triangle',.20,1560],repel:[260,690,.38,'sine',.15,660],
  treat:[415,620,.29,'sine',.12,0],reload:[2110,775,.11,'triangle',.10,1320],bell:[397,391,.92,'sine',.16,510],
 };
 const [from,to,duration,shape,volume,cutoff]=settings[kind],osc=ctx.createOscillator();
 osc.type=shape;osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+duration);
 osc.connect(level);level.gain.setValueAtTime(.0001,at);
 level.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*gain),at+.028);
 level.gain.exponentialRampToValueAtTime(.0001,at+duration);osc.start(at);osc.stop(at+duration+.02);
 osc.onended=()=>{osc.disconnect();level.disconnect();stereo.disconnect();};
 if(cutoff){
  const grit=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amount=ctx.createGain();
  grit.buffer=noise;filter.type='bandpass';filter.frequency.value=cutoff;filter.Q.value=.9;amount.gain.value=.55;
  grit.connect(filter).connect(amount).connect(level);grit.start(at);grit.stop(at+duration);
  grit.onended=()=>{grit.disconnect();filter.disconnect();amount.disconnect();};
 }
}
// Separate profiles for stone resonance, open courtyard, dry paper and crypt.
const roomTone=Object.freeze({
 nave:[430,73,.12,.011],biblioteca:[1150,161,.034,.007],patio:[810,89,.18,.001],
 crypt:[235,52,.090,.024],house:[615,64,.10,.020],common:[520,93,.062,.007],off:[440,100,0,0],
});
export function ambienceFor(p,map='abbey'){
 if(!p)return 'off';
 if(p.y<-2.2)return 'crypt';
 if(map==='mansion'&&['vestibulo','salon','comedor','galeria','retratos'].includes(p.area))return 'house';
 if(p.area==='nave'||p.area==='galeria'||map==='hospital'&&p.area==='enfermeria')return 'nave';
 if(['biblioteca','archivo','scriptorium','botica'].includes(p.area))return 'biblioteca';
 if(['patio','claustro'].includes(p.area))return 'patio';
 return 'common';
}
function ambience(ctx,bus,signal){
 const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),windGain=ctx.createGain(),drone=ctx.createOscillator(),droneGain=ctx.createGain();
 wind.buffer=signal;wind.loop=true;filter.type='lowpass';filter.Q.value=.47;windGain.gain.value=droneGain.gain.value=0;
 drone.type='sine';wind.connect(filter).connect(windGain).connect(bus);drone.connect(droneGain).connect(bus);
 wind.start();drone.start();
 let current=null;
 return key=>{
   if(current===key)return;current=key;
   const [cutoff,hz,air,note]=roomTone[key]??roomTone.off,now=ctx.currentTime;
   filter.frequency.setTargetAtTime(cutoff,now,.24);drone.frequency.setTargetAtTime(hz,now,.18);
   windGain.gain.setTargetAtTime(air,now,.24);droneGain.gain.setTargetAtTime(note,now,.23);
 };
}
export function soundVolume(value){
 return typeof value==='number'&&Number.isFinite(value)?clamp(value,0,1):1;
}
export function createSoundMix(ctx){
 const master=ctx.createGain(),ambient=ctx.createGain(),effects=ctx.createGain(),limiter=ctx.createDynamicsCompressor();
 limiter.threshold.value=-8;limiter.ratio.value=14;
 master.gain.value=0;ambient.connect(master);effects.connect(master);
 master.connect(limiter).connect(ctx.destination);
 return {ambient,effects,apply({enabled,ducked,levels},smooth=true){
  const set=(node,target)=>{
   if(smooth)node.gain.setTargetAtTime(target,ctx.currentTime,.02);
   else node.gain.value=target;
  };
  set(master,enabled?.68:0);
  set(ambient,soundVolume(levels.ambient)*(ducked?.16:1));
  set(effects,soundVolume(levels.effects)*(ducked?.38:1));
 }};
}
export function createLocalSound({ambient=1,effects=1}={}){
 let ctx,mix,noise,setAmbience,muted=true,ducked=false,ambienceKey='off';const diff=cueTracker();
 const levels={ambient:soundVolume(ambient),effects:soundVolume(effects)};
 const apply=()=>mix?.apply({enabled:!muted,ducked,levels});
 async function toggle(){
  if(!muted){muted=true;apply();return false;}
  try{
   if(!ctx){ctx=new AudioContext();mix=createSoundMix(ctx);
    noise=ctx.createBuffer(1,3*ctx.sampleRate,ctx.sampleRate);
    const data=noise.getChannelData(0);let seed=1037;
    for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296)*2-1;}
    setAmbience=ambience(ctx,mix.ambient,noise);setAmbience(ambienceKey);
   }
   await ctx.resume();muted=ctx.state!=='running';apply();
  }catch{muted=true;apply();}
  return !muted;
 }
 function duck(value){if(ducked===value)return;ducked=value;apply();}
 function setVolume(channel,value){
  if(!Object.hasOwn(levels,channel))return;
  levels[channel]=soundVolume(value);apply();
 }
 function update(s,id){
   ambienceKey=ambienceFor(s?.phase==='playing'&&['abbey','hospital','mansion'].includes(s.map)?s.players.find(p=>p.id===id):null,s?.map);
   setAmbience?.(ambienceKey);
   const next=diff(s,id);if(!muted&&ctx?.state==='running')for(const cue of next)renderCue(ctx,mix.effects,cue,noise);}
 function close(){if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});}
 return {toggle,duck,setVolume,update,close};
}
