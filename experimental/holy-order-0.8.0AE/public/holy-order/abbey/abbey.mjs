import * as T from '../vendor/three.module.js';
import {abbey} from './layout.mjs';
import {terminalRoute,validateLayout} from './navigation.mjs';
const $=id=>document.getElementById(id);
const rs=new Map(abbey.rooms.map(r=>[r.id,r])),fs=new Map(abbey.floors.map(f=>[f.id,f]));
const metrics=validateLayout(abbey);let selected='atrio',floor='ground';
$('facts').textContent=metrics.rooms+' espacios · '+metrics.floors+' plantas · '+metrics.stairs+' conexiones verticales · '+metrics.roomAreaM2+' m² de salas';
const pick=(id)=>{if(rs.has(id)){selected=id;floor=rs.get(id).floor;update();}};
const state=()=>({orderSolved:$('puzzle').checked,tunnelUnlocked:$('tunnel').checked});
function makeButton(text,click){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;return b;}
const floorButtons=abbey.floors.map(f=>[f.id,makeButton(f.name,()=>{floor=f.id;update();})]);$('floors').append(...floorButtons.map(x=>x[1]));
const overview=buildView();
$('puzzle').onchange=update;$('tunnel').onchange=update;
function update(){
 for(const [id,b] of floorButtons)b.setAttribute('aria-pressed',String(id===floor));
 $('rooms').replaceChildren(...abbey.rooms.filter(r=>r.floor===floor).map(r=>{const b=makeButton(r.name,()=>pick(r.id));b.setAttribute('aria-pressed',String(r.id===selected));return b;}));
 const route=terminalRoute(abbey,'atrio',selected,state()),r=rs.get(selected);
 $('selected').textContent=r.name+' · '+fs.get(r.floor).name;
 $('route').textContent=route?'Ruta desde el atrio: '+route.map(id=>rs.get(id).name).join(' → '):'Sin ruta desde el atrio con los accesos actuales.';
 const tags=[];
 if(abbey.clues.some(c=>c.room===selected))tags.push('Indicio obligatorio');
 if(abbey.secrets.some(c=>c.room===selected))tags.push('Secreto opcional');
 if(abbey.relic===selected)tags.push('Reliquia');
 if(abbey.exit===selected)tags.push('Inicio y extracción');
 if(abbey.safeRoom===selected)tags.push('Refugio');
 $('notes').textContent=tags.join(' · ');
 overview.paint({route,selected,floor,...state()});
}
function buildView(){
 const root=$('stage');let renderer;
 try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{root.textContent='WebGL2 no disponible. Usá la lista de espacios para consultar las rutas.';return {paint(){}};}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));root.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0x0d1118);
 const camera=new T.OrthographicCamera(-35,35,35,-35,1,220);camera.position.set(54,64,70);camera.lookAt(0,0,0);
 const geometry=new T.BoxGeometry(1,1,1),m=(color)=>new T.MeshStandardMaterial({color,roughness:.85});
 const mat={crypt:m(0x625464),ground:m(0x616466),upper:m(0x767665),corridor:m(0x515657),route:m(0xc1a064),selected:m(0xdbad62),closed:m(0x8c4140),stair:m(0xa0854f)};
 scene.add(new T.HemisphereLight(0xdfdcda,0x685146,2.3));
 const key=new T.DirectionalLight(0xffe3c2,1.75);key.position.set(0,20,11);scene.add(key);
 const create=(x,y,z,w,h,d,material)=>{const o=new T.Mesh(geometry,material);o.position.set(x,y,z);o.scale.set(w,h,d);scene.add(o);return o;};
 const roomMeshes=new Map();
 for(const r of abbey.rooms){const y=fs.get(r.floor).y;
   const mesh=create(r.x,y-.3,r.z,r.w,.6,r.d,mat[r.floor]);mesh.userData.id=r.id;
   const wall=[create(r.x,y+.36,r.z-r.d/2,r.w,.72,.25,mat[r.floor]),create(r.x-r.w/2,y+.36,r.z,.25,.72,r.d,mat[r.floor])];
   roomMeshes.set(r.id,{mesh,wall});
 }
 const linkMeshes=abbey.portals.map(p=>{
   const a=rs.get(p.a),b=rs.get(p.b),ay=fs.get(a.floor).y,by=fs.get(b.floor).y;
   if(p.type==='hall'){const xAxis=a.z===b.z,dist=xAxis?Math.abs(a.x-b.x):Math.abs(a.z-b.z),w=xAxis?a.w+b.w:a.d+b.d;
     const len=dist-w/2+.55;
     const front=xAxis?Math.sign(b.x-a.x):Math.sign(b.z-a.z);
     const mid=xAxis?a.x+front*(a.w/2+(len-.55)/2):a.z+front*(a.d/2+(len-.55)/2);
     return {p,objects:[create(xAxis?mid:a.x,ay-.24,xAxis?a.z:mid,xAxis?len:2.4,.46,xAxis?2.4:len,mat.corridor)]};
   }
   const y=Math.max(ay,by),base=Math.min(ay,by);
   const objects=Array.from({length:12},(_,i)=>create(a.x+3-i*.52,base+(y-base)*(i+1)/12-.12,a.z+2.6,.52,.24,2,mat.stair));
   return {p,objects};
 });
 let latest=null,width=0,height=0;
 const ray=new T.Raycaster(),pointer=new T.Vector2();
 renderer.domElement.addEventListener('click',e=>{const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);
  const hit=ray.intersectObjects([...roomMeshes.values()].map(x=>x.mesh).filter(x=>x.visible),false)[0];if(hit)pick(hit.object.userData.id);
 });
 function paint(controls=latest){
   if(!controls)return;latest=controls;
   const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;
   if(w!==width||h!==height){width=w;height=h;const a=w/h,v=Math.max(28,29/a);camera.left=-v*a;camera.right=v*a;camera.top=v;camera.bottom=-v;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
   const {selected,floor,route}=controls, set=new Set(route??[]);
   for(const [id,{mesh,wall}] of roomMeshes){
     const r=rs.get(id),v=r.floor===floor;mesh.visible=v;wall.forEach(w=>{w.visible=v;});
     mesh.material=id===selected?mat.selected:set.has(id)?mat.route:mat[r.floor];
   }
   for(const {p,objects} of linkMeshes){
     const a=rs.get(p.a),b=rs.get(p.b),on=a.floor===floor||b.floor===floor,closed=p.requires&&!controls[p.requires];
     const inRoute=route?.some((id,i)=>i>0&&[id,route[i-1]].includes(p.a)&&[id,route[i-1]].includes(p.b));
     for(const o of objects){o.visible=on;o.material=closed?mat.closed:inRoute?mat.route:p.type==='stair'?mat.stair:mat.corridor;}
   }
   renderer.render(scene,camera);renderer.domElement.dataset.floor=floor;
 }
 new ResizeObserver(()=>paint()).observe(root);return {paint};
}
update();
