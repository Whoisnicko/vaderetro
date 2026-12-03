// Private P1 prototype. Not selectable by the public or local beta room.
const setup={
 basement:{y:-4.2,name:'Sótano',rooms:[
  ['lavanderia','Lavandería',-24,-16,13,13],['hierbas','Almacén de hierbas',-24,0,13,14],
  ['morgue','Osario del hospicio',-8,0,14,14],['conducto','Conducto de servicio',8,0,13,12],
 ]},
 ground:{y:0,name:'Planta baja',rooms:[
  ['entrada','Entrada y extracción',-8,16,14,13],['recepcion','Recepción',-8,-16,14,13],
  ['comedor','Sala común',-8,0,15,15],['capilla','Capilla',8,16,14,13],
  ['patio','Patio de escolta',8,0,14,14],['cocina','Cocina',-24,0,13,14],
  ['servicio','Corredor de servicio',-24,-16,13,13],['escalera','Escalera principal',24,0,13,14],
 ]},
 upper:{y:4.2,name:'Planta alta',rooms:[
  ['aislamiento','Sala de aislamiento',24,0,13,14],['enfermeria','Enfermería',8,0,14,14],
  ['sala-norte','Sala norte',-8,0,14,14],['botica','Botica',-24,0,13,14],
  ['cuidadores','Dormitorio de cuidadores',-8,-16,14,13],['galeria','Galería alta',8,-16,14,13],
 ]},
 top:{y:8.4,name:'Archivo superior',rooms:[
  ['archivo','Archivo alto',-8,-16,14,13],['encargado','Cuarto del encargado',8,-16,14,13],
  ['observacion','Desembarco de servicio',8,0,13,13],
 ]},
};
const hall=(a,b)=>({id:a+'--'+b,a,b,type:'hall'});
const stair=(id,a,b,requires)=>({id,a,b,type:'stair',...(requires?{requires}:{})});
export const hospital=Object.freeze({
 version:1,id:'hospital-of-mercy',title:'Hospital de la Misericordia',priority:'P1',selectable:false,
 floors:Object.entries(setup).map(([id,{y,name}])=>({id,y,name})),
 rooms:Object.entries(setup).flatMap(([floor,{rooms}])=>rooms.map(([id,name,x,z,w,d])=>({id,name,floor,x,z,w,d}))),
 spawn:{room:'entrada',roles:['priest','inquisitor','occultist','nun']},exit:'entrada',safeRoom:'capilla',
 clues:[{id:'records',room:'archivo'},{id:'medicine',room:'botica'},{id:'witness',room:'enfermeria'}],lectern:'recepcion',
 focus:[{id:'ward',room:'aislamiento'},{id:'vault',room:'morgue'}],
 stabilize:{type:'stationary-relic',room:'enfermeria'},
 secrets:[{id:'cabinet',room:'botica'},{id:'latch',room:'conducto'},{id:'letter',room:'archivo'}],
 portals:[
  hall('entrada','comedor'),hall('entrada','capilla'),hall('capilla','patio'),hall('comedor','patio'),
  hall('comedor','recepcion'),hall('comedor','cocina'),hall('recepcion','servicio'),hall('servicio','cocina'),hall('patio','escalera'),
  hall('aislamiento','enfermeria'),hall('enfermeria','sala-norte'),hall('sala-norte','botica'),
  hall('sala-norte','cuidadores'),hall('cuidadores','galeria'),hall('galeria','enfermeria'),
  hall('archivo','encargado'),hall('encargado','observacion'),
  hall('lavanderia','hierbas'),hall('hierbas','morgue'),hall('morgue','conducto'),
  stair('hospital-main','escalera','aislamiento'),stair('hospital-ward','cocina','botica'),
  stair('hospital-caretakers','cuidadores','archivo'),stair('hospital-file','enfermeria','observacion'),
  stair('hospital-laundry','servicio','lavanderia'),stair('hospital-latch','patio','conducto','tunnelUnlocked'),
 ],
});
