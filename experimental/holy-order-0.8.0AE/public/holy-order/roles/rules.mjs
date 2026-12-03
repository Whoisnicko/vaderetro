import {handbook,phrases,symbols} from './catalog.mjs';
const cap=(value,min,max)=>Math.min(max,Math.max(min,value));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const roleIs=(p,role)=>p.role===role;
const clone=(obj)=>structuredClone(obj);
export function makeLesson(seed=0){
  const variants=[[0,1,2],[1,2,0],[2,0,1],[2,1,0],[0,2,1],[1,0,2]];
  const order=variants[Math.abs(Math.trunc(seed))%variants.length]??variants[0];
  const actors={};
  for(const role of Object.keys(handbook)){
    actors[role]={id:role,role,x:0,y:0,z:0,hp:100,corruption:0,life:'active',downUntil:0,bolts:role==='inquisitor'?12:0,loaded:role==='inquisitor',equip:'crossbow',supply:role==='nun'?3:0,targetAction:null,cooldown:0,attempt:null,attemptId:-1,revision:0};
  }
  Object.assign(actors.priest,{x:.5,hp:58,corruption:42});
  Object.assign(actors.inquisitor,{x:1.1});
  Object.assign(actors.occultist,{x:.25});
  const entities={
    apparition:{id:'apparition',type:'spirit',x:0,y:0,z:-3,hp:1,repelledUntil:0},
    devourer:{id:'devourer',type:'body',x:0,y:0,z:-1.25,hp:68},
    tablet:{id:'tablet',type:'clue',x:.7,y:0,z:-1,hp:1},
    altar:{id:'altar',type:'puzzle',x:1,y:0,z:-1,hp:1},
  };
  return {now:0,actors,entities,study:{clues:[],order:order.map(i=>symbols[i]),solved:false},events:[]};
}
const answer=(state,ok,code)=>({state,ok,code});
const ok=(state,code)=>answer(state,true,code);
const fail=(state,code)=>answer(state,false,code);
const event=(state,type,actor,target)=>{state.events.push({at:state.now,type,actor,target});if(state.events.length>20)state.events.shift();};
const reachable=(s,a,b,range,visible)=>b&&distance(a,b)<=range&&visible(s,a,b);
const active=p=>p?.life==='active';
function goDown(p,t){
  p.life='down';p.hp=0;p.downUntil=t+30000;p.targetAction=null;p.attempt=null;p.revision++;
}
export function hazard(state,id,{damage=0,corruption=0}={}){
  if(!Number.isFinite(damage)||!Number.isFinite(corruption)||damage<0||corruption<0)return state;
  const s=clone(state),p=s.actors[id];if(!active(p))return state;
  if(damage||corruption)p.revision++;
  p.hp=cap(p.hp-damage,0,100);p.corruption=cap(p.corruption+corruption,0,100);
  if(p.hp===0)goDown(p,s.now);
  else if(p.corruption===100){p.life='possessed';p.targetAction=null;p.attempt=null;}
  return s;
}
export function moveActor(state,id,pos){
  if(![pos?.x,pos?.y,pos?.z].every(Number.isFinite))return state;
  const s=clone(state),p=s.actors[id];if(!active(p))return state;
  Object.assign(p,{x:pos.x,y:pos.y,z:pos.z});return s;
}
export function publicJournal(s){return {clues:[...s.study.clues],solved:s.study.solved};}
export function act(state,actor,cmd,{visible=()=>true}={}){
  const s=clone(state),p=s.actors[actor];
  if(!active(p)||!cmd||typeof cmd.type!=='string')return fail(state,'inactive');
  const n=s.now,d=s.entities[cmd.target],ally=s.actors[cmd.target];
  if(cmd.type==='cancel'){p.targetAction=null;p.attempt=null;return ok(s,'cancelled');}
  switch(cmd.type){
    case 'castBegin':{
      if(!roleIs(p,'priest')||!reachable(s,p,d,handbook.priest.reach,visible)||d.type!=='spirit')break;
      if(p.attempt||p.cooldown>n||!Number.isSafeInteger(cmd.id)||cmd.id<=p.attemptId||!phrases.some(x=>x.id===cmd.phrase))return fail(state,'cast_unavailable');
      p.attemptId=cmd.id;p.attempt={id:cmd.id,phrase:cmd.phrase,target:d.id,until:n+handbook.priest.castTTL};return ok(s,'casting');
    }
    case 'castResult':{
      if(!roleIs(p,'priest')||p.attempt?.id!==cmd.id)return fail(state,'cast_unavailable');
      const a=p.attempt;p.attempt=null;p.cooldown=n+handbook.priest.repelCooldown;
      const chosen=s.entities[a.target];
      // Input is accepted only from a trusted local verdict adapter or an explicitly marked lab.
      if(cmd.accepted!==true||cmd.phrase!==a.phrase||a.until<=n||!reachable(s,p,chosen,handbook.priest.reach,visible))return ok(s,'repel_rejected');
      chosen.repelledUntil=n+handbook.priest.repelWindow;event(s,'repel',p.id,chosen.id);return ok(s,'repelled');
    }
    case 'equip':
      if(roleIs(p,'inquisitor')&&['crossbow','sword'].includes(cmd.weapon)){
        p.equip=cmd.weapon;p.targetAction=null;return ok(s,'equipped');
      }break;
    case 'reload':
      if(!roleIs(p,'inquisitor')||p.equip!=='crossbow'||p.loaded||p.bolts===0||p.targetAction)break;
      channel(p,'reload',null,n+handbook.inquisitor.reload);return ok(s,'reloading');
    case 'shoot':
      if(!roleIs(p,'inquisitor')||p.equip!=='crossbow'||!p.loaded||p.bolts===0||p.targetAction)break;
      p.bolts--;p.loaded=false;
      if(d?.type==='body'&&d.hp>0&&reachable(s,p,d,handbook.inquisitor.boltRange,visible))d.hp=cap(d.hp-handbook.inquisitor.boltDamage,0,100);
      event(s,'shoot',p.id,d?.id);return ok(s,'shot');
    case 'swing':
      if(!roleIs(p,'inquisitor')||p.equip!=='sword'||p.targetAction||p.cooldown>n||d?.type!=='body'||!reachable(s,p,d,handbook.inquisitor.swordReach,visible))break;
      channel(p,'swing',d.id,n+handbook.inquisitor.swingWindup);return ok(s,'winding_up');
    case 'inspect':
      if(!roleIs(p,'occultist')||d?.type!=='clue'||!reachable(s,p,d,handbook.occultist.reach,visible)||s.study.clues.length||p.targetAction)break;
      channel(p,'inspect',d.id,n+handbook.occultist.inspect);return ok(s,'inspecting');
    case 'solve':
      if(!roleIs(p,'occultist')||d?.type!=='puzzle'||!reachable(s,p,d,handbook.occultist.reach,visible)||!Array.isArray(cmd.order)||cmd.order.length!==3||s.study.clues.length!==3||s.study.solved)break;
      if(!s.study.order.every((symbol,i)=>cmd.order[i]===symbol))return fail(state,'wrong_order');
      s.study.solved=true;event(s,'solve',p.id,d.id);return ok(s,'solved');
    case 'heal': case 'purify':
      if(!roleIs(p,'nun')||p.supply<=0||!reachable(s,p,ally,handbook.nun.reach,visible)||ally.life==='down'||ally.life==='spectator')break;
      if(cmd.type==='heal'&&(ally.life!=='active'||ally.hp===100)||cmd.type==='purify'&&ally.corruption===0)break;
      p.supply--;
      if(cmd.type==='heal')ally.hp=cap(ally.hp+handbook.nun.heal,0,100);
      else {ally.corruption=cap(ally.corruption-handbook.nun.purify,0,100);if(ally.life==='possessed'&&ally.corruption<100)ally.life='active';}
      event(s,cmd.type,p.id,ally.id);return ok(s,cmd.type);
    case 'revive':
      if(p.targetAction||ally?.life!=='down'||!reachable(s,p,ally,handbook.nun.reach,visible))break;
      channel(p,'revive',ally.id,n+(p.role==='nun'?handbook.nun.revive:6000));return ok(s,'reviving');
  }
  return fail(state,'unavailable');
}
function channel(p,kind,target,due){
  p.targetAction={kind,target,due,revision:p.revision,x:p.x,y:p.y,z:p.z};
}
export function tick(state,ms,{visible=()=>true}={}){
  if(!Number.isFinite(ms)||ms<0)return state;
  const s=clone(state);s.now+=ms;const n=s.now;
  for(const p of Object.values(s.actors)){
    if(p.life==='down'&&n>=p.downUntil){p.life='spectator';p.downUntil=0;}
    if(p.attempt&&p.attempt.until<=n)p.attempt=null;
  }
  for(const p of Object.values(s.actors)){
    const a=p.targetAction;if(!a)continue;
    const ally=s.actors[a.target],d=s.entities[a.target];
    const blocked=!active(p)||p.revision!==a.revision||distance(p,a)>.35||
      a.kind==='revive'&&(ally?.life!=='down'||!reachable(s,p,ally,handbook.nun.reach,visible))||
      a.kind==='inspect'&&!reachable(s,p,d,handbook.occultist.reach,visible);
    if(blocked){p.targetAction=null;event(s,'interrupted',p.id,a.target);continue;}
    if(n<a.due)continue;p.targetAction=null;
    if(a.kind==='reload'&&p.bolts>0&&p.equip==='crossbow')p.loaded=true;
    if(a.kind==='swing'){p.cooldown=n+300;if(d?.type==='body'&&reachable(s,p,d,handbook.inquisitor.swordReach,visible))d.hp=cap(d.hp-handbook.inquisitor.swordDamage,0,100);}
    if(a.kind==='inspect'&&s.study.clues.length===0){const [f,m,l]=s.study.order;s.study.clues=[f+' abre la secuencia.',m+' va después de '+f+'.',l+' cierra la secuencia.'];}
    if(a.kind==='revive'&&ally?.life==='down'){ally.hp=35;ally.corruption=Math.min(ally.corruption,70);ally.life='active';ally.downUntil=0;}
    event(s,a.kind,p.id,a.target);
  }
  return s;
}
