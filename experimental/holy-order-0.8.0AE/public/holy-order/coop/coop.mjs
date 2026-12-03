import * as T from '../vendor/three.module.js';
import {createAbbeyFirstPerson} from './first-person.mjs';
import {normalizeRenderProfile,renderPixelRatio} from './render-quality.mjs';
import {cameraAim,defaultAim,mouseLook} from './camera-aim.mjs';
import {keyboardProfile,keyboardLayout,usesGameplayKey,keyboardAxes} from './keyboard.mjs';
import {abbeyObjective} from './abbey-objective.mjs';
import {createAbbeyGuide} from './first-run-guide.mjs';
import {createLinkHealth} from './link-health.mjs';
import {createPlaytestReport} from './playtest-report.mjs';
import {roundResult} from './round-result.mjs';
import {worldHint} from './world-hint.mjs';
import {createLocalSound,soundVolume} from './sound.mjs';
import {createVoiceInput} from './voice-input.mjs';
import {createMansionControls} from './mansion-controls.mjs';
import {mansion} from '../campaign/mansion-layout.mjs';
import {createHospitalControls} from './hospital-controls.mjs';
import {hospital} from '../campaign/hospital-layout.mjs';
import {createMissionControls} from './mission-controls.mjs';
import {abbey} from '../abbey/layout.mjs';
import {compileAbbey} from '../abbey/geometry.mjs';
import {createRoleControls} from './role-controls.mjs';
import {level} from '../level.mjs';
import {VERSION,BUILD,CODE,ROLES,ROLE_LABELS} from './protocol.mjs';
const $=id=>document.getElementById(id);
const memory='vade-retro-private-room-v3';
const copy=x=>JSON.stringify({v:VERSION,...x});
const labels={lobby:'Sala de espera',playing:'Recorrido en curso',results:'Recorrido terminado'};
const errors={role_taken:'Ese rol ya está reservado.',room_missing:'No encontré esa sala.',four_roles_required:'Faltan roles conectados o marcados como listos.',host_only:'Solo quien lidera la sala puede iniciar.',cannot_resume:'La reserva venció. Creá otra sala o volvé a unirte.',version:'La versión del protocolo no coincide.',room_limit:'Se alcanzó el límite de salas locales.',not_lobby:'La sala ya empezó.',wrong_phase:'Esa acción no está disponible en esta fase.',room_expired:'La sala venció.',map_disabled:'Ese mapa no está habilitado en este servidor privado.'};
const checkedRole=(select)=>ROLES.includes(select.value)?select.value:ROLES[0];
let ws,retry=null,joined=null,state=null,incompatible=false,seq=-1,act=-1,roleSeq=-1,missionSeq=-1,stream=0,pingId=0,probe=null;
const health=createLinkHealth();
const guide=createAbbeyGuide($('abbeyGuide'));
const keys=new Set();let lastSlots='',inFirstPerson=false,aimYaw=0,aimPitch=0,mouseCaptured=false;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const maxPitch=a=>Math.max(-1.35,Math.min(1.35,a));
const layoutByMap={abbey,hospital,mansion};
const playtest=createPlaytestReport({build:BUILD}),reportToggle=$('reportToggle'),reportExport=$('reportExport'),reportStatus=$('reportStatus');
const encoder=new TextEncoder();
function reportControls(){
  const canStart=ws?.readyState===WebSocket.OPEN&&state?.phase==='playing'&&state.players.some(p=>p.id===joined?.id);
  reportToggle.disabled=!playtest.recording&&!canStart;
  const label=playtest.recording?'Detener medición':'Empezar medición',pressed=String(playtest.recording);
  if(reportToggle.textContent!==label)reportToggle.textContent=label;
  if(reportToggle.getAttribute('aria-pressed')!==pressed)reportToggle.setAttribute('aria-pressed',pressed);
  reportExport.disabled=!playtest.available;
}
function stopReport(reason){
  if(!playtest.recording)return;
  playtest.stop(reason);
  reportStatus.textContent='Medición detenida. Podés descargar el informe antes de cerrar esta pestaña.';
  reportControls();
}
reportToggle.onclick=()=>{
  if(playtest.recording){stopReport('manual');return;}
  const player=state?.players.find(p=>p.id===joined?.id);
  if(state?.phase!=='playing'||!player)return;
  const areas=layoutByMap[state.map]?.rooms.map(r=>r.id)??[];
  if(playtest.start({map:state.map,role:player.role,areas})){
    reportStatus.textContent='Midiendo en esta pestaña. No se guarda audio ni se envían los resultados.';
    reportControls();
  }
};
reportExport.onclick=()=>{
  const report=playtest.export();if(!report)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)+'\n'],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='vade-retro-medicion-local.json';document.body.append(a);
  a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10_000);
};

const renderPreference='vade-retro-render-profile',quality=$('renderQuality'),qualityControl=$('qualityControl');
let renderProfile='standard';
try{renderProfile=normalizeRenderProfile(localStorage.getItem(renderPreference));}catch{}
quality.value=renderProfile;
const firstPersonButton=$('firstPerson'),stage=$('stage'),view=createView(),hudSize=$('hudSize');
stage.dataset.graphicsProfile=renderProfile;
qualityControl.hidden=!view.enabled;
quality.addEventListener('change',()=>{
  const next=normalizeRenderProfile(quality.value);
  if(next===renderProfile)return;
  renderProfile=next;quality.value=next;stage.dataset.graphicsProfile=next;
  try{localStorage.setItem(renderPreference,next);}catch{}
  playtest.pauseFrames();view.refresh();
});
const hudPreference='vade-retro-large-hud';
function setHudSize(large){
  stage.dataset.largeHud=String(large);hudSize.setAttribute('aria-pressed',String(large));
}
try{setHudSize(localStorage.getItem(hudPreference)==='1');}catch{setHudSize(false);}
hudSize.hidden=!view.enabled;
hudSize.onclick=()=>{
  const large=hudSize.getAttribute('aria-pressed')!=='true';
  setHudSize(large);
  try{localStorage.setItem(hudPreference,large?'1':'0');}catch{}
};
const mouseSetting='vade-retro-mouse-aim',mousePrefs=$('mousePrefs'),mouseSensitivity=$('mouseSensitivity'),mouseInvert=$('mouseInvert');
let storedAim;
try{storedAim=JSON.parse(localStorage.getItem(mouseSetting));}catch{}
let aim=cameraAim(storedAim);
function showAim(){
  mouseSensitivity.value=String(aim.sensitivity);
  $('mousePercent').textContent=aim.sensitivity+'%';
  mouseSensitivity.setAttribute('aria-valuetext',aim.sensitivity+' por ciento');
  mouseInvert.checked=aim.invertY;
}
function storeAim(next){
  aim=cameraAim(next);showAim();
  try{localStorage.setItem(mouseSetting,JSON.stringify(aim));}catch{}
}
showAim();
mousePrefs.hidden=!view.enabled;
mouseSensitivity.addEventListener('input',()=>storeAim({...aim,sensitivity:mouseSensitivity.valueAsNumber}));
mouseInvert.addEventListener('change',()=>storeAim({...aim,invertY:mouseInvert.checked}));
$('mouseReset').onclick=()=>storeAim(defaultAim);
const keyboardKey='vade-retro-keyboard-profile',keyboardSelect=$('keyboardProfile');
let keysLayout;
function setKeyboardProfile(value){
  const profile=keyboardProfile(value);
  keyboardSelect.value=profile;keysLayout=keyboardLayout(profile);
  $('guideMove').textContent=keysLayout.moveLabel;
  $('guideLook').textContent=keysLayout.lookLabel;
  $('cameraHelp').textContent='Movete con '+keysLayout.moveLabel+' y mirá con '+keysLayout.lookLabel+'. Hacé clic en la escena para capturar el mouse; Esc lo libera. Tab te lleva a los controles.';
  $('movementKeys').textContent=profile==='arrows'?'Flechas':'WASD';
}
let savedKeys;
try{savedKeys=localStorage.getItem(keyboardKey);}catch{}
setKeyboardProfile(savedKeys);
keyboardSelect.addEventListener('change',()=>{
  releaseControls();
  setKeyboardProfile(keyboardSelect.value);
  try{localStorage.setItem(keyboardKey,keyboardSelect.value);}catch{}
});
function ignoresGameKeys(target){
  return target?.isContentEditable||!!target?.closest?.('input,select,textarea,button,summary,a[href]');
}
function describeLocation(room='',hint=''){
  const location=[room,hint].filter(Boolean).join('. '),status=$('mapOrientation');
  if(status.textContent!==location)status.textContent=location;
}
function setFirstPerson(next){
  if(next===inFirstPerson)return;
  inFirstPerson=next;aimYaw=aimPitch=0;keys.clear();playtest.pauseFrames();
  firstPersonButton.setAttribute('aria-pressed',String(next));
  firstPersonButton.textContent=next?'Volver al plano':'Primera persona';
  $('cameraHelp').hidden=!next;
  if(!next&&document.pointerLockElement===stage.querySelector('canvas'))document.exitPointerLock?.();
  if(next){stage.scrollIntoView({block:'start'});stage.focus({preventScroll:true});}
  view.refresh();
}
firstPersonButton.onclick=()=>setFirstPerson(!inFirstPerson);
stage.addEventListener('click',e=>{
  if(!inFirstPerson)return;
  stage.focus({preventScroll:true});
  if(e.target.tagName==='CANVAS')try{e.target.requestPointerLock?.()?.catch(()=>{});}catch{}
});
document.addEventListener('pointerlockchange',()=>{
  const next=document.pointerLockElement===stage.querySelector('canvas');
  if(mouseCaptured&&!next)releaseControls();
  mouseCaptured=next;
});
document.addEventListener('mousemove',e=>{
  if(!inFirstPerson||document.pointerLockElement!==stage.querySelector('canvas'))return;
  const {yaw,pitch}=mouseLook(e.movementX,e.movementY,aim);
  aimYaw=wrap(aimYaw+yaw);aimPitch=maxPitch(aimPitch+pitch);
});

const experimental=new URLSearchParams(location.search).get('experimental');
const previewMaps={hospital:'Hospital de la Misericordia',mansion:'Mansión de los Cuervos'};
if(Object.hasOwn(previewMaps,experimental))fetch('./capabilities.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(caps=>{
  if(caps?.[experimental]!==true)return;
  const option=document.createElement('option');option.value=experimental;option.textContent=previewMaps[experimental]+' · ensayo privado';
  $('mapChoice').append(option);$('mapChoice').value=experimental;guideState();
}).catch(()=>{});
for(const role of ROLES){const o=document.createElement('option');o.value=role;o.textContent=ROLE_LABELS[role];$('role').append(o);}
const send=obj=>{if(ws?.readyState!==WebSocket.OPEN)return false;ws.send(copy(obj));return true;};
const classControls=createRoleControls({root:$('classPanel'),send:action=>{
  if(action.type==='cancel')cancelRitual();
  return send({type:'roleAction',seq:++roleSeq,action});
}});
let holdRitual=null,ritualPending=false;
const soundKey='vade-retro-local-mix';
let soundSetting={};
try{soundSetting=JSON.parse(localStorage.getItem(soundKey))??{};}catch{}
const levels={ambient:soundVolume(soundSetting.ambient),effects:soundVolume(soundSetting.effects)};
const sound=createLocalSound(levels),sfx=$('sfx');
for(const channel of Object.keys(levels)){
  const control=$(channel+'Volume');
  control.value=String(Math.round(levels[channel]*100));
  control.addEventListener('input',()=>{
    const level=soundVolume(control.valueAsNumber/100);
    levels[channel]=level;sound.setVolume(channel,level);
    try{localStorage.setItem(soundKey,JSON.stringify(levels));}catch{}
  });
}
sfx.onclick=async()=>{
  sfx.disabled=true;const active=await sound.toggle();sfx.disabled=false;
  sfx.textContent=active?'Efectos: activos':'Efectos: apagados';
  sfx.setAttribute('aria-pressed',String(active));
};

const voice=createVoiceInput({policy:globalThis.RitualPolicy,sensitivity:()=>$('micSensitivity').value,onInterrupt:cancelRitual,
 onProfile:info=>{
  $('micProfileStatus').textContent=!info?'Sin medir. No hace falta recitar para calibrar.':
   (info.source==='saved'?'Perfil local recuperado.':info.source==='automatic'?'Ruido ambiental medido automáticamente.':info.source==='refreshed'?'Perfil local recuperado y ruido ambiental actualizado.':'Perfil provisional.')+
   (info.source!=='saved'?(info.saved?' Perfil guardado en este navegador.':' Perfil usado solo en esta sesión.'):'')+
   (info.warning?' '+info.warning:'');
 },onStatus:(kind,value)=>{
  sound.duck(kind==='recording'||kind==='processing');
  $('voiceStatus').textContent=value;$('voiceStatus').dataset.state=kind;
  $('voiceEnable').disabled=kind==='loading'||kind==='ready'||kind==='recording'||kind==='processing';
  $('voiceStop').hidden=kind==='error'||kind==='off';
},onVerdict:result=>{if(ritualPending)send({type:'ritualResult',...result});}});
function cancelRitual(){
  const pending=ritualPending||holdRitual!==null;
  holdRitual=null;ritualPending=false;
  if(!pending)return;
  voice.cancel();sound.duck(false);send({type:'ritualCancel'});
  if(voice.ready){$('voiceStatus').textContent='Intento interrumpido. El micrófono sigue listo.';$('voiceStatus').dataset.state='ready';}
}
function releaseControls(){keys.clear();cancelRitual();}
const disableVoice=()=>{
  cancelRitual();voice.stop();sound.duck(false);$('voiceEnable').disabled=false;$('voiceStop').hidden=true;
  $('voiceStatus').textContent='Micrófono apagado.';$('voiceStatus').dataset.state='off';
};
$('voiceEnable').onclick=()=>{if(!voice.ready){$('voiceStatus').textContent='Abriendo micrófono…';voice.request();}};
$('voiceStop').onclick=disableVoice;
const missionSend=action=>send({type:'missionAction',seq:++missionSeq,action});
const missionControls=createMissionControls({root:$('missionPanel'),send:missionSend});
const hospitalControls=createHospitalControls({root:$('hospitalPanel'),send:missionSend});
const mansionControls=createMansionControls({root:$('mansionPanel'),send:missionSend});
const journals={abbey:missionControls,hospital:hospitalControls,mansion:mansionControls};
function save(value){try{if(value)sessionStorage.setItem(memory,JSON.stringify(value));else sessionStorage.removeItem(memory);}catch{}}
function resume(){try{return JSON.parse(sessionStorage.getItem(memory));}catch{return null;}}
function linkNotice(now=performance.now()){
  const link=$('linkHealth'),condition=health.state(now);
  const message=({slow:'Respuesta lenta del servidor. Las acciones pueden tardar.',stale:'La comprobación de conexión no responde. La sala podría seguir activa.'})[condition]??'';
  if(link.dataset.state!==condition)link.dataset.state=condition;
  if(link.textContent!==message)link.textContent=message;
  if(condition==='stale')$('ping').textContent='';
}
function resetLink(connected){
  probe=null;health.reset(connected?performance.now():null);$('ping').textContent='';linkNotice();
}
function online(ok){
  resetLink(ok);
  $('connection').textContent=ok?'Conectado · laboratorio local':'Reconectando al servidor local…';
  $('create').disabled=!ok;$('joinButton').disabled=!ok;$('leave').disabled=!ok;sync();
}
function guideState(){
  const me=state?.players.find(p=>p.id===joined?.id);
  const map=me?state.map:$('mapChoice').value;
  guide.update({map,role:me?.role??checkedRole($('role')),phase:me&&state.phase==='results'?'complete':state?.mission?.phase,
    voiceEnabled:me?state.voiceEnabled:undefined});
}
$('role').addEventListener('change',guideState);
$('mapChoice').addEventListener('change',guideState);
function syncResult(){
  const model=roundResult(joined?state:null),root=$('roundResult');
  const reveal=!!model&&root.hidden&&(document.activeElement===stage||!!document.pointerLockElement&&stage.contains(document.pointerLockElement));
  root.hidden=!model;
  $('roundExit').disabled=ws?.readyState!==WebSocket.OPEN;
  const announcement=model?'Partida terminada. '+model.title+'.':'';
  if($('roundAnnounce').textContent!==announcement)$('roundAnnounce').textContent=announcement;
  if(!model)return;
  for(const [key,value] of Object.entries(model)){
    const node=$('round'+key[0].toUpperCase()+key.slice(1));
    if(node.textContent!==value)node.textContent=value;
  }
  if(reveal)requestAnimationFrame(()=>{if(!root.hidden)root.scrollIntoView({block:'start'});});
}
function syncAbbeyObjective(model){
  const copy=model?model.status+'. '+model.next:'',text=$('abbeyObjective');
  if(text.textContent!==copy)text.textContent=copy;
  const marker=$('viewObjective');
  marker.hidden=!model;
  for(const [i,value] of [model?.status??'',model?.brief??''].entries()){
    if(marker.children[i].textContent!==value)marker.children[i].textContent=value;
  }
}
function sync(){
  reportControls();guideState();syncResult();
  $('join').hidden=!!joined;$('joined').hidden=!joined;
  if(!state||!joined){syncAbbeyObjective(null);describeLocation();firstPersonButton.hidden=true;setFirstPerson(false);sound.update(null);view.draw(null,null);classControls.update(null);for(const journal of Object.values(journals))journal.update(null);$('voicePanel').hidden=true;return;}
  const me=state.players.find(p=>p.id===joined.id);
  const self=state.roles?.party.find(p=>p.id===me?.role);
  syncAbbeyObjective(abbeyObjective(state,me?.role,self?.life));
  if(state.phase!=='playing'||self?.life&&self.life!=='active')releaseControls();
  if(me){seq=Math.max(seq,me.recv);act=Math.max(act,me.actionAck);}
  $('roomCode').textContent=state.code;
  const slotKey=JSON.stringify([state.host,joined.id,...state.players.map(p=>[p.id,p.name,p.role,p.ready,p.online])]);
  if(slotKey!==lastSlots){lastSlots=slotKey;$('slots').replaceChildren(...ROLES.map(role=>{
    const p=state.players.find(q=>q.role===role),el=document.createElement('li'),caption=document.createElement('small');
    el.append(ROLE_LABELS[role]);caption.textContent=p?(p.name+(p.id===joined.id?' · vos':'')+(p.id===state.host?' · anfitrión':'')+(p.online?(p.ready?' · listo':' · conectado'):' · reconectando')):'Disponible';el.append(caption);return el;
  }));}
  const lobby=state.phase==='lobby',ok=ws?.readyState===WebSocket.OPEN;
  const cameraAvailable=state.map!=='lab'&&state.phase==='playing'&&view.enabled;
  firstPersonButton.hidden=!cameraAvailable;firstPersonButton.disabled=view.suspended;if(!cameraAvailable)setFirstPerson(false);
  $('leave').hidden=state.phase==='results';
  $('ready').hidden=!lobby;$('ready').disabled=!ok;$('ready').setAttribute('aria-pressed',String(!!me?.ready));$('ready').textContent=me?.ready?'Cancelar listo':'Estoy listo';
  $('start').hidden=!lobby||state.host!==joined.id;$('start').disabled=!ok||!(state.players.length===4&&state.players.every(p=>p.ready&&p.online));
  $('status').textContent=labels[state.phase]+' · '+state.players.filter(p=>p.online).length+'/4 · '+(state.phase==='results'?(({extracted:'extracción completada',priest_lost:'la Orden perdió a su Sacerdote antes de completar el ritual',party_lost:'la Orden no logró salir'})[state.reason]??'la sesión de prueba terminó'):state.phase==='playing'?(state.map==='mansion'?'Mansión privada':state.map==='hospital'?'Hospital privado':state.map==='abbey'?'Abadía':'Puerta '+(state.door?'abierta':'cerrada'))+' · tick '+state.tick:'');
  roleSeq=Math.max(roleSeq,state.roleAck??-1);
  missionSeq=Math.max(missionSeq,state.missionAck??-1);
  const progress=state.phase==='playing'||state.reason==='extracted'?state.mission:null;
  for(const [key,journal] of Object.entries(journals))journal.update(state.map===key?progress:null,me,state.epoch,state.voiceEnabled);
  // The voice controls are shared across campaigns, independent of either journal.
  const voicePanel=$('voicePanel'),journal=$(({hospital:'hospitalPanel',mansion:'mansionPanel'})[state.map]??'missionPanel');
  if(voicePanel.parentElement!==journal)journal.append($('danger'),voicePanel);
  const canVoice=state.phase==='playing'&&state.voiceEnabled&&me?.role==='priest'&&self?.life==='active';
  if(!canVoice&&!voicePanel.hidden)disableVoice();
  voicePanel.hidden=!canVoice;
  const danger=(state.threats??[]).filter(e=>e.mode==='windup'&&e.target===joined.id)
    .map(e=>e.id==='devourer'?(state.map==='mansion'?'El acechante prepara una embestida.':'Devorador prepara un golpe.'):'La aparición prepara un ataque de corrupción.').join(' ');
  if($('danger').textContent!==danger){$('danger').textContent=danger;$('viewDanger').textContent=danger;}
  const viewRoom=(layoutByMap[state.map]??abbey).rooms.find(r=>r.id===me?.area)?.name??'Conexión';
  if($('viewRoom').textContent!==viewRoom)$('viewRoom').textContent=viewRoom;
  const hint=state.phase==='playing'&&self?.life==='active'&&view.enabled?view.hint(state,me):'';
  if($('viewHint').textContent!==hint)$('viewHint').textContent=hint;
  if(state.phase==='playing'&&state.map!=='lab'&&me?.area)describeLocation(viewRoom,hint);else describeLocation();
  const gateNotice=state.map==='mansion'?state.mission?.notice??'':'';
  if($('viewNotice').textContent!==gateNotice)$('viewNotice').textContent=gateNotice;
  classControls.update(state.phase==='playing'?state.roles:null,state.epoch,state.map,state.voiceEnabled,state.mission);
  sound.update(state,joined.id);
  view.draw(state,joined.id);
}
function connect(){
  clearTimeout(retry);
  const next=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/holy-order/coop/socket');ws=next;
  next.onopen=()=>{if(ws!==next)return;online(true);const last=resume();if(last)send({type:'resume',code:last.code,token:last.token});};
  next.onclose=event=>{
    if(ws!==next)return;
    releaseControls();disableVoice();
    if(joined)playtest.disconnect();
    if(event.code===1012){
      stopReport('restart');
      joined=null;state=null;seq=act=roleSeq=missionSeq=-1;save(null);
      $('notice').textContent='El servidor local se reinició. La partida no se guarda; cuando vuelva la conexión, creá otra sala.';
    }
    online(false);
    if(!incompatible)retry=setTimeout(connect,1000);
  };
  next.onmessage=e=>{
    if(ws!==next)return;
    const m=JSON.parse(e.data);if(m.v!==VERSION)return;
    if(m.type==='welcome'){
      if(m.state?.build!==BUILD){
        stopReport('new_session');incompatible=true;joined=null;state=null;save(null);sync();
        $('notice').textContent='La sala usa otra versión. Recargá esta página antes de unirte.';
        next.close();return;
      }
      if(joined&&state?.epoch===m.state.epoch&&joined.id===m.id)playtest.recovered();
      else stopReport('new_session');
      joined={id:m.id,code:m.state.code,token:m.token};state=m.state;save(joined);if(state.phase==='results')stopReport('results');$('notice').textContent='';sync();
    }else if(m.type==='snapshot'&&joined&&m.epoch===state?.epoch&&m.build===BUILD){
      if(playtest.recording)playtest.snapshot(encoder.encode(e.data).byteLength);
      state=m;if(m.phase==='results')stopReport('results');sync();
    }
    else if(m.type==='pong'&&probe&&m.id===probe.id){
      const now=performance.now(),elapsed=now-probe.at;
      playtest.ping(probe.at,elapsed);probe=null;health.receive(now,elapsed);
      $('ping').textContent='Ida y vuelta local: '+Math.round(elapsed)+' ms';linkNotice(now);
    }
    else if(m.type==='ritualStatus'){
      if(m.offer){
        if(!ritualPending||holdRitual!==m.offer.purpose||!voice.start(m.offer)){
          if(ritualPending)cancelRitual();else send({type:'ritualCancel'});
        }
      }
      else {ritualPending=false;holdRitual=null;$('voiceStatus').textContent=({ritual_applied:'Sello confirmado por el servidor.',ritual_repelled:'La aparición se retira por unos segundos.',voice_not_configured:'Vosk no está configurado en el servidor local.',ritual_no_match:'La frase no coincide.',ritual_expired:'El intento venció o ya no estás cerca de la reliquia.',ritual_unavailable:'Para sellar, acercate a la reliquia; para repeler, necesitás ver a la aparición de cerca.',ritual_busy:'El ritual anterior todavía no terminó.'})[m.code]??'Este intento ya no está disponible.';}
    }
    else if(m.type==='missionStatus'){journals[state?.map]?.status(m);}
    else if(m.type==='actionStatus'){classControls.status(m.code);}
    else if(m.type==='left'){
      const returning=state?.phase==='results';
      stopReport('left');disableVoice();joined=null;state=null;seq=act=roleSeq=missionSeq=-1;save(null);sync();
      if(returning)$('name').focus();
    }
    else if(m.type==='error'){
      $('notice').textContent=errors[m.code]??'El servidor rechazó el mensaje.';
      if(['cannot_resume','room_expired'].includes(m.code)){stopReport('expired');joined=null;state=null;seq=act=roleSeq=missionSeq=-1;save(null);sync();}
    }
  };
}
$('join').addEventListener('submit',e=>{
  e.preventDefault();const kind=e.submitter?.value;if(!['join','create'].includes(kind))return;
  const req={type:kind,name:$('name').value.trim(),role:checkedRole($('role'))};
  if(kind==='create')req.map=$('mapChoice').value;
  if(kind==='join'){req.code=$('code').value.trim().toUpperCase();if(!CODE.test(req.code)){$('notice').textContent='Ingresá los ocho caracteres del código.';return;}}
  send(req);
});
$('ready').onclick=()=>send({type:'ready',ready:!state?.players.find(p=>p.id===joined?.id)?.ready});
$('start').onclick=()=>send({type:'start'});
$('roundExit').onclick=$('leave').onclick=()=>send({type:'leave'});
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||state?.phase!=='playing'||view.suspended||document.hidden||ignoresGameKeys(e.target))return;
  if(['Space','KeyF'].includes(e.code)&&!$('voicePanel').hidden){
    e.preventDefault();
    if(!ritualPending&&!e.repeat&&voice.ready){
      holdRitual=e.code==='KeyF'?'repel':'seal';
      ritualPending=send(holdRitual==='repel'?{type:'ritualBegin',purpose:'repel'}:{type:'ritualBegin'});
      if(!ritualPending)holdRitual=null;
    }
    return;
  }
  if(!e.repeat&&classControls.shortcut(e.code)){e.preventDefault();return;}
  if(e.code==='KeyE'&&!e.repeat){if(journals[state.map])journals[state.map].interact();else send({type:'door',seq:++act});}
  if(usesGameplayKey(keysLayout,e.code,inFirstPerson)){e.preventDefault();if(!e.repeat)keys.add(e.code);}
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(holdRitual===(e.code==='Space'?'seal':e.code==='KeyF'?'repel':'-')){holdRitual=null;voice.end(true);}});
window.addEventListener('blur',releaseControls);
document.addEventListener('visibilitychange',()=>{playtest.pauseFrames();if(document.hidden)releaseControls();resetLink(!document.hidden&&ws?.readyState===WebSocket.OPEN);});
document.addEventListener('focusin',e=>{if(ignoresGameKeys(e.target))releaseControls();});
stream=setInterval(()=>{
  if(state?.phase!=='playing'||!joined||ws?.readyState!==WebSocket.OPEN)return;
  const {side,forward,run,turn,tilt}=keyboardAxes(keysLayout,keys,inFirstPerson);
  if(inFirstPerson){aimYaw=wrap(aimYaw+turn*.093);aimPitch=maxPitch(aimPitch+tilt*.075);}
  send({type:'input',seq:++seq,yaw:inFirstPerson?aimYaw:0,side,forward,run});
},50);
const ping=setInterval(()=>{
  if(document.hidden||ws?.readyState!==WebSocket.OPEN)return;
  const at=performance.now(),id=++pingId;
  if(send({type:'ping',id}))probe={id,at};
  linkNotice(at);
},2500);
window.addEventListener('pagehide',e=>{releaseControls();if(e.persisted){disableVoice();return;}clearInterval(stream);clearInterval(ping);clearTimeout(retry);disableVoice();sound.close();ws?.close();});
connect();
function createView(){
  const root=$('stage');let renderer;
  try {renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{
    const fallback=document.createElement('p');
    fallback.className='render-fallback';fallback.textContent='WebGL2 no disponible. Podés probar igual la sala y la reconexión.';
    root.append(fallback);
    return {enabled:false,hint:()=>'',draw(){},refresh(){}};
  }
  root.append(renderer.domElement);
  const canvas=renderer.domElement,status=$('renderStatus');
  let lost=false;
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    if(lost)return;
    lost=true;root.dataset.graphics='paused';canvas.dataset.rendered='false';
    firstPersonButton.disabled=true;
    releaseControls();playtest.pauseFrames();
    if(document.pointerLockElement===canvas)document.exitPointerLock?.();
    status.textContent='Se interrumpió la vista 3D. La sala sigue. Si la imagen no vuelve, recargá para intentar recuperar tu plaza.';
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    if(!lost)return;
    lost=false;root.dataset.graphics='ready';
    status.textContent='Vista 3D recuperada. Volvé a enfocar la escena para moverte.';
    firstPersonButton.disabled=false;
    width=height=0;lastFrame=0;
    for(const firstView of firstViews.values())firstView.reset();
    paint();
  });
  const scene=new T.Scene();scene.background=new T.Color(0x10151d);
  const cam=new T.OrthographicCamera(-10,10,9,-9,.1,100);cam.position.set(12,23,20);cam.lookAt(0,1.1,0);
  scene.add(new T.HemisphereLight(0xc0cce4,0x6c4a35,2.8));
  const key=new T.DirectionalLight(0xffe9c0,2);key.position.set(-1,10,8);scene.add(key);
  const geo=new T.BoxGeometry(1,1,1),m=(color)=>new T.MeshStandardMaterial({color,roughness:.88});
  const stone=m(0x6a6960),floor=m(0x615d5f),brass=m(0xa58b59),timber=m(0x784b38),stand=m(0xf8e8bd);
  const add=(w,h,d,x,y,z,mat,parent=scene)=>{const ob=new T.Mesh(geo,mat);ob.scale.set(w,h,d);ob.position.set(x,y,z);parent.add(ob);return ob;};
  const labGroup=new T.Group();scene.add(labGroup);
  for(const f of [...level.floors,...level.landings])add(f.x1-f.x0,.24,f.z1-f.z0,(f.x0+f.x1)/2,f.y-.12,(f.z0+f.z1)/2,floor,labGroup);
  for(const [x0,x1,z0,z1,y0,y1,kind] of level.walls){
    if(!kind)add(x1-x0,1.0,z1-z0,(x1+x0)/2,y0+.5,(z1+z0)/2,stone,labGroup);
    else if(y0>0)add(x1-x0,.45,z1-z0,(x1+x0)/2,y0+.225,(z1+z0)/2,brass,labGroup);
  }
  for(const q of level.ramps)for(let i=0;i<12;i++){
    const dist=Math.abs(q.to-q.from)/12,y=q.y+q.rise*(i+1)/12;
    if(q.axis==='z')add(q.x1-q.x0,.24,dist,(q.x0+q.x1)/2,y-.12,q.from-(i+.5)*dist,brass,labGroup);
    else add(dist,.24,q.z1-q.z0,q.from+(i+.5)*dist,y-.12,(q.z0+q.z1)/2,brass,labGroup);
  }
  const gate=add(1.9,.8,.22,2.3,.4,5.875,timber,labGroup);
  const worlds=Object.fromEntries(Object.entries(layoutByMap).map(([map,layout])=>[map,compileAbbey(layout)])),views=new Map(),firstViews=new Map();
  let lastFrame=0;
  for(const [key,layout] of Object.entries(layoutByMap)){
   const world=worlds[key];
   for(const f of layout.floors){
    const group=new T.Group();group.visible=false;scene.add(group);
    const pickY=y=>Math.abs(y-f.y)<.05;
    for(const r of world.floors.filter(r=>pickY(r.y)))add(r.x1-r.x0,.3,r.z1-r.z0,(r.x0+r.x1)/2,r.y-.15,(r.z0+r.z1)/2,floor,group);
    for(const [x0,x1,z0,z1,y0] of world.walls.filter(b=>pickY(b[4])))add(x1-x0,.46,z1-z0,(x0+x1)/2,y0+.23,(z0+z1)/2,stone,group);
    for(const r of world.ramps.filter(r=>pickY(r.y)||pickY(r.y+r.rise))){
      // Colored strip identifies the stair footprint on both linked floors.
      add(r.x1-r.x0,.10,r.z1-r.z0,(r.x0+r.x1)/2,f.y+.06,(r.z0+r.z1)/2,brass,group);
    }
    views.set(key+':'+f.id,group);
   }
  }
  const bubbles=[0xe2ad63,0xa04348,0x8dc2d6,0x93b37f].map(c=>add(.54,1.25,.54,0,0,0,m(c)));
  const marker=add(.82,.05,.82,0,0,0,stand);
  const objectives=Object.fromEntries([['apparition',0xc9d0fe],['devourer',0x903837],['tablet',0xcaa371],['altar',0x8a66b3]].map(([id,c])=>[id,add(.56,.65,.56,0,0,0,m(c))]));let current=null,own=null,width=0,height=0,zoomMode=null,pixelRatio=0;
  function paint(now=performance.now(),measureFrame=false){
    const w=root.clientWidth,h=root.clientHeight;if(lost||!w||!h)return;
    const map=current?.map??'lab',campaign=map!=='lab',layout=layoutByMap[map]??abbey,me=current?.players.find(p=>p.id===own);
    const activeFloor=layout.floors.reduce((a,b)=>Math.abs((me?.y??0)-a.y)<Math.abs((me?.y??0)-b.y)?a:b);
    const ratio=renderPixelRatio(renderProfile,devicePixelRatio);
    if(w!==width||h!==height||zoomMode!==campaign||pixelRatio!==ratio){
      if(pixelRatio!==ratio){pixelRatio=ratio;renderer.setPixelRatio(ratio);}
      width=w;height=h;zoomMode=campaign;const ar=w/h,size=campaign?18:10,half=ar<1?(size+1)/ar:size;cam.left=-half*ar;cam.right=half*ar;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix();renderer.setSize(w,h,false);}
    const data=renderer.domElement.dataset,fp=campaign&&inFirstPerson&&me&&current.phase==='playing';
    data.map=map;data.view=fp?'first-person':'overview';root.dataset.view=data.view;
    if(fp){
      if(!firstViews.has(map))firstViews.set(map,createAbbeyFirstPerson(worlds[map],{layout,style:map}));
      const firstView=firstViews.get(map);
      const dt=lastFrame?(now-lastFrame)/1000:.033;lastFrame=now;
      firstView.paint(renderer,current,me,aimYaw,aimPitch,w,h,now,dt);
      if(measureFrame&&ws?.readyState===WebSocket.OPEN)playtest.frame(now,me.area,renderProfile);
      Object.assign(data,{x:me.x.toFixed(3),y:me.y.toFixed(3),z:me.z.toFixed(3),yaw:me.yaw.toFixed(3),pitch:aimPitch.toFixed(3),rendered:'true'});
      return;
    }
    lastFrame=0;
    if(campaign){const x=me?.x??0,z=me?.z??14,y=activeFloor.y;cam.position.set(x+13,y+25,z+21);cam.lookAt(x,y,z);}
    else {cam.position.set(12,23,20);cam.lookAt(0,1.1,0);}
    labGroup.visible=!campaign;for(const [id,g] of views)g.visible=campaign&&id===map+':'+activeFloor.id;
    renderer.domElement.dataset.map=map;
    gate.visible=!current?.door;marker.visible=false;
    bubbles.forEach((b,i)=>{const p=current?.players.find(p=>p.role===ROLES[i]);b.visible=!!p?.online&&(!campaign||p.id===own||Math.abs(p.y-activeFloor.y)<2.2);if(b.visible){b.position.set(p.x,p.y+.625,p.z);if(p.id===own){marker.visible=true;marker.position.set(p.x,p.y+.035,p.z);Object.assign(renderer.domElement.dataset,{x:p.x.toFixed(3),y:p.y.toFixed(3),z:p.z.toFixed(3)});}}});
    for(const [id,ob] of Object.entries(objectives)){const e=current?.roles?.visibleEntities?.find(v=>v.id===id);ob.visible=!!e&&e.hp>0&&(!campaign||Math.abs(e.y-activeFloor.y)<2.2);if(ob.visible)ob.position.set(e.x,e.y+.34,e.z);}
    renderer.render(scene,cam);renderer.domElement.dataset.rendered='true';
  }
  function animate(now){
    if(!lost&&inFirstPerson&&!document.hidden&&now-lastFrame>=1000/30)paint(now,true);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);new ResizeObserver(()=>paint()).observe(root);
  return {enabled:true,get suspended(){return lost;},hint:(s,p)=>worlds[s.map]?worldHint(s,p,worlds[s.map].rooms):'',draw(next,id){current=next;own=id;if(!inFirstPerson)paint();},refresh(){for(const view of firstViews.values())view.reset();lastFrame=0;paint();}};

}
