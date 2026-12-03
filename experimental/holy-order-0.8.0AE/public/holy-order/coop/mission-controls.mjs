import {abbeySymbols} from '../abbey/mission.mjs';
import {abbey} from '../abbey/layout.mjs';
const text={investigation:'Investigación: reuní tres pistas y resolvé el atril.',ritual:'Cripta abierta. Los sellos cooperativos quedan pendientes de voz real.',extraction:'Regresen al atrio y reúnan a la Orden.',complete:'Misión completada.'};
const errors={invalid_mission_intent:'Acción de misión inválida.',mission_unavailable:'La misión no admite esa acción acá.',wrong_role:'El Ocultista registra las pistas y resuelve el atril.',too_far:'Acercate al centro del espacio.',slow_down:'Esperá antes de repetir.',inactive:'No podés actuar en este estado.'};
const rooms=new Map(abbey.rooms.map(x=>[x.id,x.name]));
export function createMissionControls({root,send}){
 const objective=root.querySelector('.objective'),clues=root.querySelector('.mission-clues'),order=root.querySelector('.mission-order'),
   actions=root.querySelector('.mission-actions'),feedback=root.querySelector('.mission-result');
 const discovery=document.createElement('ul');discovery.className='extra-found';actions.after(discovery);
 let extraKey='',model=null,player=null,clueKey='',epoch=null,voice=false;
 const op=document.createElement('button');op.textContent='Interactuar en la sala';op.type='button';op.onclick=run;
 const solve=document.createElement('button');solve.textContent='Confirmar sellos';solve.type='button';solve.onclick=()=>send({type:'solve',order:options.map(s=>s.value)});
 const options=abbeySymbols.map((_,i)=>{
   const label=document.createElement('label');label.textContent='Sello '+(i+1);const sel=document.createElement('select');
   for(const v of ['',...abbeySymbols]){const item=document.createElement('option');item.value=v;item.textContent=v||'Elegí…';sel.append(item);}
   label.append(sel);order.append(label);return sel;
 });
 const extra=document.createElement('button');extra.type='button';extra.hidden=true;
 extra.onclick=()=>send({type:'extra'});
 order.append(solve);actions.append(op,extra);
 function run(){
  const pos=player?.area,m=model;
  if(m?.phase==='investigation'&&player?.role==='occultist'&&m.locations.clues.includes(pos)&&!m.extras?.nearby?.inReach)return send({type:'inspect'});
  if(m&&pos===m.locations.tunnel&&m.orderSolved&&!m.tunnelUnlocked)return send({type:'lever'});
  if(m?.phase==='extraction'&&pos===m.locations.exit)return send({type:'exit'});
  if(m?.phase==='ritual'&&pos===m.locations.relic){feedback.textContent=voice?'Sacerdote: activá el micrófono, mantené Espacio y recitá la frase indicada.':'La voz está desactivada en este servidor local.';return;}
  if(m?.extras?.nearby?.inReach)return send({type:'extra'});
  feedback.textContent='No hay una interacción de misión disponible acá.';
 }
 return {interact:run,
   update(next,p,roomEpoch,enabled){
     root.hidden=!next;if(!next){model=null;player=null;return;}
     if(epoch!==roomEpoch){epoch=roomEpoch;feedback.textContent='';options.forEach(s=>{s.value='';});}
     model=next;player=p;voice=enabled;
     const room=rooms.get(p?.area);objective.textContent=(voice&&next.phase==='ritual'?'Cripta abierta. Sacerdote: recitá ante la reliquia.':text[next.phase])+(room?' · '+room:'');
     if(next.phase==='extraction'&&next.evacuation){
       const t=next.evacuation;objective.textContent+=' · En el atrio: '+t.safe+'/'+t.remaining+(t.down?' · Por rescatar: '+t.down:'');
     }
     const target=next.extras?.nearby,found=next.extras?.found??[];
     extra.hidden=!target;extra.disabled=!!target&&!target.inReach;
     if(target)extra.textContent=target.label+(target.inReach?'':' · acercate');
     const extras=JSON.stringify(found);
     if(extras!==extraKey){extraKey=extras;discovery.replaceChildren(...found.map(v=>{const li=document.createElement('li');li.textContent=v.name+': '+v.details;return li;}));}
     const canSolve=p?.role==='occultist'&&next.phase==='investigation'&&next.clues.length===3&&p.area===next.locations.lectern;
     order.hidden=!canSolve;
     const key=JSON.stringify(next.clues);
     if(clueKey!==key){clueKey=key;clues.replaceChildren(...next.clues.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));}
   },
   status(result){feedback.textContent=result.message??errors[result.code]??'Acción de misión procesada.';},
 };
}
