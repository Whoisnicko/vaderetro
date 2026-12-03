import {performance} from 'node:perf_hooks';
import {makeRooms} from '../src/coop/room.mjs';
import {ROLES} from '../public/holy-order/coop/protocol.mjs';
const maps=new Set(['lab','abbey','hospital','mansion']);
const arg=(key,defaultValue)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]??defaultValue;
const map=arg('map','lab'),seconds=Number(arg('seconds',60)),counts=arg('rooms','1,5,8').split(',').map(Number);
if(!maps.has(map)||!Number.isInteger(seconds)||seconds<5||seconds>1200||counts.some(n=>!Number.isInteger(n)||n<1||n>8))throw Error('Use --map=lab|abbey|hospital|mansion --seconds=5..1200 --rooms=1,5,8');
const quantile=(xs,p)=>xs.toSorted((a,b)=>a-b)[Math.max(0,Math.ceil(xs.length*p)-1)];
for(const count of counts){
 let t=Date.now(),packets=0,bytes=0,wall=[],maxPacket=0;
 const feature={hospitalEnabled:map==='hospital',mansionEnabled:map==='mansion',seedFor:()=>0};
 const rooms=makeRooms({now:()=>t,maxGameMs:(seconds+1)*1000,...feature});
 const all=[];
 for(let i=0;i<count;i++){
  const players=ROLES.map(()=>{
   const sock={readyState:1,bufferedAmount:0,last:null,send(s){this.last=s;packets++;const n=Buffer.byteLength(s);bytes+=n;maxPacket=Math.max(maxPacket,n);},close(){this.readyState=3;}};
   all.push(sock);return sock;
  });
  rooms.receive(players[0],{type:'create',role:ROLES[0],name:'Bench 0',map});
  const code=JSON.parse(players[0].last).code;
  for(let j=1;j<4;j++)rooms.receive(players[j],{type:'join',role:ROLES[j],name:'Bench '+j,code});
  for(const s of players)rooms.receive(s,{type:'ready',ready:true});
  rooms.receive(players[0],{type:'start'});
 }
 packets=bytes=maxPacket=0;
 const steps=seconds*20,memBefore=process.memoryUsage().heapUsed,start=performance.now();
 for(let i=0;i<steps;i++){
  const from=performance.now();
  for(const [idx,s] of all.entries())rooms.receive(s,{type:'input',seq:i,yaw:0,side:idx%2===0?.25:-.25,forward:1,run:false});
  rooms.tick();t+=50;wall.push(performance.now()-from);
 }
 const wallMs=performance.now()-start,heapDelta=process.memoryUsage().heapUsed-memBefore;
 if(rooms.roomCount()!==count||all.some(s=>JSON.parse(s.last).phase!=='playing'))throw Error('unexpected_room_lifecycle');
 console.log(JSON.stringify({scope:'in_process_movement_only_no_network_no_gpu',map,rooms:count,syntheticClients:all.length,simSeconds:seconds,wallMs:Math.round(wallMs),
  snapshotsPerClient:packets/all.length,p95TickMs:Number(quantile(wall,.95).toFixed(3)),p99TickMs:Number(quantile(wall,.99).toFixed(3)),
  peakAppPayloadBytes:maxPacket,outputBytesPerClientPerSimSecond:Math.round(bytes/all.length/seconds),observedHeapDeltaBytes:heapDelta}));
}
