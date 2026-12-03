const places=Object.freeze({abbey:'Abadía del Silencio',hospital:'Hospital de la Misericordia',mansion:'Mansión de los Cuervos',lab:'Coro de piedra'});
const outcomes=Object.freeze({
  extracted:['Extracción completada','La Orden terminó la misión y se reunió en la salida.'],
  lab_timeout:['Se agotó el tiempo','La partida llegó a su límite sin completar la extracción.'],
  role_timeout:['No volvió un compañero','Terminó la reserva de su plaza y la partida no puede continuar.'],
  role_left:['Un compañero salió de la sala','La partida se detuvo antes de completar la misión.'],
  party_lost:['La Orden no logró salir','No queda ningún integrante capaz de continuar.'],
  priest_lost:['La Orden perdió a su Sacerdote','Sin el Sacerdote no se puede terminar el ritual.'],
});
function duration(ms){
  if(!Number.isSafeInteger(ms)||ms<0)return '';
  const seconds=Math.floor(ms/1000);
  return Math.floor(seconds/60)+' min '+String(seconds%60).padStart(2,'0')+' s';
}
export function roundResult(state){
  if(state?.phase!=='results')return null;
  const [title,reasonDetail]=Object.hasOwn(outcomes,state.reason)?outcomes[state.reason]:['Partida terminada','La sala ya no está en juego.'];
  const detail=state.map==='lab'&&state.reason==='lab_timeout'?'El laboratorio llegó al límite del ensayo.':reasonDetail;
  const durationText=duration(state.elapsedMs);
  const castle=Object.hasOwn(places,state.map)?places[state.map]:'';
  const meta=[castle,durationText].filter(Boolean).join(' · ');
  const mission=state.mission;
  let count=mission?.seal,goals=state.map==='abbey'||state.map==='mansion'?3:0,label='Sellos confirmados';
  if(state.map==='hospital'&&mission){
    goals=2;label='Focos purificados';
    count=['extraction','complete'].includes(mission.phase)?2:Array.isArray(mission.focus?.closed)?mission.focus.closed.length:mission.phase==='investigation'?0:null;
  }
  const progress=goals&&Number.isSafeInteger(count)&&count>=0&&count<=goals?label+': '+count+' de '+goals+'.':'';
  return {title,detail,meta,progress};
}
