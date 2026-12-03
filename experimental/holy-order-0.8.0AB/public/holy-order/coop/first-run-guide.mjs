import {ROLE_LABELS} from './protocol.mjs';

const firstStep=Object.freeze({
  priest:'Acompañá al Ocultista y prepará el micrófono antes de que lo necesites. Con voz habilitada, F sirve para repeler y Espacio para un sello.',
  inquisitor:'Abrí paso cuando aparezca una amenaza física. Q cambia de arma, R recarga y X ataca. No gastes virotes si no tenés un objetivo a la vista.',
  occultist:'Buscá inscripciones y acercate para registrarlas con E. Lo que descubras aparece en el diario compartido.',
  nun:'Elegí a un aliado en Acciones de clase. H cura, J reduce corrupción y V rescata a un compañero caído que esté al alcance.',
});
const currentStep=Object.freeze({
  investigation:'Arranquen juntos desde el atrio. El Ocultista registra las pistas; consulten el diario para decidir adónde ir.',
  ritual:'Reúnanse cerca de la reliquia. Cuiden al Sacerdote mientras sigue las indicaciones del ritual.',
  extraction:'Vuelvan juntos al atrio. Si hay alguien caído, rescátenlo antes de intentar salir.',
  complete:'El recorrido terminó. Revisen el resultado de la sala.',
});
export function abbeyFirstRun({map,role,phase,voiceEnabled}={}){
  if(map!=='abbey'||!Object.hasOwn(firstStep,role))return null;
  return {
    role:ROLE_LABELS[role],
    firstStep:firstStep[role],
    current:Object.hasOwn(currentStep,phase)?currentStep[phase]:'Elijan un rol por persona. Cuando las cuatro plazas estén listas, el anfitrión inicia el recorrido.',
    voice:role!=='priest'?'':voiceEnabled===false?'La voz está desactivada en esta sala: no se puede completar el ritual con esta configuración.':'Para preparar la voz, usá Activar micrófono local una vez iniciado el recorrido. El audio queda en este navegador.',
  };
}
export function createAbbeyGuide(root){
  const fields=Object.fromEntries(['role','firstStep','current','voice'].map(key=>[key,root.querySelector('[data-guide="'+key+'"]')]));
  return {update(context){
    const guide=abbeyFirstRun(context);root.hidden=!guide;
    if(!guide)return;
    for(const [key,el] of Object.entries(fields)){
      if(el.textContent!==guide[key])el.textContent=guide[key];
      if(key==='voice')el.hidden=!guide[key];
    }
  }};
}
