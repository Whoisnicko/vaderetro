import {test} from 'node:test';
import assert from 'node:assert/strict';
import {abbeyWorld} from '../src/coop/abbey-session.mjs';
import {createRoleSession} from '../src/coop/role-session.mjs';
import {createThreatDirector} from '../src/coop/threat-director.mjs';
import {classSight} from '../src/coop/class-scene.mjs';
const pos=(room,offset=0)=>{const r=abbeyWorld.rooms.get(room);return {id:'p1',role:'inquisitor',online:true,life:'active',x:r.x+offset,y:r.y,z:r.z,area:room};};
function setup(){
 const session=createRoleSession({campaign:true,positions:{entities:{apparition:{x:18,y:-4.2,z:0},devourer:{x:0,y:-4.2,z:0}}}});
 const director=createThreatDirector({world:abbeyWorld,sight:(a,b,locks)=>classSight(a,b,false,abbeyWorld,locks)});
 const act=(p,locked=true)=>{director.advance({now:session.now(),players:[p],locks:{orderSolved:locked},roleSession:session});session.advance(50);};
 return {session,director,act,life:()=>session.snapshot('inquisitor').party.find(p=>p.id==='inquisitor')};
}
test('encounters wait for actual crypt entry and obey telegraph and proximity',()=>{
 const {session,director,act,life}=setup(),p=pos('osario',1);
 act(p,false);assert.equal(director.active,false);
 assert.equal(session.snapshot('inquisitor').visibleEntities.some(e=>e.id==='devourer'),false);
 act(pos('atrio'));assert.equal(director.active,false);
 act(p);assert.equal(director.active,true);assert.equal(director.state().find(e=>e.id==='devourer').mode,'windup');
 for(let i=0;i<13;i++)act(p);
 assert.equal(life().hp,100);
 act(pos('osario',2.3));assert.equal(life().hp,100,'stepping back avoids the hit');
 assert.equal(director.state().find(e=>e.id==='devourer').mode,'recovery');
});
test('physical and spirit attacks do not share damage type',()=>{
 let {director,act,life}=setup();
 for(let i=0;i<15;i++)act(pos('osario',1));
 assert.equal(life().hp,81);assert.equal(life().corruption,0);
 ({director,act,life}=setup());
 for(let i=0;i<21;i++)act(pos('ancla',1));
 assert.equal(life().hp,100);assert.equal(life().corruption,22);
});
test('pursuit uses continuous movement rather than snapping to another room',()=>{
 const {session,act}=setup(),p=pos('ancla',-2);let first=null,last=null,dx=0;
 for(let i=0;i<140;i++){
  act(p);const now=session.enemy('devourer');
  if(!first)first=now;
  if(last){dx=Math.max(dx,Math.hypot(now.x-last.x,now.y-last.y,now.z-last.z));}
  last=now;
 }
 assert.ok(last.x-first.x>8);
 assert.ok(dx<.2);
});
