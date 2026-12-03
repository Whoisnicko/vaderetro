import {hospital} from '../campaign/hospital-layout.mjs';
const names=new Map(hospital.rooms.map(r=>[r.id,r.name]));
const opts=['Espiral','Campana','Hoja'],rooms=['Sala norte','Enfermería','Aislamiento'];
const error={
 invalid_mission_intent:'La sala rechazó esa acción de misión.',slow_down:'Esperá un momento antes de repetir.',
 inactive:'No podés actuar en este estado.',team_not_ready:'Todavía falta reunir al equipo en la entrada.',
};
export function createHospitalControls({root,send}){
 const status=root.querySelector('.hospital-status'),records=root.querySelector('.hospital-records'),stage=root.querySelector('.hospital-stage');
 const action=root.querySelector('.hospital-interact'),fields=root.querySelector('.hospital-fields'),submit=root.querySelector('.hospital-submit'),target=root.querySelector('.hospital-focus');
 let m=null,me=null,stamp='',epoch=null,voice=false;
 const rows=Array.from({length:3},(_,i)=>{
  const row=document.createElement('div'),span=document.createElement('span');span.textContent='Guardia '+(i+1);row.append(span);
  const select=(items,label)=>{
   const s=document.createElement('select');s.setAttribute('aria-label',label+' guardia '+(i+1));
   for(const value of ['',...items]){
    const item=document.createElement('option');item.value=value;item.textContent=value||'Elegí…';s.append(item);
   }
   row.append(s);return s;
  };
  const inputs=[select(opts,'Marca'),select(rooms,'Sala')];fields.append(row);return inputs;
 });
 function interact(){
  const area=me?.area;if(!m)return;
  if(m.phase==='investigation'&&['botica','archivo'].includes(area))return send({type:'inspect'});
  if(m.phase==='stabilization'&&area==='enfermeria')return send({type:'stabilize'});
  if(area==='conducto'&&!m.tunnelUnlocked)return send({type:'latch'});
  if(m.phase==='extraction'&&area===m.exit)return send({type:'exit'});
  if(m.phase==='cleansing'&&area===m.focus?.next){status.textContent=voice?'Sacerdote: mantené Espacio y recitá la frase indicada.':'Los focos requieren iniciar esta sala local con voz.';return;}
  status.textContent='No hay una interacción de misión disponible acá.';
 }
 action.onclick=interact;
 submit.onclick=()=>send({type:'register',table:rows.map(([symbol,room],i)=>({symbol:symbol.value,room:room.value,watch:i+1}))});
 function update(state,p,id,enabled){
  root.hidden=!state;if(!state){m=me=null;return;}
  if(epoch!==id){epoch=id;stamp='';status.textContent='';for(const row of rows)for(const item of row)item.value='';}
  m=state;me=p;voice=enabled;
  const area=names.get(p?.area)??'Conexión';
  const group=m.evacuation;
  const evacuation=m.phase==='extraction'&&group?' · En salida: '+group.safe+'/'+group.remaining+(group.down?' · Por rescatar: '+group.down:''):'';
  const heading=m.goal+' · '+area+evacuation;
  if(stage.textContent!==heading)stage.textContent=heading;
  target.textContent=m.focus?.next?'Próximo foco: '+names.get(m.focus.next):'';
  const show=m.phase==='investigation'&&p?.role==='occultist'&&p.area==='recepcion'&&m.read.length===2;
  fields.hidden=submit.hidden=!show;
  const changed=JSON.stringify(m.read);
  if(stamp!==changed){
   stamp=changed;records.replaceChildren(...m.read.flatMap(entry=>entry.lines.map(line=>{
    const li=document.createElement('li');li.textContent=names.get(entry.room)+': '+line;return li;
   })));
   if(m.focusByMark){
    const li=document.createElement('li');li.textContent='Marcas: '+Object.entries(m.focusByMark).map(([mark,id])=>mark+' → '+(id==='ward'?'Aislamiento':'Osario')).join('; ')+'.';records.append(li);
   }
  }
 }
 return {update,interact,status(result){status.textContent=result.message??error[result.code]??'Acción de misión procesada.';}};
}
