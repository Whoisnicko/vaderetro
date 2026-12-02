import {compare,resample} from "./voice-match.js";
import {makeSegmenter} from "./voice-segment.js";
import {voiceLoader,describeLoad} from "./voice-loader.js?v=0.4.2";
const $=id=>document.getElementById(id);
const status=(msg,badge)=>{$("voiceStatus").textContent=msg;if(badge)$("voiceBadge").textContent=badge};
let ctx=null,stream=null,source=null,node=null,sink=null,worker=null,ready=false,enabled=true,busy=false,queued=null,timer=0,id=0,generation=0,job=null,segment=null,noise=.005;
const lang=$("voiceLang");
function expected(){return lang.value==="spanish"?"La luz protege mi camino.":"Vade retro, Satana!"}
function clear(){ $("voiceText").textContent="Escuchando…";$("voiceScore").textContent="Coincidencia: —";$("voiceWords").replaceChildren()}
function controls(){ $("voiceRetry").disabled=!stream;$("voiceToggle").disabled=!stream;$("voiceToggle").textContent=enabled?"Pausar texto":"Reanudar texto"}
function shutdownWorker(){worker?.stop();worker=null;ready=busy=false;job=queued=null;clearTimeout(timer)}
function disconnect(){if(node){node.port.onmessage=null;node.disconnect()}source?.disconnect();sink?.disconnect();node=source=sink=null;segment=null}
function detach(){generation++;disconnect();shutdownWorker();ctx=stream=null;enabled=true;controls();status("Activá el micrófono para volver a probar. El combate sigue usando volumen.","MICRÓFONO APAGADO");$("voiceText").textContent="Activá el micrófono en el menú para ver aquí las palabras reconocidas.";$("voiceWords").replaceChildren();$("voiceScore").textContent="Coincidencia: —"}
function fail(msg){shutdownWorker();status(msg,"ERROR DEL MOTOR");controls()}
function load(){shutdownWorker();if(!stream||!enabled)return;const local=voiceLoader({
 notify:m=>{if(worker===local)status(describeLoad(m),"CARGANDO MODELO")},
 ready:m=>{if(worker!==local)return;ready=true;resetSegment();status("Motor verificado · "+m.profile+" · Hablá y hacé una pausa.","ESCUCHANDO");clear()},
 onFailure:e=>{if(worker===local)fail("No se pudo cargar Whisper. "+e+" · Reiniciá el motor o copiá este diagnóstico.")},
 onResult:m=>{if(worker!==local||!job||job.id!==m.id)return;clearTimeout(timer);const done=job;busy=false;job=null;if(m.type==="result"){if(done.lang===lang.value&&enabled)render(m.text,m.ms,done.expected)}else status("Error al transcribir: "+m.error,"ERROR DE TRANSCRIPCIÓN");if(queued&&ready&&enabled){const next=queued;queued=null;send(next)}else if(m.type==="result")status("Último fragmento analizado en "+(m.ms/1000).toFixed(2)+" s. Seguimos escuchando.","ESCUCHANDO")}
 });worker=local;local.start()}
function render(text,ms,target){$("voiceText").textContent=text||"(No se reconocieron palabras)";const r=compare(target,text);$("voiceScore").textContent="Coincidencia: "+r.score+"% · "+r.correct+"/"+r.total;$("voiceWords").replaceChildren();for(const row of r.rows){const s=document.createElement("span");s.className="voiceWord";s.style.color={ok:"#9ccc9e",wrong:"#ef9a8c",missing:"#d6b779",extra:"#b6addd"}[row.kind];s.textContent=row.kind==="ok"?"✓ "+row.expected:row.kind==="wrong"?row.expected+" → "+row.heard:row.kind==="missing"?row.expected+" (omitida)":"+ "+row.heard;$("voiceWords").append(s)}}
function send(next){if(!worker||!ready||!enabled)return;busy=true;job={id:++id,lang:next.lang,expected:next.expected};const samples=next.audio;status("Procesando el fragmento de voz localmente…","TRANSCRIBIENDO");timer=setTimeout(()=>fail("La inferencia tardó demasiado. Reiniciá el motor."),120000);try{worker.transcribe({type:"transcribe",id:job.id,lang:next.lang,audio:samples},[samples.buffer])}catch(e){fail(e.message)}}
function onSegment(samples){if(!ctx||!ready||!enabled)return;const next={lang:lang.value,expected:expected(),audio:resample(samples,ctx.sampleRate)};if(busy){queued=next;status("Procesando; se conserva el fragmento nuevo más reciente.","TRANSCRIBIENDO");return}send(next)}
function resetSegment(){segment=ctx?makeSegmenter(ctx.sampleRate,noise,onSegment):null}
async function attach(ac,st,floor){detach();ctx=ac;stream=st;noise=Number.isFinite(floor)?Math.max(0,floor):.005;enabled=true;const g=++generation;controls();status("Preparando captura de voz compartida…","PREPARANDO");try{await ac.audioWorklet.addModule("./voice-capture.js");if(g!==generation||ctx!==ac||ac.state==="closed")return;source=ac.createMediaStreamSource(st);node=new AudioWorkletNode(ac,"voice-capture");sink=ac.createGain();sink.gain.value=0;source.connect(node).connect(sink).connect(ac.destination);resetSegment();node.port.onmessage=({data})=>{if(g===generation&&ready&&enabled)segment?.(data)};if(enabled)load()}catch(e){if(g!==generation)return;disconnect();status("No se pudo conectar la captura de texto: "+e.message+". El juego por volumen sigue disponible.","ERROR DE CAPTURA")}}
$("voiceRetry").onclick=()=>{if(!stream)return;const ac=ctx,st=stream,floor=noise;enabled=true;if(!node){attach(ac,st,floor);return}clear();load();controls()};
$("voiceToggle").onclick=()=>{if(!stream)return;enabled=!enabled;if(!enabled){shutdownWorker();resetSegment();status("Transcripción pausada; el medidor del juego sigue funcionando.","PAUSADO")}else if(node){clear();load()}else{attach(ctx,stream,noise)}controls()};
$("voiceCopy").onclick=async()=>{const s=$("voiceBadge").textContent+"\n"+$("voiceStatus").textContent+"\n"+navigator.userAgent;try{await navigator.clipboard.writeText(s);$("voiceCopy").textContent="Copiado";setTimeout(()=>$("voiceCopy").textContent="Copiar diagnóstico",1500)}catch{window.prompt("Copiá el diagnóstico:",s)}};
$("voiceClear").onclick=()=>{clear();if(busy){shutdownWorker();if(enabled&&node)load()}queued=null;resetSegment()};
lang.onchange=()=>{$("voiceExpected").textContent=expected();clear();queued=null;resetSegment();if(busy){shutdownWorker();if(enabled&&node)load()}};
window.menuVoice={attach,detach,hide(){detach();$("menuVoiceHud").hidden=true},show(){$("menuVoiceHud").hidden=false}};
window.addEventListener("pagehide",detach);controls();