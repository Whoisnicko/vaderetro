import {mansion} from '../campaign/mansion-layout.mjs';
const names=new Map(mansion.rooms.map(r=>[r.id,r.name]));
const hints=Object.freeze({'rotating-shelf':'Lomo giratorio de la biblioteca','tower-chest':'Cofre de la torre','cook-reliquary':'Relicario de la cocinera'});
export function createMansionControls({root,send}){
 const stage=root.querySelector('.mansion-stage'),notice=root.querySelector('.mansion-notice'),notes=root.querySelector('.mansion-records');
 const open=root.querySelector('.mansion-interact'),secret=root.querySelector('.mansion-secret'),panel=root.querySelector('.mansion-fields'),
  solve=root.querySelector('.mansion-submit'),status=root.querySelector('.mansion-status');
 let m=null,me=null,epoch=null,stamp='',voice=false;
 const slots=Array.from({length:3},(_,i)=>{
  const label=document.createElement('label'),sel=document.createElement('select');label.textContent='Marca '+(i+1)+' ';label.append(sel);
  for(const value of ['', 'Cuervo','Roble','Llave']){const o=document.createElement('option');o.value=value;o.textContent=value||'Elegí…';sel.append(o);}
  panel.append(label);return sel;
 });
 solve.onclick=()=>send({type:'arrange',order:slots.map(s=>s.value)});
 secret.onclick=()=>send({type:'secret'});
 function interact(){
  const a=me?.area;if(!m)return;
  if(m.phase==='investigation'&&mansion.clues.some(c=>c.room===a&&!m.notes.some(n=>n.room===a)))return send({type:'inspect'});
  if(m.orderSolved&&a===mansion.tunnelLever&&!m.tunnelUnlocked)return send({type:'lever'});
  if(m.phase==='extraction'&&a===mansion.exit)return send({type:'exit'});
  if(m.phase==='ritual'&&a===mansion.relic){status.textContent=voice?'Sacerdote: mantené Espacio y recitá junto a la cámara.':'El ancla requiere voz local.';return;}
  status.textContent='No hay una interacción de misión disponible acá.';
 }
 open.onclick=interact;
 function update(state,p,id,enabled){
  root.hidden=!state;if(!state){m=me=null;return;}
  if(epoch!==id){epoch=id;stamp='';status.textContent='';for(const s of slots)s.value='';}
  m=state;me=p;voice=enabled;
  const area=names.get(p?.area)??'Conexión',team=m.evacuation;
  const label=m.goal+' · '+area+(m.phase==='extraction'&&team?' · En salida: '+team.safe+'/'+team.remaining+(team.down?' · Por rescatar: '+team.down:''):'');
  if(stage.textContent!==label)stage.textContent=label;
  const signal=m.notice??'Atajo oeste abierto; ala este accesible por salón o patio.';
  if(notice.textContent!==signal)notice.textContent=signal;
  const showCodex=m.phase==='investigation'&&p?.role==='occultist'&&p.area===mansion.lectern&&m.notes.length===3;
  panel.hidden=solve.hidden=!showCodex;
  secret.hidden=!mansion.secrets.some(s=>s.room===p?.area&&!m.secrets.includes(s.id)&&(s.id!=='cook-reliquary'||m.orderSolved));
  const key=JSON.stringify([m.notes,m.secrets]);
  if(key!==stamp){
   stamp=key;notes.replaceChildren(...[...m.notes.map(n=>names.get(n.room)+': '+n.text),...m.secrets.map(s=>hints[s])].map(x=>{const li=document.createElement('li');li.textContent=x;return li;}));
  }
 }
 return {update,interact,status(result){status.textContent=result.message??({slow_down:'Esperá antes de repetir.',inactive:'No podés actuar en este estado.'})[result.code]??'Acción de misión procesada.';}};
}
