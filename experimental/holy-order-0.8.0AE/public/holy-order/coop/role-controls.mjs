import {symbols,phrases} from '../roles/catalog.mjs';
import {ROLE_LABELS} from './protocol.mjs';
const messages={
  invalid_intent:'La sala no acepta esa acción.',slow_down:'Esperá un momento antes de repetir.',inactive:'No podés actuar en este estado.',unavailable:'Acercate al objetivo o revisá el requisito de la acción.',cast_unavailable:'El ritual anterior sigue abierto o el objetivo no está al alcance.',casting:'Ritual abierto. Esta sala todavía no tiene captura de voz.',cancelled:'Acción interrumpida.',equipped:'Arma equipada.',reloading:'Recargando…',shot:'Disparo ejecutado.',winding_up:'Preparando el golpe…',inspecting:'Examinando la inscripción…',solved:'Atril resuelto.',wrong_order:'La combinación no coincide.',heal:'Curación aplicada.',purify:'Corrupción reducida.',reviving:'Rescate en curso.',
};
export function createRoleControls({root,send}){
  const title=root.querySelector('h2'),actions=root.querySelector('.role-actions'),stats=root.querySelector('.role-stats'),
    report=root.querySelector('.role-report'),detail=root.querySelector('.role-detail'),clues=root.querySelector('.role-clues');
  let role=null,mode=null,voiceMode=null,self=null,rendered='',journal='',selected='priest',order=[],epoch=null;
  const button=(name,command)=>{
    const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>send(command());return b;
  };
  function choose(opts,label,init,onchange){
    const field=document.createElement('label'),box=document.createElement('select');field.append(label);
    for(const [val,name] of opts){const o=document.createElement('option');o.value=val;o.textContent=name;box.append(o);}
    box.value=init;box.onchange=()=>onchange(box.value);field.append(box);return field;
  }
  function setup(current,kind,voice){
    role=current;mode=kind;voiceMode=voice;title.textContent=ROLE_LABELS[role]??'Acciones de clase';
    selected='priest';order=['','',''];rendered=journal='';actions.replaceChildren();stats.replaceChildren();clues.replaceChildren();
    report.textContent='';
    const opts=Object.entries(ROLE_LABELS);
    const entries={
      priest:[button('Preparar ritual',()=>({type:'castBegin',id:Math.floor(performance.timeOrigin+performance.now()),target:'apparition',phrase:'away'}))],
      inquisitor:[
        button('Equipar ballesta',()=>({type:'equip',weapon:'crossbow'})),button('Disparar',()=>({type:'shoot',target:'devourer'})),
        button('Recargar',()=>({type:'reload'})),button('Equipar espada',()=>({type:'equip',weapon:'sword'})),
        button('Atacar con espada',()=>({type:'swing',target:'devourer'})),
      ],
      occultist:[
        button('Examinar inscripción',()=>({type:'inspect',target:'tablet'})),
        ...[0,1,2].map(i=>choose([['','Elegí…'],...symbols.map(s=>[s,s])],'Posición '+(i+1),'',s=>{order[i]=s;})),
        button('Confirmar combinación',()=>({type:'solve',target:'altar',order:[...order]})),
      ],
      nun:[
        choose(opts,'Aliado','priest',p=>{selected=p;}),
        button('Curar',()=>({type:'heal',target:selected})),button('Purificar',()=>({type:'purify',target:selected})),
        button('Rescatar',()=>({type:'revive',target:selected})),
      ],
    };
    actions.append(...(mode!=='lab'&&['occultist','priest'].includes(role)?[]:entries[role]??[]),button('Interrumpir',()=>({type:'cancel'})));
    detail.textContent=role==='priest'?(mode!=='lab'?(voice?(mode==='hospital'?'Con Vosk listo, mantené Espacio junto al foco activo o F cerca de la aparición.':'Ritual cooperativo: con Vosk listo, mantené Espacio ante la reliquia o F cerca de la aparición.'):'El ritual cooperativo necesita iniciar el servidor con Vosk.'):'Preparación disponible para ensayo sin voz.'):role==='occultist'?(mode!=='lab'?(mode==='hospital'?'Usá los registros de botica y archivo para resolver la matriz en recepción.':'Usá el diario de misión para investigar y resolver el atril.'):'La inscripción solo se dibuja para el ocultista. Las pistas descubiertas se comparten.'):role==='inquisitor'?'Q: cambiar arma · R: recargar · X: atacar.':role==='nun'?'H: curar · J: purificar · V: rescatar al aliado elegido.':'Las acciones dependen de la posición. Confirmá el objetivo en el diario.';
  }
  function update(s,currentEpoch,kind,voice,mission){
    root.hidden=!s;
    if(!s){self=null;return;}
    if(role!==s.self.role||epoch!==currentEpoch||mode!==kind||voiceMode!==voice){epoch=currentEpoch;setup(s.self.role,kind,voice);}
    const p=s.self;self=p;const team=s.party.find(a=>a.id===role),dev=s.visibleEntities.find(e=>e.id==='devourer');
    const info=[team.hp+' HP',team.corruption+' corrupción'];
    if(role==='inquisitor')info.push(p.bolts+' virotes',p.loaded?'ballesta cargada':'ballesta descargada',dev?dev.hp+' HP del devorador':'Sin devorador a la vista');
    if(role==='nun')info.push(p.supply+' tratamientos');
    if(role==='occultist')info.push((['hospital','mansion'].includes(kind)?!!mission&&mission.phase!=='investigation':kind==='abbey'?mission?.orderSolved:s.journal.solved)?'atril resuelto':(kind==='mansion'?mission?.notes?.length??0:kind==='hospital'?mission?.read?.length??0:kind==='abbey'?mission?.clues?.length??0:s.journal.clues.length)+' pistas');
    if(role==='priest'&&p.ritual)info.push('Preparado: '+phrases.find(f=>f.id===p.ritual.phrase)?.text);
    if(p.channel)info.push('Acción en curso');
    const next=info.join(' · ');
    if(next!==rendered){rendered=next;stats.textContent=next;}
    const key=JSON.stringify(s.journal.clues);
    if(key!==journal){journal=key;clues.replaceChildren(...s.journal.clues.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));}
  }
  function shortcut(key){
    if(!self)return false;
    const commands=role==='inquisitor'?{
     KeyQ:{type:'equip',weapon:self.equip==='crossbow'?'sword':'crossbow'},
     KeyR:{type:'reload'},
     KeyX:{type:self.equip==='crossbow'?'shoot':'swing',target:'devourer'},
    }:role==='nun'?{
     KeyH:{type:'heal',target:selected},KeyJ:{type:'purify',target:selected},KeyV:{type:'revive',target:selected},
    }:{};
    if(!Object.hasOwn(commands,key))return false;send(commands[key]);return true;
  }
  return {update,shortcut,status(code){report.textContent=messages[code]??'Acción procesada.';}};
}
