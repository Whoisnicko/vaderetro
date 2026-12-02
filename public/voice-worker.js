let transcriber=null,loading=false,busy=false;
const send=(type,fields={})=>self.postMessage({type,...fields});
let stage="Inicio";
function step(s){stage=s;send("stage",{stage:s})}
function err(e){return String(e?.message||e)}
self.onmessage=async({data:m})=>{
 if(m.type==="load"){
  if(loading||transcriber)return;loading=true;
  try{
   const p=m.profile;
   step("Comprobando WebAssembly");
   if(typeof WebAssembly==="undefined")throw Error("WebAssembly no disponible en este navegador");
   if(!p||!["edge","direct"].includes(p.source)||!["Xenova/whisper-small","Xenova/whisper-base","Xenova/whisper-tiny"].includes(p.model))throw Error("Configuración del motor inválida");
   const edge=p.source==="edge";
   const runtime=edge?new URL("/__voice/runtime/",self.location.origin).href:"https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/";
   let lastFetchError="";
   const originalFetch=self.fetch.bind(self);
   self.fetch=async(input,init)=>{const url=typeof input==="string"?input:input?.url||String(input);try{const r=await originalFetch(input,init);if(!r.ok){lastFetchError="HTTP "+r.status+" "+url.split("?")[0];send("progress",{stage,file:lastFetchError,progress:null})}return r}catch(e){lastFetchError="Red: "+url.split("?")[0]+" · "+err(e);send("progress",{stage,file:lastFetchError,progress:null});throw e}};
   if(edge){step("Verificando ruta del modelo en Cloudflare");const test=await self.fetch(new URL("/__voice/models/"+p.model+"/resolve/main/config.json",self.location.origin));if(!test.ok)throw Error("Ruta Cloudflare HTTP "+test.status+" · "+(await test.text()).slice(0,180));const cfg=await test.json();if(cfg.model_type!=="whisper")throw Error("Cloudflare no devolvió el config de Whisper");}
   self.voiceLastError=()=>lastFetchError;
   step("Importando Transformers.js 3.7.6");
   // The bundled transformers.min.js includes ONNX Runtime; transformers.web.js has bare imports.
   const {pipeline,env}=await import(runtime+"transformers.min.js");
   if(typeof pipeline!=="function"||!env)throw Error("La librería no exporta pipeline/env");
   step("Configurando ONNX Runtime / WASM");
   const wasm=env.backends?.onnx?.wasm;
   if(!wasm)throw Error("Backend WASM no disponible");
   wasm.numThreads=1;wasm.proxy=false;wasm.wasmPaths=runtime;
   env.allowLocalModels=false;env.allowRemoteModels=true;
   if(edge){env.remoteHost=new URL("/__voice/models/",self.location.origin).href;env.remotePathTemplate="{model}/resolve/{revision}/";}
   let useCache=false;
   if(p.cache&&typeof caches!=="undefined"){try{await caches.open("transformers-cache");useCache=true}catch{}}
   env.useBrowserCache=useCache;
   step("Descargando modelo y creando sesiones ONNX ("+p.dtype+")");
   transcriber=await pipeline("automatic-speech-recognition",p.model,{device:"wasm",dtype:p.dtype,progress_callback:x=>send("progress",{stage,file:x.file||"",status:x.status,progress:Number.isFinite(x.progress)?x.progress:null})});
   if(typeof transcriber!=="function")throw Error("Pipeline inválido");
   step("Verificando inferencia local (audio sintético, sin micrófono)");
   // Run the actual encoder/decoder once before declaring the engine ready.
   await transcriber(new Float32Array(16000),{task:"transcribe",language:"spanish",return_timestamps:false,do_sample:false,max_new_tokens:8});
   send("ready",{model:p.model,dtype:p.dtype,device:"wasm",cache:useCache,version:"3.7.6"});
  }catch(e){send("load-error",{error:err(e)+(self.voiceLastError?.()?" · "+self.voiceLastError():"")})}finally{loading=false}return;
 }
 if(m.type!=="transcribe")return;
 if(!transcriber||busy){send("result-error",{id:m.id,error:"Motor no disponible u ocupado"});return}
 busy=true;const start=performance.now();
 try{
  if(!(m.audio instanceof Float32Array)||!m.audio.length)throw Error("Audio vacío o inválido");
  const opts={task:"transcribe",return_timestamps:false,do_sample:false,max_new_tokens:96};
  if(m.lang!=="auto")opts.language=m.lang;
  const output=await transcriber(m.audio,opts);send("result",{id:m.id,text:String(output.text||"").trim(),ms:Math.round(performance.now()-start)});
 }catch(e){send("result-error",{id:m.id,error:err(e)})}finally{busy=false}
};
