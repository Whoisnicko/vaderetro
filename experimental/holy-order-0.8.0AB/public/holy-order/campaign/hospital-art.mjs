import * as T from '../vendor/three.module.js';

export function furnishHospital(scene,world){
 const standard=(c)=>new T.MeshStandardMaterial({color:c,roughness:.91});
 const oak=standard(0x675348),support=standard(0x554e4d),linen=standard(0xa3aca1),sack=standard(0x8b7560),stone=standard(0x8c918a),green=standard(0x647963);
 const textile=standard(0x6b817f),thread=standard(0xa5bbaa);
 const glow=new T.MeshBasicMaterial({color:0xcad99c,transparent:true,opacity:.70,depthWrite:false});
 const geom=new T.BoxGeometry(1,1,1),frames=new Map();
 const box=(mat,x,y,z,w,h,d)=>{
  if(!frames.has(mat))frames.set(mat,[]);
  frames.get(mat).push([x,y,z,w,h,d]);
 };
 for(const id of ['enfermeria','aislamiento','sala-norte','comedor']){
  const r=world.rooms.get(id);
  const positive=id==='enfermeria'||id==='comedor';
  for(const side of [-1,1]){
   const x=r.x+side*r.w*.39;
   for(const i of [0,1]){
    const z=r.z+(i?1:-1)*(positive?2.7:2.35);
    box(oak,x,r.y+.29,z,1.28,.34,2.22);
    box(linen,x,r.y+.52,z,1.19,.19,2.01);
    box(linen,x,r.y+.65,z-.68,.86,.10,.41);
    box(sack,x,r.y+.64,z+.28,1.12,.13,.98);
    for(const dz of [-.99,.99])box(support,x,r.y+.12,z+dz,1.32,.31,.12);
    if(id==='aislamiento'){
     const sx=x-side*.82;
     box(support,sx,r.y+1.62,z, .10,.09,2.28);
     box(linen,sx,r.y+.99,z, .06,1.30,1.6);
    }
   }
  }
 }
 for(const id of ['botica','hierbas','archivo','recepcion','lavanderia']){
  const {x,y,z,w,d}=world.rooms.get(id);
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const pivot=x+side*(2.15+j*.88),rear=z-d/2+.34;
   for(const h of [.35,.95,1.55]){
    box(oak,pivot,y+h,rear,.84,.085,.62);
    box((j+side)%2?green:sack,pivot+.15,y+h+.139,rear+.09,.28,.23,.33);
    box(support,pivot-.15,y+h+.11,rear+.03,.13,.18,.18);
   }
   box(oak,pivot-.43,y+1,rear,.08,2,.60);
  }
 }
 // Pale linen banners and wayfinding accents distinguish the hospice entrance.
 for(const id of ['entrada','comedor','enfermeria']){
  const {x,y,z,d}=world.rooms.get(id);
  for(const s of [-1,1]){
   const px=x+s*2.9,pz=z-d/2+.21;
   box(oak,px,y+2.42,pz,1,.055,.12);
   box(textile,px,y+1.72,pz,.86,1.32,.075);
   box(thread,px,y+1.72,pz+.048,.075,.54,.015);
   box(thread,px,y+1.78,pz+.048,.40,.071,.015);
   box(thread,px,y+1.13,pz+.046,.78,.045,.016);
  }
 }
 for(const id of ['morgue','capilla']){
  const {x,y,z,d}=world.rooms.get(id);
  for(const side of [-1,1])box(stone,x+side*2.5,y+.46,z-d/2+.65,1.14,.90,1.2);
 }
 for(const [material,list] of frames){
  const batch=new T.InstancedMesh(geom,material,list.length),o=new T.Object3D();
  list.forEach(([x,y,z,w,h,d],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();batch.setMatrixAt(i,o.matrix);});
  batch.instanceMatrix.needsUpdate=true;scene.add(batch);
 }
 const foci=['aislamiento','morgue'].map((id,i)=>{
  const r=world.rooms.get(id),ring=new T.Mesh(new T.TorusGeometry(3.1,.033,7,64),glow);
  ring.rotation.x=-Math.PI*.5;ring.position.set(r.x,r.y+.028,r.z);scene.add(ring);
  const core=new T.Mesh(new T.IcosahedronGeometry(.26,1),glow);core.position.set(r.x,r.y+.86,r.z);scene.add(core);
  return {id:i?'vault':'ward',ring,core};
 });
 return (snapshot,now)=>{
  for(const {id,ring,core} of foci){
   const closed=snapshot.phase==='evacuation'||snapshot.phase==='complete'||snapshot.focus?.closed?.includes(id);
   ring.visible=core.visible=!closed;
   core.rotation.set(now*.0007,now*.0013,0);
   core.position.y=ring.position.y+.86+.12*Math.sin(now*.003);
  }
 };
}
