const closeTo=(p,rooms,id,d=3.25)=>{
 const r=rooms.get(id);
 return !!r&&p?.area===id&&Math.abs(p.y-r.y)<.33&&Math.hypot(p.x-r.x,p.z-r.z)<d;
};
export function worldHint({map,mission:m,voiceEnabled:voice},p,rooms){
 if(!m||!p)return '';
 const area=p.area,near=(id,d)=>closeTo(p,rooms,id,d),occ=p.role==='occultist',priest=p.role==='priest';
 if(m.phase==='extraction'&&near(m.exit??m.locations?.exit)){
  const e=m.evacuation;if(e&&(e.safe<e.remaining||e.down))return 'Reuní a la Orden en la salida';
  return 'E · Confirmar extracción';
 }
 if(map==='abbey'){
  if(m.extras?.nearby?.inReach)return 'E · '+m.extras.nearby.label;
  if(m.orderSolved&&!m.tunnelUnlocked&&near(m.locations?.tunnel))return 'E · Abrir túnel de servicio';
  if(m.phase==='ritual'&&near(m.locations?.relic)&&priest)return voice?'Mantené Espacio para recitar':'El ritual requiere voz local';
  if(m.phase==='investigation'&&occ&&m.locations?.clues?.some(id=>near(id))){
   if(area===m.locations.lectern&&m.clues.length===3)return 'Ordená los sellos en el diario';
   if(!m.recorded?.includes(area))return 'E · Registrar pista';
  }
 }else if(map==='hospital'){
  if(area==='conducto'&&!m.tunnelUnlocked&&near(area))return 'E · Abrir pestillo';
  if(m.phase==='investigation'&&occ&&['archivo','botica'].includes(area)&&near(area)&&!m.read.some(r=>r.room===area))return 'E · Registrar pista';
  if(m.phase==='investigation'&&occ&&area==='recepcion'&&near(area)&&m.read.length===2)return 'Completá la matriz en el diario';
  if(m.phase==='stabilization'&&p.role==='nun'&&near('enfermeria'))return 'E · Estabilizar el relicario';
  if(m.phase==='cleansing'&&priest&&near(m.focus?.next))return voice?'Mantené Espacio frente al foco':'Los focos requieren voz local';
 }else if(map==='mansion'){
  if(m.orderSolved&&!m.tunnelUnlocked&&near('tunel'))return 'E · Abrir túnel';
  if(m.phase==='investigation'&&occ&&['biblioteca','despacho','trastero'].includes(area)&&near(area)&&!m.notes.some(n=>n.room===area))return 'E · Registrar marca';
  if(m.phase==='investigation'&&occ&&near('galeria')&&m.notes.length===3)return 'Ordená las marcas en el códice';
  if(m.phase==='ritual'&&priest&&near('camara'))return voice?'Mantené Espacio ante el ancla':'El ancla requiere voz local';
 }
 return '';
}
