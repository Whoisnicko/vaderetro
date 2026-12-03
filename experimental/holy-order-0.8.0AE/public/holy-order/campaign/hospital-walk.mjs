import * as T from '../vendor/three.module.js';
import {createHospitalMission} from './hospital-mission.mjs';
import {hospital} from './hospital-layout.mjs';
import {furnishHospital} from './hospital-art.mjs';
import {compileAbbey} from '../abbey/geometry.mjs';
import {dressAbbey} from '../abbey/art.mjs';
import {terminalRoute} from '../abbey/navigation.mjs';
import {body,clamp,freshPlayer,step} from '../movement.mjs';
const $=id=>document.getElementById(id),frame=$('world'),menu=$('menu'),matrix=$('matrix'),brief=$('brief');
const world=compileAbbey(hospital),floors=new Map(hospital.floors.map(f=>[f.id,f.name]));
const messages={
 record_found:'Nota añadida al diario.',already_read:'Esa nota ya está en el diario.',inspect_unavailable:'El Ocultista registra las notas.',
 register_solved:'Registro correcto. La Monja puede estabilizar el relicario.',register_wrong:'La matriz no coincide con las notas.',
 register_unavailable:'El Ocultista necesita las notas de botica y archivo; el atril está en recepción.',
 relic_stable:'Relicario estabilizado. La guía muestra el primer foco.',stabilization_unavailable:'La Monja estabiliza el relicario.',
 focus_sealed:'Foco sellado en el ensayo.',focus_unavailable:'Todavía no se puede sellar ese foco.',
 latch_open:'Se abrió la escalera de servicio.',extracted:'Recorrido de ensayo completado.',
 mission_unavailable:'No hay una interacción de ensayo acá.',
};
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{$('error').hidden=false;$('error').textContent='Este navegador no dispone de WebGL2.';}
if(renderer)start();
function start(){
 const canvas=renderer.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.07,78),sim=createHospitalMission(9),keys=new Set();
 frame.append(canvas);renderer.setPixelRatio(Math.min(devicePixelRatio,1.2));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.30;
 scene.background=new T.Color(0x182023);scene.fog=new T.FogExp2(0x182023,.031);
 scene.add(new T.HemisphereLight(0xcde3e0,0x918577,2.05));
 const light=new T.DirectionalLight(0xc9e1d2,.88);light.position.set(-4,10,7);scene.add(light);
 const {gateMeshes,illuminate,markerMat}=dressAbbey(scene,world,{style:'hospital'}),dress=furnishHospital(scene,world);
 const beacon=new T.Mesh(new T.OctahedronGeometry(.24),markerMat);scene.add(beacon);
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let state=sim.snapshot(),p=freshPlayer(world),yaw=0,pitch=0,playing=false,guide=true,wasLocked=false,overlay=false,last=performance.now(),store=0,stamp='',risk=0;
 const rows=Array.from({length:3},(_,i)=>{
  const row=document.createElement('div'),name=document.createElement('span');
  name.textContent='Guardia '+(i+1);
  const select=(entries,label)=>{
   const input=document.createElement('select');input.setAttribute('aria-label',label+' guardia '+(i+1));
   for(const t of ['',...entries]){const option=document.createElement('option');option.value=t;option.textContent=t||'Elegí…';input.append(option);}return input;
  };
  const mark=select(state.marks,'Marca'),room=select(state.rooms,'Sala');
  row.append(name,mark,room);$('fields').append(row);return [mark,room];
 });
 const actor=()=>({...p,role:$('role').value});
 const near=id=>{const r=world.rooms.get(id);return r&&p.area===id&&Math.abs(p.y-r.y)<.36&&Math.hypot(p.x-r.x,p.z-r.z)<3.25;};
 const feedback=(result,target=$('feedback'))=>{state=sim.snapshot();stamp='';target.textContent=messages[result.code]??'Acción de ensayo no disponible.';};
 const chooseAction=()=>{
  if(!playing||overlay)return null;
  if(state.phase==='investigation'){
   if(['archivo','botica'].some(near))return {type:'inspect',label:'Registrar pista'};
   if(near('recepcion')&&state.read.length===2)return {type:'register',label:'Completar matriz'};
  }
  if(state.phase==='stabilization'&&near('enfermeria'))return {type:'stabilize',label:'Estabilizar relicario'};
  if(state.phase==='cleansing'&&near(state.focus.next))return {type:'qaSeal',label:'Sello de ensayo'};
  if(state.phase==='evacuation'&&near('entrada'))return {type:'exit',label:'Extraer'};
  if(near('conducto')&&!state.tunnelUnlocked)return {type:'latch',label:'Abrir pestillo de servicio'};
  return null;
 };
 function toggleLock(){try{canvas.requestPointerLock?.()?.catch(()=>{});}catch{}}
 function resume(){playing=true;overlay=false;matrix.hidden=true;menu.hidden=true;frame.focus({preventScroll:true});}
 function pause(){playing=false;keys.clear();if(!overlay)menu.hidden=false;}
 function act(){
  const cmd=chooseAction();
  if(!cmd)return feedback({code:'mission_unavailable'});
  if(cmd.type==='register'){
   if(actor().role!=='occultist')return feedback({code:'register_unavailable'});
   overlay=true;matrix.hidden=false;pause();if(wasLocked)document.exitPointerLock();return;
  }
  if(cmd.type==='qaSeal')return feedback(sim.validatedRitual(actor(),sim.currentRitual(actor())));
  feedback(sim.act(actor(),{type:cmd.type}));
 }
 $('start').disabled=false;$('start').onclick=()=>{resume();toggleLock();};
 frame.onclick=()=>{if(playing)toggleLock();};
 $('guide').onclick=()=>{guide=!guide;brief.hidden=!guide;$('guide').textContent=guide?'Guía visible':'Mostrar guía';$('guide').setAttribute('aria-pressed',String(guide));frame.focus({preventScroll:true});};
 $('interact').onclick=()=>{act();if(!overlay)frame.focus({preventScroll:true});};$('close').onclick=resume;
 $('confirm').onclick=()=>{
  const cmd={type:'register',table:rows.map(([mark,room],i)=>({symbol:mark.value,room:room.value,watch:i+1}))};
  const result=sim.act(actor(),cmd);feedback(result,$('matrixResult'));if(result.ok)resume();
 };
 document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement===canvas;if(wasLocked&&!on&&!overlay)pause();wasLocked=on;});
 document.addEventListener('mousemove',e=>{if(playing&&wasLocked){yaw-=e.movementX*.0023;pitch=clamp(pitch-e.movementY*.0023,-1.36,1.36);}});
 window.addEventListener('blur',()=>keys.clear());
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'){if(overlay)resume();else pause();return;}
  if(!playing||e.target?.tagName==='SELECT')return;
  if(e.code.startsWith('Arrow'))e.preventDefault();
  if(e.code==='KeyE'&&!e.repeat)act();
  keys.add(e.code);
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};
 window.addEventListener('resize',resize);resize();
 const of=k=>Number(keys.has(k));
 function update(now){
  const dt=clamp((now-last)/1000,0,.067);last=now;
  if(playing){store+=dt;
   for(let i=0;i<4&&store>=1/60;i++,store-=1/60){
    yaw+=(of('ArrowLeft')-of('ArrowRight'))*.028;
    pitch=clamp(pitch+(of('ArrowUp')-of('ArrowDown'))*.022,-1.36,1.36);
    p=step(p,{yaw,forward:of('KeyW')-of('KeyS'),side:of('KeyD')-of('KeyA'),run:keys.has('ShiftLeft')},1/60,false,world,state);
   }
   const exposure=sim.pressure(p);
   risk=clamp(risk+dt*(exposure?exposure*1.75:-.80),0,100);
  }else store=0;
  const target=state.phase==='investigation'?['botica','archivo'].find(id=>!state.read.some(x=>x.room===id))??'recepcion':state.phase==='stabilization'?'enfermeria':state.phase==='cleansing'?state.focus.next:state.phase==='evacuation'?'entrada':null;
  const t=world.rooms.get(target);beacon.visible=!!t;if(t)beacon.position.set(t.x,t.y+.89,t.z);
  gateMeshes.forEach(([lock,obj])=>{obj.visible=!state[lock];});dress(state,motion.matches?0:now);
  cam.position.set(p.x,p.y+body.eye,p.z);cam.rotation.set(pitch,yaw,0,'YXZ');
  illuminate(p,now,1);renderer.render(scene,cam);
  const r=world.rooms.get(p.area),a=chooseAction();
  const key=[p.area,state.phase,state.read.length,target,risk>=1?Math.round(risk):0,a?.label,state.tunnelUnlocked].join('|');
  if(key!==stamp){
   stamp=key;$('goal').textContent=state.goal;$('zone').textContent=r?r.name+' · '+floors.get(r.floor):'Conexión';
   $('height').textContent=p.y.toFixed(2)+' m';$('hint').textContent=a?'E · '+a.label:'';
   $('pressure').textContent=risk>=1?'Presión sobrenatural (ensayo): '+Math.round(risk)+'%':'';
   $('records').replaceChildren(...state.read.flatMap(x=>x.lines).map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
   const route=target&&r?terminalRoute(hospital,r.id,target,state):null;
   $('route').textContent=route?.length>1?'Próximo espacio: '+world.rooms.get(route[1])?.name:target&&r?.id===target?'Objetivo en esta sala.':'';
  }
  Object.assign(canvas.dataset,{ready:'true',area:p.area,y:p.y.toFixed(3),z:p.z.toFixed(3),phase:state.phase});
  requestAnimationFrame(update);
 }
 requestAnimationFrame(update);
}
