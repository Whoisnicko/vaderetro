import {createHospitalMission} from '../../public/holy-order/campaign/hospital-mission.mjs';
import {hospital} from '../../public/holy-order/campaign/hospital-layout.mjs';
import {compileAbbey} from '../../public/holy-order/abbey/geometry.mjs';
import {phrases} from '../../public/holy-order/roles/catalog.mjs';
export const hospitalWorld=compileAbbey(hospital);
const exact=(x,...keys)=>Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const message={
 inactive:'El hospicio ya fue evacuado.',inspect_unavailable:'El Ocultista debe acercarse al registro.',
 already_read:'Ese registro ya está en el diario.',record_found:'Registro compartido con el equipo.',
 register_unavailable:'El Ocultista necesita ambas notas y debe acercarse a recepción.',
 register_wrong:'La matriz no coincide con los registros.',register_solved:'El código del hospicio está resuelto.',
 stabilization_unavailable:'La Monja debe llegar al relicario en enfermería.',relic_stable:'El relicario está estable.',
 latch_open:'Pestillo abierto. La ruta de servicio ya es transitable.',latch_unavailable:'El pestillo solo se alcanza desde el conducto.',
 extracted:'El equipo salió del hospicio.',mission_unavailable:'No hay una interacción disponible en este espacio.',
};
export function createHospitalSession(seed){
 const sim=createHospitalMission(seed);
 let state=sim.snapshot();
 const normalize=()=>state.phase==='evacuation'?'extraction':state.phase;
 function apply(role,position,c){
  if(!c||Array.isArray(c)||typeof c!=='object')return {ok:false,code:'invalid_mission_intent'};
  const valid=c.type==='register'?exact(c,'type','table'):['inspect','stabilize','latch','exit'].includes(c.type)&&exact(c,'type');
  if(!valid)return {ok:false,code:'invalid_mission_intent'};
  const r=sim.act({...position,role},c);if(r.ok)state=sim.snapshot();
  return {...r,message:message[r.code]};
 }
 const ritualSlot=(role,position)=>{
   const next=sim.currentRitual({...position,role});
   return next?{stage:next.stage,phrase:phrases[(seed+next.stage*2)%phrases.length]}:null;
 };
 function seal(stage,role,position){
  const actor={...position,role},slot=sim.currentRitual(actor);
  if(!slot||slot.stage!==stage||!sim.validatedRitual(actor,slot).ok)return false;
  state=sim.snapshot();return true;
 }
 const locks=()=>({tunnelUnlocked:state.tunnelUnlocked});
 return {apply,ritualSlot,seal,locks,phase:normalize,pressure:sim.pressure,
  snapshot:()=>({...structuredClone(state),phase:normalize(),kind:'hospital',exit:hospital.exit})};
}
