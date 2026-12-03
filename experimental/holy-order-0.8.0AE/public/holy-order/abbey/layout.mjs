// El blockout is stored in metres with Y up, aligned with the shared locomotion.
const names={
  refugio:'Refugio',atrio:'Atrio',patio:'Patio lateral',refectorio:'Refectorio',claustro:'Claustro',nave:'Nave',
  cocina:'Cocina',biblioteca:'Biblioteca',sacristia:'Sacristía',dormitorios:'Dormitorios',scriptorium:'Scriptorium',
  galeria:'Galería alta',archivo:'Archivo alto',tunel:'Túnel de servicio',osario:'Osario',ancla:'Cámara de reliquia',
  nichos:'Nicho de velas',descenso:'Desembarco de la cripta',
};
const groups={
  crypt:{name:'Cripta',y:-4.2,rooms:[['tunel',-18,0,13,9],['osario',0,0,15,10],['ancla',18,0,15,10],['nichos',0,-14,12,8],['descenso',18,-14,13,10]]},
  ground:{name:'Planta baja',y:0,rooms:[['refugio',-18,14,12,10],['atrio',0,14,16,11],['patio',18,14,14,11],['refectorio',-18,0,14,12],['claustro',0,0,16,12],['nave',18,0,15,12],['cocina',-18,-14,12,10],['biblioteca',0,-14,15,10],['sacristia',18,-14,12,10]]},
  upper:{name:'Planta alta',y:4.2,rooms:[['dormitorios',-18,0,14,11],['scriptorium',0,0,14,10],['galeria',18,0,15,8],['archivo',0,-14,12,9]]},
};
const rooms=Object.entries(groups).flatMap(([floor,g])=>g.rooms.map(([id,x,z,w,d])=>({id,name:names[id],floor,x,z,w,d})));
const hall=(a,b)=>({id:a+'--'+b,a,b,type:'hall'});
const stair=(id,a,b,requires=null)=>({id,a,b,type:'stair',requires});
const portals=[
 hall('refugio','atrio'),hall('atrio','patio'),hall('atrio','claustro'),hall('patio','nave'),
 hall('refugio','refectorio'),hall('refectorio','claustro'),hall('claustro','nave'),
 hall('refectorio','cocina'),hall('cocina','biblioteca'),hall('claustro','biblioteca'),
 hall('biblioteca','sacristia'),hall('nave','sacristia'),
 hall('dormitorios','scriptorium'),hall('scriptorium','galeria'),hall('scriptorium','archivo'),
 hall('tunel','osario'),hall('osario','ancla'),hall('osario','nichos'),hall('nichos','descenso'),
 stair('A-refectorio','refectorio','dormitorios'),
 stair('B-nave','nave','galeria'),
 stair('C-tunel','refectorio','tunel','tunnelUnlocked'),
 stair('D-sacristia','sacristia','descenso','orderSolved'),
];
export const abbey=Object.freeze({
 version:1,id:'abbey-of-silence',title:'Abadía del Silencio',
 floors:Object.entries(groups).map(([id,{name,y}])=>({id,name,y})),rooms,portals,
 spawn:{room:'atrio',roles:['priest','inquisitor','occultist','nun']},exit:'atrio',safeRoom:'refugio',
 clues:[{id:'bell',room:'biblioteca'},{id:'flame',room:'scriptorium'},{id:'key',room:'sacristia'}],
 lectern:'biblioteca',relic:'ancla',tunnelLever:'tunel',
 secrets:[{id:'journal',room:'biblioteca'},{id:'wax',room:'nichos'},{id:'sacristan',room:'tunel'}],
 supplies:[{id:'bolts-1',room:'refectorio',resource:'bolts',amount:3},{id:'treatment-1',room:'sacristia',resource:'treatment',amount:1},{id:'bolts-2',room:'patio',resource:'bolts',amount:2}],
 encounters:[{id:'shadow',room:'ancla',type:'apparition',when:'enter_crypt'},{id:'guard',room:'osario',type:'devourer',when:'order_solved'}],
});
