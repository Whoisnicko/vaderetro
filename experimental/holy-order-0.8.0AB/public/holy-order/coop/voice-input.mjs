import {voskLoader} from '/vosk-stream.js';
import {compare,resample} from '/voice-match.js';
import {contextGrammar} from '/voice-qa.js';
import {createAutoCastTracker} from '/auto-cast.js';

const acoustic=(expected,free,contextual)=>({
 recognitionMode:'dual_flexible',
 dual:{free:{text:free,comparison:compare(expected,free)},contextual:{text:contextual,comparison:compare(expected,contextual)}},
});
export function createVoiceInput({policy,onStatus,onVerdict}){
 let ctx=null,stream=null,node=null,engine=null,ready=false,pending=false,active=null,serial=0,generation=0;
 const state=(kind,text)=>onStatus(kind,text);
 function clean(){
  active?.recognizer?.cancel();active=null;node?.port?.postMessage({type:'cancel'});
 }
 function stop(){
  generation++;clean();ready=false;pending=false;engine?.stop();engine=null;
  stream?.getTracks().forEach(t=>t.stop());stream=null;
  const c=ctx;ctx=null;node=null;c?.close().catch(()=>{});
 }
 async function request(){
  if(ready||pending)return;
  if(!navigator.mediaDevices?.getUserMedia)return state('error','Micrófono no disponible en este navegador.');
  pending=true;const id=++generation;
  try{
   ctx=new AudioContext();await ctx.resume();
   if(id!==generation)return;
   const next=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:false}});
   if(id!==generation){next.getTracks().forEach(t=>t.stop());return;}
   stream=next;
   await ctx.audioWorklet.addModule('/ritual-capture.js');if(id!==generation)return;
   node=new AudioWorkletNode(ctx,'ritual-capture');
   const src=ctx.createMediaStreamSource(stream),mute=ctx.createGain();mute.gain.value=0;src.connect(node).connect(mute).connect(ctx.destination);
   node.port.onmessage=({data:m})=>{
    const a=active;if(!a||a.token!==m.token)return;
    if(m.type==='audio'){
     if(!(m.data instanceof Float32Array))return;
     a.tracker.feed(m.data);a.recognizer.feed(m.data);
    }else if(m.type==='end')a.recognizer.finish(performance.now());
   };
   await new Promise((resolve,reject)=>{
    engine=voskLoader({notify:t=>state('loading',t),ready:resolve,onFailure:reject});
    engine.start();
   });
   if(id!==generation)return;
   ready=true;pending=false;state('ready','Micrófono y Vosk listos. Mantené Espacio para sellar o F para repeler.');
  }catch(err){if(id===generation){stop();state('error',err?.message??'No se pudo activar el micrófono.');}}
 }
 function start(offer){
  if(!ready||!offer?.id||active||!offer.phrase?.text)return false;
  const expected=offer.phrase.text,token=++serial;
  const a={offer,token,tracker:createAutoCastTracker(ctx.sampleRate,null),ending:false,recognizer:null};
  active=a;
  const error=()=>{
   if(active!==a)return;
   clean();onVerdict({id:offer.id,phrase:offer.phrase.id,accepted:false});
   state('ready','No se pudo completar el reconocimiento.');
  };
  try{
   a.recognizer=engine.begin({dual:true,grammar:contextGrammar(policy.phrases),
    resample,rate:ctx.sampleRate,profile:null,partial:()=>{},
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
