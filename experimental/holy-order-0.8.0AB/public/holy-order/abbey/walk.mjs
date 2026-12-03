import * as T from '../vendor/three.module.js';
import {abbey} from './layout.mjs';
import {dressAbbey} from './art.mjs';
import {compileAbbey} from './geometry.mjs';
import {body,clamp,freshPlayer,step} from '../movement.mjs';
import {abbeySymbols,newMission,briefMission,applyMission} from './mission.mjs';
const $=id=>document.getElementById(id),world=compileAbbey(),menu=$('menu'),panel=$('puzzle');
const floorNames=new Map(abbey.floors.map(f=>[f.id,f.name]));
const goal={investigation:'Encontrá las tres pistas: biblioteca, scriptorium y sacristía.',ritual:'Bajá por la sacristía y sellá la reliquia en la cripta.',extraction:'Regresá al atrio.',complete:'Recorrido de ensayo completado.'};
let renderer;
try {renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{$('error').textContent='WebGL2 no está disponible.';$('error').hidden=false;}
if(renderer)init();
function init(){
 const canvas=renderer.domElement;renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));$('world').append(canvas);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.05,75);
 scene.background=new T.Color(0x151922);scene.fog=new T.FogExp2(0x151922,.045);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 const sky=new T.HemisphereLight(0xc4d5ff,0x887467,1.95);scene.add(sky);
 const moon=new T.DirectionalLight(0xbdcaee,.72);moon.position.set(-4,10,7);scene.add(moon);
 const {gateMeshes,markerMat,illuminate}=dressAbbey(scene,world);
 let highVisibility=false;
 const visibility=$('visibility');
 visibility.onclick=()=>{
   highVisibility=!highVisibility;
   visibility.setAttribute('aria-pressed',String(highVisibility));
   visibility.textContent=highVisibility?'Visibilidad: alta':'Visibilidad: ambiente';
   renderer.toneMappingExposure=highVisibility?1.57:1.22;
   scene.fog.density=highVisibility?.026:.045;
 };
 for(const id of new Set([...abbey.clues.map(c=>c.room),abbey.relic,abbey.exit,abbey.tunnelLever])){
   const r=world.rooms.get(id),marker=new T.Mesh(new T.OctahedronGeometry(.32),markerMat);marker.position.set(r.x,r.y+1.05,r.z);scene.add(marker);
 }
 let p=freshPlayer(world),mission=newMission(0),yaw=0,pitch=0,isPlaying=false,opened=false,wasLocked=false,last=performance.now(),acc=0,dom='';
 const keys=new Set(),selects=[];
 const linksFor=id=>abbey.portals.filter(e=>e.a===id||e.b===id);
 canvas.addEventListener('click',()=>{if(isPlaying&&!wasLocked)try{canvas.requestPointerLock?.()?.catch(()=>{});}catch{}});
 for(let i=0;i<3;i++){const lab=document.createElement('label'),sel=document.createElement('select');lab.append((i+1)+' ');
   for(const name of ['Elegir',...abbeySymbols]){const o=document.createElement('option');o.textContent=name;o.value=name;sel.append(o);}
   selects.push(sel);lab.append(sel);$('pick').append(lab);
 }
 function pause(){isPlaying=false;keys.clear();if(!opened)menu.hidden=false;}
 function play(){opened=false;panel.hidden=true;isPlaying=true;menu.hidden=true;}
 $('start').disabled=false;$('start').onclick=()=>{play();try{canvas.requestPointerLock?.()?.catch(()=>{});}catch{}};
 $('close').onclick=play;
 $('confirm').onclick=()=>{mission=applyMission(mission,near()?.id,{type:'solve',order:selects.map(s=>s.value)});
   if(mission.orderSolved)play();else {$('feedback').textContent=mission.last??'';}
 };
 document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement===canvas;if(wasLocked&&!on&&!opened)pause();wasLocked=on;});
 document.addEventListener('mousemove',e=>{if(isPlaying&&wasLocked){yaw-=e.movementX*.0022;pitch=clamp(pitch-e.movementY*.0022,-1.4,1.4);}});
 window.addEventListener('blur',()=>keys.clear());
 function exits(r,m){
  if(!r)return '';
  return linksFor(r.id).map(e=>{
    const next=world.rooms.get(e.a===r.id?e.b:e.a);
    const dir=e.type==='stair'?(next.y>r.y?'Subir':'Bajar'):(next.x>r.x?'E':next.x<r.x?'O':next.z>r.z?'S':'N');
    return dir+' · '+next.name+(e.requires&&!m[e.requires]?' (cerrado)':'');
  }).join('  |  ');
 }
 function near(){const r=world.rooms.get(p.area);return r&&Math.abs(p.y-r.y)<.35&&Math.hypot(p.x-r.x,p.z-r.z)<=3.55?r:null;}
 function interaction(){
  const id=near()?.id;if(!id)return null;
  if(id===abbey.exit&&mission.phase==='extraction')return {label:'Extraer',type:'exit'};
  if(id===abbey.relic&&mission.phase==='ritual')return {label:'Aplicar sello de ensayo',type:'qaSeal',stage:mission.seal};
  if(id===abbey.tunnelLever&&mission.orderSolved&&!mission.tunnelUnlocked)return {label:'Abrir túnel',type:'lever'};
  if(mission.phase==='investigation'){
   const clue=abbey.clues.find(c=>c.room===id);
   if(clue&&!mission.discovered.includes(clue.id))return {label:'Registrar pista',type:'inspect'};
   if(id===abbey.lectern&&mission.discovered.length===3)return {label:'Usar atril',type:'panel'};
  }
  return null;
 }
 document.addEventListener('keydown',e=>{
  if(e.code==='Escape'){if(opened)play();else pause();return;}
  if(!isPlaying)return;
  if(e.code.startsWith('Arrow'))e.preventDefault();
  if(e.code==='KeyE'&&!e.repeat){
   const a=interaction();
   if(a?.type==='panel'){opened=true;panel.hidden=false;pause();if(wasLocked)document.exitPointerLock();}
   else if(a)mission=applyMission(mission,near()?.id,a);
  }
  keys.add(e.code);
 });
 document.addEventListener('keyup',e=>keys.delete(e.code));
 function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
 window.addEventListener('resize',resize);resize();
 const of=k=>Number(keys.has(k));
 function frame(now){
   const dt=clamp((now-last)/1000,0,.067);last=now;
   if(isPlaying){acc+=dt;
    for(let i=0;acc>=1/60&&i<4;i++,acc-=1/60){
      yaw+=(of('ArrowLeft')-of('ArrowRight'))*.027;
      pitch=clamp(pitch+(of('ArrowUp')-of('ArrowDown'))*.022,-1.4,1.4);
      p=step(p,{yaw,forward:of('KeyW')-of('KeyS'),side:of('KeyD')-of('KeyA'),run:keys.has('ShiftLeft')||keys.has('ShiftRight')},1/60,false,world,mission);
    }
   }else acc=0;
   gateMeshes.forEach(([lock,mesh])=>{mesh.visible=!mission[lock];});
   illuminate(p,now,highVisibility?1.25:1);
   cam.position.set(p.x,p.y+body.eye,p.z);cam.rotation.set(pitch,yaw,0,'YXZ');renderer.render(scene,cam);
   const loc=world.rooms.get(p.area),a=isPlaying?interaction():null,m=briefMission(mission);
   const k=JSON.stringify([p.area,a?.label,m]);
   if(k!==dom){dom=k;$('zone').textContent=loc?loc.name+' · '+floorNames.get(loc.floor):'Conexión';
     $('signs').textContent=exits(loc,mission);$('hint').textContent=a?'E · '+a.label:'';
     $('task').textContent=goal[m.phase]+(m.active?' Ensayo: '+m.active+'.':'');$('feedback').textContent=m.last??'';
     $('clues').replaceChildren(...m.clues.map(t=>{const l=document.createElement('li');l.textContent=t;return l;}));
   }
   const dirs=['N','O','S','E'],facing=dirs[(Math.round(yaw/(Math.PI/2))%4+4)%4];
   $('metric').textContent=p.y.toFixed(2)+' m · mirás al '+facing;
   Object.assign(canvas.dataset,{ready:'true',area:p.area,x:p.x.toFixed(3),z:p.z.toFixed(3),y:p.y.toFixed(3),phase:m.phase});
   requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
