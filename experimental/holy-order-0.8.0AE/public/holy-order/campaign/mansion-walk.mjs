import * as T from '../vendor/three.module.js';
import {mansion} from './mansion-layout.mjs';
import {createMansionMission} from './mansion-mission.mjs';
import {furnishMansion} from './mansion-art.mjs';
import {compileAbbey} from '../abbey/geometry.mjs';
import {dressAbbey} from '../abbey/art.mjs';
import {terminalRoute} from '../abbey/navigation.mjs';
import {body,clamp,freshPlayer,step} from '../movement.mjs';
const $=id=>document.getElementById(id),world=compileAbbey(mansion),room=$('world'),menu=$('menu'),matrix=$('matrix');
const floors=new Map(mansion.floors.map(x=>[x.id,x.name]));
const messages={
 mark_found:'Marca añadida al códice.',inspect_unavailable:'El Ocultista debe acercarse a una pista que todavía no registró.',
 codex_unavailable:'Necesitás al Ocultista, las tres marcas y el códice en galería.',mark_order_wrong:'El orden no coincide con las marcas.',
 codex_solved:'El códice abrió la cámara de la bodega.',seal_unavailable:'El Sacerdote debe estar junto a la cámara abierta.',
 seal_applied:'Sello de ensayo aplicado.',shortcut_open:'El túnel de servicio quedó abierto.',
 secret_found:'Escondite descubierto; queda anotado.',secret_unavailable:'No hay un escondite nuevo al alcance.',
 extracted:'Recorrido de ensayo completado.',mission_unavailable:'No hay una interacción de ensayo acá.',
};
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{$('error').hidden=false;$('error').textContent='Este navegador no dispone de WebGL2.';}
if(renderer)start();

function start(){
 const sim=createMansionMission(world,4),scene=new T.Scene(),canvas=renderer.domElement,cam=new T.PerspectiveCamera(69,1,.07,76);
 const {gateMeshes,markerMat,illuminate}=dressAbbey(scene,world,{style:'mansion'});
 furnishMansion(scene,world);
 scene.background=new T.Color(0x252024);scene.fog=new T.FogExp2(scene.background,.038);
 scene.add(new T.HemisphereLight(0xe3d2c6,0x99715a,2.0));
 const moon=new T.DirectionalLight(0xbfc7e1,.70);moon.position.set(-9,10,7);scene.add(moon);
 const marker=new T.Mesh(new T.OctahedronGeometry(.24),markerMat);scene.add(marker);
 room.append(canvas);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.17));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.21;
 const keys=new Set(),motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let state=sim.snapshot(),p=freshPlayer(world),yaw=0,pitch=0,last=performance.now(),acc=0,open=false,playing=false,wasLocked=false,visible=true,stamp='';
 const picks=Array.from({length:3},(_,i)=>{
  const label=document.createElement('label'),sel=document.createElement('select');label.textContent='Marca '+(i+1)+' ';
  for(const v of ['',...state.marks]){const o=document.createElement('option');o.value=v;o.textContent=v||'Elegí…';sel.append(o);}
  label.append(sel);$('fields').append(label);return sel;
 });
 const actor=()=>({...p,role:$('role').value});
 const near=id=>{const r=world.rooms.get(id);return r&&p.area===id&&Math.abs(p.y-r.y)<.35&&Math.hypot(p.x-r.x,p.z-r.z)<3.2;};
 const clue=mansion.clues.map(c=>c.room);
 function currentAction(){
  if(!playing||open)return null;
  if(state.phase==='investigation'){
   if(clue.some(id=>near(id)&&!state.notes.some(n=>n.room===id)))return ['inspect','Registrar marca'];
   if(state.notes.length===3&&near(mansion.lectern))return ['arrange','Abrir códice'];
  }
  if(state.phase==='ritual'&&near(mansion.relic))return ['qaSeal','Sello de ensayo '+(state.seal+1)+'/3'];
  if(state.orderSolved&&!state.tunnelUnlocked&&near(mansion.tunnelLever))return ['lever','Abrir pestillo'];
  if(state.phase==='extraction'&&near(mansion.exit))return ['exit','Extraer al vestíbulo'];
  return null;
 }
 function refresh(result,target=$('feedback')){
  state=sim.snapshot();stamp='';target.textContent=messages[result.code]??'Acción de ensayo no disponible.';
 }
 function lock(){try{canvas.requestPointerLock?.()?.catch(()=>{});}catch{}}
 function resume(){open=false;matrix.hidden=true;playing=true;menu.hidden=true;room.focus({preventScroll:true});}
 function pause(){playing=false;keys.clear();if(!open)menu.hidden=false;}
 function act(){
  const intent=currentAction()?.[0];
  if(!intent)return refresh({code:'mission_unavailable'});
  if(intent==='arrange'){
   if(actor().role!=='occultist')return refresh({code:'codex_unavailable'});
   open=true;matrix.hidden=false;pause();if(wasLocked)document.exitPointerLock();return;
  }
  if(intent==='qaSeal')return refresh(sim.validatedRitual(actor(),state.seal));
  refresh(sim.act(actor(),{type:intent},performance.now()));
 }
 $('start').disabled=false;$('start').onclick=()=>{resume();lock();};room.onclick=()=>{if(playing)lock();};
 $('close').onclick=resume;
 $('confirm').onclick=()=>{
  const done=sim.act(actor(),{type:'arrange',order:picks.map(s=>s.value)},performance.now());
  refresh(done,$('matrixResult'));if(done.ok)resume();
 };
 $('interact').onclick=()=>{act();if(!open)room.focus({preventScroll:true});};
 $('secret').onclick=()=>{refresh(sim.act(actor(),{type:'secret'}));room.focus({preventScroll:true});};
 $('guide').onclick=()=>{visible=!visible;$('brief').hidden=!visible;$('guide').textContent=visible?'Guía visible':'Mostrar guía';$('guide').setAttribute('aria-pressed',String(visible));room.focus({preventScroll:true});};
 document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement===canvas;if(wasLocked&&!on&&!open)pause();wasLocked=on;});
 document.addEventListener('mousemove',e=>{if(playing&&wasLocked){yaw-=e.movementX*.0023;pitch=clamp(pitch-e.movementY*.0023,-1.35,1.35);}});
 window.addEventListener('blur',()=>keys.clear());
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'){if(open)resume();else pause();return;}
  if(!playing||e.target?.tagName==='SELECT')return;
  if(e.code.startsWith('Arrow'))e.preventDefault();
  if(e.code==='KeyE'&&!e.repeat)act();
  keys.add(e.code);
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};
 window.addEventListener('resize',resize);resize();const of=k=>Number(keys.has(k));
 function paint(now){
  const dt=clamp((now-last)/1000,0,.067);last=now;
  if(playing){
   if(state.warningUntil!==null&&now>=state.warningUntil){sim.advance(now,[p]);state=sim.snapshot();}
   acc+=dt;
   for(let i=0;i<4&&acc>=1/60;i++,acc-=1/60){
    yaw+=(of('ArrowLeft')-of('ArrowRight'))*.028;pitch=clamp(pitch+(of('ArrowUp')-of('ArrowDown'))*.022,-1.35,1.35);
    p=step(p,{yaw,forward:of('KeyW')-of('KeyS'),side:of('KeyD')-of('KeyA'),run:keys.has('ShiftLeft')},1/60,false,world,state);
   }
  }else acc=0;
  const target=state.phase==='investigation'?clue.find(id=>!state.notes.some(n=>n.room===id))??mansion.lectern:state.phase==='ritual'?mansion.relic:state.phase==='extraction'?mansion.exit:null;
  const t=world.rooms.get(target);marker.visible=!!t;if(t){marker.position.set(t.x,t.y+.9,t.z);marker.rotation.y=motion.matches?0:now*.0014;}
  for(const [key,mesh] of gateMeshes)mesh.visible=!state[key];
  cam.position.set(p.x,p.y+body.eye,p.z);cam.rotation.set(pitch,yaw,0,'YXZ');illuminate(p,now,1);renderer.render(scene,cam);
  const r=world.rooms.get(p.area),intent=currentAction(),key=[p.area,intent?.[0],target,state.phase,state.notice,state.notes.length,state.secrets.length].join('|');
  if(key!==stamp){
   stamp=key;$('zone').textContent=r?r.name+' · '+floors.get(r.floor):'Conexión';$('height').textContent=p.y.toFixed(2)+' m';
   $('goal').textContent=state.goal;$('hint').textContent=intent?'E · '+intent[1]:'';
   $('doorNotice').textContent=state.notice??'Atajo oeste abierto; ala este accesible por el salón o el patio.';
   $('secret').hidden=!playing||!mansion.secrets.some(s=>(s.id!=='cook-reliquary'||state.orderSolved)&&near(s.room)&&!state.secrets.includes(s.id));
   const items=[...state.notes.map(n=>n.text),...state.secrets.map(s=>({['rotating-shelf']:'Lomo giratorio del cuervo.', ['tower-chest']:'Cofre de la torre.', ['cook-reliquary']:'Relicario de la cocinera, oculto en la bodega.'})[s])];
   $('records').replaceChildren(...items.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
   const route=target&&r?terminalRoute(mansion,r.id,target,state):null;
   $('route').textContent=route?.length>1?'Próximo espacio: '+world.rooms.get(route[1]).name:target&&r?.id===target?'Objetivo en esta sala.':'';
  }
  Object.assign(canvas.dataset,{ready:'true',area:p.area,y:p.y.toFixed(3),z:p.z.toFixed(3),phase:state.phase});
  requestAnimationFrame(paint);
 }
 requestAnimationFrame(paint);
}
