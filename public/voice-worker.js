let transcriber=null,loading=false,busy=false;
const send=(type,fields={})=>self.postMessage({type,...fields});
self.onmessage=async({data:m})=>{
 if(m.type==="load"){if(loading||transcriber)return;loading=true;try{
 const {pipeline,env}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2");
 env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;
 transcriber=await pipeline("automatic-speech-recognition","Xenova/whisper-tiny",{device:"wasm",dtype:"q8",progress_callback:p=>send("progress",{status:p.status,file:p.file||"",progress:Number.isFinite(p.progress)?p.progress:null})});
 send("ready");
 }catch(e){send("load-error",{error:String(e?.message||e)})}finally{loading=false}return}
 if(m.type!=="transcribe")return;
 if(!transcriber||busy){send("result-error",{id:m.id,error:"Motor no disponible u ocupado"});return}
 busy=true;const start=performance.now();
 try{const opts={task:"transcribe",return_timestamps:false,do_sample:false,max_new_tokens:96};if(m.lang!=="auto")opts.language=m.lang;
 const output=await transcriber(m.audio,opts);send("result",{id:m.id,text:String(output.text||"").trim(),ms:Math.round(performance.now()-start)});
 }catch(e){send("result-error",{id:m.id,error:String(e?.message||e)})}finally{busy=false}
};