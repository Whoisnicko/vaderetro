import {mansion} from '../../public/holy-order/campaign/mansion-layout.mjs';
import {createMansionMission} from '../../public/holy-order/campaign/mansion-mission.mjs';
import {compileAbbey} from '../../public/holy-order/abbey/geometry.mjs';
export const mansionWorld=compileAbbey(mansion);

const replies={
 inactive:'La Mansión ya está cerrada.',
 mark_found:'Marca compartida con la Orden.',inspect_unavailable:'El Ocultista tiene que acercarse a una marca sin registrar.',
 codex_unavailable:'El Ocultista necesita las tres marcas y debe acercarse a la galería.',mark_order_wrong:'El orden no coincide con el códice.',
 codex_solved:'Se abrió la cámara de la bodega.',shortcut_open:'Atajo de servicio abierto.',
 lever_unavailable:'La palanca solo se alcanza desde dentro del túnel, con la cámara desbloqueada.',
 secret_found:'Escondite registrado en el códice.',secret_unavailable:'No hay un escondite nuevo en este espacio.',
 extracted:'La Orden regresó al vestíbulo.',exit_unavailable:'Primero cerrá el ancla y reuní a la Orden en el vestíbulo.',
};
export function createMansionSession(seed,clock){
 const sim=createMansionMission(mansionWorld,seed);
 let state=sim.snapshot();
 function apply(role,body,action){
  if(!action||Array.isArray(action)||typeof action!=='object')return {ok:false,code:'invalid_mission_intent'};
  if(Object.keys(action).length!==(action.type==='arrange'?2:1)||!['arrange','inspect','secret','lever','exit'].includes(action.type)){
   return {ok:false,code:'invalid_mission_intent'};
  }
  const r=sim.act({...body,role},action,clock());if(r.ok)state=sim.snapshot();
  return {...r,message:replies[r.code]};
 }
 function seal(stage,role,body){
  const result=sim.validatedRitual({...body,role},stage);
  if(result.ok)state=sim.snapshot();return result.ok;
 }
 function advance(t,actors){
  if(state.warningUntil===null||t<state.warningUntil)return;
  sim.advance(t,actors);state=sim.snapshot();
 }
 const locks=()=>({westOpen:state.westOpen,eastOpen:state.eastOpen,orderSolved:state.orderSolved,tunnelUnlocked:state.tunnelUnlocked});
 return {apply,seal,advance,locks,phase:()=>state.phase,ritualSlot:(role,body)=>sim.ritualSlot({...body,role}),
  snapshot:()=>({...structuredClone(state),kind:'mansion',exit:mansion.exit})};
}
