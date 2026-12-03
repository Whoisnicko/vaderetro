import * as T from '../vendor/three.module.js';
import {addAbbeyLandmarks} from './landmarks.mjs';

// Procedural, deterministic art. Decorations are kept by the perimeter; the
// locomotion/collision mesh is unchanged. All textures are generated offline.
function texture(kind){
 const size=256,c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d');let seed=2137;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const wall=kind==='stone',wood=kind==='wood',rows=wall?5:wood?8:4,cols=wall?3:wood?1:4,h=size/rows,w=size/cols;
 g.fillStyle=wood?'#281b1a':'#292523';g.fillRect(0,0,size,size);
 for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
  const x=j*w+(wall&&i%2?w/2:0),y=i*h,v=Math.floor((wall?123:wood?118:91)+(random()-.5)*28);
  g.fillStyle=wood?`rgb(${v+24} ${v-8} ${v-32})`:`rgb(${v+5} ${v+1} ${v-4})`;
  g.fillRect(x+1,y+2,w-2,h-4);
  g.fillStyle='#ffffff24';g.fillRect(x+2,y+2,w-4,1);
  g.fillStyle='#00000045';g.fillRect(x+2,y+h-5,w-4,2);
 }
 const pixels=g.getImageData(0,0,size,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,n=(random()-.5)*23+(wood?Math.sin(y*.94+Math.sin(x*.037)*1.3)*7:Math.sin(x*.12)*Math.sin(y*.1)*5);
  for(let k=0;k<3;k++)pixels.data[i+k]+=n;
 }
 g.putImageData(pixels,0,0);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}

export function dressAbbey(scene,world,{style='abbey'}={}){
 const hosp=style==='hospital',house=style==='mansion';
 const stone=texture('stone'),slate=texture('slate'),oak=texture('wood');
 const matte=(color,map)=>new T.MeshStandardMaterial({color,map,roughness:map ? .94 : .86});
 const brick=matte(hosp?0xcbd3c2:house?0xb9a08a:0xa49b9c,stone),paving=matte(hosp?0xb2bcb2:house?0x9e7462:0xa5a7a2,house?oak:slate),wood=matte(0xffdbb0,oak),iron=matte(0x302c2b);
 const trim=matte(0xb3a9a0,stone),dark=matte(0x55555c,stone),brass=matte(0x926534);
 const carved=stone.clone();carved.repeat.set(1.08,1.08);
 const archStone=matte(house?0x87604c:0xaaa393,house?oak:carved);
 const flameMat=new T.MeshBasicMaterial({color:0xffbb58}),lanternGlow=new T.MeshBasicMaterial({color:0xffe2aa});
 const cube=new T.BoxGeometry(1,1,1),objects=new Map();
 function add(mat,x,y,z,w,h,d,angle=0){
  if(!objects.has(mat))objects.set(mat,[]);
  objects.get(mat).push({x,y,z,w,h,d,angle});
 }
 // Bake face UVs in metres rather than stretching one brick tile to each wall.
 function tiled(boxes,material,scale=2.2){
  const positions=[],normals=[],uvs=[],indices=[];
  const pos=cube.attributes.position,nrm=cube.attributes.normal;
  const faces=cube.index.array;
  for(const [x0,x1,z0,z1,y0,y1] of boxes){
   const base=positions.length/3;
   for(let i=0;i<pos.count;i++){
    const x=(x0+x1)/2+pos.getX(i)*(x1-x0),y=(y0+y1)/2+pos.getY(i)*(y1-y0),z=(z0+z1)/2+pos.getZ(i)*(z1-z0);
    const nx=nrm.getX(i),ny=nrm.getY(i),nz=nrm.getZ(i);
    positions.push(x,y,z);normals.push(nx,ny,nz);uvs.push((nx?z:x)/scale,(ny?z:y)/scale);
   }
   for(const i of faces)indices.push(base+i);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);scene.add(new T.Mesh(geo,material));
 }
 tiled(world.slabs,paving,2.9);tiled(world.walls,brick);
 const steps=[];
 for(const r of world.ramps)for(let i=0;i<22;i++){
  const d=(r.x1-r.x0)/22,y=r.y+r.rise*(i+1)/22;
  steps.push([r.x0+i*d,r.x0+(i+1)*d,r.z0,r.z1,y-.23,y]);
 }
 tiled(steps,trim);
 const gateMeshes=world.gates.map(g=>{
  const [x0,x1,z0,z1,y0,y1]=g.box,obj=new T.Group();
  const frame=(x,y,z,w,h,d,m)=>{const a=new T.Mesh(cube,m);a.position.set(x,y,z);a.scale.set(w,h,d);obj.add(a);};
  const x=(x0+x1)/2,w=x1-x0,d=z1-z0,h=y1-y0,z=(z0+z1)/2,acrossX=w>d;
  if(house){
   frame(x,(y0+y1)/2,z,acrossX?w:.12,h,acrossX?.12:d,wood);
   for(const f of [.09,.48,.93])frame(x,y0+h*f,z,acrossX?w:.17,.10,acrossX?.17:d,brass);
  }else{
   for(let i=0;i<8;i++)frame(acrossX?x0+i*w/7:x,(y0+y1)/2,acrossX?z:z0+i*d/7,.10,h,.11,iron);
   for(const f of [.08,.5,.96])frame(x,y0+h*f,z,acrossX?w:.145,.12,acrossX?.145:d,brass);
  }
  scene.add(obj);return [g.requires,obj];
 });
 const lamps=[];
 function lamp(x,y,z){
  lamps.push(new T.Vector3(x,y,z));
  add(iron,x,y-.25,z,.24,.28,.24);add(lanternGlow,x,y-.09,z,.14,.06,.14);
 }
 const archShape=new T.Shape();
 archShape.moveTo(-1.54,1.88);archShape.quadraticCurveTo(hosp||house?-1.16:-1.55,hosp||house?2.91:2.60,0,house?2.84:hosp?2.92:3.085);
 archShape.quadraticCurveTo(hosp||house?1.16:1.55,hosp||house?2.91:2.60,1.54,1.88);archShape.lineTo(1.25,1.88);
 archShape.quadraticCurveTo(hosp||house?.93:1.24,hosp||house?2.61:2.46,0,house?2.54:hosp?2.62:2.817);
 archShape.quadraticCurveTo(hosp||house?-.93:-1.24,hosp||house?2.61:2.46,-1.25,1.88);archShape.closePath();
 const archGeo=new T.ExtrudeGeometry(archShape,{depth:.30,bevelEnabled:false,curveSegments:14});
 archGeo.translate(0,0,-.15);
 const archTransforms=[],ceilings=[];
 function arch(r,dir,v){
  const alongZ=dir==='east'||dir==='west',sign=dir==='north'||dir==='west'?-1:1;
  const depth=(alongZ?r.x:r.z)+sign*((alongZ?r.w:r.d)/2-.077);
  archTransforms.push({x:alongZ?depth:v,y:r.y,z:alongZ?v:depth,angle:alongZ?Math.PI/2:0});
  for(const s of [-1,1]){
   const a=v+s*1.405,dx=alongZ?depth:a,dz=alongZ?a:depth;
   add(trim,dx,r.y+.97,dz,alongZ?.34:.28,1.95,alongZ?.28:.34);
   add(dark,dx,r.y+.115,dz,alongZ?.49:.42,.23,alongZ?.42:.49);
   add(trim,dx,r.y+1.87,dz,.39,.12,.42);
  }
  if(['atrio','nave','biblioteca','ancla','scriptorium','entrada','comedor','enfermeria','vestibulo','salon','retratos'].includes(r.id)){
   const across=v+1.76,h=r.y+1.90,inward=depth-sign*.20;
   lamp(alongZ?inward:across,h,alongZ?across:inward);
  }
 }
 for(const r of world.rooms.values()){
  const {x,y,z,w,d}=r;
  const exterior=['patio','claustro'].includes(r.id),stairs=world.stairs.some(s=>s.low===r.id||s.high===r.id);
  if(!exterior&&!stairs){
   ceilings.push([x-w/2,x+w/2,z-d/2,z+d/2,y+3.03,y+3.16]);
   for(const sx of [-1,1])add(wood,x+sx*w*.25,y+3.01,z,.17,.25,d);
  }
  for(const [dir,values] of Object.entries(r.open))for(const v of values)arch(r,dir,v);
  lamp(x-w/2+.43,y+1.95,z-d/2+.55);lamp(x+w/2-.43,y+1.95,z+d/2-.55);
  if(['biblioteca','archivo','scriptorium'].includes(r.id)){
   // Shelving stays tightly against solid wall bays so the centre and doors remain open.
   for(const s of [-1,1])for(let i=0;i<3;i++){
    const p=x+s*(2.6+i*.91);
    for(const yy of [.28,.88,1.47,2.04])add(wood,p,y+yy,z-d/2+.31,.88,.085,.54);
    add(wood,p+.43,y+1.16,z-d/2+.28,.08,2.25,.52);
    for(let j=0;j<4;j++)for(let level=0;level<3;level++){
     const h=.22+((i+j*7+level*3)%5)*.047;
     add(j%3?wood:dark,p-.27+j*.15,y+.34+level*.60+h/2,z-d/2+.38,.105,h,.20,0);
    }
   }
  }
  if(r.id==='osario'||r.id==='nichos'){
   for(const s of [-1,1])for(let i=0;i<4;i++){
    const p=x+s*(2.1+i*.82);
    add(dark,p,y+.32,z+d/2-.46,.68,.64,.72);add(trim,p,y+.71,z+d/2-.46,.72,.15,.82);
    if((i+s)%2)lamp(p,y+.99,z+d/2-.46);
   }
  }
  if(['atrio','ancla','nave'].includes(r.id)){
   const zz=z-d/2+.54;
   for(const s of [-1,1]){
    add(dark,x+s*2.7,y+1.34,zz,.75,2.7,.43);add(brass,x+s*2.7,y+1.65,zz+.32,.25,.82,.03);add(brass,x+s*2.7,y+1.78,zz+.32,.65,.14,.035);
   }
  }
 }
 for(const f of world.floors.filter(f=>f.id.includes('--'))){
   ceilings.push([f.x0,f.x1,f.z0,f.z1,f.y+2.96,f.y+3.12]);
 }
 tiled(ceilings,dark,3.1);
 const archInstances=new T.InstancedMesh(archGeo,archStone,archTransforms.length),dummy=new T.Object3D();
 archTransforms.forEach(({x,y,z,angle},i)=>{dummy.position.set(x,y,z);dummy.rotation.y=angle;dummy.updateMatrix();archInstances.setMatrixAt(i,dummy.matrix);});
 archInstances.instanceMatrix.needsUpdate=true;scene.add(archInstances);
 const flames=new T.InstancedMesh(new T.OctahedronGeometry(.105),flameMat,lamps.length);
 dummy.rotation.y=0;dummy.scale.set(1,1.6,1);
 lamps.forEach((p,i)=>{dummy.position.copy(p);dummy.updateMatrix();flames.setMatrixAt(i,dummy.matrix);});
 flames.instanceMatrix.needsUpdate=true;scene.add(flames);
 for(const [mat,list] of objects){
  const mesh=new T.InstancedMesh(cube,mat,list.length),helper=new T.Object3D();
  list.forEach((p,i)=>{helper.position.set(p.x,p.y,p.z);helper.scale.set(p.w,p.h,p.d);helper.rotation.y=p.angle;helper.updateMatrix();mesh.setMatrixAt(i,helper.matrix);});
  mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);
 }
 const landmarks=style==='abbey'?addAbbeyLandmarks(scene,world):null;
 if(landmarks)lamps.push(landmarks.reliquaryLamp);
 const markerMat=new T.MeshStandardMaterial({color:0xba8c48,emissive:0x714016,emissiveIntensity:.55,metalness:.25,roughness:.42});
 const pointLights=Array.from({length:3},()=>{const light=new T.PointLight(hosp?0xe0cead:0xffa454,0,11,2);scene.add(light);return light;});
 const closest=[],motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 function illuminate(p,now,boost){
  closest.length=0;
  for(const lamp of lamps){
   const {x,y,z}=lamp,d=(x-p.x)**2+(z-p.z)**2+20*(y-p.y-1.65)**2;
   if(d>130)continue;
   closest.push([d,lamp]);
  }
  closest.sort((a,b)=>a[0]-b[0]);
  for(let i=0;i<pointLights.length;i++){
   const light=pointLights[i],lamp=closest[i]?.[1];
   if(!lamp){light.intensity=0;continue;}
   light.position.copy(lamp);
   light.intensity=(28+(motion.matches?0:2.4*Math.sin(now/270+i)+.8*Math.sin(now/106+i*4)))*boost;
  }
 }
 return {gateMeshes,markerMat,illuminate,landmarks};
}
