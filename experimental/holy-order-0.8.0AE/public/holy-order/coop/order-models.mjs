import * as T from '../vendor/three.module.js';

const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.84,...extra});
const sphere=new T.SphereGeometry(1,14,10),head=new T.SphereGeometry(1,20,14),box=new T.BoxGeometry(1,1,1);
const ring=new T.TorusGeometry(1,.117,7,22);
const capsule=new T.CapsuleGeometry(1,1,3,9);
const hp=head.attributes.position;
for(let i=0;i<hp.count;i++){
 const x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i);
 const jaw=y<-.18?1-(.15*Math.min(1,(-y-.18)/.65)):1;
 const front=z<-.18?.046*Math.cos(y*5)*(1-Math.abs(x)) :0;
 hp.setXYZ(i,x*jaw,y,z-front);
}
head.computeVertexNormals();

function mesh(target,geometry,mat,x,y,z,sx,sy,sz,ax=0,ay=0,az=0){
 const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);
 o.rotation.set(ax,ay,az,'YXZ');target.add(o);return o;
}
function cloth(profile,width,depth,amplitude=.045){
 const points=profile.map(([radius,y])=>new T.Vector2(radius,y));
 const g=new T.LatheGeometry(points,24),pos=g.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=Math.atan2(x,z);
  const wave=1+Math.cos(a*9+y*.8)*amplitude+Math.sin(a*5-.5)*amplitude*.45;
  pos.setXYZ(i,x*width*wave,y+(y<.22?.024*Math.cos(a*8):0),z*depth*wave);
 }
 pos.needsUpdate=true;g.computeVertexNormals();return g;
}
// Merge each rigid part by material so fine buckles/trim don't add a draw each.
// Limbs remain their own groups for walk and recovery poses.
function mergeRigid(group){
 const byMat=new Map(),v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
 for(const o of [...group.children]){
  if(!o.isMesh)continue;
  o.updateMatrix();const m=o.material;
  if(!byMat.has(m))byMat.set(m,{p:[],n:[],c:[]});
  const out=byMat.get(m),g=o.geometry,p=g.attributes.position,normal=g.attributes.normal;
  nm.getNormalMatrix(o.matrix);
  const count=g.index?.count??p.count;
  for(let k=0;k<count;k++){
   const i=g.index?g.index.getX(k):k;
   v.fromBufferAttribute(p,i).applyMatrix4(o.matrix);n.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize();
   out.p.push(v.x,v.y,v.z);out.n.push(n.x,n.y,n.z);
   const dirty=Math.abs(Math.sin(v.x*23.2+v.y*43.7)*Math.sin(v.z*34.1+v.y*31.3));
   const shade=m.isMeshStandardMaterial?Math.min(1,.80+.10*dirty+.08*Math.max(0,n.y)+.035*Math.cos(v.y*31+v.x*16)) :1;
   out.c.push(shade,shade,shade);
  }
  group.remove(o);
 }
 for(const [mat,data] of byMat){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(data.n,3));
  g.setAttribute('color',new T.Float32BufferAttribute(data.c,3));mat.vertexColors=true;g.computeBoundingSphere();group.add(new T.Mesh(g,mat));
 }
 return group;
}
const robes=[
 ['priest',0x653f45,0x9b7349,0x613829],
 ['inquisitor',0x504c50,0xa29d8d,0x493c35],
 ['occultist',0x415868,0x9a8662,0x3d393e],
 ['nun',0x414952,0xd9cdb3,0x524943],
];
const skin=material(0xa28371),shadeSkin=material(0x654940),dark=material(0x27252a),paper=material(0xc8b58e),stitch=material(0xafa077,{metalness:.26,roughness:.71});
function palette(role,color,trim,leather){
 const g=new T.Group(),torso=new T.Group();g.add(torso);
 const fabric=material(color),seam=material(trim),belt=material(leather),steel=material(trim,{metalness:.4,roughness:.62});
 const p=[ [.26,.13],[.27,.16],[.25,.42],[.22,.73],[.196,.98],[.21,1.12],[.237,1.31],[.198,1.43],[.106,1.49] ];
 if(role==='inquisitor')p.splice(0,3,[.21,.65],[.22,.73],[.22,.87]);
 const base=cloth(p,role==='inquisitor'?1.30:1.13,.75);
 mesh(torso,base,fabric,0,0,0,1,1,1);
 if(role!=='inquisitor'){
  const border=cloth([[.262,.185],[.263,.204]],1.13,.76);
  mesh(torso,border,role==='priest'?seam:belt,0,0,0,1,1,1);
 }
 mesh(torso,sphere,dark,0,1.48,.012,.106,.124,.095);
 mesh(torso,head,skin,0,1.622,-.033,.102,.135,.086);
 mesh(torso,sphere,skin,0,1.615,-.107,.018,.035,.028,.22);
 mesh(torso,sphere,shadeSkin,0,1.567,-.106,.032,.006,.005);
 for(const side of [-1,1]){
  mesh(torso,sphere,shadeSkin,side*.036,1.642,-.113,.027,.013,.007,0,0,-side*.14);
  mesh(torso,sphere,dark,side*.036,1.639,-.119,.017,.004,.004);
 }
 if(role!=='inquisitor'){
  mesh(torso,sphere,fabric,0,1.682,.035,.147,.163,.117);
  mesh(torso,cloth([[.143,1.464],[.167,1.49],[.165,1.525],[.12,1.542]],1,.82,.02),fabric,0,0,0,1,1,1);
  for(const sign of [-1,1])mesh(torso,capsule,role==='nun'?seam:fabric,sign*.112,1.553,-.043,.042,.079,.047,0,0,sign*-.17);
 }else{
  mesh(torso,sphere,steel,0,1.674,.016,.128,.119,.128);
  mesh(torso,box,steel,0,1.649,-.109,.226,.04,.065);
  for(const side of [-1,1])mesh(torso,box,steel,side*.081,1.603,-.101,.049,.086,.043,0,0,side*.11);
  mesh(torso,sphere,belt,0,1.515,-.012,.092,.061,.078);
 }
 const loops=[];
 for(const side of [-1,1]){
  const arm=new T.Group();arm.position.set(side*(role==='inquisitor'?.252:.220),1.305,.014);torso.add(arm);loops.push(arm);
  mesh(arm,sphere,role==='inquisitor'?steel:fabric,0,.016,0,.091,.124,.087);
  mesh(arm,capsule,fabric,side*.022,-.168,.012,.063,.124,.066,0,0,side*-.11);
  mesh(arm,capsule,role==='inquisitor'?steel:fabric,side*.030,-.349,-.032,.054,.088,.053,.14);
  mesh(arm,sphere,skin,side*.035,-.474,-.049,.039,.067,.043,.23);
  if(role==='inquisitor')mesh(arm,ring,seam,side*.030,-.394,-.032,.057,.058,.055,Math.PI/2);
  mergeRigid(arm);
  const foot=role==='inquisitor'?belt:dark;
  mesh(torso,capsule,foot,side*.104,role==='inquisitor'?.426:.174,.012,.069,role==='inquisitor'?.266:.104,.063);
  mesh(torso,sphere,belt,side*.115,.075,-.085,.083,.069,.142);
 }
 mesh(torso,cloth([[.22,.936],[.218,.997]],role==='inquisitor'?1.22:1.08,.80),belt,0,0,0,1,1,1);
 mesh(torso,box,steel,.010,.969,-.183,.062,.051,.019);
 if(role==='inquisitor'||role==='occultist'){
  mesh(torso,box,belt,-.018,1.180,-.153,.055,.420,.025,0,0,-.47);
  mesh(torso,box,stitch,-.065,1.286,-.179,.042,.039,.009,0,0,-.46);
 }
 if(role==='priest'){
  for(const side of [-1,1])mesh(torso,box,seam,side*.080,.977,-.169,.055,.53,.020,0,0,side*.12);
  mesh(torso,box,stitch,0,1.243,-.197,.021,.177,.021);
  mesh(torso,box,stitch,0,1.269,-.197,.096,.025,.022);
 }else if(role==='nun'){
  mesh(torso,sphere,seam,0,1.425,-.055,.139,.036,.11);
  mesh(torso,box,belt,.168,.914,-.144,.16,.179,.094,0,-.22);
  mesh(torso,box,seam,.173,.912,-.197,.019,.077,.012);
  mesh(torso,box,seam,.173,.927,-.197,.063,.018,.012);
 }else if(role==='occultist'){
  mesh(torso,box,belt,.146,1.017,-.172,.161,.232,.085,0,-.17,.20);
  mesh(torso,box,paper,.145,1.017,-.213,.124,.184,.019,0,-.17,.20);
  mesh(torso,box,stitch,-.087,1.208,-.153,.066,.058,.032,0,.1);
 }else{
  mesh(torso,sphere,steel,0,1.241,-.001,.198,.179,.177);
  for(const i of [0,1,2])mesh(torso,box,belt,0,1.17+i*.073,-.179,.265,.024,.025);
 }
 mergeRigid(torso);
 return {g,torso,arms:loops};
}
function foes(){
 const ghost=new T.Group(),thing=new T.Group(),mantle=new T.Group(),fangs=material(0xb6a997),hide=material(0x482f31),deep=material(0x252328);
 const vapor=new T.MeshStandardMaterial({color:0x546680,emissive:0x647a9a,emissiveIntensity:.40,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide});
 const shade=new T.MeshStandardMaterial({color:0x2b394a,emissive:0x355571,emissiveIntensity:.30,transparent:true,opacity:.57,depthWrite:false});
 const pale=new T.MeshBasicMaterial({color:0xb2ccdc});
 const spark=new T.MeshBasicMaterial({color:0xe2834f});ghost.add(mantle);
 mesh(mantle,cloth([[.42,.23],[.34,.39],[.23,.88],[.19,1.22],[.22,1.36],[.12,1.49]],1.35,.65,.15),vapor,0,0,0,1,1,1);
 mesh(mantle,sphere,shade,0,1.61,.012,.164,.217,.175);
 mesh(mantle,sphere,vapor,0,1.61,-.112,.105,.155,.078);
 for(const side of [-1,1]){
  mesh(mantle,capsule,vapor,side*.285,.965,-.008,.053,.25,.06,.1,0,side*.29);
  mesh(mantle,sphere,pale,side*.047,1.625,-.177,.026,.008,.012,0,0,side*.17);
 }
 mesh(thing,sphere,deep,0,1.33,.053,.502,.376,.30,0,.035,-.14);
 for(const [x,y,z,r] of [[-.28,1.51,-.105,.18],[.26,1.47,-.10,.16],[-.17,1.26,-.239,.13],[.20,1.25,-.244,.122]]){
  mesh(thing,sphere,hide,x,y,z,r,.61*r,.32*r,0,0,x*.38);
 }
 mesh(thing,sphere,hide,0,1.13,.029,.379,.420,.281);
 mesh(thing,sphere,deep,0,.81,.031,.300,.21,.235);
 mesh(thing,sphere,hide,0,1.55,-.169,.247,.271,.24);
 mesh(thing,sphere,fangs,0,1.55,-.342,.151,.139,.088);
 mesh(thing,sphere,deep,0,1.463,-.35,.126,.052,.098);
 for(const s of [-1,1]){
  mesh(thing,sphere,spark,s*.072,1.593,-.422,.033,.020,.025);
  mesh(thing,capsule,hide,s*.423,1.01,-.025,.111,.223,.111,.13,0,s*-.26);
  mesh(thing,capsule,deep,s*.488,.715,-.141,.094,.191,.091,.32,0,s*-.16);
  mesh(thing,sphere,hide,s*.49,.474,-.246,.086,.083,.088);
  for(const i of [0,1,2])mesh(thing,capsule,fangs,s*.49+(i-1)*.033,.407,-.271,.017,.047,.016,i*.16,0,s*.37);
  mesh(thing,capsule,hide,s*.179,.462,.023,.113,.232,.123,0,0,s*.09);
  mesh(thing,sphere,deep,s*.181,.148,-.044,.108,.121,.153);
  for(let i=0;i<3;i++)mesh(thing,box,deep,s*(.105+.03*i),1.529+.025*i,-.307,.031,.113,.037,0,0,s*.26);
 }
 mergeRigid(mantle);mergeRigid(thing);
 return {phantom:ghost,devourer:thing};
}
export function createAbbeyApparition(scene){
 const {phantom}=foes();scene.add(phantom);return phantom;
}
export function createOrderModels(scene){
 const party={};
 for(const [role,color,trim,leather] of robes){party[role]=palette(role,color,trim,leather);scene.add(party[role].g);}
 const {phantom,devourer}=foes();scene.add(phantom,devourer);return {party,phantom,devourer};
}
