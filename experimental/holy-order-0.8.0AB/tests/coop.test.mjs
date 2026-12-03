import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {setTimeout as pause} from 'node:timers/promises';
import WebSocket from 'ws';
import {launch} from '../src/coop/server.mjs';
import {makeRooms} from '../src/coop/room.mjs';
import {validate,ROLES,VERSION} from '../public/holy-order/coop/protocol.mjs';

const pack=msg=>({v:VERSION,...msg});
test('validate the supported protocol boundary without coercion',()=>{
  assert.equal(validate(null).error,'malformed');
  assert.equal(validate({v:0,type:'ready',ready:true}).error,'version');
  for(const side of [NaN,Infinity,2,'1']) assert.equal(validate(pack({type:'input',seq:1,side,forward:1,yaw:0,run:false})).error,'malformed');
  assert.equal(validate(pack({type:'ready',ready:true,ignored:1})).error,'malformed');
  assert.deepEqual(validate(pack({type:'create',name:' Nicolás ',role:'priest'})).value,pack({type:'create',name:'Nicolás',role:'priest'}));
});
function fake(){
  return {readyState:1,bufferedAmount:0,buffer:[],send(raw){this.buffer.push(JSON.parse(raw));},close(){this.readyState=3;},last(type){return this.buffer.findLast(m=>m.type===type);}};
}
test('fixed movement, door distance, idle input and graceful role timeout',()=>{
  let now=10_000;const r=makeRooms({now:()=>now,reserveMs:800});
  const ss=ROLES.map(fake);
  r.receive(ss[0],{type:'create',name:'Host',role:'priest'});
  const code=ss[0].last('welcome').state.code;
  ss.slice(1).forEach((s,i)=>r.receive(s,{type:'join',code,role:ROLES[i+1],name:'Player '+i}));
  for(const s of ss)r.receive(s,{type:'ready',ready:true});r.receive(ss[0],{type:'start'});
  const priest=()=>ss[0].last('snapshot').players.find(p=>p.role==='priest');
  const before={...priest()};
  r.receive(ss[0],{type:'door',seq:0}); assert.equal(ss[0].last('snapshot').door,true);
  for(let i=0;i<24;i++){
    r.receive(ss[0],{type:'input',seq:i,side:0,forward:1,yaw:0,run:false});now+=50;r.tick();
  }
  assert.ok(priest().z<before.z-2);assert.equal(priest().ack,23);
  for(let i=0;i<20;i++){now+=50;r.tick();}
  const rest=priest().z;for(let i=0;i<20;i++){now+=50;r.tick();}
  assert.equal(priest().z,rest);
  assert.equal(ss[0].last('snapshot').tick,64);
  r.receive(ss[0],{type:'door',seq:1});assert.equal(ss[0].last('snapshot').door,true);
  r.disconnect(ss[3]);assert.equal(ss[0].last('snapshot').players.find(p=>p.role==='nun').online,false);
  now+=800;r.tick();assert.equal(ss[0].last('snapshot').phase,'results');assert.equal(ss[0].last('snapshot').reason,'role_timeout');
  assert.equal(ss[0].last('snapshot').elapsedMs,now-10_000);
});
async function client(port){
  const origin='http://127.0.0.1:'+port,ws=new WebSocket('ws://127.0.0.1:'+port+'/holy-order/coop/socket',{origin});
  const buffer=[];let notify=new Set();ws.on('message',raw=>{buffer.push(JSON.parse(raw));for(const f of notify)f();});
  await once(ws,'open');
  return {
    ws, send:x=>ws.send(JSON.stringify(pack(x))),
    take(predicate,ms=4500){return new Promise((resolve,reject)=>{
      const finish=()=>{const i=buffer.findIndex(predicate);if(i<0)return;clearTimeout(timer);notify.delete(finish);resolve(buffer.splice(i,1)[0]);};
      const timer=setTimeout(()=>{notify.delete(finish);reject(Error('Message timeout: '+JSON.stringify(buffer.slice(-4))));},ms);
      notify.add(finish);finish();
    });},
  };
}
test('reservation resumes one ms before the limit, but not at the limit, even before a tick',()=>{
  let now=10_000;const r=makeRooms({now:()=>now,reserveMs:800});
  const a=fake(),b=fake(),c=fake();
  r.receive(a,{type:'create',name:'Priest',role:'priest'});
  const w=a.last('welcome'),code=w.state.code;
  r.disconnect(a);
  now+=799;
  r.receive(b,{type:'resume',code,token:w.token});
  const continued=b.last('welcome');
  assert.equal(continued.id,w.id);
  assert.equal(continued.state.epoch,w.state.epoch);
  assert.notEqual(continued.token,w.token);
  r.disconnect(b);
  now+=800;
  r.receive(c,{type:'resume',code,token:continued.token});
  assert.equal(c.last('error').code,'cannot_resume');
  assert.equal(c.last('welcome'),undefined);
  r.tick();
  assert.equal(r.roomCount(),0);
});

test('local CLI signals restart to its WebSocket clients, and a fresh process cannot resume an old room',{timeout:12_000},async t=>{
  const child=spawn(process.execPath,['src/coop/server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
  t.after(()=>{if(child.exitCode===null)child.kill('SIGKILL');});
  const exit=once(child,'exit');
  const rl=createInterface({input:child.stdout});
  t.after(()=>rl.close());
  const line=await Promise.race([once(rl,'line').then(([s])=>s),exit.then(([code])=>{throw Error('CLI exited with '+code);})]);
  const port=Number(new URL(line.slice(line.indexOf('http://'))).port);
  const a=await client(port);
  a.send({type:'create',name:'Priest',role:'priest'});
  const w=await a.take(m=>m.type==='welcome');
  const seenClose=once(a.ws,'close');
  child.kill('SIGTERM');
  const [code,reason]=await seenClose;
  assert.equal(code,1012);
  assert.equal(String(reason),'local server restart');
  assert.deepEqual(await exit,[0,null]);
  const restarted=await launch({port});t.after(()=>restarted.close());
  const b=await client(port);
  b.send({type:'resume',code:w.state.code,token:w.token});
  assert.equal((await b.take(m=>m.type==='error')).code,'cannot_resume');
  b.send({type:'create',name:'Priest',role:'priest'});
  assert.notEqual((await b.take(m=>m.type==='welcome')).state.epoch,w.state.epoch);
});

test('four distinct WebSocket clients start together and reconnect without duplicating a role',async t=>{
  const server=await launch({port:0});t.after(()=>server.close());
  const [p,a,b,c]=await Promise.all(ROLES.map(()=>client(server.port)));
  const waiting=(cl,ty)=>cl.take(m=>m.type===ty);
  p.send({type:'create',role:'priest',name:'Priest'});
  const owner=await waiting(p,'welcome');const code=owner.state.code;
  a.send({type:'join',role:'inquisitor',code,name:'Hunter'});
  b.send({type:'join',role:'priest',code,name:'Scholar'});
  assert.equal((await waiting(b,'error')).code,'role_taken');
  b.send({type:'join',role:'occultist',code,name:'Scholar'});
  c.send({type:'join',role:'nun',code,name:'Sister'});
  const [, ,sis]=await Promise.all([waiting(a,'welcome'),waiting(b,'welcome'),waiting(c,'welcome')]);
  p.send({type:'start'});assert.equal((await waiting(p,'error')).code,'four_roles_required');
  for(const cl of [p,a,b,c]) cl.send({type:'ready',ready:true});
  await p.take(m=>m.type==='snapshot'&&m.players.length===4&&m.players.every(v=>v.ready));
  p.send({type:'start'});
  const snap=await c.take(m=>m.type==='snapshot'&&m.phase==='playing');
  assert.equal(snap.players.length,4);
  p.send({type:'door',seq:0});
  await a.take(m=>m.type==='snapshot'&&m.door);
  p.send({type:'input',seq:8,side:0,forward:1,yaw:0,run:false});
  const moved=await b.take(m=>m.type==='snapshot'&&m.players.find(v=>v.id===owner.id).ack===8);
  assert.ok(moved.players.find(v=>v.id===owner.id).z<7);
  const ended=once(c.ws,'close');c.ws.close();await ended;
  await p.take(m=>m.type==='snapshot'&&m.players.some(v=>v.id===sis.id&&!v.online));
  const again=await client(server.port);again.send({type:'resume',code,token:sis.token});
  const resumed=await waiting(again,'welcome');assert.equal(resumed.id,sis.id);assert.notEqual(resumed.token,sis.token);
  assert.equal(resumed.state.epoch,snap.epoch);assert.equal(resumed.state.players.length,4);
  const stranger=await client(server.port);stranger.send({type:'resume',code,token:sis.token});
  assert.equal((await waiting(stranger,'error')).code,'cannot_resume');
});

test('Abadía: a held player input has no effect until sent, then all peers see the same movement',{timeout:10_000},async t=>{
  const server=await launch({port:0});t.after(()=>server.close());
  const peers=await Promise.all(ROLES.map(()=>client(server.port)));
  const host=peers[0];
  const take=(peer,type,match=()=>true)=>peer.take(m=>m.type===type&&match(m));
  host.send({type:'create',map:'abbey',name:'Priest',role:'priest'});
  const owner=await take(host,'welcome');
  peers.slice(1).forEach((peer,i)=>peer.send({type:'join',code:owner.state.code,name:ROLES[i+1],role:ROLES[i+1]}));
  await Promise.all(peers.slice(1).map(peer=>take(peer,'welcome')));
  for(const peer of peers)peer.send({type:'ready',ready:true});
  await take(host,'snapshot',m=>m.players.length===4&&m.players.every(p=>p.ready));
  host.send({type:'start'});
  const started=await take(host,'snapshot',m=>m.phase==='playing');
  const body=m=>m.players.find(p=>p.id===owner.id);
  const seq=0,action={type:'input',seq,side:0,forward:1,yaw:0,run:false};
  const heldAt=performance.now();
  await pause(220);
  // The game tick continues during the client-side stall. Wait for a newer
  // idle snapshot on every connection before letting the command reach it.
  const held=await Promise.all(peers.map(peer=>take(peer,'snapshot',m=>m.tick>=started.tick+2)));
  for(const m of held){
    assert.equal(m.epoch,started.epoch);
    assert.deepEqual(body(m),body(started));
    assert.ok(body(m).ack<seq);
  }
  assert.ok(performance.now()-heldAt>=200);
  host.send(action);
  const advanced=await Promise.all(peers.map(peer=>take(peer,'snapshot',m=>body(m)?.ack===seq)));
  for(const m of advanced){
    assert.equal(m.epoch,started.epoch);
    assert.equal(m.tick,advanced[0].tick);
    assert.deepEqual(body(m),body(advanced[0]));
    assert.ok(Math.hypot(body(m).z-body(started).z,body(m).x-body(started).x)>.04);
  }
  // Stop normally and verify that the final authoritative position stabilizes.
  host.send({...action,seq:seq+1,forward:0});
  const stopped=await take(host,'snapshot',m=>body(m)?.ack===seq+1);
  const still=await take(host,'snapshot',m=>m.tick>=stopped.tick+3);
  assert.deepEqual(body(still),body(stopped));
});

test('class rooms route authorized roles then share discovered clues but not solution',()=>{
  let now=40_000;const r=makeRooms({now:()=>now}),ss=ROLES.map(fake);
  r.receive(ss[0],{type:'create',name:'Priest',role:'priest'});
  const code=ss[0].last('welcome').state.code;
  ss.slice(1).forEach((s,i)=>r.receive(s,{type:'join',code,role:ROLES[i+1],name:'Player '+i}));
  ss.forEach(s=>r.receive(s,{type:'ready',ready:true}));r.receive(ss[0],{type:'start'});
  const own=index=>ss[index].last('snapshot').roles;
  const ability=(i,seq,type,target)=>r.receive(ss[i],{type:'roleAction',seq,action:{type,target}});
  assert.equal(own(0).visibleEntities.some(e=>e.id==='tablet'),false);
  assert.equal(own(2).visibleEntities.some(e=>e.id==='tablet'),true);
  assert.equal(own(2).journal.order,undefined);
  ability(1,0,'shoot','devourer');
  assert.equal(own(1).self.bolts,11);
  assert.equal(own(1).visibleEntities.find(e=>e.id==='devourer').hp,68,'closed door blocks damage');
  r.receive(ss[0],{type:'door',seq:0});
  assert.equal(ss[0].last('snapshot').door,true);
  for(let i=0;i<43;i++){
    const data=i<18?{side:0,forward:1}:i<33?{side:-1,forward:0}:{side:0,forward:0};
    r.receive(ss[2],{type:'input',seq:i,...data,yaw:0,run:false});now+=50;r.tick();
  }
  ability(2,0,'inspect','tablet');
  assert.equal(ss[2].last('actionStatus').code,'inspecting');
  for(let i=0;i<14;i++){now+=50;r.tick();}
  assert.equal(own(0).journal.clues.length,3);
  assert.equal(own(0).journal.order,undefined);
  assert.equal(own(0).self.role,'priest');
  assert.equal(own(2).self.role,'occultist');
  now+=200;
  r.receive(ss[0],{type:'roleAction',seq:0,action:{type:'castResult',id:1,phrase:'away',accepted:true}});
  assert.equal(ss[0].last('actionStatus').code,'invalid_intent');
});

test('Abbey is selectable in the room, starts at atrium and serves progress per socket',()=>{
 let now=80_000;const r=makeRooms({now:()=>now}),ss=ROLES.map(fake);
 r.receive(ss[0],{type:'create',name:'Priest',role:'priest',map:'abbey'});
 const code=ss[0].last('welcome').state.code;
 assert.equal(ss[0].last('welcome').state.map,'abbey');
 ss.slice(1).forEach((s,i)=>r.receive(s,{type:'join',code,role:ROLES[i+1],name:'Player '+i}));
 ss.forEach(s=>r.receive(s,{type:'ready',ready:true}));r.receive(ss[0],{type:'start'});
 const map=()=>ss[0].last('snapshot');
 assert.ok(map().players.every(p=>p.area==='atrio'&&p.y===0));
 assert.equal(map().mission.phase,'investigation');
 const send=(player,seq,action)=>r.receive(player,{type:'missionAction',seq,action});
 send(ss[0],0,{type:'inspect'});
 assert.equal(ss[0].last('missionStatus').code,'wrong_role');
 send(ss[2],0,{type:'inspect'});
 assert.equal(ss[2].last('missionStatus').ok,false);
 for(let i=0;i<186;i++){
   r.receive(ss[2],{type:'input',seq:i,side:0,forward:1,yaw:0,run:false});now+=50;r.tick();
 }
 const scout=map().players.find(p=>p.role==='occultist');
 assert.equal(scout.area,'biblioteca');
 assert.ok(Math.abs(scout.z+14)<1);
 send(ss[2],1,{type:'inspect'});assert.equal(ss[2].last('missionStatus').ok,true);
 assert.equal(map().mission.clues.length,1);assert.equal(map().mission.order,undefined);
});

test('Abbey full run: four simulated slots, physical stairs, shared clues, ritual envelope and extraction',async()=>{
 const {abbey}=await import('../public/holy-order/abbey/layout.mjs');
 const {terminalRoute}=await import('../public/holy-order/abbey/navigation.mjs');
 const {abbeyWorld}=await import('../src/coop/abbey-session.mjs');
 const {classSight}=await import('../src/coop/class-scene.mjs');
 let now=120_000;
 const room=makeRooms({now:()=>now,voiceEnabled:true}),ss=ROLES.map(fake);
 const receive=(i,x)=>{const result=validate(pack(x));assert.ok(result.value,JSON.stringify(result));room.receive(ss[i],result.value);};
 receive(0,{type:'create',map:'abbey',name:'Priest',role:ROLES[0]});
 const code=ss[0].last('welcome').state.code;
 for(let i=1;i<4;i++)receive(i,{type:'join',name:ROLES[i],role:ROLES[i],code});
 for(let i=0;i<4;i++)receive(i,{type:'ready',ready:true});
 receive(0,{type:'start'});
 const snap=()=>ss[0].last('snapshot'),p=i=>snap().players.find(q=>q.role===ROLES[i]);
 let attackSeq=0,attackAt=0;
 const fight=()=>{
  const snapHunter=ss[1].last('snapshot'),from=p(1),enemy=snapHunter?.roles.visibleEntities.find(e=>e.id==='devourer'&&e.hp>0);
  if(!enemy||!from||Math.hypot(enemy.x-from.x,enemy.y-from.y,enemy.z-from.z)>5.2||!classSight(from,enemy,false,abbeyWorld,snap().mission))return false;
  if(now>=attackAt){
   const self=snapHunter.roles.self;
   if(!self.channel){
    const action=self.loaded?{type:'shoot',target:'devourer'}:{type:'reload'};
    receive(1,{type:'roleAction',seq:attackSeq++,action});attackAt=now+180;
   }
  }
  return true;
 };
 let tryRepel=false,repelledAt=null;
 const defend=()=>{
  if(!tryRepel||repelledAt!==null)return;
  const spirit=snap().roles.visibleEntities.find(e=>e.id==='apparition'&&e.hp>0),from=p(0);
  if(!spirit||!from||Math.hypot(spirit.x-from.x,spirit.y-from.y,spirit.z-from.z)>4.5||!classSight(from,spirit,false,abbeyWorld,snap().mission))return;
  receive(0,{type:'ritualBegin',purpose:'repel'});
  const offer=ss[0].last('ritualStatus').offer;
  assert.equal(offer?.purpose,'repel');
  receive(0,{type:'ritualResult',id:offer.id,phrase:offer.phrase.id,accepted:true});
  assert.equal(ss[0].last('ritualStatus').code,'ritual_repelled');
  assert.equal(snap().mission.seal,0,'defensive repulsion is not an anchor seal');
  assert.ok(snap().roles.visibleEntities.find(e=>e.id==='apparition').repelledUntil>snap().roles.now);
  repelledAt=now;
 };
 const input=[0,0,0,0],mseq=[0,0,0,0],tick=(n=2)=>{
   for(let t=0;t<n;t++){fight();defend();now+=50;room.tick();}
   for(const s of ss)if(s.buffer.length>60)s.buffer.splice(0,s.buffer.length-60);
 };
 function steer(i,dest){
  let n=0;
  for(;n<425;n++){
   const a=p(i),d=Math.hypot(a.x-dest.x,a.z-dest.z);
   if(d<.07){assert.ok(Math.abs(a.y-dest.y)<.17,JSON.stringify({a,dest}));return;}
   const yaw=Math.atan2(a.x-dest.x,a.z-dest.z);
   const turn=yaw-a.yaw,error=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)));
   receive(i,{type:'input',seq:input[i]++,side:0,forward:error>.24||(i===1&&fight())?0:Math.min(1,d/.34),yaw,run:false});tick();
  }
  assert.fail(JSON.stringify({dest,current:p(i),map:snap().mission,party:snap().roles.party}));
 }
 function travel(i,to){
  let at=p(i).area;
  const route=terminalRoute(abbey,at,to,snap().mission);
  assert.ok(route,at+' → '+to);
  for(const step of route.slice(1)){
   const edge=abbey.portals.find(e=>e.a===at&&e.b===step||e.a===step&&e.b===at);
   const pts=abbeyWorld.routes.get(edge.id);
   const points=edge.a===at?pts:[...pts].reverse();
   for(const pt of points)steer(i,pt);
   at=step;
  }
  assert.equal(p(i).area,to);
  receive(i,{type:'input',seq:input[i]++,side:0,forward:0,yaw:p(i).yaw,run:false});tick();
 }
 const action=(i,cmd)=>{
  receive(i,{type:'missionAction',seq:mseq[i]++,action:cmd});
  return ss[i].last('missionStatus');
 };
 for(const clue of abbey.clues){
  travel(2,clue.room);assert.equal(action(2,{type:'inspect'}).ok,true,clue.room);
 }
 const shared=snap().mission.clues;
 assert.equal(shared.length,3);
 for(const s of ss)assert.deepEqual(s.last('snapshot').mission.clues,shared);
 const order=shared[0].slice(0,-1).split(' precede a ');
 order.push(shared[1].slice(0,-1).split(' precede a ')[1]);
 travel(2,'biblioteca');
 const record=ss[2].last('snapshot').mission.extras.nearby;
 assert.equal(record.id,'journal');
 assert.equal(ss[0].last('snapshot').mission.extras.nearby,null);
 assert.equal(action(2,{type:'extra'}).code,'extra_too_far');
 steer(2,record);tick(5);
 assert.equal(action(2,{type:'extra'}).ok,true);
 assert.equal(action(2,{type:'extra'}).code,'slow_down');
 assert.equal(snap().mission.extras.found.length,1);
 steer(2,abbeyWorld.rooms.get('biblioteca'));tick(5);
 assert.equal(action(2,{type:'solve',order:[...order].reverse()}).ok,false);
 assert.equal(snap().mission.orderSolved,false);tick(6);
 assert.equal(action(2,{type:'solve',order}).ok,true);
 assert.equal(snap().mission.phase,'ritual');
 assert.deepEqual(snap().threats,[]);
 receive(0,{type:'ritualBegin'});assert.equal(ss[0].last('ritualStatus').code,'ritual_unavailable');
 receive(0,{type:'ritualBegin',purpose:'repel'});assert.equal(ss[0].last('ritualStatus').code,'ritual_unavailable');
 travel(1,'osario');
 receive(1,{type:'ritualBegin',purpose:'repel'});assert.equal(ss[1].last('ritualStatus').code,'ritual_unavailable');
 tryRepel=true;travel(0,'ancla');
 assert.ok(repelledAt!==null,'priest repels the apparition during actual approach');
 assert.ok(snap().threats.some(e=>e.id==='devourer'));
 tick(28);
 for(let stage=0;stage<3;stage++){
  receive(0,{type:'ritualBegin'});
  const offer=ss[0].last('ritualStatus').offer;
  assert.ok(offer,JSON.stringify(snap().roles.party));assert.equal(offer.stage,stage);
  const fixture={type:'ritualResult',id:offer.id,phrase:offer.phrase.id,accepted:true};
  receive(1,fixture);assert.equal(ss[1].last('ritualStatus').code,'unknown_attempt');
  // Deterministic verdict fixture, not microphone or recognition evidence.
  receive(0,fixture);assert.equal(ss[0].last('ritualStatus').code,'ritual_applied');
  receive(0,fixture);assert.equal(ss[0].last('ritualStatus').code,'unknown_attempt');
  if(stage<2)tick(28);
 }
 for(const s of ss)assert.equal(s.last('snapshot').mission.phase,'extraction');
 assert.equal(snap().threats.find(x=>x.id==='apparition').mode,'banished');
 assert.equal(snap().roles.visibleEntities.find(x=>x.id==='apparition').hp,0);
 assert.equal(action(3,{type:'exit'}).code,'team_not_ready');
 travel(2,'atrio');travel(0,'atrio');travel(1,'atrio');
 assert.equal(snap().mission.evacuation.safe,4);
 assert.equal(action(3,{type:'exit'}).ok,true);
 for(const s of ss){
  const end=s.last('snapshot');assert.equal(end.phase,'results');assert.equal(end.reason,'extracted');
  assert.equal(end.mission.seal,3);
 }
});

for(const seed of [0,12])test('Hospital co-op is opt-in and extracts all live roles for focus order '+seed,async()=>{
 const {hospital}=await import('../public/holy-order/campaign/hospital-layout.mjs');
 const {makeHospitalRecords}=await import('../public/holy-order/campaign/hospital-records.mjs');
 const {terminalRoute}=await import('../public/holy-order/abbey/navigation.mjs');
 const {hospitalWorld:world}=await import('../src/coop/hospital-session.mjs');
 const {classSight}=await import('../src/coop/class-scene.mjs');
 const disabled=makeRooms(),check=fake();
 disabled.receive(check,pack({type:'create',map:'hospital',name:'Prueba',role:'priest'}));
 assert.equal(check.last('error').code,'map_disabled');

 let now=20_000;
 const r=makeRooms({now:()=>now,hospitalEnabled:true,voiceEnabled:true,seedFor:()=>seed}),ss=ROLES.map(fake);
 const send=(i,m)=>{const result=validate(pack(m));assert.ok(result.value,JSON.stringify(result));r.receive(ss[i],result.value);};
 send(0,{type:'create',map:'hospital',name:'Priest',role:ROLES[0]});
 const code=ss[0].last('welcome').state.code;
 for(let i=1;i<4;i++)send(i,{type:'join',code,name:ROLES[i],role:ROLES[i]});
 for(let i=0;i<4;i++)send(i,{type:'ready',ready:true});
 send(0,{type:'start'});
 const snap=()=>ss[0].last('snapshot'),pos=i=>snap().players.find(p=>p.role===ROLES[i]);
 assert.ok(snap().players.every(p=>p.area==='entrada'));
 const input=[0,0,0,0],mission=[0,0,0,0];
 let attackAt=0,attackSeq=0;
 function cover(){
  const hunter=ss[1].last('snapshot'),me=pos(1),e=hunter.roles.visibleEntities.find(e=>e.id==='devourer'&&e.hp>0);
  if(!e||Math.hypot(e.x-me.x,e.y-me.y,e.z-me.z)>8.5||!classSight(me,e,false,world,snap().mission))return false;
  if(now>=attackAt&&!hunter.roles.self.channel){
   send(1,{type:'roleAction',seq:attackSeq++,action:hunter.roles.self.loaded?{type:'shoot',target:'devourer'}:{type:'reload'}});
   attackAt=now+180;
  }return true;
 }
 function tick(n=2){
  for(let j=0;j<n;j++){cover();now+=50;r.tick();}
  for(const s of ss)if(s.buffer.length>72)s.buffer.splice(0,s.buffer.length-72);
 }
 function walk(i,dest){
  for(let j=0;j<440;j++){
   const p=pos(i),dx=p.x-dest.x,dz=p.z-dest.z,d=Math.hypot(dx,dz);
   if(d<.075){assert.ok(Math.abs(p.y-dest.y)<.19);return;}
   const yaw=Math.atan2(dx,dz),turn=yaw-p.yaw,err=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)));
   send(i,{type:'input',seq:input[i]++,side:0,forward:err>.245||i===1&&cover()?0:Math.min(1,d/.34),yaw,run:false});tick();
  }
  assert.fail(JSON.stringify({dest,i,body:pos(i),party:snap().roles.party,targets:snap().roles.visibleEntities,mission:snap().mission}));
 }
 function travel(i,to){
  let at=pos(i).area;
  const route=terminalRoute(hospital,at,to,snap().mission);
  assert.ok(route,at+' → '+to);
  for(const b of route.slice(1)){
   const edge=hospital.portals.find(e=>e.a===at&&e.b===b||e.b===at&&e.a===b),pts=world.routes.get(edge.id);
   for(const dest of edge.a===at?pts:[...pts].reverse())walk(i,dest);
   at=b;
  }
  assert.equal(pos(i).area,to);
  send(i,{type:'input',seq:input[i]++,side:0,forward:0,yaw:pos(i).yaw,run:false});tick();
 }
 function action(i,command){
  send(i,{type:'missionAction',seq:mission[i]++,action:command});return ss[i].last('missionStatus');
 }
 assert.equal(action(0,{type:'inspect'}).ok,false);
 travel(2,'botica');assert.equal(action(2,{type:'inspect'}).ok,true);
 travel(2,'archivo');assert.equal(action(2,{type:'inspect'}).ok,true);
 assert.equal(snap().mission.answer,undefined);
 const clue=JSON.stringify(snap().mission.read.toSorted((a,b)=>a.room.localeCompare(b.room)));
 const matching=Array.from({length:36},(_,i)=>makeHospitalRecords(i))
   .filter(c=>JSON.stringify(c.public.entries.toSorted((a,b)=>a.room.localeCompare(b.room)))===clue);
 assert.equal(matching.length,1);
 assert.deepEqual(matching[0].focusOrder,seed===0?['ward','vault']:['vault','ward']);
 const table=matching[0].answer;
 for(const s of ss)assert.equal(s.last('snapshot').mission.read.length,2);
 travel(2,'recepcion');assert.equal(action(2,{type:'register',table:table.toReversed()}).ok,false);
 tick(7);assert.equal(action(2,{type:'register',table}).ok,true);
 travel(2,'entrada');
 travel(3,'enfermeria');assert.equal(action(3,{type:'stabilize'}).ok,true);
 assert.equal(snap().mission.phase,'cleansing');
 travel(3,'entrada');
 send(0,{type:'ritualBegin'});assert.equal(ss[0].last('ritualStatus').code,'ritual_unavailable');
 for(let stage=0;stage<2;stage++){
  const focus=snap().mission.focus.next,escort=focus==='morgue'?'hierbas':'enfermeria';
  travel(1,escort);travel(0,focus);
  // Test the protocol and stage/position gating; this fixture does not simulate spoken audio.
  assert.equal(action(0,{type:'qaSeal',stage}).code,'invalid_mission_intent');
  send(0,{type:'ritualBegin'});
  const offer=ss[0].last('ritualStatus').offer;
  assert.equal(offer?.stage,stage,JSON.stringify(snap().roles.party));
  const report={type:'ritualResult',id:offer.id,phrase:offer.phrase.id,accepted:true};
  send(3,report);assert.equal(ss[3].last('ritualStatus').code,'unknown_attempt');
  send(0,report);assert.equal(ss[0].last('ritualStatus').code,'ritual_applied');
  send(0,report);assert.equal(ss[0].last('ritualStatus').code,'unknown_attempt');
  assert.ok(snap().roles.party.find(p=>p.id==='priest').corruption>0,'zone pressure reached the priest');
  tick(28);
 }
 assert.equal(snap().mission.phase,'extraction');
 assert.equal(snap().threats.find(t=>t.id==='apparition').mode,'banished');
 assert.equal(action(3,{type:'exit'}).code,'team_not_ready');
 travel(0,'entrada');travel(1,'entrada');
 assert.equal(snap().mission.evacuation.safe,4);
 assert.equal(action(3,{type:'exit'}).ok,true);
 for(const s of ss){assert.equal(s.last('snapshot').reason,'extracted');assert.equal(s.last('snapshot').mission.phase,'complete');}
});

test('private Mansion co-op announces safe door swaps and completes the bodega ritual',async()=>{
 const {mansion}=await import('../public/holy-order/campaign/mansion-layout.mjs');
 const {mansionWorld:world}=await import('../src/coop/mansion-session.mjs');
 const {terminalRoute}=await import('../public/holy-order/abbey/navigation.mjs');
 const {makeMansionPuzzle}=await import('../public/holy-order/campaign/mansion-puzzle.mjs');
 const {classSight}=await import('../src/coop/class-scene.mjs');
 let now=30_000;
 const r=makeRooms({now:()=>now,mansionEnabled:true,voiceEnabled:true,seedFor:()=>4}),ss=ROLES.map(fake);
 const send=(i,m)=>{const valid=validate(pack(m));assert.ok(valid.value);r.receive(ss[i],valid.value);};
 const deny=fake();
 makeRooms({hospitalEnabled:true}).receive(deny,pack({type:'create',name:'Try',role:'priest',map:'mansion'}));
 assert.equal(deny.last('error').code,'map_disabled');
 send(0,{type:'create',map:'mansion',name:'Sacerdote',role:ROLES[0]});
 const code=ss[0].last('welcome').state.code;
 for(let i=1;i<4;i++)send(i,{type:'join',code,name:ROLES[i],role:ROLES[i]});
 for(let i=0;i<4;i++)send(i,{type:'ready',ready:true});
 send(0,{type:'start'});
 const state=()=>ss[0].last('snapshot'),me=i=>state().players.find(p=>p.role===ROLES[i]);
 const input=[0,0,0,0],seq=[0,0,0,0];let shots=0,fireAt=0;
 function cover(){
  const hunter=ss[1].last('snapshot'),p=me(1),enemy=hunter.roles.visibleEntities.find(x=>x.id==='devourer'&&x.hp>0);
  if(!enemy||Math.hypot(p.x-enemy.x,p.y-enemy.y,p.z-enemy.z)>8.2||!classSight(p,enemy,false,world,state().mission))return false;
  if(now>=fireAt&&!hunter.roles.self.channel){
   send(1,{type:'roleAction',seq:shots++,action:hunter.roles.self.loaded?{type:'shoot',target:'devourer'}:{type:'reload'}});
   fireAt=now+180;
  }return true;
 }
 function tick(n=2){
  for(let i=0;i<n;i++){cover();now+=50;r.tick();}
  for(const s of ss)if(s.buffer.length>74)s.buffer.splice(0,s.buffer.length-74);
 }
 function walk(i,to){
  for(let tries=0;tries<440;tries++){
   const p=me(i),dx=p.x-to.x,dz=p.z-to.z,d=Math.hypot(dx,dz);
   if(d<.067){assert.ok(Math.abs(p.y-to.y)<.19);return;}
   const yaw=Math.atan2(dx,dz),delta=yaw-p.yaw,err=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)));
   send(i,{type:'input',seq:input[i]++,side:0,forward:err>.25||i===1&&cover()?0:Math.min(1,d/.34),yaw,run:false});tick();
  }
  assert.fail(JSON.stringify({to,i,position:me(i),mission:state().mission,party:state().roles.party}));
 }
 function rest(i){send(i,{type:'input',seq:input[i]++,side:0,forward:0,yaw:me(i).yaw,run:false});tick();}
 function travel(i,to){
  let at=me(i).area;const plan=terminalRoute(mansion,at,to,state().mission);assert.ok(plan,at+' → '+to);
  for(const b of plan.slice(1)){
   const edge=mansion.portals.find(e=>e.a===at&&e.b===b||e.b===at&&e.a===b),pts=world.routes.get(edge.id);
   for(const step of edge.a===at?pts:[...pts].reverse())walk(i,step);at=b;
  }
  assert.equal(me(i).area,to);rest(i);
 }
 function action(i,cmd){send(i,{type:'missionAction',seq:seq[i]++,action:cmd});return ss[i].last('missionStatus');}
 assert.ok(state().players.every(p=>p.area==='vestibulo'));
 travel(1,'biblioteca');travel(2,'biblioteca');
 assert.equal(action(2,{type:'inspect'}).ok,true);
 const west=world.gates.find(g=>g.requires==='westOpen').box;
 walk(1,{x:(west[0]+west[1])/2,z:(west[2]+west[3])/2,y:west[4]});rest(1);
 travel(2,'despacho');assert.equal(action(2,{type:'inspect'}).ok,true);
 assert.equal(state().mission.eastOpen,true);assert.equal(state().mission.westOpen,true);
 tick(56);assert.equal(state().mission.westOpen,true);
 assert.match(state().mission.notice,/cruzando/);
 walk(1,world.rooms.get('galeria'));rest(1);tick(4);assert.equal(state().mission.westOpen,false);
 travel(2,'trastero');assert.equal(action(2,{type:'inspect'}).ok,true);travel(2,'galeria');
 assert.equal(state().mission.notes.length,3);assert.equal(state().mission.order,undefined);
 const puzzle=Array.from({length:6},(_,i)=>makeMansionPuzzle(i)).find(x=>JSON.stringify(x.notes)===JSON.stringify(state().mission.notes));
 assert.ok(puzzle);
 assert.equal(action(2,{type:'arrange',order:[...puzzle.order].reverse()}).ok,false);tick(7);
 assert.equal(action(2,{type:'arrange',order:puzzle.order}).ok,true);
 travel(2,'personal');travel(3,'personal');
 assert.deepEqual(state().threats,[]);
 travel(0,'bodega');travel(1,'tunel');travel(0,'camara');
 assert.ok(state().threats.some(t=>t.id==='devourer'));
 for(let stage=0;stage<3;stage++){
  send(0,{type:'ritualBegin'});const offer=ss[0].last('ritualStatus').offer;
  assert.equal(offer?.stage,stage,JSON.stringify(state().roles.party));
  const report={type:'ritualResult',id:offer.id,accepted:true,phrase:offer.phrase.id};
  send(3,report);assert.equal(ss[3].last('ritualStatus').code,'unknown_attempt');
  send(0,report);assert.equal(ss[0].last('ritualStatus').code,'ritual_applied');
  tick(28);
 }
 travel(3,'vestibulo');
 assert.equal(action(3,{type:'exit'}).code,'team_not_ready');
 travel(0,'tunel');assert.equal(action(0,{type:'lever'}).ok,true);
 travel(0,'vestibulo');travel(1,'vestibulo');travel(2,'vestibulo');
 assert.equal(state().mission.evacuation.safe,4,JSON.stringify({players:state().players,party:state().roles.party}));
 assert.equal(action(3,{type:'exit'}).ok,true);
 assert.ok(ss.every(s=>s.last('snapshot').reason==='extracted'));
});
