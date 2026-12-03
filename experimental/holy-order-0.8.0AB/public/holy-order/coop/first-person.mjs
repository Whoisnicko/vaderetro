import * as T from '../vendor/three.module.js';
import {createOrderModels} from './order-models.mjs';
import {dressAbbey} from '../abbey/art.mjs';
import {body} from '../movement.mjs';
import {furnishMansion} from '../campaign/mansion-art.mjs';
import {furnishHospital} from '../campaign/hospital-art.mjs';
import {abbey} from '../abbey/layout.mjs';

export function createAbbeyFirstPerson(world,{layout=abbey,style='abbey'}={}){
 const hospital=style==='hospital',house=style==='mansion';
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(69,1,.07,72);
 scene.background=new T.Color(hospital?0x182023:house?0x252024:0x151922);scene.fog=new T.FogExp2(scene.background,hospital?.031:.045);
 scene.add(new T.HemisphereLight(0xc4d5ff,0x887467,1.95));
 const moon=new T.DirectionalLight(0xbdcaee,.72);moon.position.set(-4,10,7);scene.add(moon);
 const {gateMeshes,markerMat,illuminate}=dressAbbey(scene,world,{style});
 const furnish=hospital?furnishHospital(scene,world):null;
 if(house)furnishMansion(scene,world);
 const {party,phantom,devourer:beast}=createOrderModels(scene);
 function mesh(g,geometry,mat,x,y,z,sx,sy,sz){
   const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o;
 }
 const seals=new Map();
 for(const id of new Set([...layout.clues.map(c=>c.room),layout.relic,layout.tunnelLever,layout.exit].filter(Boolean))){
   const r=world.rooms.get(id),g=new T.Group();g.position.set(r.x,r.y,r.z);
   mesh(g,new T.OctahedronGeometry(1),markerMat,0,.99,0,.26,.34,.26);
   scene.add(g);seals.set(id,g);
 }
 const cache=mesh(scene,new T.OctahedronGeometry(.18),markerMat,0,0,0,1,1,1);
 const pose=new T.Vector3(),next=new T.Vector3(),motion=window.matchMedia('(prefers-reduced-motion: reduce)');let initialized=false,epoch=null;
 function paint(renderer,s,me,yaw,pitch,w,h,now,dt){
   const animated=motion.matches?0:now;
   if(epoch!==s.epoch){epoch=s.epoch;initialized=false;}
   if(camera.aspect!==w/h){camera.aspect=w/h;camera.updateProjectionMatrix();}
   const previousTone=renderer.toneMapping,previousExposure=renderer.toneMappingExposure;
   renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
   next.set(me.x,me.y+body.eye,me.z);
   if(!initialized||next.distanceToSquared(pose)>5){pose.copy(next);initialized=true;}
   else pose.lerp(next,1-Math.exp(-Math.min(.12,dt)*16));
   camera.position.copy(pose);camera.rotation.set(pitch,yaw,0,'YXZ');
   for(const [lock,obj] of gateMeshes)obj.visible=!s.mission?.[lock];
   if(s.mission)furnish?.(s.mission,animated);
   for(const [id,g] of seals){
     const isClue=layout.clues.some(c=>c.room===id);
     g.visible=id===abbey.relic?s.mission?.phase==='ritual':id===abbey.exit?s.mission?.phase==='extraction':id===abbey.tunnelLever?!!s.mission?.orderSolved&&!s.mission?.tunnelUnlocked:isClue&&s.mission?.phase==='investigation'&&!s.mission.recorded?.includes(id);
     if(house)g.visible=id===layout.exit?s.mission?.phase==='extraction':id===layout.relic?s.mission?.phase==='ritual':id===layout.tunnelLever?!!s.mission?.orderSolved&&!s.mission?.tunnelUnlocked:isClue&&s.mission?.phase==='investigation'&&!s.mission.notes.some(e=>e.room===id);
     if(hospital)g.visible=id===layout.exit?s.mission?.phase==='extraction':isClue&&s.mission?.phase==='investigation'&&!s.mission.read.some(e=>e.room===id);
     g.children[0].rotation.y=animated*.0014;
   }
   const extra=s.mission?.extras?.nearby;
   cache.visible=!!extra;
   if(extra){cache.position.set(extra.x,extra.y+.68+Math.sin(animated*.003)*.07,extra.z);cache.rotation.y=animated*.0014;}
   for(const [role,model] of Object.entries(party)){
     const {g,torso,arms}=model,p=s.players.find(player=>player.role===role);
     const status=s.roles?.party.find(a=>a.id===role);
     g.visible=!!p?.online&&p.id!==me.id;
     if(!g.visible)continue;
     const moved=(g.position.x-p.x)**2+(g.position.z-p.z)**2>.0008;
     if(moved)model.lastMove=now;
     const stride=Math.max(0,1-(now-(model.lastMove??0))/190);
     g.position.set(p.x,p.y,p.z);g.rotation.set(0,p.yaw,status?.life==='down'?-1.17:0);
     torso.rotation.y=motion.matches?0:Math.sin(animated*.002+p.x)*.018;
     arms.forEach((arm,i)=>{arm.rotation.x=motion.matches||status?.life!=='active'?0:Math.sin(animated*.010+i*Math.PI)*.19*stride;});
   }
   for(const [id,figure] of [['apparition',phantom],['devourer',beast]]){
     const p=s.roles?.visibleEntities.find(e=>e.id===id),act=s.threats.find(e=>e.id===id);
     figure.visible=!!p&&p.hp>0&&!!act;
     if(!figure.visible)continue;
     const breath=id==='apparition'?Math.sin(animated*.004)*.105:0;
     figure.position.set(p.x,p.y+breath,p.z);
     const target=s.players.find(x=>x.id===act.target)??me;
     figure.rotation.y=Math.atan2(p.x-target.x,p.z-target.z);
     figure.rotation.x=act.mode==='windup'?.13*Math.sin(animated*.032):0;
     if(id==='devourer')figure.scale.y=act.mode==='windup'?1.055:1;
   }
   illuminate(me,now,1);renderer.render(scene,camera);
   renderer.toneMapping=previousTone;renderer.toneMappingExposure=previousExposure;
 }
 return {paint,reset(){initialized=false;}};
}
