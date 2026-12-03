import {hospital} from './hospital-layout.mjs';
import {makeHospitalRecords} from './hospital-records.mjs';
const points=new Map(hospital.rooms.map(r=>[r.id,{...r,y:hospital.floors.find(f=>f.id===r.floor).y}]));
const goals={
 investigation:'Registrá botica y archivo; completá la matriz en recepción.',
 stabilization:'La Monja debe estabilizar el relicario en enfermería.',
 cleansing:'Cerrá los dos focos en el orden revelado.',
 evacuation:'Regresá a la entrada con el relicario estabilizado.',
 complete:'Hospicio en calma; extracción completada.',
};
const at=(actor,id,radius=3.3)=>{
 const r=points.get(id);
 return !!r&&actor?.area===id&&Math.abs(actor.y-r.y)<.36&&Math.hypot(actor.x-r.x,actor.z-r.z)<radius;
};
const msg=(ok,code)=>({ok,code});
export function createHospitalMission(seed=0){
 const records=makeHospitalRecords(seed),read=new Set(),closed=[],focus=new Map(hospital.focus.map(f=>[f.id,f]));
 let phase='investigation',latch=false;
 function act(actor,command){
  if(!command||phase==='complete')return msg(false,'inactive');
  if(command.type==='inspect'&&phase==='investigation'){
   const entry=records.public.entries.find(e=>at(actor,e.room));
   if(actor?.role!=='occultist'||!entry)return msg(false,'inspect_unavailable');
   if(read.has(entry.room))return msg(false,'already_read');
   read.add(entry.room);return msg(true,'record_found');
  }
  if(command.type==='register'&&phase==='investigation'){
   if(actor?.role!=='occultist'||!at(actor,'recepcion')||read.size!==records.public.entries.length)return msg(false,'register_unavailable');
   const table=command.table;
   const valid=Array.isArray(table)&&table.length===3&&records.answer.every((a,i)=>{
    const b=table[i];
    return b&&Object.keys(b).length===3&&b.symbol===a.symbol&&b.room===a.room&&b.watch===a.watch;
   });
   if(!valid)return msg(false,'register_wrong');
   phase='stabilization';return msg(true,'register_solved');
  }
  if(command.type==='stabilize'&&phase==='stabilization'){
   if(actor?.role!=='nun'||!at(actor,hospital.stabilize.room))return msg(false,'stabilization_unavailable');
   phase='cleansing';return msg(true,'relic_stable');
  }
  if(command.type==='latch'){
   if(!at(actor,'conducto')||latch)return msg(false,'latch_unavailable');
   latch=true;return msg(true,'latch_open');
  }
  if(command.type==='exit'&&phase==='evacuation'&&at(actor,hospital.exit)){
   phase='complete';return msg(true,'extracted');
  }
  return msg(false,'mission_unavailable');
 }
 const next=()=>phase==='cleansing'?focus.get(records.focusOrder[closed.length]):null;
 function currentRitual(actor){
  const f=next();
  return actor?.role==='priest'&&f&&at(actor,f.room)?{focus:f.id,stage:closed.length}:null;
 }
 // Integrators must call this only after validating a bound voice verdict.
 // The offline navigator can call it from an explicitly marked QA control.
 function validatedRitual(actor,permit){
  const slot=currentRitual(actor);
  if(!slot||permit?.focus!==slot.focus||permit?.stage!==slot.stage)return msg(false,'focus_unavailable');
  closed.push(slot.focus);
  if(closed.length===focus.size)phase='evacuation';
  return msg(true,'focus_sealed');
 }
 function pressure(actor){
  if(phase==='complete')return 0;
  const f=hospital.focus.find(f=>!closed.includes(f.id)&&at(actor,f.room,5.1));
  return f?(f.id==='vault'?1.2:.85):0;
 }
 function snapshot(){
  const visible=records.public.entries.filter(x=>read.has(x.room)).map(({room,lines})=>({room,lines:[...lines]}));
  return {phase,goal:goals[phase],read:visible,marks:[...records.public.symbols],rooms:[...records.public.rooms],
   focusByMark:read.has('archivo')?{...records.public.focusByMark}:null,
   focus:phase==='cleansing'?{next:next()?.room??null,closed:[...closed]}:null,tunnelUnlocked:latch};
 }
 return {act,pressure,currentRitual,validatedRitual,snapshot};
}
