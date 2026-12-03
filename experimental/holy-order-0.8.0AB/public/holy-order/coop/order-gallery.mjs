import * as T from '../vendor/three.module.js';
import {createOrderModels} from './order-models.mjs';

const $=id=>document.getElementById(id);
const cards=Object.freeze([
 ['priest','Sacerdote','Túnica vino, estola y cruz. Silueta de guía ritual.'],
 ['inquisitor','Inquisidor','Visera, hombreras y coraza. Silueta del frente de la Orden.'],
 ['occultist','Ocultista','Capucha azul pizarra, correa y códice de campo.'],
 ['nun','Monja','Velo y cuello claros, bolsa de auxilio. Paleta sobria con patrón de auxilio.'],
 ['apparition','Aparición','Velo flotante, rostro oculto y ojos fríos.'],
 ['devourer','Devorador','Volumen ancho, manos irregulares y mirada ámbar.'],
]);
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{$('error').hidden=false;$('error').textContent='No hay WebGL2 disponible en este navegador.';}
if(renderer){
 const stage=$('stage'),nav=$('subjects'),scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.05,20);
 scene.background=new T.Color(0x161a22);
 const art=createOrderModels(scene),models=new Map([...Object.entries(art.party).map(([key,x])=>[key,x.g]),['apparition',art.phantom],['devourer',art.devourer]]);
 const key=new T.DirectionalLight(0xffdec0,2.2),rim=new T.DirectionalLight(0xb1c5f3,1.4);
 key.position.set(-3,5,-6);rim.position.set(3,4,5);scene.add(key,rim,new T.HemisphereLight(0xc2cde1,0x755d42,1.3));
 const base=new T.Mesh(new T.CylinderGeometry(.72,.76,.07,36),new T.MeshStandardMaterial({color:0x413c44,roughness:.89}));
 base.position.y=-.031;scene.add(base);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.24;
 stage.append(renderer.domElement);
 let chosen='priest',angle=0,auto=false,last=0,previousWidth=0,previousHeight=0;
 const buttons=new Map();
 for(const [id,name] of cards){
  const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>select(id);nav.append(b);buttons.set(id,b);
 }
 function select(id){
  const found=cards.find(row=>row[0]===id);if(!found)return;
  chosen=id;angle=0;
  for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===id));
  $('label').textContent=found[1];$('note').textContent=found[2];
  renderer.domElement.dataset.subject=id;paint();
 }
 function paint(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  if(previousWidth!==w||previousHeight!==h){
   previousWidth=w;previousHeight=h;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
  }
  const distance=Math.max(2.52,2.55/camera.aspect)*(chosen==='devourer'?1.12:1);
  camera.position.set(0,1.23,-distance);camera.lookAt(0,.94,0);
  for(const [key,g] of models){g.visible=key===chosen;if(g.visible)g.rotation.y=angle;}
  renderer.render(scene,camera);renderer.domElement.dataset.ready='true';
  renderer.domElement.dataset.angle=angle.toFixed(2);
 }
 const turn=n=>{angle+=n;paint();};
 $('turnLeft').onclick=()=>turn(-.4);$('turnRight').onclick=()=>turn(.4);
 function spinState(){
  if(motion.matches)auto=false;
  $('spin').disabled=motion.matches;
  $('spin').setAttribute('aria-pressed',String(auto));
  $('spin').textContent=motion.matches?'Giro automático: movimiento reducido':'Giro automático: '+(auto?'activo':'apagado');
 }
 $('spin').onclick=()=>{auto=!auto;spinState();};
 motion.addEventListener('change',spinState);spinState();
 stage.addEventListener('keydown',e=>{
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();turn(e.code==='ArrowLeft'?-.4:.4);}
 });
 new ResizeObserver(()=>paint()).observe(stage);
 function animate(now){
  if(auto&&!motion.matches&&!document.hidden&&last>0){angle+=Math.min(.05,(now-last)/1000)*.46;paint();}
  last=now;requestAnimationFrame(animate);
 }
 select(chosen);requestAnimationFrame(animate);
}
