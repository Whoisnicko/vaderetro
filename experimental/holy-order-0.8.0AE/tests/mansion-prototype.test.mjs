import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mansion} from '../public/holy-order/campaign/mansion-layout.mjs';
import {createMansionLocks} from '../public/holy-order/campaign/mansion-locks.mjs';
import {createMansionMission} from '../public/holy-order/campaign/mansion-mission.mjs';
import {makeMansionPuzzle,solveMansionMarks} from '../public/holy-order/campaign/mansion-puzzle.mjs';
import {compileAbbey} from '../public/holy-order/abbey/geometry.mjs';
import {terminalRoute} from '../public/holy-order/abbey/navigation.mjs';
import {freshPlayer,step} from '../public/holy-order/movement.mjs';
const world=compileAbbey(mansion);
const complete={westOpen:true,eastOpen:true,orderSolved:true,tunnelUnlocked:true};
const actor=(id,role='occultist')=>{const r=world.rooms.get(id);return {...freshPlayer(world),area:id,x:r.x,y:r.y,z:r.z,role};};

function traverse(edge,reversed,locks=complete){
 const [from,to]=reversed?[edge.b,edge.a]:[edge.a,edge.b],points=world.routes.get(edge.id);
 let p=actor(from);
 for(const stop of reversed?[...points].reverse():points){
  for(let i=0;i<1200;i++){
   const dx=stop.x-p.x,dz=stop.z-p.z;if(Math.hypot(dx,dz)<.065)break;
   const next=step(p,{yaw:Math.atan2(-dx,-dz),forward:1},1/60,false,world,locks);
   assert.ok(Math.abs(next.y-p.y)<.13);p=next;
  }
  assert.ok(Math.hypot(stop.x-p.x,stop.z-p.z)<.08,'blocked '+JSON.stringify({edge:edge.id,stop,p}));
 }
 assert.equal(p.area,to);assert.ok(Math.abs(p.y-world.rooms.get(to).y)<.06);
}

test('Mansion blockout: 22 rooms, six physical stairs and open routes in both door configurations',()=>{
 assert.equal(mansion.rooms.length,22);assert.equal(mansion.floors.length,4);assert.equal(mansion.selectable,false);
 const failures=[];
 for(const p of mansion.portals)for(const reverse of [true,false]){
  try{traverse(p,reverse);}catch(e){failures.push(e.message);}
 }
 assert.deepEqual(failures,[]);
 assert.equal(world.ramps.length,6);
 for(const state of [{westOpen:true},{eastOpen:true},{westOpen:true,eastOpen:true},{}]){
  for(const item of mansion.clues)assert.ok(terminalRoute(mansion,mansion.spawn.room,item.room,state));
  assert.equal(terminalRoute(mansion,mansion.spawn.room,mansion.relic,state),null);
  assert.ok(terminalRoute(mansion,mansion.relic,mansion.exit,{...state,orderSolved:true}));
 }
 for(const gate of world.gates.filter(g=>['westOpen','eastOpen'].includes(g.requires))){
  const edge=mansion.portals.find(p=>p.id===gate.id);
  assert.throws(()=>traverse(edge,false,{...complete,[gate.requires]:false}),/blocked/);
 }
});
test('Mansion doors open the new route before closing and defer for standing, fallen or pursuing bodies',()=>{
 const d=createMansionLocks(world),gate=world.gates.find(g=>g.requires==='westOpen'),b=gate.box;
 const crossing={x:(b[0]+b[1])/2,y:b[4],z:(b[2]+b[3])/2,life:'down'};
 assert.equal(d.request('east',10),true);
 assert.equal(d.snapshot().eastOpen,true);assert.equal(d.snapshot().westOpen,true);
 assert.equal(d.advance(2000,[]),false);
 assert.equal(d.advance(3000,[crossing]),false);
 assert.equal(d.snapshot().westOpen,true);
 assert.equal(d.advance(3100,[{...crossing,y:4.2}]),true,'other floors do not block the change');
 assert.equal(d.snapshot().westOpen,false);assert.equal(d.snapshot().eastOpen,true);
});
test('Mansion seed has unique heraldry and the anchor cannot advance from other rooms or skip a stage',()=>{
 const seen=new Set();
 for(let seed=0;seed<6;seed++){
  const m=createMansionMission(world,seed),{order:[a,b,c]}=makeMansionPuzzle(seed);
  seen.add(a+b+c);
  assert.equal(m.snapshot().order,undefined);assert.equal(m.snapshot().notes.length,0);
  assert.deepEqual(solveMansionMarks([{kind:'precede',a,b},{kind:'precede',a:b,b:c}]),[[a,b,c]]);
  for(const {room} of mansion.clues)assert.equal(m.act(actor(room),{type:'inspect'}).ok,true);
  assert.equal(m.act(actor('galeria'),{type:'arrange',order:[c,b,a]}).code,'mark_order_wrong');
  assert.equal(m.act(actor('galeria'),{type:'arrange',order:[a,b,c]},5000).ok,true);
  assert.equal(m.ritualSlot(actor('camara')),null);
  assert.equal(m.validatedRitual(actor('camara','priest'),2).ok,false);
  for(let i=0;i<3;i++)assert.equal(m.validatedRitual(actor('camara','priest'),i).ok,true);
  assert.equal(m.act(actor('vestibulo','nun'),{type:'exit'}).ok,true);
 }
 assert.equal(seen.size,6);
});
