import {abbey} from './layout.mjs';
const floor=(id,x0,x1,z0,z1,y)=>({id,x0,x1,z0,z1,y});
const box=(x0,x1,z0,z1,y0,y1)=>[x0,x1,z0,z1,y0,y1];
const span=1.35, b=.16, boundaryH=2.9;
const compare=(a,b)=>a-b;
const parts=(start,end,openings)=>{
 const out=[];let current=start;
 for(const v of openings.toSorted(compare)){
   const lo=Math.max(start,v-span),hi=Math.min(end,v+span);
   if(lo>current)out.push([current,lo]);
   if(hi>current)current=hi;
 }
 if(current<end)out.push([current,end]);return out;
};
export function compileAbbey(m=abbey){
 const rooms=new Map(m.rooms.map(r=>[r.id,{...r,y:m.floors.find(f=>f.id===r.floor).y,open:{north:[],east:[],south:[],west:[]}}]));
 const ramps=[],landings=[],walls=[],floors=[],gates=[],stairs=[],shafts=new Map(),routes=new Map();
 for(const p of m.portals){
  const a=rooms.get(p.a),c=rooms.get(p.b);
  if(p.type==='hall'){
    const eastward=a.z===c.z;
    if(eastward){
      const [l,r]=a.x<c.x?[a,c]:[c,a],z=l.z;
      const x0=l.x+l.w/2,x1=r.x-r.w/2;
      l.open.east.push(z);r.open.west.push(z);
      floors.push(floor(p.id,x0-.04,x1+.04,z-span,z+span,l.y));
      if(p.requires){
        const mid=(x0+x1)/2;gates.push({id:p.id,requires:p.requires,box:box(mid-.08,mid+.08,z-span,z+span,l.y,l.y+2.32)});
      }
      walls.push(box(x0,x1,z-span-b,z-span,l.y,l.y+boundaryH),box(x0,x1,z+span,z+span+b,l.y,l.y+boundaryH));
      routes.set(p.id,[{x:a.x,y:a.y,z:a.z},{x:c.x,y:c.y,z:c.z}]);
    }else{
      const [n,s]=a.z<c.z?[a,c]:[c,a],x=n.x;
      const z0=n.z+n.d/2,z1=s.z-s.d/2;
      n.open.south.push(x);s.open.north.push(x);
      floors.push(floor(p.id,x-span,x+span,z0-.04,z1+.04,n.y));
      if(p.requires){
        const mid=(z0+z1)/2;gates.push({id:p.id,requires:p.requires,box:box(x-span,x+span,mid-.08,mid+.08,n.y,n.y+2.32)});
      }
      walls.push(box(x-span-b,x-span,z0,z1,n.y,n.y+boundaryH),box(x+span,x+span+b,z0,z1,n.y,n.y+boundaryH));
      routes.set(p.id,[{x:a.x,y:a.y,z:a.z},{x:c.x,y:c.y,z:c.z}]);
    }
    continue;
  }
  const high=a.y>c.y?a:c,low=a.y<c.y?a:c;
  // Each shaft uses one horizontal staircase; the upper floor has a physically open notch.
  const x0=low.x-4.9,x1=low.x+4.7,otherSide=['C-tunel','D-sacristia'].includes(p.id),z0=low.z+(otherSide?-3.5:1.05),z1=low.z+(otherSide?-1.05:3.5),z=(z0+z1)/2;
  const drop=high.y-low.y;
  const ramp={...floor(p.id,x0,x1,z0,z1,low.y),axis:'x',from:x0,to:x1,rise:drop};
  ramps.push(ramp);shafts.set(high.id,{x0:x0-.2,x1,z0,z1});
  const railTop=high.y+1.1;
  const wZ0=box(x0,x1,z0-b,z0,low.y,railTop),wZ1=box(x0,x1,z1,z1+b,low.y,railTop);
  walls.push(wZ0,wZ1,box(x0-.2-b,x0-.2,z0,z1,high.y-.1,railTop));
  if(p.requires){gates.push({id:p.id,requires:p.requires,box:box(x1-.04,x1+.13,z0,z1,high.y-.3,high.y+2)});}
  const up=[{x:low.x,y:low.y,z:low.z},{x:x0-.6,y:low.y,z:low.z},{x:x0-.6,y:low.y,z},{x:x1+.42,y:high.y,z},{x:x1+.42,y:high.y,z:high.z},{x:high.x,y:high.y,z:high.z}];
  routes.set(p.id,a===low?up:[...up].reverse());
  stairs.push({id:p.id,gate:p.requires??null,low:low.id,high:high.id,ramp,rails:[wZ0,wZ1]});
 }
 for(const r of rooms.values()){
  const x0=r.x-r.w/2,x1=r.x+r.w/2,z0=r.z-r.d/2,z1=r.z+r.d/2,y=r.y,o=r.open,hole=shafts.get(r.id);
  if(!hole)floors.push(floor(r.id,x0,x1,z0,z1,y));
  else{
    floors.push(floor(r.id,x0,hole.x0,z0,z1,y),floor(r.id,hole.x1,x1,z0,z1,y),
      floor(r.id,hole.x0,hole.x1,z0,hole.z0,y),floor(r.id,hole.x0,hole.x1,hole.z1,z1,y));
  }
  for(const [l,h] of parts(x0,x1,o.north))walls.push(box(l,h,z0-b,z0,y,y+boundaryH));
  for(const [l,h] of parts(x0,x1,o.south))walls.push(box(l,h,z1,z1+b,y,y+boundaryH));
  for(const [l,h] of parts(z0,z1,o.west))walls.push(box(x0-b,x0,l,h,y,y+boundaryH));
  for(const [l,h] of parts(z0,z1,o.east))walls.push(box(x1,x1+b,l,h,y,y+boundaryH));
 }
 // Reroute hall centre-lines around stair railings where a perpendicular corridor
 // enters the same room. The render and locomotion tests use these exact waypoints.
 const approach=(r,direction)=>{
   const shape=stairs.find(s=>(s.low===r.id||s.high===r.id)&&Math.sign((s.ramp.z0+s.ramp.z1)/2-r.z)===direction);
   if(!shape)return [];
   const z=(direction>0?shape.ramp.z1:shape.ramp.z0)+direction*.55,x=shape.ramp.x1+.55;
   return [{x,y:r.y,z:r.z},{x,y:r.y,z},{x:r.x,y:r.y,z}];
 };
 for(const p of m.portals.filter(p=>p.type==='hall')){
   const a=rooms.get(p.a),c=rooms.get(p.b),direction=Math.sign(c.z-a.z);
   if(direction)routes.set(p.id,[{x:a.x,y:a.y,z:a.z},...approach(a,direction),...approach(c,-direction).reverse(),{x:c.x,y:c.y,z:c.z}]);
 }
 const s=rooms.get(m.spawn.room),surfaces=[...floors,...ramps,...landings];
 return {spawn:{x:s.x,z:s.z,y:s.y,yaw:0,area:s.id},resetY:-8,floors,ramps,landings,surfaces,walls,gates,routes,stairs,rooms,
   slabs:floors.map(f=>box(f.x0,f.x1,f.z0,f.z1,f.y-.22,f.y))};
}
