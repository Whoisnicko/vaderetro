export const handbook=Object.freeze({
  priest:Object.freeze({name:'Sacerdote',tool:'Grimorio y crucifijo',repelCooldown:1300,repelWindow:3000,castTTL:12000,reach:5}),
  inquisitor:Object.freeze({name:'Inquisidor',tool:'Ballesta y espada',bolts:12,reload:2000,boltDamage:34,boltRange:12,swordReach:1.75,swingWindup:250,swordDamage:18}),
  occultist:Object.freeze({name:'Ocultista',tool:'Lente, códice y cuaderno',inspect:650,reach:2.2}),
  nun:Object.freeze({name:'Monja',tool:'Vendas y relicario',treatments:3,heal:35,purify:30,revive:3000,reach:2.4}),
});
export const phrases=Object.freeze([
  ['away','Aléjate de mí'],['out','Fuera de aquí'],['protect','Dios me protege'],
  ['light','La luz vence'],['peace','Déjame en paz'],['leave','Vete de aquí'],
].map(([id,text])=>Object.freeze({id,text})));
export const symbols=Object.freeze(['Llave','Vela','Luna']);
