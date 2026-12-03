import {abbey} from '../../public/holy-order/abbey/layout.mjs';
import {terminalRoute} from '../../public/holy-order/abbey/navigation.mjs';
import {freshPlayer,step} from '../../public/holy-order/movement.mjs';
const rules={
 devourer:{room:'osario',speed:.90,range:1.45,windup:700,cooldown:1350,damage:19,corruption:0},
 apparition:{room:'ancla',speed:.63,range:2.35,windup:1000,cooldown:1850,damage:0,corruption:22},
};
const size=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function createThreatDirector({world,sight,layout=abbey,spawn={},activation,maxChase=24,trailPause=0,tuning={},safeArea=area=>area===layout.safeRoom}){
 const trigger=activation??((players,locks)=>locks.orderSolved&&players.some(p=>p.online&&p.life==='active'&&p.y<-2.3));
 const units=Object.entries(rules).map(([id,tune])=>{
  const r=world.rooms.get(spawn[id]??tune.room);
  return {id,tune:{...tune,...tuning[id]},p:{...freshPlayer(world),x:r.x,y:r.y,z:r.z,area:r.id},mode:'inactive',target:null,due:0,turn:0,path:[],pathTarget:null,planAt:0,seen:false,listenUntil:0};
 });
 let active=false;
 const edgeByPair=new Map();
 for(const e of layout.portals){edgeByPair.set(e.a+':'+e.b,{edge:e,forward:true});edgeByPair.set(e.b+':'+e.a,{edge:e,forward:false});}
 function begin(players,locks){
  if(active||!trigger(players,locks))return false;
  active=true;for(const u of units)u.mode='search';return true;
 }
 function targetFor(u,players,locks){
  return players.filter(p=>{
   if(!p.online||p.life!=='active'||safeArea(p.area)||size(u.p,p)>maxChase)return false;
   return Math.abs(u.p.y-p.y)<1.6&&sight(u.p,p,locks)||world.rooms.has(p.area);
  }).toSorted((a,b)=>size(u.p,a)-size(u.p,b))[0]??null;
 }
 function clear(u){u.path=[];u.pathTarget=null;u.planAt=0;}
 function toward(u,target,locks,at){
  if(Math.abs(u.p.y-target.y)<.8&&sight(u.p,target,locks)){clear(u);return target;}
  if(u.planAt<=at&&(!u.path.length||u.pathTarget!==target.area)&&world.rooms.has(u.p.area)&&world.rooms.has(target.area)&&u.p.area!==target.area){
   const rooms=terminalRoute(layout,u.p.area,target.area,locks);
   const found=rooms?.length>1?edgeByPair.get(rooms[0]+':'+rooms[1]):null;
   if(found){
    const route=world.routes.get(found.edge.id);
    u.path=found.forward?[...route]:[...route].reverse();
   }else u.path=[];
   u.pathTarget=target.area;u.planAt=at+500;
  }
  while(u.path.length&&size(u.p,u.path[0])<.12)u.path.shift();
  return u.path[0]??null;
 }
 const canHit=(u,p,locks)=>p&&p.online&&p.life==='active'&&!safeArea(p.area)&&size(u.p,p)<=u.tune.range&&sight(u.p,p,locks);
 function advance({now,players,locks,roleSession}){
  if(!active){if(!begin(players,locks))return;roleSession.enableThreats();}
  for(const u of units){
   const live=roleSession.enemy(u.id);
   if(!live||live.hp<=0){if(u.mode!=='banished')u.mode='down';u.target=null;continue;}
   if(live.repelledUntil>now){u.mode='repelled';u.target=null;clear(u);continue;}
   if(u.mode==='repelled'){u.mode='search';u.due=now+400;}
   if(u.mode==='windup'){
    if(now<u.due)continue;
    const p=players.find(p=>p.id===u.target);
    if(canHit(u,p,locks))roleSession.hazard(p.role,{damage:u.tune.damage,corruption:u.tune.corruption});
    u.mode='recovery';u.due=now+u.tune.cooldown;u.target=null;continue;
   }
   if(u.mode==='recovery'&&now<u.due)continue;
   const target=targetFor(u,players,locks);
   if(!target){u.mode='search';clear(u);continue;}
   if(canHit(u,target,locks)&&now>=u.due){u.mode='windup';u.target=target.id;u.due=now+u.tune.windup;continue;}
   if(trailPause&&u.id==='devourer'){
    const sees=Math.abs(u.p.y-target.y)<1.6&&sight(u.p,target,locks);
    if(u.seen&&!sees)u.listenUntil=now+trailPause;
    u.seen=sees;
    if(!sees&&now<u.listenUntil){u.mode='listen';continue;}
   }
   const dest=toward(u,target,locks,now);
   if(dest){
    u.mode='stalk';const d=size(u.p,dest);
    const yaw=Math.atan2(u.p.x-dest.x,u.p.z-dest.z);
    const forward=Math.min(1,d/.15);
    u.p=step(u.p,{yaw,forward},.05*u.tune.speed,false,world,locks);
   }else u.mode='search';
   roleSession.setEnemyPosition(u.id,u.p);
  }
 }
 return {advance,banishSpirit(){const s=units.find(u=>u.id==='apparition');s.mode='banished';s.target=null;s.due=0;clear(s);},state:()=>units.map(({id,mode,target,due})=>({id,mode,target,due})),get active(){return active;}};
}
