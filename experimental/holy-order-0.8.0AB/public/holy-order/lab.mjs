import * as T from './vendor/three.module.js';
import {level,findRoute} from './level.mjs';
import {body,canToggleDoor,clamp,freshPlayer,step} from './movement.mjs';
const get=id=>document.getElementById(id);
const menu=get('menu'), start=get('start'), map=get('map'), zone=get('zone'), metric=get('metric'), hint=get('hint');
const showError=(msg)=>{get('error').textContent=msg;get('error').hidden=false;menu.hidden=false;start.disabled=true;};
let renderer;
try { renderer=new T.WebGLRenderer({antialias:true, powerPreference:'low-power'}); }
catch {showError('WebGL2 no está disponible. Probá con aceleración gráfica habilitada.');}
if(renderer) init();
function init(){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(70,1,.055,80);
  scene.background=new T.Color(0x10131c); scene.fog=new T.FogExp2(0x1a1e2a,.038);
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio)); renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.17;get('world').append(renderer.domElement);
  scene.add(new T.HemisphereLight(0x9eaed6,0x473025,2.0));
  const light=new T.DirectionalLight(0xb1c7ef,1.55);light.position.set(-1,10,-5);scene.add(light);
  const mats={
    stone:new T.MeshStandardMaterial({color:0x8a8070,roughness:.93,map:stoneTexture()}),
    floor:new T.MeshStandardMaterial({color:0x6f665c,roughness:.94,map:stoneTexture(10,12)}),
    edge:new T.MeshStandardMaterial({color:0x938877,roughness:.91}),
    wood:new T.MeshStandardMaterial({color:0x473020,roughness:.82}),
    iron:new T.MeshStandardMaterial({color:0x3b3d42,roughness:.57,metalness:.63}),
    brass:new T.MeshStandardMaterial({color:0xaa854f,roughness:.52,metalness:.55}),
    flame:new T.MeshBasicMaterial({color:0xffc56d}),
    cloth:new T.MeshStandardMaterial({color:0x542632,roughness:1,side:T.DoubleSide}),
    ink:new T.MeshBasicMaterial({color:0x39282c}),
  };
  const room=new T.Group(), cutaway=new T.Group();scene.add(room);room.add(cutaway);
  const cube=new T.BoxGeometry(1,1,1);
  function solid(x0,x1,z0,z1,y0,y1,mat,parent=room){
    const mesh=new T.Mesh(cube,mat);
    mesh.scale.set(x1-x0,y1-y0,z1-z0);mesh.position.set((x0+x1)/2,(y1+y0)/2,(z0+z1)/2);parent.add(mesh);return mesh;
  }
  function slab(q){solid(q.x0,q.x1,q.z0,q.z1,q.y-.22,q.y,mats.floor);}
  [...level.floors,...level.landings].forEach(slab);
  for(const q of level.ramps){
    const n=12, dist=Math.abs(q.to-q.from)/n;
    for(let i=0;i<n;i++){
      const y=q.y+q.rise*(i+1)/n;
      if(q.axis==='z') solid(q.x0,q.x1,q.from-dist*(i+1),q.from-dist*i,y-.28,y,mats.stone);
      else solid(q.from+dist*i,q.from+dist*(i+1),q.z0,q.z1,y-.28,y,mats.stone);
    }
  }
  for(const [x0,x1,z0,z1,y0,y1,kind] of level.walls){
    if(kind!=='rail'){solid(x0,x1,z0,z1,y0,y1,mats.stone,x0===7||z0===8?cutaway:room);continue;}
    const a=Math.abs(x1-x0)<Math.abs(z1-z0)?'z':'x',wide=a==='x'?x1-x0:z1-z0, count=Math.max(1,Math.ceil(wide/.32));
    for(let i=0;i<count;i++){
      const s=(i+.5)/count, x=a==='x'?x0+s*(x1-x0):(x0+x1)/2, z=a==='z'?z0+s*(z1-z0):(z0+z1)/2;
      const railY=y0>0?y0:(a==='x'?x>=-2.1?1.8+clamp((x+2.1)/5.1,0,1)*1.8:1.8:clamp((4.65-z)/3.95,0,1)*1.8);
      solid(x-.025,x+.025,z-.025,z+.025,railY-.1,railY+1.04,mats.iron);
      const dx=a==='x'?wide/count*.54:.055,dz=a==='z'?wide/count*.54:.055;
      solid(x-dx,x+dx,z-dz,z+dz,railY+.98,railY+1.045,mats.brass);
    }
  }
  for(const x of [-6.7,-.8,6.7])for(const z of [-5.6,2.5,7.7]){
    if(x===-.8&&z===2.5)continue;
    solid(x-.21,x+.21,z-.21,z+.21,0,6.5,mats.edge);
    for(const y of [0,3.6,6.18])solid(x-.31,x+.31,z-.31,z+.31,y,y+.27,mats.stone);
  }
  // Repeated beams, choir banner and amber votives establish the reference palette.
  const roof=new T.Group();room.add(roof);
  solid(-7,7,-6,8,6.45,6.65,mats.floor,roof);
  for(const z of [-5,-2,1,4,7])solid(-7,7,z-.12,z+.12,6.15,6.5,mats.wood,roof);
  const banner=new T.Mesh(new T.PlaneGeometry(2.1,2.05),mats.cloth);banner.position.set(4.7,4.96,-5.95);room.add(banner);
  solid(4.62,4.78,-5.92,-5.88,4.48,5.39,mats.brass);solid(4.38,5.02,-5.92,-5.88,4.99,5.13,mats.brass);
  const altar=solid(3.9,5.5,-5.68,-5.02,3.6,4.35,mats.edge);
  altar.userData.label='Altar del coro';
  for(const [x,y,z] of [[2.3,1.95,6.32],[-4.55,1.82,2.45],[-4.15,3.1,-.22],[4.35,4.45,-5.35]]){
    solid(x-.10,x+.10,z-.10,z+.10,y-.23,y-.07,mats.brass);
    const flame=new T.Mesh(new T.SphereGeometry(.055,10,6),mats.flame);flame.scale.y=1.75;flame.position.set(x,y,z);room.add(flame);
    const light=new T.PointLight(0xffa955,15,6,2);light.position.set(x,y+.12,z);room.add(light);
  }
  // Procedural arch voussoirs and timber door. Door visual is animated; collision opens only after clearance.
  for(const side of [-1,1])solid(2.3+side*.97-.09,2.3+side*.97+.09,5.58,6.16,0,2.22,mats.edge);
  for(let i=0;i<=10;i++){
    const a=i*Math.PI/10,x=2.3+.95*Math.cos(a),y=2.12+.83*Math.sin(a);
    const trim=solid(x-.15,x+.15,5.58,6.16,y-.12,y+.12,mats.edge);trim.rotation.z=a-Math.PI/2;
  }
  const hinge=new T.Group();hinge.position.set(1.35,0,5.875);room.add(hinge);
  for(let i=0;i<6;i++)solid(.015+i*.31,.315+i*.31,-.055,.055,.025,2.74,mats.wood,hinge);
  for(const y of [.55,1.92])solid(.035,1.89,-.068,.068,y,y+.075,mats.iron,hinge);
  solid(1.67,1.75,-.135,-.065,1.08,1.23,mats.brass,hinge);
  const overview=new T.PerspectiveCamera(48,1,.1,110);overview.position.set(16,20,23);overview.lookAt(-.5,1.4,0);
  let p=freshPlayer(),yaw=p.yaw,pitch=0,door=false,angle=0,active=false, panoramic=false, tLast=performance.now(),acc=0;
  let samples=[],sampleCount=0,lastUi=0;
  const keys=new Set(), canvas=renderer.domElement;
  const reset=()=>{p=freshPlayer();yaw=p.yaw;pitch=0;door=false;angle=0;};
  function play(){panoramic=false;roof.visible=true;cutaway.visible=true;scene.fog.density=.038;document.body.classList.remove('overview');map.setAttribute('aria-pressed','false');active=true;menu.hidden=true;
    try {const promise=canvas.requestPointerLock?.();promise?.catch(()=>{});}catch{/* keyboard continues */}
  }
  start.disabled=false;start.addEventListener('click',play);
  function pause(){active=false;keys.clear();if(!panoramic)menu.hidden=false;}
  document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas&&!panoramic)pause();});
  window.addEventListener('blur',()=>keys.clear());
  document.addEventListener('mousemove',e=>{if(active&&!panoramic&&document.pointerLockElement===canvas){yaw-=e.movementX*.0022;pitch=clamp(pitch-e.movementY*.0022,-1.48,1.48);}});
  document.addEventListener('keydown',e=>{
    if(!active)return;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
    if(e.code==='Escape'){pause();return;}
    if(e.code==='KeyR'&&!e.repeat)reset();
    if(e.code==='KeyE'&&!e.repeat&&canToggleDoor(p,door))door=!door;
    keys.add(e.code);
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  map.addEventListener('click',()=>{
    panoramic=!panoramic;map.setAttribute('aria-pressed',String(panoramic));roof.visible=!panoramic;cutaway.visible=!panoramic;scene.fog.density=panoramic?.012:.038;document.body.classList.toggle('overview',panoramic);
    if(panoramic){if(document.pointerLockElement===canvas)document.exitPointerLock();pause();menu.hidden=true;}
    else {menu.hidden=false;}
  });
  function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);for(const c of [camera,overview]){c.aspect=w/h;c.updateProjectionMatrix();}}
  window.addEventListener('resize',resize);resize();
  let frame;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);if(document.pointerLockElement===canvas)document.exitPointerLock();showError('Se perdió el contexto gráfico. Recargá la página para reiniciar el laboratorio.');});
  canvas.addEventListener('webglcontextrestored',()=>{get('error').textContent='El motor recuperó el contexto. Recargá la página para reiniciar el laboratorio.';});
  const names={nave:'Nave baja',choir:'Coro · planta alta',gallery:'Galería · planta alta',landing:'Descansillo','stair-south':'Escalera · tramo I','stair-east':'Escalera · tramo II',air:'Desnivel'};
  function render(t){
    const elapsed=t-tLast,dt=clamp(elapsed/1000,0,.075);tLast=t;
    if(active){
      acc+=dt;
      for(let tick=0;acc>=1/60&&tick<5;tick++,acc-=1/60){
        yaw+=((keys.has('ArrowLeft')?1:0)-(keys.has('ArrowRight')?1:0))*.026;
        pitch=clamp(pitch+((keys.has('ArrowUp')?1:0)-(keys.has('ArrowDown')?1:0))*.022,-1.48,1.48);
        p=step(p,{yaw,forward:Number(keys.has('KeyW'))-Number(keys.has('KeyS')),side:Number(keys.has('KeyD'))-Number(keys.has('KeyA')),run:keys.has('ShiftLeft')||keys.has('ShiftRight')},1/60,door&&angle>1.32);
      }
    }else acc=0;
    angle+=((door?Math.PI*.51:0)-angle)*Math.min(1,dt*13);hinge.rotation.y=-angle;
    camera.position.set(p.x,p.y+body.eye,p.z);camera.rotation.set(pitch,yaw,0,'YXZ');
    renderer.render(scene,panoramic?overview:camera);
    if(elapsed>0&&elapsed<400){samples[sampleCount++%120]=elapsed;}
    if(t-lastUi>350){lastUi=t;const f=samples.length?Math.round(1000/(samples.reduce((a,b)=>a+b,0)/samples.length)):0;
      zone.textContent=p.z>6&&p.y<1?'Vestíbulo':names[p.area]??p.area;
      metric.textContent=panoramic?'Dos plantas · escalera en L':`${p.y.toFixed(2)} m · ${f} FPS · ${Math.round(p.stamina*100)}% resistencia`;
      hint.textContent=active&&canToggleDoor(p,door)?`E · ${door?'Cerrar':'Abrir'} puerta`:'';
      Object.assign(canvas.dataset,{ready:'true',drawCalls:String(renderer.info.render.calls),door:door?'open':'closed',route:String(!!findRoute('vestibule','gallery',door))});
    }
    Object.assign(canvas.dataset,{area:p.area,x:p.x.toFixed(3),y:p.y.toFixed(3),z:p.z.toFixed(3)});
    frame=requestAnimationFrame(render);
  }
  frame=requestAnimationFrame(render);
}
function stoneTexture(cols=4,rows=9){
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d');g.fillStyle='#3d3a39';g.fillRect(0,0,256,256);
  let seed=1327;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const w=256/cols,h=256/rows;
  for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
    const x=i*w+(j%2)*w*.5,y=j*h,k=123+Math.floor(rand()*38);
    g.fillStyle=`rgb(${k+5},${k+2},${k})`;g.fillRect(x+1,y+1,w-2,h-2);
    g.fillStyle='#ffffff20';g.fillRect(x+2,y+2,w-4,1);g.fillStyle='#1718203a';g.fillRect(x+2,y+h-3,w-4,2);
  }
  for(let i=0;i<2900;i++){g.fillStyle=rand()<.5?'#ffffff15':'#11101829';g.fillRect(rand()*256,rand()*256,1+rand()*3,1+rand()*2);}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
