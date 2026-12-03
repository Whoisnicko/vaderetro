// Mission optional sockets are not prerequisites and are consumed once per room.
const tiles=[
 {id:'journal',room:'biblioteca',dx:3.55,dz:-3.9,label:'Leer diario del bibliotecario',name:'Diario del bibliotecario',details:'El bibliotecario marcó un alijo junto al muro oeste del refectorio.'},
 {id:'wax',room:'nichos',dx:2.8,dz:2.65,label:'Revisar depósito de velas',name:'Depósito de velas',details:'La cera ocultaba suministros para la Orden.',choices:{inquisitor:['bolts',3],nun:['treatment',1]}},
 {id:'bolts-1',room:'refectorio',dx:-4,dz:0,label:'Recoger virotes del refectorio',choices:{inquisitor:['bolts',3]}},
 {id:'treatment-1',room:'sacristia',dx:3,dz:2.5,label:'Recoger ungüento de sacristía',choices:{nun:['treatment',1]}},
 {id:'bolts-2',room:'patio',dx:3,dz:2.4,label:'Recoger virotes del patio',choices:{inquisitor:['bolts',2]}},
];
function close(a,s,radius=1.75){return Math.abs(a.y-s.y)<.4&&Math.hypot(a.x-s.x,a.z-s.z)<=radius;}
export function createAbbeyExtras(world){
 const visited=new Set(),found=[];
 const sockets=tiles.map(s=>{const r=world.rooms.get(s.room);return Object.freeze({...s,x:r.x+s.dx,y:r.y,z:r.z+s.dz});});
 const record=(id,name,details,role)=>{if(!found.some(v=>v.id===id))found.push({id,name,details,role});};
 function socket(role,actor){return sockets.find(s=>s.room===actor?.area&&!visited.has(s.id)&&(!s.choices||s.choices[role]));}
 function pick(role,actor,grant){
  const s=socket(role,actor);
  if(!s||!close(actor,s))return {ok:false,code:'extra_too_far',message:'No hay un hallazgo accesible al alcance de tu clase.'};
  const resource=s.choices?.[role];
  const count=resource?grant(role,...resource):0;
  if(resource&&count<=0)return {ok:false,code:'inventory_full',message:'Inventario completo. El alijo sigue disponible.'};
  visited.add(s.id);
  const reward=count?' +'+count+(resource[0]==='bolts'?' virotes.':' ungüento.'):'';
  if(s.name)record(s.id,s.name,s.details+reward,role);
  return {ok:true,code:'extra_found',message:s.name?s.details+reward:'Suministro recogido.'+reward};
 }
 return {
  pick,
  tunnel(role){record('sacristan','Pasadizo del sacristán','Se abrió el regreso por el túnel de servicio.',role);},
  project(role,actor){
   const s=socket(role,actor);
   return {found:found.map(v=>({...v})),nearby:s?{id:s.id,x:s.x,y:s.y,z:s.z,label:s.label,inReach:close(actor,s)}:null};
  },
 };
}
