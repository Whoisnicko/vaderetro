import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hospital} from '../public/holy-order/campaign/hospital-layout.mjs';
import {makeHospitalRecords,solveRecords} from '../public/holy-order/campaign/hospital-records.mjs';
import {compileAbbey} from '../public/holy-order/abbey/geometry.mjs';
import {terminalRoute} from '../public/holy-order/abbey/navigation.mjs';
import {freshPlayer,step} from '../public/holy-order/movement.mjs';
const world=compileAbbey(hospital),open={tunnelUnlocked:true};

function traverse(portal,reverse=false,locks=open){
 const [a,b]=reverse?[portal.b,portal.a]:[portal.a,portal.b];
 const r=world.rooms.get(a),end=world.rooms.get(b);
 const points=world.routes.get(portal.id);
 let p={...freshPlayer(world),x:r.x,y:r.y,z:r.z,area:a};
 for(const dest of reverse?[...points].reverse():points){
  for(let i=0;i<1150;i++){
   const dx=dest.x-p.x,dz=dest.z-p.z;
   if(Math.hypot(dx,dz)<.06)break;
   const n=step(p,{yaw:Math.atan2(-dx,-dz),forward:1},1/60,false,world,locks);
   assert.ok(Math.abs(n.y-p.y)<.13,'physical movement must not jump between floors');p=n;
  }
  assert.ok(Math.hypot(p.x-dest.x,p.z-dest.z)<.08,portal.id+' blocked at '+JSON.stringify({dest,p}));
 }
 assert.equal(p.area,b,portal.id);
 assert.ok(Math.abs(p.y-end.y)<.06,portal.id);
 return p;
}
test('private Hospital blockout fits scope, connects four floors and keeps service shortcut optional',()=>{
 assert.equal(hospital.selectable,false);
 assert.equal(hospital.rooms.length,21);
 assert.equal(hospital.floors.length,4);
 assert.ok(hospital.portals.filter(p=>p.type==='stair').length>=4);
 for(const [i,a] of hospital.rooms.entries()){
  for(const b of hospital.rooms.slice(i+1))if(a.floor===b.floor){
   assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.z-b.z)>=(a.d+b.d)/2,a.id+' overlaps '+b.id);
  }
  assert.ok(terminalRoute(hospital,hospital.spawn.room,a.id),a.id);
 }
 const required=['archivo','botica','enfermeria','aislamiento','morgue'];
 assert.ok(required.every(r=>terminalRoute(hospital,r,hospital.exit)));
 const via=terminalRoute(hospital,'conducto','patio',open);
 assert.deepEqual(via,['conducto','patio']);
 assert.ok(terminalRoute(hospital,'conducto','patio').length>via.length);
});
test('Hospital collision kit traverses every connector and six stairs both ways',()=>{
 const errors=[];
 for(const p of hospital.portals)for(const reverse of [true,false]){
  try{traverse(p,reverse);}catch(e){errors.push(e.message);}
 }
 assert.deepEqual(errors,[]);
 const gate=hospital.portals.find(p=>p.id==='hospital-latch');
 assert.throws(()=>traverse(gate,true,{}),/blocked/, 'closed service stair must block ascent in physical collision');

});
test('fictional Hospital register has one solution across 36 seeds; the first mark determines focus order',()=>{
 const cases=new Set(),firsts=new Set();
 for(let i=0;i<36;i++){
  const a=makeHospitalRecords(i);
  cases.add(JSON.stringify(a.answer));
  firsts.add(a.focusOrder[0]);
  assert.equal(a.focusOrder[0],a.public.focusByMark[a.answer[0].symbol]);
  assert.notEqual(a.focusOrder[0],a.focusOrder[1]);
  assert.equal(a.public.entries.length,2);
  assert.equal(a.public.answer,undefined);
 }
 assert.equal(cases.size,36);assert.equal(firsts.size,2);
 assert.deepEqual(solveRecords([{type:'room',a:'Hoja',room:'Enfermería'},{type:'notRoom',a:'Hoja',room:'Enfermería'}]),[]);
});

test('Hospital prototype objective links investigation, Monja, two ordered foci and evacuation without the shortcut',async()=>{
 const {createHospitalMission}=await import('../public/holy-order/campaign/hospital-mission.mjs');
 const actor=(room,role)=>{const r=world.rooms.get(room);return {area:room,x:r.x,y:r.y,z:r.z,role};};
 for(const seed of [0,9,24]){
  const rec=makeHospitalRecords(seed),mission=createHospitalMission(seed);
  assert.equal(mission.snapshot().read.length,0);
  assert.ok(mission.pressure(actor('morgue','nun'))>0);
  assert.equal(mission.pressure({...actor('morgue','nun'),y:0}),0);
  assert.equal(mission.act(actor('recepcion','occultist'),{type:'register',table:rec.answer}).ok,false);
  for(const id of ['botica','archivo'])assert.equal(mission.act(actor(id,'occultist'),{type:'inspect'}).ok,true);
  assert.equal(mission.act(actor('recepcion','occultist'),{type:'register',table:rec.answer.toReversed()}).ok,false);
  assert.equal(mission.act(actor('recepcion','occultist'),{type:'register',table:rec.answer}).ok,true);
  assert.equal(mission.act(actor('enfermeria','inquisitor'),{type:'stabilize'}).ok,false);
  assert.equal(mission.act(actor('enfermeria','nun'),{type:'stabilize'}).ok,true);
  const [first,second]=rec.focusOrder.map(id=>hospital.focus.find(f=>f.id===id));
  assert.equal(mission.currentRitual(actor(second.room,'priest')),null);
  assert.equal(mission.currentRitual(actor(first.room,'occultist')),null);
  for(const [stage,focus] of [first,second].entries()){
   const priest=actor(focus.room,'priest'),permit=mission.currentRitual(priest);
   assert.deepEqual(permit,{focus:focus.id,stage});
   assert.equal(mission.validatedRitual(priest,permit).ok,true);
   assert.equal(mission.validatedRitual(priest,permit).ok,false);
   assert.equal(mission.pressure(priest),0);
  }
  assert.equal(mission.act(actor('entrada','nun'),{type:'exit'}).ok,true);
  assert.equal(mission.snapshot().phase,'complete');
  assert.equal(mission.snapshot().tunnelUnlocked,false);
 }
});
