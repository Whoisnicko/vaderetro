import * as T from '../vendor/three.module.js';
import {abbey} from './layout.mjs';

const legend=Object.freeze({
 atrio:['✥','ATRIO'],refugio:['✚','REFUGIO'],claustro:['✠','CLAUSTRO'],patio:['☀','PATIO'],
 nave:['✦','NAVE'],biblioteca:['▤','BIBLIOTECA'],sacristia:['❖','SACRISTÍA'],
});
function painted(w,h,painter){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');painter(g,w,h);const t=new T.CanvasTexture(c);
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function gildedSign(id){
 const [glyph,word]=legend[id];
 return painted(640,144,(g,w,h)=>{
  const wash=g.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#382b24');wash.addColorStop(1,'#191411');
  g.fillStyle=wash;g.fillRect(0,0,w,h);
  g.strokeStyle='#a3895d';g.lineWidth=7;g.strokeRect(8,8,w-16,h-16);
  g.strokeStyle='#6c583b';g.lineWidth=2;g.strokeRect(19,19,w-38,h-38);
  g.fillStyle='#debd82';g.font='60px Georgia';g.fillText(glyph,36,96);
  g.font='bold 54px Georgia';g.textAlign='center';g.fillText(word,w*.55,94,w*.74);
 });
}
function stainedGlass(){
 return painted(256,512,(g,w,h)=>{
  g.clearRect(0,0,w,h);
  const path=new Path2D('M 8 506 L 8 154 Q 7 82 128 8 Q 249 82 248 154 L 248 506 Z');
  g.save();g.clip(path);
  const colors=['#63513e','#937052','#596688','#4b6877','#5b3745','#a28b6e'];
  g.fillStyle='#574f57';g.fillRect(0,0,w,h);
  for(let row=-1;row<11;row++)for(let col=-1;col<6;col++){
   const x=col*51+(row%2?25.5:0),y=row*47;
   const i=((row*13+col*11)%colors.length+colors.length)%colors.length;
   g.fillStyle=colors[i];g.strokeStyle='#25242a';g.lineWidth=3;
   const diamond=new Path2D();diamond.moveTo(x,y-24);diamond.lineTo(x+29,y);diamond.lineTo(x,y+24);diamond.lineTo(x-29,y);diamond.closePath();
   g.fill(diamond);g.stroke(diamond);
  }
  g.strokeStyle='#302a2a';g.lineWidth=4;g.beginPath();g.moveTo(w/2,6);g.lineTo(w/2,507);g.stroke();
  g.restore();g.strokeStyle='#c8b985';g.lineWidth=10;g.stroke(path);
 });
}
function sealTexture(){
 return painted(512,512,(g,w,h)=>{
  const c=w/2;
  g.clearRect(0,0,w,h);
  for(const [r,color,width] of [[218,'#a78b58aa',7],[199,'#6f5a46aa',3],[144,'#ae9365aa',4]]){
   g.beginPath();g.arc(c,c,r,0,Math.PI*2);g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  g.strokeStyle='#806e53aa';g.lineWidth=3;
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;g.beginPath();g.moveTo(c+199*Math.cos(a),c+199*Math.sin(a));g.lineTo(c+218*Math.cos(a),c+218*Math.sin(a));g.stroke();
  }
  g.font='132px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#b29360aa';g.fillText('✠',c,c);
 });
}
function textured(map){return new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,alphaTest:.04,depthWrite:false});}
const box=new T.BoxGeometry(1,1,1);

// The placements only add visible landmarks; movement walls and puzzle ranges
// don't change. The chest stays at the back of the ritual circle.
export function addAbbeyLandmarks(scene,world){
 const bronze=new T.MeshStandardMaterial({color:0x786042,metalness:.69,roughness:.55});
 const iron=new T.MeshStandardMaterial({color:0x3f3731,metalness:.51,roughness:.66});
 const slate=new T.MeshStandardMaterial({color:0x454850,roughness:.94});
 const cloth=new T.MeshStandardMaterial({color:0x614049,roughness:.96});
 const wax=new T.MeshStandardMaterial({color:0xc6ae7e,roughness:.9});
 const glow=new T.MeshBasicMaterial({color:0xffb64e});
 const dotted=new Map(),glass=textured(stainedGlass());
 const plaqueGeo=new T.PlaneGeometry(1.68,.37);
 function geometry(geo,material,x,y,z,sx=1,sy=1,sz=1){
  const obj=new T.Mesh(geo,material);obj.scale.set(sx,sy,sz);obj.position.set(x,y,z);scene.add(obj);return obj;
 }
 const meta=[];
 for(const edge of abbey.portals.filter(p=>p.type==='hall')){
  const a=world.rooms.get(edge.a),b=world.rooms.get(edge.b);
  for(const [from,to] of [[a,b],[b,a]]){
   if(!Object.hasOwn(legend,to.id)||!Object.hasOwn(legend,from.id)||Math.abs(from.y)>0.1)continue;
   const dx=Math.sign(to.x-from.x),dz=Math.sign(to.z-from.z);
   const x=from.x+dx*(from.w/2-.24),z=from.z+dz*(from.d/2-.24),y=from.y+2.53;
   if(!dotted.has(to.id))dotted.set(to.id,new T.MeshStandardMaterial({map:gildedSign(to.id),roughness:.86,emissive:0x362414,emissiveIntensity:.72}));
   const panel=geometry(plaqueGeo,dotted.get(to.id),x,y,z);panel.rotation.y=Math.atan2(-dx,-dz);
   meta.push({from:from.id,to:to.id});
  }
 }
 const nave=world.rooms.get('nave');
 for(const along of [-1,1]){
  const xx=nave.x+nave.w/2-.12,zz=nave.z+along*2.45;
  const panel=geometry(new T.PlaneGeometry(1.12,2.24),glass,xx,nave.y+1.60,zz);panel.rotation.y=-Math.PI/2;
  geometry(box,slate,xx-.085,nave.y+.44,zz,.22,.12,1.22);
 }
 const anchor=world.rooms.get('ancla'),{x,y,z}=anchor;
 const circle=geometry(new T.PlaneGeometry(5.55,5.55),textured(sealTexture()),x,y+.011,z-.81);
 circle.rotation.x=-Math.PI/2;
 const chestZ=z-2.29;
 geometry(box,slate,x,y+.10,chestZ,1.75,.19,.99);
 geometry(box,iron,x,y+.30,chestZ,1.37,.31,.76);
 geometry(box,bronze,x,y+.447,chestZ,1.49,.15,.84);
 const lid=geometry(new T.CylinderGeometry(.43,.43,1.36,8,1,false,0,Math.PI),iron,x,y+.475,chestZ,1,.57,1);
 lid.rotation.z=Math.PI/2;
 for(const side of [-1,1]){
  geometry(box,bronze,x+side*.48,y+.38,chestZ+.386,.094,.26,.034);
  const panel=geometry(box,cloth,x+side*2.74,y+.012,z-.47,.88,.02,2.9);panel.rotation.y=side*.10;
 }
 geometry(box,bronze,x,y+.335,chestZ+.388,.19,.14,.027);
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const px=x+side*(1.25+i*.29),pz=chestZ+.22+i*.35;
  const tall=.13+(i%2)*.09;
  geometry(box,slate,px,y+.037,pz,.16,.07,.16);
  geometry(new T.CylinderGeometry(.042,.045,tall,10),wax,px,y+.073+tall/2,pz);
  geometry(new T.OctahedronGeometry(.034),glow,px,y+.088+tall,pz,.7,1.31,.7);
 }
 return {signs:meta,reliquaryLamp:new T.Vector3(x,y+.88,z-2.54)};
}
