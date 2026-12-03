import {handbook,phrases,symbols} from '../../public/holy-order/roles/catalog.mjs';
import {act,hazard,makeLesson,publicJournal,tick} from '../../public/holy-order/roles/rules.mjs';

const validRole=role=>Object.hasOwn(handbook,role);
const roster=Object.freeze(['priest','inquisitor','occultist','nun']);
const entityKinds=Object.freeze(['apparition','devourer','tablet','altar']);
const targetKeys=['target'];
const actionKeys=Object.freeze({
  cancel:[],equip:['weapon'],shoot:targetKeys,reload:[],swing:targetKeys,inspect:targetKeys,
  solve:['target','order'],heal:targetKeys,purify:targetKeys,revive:targetKeys,
  castBegin:['id','target','phrase'],
});
const commandKey=(type,x)=>Object.hasOwn(actionKeys,type)&&Object.keys(x).length===actionKeys[type].length+1&&actionKeys[type].every(k=>Object.hasOwn(x,k));
function validIntent(x){
  if(!x||Array.isArray(x)||typeof x!=='object'||!commandKey(x.type,x))return false;
  if(Object.hasOwn(x,'target')&&!roster.includes(x.target)&&!entityKinds.includes(x.target))return false;
  if(Object.hasOwn(x,'weapon')&&!['crossbow','sword'].includes(x.weapon))return false;
  if(Object.hasOwn(x,'order')&&(!Array.isArray(x.order)||x.order.length!==3||x.order.some(v=>!symbols.includes(v))))return false;
  if(x.type==='castBegin'&&(!Number.isSafeInteger(x.id)||x.id<0||!phrases.some(p=>p.id===x.phrase)))return false;
  return true;
}
export function createRoleSession({seed=0,visible,positions,campaign=false}={}){
  let s=makeLesson(seed),threats=!campaign;
  if(campaign){s.actors.priest.hp=100;s.actors.priest.corruption=0;}
  if(positions?.entities)for(const [id,pos] of Object.entries(positions.entities)){
    if(Object.hasOwn(s.entities,id)&&[pos?.x,pos?.y,pos?.z].every(Number.isFinite)){
      Object.assign(s.entities[id],{x:pos.x,y:pos.y,z:pos.z});
    }
  }
  const options={visible};
  function apply(role,x){
    if(!validRole(role)||!validIntent(x))return {ok:false,code:'invalid_intent'};
    if(!threats&&['apparition','devourer'].includes(x.target))return {ok:false,code:'unavailable'};
    return use(role,x);
  }
  function use(role,x){const {state,ok,code}=act(s,role,x,options);s=state;return {ok,code};}
  return {
    apply,
    // Separate from public player intents. A transport may later wire this to the
    // explicitly authorized client recognition path and enforce per-session binding.
    finalizeRitual({id,phrase,accepted}={}){
      if(!Number.isSafeInteger(id)||typeof accepted!=='boolean'||!phrases.some(p=>p.id===phrase))return {ok:false,code:'invalid_verdict'};
      return use('priest',{type:'castResult',id,phrase,accepted});
    },
    repelSlot(){
      const p=s.actors.priest,e=s.entities.apparition,phrase=phrases[0];
      if(!threats||p.life!=='active'||e.hp<=0||e.repelledUntil>s.now||p.cooldown>s.now||Math.hypot(p.x-e.x,p.y-e.y,p.z-e.z)>handbook.priest.reach||!(visible?.(s,p,e)??true))return null;
      return {purpose:'repel',stage:0,phrase};
    },
    acceptRepel(id,phrase){
      if(phrase!==phrases[0].id||!Number.isSafeInteger(id))return false;
      const begin=use('priest',{type:'castBegin',id,target:'apparition',phrase});
      if(!begin.ok)return false;
      return use('priest',{type:'castResult',id,phrase,accepted:true}).code==='repelled';
    },
    enableThreats(){threats=true;},
    banishSpirit(){s.entities.apparition.hp=0;},
    supply(role,kind,quantity){
      const p=validRole(role)?s.actors[role]:null;
      if(!p||p.life!=='active'||!Number.isSafeInteger(quantity)||quantity<1||quantity>3)return 0;
      const slot=role==='inquisitor'&&kind==='bolts'?'bolts':role==='nun'&&kind==='treatment'?'supply':null;
      if(!slot)return 0;
      const limit=slot==='bolts'?12:3,added=Math.max(0,Math.min(limit-p[slot],quantity));
      p[slot]+=added;return added;
    },
    enemy(id){const e=s.entities[id];return e&&['spirit','body'].includes(e.type)?{...e}:null;},
    setEnemyPosition(id,p){const e=s.entities[id];if(e&&['spirit','body'].includes(e.type)&&[p.x,p.y,p.z].every(Number.isFinite))Object.assign(e,{x:p.x,y:p.y,z:p.z});},
    now(){return s.now;},
    life(role){return validRole(role)?s.actors[role].life:null;},
    position(role,p){
      // Only this closure owns the live state. Movement does not require copying
      // inventories, channels, history and enemies once per role and tick.
      const actor=validRole(role)?s.actors[role]:null;
      if(actor?.life==='active'&&Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&Number.isFinite(p?.z)){
        actor.x=p.x;actor.y=p.y;actor.z=p.z;
      }
    },
    hazard(role,e){if(validRole(role))s=hazard(s,role,e);},
    advance(ms){if(Number.isFinite(ms)&&ms>=0&&ms<=100)s=tick(s,ms,options);},
    snapshot(role){
      if(!validRole(role))return null;
      const p=s.actors[role],a=p.attempt,c=p.targetAction;
      return {now:s.now,party:Object.values(s.actors).map(({id,hp,corruption,life})=>({id,hp,corruption,life})),
        visibleEntities:[...Object.values(s.entities)].filter(e=>(e.type!=='clue'||role==='occultist')&&(threats||!['spirit','body'].includes(e.type))).map(({id,type,x,y,z,hp,repelledUntil})=>({id,type,x,y,z,hp,repelledUntil})),
        self:{role,bolts:p.bolts,loaded:p.loaded,equip:p.equip,supply:p.supply,channel:c?{kind:c.kind,due:c.due}:null,ritual:a?{id:a.id,phrase:a.phrase,until:a.until}:null},
        journal:publicJournal(s),events:s.events.map(e=>({...e})),
      };
    },
  };
}
