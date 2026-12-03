// Vosk 0.0.8 (Apache-2.0), local worker; no audio is sent over HTTP.
const MODEL="vosk-model-small-es-0.42",SCRIPT="/__voice/vosk/vosk.js",ARCHIVE="/__voice/vosk/"+MODEL+".tar.gz";
let runtimePromise=null;
function runtime(){if(globalThis.Vosk?.Model)return Promise.resolve(globalThis.Vosk);if(!runtimePromise){runtimePromise=new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=SCRIPT;s.async=true;s.onload=()=>{if(globalThis.Vosk?.Model)resolve(globalThis.Vosk);else reject(Error("Vosk no exporta Model"))};s.onerror=()=>reject(Error("No se pudo descargar el runtime Vosk"));document.head.append(s)}).catch(e=>{runtimePromise=null;throw e})}return runtimePromise}
function createStreamingSession({recognizer,now,partial,done,error,profile,resample,rate,schedule,unschedule}){
 let active=true,ending=false,finalSent=false,pending=0,blocks=0,segments=[],firstPartialMs=null,lastPartial="",gainMin=Infinity,gainMax=0,start=now(),releaseAt=null,timeout=null;
 const dispose=()=>{if(!active)return;active=false;if(timeout!==null)unschedule(timeout);try{recognizer.remove()}catch{}};
 const fail=e=>{if(!active)return;dispose();error(String(e?.message||e||"Error Vosk"))};
 const combine=(tail="")=>[...segments,tail].filter(Boolean).join(" ").trim();
 const finalize=()=>{if(active&&ending&&!pending&&!finalSent){finalSent=true;try{recognizer.retrieveFinalResult()}catch(e){fail(e)}}};
 function response(m,isFinal){
  if(!active)return;
  const text=String(isFinal?m?.result?.text||"":m?.result?.partial||"").trim();
  if(finalSent){if(!isFinal){fail("Respuesta final inesperada");return}const result=combine(text),ms=Math.max(0,Math.round(now()-releaseAt)),metrics={timingMode:"streaming",releaseToResultMs:ms,firstPartialMs,blocks,streamGainMin:Number.isFinite(gainMin)?gainMin:null,streamGainMax:gainMax||null};dispose();done(result,ms,metrics);return}
  if(pending<=0){fail("Respuesta de audio sin bloque pendiente");return}
  pending--;
  if(isFinal){if(text)segments.push(text);lastPartial=""}else lastPartial=text;
  const visible=combine(lastPartial);
  if(visible&&firstPartialMs===null)firstPartialMs=Math.round(now()-start);
  partial(visible);finalize();
 }
 recognizer.on("partialresult",m=>response(m,false));recognizer.on("result",m=>response(m,true));recognizer.on("error",m=>fail(m?.error));
 return {feed(raw){if(!active||ending)return;try{if(pending>=300)throw Error("Cola de audio saturada");const data=resample(raw,rate);if(!data.length)return;let peak=0;for(const x of data)peak=Math.max(peak,Math.abs(x));const gain=Math.min(Math.max(.1,Math.min(8,profile?.referenceGain||1)),.86/Math.max(peak,1e-8));const samples=new Float32Array(data.length);for(let i=0;i<data.length;i++)samples[i]=data[i]*gain;gainMin=Math.min(gainMin,gain);gainMax=Math.max(gainMax,gain);pending++;blocks++;recognizer.acceptWaveformFloat(samples,16000)}catch(e){fail(e)}},finish(released){if(!active||ending)return;ending=true;releaseAt=Number.isFinite(released)?released:now();timeout=schedule(()=>fail("Vosk no completó el resultado final en 10 s"),10000);finalize()},cancel:dispose};
}
export function voskLoader({notify,ready,onFailure}){
 let model=null,stopped=false,timer=null,session=null,loaded=false;
 function stop(){stopped=true;clearTimeout(timer);session?.cancel();session=null;try{model?.terminate()}catch{}model=null;loaded=false}
 function fail(message){if(stopped)return;stop();onFailure(String(message?.message||message||"Error Vosk"))}
 function make(options){return createStreamingSession({...options,recognizer:new model.KaldiRecognizer(16000,options.grammar||undefined),now:()=>performance.now(),schedule:(fn,ms)=>setTimeout(fn,ms),unschedule:clearTimeout})}
 async function start(){try{notify("Descargando Vosk español (39,7 MB + runtime)");timer=setTimeout(()=>fail("Vosk: tiempo de carga agotado"),240000);const api=await runtime();if(stopped)return;model=new api.Model(new URL(ARCHIVE,location.origin).href,-1);model.on("error",m=>fail(m?.error));model.on("load",m=>{if(stopped)return;if(!m.result){fail("Vosk no pudo abrir el modelo");return}try{notify("Verificando reconocimiento local");session=make({partial:()=>{},done:()=>{if(stopped)return;session=null;loaded=true;clearTimeout(timer);ready({model:MODEL,profile:"Vosk español · streaming local"})},error:fail,profile:null,resample:x=>x,rate:16000});session.feed(new Float32Array(1600));session.finish(performance.now())}catch(e){fail(e)}})}catch(e){fail(e)}}
 function begin(options){if(!loaded||stopped)throw Error("Vosk no disponible");session?.cancel();session=make(options);return session}
 return {start,stop,begin,streaming:true};
}
export {createStreamingSession};
