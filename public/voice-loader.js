function profilesFor(model="small"){
 const make=(size,source,cache)=>({model:"Xenova/whisper-"+size,label:(size[0].toUpperCase()+size.slice(1))+(size!==model?" (respaldo)":"")+" q8 · "+(source==="edge"?"Cloudflare":"directo")+(cache?"":" · sin caché"),source,cache,dtype:"q8",timeoutMs:size==="small"?240000:120000});
 const tiny=[make("tiny","edge",true),make("tiny","edge",false),make("tiny","direct",false)];
 return model==="tiny"?tiny:model==="base"?[make("base","edge",true),make("base","direct",false),...tiny]:[make("small","edge",true),make("small","direct",false),...tiny];
}
function createVoiceLoader({spawn,notify,ready,onResult,onFailure,schedule,unschedule,profiles}){
 let current=null,serial=0,timer=null,state="idle",index=0,errors=[],lastStage="";
 function dispose(){serial++;if(timer!==null)unschedule(timer);timer=null;current?.terminate();current=null}
 function timeout(ms,fn){if(timer!==null)unschedule(timer);timer=schedule(fn,ms)}
 function stop(){dispose();state="idle"}
 function attempt(){
  dispose();state="loading";const token=serial,profile=profiles[index],wait=profile.timeoutMs||120000;lastStage="Creación del worker";
  notify({type:"stage",stage:lastStage,profile:profile.label,attempt:index+1,total:profiles.length});
  const failure=(reason)=>{if(token!==serial||state!=="loading")return;errors.push(profile.label+" · "+lastStage+": "+reason);dispose();if(++index<profiles.length){notify({type:"retry",error:errors.at(-1),attempt:index+1,total:profiles.length});attempt()}else{state="error";onFailure(errors.join(" | "))}};
  try{
   current=spawn(profile);
   current.onmessage=({data:m})=>{if(token!==serial)return;
    if(state==="loading"){
     if(m.type==="stage"||m.type==="progress"){if(m.stage)lastStage=m.stage;notify({...m,profile:profile.label,attempt:index+1,total:profiles.length});timeout(wait,()=>failure("Sin actividad durante "+wait/1000+" s"));return}
     if(m.type==="load-error"){failure(m.error);return}
     if(m.type==="ready"){if(timer!==null)unschedule(timer);timer=null;state="ready";ready({...m,model:profile.model,profile:profile.label});return}
    }else if(state==="ready"&&(m.type==="result"||m.type==="result-error"))onResult(m);
   };
   current.onerror=e=>{e.preventDefault?.();if(token!==serial)return;const reason=e.message||"Worker no accesible (red, MIME o bloqueo del navegador)";if(state==="loading")failure(reason);else{dispose();state="error";onFailure(reason)}};
   current.onmessageerror=()=>{if(token!==serial)return;if(state==="loading")failure("Mensaje de worker inválido");else{dispose();state="error";onFailure("Mensaje de worker inválido")}};
   timeout(wait,()=>failure("Sin actividad durante "+wait/1000+" s"));current.postMessage({type:"load",profile});
  }catch(e){failure(String(e?.message||e))}
 }
 function start(){index=0;errors=[];attempt()}
 function transcribe(m,transfer){if(state!=="ready"||!current)throw Error("Motor no disponible");current.postMessage(m,transfer)}
 return {start,stop,transcribe,getState:()=>state};
}
export function voiceLoader(callbacks){return createVoiceLoader({...callbacks,profiles:profilesFor(callbacks.model),spawn:()=>new Worker(new URL("./voice-worker.js?v=0.6.4",import.meta.url),{type:"module"}),schedule:(fn,ms)=>setTimeout(fn,ms),unschedule:clearTimeout})}
export function describeLoad(m){const prefix="Intento "+m.attempt+"/"+m.total+" · "+(m.profile||"");if(m.type==="retry")return "Reintentando con otra configuración. "+m.error;if(m.type==="stage")return prefix+" · "+m.stage;return prefix+" · "+(m.file||m.status||m.stage||"")+(Number.isFinite(m.progress)?" · "+Math.round(m.progress)+"%":"")}
