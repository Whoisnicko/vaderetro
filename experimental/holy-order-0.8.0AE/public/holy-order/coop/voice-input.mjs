import {voskLoader} from '/vosk-stream.js';
import {compare,resample} from '/voice-match.js';
import {contextGrammar} from '/voice-qa.js';
import {createAutoCastTracker} from '/auto-cast.js';
import {prepareMicProfile} from './mic-profile.mjs';

const acoustic=(expected,free,contextual)=>({
 recognitionMode:'dual_flexible',
 dual:{free:{text:free,comparison:compare(expected,free)},contextual:{text:contextual,comparison:compare(expected,contextual)}},
});
export function createVoiceInput({policy,onStatus,onVerdict,onProfile=()=>{},onInterrupt=()=>{},sensitivity=()=>55}){
 const calibration=globalThis.VoiceCalibration;
 const store=calibration.createProfileStore({
  getItem:key=>globalThis.localStorage.getItem(key),
  setItem:(key,value)=>globalThis.localStorage.setItem(key,value),
 });
 let profile=null,abortLoad=null;
 let ctx=null,stream=null,node=null,engine=null,ready=false,pending=false,active=null,serial=0,generation=0;
 const state=(kind,text)=>onStatus(kind,text);
 function clean(){
  active?.recognizer?.cancel();active=null;node?.port?.postMessage({type:'cancel'});
 }
 function stop(){
  generation++;clean();ready=false;pending=false;engine?.stop();engine=null;abortLoad?.();abortLoad=null;profile=null;onProfile(null);
  stream?.getTracks().forEach(t=>t.stop());stream=null;
  const c=ctx;ctx=null;node=null;c?.close().catch(()=>{});
 }
 async function request(){
  if(ready||pending)return;
  if(!navigator.mediaDevices?.getUserMedia)return state('error','Micrófono no disponible en este navegador.');
  pending=true;const id=++generation;
  const isCurrent=()=>id===generation;
  state('loading','Abriendo micrófono…');
  try{
   ctx=new AudioContext();await ctx.resume();
   if(id!==generation)return;
   const next=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:false}});
   if(id!==generation){next.getTracks().forEach(t=>t.stop());return;}
   stream=next;
   await ctx.audioWorklet.addModule('/ritual-capture.js');if(id!==generation)return;
   node=new AudioWorkletNode(ctx,'ritual-capture');
   const src=ctx.createMediaStreamSource(stream),mute=ctx.createGain(),analyser=ctx.createAnalyser();
   analyser.fftSize=2048;mute.gain.value=0;src.connect(analyser).connect(node).connect(mute).connect(ctx.destination);
   const track=stream.getAudioTracks()[0];
   if(!track||track.readyState==='ended')throw Error('Entrada de micrófono no disponible.');
   track.addEventListener('ended',()=>{
    if(!isCurrent())return;
    stop();onInterrupt();
    state('error','Se desconectó el micrófono. Volvé a activarlo.');
   },{once:true});
   node.port.onmessage=({data:m})=>{
    const a=active;if(!a||a.token!==m.token)return;
    if(m.type==='audio'){
     if(!(m.data instanceof Float32Array))return;
     a.tracker.feed(m.data);a.recognizer.feed(m.data);
    }else if(m.type==='end')a.recognizer.finish(performance.now());
   };
   const measuring=prepareMicProfile({calibration,store,settings:track.getSettings?.(),rate:ctx.sampleRate,analyser,
    isCurrent:()=>isCurrent()&&stream?.active===true});
   const [prepared]=await Promise.all([measuring,new Promise((resolve,reject)=>{
    abortLoad=resolve;
    engine=voskLoader({notify:t=>{if(isCurrent())state('loading',t);},ready:resolve,onFailure:reject});
    engine.start();
   })]);
   if(!isCurrent())return;
   abortLoad=null;
   if(!prepared)throw Error('No se pudo medir la entrada del micrófono.');
   profile=prepared.profile;
   const saved=prepared.source==='saved'||(prepared.source!=='provisional'&&store.save(prepared.key,profile));
   onProfile({source:prepared.source,saved,warning:profile.warning??null});
   ready=true;pending=false;state('ready','Micrófono y Vosk listos. Mantené Espacio para sellar o F para repeler.');
  }catch(err){if(id===generation){stop();state('error',err?.message??'No se pudo activar el micrófono.');}}
 }
 function start(offer){
  if(!ready||!offer?.id||active||!offer.phrase?.text)return false;
  const expected=offer.phrase.text,token=++serial,calibrated=calibration.effectiveProfile(profile,sensitivity());
  const a={offer,token,tracker:createAutoCastTracker(ctx.sampleRate,calibrated),ending:false,recognizer:null};
  active=a;
  const error=()=>{
   if(active!==a)return;
   clean();onVerdict({id:offer.id,phrase:offer.phrase.id,accepted:false});
   state('ready','No se pudo completar el reconocimiento.');
  };
  try{
   a.recognizer=engine.begin({dual:true,grammar:contextGrammar(policy.phrases),
    resample,rate:ctx.sampleRate,profile:calibrated,partial:()=>{},
    partialBranch:(branch,text)=>{
      if(active!==a||a.ending)return;a.tracker.observe(branch,text);
      const found=a.tracker.candidate((free,contextual)=>policy.evaluateVoiceResult(expected,acoustic(expected,free,contextual)).outcome==='accepted');
      if(found)end(false);
    },
    done:(_text,_ms,_timing,dual)=>{
      if(active!==a)return;
      const result=acoustic(expected,dual?.free?.text??'',dual?.contextual?.text??'');
      const accepted=policy.evaluateVoiceResult(expected,result).outcome==='accepted';
      active=null;
      onVerdict({id:offer.id,phrase:offer.phrase.id,accepted});
      state('ready','Reconocimiento local terminado.');
    },error});
   node.port.postMessage({type:'start',token});
   state('recording','Recitando: '+expected);
   setTimeout(()=>{if(active===a)end(false);},Math.min(10_500,Math.max(1000,offer.limitMs-1200)));
   return true;
  }catch{error();return false;}
 }
 function end(withTail){
  const a=active;if(!a||a.ending||!ctx)return;
  a.ending=true;state('processing','Validando frase localmente…');
  node.port.postMessage({type:'stop',token:a.token,tailSamples:withTail?Math.round(ctx.sampleRate*.15):0});
 }
 return {request,start,end,stop,cancel:clean,get ready(){return ready;}};
}
