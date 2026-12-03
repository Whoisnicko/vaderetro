const intersects=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.z-b.z)<(a.d+b.d)/2;
const finite=(...xs)=>xs.every(Number.isFinite);
export function terminalRoute(map,from,to,states={}){
  const {skip=new Set()}=states;
  const nodes=new Set(map.rooms.map(r=>r.id));if(!nodes.has(from)||!nodes.has(to)||skip.has(from)||skip.has(to))return null;
  const edges=new Map(map.rooms.map(r=>[r.id,[]]));
  for(const p of map.portals){
    if(p.requires&&(!Object.hasOwn(states,p.requires)||states[p.requires]!==true))continue;
    edges.get(p.a)?.push(p.b);edges.get(p.b)?.push(p.a);
  }
  const todo=[[from]],seen=new Set([from]);
  while(todo.length){
    const path=todo.shift(),head=path.at(-1);if(head===to)return path;
    for(const next of edges.get(head)??[]){if(!nodes.has(next)||seen.has(next)||skip.has(next))continue;seen.add(next);todo.push([...path,next]);}
  }
  return null;
}
export function validateLayout(map){
  const issues=[],byId=new Map(map.rooms.map(r=>[r.id,r])),byFloor=new Map(map.floors.map(f=>[f.id,f])),ids=new Set(),pairs=new Set();
  if(map.version!==1)issues.push('unsupported_layout');
  if(map.rooms.length<16||map.rooms.length>20)issues.push('room_count');
  if(map.floors.length!==3||byFloor.size!==3||new Set(map.floors.map(f=>f.y)).size!==3||map.floors.some(f=>!Number.isFinite(f.y)))issues.push('floor_count');
  if(byId.size!==map.rooms.length)issues.push('duplicate_room');
  for(const [i,r] of map.rooms.entries()){
    if(!r.id||!finite(r.x,r.z,r.w,r.d)||r.w<2.5||r.d<2.5||!byFloor.has(r.floor))issues.push('room_geometry:'+r.id);
    for(const next of map.rooms.slice(i+1))if(r.floor===next.floor&&intersects(r,next))issues.push('room_overlap:'+r.id+':'+next.id);
  }
  for(const p of map.portals){
    const a=byId.get(p.a),b=byId.get(p.b),pair=[p.a,p.b].sort().join(':');
    if(!p.id||ids.has(p.id)||pairs.has(pair)||!a||!b||a===b){issues.push('bad_portal:'+p.id);continue;}
    ids.add(p.id);pairs.add(pair);
    if(p.requires&&(!['orderSolved','tunnelUnlocked'].includes(p.requires)||p.type!=='stair'))issues.push('invalid_lock:'+p.id);
    if(p.type==='hall'){
      const axisX=a.z===b.z,gap=axisX?Math.abs(a.x-b.x)-(a.w+b.w)/2:Math.abs(a.z-b.z)-(a.d+b.d)/2;
      if(a.floor!==b.floor||!axisX&&a.x!==b.x||gap<0||gap>12)issues.push('misaligned_hall:'+p.id);
    }else if(p.type==='stair'){
      const dy=Math.abs((byFloor.get(a.floor)?.y??Infinity)-(byFloor.get(b.floor)?.y??0));
      if(a.floor===b.floor||dy<3||dy>4.5||a.x!==b.x||a.z!==b.z)issues.push('misaligned_stair:'+p.id);
    }else issues.push('bad_portal_type:'+p.id);
  }
  for(const id of [map.spawn.room,map.exit,map.safeRoom,map.lectern,map.relic,map.tunnelLever,...map.clues.map(c=>c.room),...map.secrets.map(c=>c.room),...map.supplies.map(c=>c.room),...map.encounters.map(c=>c.room)]){
    if(!byId.has(id))issues.push('bad_socket:'+id);
  }
  if(map.clues.length!==3||new Set(map.clues.map(c=>c.id)).size!==3)issues.push('three_distinct_clues');
  if(map.spawn.roles.length!==4||new Set(map.spawn.roles).size!==4)issues.push('four_spawns');
  const start=map.spawn.room, to=(a,b,s)=>terminalRoute(map,a,b,s), lock={orderSolved:true}, all={...lock,tunnelUnlocked:true};
  for(const clue of map.clues)if(!to(start,clue.room))issues.push('blocked_before_puzzle:'+clue.id);
  if(!to(start,map.lectern)||!to(start,map.safeRoom))issues.push('blocked_prerequisite');
  if(to(start,map.relic))issues.push('puzzle_gate_bypass');
  if(!to(start,map.relic,lock)||!to(map.relic,map.exit,lock))issues.push('mission_blocked_without_optional_tunnel');
  if(!to(map.relic,map.tunnelLever,lock))issues.push('optional_lever_unreachable_from_inside');
  if(!to('refectorio',map.exit)||!to('nave',map.exit))issues.push('stairs_inaccessible_from_atrium');
  if(!to('dormitorios','galeria',{skip:new Set(['ground','refectorio','claustro','nave'])}))issues.push('upper_route_disconnected');
  for(const room of map.rooms)if(!to(start,room.id,all))issues.push('room_unreachable:'+room.id);
  return {ok:issues.length===0,issues,rooms:map.rooms.length,floors:map.floors.length,stairs:map.portals.filter(p=>p.type==='stair').length,roomAreaM2:map.rooms.reduce((n,r)=>n+r.w*r.d,0)};
}
