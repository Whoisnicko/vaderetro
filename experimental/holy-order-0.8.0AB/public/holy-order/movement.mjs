import {level} from './level.mjs';
export const body=Object.freeze({radius:0.3,height:1.75,eye:1.6,walk:3,run:4.8,gravity:18});
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const inside=(q,x,z)=>x>=q.x0-1e-7&&x<=q.x1+1e-7&&z>=q.z0-1e-7&&z<=q.z1+1e-7;
export function support(x,z,y,maxRise=.26,world=level) {
  let best=null;
  for(const q of world.surfaces??[...world.floors,...world.ramps,...world.landings]) {
    if (!inside(q,x,z)) continue;
    const h=q.y+(q.axis?q.rise*clamp(((q.axis==='x'?x:z)-q.from)/(q.to-q.from),0,1):0);
    if(h<=y+maxRise && (!best||h>best.y)) best={y:h,id:q.id};
  }
  return best;
}
const slabs=level.floors.filter(f=>f.y>0).map(f=>[f.x0,f.x1,f.z0,f.z1,f.y-.22,f.y]);
function overlap(box,x,y,z) {
  if (y>=box[5]-1e-5 || y+body.height<=box[4]+1e-5) return false;
  return Math.hypot(x-clamp(x,box[0],box[1]),z-clamp(z,box[2],box[3]))<body.radius-1e-5;
}
function allowed(x,y,z,open,world,locks) {
  const solid=world===level?slabs:world.slabs;
  return !world.walls.some(b=>overlap(b,x,y,z))&&!solid.some(b=>y<b[5]-.23&&overlap(b,x,y,z))&&
    (world===level?(open||!overlap(level.door.box,x,y,z)):!(world.gates??[]).some(g=>!locks?.[g.requires]&&overlap(g.box,x,y,z)));
}
export function freshPlayer(world=level){return {...world.spawn,vy:0,stamina:1,grounded:true,area:world.spawn.area??'nave'};}
export function step(p,input,seconds,doorOpen=false,world=level,locks=null) {
  if (![p.x,p.y,p.z,p.vy,p.stamina].every(Number.isFinite)||p.y<(world.resetY??-2)) return freshPlayer(world);
  const dt=clamp(Number.isFinite(seconds)?seconds:0,0,.05);
  const yaw=Number.isFinite(input.yaw)?input.yaw:p.yaw;
  const fx=clamp(input.side||0,-1,1),fz=clamp(input.forward||0,-1,1),len=Math.max(1,Math.hypot(fx,fz));
  const run=!!input.run&&p.stamina>.035&&!!(fx||fz), speed=run?body.run:body.walk;
  const dx=(Math.cos(yaw)*fx-Math.sin(yaw)*fz)*speed*dt/len;
  const dz=(-Math.sin(yaw)*fx-Math.cos(yaw)*fz)*speed*dt/len;
  let q={...p,yaw,stamina:clamp(p.stamina+dt*(run?-.19:.27),0,1)};
  const slices=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.045));
  for(let i=0;i<slices;i++) for(const [sx,sz] of [[dx/slices,0],[0,dz/slices]]) {
    const x=q.x+sx,z=q.z+sz,h=support(x,z,q.y,.26,world);
    const y=q.grounded&&h&&Math.abs(h.y-q.y)<.26?h.y:q.y;
    if(allowed(x,y,z,doorOpen,world,locks)) Object.assign(q,{x,z,y});
  }
  const h=support(q.x,q.z,q.y,.26,world),vy=q.vy-body.gravity*dt,ny=q.y+vy*dt;
  if(h&&h.y>=ny-1e-5&&(h.y<=q.y+1e-5||q.grounded)) Object.assign(q,{y:h.y,vy:0,grounded:true,area:h.id});
  else Object.assign(q,{y:ny,vy,grounded:false,area:'air'});
  return q;
}
export function canToggleDoor(p, open) {
  const d=level.door.position;
  return Math.abs(p.y-d.y)<.4&&Math.hypot(p.x-d.x,p.z-d.z)<=2.1&&(open?!overlap(level.door.box,p.x,p.y,p.z):true);
}
