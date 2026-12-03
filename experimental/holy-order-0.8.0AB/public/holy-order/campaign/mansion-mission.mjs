import {mansion} from './mansion-layout.mjs';
import {makeMansionPuzzle} from './mansion-puzzle.mjs';
import {createMansionLocks} from './mansion-locks.mjs';
import {phrases} from '../roles/catalog.mjs';

const out=(ok,code)=>({ok,code});
const tags={
 investigation:'Reuní tres marcas de familia y completá el códice en galería.',
 ritual:'Bajá por cocina. Exorcizá los tres sellos en la cámara de la bodega.',
 extraction:'Volvé al vestíbulo. Podés abrir la vía corta desde el túnel.',
 complete:'La Orden salió de la mansión.',
};
export function createMansionMission(world,seed=0){
 const n=Number.isSafeInteger(seed)?Math.abs(seed)%6:0,puzzle=makeMansionPuzzle(n);
 const gates=createMansionLocks(world),read=new Set(),found=new Set();
 const seals=Array.from({length:3},(_,i)=>phrases[(n+i)%phrases.length]);
 let phase='investigation',orderSolved=false,tunnelUnlocked=false,seal=0;
 function near(actor,id,radius=3.3){
  const r=world.rooms.get(id);
  return r&&actor?.area===id&&Math.abs(actor.y-r.y)<.35&&Math.hypot(actor.x-r.x,actor.z-r.z)<radius;
 }
 function act(actor,command,time=0){
  if(!command||phase==='complete')return out(false,'inactive');
  switch(command.type){
   case 'inspect': {
    const evidence=puzzle.notes.find(x=>near(actor,x.room));
    if(phase!=='investigation'||actor?.role!=='occultist'||!evidence||read.has(evidence.room))return out(false,'inspect_unavailable');
    read.add(evidence.room);if(read.size===2)gates.request('east',time);
    return out(true,'mark_found');
   }
   case 'arrange':{
    const order=command.order;
    if(phase!=='investigation'||actor?.role!=='occultist'||!near(actor,mansion.lectern)||read.size<3)return out(false,'codex_unavailable');
    if(!Array.isArray(order)||order.length!==3||puzzle.order.some((x,i)=>x!==order[i]))return out(false,'mark_order_wrong');
    phase='ritual';orderSolved=true;gates.request('west',time);
    return out(true,'codex_solved');
   }
   case 'lever':
    if(!near(actor,mansion.tunnelLever)||tunnelUnlocked||!orderSolved)return out(false,'lever_unavailable');
    tunnelUnlocked=true;return out(true,'shortcut_open');
   case 'secret':{
    const id=mansion.secrets.find(s=>(s.id!=='cook-reliquary'||orderSolved)&&near(actor,s.room));
    if(!id||found.has(id.id))return out(false,'secret_unavailable');
    found.add(id.id);return out(true,'secret_found');
   }
   case 'exit':
    if(phase!=='extraction'||!near(actor,mansion.exit))return out(false,'exit_unavailable');
    phase='complete';return out(true,'extracted');
   default:return out(false,'mission_unavailable');
  }
 }
 function ritualSlot(actor){
  return phase==='ritual'&&actor?.role==='priest'&&near(actor,mansion.relic)?{stage:seal,phrase:{...seals[seal]}}:null;
 }
 function validatedRitual(actor,stage){
  const permit=ritualSlot(actor);
  if(!permit||permit.stage!==stage)return out(false,'seal_unavailable');
  seal++;if(seal===seals.length)phase='extraction';
  return out(true,'seal_applied');
 }
 return {act,ritualSlot,validatedRitual,advance:(time,actors)=>gates.advance(time,actors),
  snapshot:()=>({phase,goal:tags[phase],orderSolved,tunnelUnlocked,seal,...gates.snapshot(),
   notes:puzzle.notes.filter(x=>read.has(x.room)).map(x=>({...x})),marks:[...puzzle.marks],secrets:[...found]})};
}
