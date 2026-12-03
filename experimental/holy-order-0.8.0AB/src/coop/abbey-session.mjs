import {abbey} from '../../public/holy-order/abbey/layout.mjs';
import {compileAbbey} from '../../public/holy-order/abbey/geometry.mjs';
import {newMission,briefMission,applyMission,abbeySymbols,sealStage} from '../../public/holy-order/abbey/mission.mjs';
export const abbeyWorld=compileAbbey();
const messages={
 invalid_mission_intent:'Acción de misión inválida.',mission_unavailable:'La misión no admite esa acción.',wrong_role:'El Ocultista registra las pistas y resuelve el atril.',
 too_far:'Acercate al centro del espacio.',ritual_not_connected:'La captura de voz todavía no está conectada en esta sala.',
};
export {messages as missionErrors};
export function validMissionAction(action){
 if(!action||typeof action!=='object'||Array.isArray(action))return false;
 const type=action.type,keys=Object.keys(action);
 if(['inspect','lever','exit'].includes(type))return keys.length===1;
 return type==='solve'&&keys.length===2&&Array.isArray(action.order)&&action.order.length===3&&action.order.every(v=>abbeySymbols.includes(v));
}
export function createAbbeySession(seed=0){
 let current=newMission(seed);
 function apply(role,actor,action){
   if(!validMissionAction(action))return {ok:false,code:'invalid_mission_intent'};
   if(['inspect','solve'].includes(action.type)&&role!=='occultist')return {ok:false,code:'wrong_role'};
   const r=abbeyWorld.rooms.get(actor.area);
   if(!r||Math.abs(r.y-actor.y)>.35||Math.hypot(actor.x-r.x,actor.z-r.z)>3.55)return {ok:false,code:'too_far'};
   const before=current;
   current=applyMission(current,r.id,action);
   const changed=current.phase!==before.phase||current.discovered.length!==before.discovered.length||current.tunnelUnlocked!==before.tunnelUnlocked;
   return {ok:changed,code:changed?'mission_updated':'mission_unavailable',message:changed&&action.type==='exit'?'La Orden salió de la abadía.':current.last};
 }
 function ritualSlot(role,actor){
   if(role!=='priest'||current.phase!=='ritual'||actor.area!==abbey.relic)return null;
   const r=abbeyWorld.rooms.get(abbey.relic);
   if(Math.abs(actor.y-r.y)>.35||Math.hypot(actor.x-r.x,actor.z-r.z)>3.55)return null;
   return {phrase:{...current.verses[current.seal]},stage:current.seal};
 }
 function seal(stage){
   const next=sealStage(current,abbey.relic,stage);
   if(next.seal===current.seal)return false;
   current=next;return true;
 }
 const locks=()=>({orderSolved:current.orderSolved,tunnelUnlocked:current.tunnelUnlocked});
 return {apply,locks,ritualSlot,seal,phase:()=>current.phase,snapshot(){
   const recorded=abbey.clues.filter(c=>current.discovered.includes(c.id)).map(c=>c.room);
   const v=briefMission(current);return {...v,recorded,locations:{clues:abbey.clues.map(c=>c.room),lectern:abbey.lectern,relic:abbey.relic,tunnel:abbey.tunnelLever,exit:abbey.exit}};
 }};
}
