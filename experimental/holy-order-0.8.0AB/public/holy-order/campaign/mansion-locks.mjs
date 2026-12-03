import {body} from '../movement.mjs';

const keys=Object.freeze({west:'westOpen',east:'eastOpen'});
const intersects=(gate,actor)=>{
 const [x0,x1,z0,z1,y0,y1]=gate.box;
 // Margin covers a full 20 Hz running step plus body radius.
 const margin=body.radius+.32;
 return actor&&[actor.x,actor.y,actor.z].every(Number.isFinite)
  &&actor.x>=x0-margin&&actor.x<=x1+margin&&actor.z>=z0-margin&&actor.z<=z1+margin
  &&actor.y<=y1+.1&&actor.y+body.eye>=y0-.12;
};
export function createMansionLocks(world,{warningMs=2400}={}){
 const current={westOpen:true,eastOpen:false};
 let pending=null,notice=null;
 function request(side,time){
  if(!Object.hasOwn(keys,side)||!Number.isFinite(time)||pending?.side===side)return false;
  const open=keys[side],shut=keys[side==='east'?'west':'east'];
  if(current[open]&&!current[shut]&&!pending)return false;
  current[open]=true;
  pending={side,shut,at:time+warningMs};
  notice=side==='east'?'El ala este queda abierta. La puerta oeste va a cerrarse.':'El ala oeste queda abierta. La puerta este va a cerrarse.';
  return true;
 }
 function advance(time,actors=[]){
  if(!pending||!Number.isFinite(time)||time<pending.at)return false;
  if(world.gates.filter(g=>g.requires===pending.shut).some(g=>actors.some(a=>intersects(g,a)))){
   notice='Hay alguien cruzando. La sala mantiene abiertas ambas rutas.';
   return false;
  }
  current[pending.shut]=false;
  notice=pending.side==='east'?'Ala este abierta.':'Ala oeste abierta.';
  pending=null;return true;
 }
 return {request,advance,snapshot:()=>({...current,warningUntil:pending?.at??null,notice})};
}
