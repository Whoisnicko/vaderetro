import {randomBytes,randomInt} from 'node:crypto';
import {createRoleSession} from './role-session.mjs';
import {createRitualGate} from './ritual-gate.mjs';
import {createAbbeyExtras} from './abbey-extras.mjs';
import {createThreatDirector} from './threat-director.mjs';
import {mansionWorld,createMansionSession} from './mansion-session.mjs';
import {mansion} from '../../public/holy-order/campaign/mansion-layout.mjs';
import {hospitalWorld,createHospitalSession} from './hospital-session.mjs';
import {hospital} from '../../public/holy-order/campaign/hospital-layout.mjs';
import {abbeyWorld,createAbbeySession} from './abbey-session.mjs';
import {classSight,practiceStations} from './class-scene.mjs';
import {VERSION,BUILD,ROLES} from '../../public/holy-order/coop/protocol.mjs';
import {freshPlayer,step,canToggleDoor,clamp} from '../../public/holy-order/movement.mjs';
const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const randomCode=()=>Array.from({length:8},()=>alphabet[randomInt(alphabet.length)]).join('');
const token=()=>randomBytes(24).toString('base64url');
const id=()=>randomBytes(6).toString('hex');
const silence={side:0,forward:0,run:false};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const enc=(type,fields={})=>JSON.stringify({v:VERSION,type,...fields});
const output=(sock,type,fields)=>{if(sock?.readyState===1&&sock.bufferedAmount<24_576)sock.send(enc(type,fields));};
const error=(sock,code)=>output(sock,'error',{code});
function playerState(p){
  return {id:p.id,name:p.name,role:p.role,ready:p.ready,online:!!p.socket,x:p.body.x,y:p.body.y,z:p.body.z,yaw:p.body.yaw,stamina:p.body.stamina,area:p.body.area,ack:p.applied,recv:p.received,actionAck:p.action};
}
export function makeRooms({
 now=()=>Date.now(),maxRooms=8,maxGameMs=20*60_000,reserveMs=60_000,idleMs=8*60_000,maxRoomMs=30*60_000,voiceEnabled=false,hospitalEnabled=false,mansionEnabled=false,seedFor=(_map,max)=>randomInt(max),
}={}){
  const rooms=new Map(), sessions=new WeakMap();
  const present=(r,p)=>{
    const exit=r.world.rooms.get(r.map==='hospital'?hospital.exit:r.map==='mansion'?mansion.exit:'atrio');
    return p.body.area===exit.id&&Math.abs(p.body.y-exit.y)<.35&&Math.hypot(p.body.x-exit.x,p.body.z-exit.z)<4;
  };
  function evacuation(r){
    const living=[...r.players.values()].filter(p=>r.roleLab.life(p.role)==='active');
    const down=[...r.players.values()].filter(p=>r.roleLab.life(p.role)==='down').length;
    return {safe:living.filter(p=>p.socket&&present(r,p)).length,remaining:living.length,down};
  }
  const snapshot=(r,p)=>({code:r.code,epoch:r.epoch,phase:r.phase,reason:r.reason,...(r.phase==='results'?{elapsedMs:r.elapsedMs}:{}),host:r.host,tick:r.tick,door:r.door,build:BUILD,map:r.map,voiceEnabled:voiceEnabled&&r.map!=='lab',mission:r.mission?{...r.mission.snapshot(),extras:r.extras?.project(p?.role,p?.body)??null,evacuation:evacuation(r)}:null,threats:r.director?.active?r.director.state():[],players:[...r.players.values()].map(playerState),roles:p&&r.roleLab?r.roleLab.snapshot(p.role):null,roleAck:p?.roleSeq??-1,missionAck:p?.missionSeq??-1});
  const broadcast=r=>{for(const p of r.players.values())if(p.socket)output(p.socket,'snapshot',snapshot(r,p));};
  const assertHost=(r,p)=>r.host===p.id;
  function findHost(r){if(![...r.players.values()].some(p=>p.id===r.host&&p.socket)) r.host=[...r.players.values()].find(p=>p.socket)?.id??null;}
  function remove(r,p,reason){
    if(p.socket) sessions.delete(p.socket);
    r.ritual?.cancel(p.id);
    r.players.delete(p.role);findHost(r);
    if(r.phase==='playing')setResult(r,reason);
    if(!r.players.size)rooms.delete(r.code);
    else broadcast(r);
  }
  function setResult(r,reason){
    r.phase='results';r.reason=reason;r.elapsedMs=Math.max(0,Math.floor(now()-r.started));
  }
  function finish(r,reason){setResult(r,reason);broadcast(r);}
  function join(sock,r,name,role){
    if(r.phase!=='lobby')return error(sock,'not_lobby');
    if(r.players.has(role)) return error(sock,'role_taken');
    const p={id:id(),token:token(),name,role,socket:sock,leftAt:null,ready:false,body:freshPlayer(r.world),input:null,received:-1,applied:-1,action:-1,roleSeq:-1,roleAt:-Infinity,missionSeq:-1,missionAt:-Infinity,doseAt:0};
    r.players.set(role,p);findHost(r);r.touched=now();sessions.set(sock,{r,p});
    output(sock,'welcome',{id:p.id,token:p.token,state:snapshot(r,p)});broadcast(r);
  }
  function receive(sock,m){
    if(m.type==='ping')return output(sock,'pong',{id:m.id});
    const joined=sessions.get(sock);
    if(!joined){
      if(m.type==='create'){
        if(m.map==='hospital'&&!hospitalEnabled||m.map==='mansion'&&!mansionEnabled)return error(sock,'map_disabled');
        if(rooms.size>=maxRooms)return error(sock,'room_limit');
        let code=randomCode();while(rooms.has(code))code=randomCode();
        const map=['abbey','hospital','mansion'].includes(m.map)?m.map:'lab';
        const r={code,epoch:id(),map,world:map==='abbey'?abbeyWorld:map==='hospital'?hospitalWorld:map==='mansion'?mansionWorld:undefined,phase:'lobby',reason:null,host:null,created:now(),touched:now(),started:0,players:new Map(),door:false,doorAt:-Infinity,tick:0};
        rooms.set(code,r);return join(sock,r,m.name,m.role);
      }
      const r=rooms.get(m.code);
      if(m.type==='join')return r?join(sock,r,m.name,m.role):error(sock,'room_missing');
      if(m.type==='resume'){
        const p=r&&[...r.players.values()].find(q=>q.token===m.token);
        if(!p||p.socket||p.leftAt===null||now()-p.leftAt>=reserveMs)return error(sock,'cannot_resume');
        p.socket=sock;p.leftAt=null;p.input=null;p.token=token();r.touched=now();findHost(r);sessions.set(sock,{r,p});
        output(sock,'welcome',{id:p.id,token:p.token,state:snapshot(r,p)});broadcast(r);return;
      }
      return error(sock,'join_first');
    }
    const {r,p}=joined;if(p.socket!==sock)return;
    r.touched=now();
    if(m.type==='leave'){remove(r,p,'role_left');return output(sock,'left',{});}
    if(m.type==='ready'&&r.phase==='lobby'){p.ready=m.ready;return broadcast(r);}
    if(m.type==='start'){
      if(r.phase!=='lobby')return error(sock,'not_lobby');
      if(!assertHost(r,p))return error(sock,'host_only');
      if(!ROLES.every(role=>r.players.get(role)?.ready&&r.players.get(role)?.socket))return error(sock,'four_roles_required');
      r.phase='playing';r.started=now();r.door=false;
      const campaign=r.map!=='lab',isHospital=r.map==='hospital',isMansion=r.map==='mansion',maxSeed=isHospital?36:6;
      const roll=seedFor(r.map,maxSeed),seed=Number.isSafeInteger(roll)?Math.abs(roll)%maxSeed:0;
      let stations=practiceStations;
      if(campaign){
        r.ritual=createRitualGate({enabled:voiceEnabled,now});
        const sight=(a,b,locks)=>classSight(a,b,false,r.world,locks);
        if(isHospital){
          r.mission=createHospitalSession(seed);
          const spawn={devourer:'hierbas',apparition:'aislamiento'};
          r.director=createThreatDirector({world:r.world,layout:hospital,spawn,sight,maxChase:18,
            activation:()=>r.mission.phase()==='cleansing'});
          stations={entities:Object.fromEntries(Object.entries(spawn).map(([id,room])=>[id,r.world.rooms.get(room)]))};
        }else if(isMansion){
          r.mission=createMansionSession(seed,now);
          const spawn={devourer:'dormitorios',apparition:'camara'};
          r.director=createThreatDirector({world:r.world,layout:mansion,spawn,sight,maxChase:21,trailPause:520,
            tuning:{devourer:{speed:1.12,range:1.64,windup:830,cooldown:1500}},
            safeArea:area=>area===mansion.safeRoom||area===mansion.exit&&r.mission.phase()==='extraction',
            activation:players=>r.mission.phase()==='ritual'&&players.some(x=>x.online&&x.life==='active'&&x.y<-.8)});
          stations={entities:Object.fromEntries(Object.entries(spawn).map(([id,room])=>[id,r.world.rooms.get(room)]))};
        }else{
          r.mission=createAbbeySession(seed);r.extras=createAbbeyExtras(abbeyWorld);
          r.director=createThreatDirector({world:abbeyWorld,sight});
          stations={entities:{apparition:{x:18,y:-4.2,z:0},devourer:{x:0,y:-4.2,z:0},tablet:{x:0,y:0,z:-14},altar:{x:0,y:0,z:-14}}};
        }
      }
      r.roleLab=createRoleSession({seed,positions:stations,campaign,visible:(_s,a,b)=>classSight(a,b,r.door,r.world,r.mission?.locks())});
      ROLES.forEach((role,i)=>{
        const p=r.players.get(role),spawn=freshPlayer(r.world);
        p.body={...spawn,x:campaign?spawn.x-.63+i*.42:1.65+i*.42,z:spawn.z+(i%2)*.37};
        r.roleLab.position(role,p.body);
      });
      return broadcast(r);
    }
    if(m.type==='input'&&r.phase==='playing'){
      if(m.seq<=p.received)return;
      p.received=m.seq;p.input={...m,at:now()};return;
    }
    if(m.type==='roleAction'&&r.phase==='playing'&&r.roleLab){
      if(m.seq<=p.roleSeq)return;
      p.roleSeq=m.seq;
      if(now()-p.roleAt<140){output(sock,'actionStatus',{ok:false,code:'slow_down',seq:m.seq});return;}
      p.roleAt=now();
      const result=r.mission&&['inspect','solve','castBegin'].includes(m.action?.type)?{ok:false,code:'wrong_mission_panel'}:r.roleLab.apply(p.role,m.action);
      output(sock,'actionStatus',{...result,seq:m.seq});
      if(result.ok)broadcast(r);
      return;
    }
    if(m.type.startsWith('ritual')&&r.phase==='playing'&&r.ritual){
      const slot=purpose=>{
        if(p.role!=='priest'||r.roleLab.life(p.role)!=='active')return null;
        return purpose==='repel'?r.roleLab.repelSlot():r.mission.ritualSlot(p.role,p.body);
      };
      if(m.type==='ritualBegin'){const result=r.ritual.begin(p.id,slot(m.purpose));output(sock,'ritualStatus',result);return;}
      if(m.type==='ritualCancel'){r.ritual.cancel(p.id);return;}
      if(m.type==='ritualResult'){
        const result=r.ritual.resolve(p.id,m,a=>{const s=slot(a.purpose);return s?.stage===a.stage&&s.phrase.id===a.phrase.id;},a=>{
          if(a.purpose==='repel')return r.roleLab.acceptRepel(r.roleLab.now(),a.phrase.id);
          const done=r.mission.seal(a.stage,p.role,p.body);
          if(done&&r.mission.phase()==='extraction'){r.roleLab.banishSpirit();r.director.banishSpirit();}
          return done;
        });
        output(sock,'ritualStatus',result);if(result.ok)broadcast(r);return;
      }
    }
    if(m.type==='missionAction'&&r.phase==='playing'&&r.mission){
      if(m.seq<=p.missionSeq)return;
      p.missionSeq=m.seq;
      if(now()-p.missionAt<200){output(sock,'missionStatus',{ok:false,code:'slow_down',seq:m.seq});return;}
      p.missionAt=now();
      if(r.roleLab.life(p.role)!=='active'){output(sock,'missionStatus',{ok:false,code:'inactive',seq:m.seq});return;}
      const cmd=m.action;
      let result;
      if(r.extras&&cmd?.type==='extra'&&Object.keys(cmd).length===1)result=r.extras.pick(p.role,p.body,r.roleLab.supply);
      else if(cmd?.type==='exit'&&Object.keys(cmd).length===1&&r.mission.phase()==='extraction'&&present(r,p)){
        const party=evacuation(r);
        if(party.safe!==party.remaining||party.down)result={ok:false,code:'team_not_ready',message:'Esperá al equipo en la salida. Todavía quedan compañeros por volver o rescatar.'};
      }
      result??=r.mission.apply(p.role,p.body,cmd);
      if(result.ok&&cmd.type==='lever')r.extras?.tunnel(p.role);
      output(sock,'missionStatus',{...result,seq:m.seq});
      if(result.ok){if(r.mission.phase()==='complete')finish(r,'extracted');else broadcast(r);}
      return;
    }
    if(m.type==='door'&&r.phase==='playing'&&r.map==='lab'){
      if(m.seq<=p.action)return;p.action=m.seq;
      if(now()-r.doorAt<450||!canToggleDoor(p.body,r.door))return;
      if(r.door&&[...r.players.values()].some(other=>other.socket&&!canToggleSafely(other.body)))return;
      r.door=!r.door;r.doorAt=now();broadcast(r);return;
    }
    return error(sock,'wrong_phase');
  }
  function disconnect(sock){
    const s=sessions.get(sock);if(!s)return;
    sessions.delete(sock);const {r,p}=s;if(p.socket!==sock)return;
    r.ritual?.cancel(p.id);p.socket=null;p.leftAt=now();p.input=null;findHost(r);broadcast(r);
  }
  function tick(){
    const t=now();
    for(const r of rooms.values()){
      if(t-r.created>=maxRoomMs||r.phase!=='playing'&&t-r.touched>=idleMs){
        for(const p of r.players.values())if(p.socket){sessions.delete(p.socket);output(p.socket,'error',{code:'room_expired'});p.socket.close(1000,'room expired');}
        rooms.delete(r.code);continue;
      }
      for(const p of [...r.players.values()])if(!p.socket&&p.leftAt!==null&&t-p.leftAt>=reserveMs)remove(r,p,'role_timeout');
      if(!rooms.has(r.code))continue;
      if(r.phase!=='playing')continue;
      if(t-r.started>=maxGameMs){finish(r,'lab_timeout');continue;}
      r.tick++;
      if(r.mission?.advance){
        const enemies=['devourer','apparition'].map(id=>r.roleLab.enemy(id)).filter(e=>r.director?.active&&e&&e.hp>0);
        r.mission.advance(t,[...[...r.players.values()].filter(p=>r.roleLab.life(p.role)!=='spectator').map(p=>p.body),...enemies]);
      }
      for(const p of r.players.values()){
        const i=p.input&&t-p.input.at<350?p.input:null;
        const yaw=i?wrap(p.body.yaw+clamp(wrap(i.yaw-p.body.yaw),-.28,.28)):p.body.yaw;
        if(!r.roleLab||r.roleLab.life(p.role)==='active'){p.body=step(p.body,{...(i??silence),yaw},.05,r.door,r.world,r.mission?.locks());r.roleLab?.position(p.role,p.body);}
        const dose=r.mission?.pressure?.(p.body)??0;
        if(p.socket&&dose>0&&p.doseAt<=t){p.doseAt=t+1250;r.roleLab.hazard(p.role,{corruption:Math.ceil(dose*2)});}
        if(i)p.applied=i.seq;
      }
      r.roleLab?.advance(50);
      if(r.director)r.director.advance({now:r.roleLab.now(),players:[...r.players.values()].map(p=>({id:p.id,role:p.role,online:!!p.socket,life:r.roleLab.life(p.role),...p.body})),locks:r.mission.locks(),roleSession:r.roleLab});
      if(r.mission){
        const states=[...r.players].map(([role])=>r.roleLab.life(role));
        if(states.every(life=>life==='spectator')){finish(r,'party_lost');continue;}
        if(r.mission.phase()!=='extraction'&&r.roleLab.life('priest')==='spectator'){finish(r,'priest_lost');continue;}
      }
      // 20 Hz simulation, 10 Hz broadcast. Epoch changes on a new room, not reconnect.
      if(r.tick%2===0)broadcast(r);
    }
  }
  return {receive,disconnect,tick,roomCount:()=>rooms.size};
}
function canToggleSafely(p){
  return p.y>2.8||p.x<1.05||p.x>3.55||p.z<5.45||p.z>6.30;
}
