import {handbook,phrases,symbols} from './catalog.mjs';
import {makeLesson,act,hazard,tick,publicJournal} from './rules.mjs';
const $=id=>document.getElementById(id);
let choice='priest',serial=0,attempt=0,phraseIndex=0,s=makeLesson(),last=performance.now(),world=0;
const brief={
 priest:'Probá la apertura y el cierre de un ritual. Un éxito repele temporalmente a la aparición; no la destruye.',
 inquisitor:'La ballesta tiene un virote cargado y doce disparos en total. La espada requiere preparar el golpe.',
 occultist:'Examiná la inscripción, leé las pistas y reconstruí el orden de los tres símbolos.',
 nun:'Tratamientos limitados para curar o purificar. El rescate de un caído tarda tres segundos y no consume tratamientos.',
};
const resultNames={cast_unavailable:'No se puede abrir ese intento.',casting:'Esperando resultado de ensayo.',repelled:'Aparición repelida.',repel_rejected:'Ritual rechazado, sin efecto.',equipped:'Arma equipada.',reloading:'Recargando…',shot:'Disparo aplicado.',winding_up:'Preparando el golpe…',inspecting:'Examinando la inscripción…',solved:'Atril resuelto.',wrong_order:'La secuencia no coincide.',heal:'Tratamiento aplicado.',purify:'Corrupción reducida.',reviving:'Inicio de rescate…',cancelled:'Acción cancelada.',unavailable:'No se cumple un requisito de la acción.'};
const cmd=(type,target='',extra={})=>act(s,choice,{type,target,...extra});
function execute(result){s=result.state;if(result.code==='repelled')phraseIndex=(phraseIndex+1)%phrases.length;$('feedback').textContent=resultNames[result.code]??'Acción no disponible.';paint();}
function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;}
const roleButtons=Object.entries(handbook).map(([id,r])=>[id,button(r.name,()=>{choice=id;setup();})]);
$('roles').append(...roleButtons.map(([,b])=>b));
$('reset').onclick=()=>{s=makeLesson(++serial);attempt=0;phraseIndex=0;setup();};
const selectors=[1,2,3].map(n=>{
 const l=document.createElement('label'), sel=document.createElement('select');sel.id='symbol'+n;
 l.append('Posición '+n);for(const value of ['Elegí…',...symbols]){const o=document.createElement('option');o.value=value==='Elegí…'?'':value;o.textContent=value;sel.append(o);}l.append(sel);return l;
});
$('order').append(...selectors);
function field(pairs){return pairs.map(([label,value])=>{const box=document.createElement('output'),title=document.createElement('small');title.textContent=label;box.append(title,String(value));return box;});}
function setup(){
 $('title').textContent=handbook[choice].name;$('job').textContent=handbook[choice].tool;$('brief').textContent=brief[choice];$('feedback').textContent='';
 for(const [id,b] of roleButtons)b.setAttribute('aria-pressed',String(id===choice));
 $('order').hidden=choice!=='occultist';
 for(const l of selectors)l.querySelector('select').value='';
 const extra={
  priest:[button('Empezar ritual de ensayo',()=>execute(cmd('castBegin','apparition',{id:++attempt,phrase:phrases[phraseIndex].id}))),button('Aceptar ensayo',()=>{const a=s.actors.priest.attempt;if(a)execute(cmd('castResult','',{id:a.id,phrase:a.phrase,accepted:true}));}),button('Rechazar ensayo',()=>{const a=s.actors.priest.attempt;if(a)execute(cmd('castResult','',{id:a.id,phrase:a.phrase,accepted:false}));})],
  inquisitor:[button('Equipar ballesta',()=>execute(cmd('equip','',{weapon:'crossbow'}))),button('Disparar al devorador',()=>execute(cmd('shoot','devourer'))),button('Recargar',()=>execute(cmd('reload'))),button('Equipar espada',()=>execute(cmd('equip','',{weapon:'sword'}))),button('Atacar con espada',()=>execute(cmd('swing','devourer')))],
  occultist:[button('Examinar inscripción',()=>execute(cmd('inspect','tablet'))),button('Confirmar combinación',()=>execute(cmd('solve','altar',{order:selectors.map(l=>l.querySelector('select').value)})))],
  nun:[button('Curar al sacerdote',()=>execute(cmd('heal','priest'))),button('Purificar al sacerdote',()=>execute(cmd('purify','priest'))),button('Simular caída del sacerdote',()=>{s=hazard(s,'priest',{damage:100});$('feedback').textContent='Sacerdote derribado.';paint();}),button('Rescatar al sacerdote',()=>execute(cmd('revive','priest')))],
 };
 $('controls').replaceChildren(...extra[choice],button('Interrumpir',()=>execute(cmd('cancel'))));paint();
}
let frameKey='',clueKey='';
function paint(){
 const p=s.actors[choice],pr=s.actors.priest,a=s.entities.apparition,d=s.entities.devourer, study=publicJournal(s);
 const view={
 priest:[['Frase',phrases[phraseIndex].text],['Aparición',a.repelledUntil>s.now?'Repelida':'Activa'],['Estado',p.attempt?'Recitando…':p.cooldown>s.now?'En recuperación':'Disponible']],
 inquisitor:[['Virotes totales',p.bolts],['Ballesta',p.loaded?'Cargada':'Descargada'],['Arma',p.equip==='sword'?'Espada':'Ballesta'],['Devorador',d.hp+' HP']],
 occultist:[['Pistas',study.clues.length+'/3'],['Atril',study.solved?'Resuelto':'No resuelto']],
 nun:[['Tratamientos',p.supply+'/3'],['Sacerdote',pr.hp+' HP · '+pr.life],['Corrupción',pr.corruption+'/100']],
 }[choice];
 if(p.targetAction)view.push(['Acción',Math.max(0,Math.ceil((p.targetAction.due-s.now)/100)/10)+' s']);
 const key=JSON.stringify(view);if(key!==frameKey){frameKey=key;$('metrics').replaceChildren(...field(view));}
 const ck=JSON.stringify(choice==='occultist'?study.clues:[]);if(ck!==clueKey){
  clueKey=ck;$('journal').replaceChildren(...JSON.parse(ck).map(t=>{const l=document.createElement('li');l.textContent=t;return l;}));
 }
}
setInterval(()=>{
 const n=performance.now();world+=Math.min(125,n-last);last=n;
 if(world<50)return;
 s=tick(s,world);world=0;paint();
},50);
setup();
