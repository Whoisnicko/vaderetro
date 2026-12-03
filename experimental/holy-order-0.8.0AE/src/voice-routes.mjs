const MODELS=["whisper-small","whisper-base","whisper-tiny"],CDN="https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/",runtimeFiles=["transformers.min.js","ort-wasm-simd-threaded.jsep.mjs","ort-wasm-simd-threaded.jsep.wasm","ort-wasm-simd-threaded.mjs","ort-wasm-simd-threaded.wasm"],modelFiles=["config.json","generation_config.json","tokenizer.json","tokenizer_config.json","preprocessor_config.json","special_tokens_map.json","added_tokens.json","normalizer.json","vocab.json","merges.txt","onnx/encoder_model_quantized.onnx","onnx/decoder_model_merged_quantized.onnx","onnx/decoder_model_quantized.onnx","onnx/decoder_with_past_model_quantized.onnx"];
function routeVoice(path){
 if(path==="/__voice/vosk/vosk.js")return {url:"https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js",file:"vosk.js",runtime:false};
 if(path==="/__voice/vosk/vosk-model-small-es-0.42.tar.gz")return {url:"https://huggingface.co/Andesprit/vosk-small/resolve/main/vosk-model-small-es-0.42.tar.gz",file:"vosk-model-small-es-0.42.tar.gz",runtime:false};
 const runtime="/__voice/runtime/";
 if(path.startsWith(runtime)){const file=path.slice(runtime.length);return runtimeFiles.includes(file)?{url:CDN+file,file,runtime:true}:null}
 for(const size of MODELS){const model="/__voice/models/Xenova/"+size+"/resolve/main/";if(path.startsWith(model)){const file=path.slice(model.length);return modelFiles.includes(file)?{url:"https://huggingface.co/Xenova/"+size+"/resolve/main/"+file,file,runtime:false}:null}}
 return null;
}
function contentType(file){return file.endsWith(".wasm")?"application/wasm":/\.(?:m?js)$/.test(file)?"text/javascript; charset=utf-8":file.endsWith(".json")?"application/json":file.endsWith(".txt")?"text/plain; charset=utf-8":"application/octet-stream"}
export {routeVoice,contentType};
