// P1 private prototype: four levels, two pursuit loops, no public selector entry.
const layout={
 cellar:{name:'Bodega',y:-4.2,rooms:[
  ['bodega','Bodega de barriles',-18,-14,14,12],['tunel','Túnel de servicio',0,-14,14,12],
  ['despensa','Despensa baja',18,-14,14,12],['cava','Cava privada',0,0,14,12],
  ['camara','Cámara sellada',18,0,15,12],
 ]},
 ground:{name:'Planta baja',y:0,rooms:[
  ['vestibulo','Vestíbulo de doble altura',0,14,16,12],['salon','Salón de recibo',18,14,14,12],
  ['personal','Cuarto de servicio',-18,14,13,11],['galeria','Galería central',0,0,16,12],
  ['biblioteca','Biblioteca del cuervo',-18,0,14,12],['comedor','Comedor',18,0,14,12],
  ['cocina','Cocina',-18,-14,14,12],['patio','Patio posterior',0,-14,15,12],
  ['musica','Sala de música',18,-14,14,12],
 ]},
 upper:{name:'Piso de retratos',y:4.2,rooms:[
  ['retratos','Galería de retratos',0,14,14,11],['dormitorios','Dormitorios',18,14,14,11],
  ['despacho','Despacho',18,0,14,12],['corredor','Corredor de invitados',0,0,16,12],
  ['mayordomo','Pasillo del mayordomo',-18,0,14,12],
 ]},
 attic:{name:'Ático',y:8.4,rooms:[
  ['trastero','Trastero',18,0,14,12],['archivo','Archivo de familia',0,0,14,12],
  ['torre','Torre de los cuervos',-18,0,14,12],
 ]},
};
const hall=(a,b,requires)=>({id:a+'--'+b,a,b,type:'hall',...(requires?{requires}:{})});
const stair=(id,a,b,requires)=>({id,a,b,type:'stair',...(requires?{requires}:{})});
export const mansion=Object.freeze({
 version:1,id:'mansion-of-crows',title:'Mansión de los Cuervos',priority:'P1',selectable:false,
 floors:Object.entries(layout).map(([id,{name,y}])=>({id,name,y})),
 rooms:Object.entries(layout).flatMap(([floor,{rooms}])=>rooms.map(([id,name,x,z,w,d])=>({id,name,floor,x,z,w,d}))),
 spawn:{room:'vestibulo',roles:['priest','inquisitor','occultist','nun']},exit:'vestibulo',safeRoom:'personal',
 clues:[{id:'portrait',room:'biblioteca'},{id:'letter',room:'despacho'},{id:'chest',room:'trastero'}],
 lectern:'galeria',relic:'camara',tunnelLever:'tunel',
 secrets:[{id:'rotating-shelf',room:'biblioteca'},{id:'tower-chest',room:'torre'},{id:'cook-reliquary',room:'bodega'}],
 portals:[
  hall('vestibulo','salon'),hall('vestibulo','personal'),hall('vestibulo','galeria'),
  hall('personal','biblioteca'),hall('biblioteca','galeria','westOpen'),
  hall('salon','comedor'),hall('galeria','comedor','eastOpen'),
  hall('biblioteca','cocina'),hall('cocina','patio'),hall('galeria','patio'),hall('patio','musica'),hall('musica','comedor'),
  hall('retratos','dormitorios'),hall('retratos','corredor'),hall('dormitorios','despacho'),
  hall('corredor','despacho'),hall('mayordomo','corredor'),
  hall('trastero','archivo'),hall('archivo','torre'),
  hall('bodega','tunel'),hall('tunel','despensa'),hall('tunel','cava'),
  hall('despensa','camara','orderSolved'),hall('cava','camara','orderSolved'),
  stair('mansion-grand','vestibulo','retratos'),stair('mansion-library','biblioteca','mayordomo'),
  stair('mansion-attic','despacho','trastero'),stair('mansion-service','corredor','archivo'),
  stair('mansion-kitchen','cocina','bodega'),stair('mansion-extraction','patio','tunel','tunnelUnlocked'),
 ],
});
