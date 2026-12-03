import * as T from '../vendor/three.module.js';
function painting(style){
 const c=document.createElement('canvas');c.width=128;c.height=160;const cx=c.getContext('2d');
 const wash=cx.createRadialGradient(67,51,7,64,83,89);
 wash.addColorStop(0,['#967351','#7e7372','#66735e'][style]);wash.addColorStop(1,'#211814');
 cx.fillStyle=wash;cx.fillRect(0,0,128,160);
 cx.fillStyle='#262024';cx.beginPath();cx.ellipse(66,139,47,47,0,0,2*Math.PI);cx.fill();
 cx.fillStyle='#876c56';cx.beginPath();cx.ellipse(66,69,23,30,-.14,0,2*Math.PI);cx.fill();
 cx.fillStyle='#323030';cx.beginPath();cx.ellipse(64,55,26,22,.1,Math.PI,2*Math.PI);cx.lineTo(93,66);cx.lineTo(40,61);cx.fill();
 cx.fillStyle='#332727';cx.fillRect(55,68,5,2);cx.fillRect(72,67,6,2);
 cx.strokeStyle='#b39566';cx.lineWidth=2;cx.strokeRect(5,5,118,150);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function furnishMansion(scene,world){
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.79});
 const gold=mat(0xaa7847),mahogany=mat(0x53332b),velvet=mat(0x773f50),smoke=mat(0x32292c),iron=mat(0x494047),bone=mat(0x9a7c60);
 const glow=new T.MeshBasicMaterial({color:0xffc386});
 const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.42,.52,1,10),inst=[];
 function block(m,x,y,z,w,h,d){inst.push([m,x,y,z,w,h,d]);}
 const portraits=[0,1,2].map(i=>new T.MeshStandardMaterial({map:painting(i),roughness:.9}));
 for(const id of ['vestibulo','salon','retratos','galeria','comedor','despacho','dormitorios','musica']){
  const r=world.rooms.get(id);
  const z=r.z-r.d/2+.12;
  for(const [i,s] of [-1,1].entries()){
   const x=r.x+s*2.8;
   block(mahogany,x,r.y+.60,z+.08,2.15,1.2,.25);
   block(gold,x,r.y+1.92,z+.12,1.10,1.34,.13);
   const face=new T.Mesh(new T.PlaneGeometry(.93,1.15),portraits[(i+id.length)%3]);
   face.position.set(x,r.y+1.92,z+.194);scene.add(face);
  }
  if(id==='vestibulo'||id==='salon'||id==='comedor'){
   block(velvet,r.x,r.y+.014,r.z,2.35,.021,r.d*.91);
   for(const side of [-1,1])block(gold,r.x+side*1.116,r.y+.026,r.z,.034,.014,r.d*.91);
  }
  if(id==='salon'||id==='musica'){
   for(const side of [-1,1]){
    const x=r.x+side*(r.w/2-1.2),z2=r.z-2.75;
    block(velvet,x,r.y+.52,z2,1.27,.43,2.36);
    block(velvet,x+side*.55,r.y+.86,z2,.20,.58,2.35);
    block(mahogany,x,r.y+.25,z2,1.4,.21,2.35);
   }
  }
  if(id==='vestibulo'){
   block(iron,r.x,r.y+3.17,r.z,.065,1.27,.065);
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=r.x+Math.sin(a)*.69,z2=r.z+Math.cos(a)*.69;
    block(gold,x,r.y+2.57,z2,.22,.09,.22);
    block(bone,x,r.y+2.69,z2,.07,.23,.07);
    block(glow,x,r.y+2.85,z2,.045,.071,.045);
   }
   const ring=new T.Mesh(new T.TorusGeometry(.7,.044,8,30),iron);ring.position.set(r.x,r.y+2.57,r.z);ring.rotation.x=Math.PI/2;scene.add(ring);
   const lamp=new T.PointLight(0xffa05f,18,12,2);lamp.position.set(r.x,r.y+2.8,r.z);scene.add(lamp);
  }
 }
 for(const id of ['bodega','despensa','cava']){
  const r=world.rooms.get(id);
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const x=r.x+s*(2.38+i*.95),z=r.z-r.d/2+.67,o=new T.Mesh(cyl,mahogany);
   o.position.set(x,r.y+.48,z);o.scale.set(.78,.94,.8);scene.add(o);
   for(const y of [.29,.70])block(iron,x,r.y+y,z,.75,.059,.69);
  }
 }
 for(const id of ['torre','trastero','biblioteca']){
  const r=world.rooms.get(id),x=r.x+2.53,z=r.z-r.d/2+.69;
  block(mahogany,x,r.y+.29,z,1.38,.55,.83);block(smoke,x,r.y+.55,z,1.43,.21,.89);
  for(const side of [-1,1])block(gold,x+side*.43,r.y+.56,z+.43,.08,.43,.05);
 }
 for(const m of new Set(inst.map(o=>o[0]))){
  const l=inst.filter(o=>o[0]===m),batch=new T.InstancedMesh(cube,m,l.length),o=new T.Object3D();
  l.forEach(([,x,y,z,w,h,d],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();batch.setMatrixAt(i,o.matrix);});
  batch.instanceMatrix.needsUpdate=true;scene.add(batch);
 }
}
