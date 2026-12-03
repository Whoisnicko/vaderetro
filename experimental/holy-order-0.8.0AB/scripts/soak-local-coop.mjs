// Wall-clock QA against this process's loopback server only.
// No public targets, credential input, audio or transcript handling.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {performance} from 'node:perf_hooks';
import {setTimeout as wait} from 'node:timers/promises';
import WebSocket from 'ws';
import {launch} from '../src/coop/server.mjs';
import {makeRooms} from '../src/coop/room.mjs';
import {ROLES,VERSION} from '../public/holy-order/coop/protocol.mjs';
const map=process.argv[2]??'abbey',seconds=Number(process.argv[3]??60);
if(!['abbey','hospital','mansion'].includes(map)||!Number.isInteger(seconds)||seconds<15||seconds>3600)throw Error('Use: node scripts/soak-local-coop.mjs abbey|hospital|mansion 15..3600');
const config={port:0,hospitalEnabled:map==='hospital',mansionEnabled:map==='mansion'};
const extendedRoomLimit=seconds>=20*60;
if(extendedRoomLimit)config.rooms=makeRooms({...config,maxGameMs:(seconds+10)*1000,maxRoomMs:(seconds+45)*1000});
const all=[];
const records=ROLES.map(role=>({role,n:0,bytes:0,last:null,gaps:[],pings:[],pending:new Map(),id:null,token:null,rejoins:0}));
const quantile=(xs,p)=>xs.length?xs.toSorted((a,b)=>a-b)[Math.ceil(xs.length*p)-1]:0;
let server,begin,code,epoch,round=0;
try{
 server=await launch(config);
 const origin='http://127.0.0.1:'+server.port;
 const socket=async i=>{
  const rec=records[i],ws=new WebSocket('ws://127.0.0.1:'+server.port+'/holy-order/coop/socket',{origin});
  all.push(ws);ws.on('error',()=>{});
  ws.when=new Set();
  ws.sendGame=m=>ws.send(JSON.stringify({v:VERSION,...m}));
  ws.waitFor=pred=>new Promise((resolve,reject)=>{
    function data(m){if(pred(m)){clearTimeout(timer);ws.when.delete(data);resolve(m);}}
    const timer=setTimeout(()=>{ws.when.delete(data);reject(Error('Expected game event timed out ('+rec.role+').'));},3500);
    ws.when.add(data);
  });
  ws.on('message',raw=>{
   const m=JSON.parse(raw);
   if(m.type==='snapshot'&&m.phase==='playing'&&m.epoch===epoch&&begin){
    const now=performance.now();if(rec.last!==null)rec.gaps.push(now-rec.last);
    rec.last=now;rec.n++;rec.bytes+=raw.length;
   }
   if(m.type==='pong'&&rec.pending.has(m.id)){
    rec.pings.push(performance.now()-rec.pending.get(m.id));rec.pending.delete(m.id);
   }
   for(const cb of ws.when)cb(m);
  });
  await once(ws,'open');return ws;
 };
 const live=[];
 for(const [i,rec] of records.entries()){
  const ws=await socket(i);live.push(ws);const pending=ws.waitFor(m=>m.type==='welcome');
  ws.sendGame(i?{type:'join',name:rec.role,role:rec.role,code}:{type:'create',map,name:rec.role,role:rec.role});
  const w=await pending;rec.id=w.id;rec.token=w.token;code=w.state.code;epoch=w.state.epoch;
 }
 let ready=live[0].waitFor(m=>m.type==='snapshot'&&m.players?.length===4&&m.players.every(p=>p.ready));
 for(const ws of live)ws.sendGame({type:'ready',ready:true});
 await ready;const started=live[0].waitFor(m=>m.type==='snapshot'&&m.phase==='playing');
 live[0].sendGame({type:'start'});await started;begin=performance.now();
 const deadline=begin+seconds*1000;let nextCycle=begin+seconds*1000/4,nextPing=begin;
 for(let i=0;performance.now()<deadline;i++){
  for(const [j,ws] of live.entries())if(ws.readyState===WebSocket.OPEN){
   ws.sendGame({type:'input',seq:i,side:j%2?.15:-.15,forward:.18,yaw:0,run:false});
   if(performance.now()>nextPing){records[j].pending.set(i,performance.now());ws.sendGame({type:'ping',id:i});}
  }
  if(performance.now()>nextPing)nextPing=performance.now()+750;
  if(performance.now()>nextCycle&&round<3){
   const j=[3,2,0][round],rec=records[j],old=live[j],observer=live[j===0?1:0];
   const offline=observer.waitFor(m=>m.type==='snapshot'&&m.players.some(p=>p.id===rec.id&&!p.online));
   const done=once(old,'close');old.close(1000,'planned soak reconnect');await Promise.all([done,offline]);
   rec.last=null;rec.pending.clear();await wait(300);
   const ws=await socket(j),arrival=ws.waitFor(m=>m.type==='welcome');live[j]=ws;
   ws.sendGame({type:'resume',code,token:rec.token});
   const w=await arrival;
   assert.equal(w.id,rec.id);assert.equal(w.state.epoch,epoch);assert.notEqual(w.token,rec.token);
   assert.equal(w.state.phase,'playing');rec.token=w.token;rec.rejoins++;
   round++;nextCycle=begin+(round+1)*seconds*1000/4;
  }
  await wait(50);
 }
 assert.equal(round,3);
 assert.ok(records.every(rec=>rec.n>seconds*7&&rec.pings.length>seconds/2),'each slot must keep receiving live snapshots and application pings');
 console.log(JSON.stringify({format:1,map,scope:'wall_clock_loopback_transport_no_renderer_no_humans',extendedRoomLimit,requestedSeconds:seconds,elapsedSeconds:Number(((performance.now()-begin)/1000).toFixed(2)),plannedReconnections:round,slots:records.map(x=>({role:x.role,snapshots:x.n,totalApplicationBytes:x.bytes,rejoins:x.rejoins,p95PingMs:Number(quantile(x.pings,.95).toFixed(2)),p99SnapshotGapMs:Number(quantile(x.gaps,.99).toFixed(1))}))},null,2));
}finally{
 for(const ws of all)ws.terminate();
 await server?.close();
}
