import {ROLES} from './protocol.mjs';

const investigate=Object.freeze({
 priest:'Acompañá al Ocultista hasta que complete el diario.',
 inquisitor:'Mantené despejado el camino del Ocultista.',
 occultist:'Acercate a una inscripción y registrala con E.',
 nun:'Seguí con el grupo y reservá los tratamientos.',
});
const ritual=Object.freeze({
 priest:'Acercate a la reliquia. Activá la voz local si todavía no está lista.',
 inquisitor:'Cubrí al Sacerdote mientras recita.',
 occultist:'Acompañá al Sacerdote hasta la reliquia y vigilá el paso.',
 nun:'Asistí al grupo si recibe daño o corrupción.',
});
const briefByPhase=Object.freeze({
 investigation:{priest:'Acompañá al Ocultista',inquisitor:'Despejá el camino',occultist:'Registrá inscripciones',nun:'Seguí con el grupo'},
 ritual:{priest:'Recitá ante la reliquia',inquisitor:'Cubrí al Sacerdote',occultist:'Vigilá el paso',nun:'Asistí al grupo'},
});
const progress=(value,max)=>Number.isInteger(value)&&value>=0&&value<=max?value+' de '+max:'';
function count(label,value,max){
 const n=progress(value,max);
 return n?label+': '+n:'';
}
export function abbeyObjective(state,role,life){
 const m=state?.mission;
 if(state?.map!=='abbey'||state.phase!=='playing'||!m||!ROLES.includes(role))return null;
 if(life==='down')return {status:'Estás caído',brief:'Esperá un rescate',next:'Esperá un rescate. La Orden no puede extraer mientras sigas caído.'};
 if(life==='spectator')return {status:'Estás observando',brief:'Seguí el diario',next:'Seguí el avance de la Orden en el diario.'};
 if(m.phase==='investigation')return {
   status:count('Pistas registradas',m.clues?.length,3)||'Investigación',
   brief:m.clues?.length===3?'Volvé al atril':briefByPhase.investigation[role],
   next:m.clues?.length===3?(role==='occultist'?'Volvé al atril y confirmá el orden en el diario.':'Acompañá al Ocultista al atril.') :investigate[role],
 };
 if(m.phase==='ritual')return {
   status:count('Sellos confirmados',m.seal,3)||'Ritual',
   brief:state.voiceEnabled!==true?'La voz está desactivada':briefByPhase.ritual[role],
   next:state.voiceEnabled!==true?'La voz está desactivada en esta sala. Se puede explorar, pero no completar los sellos.':ritual[role],
 };
 if(m.phase==='extraction'){
   const e=m.evacuation;
   const valid=Number.isInteger(e?.remaining)&&e.remaining>=1&&e.remaining<=4;
   const status=valid?count('En el atrio',e.safe,e.remaining):'Extracción';
   const down=Number.isInteger(e?.down)&&e.down>0&&e.down<=4;
   const ready=valid&&e.safe===e.remaining;
   return {status:status||'Extracción',brief:down?'Hay un aliado caído':ready?'Confirmá con E':'Reuní a la Orden',next:down?(role==='nun'?'Rescatá al compañero caído antes de confirmar la salida.':'Avisale a la Monja si un compañero necesita rescate.'):
     ready?'La Orden está reunida. Confirmá la salida con E en el atrio.':'Volvé al atrio y reuní a la Orden.'};
 }
 return null;
}
