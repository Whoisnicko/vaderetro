import {level} from '../../public/holy-order/level.mjs';

export const practiceStations=Object.freeze({entities:Object.freeze({
  apparition:{x:-1.9,y:0,z:2.3},devourer:{x:2.2,y:0,z:3},tablet:{x:0,y:0,z:4.1},altar:{x:-1.8,y:0,z:4.1},
})});
const floors=level.floors.filter(f=>f.y>0).map(f=>[f.x0,f.x1,f.z0,f.z1,f.y-.22,f.y]);
const walls=level.walls.filter(box=>box[6]!=='rail');
function intersects(a,b,box){
  const pairs=[[a.x,b.x,box[0],box[1]],[a.z,b.z,box[2],box[3]],[a.y+.9,b.y+.9,box[4],box[5]]];
  let low=.002,high=.998;
  for(const [origin,end,min,max] of pairs){
    const delta=end-origin;
    if(Math.abs(delta)<1e-8){if(origin<min||origin>max)return false;continue;}
    const left=(min-origin)/delta,right=(max-origin)/delta;
    low=Math.max(low,Math.min(left,right));high=Math.min(high,Math.max(left,right));
    if(low>high)return false;
  }
  return true;
}
export function classSight(a,b,doorOpen,world,locks){
  if(world)return !world.walls.some(box=>intersects(a,b,box))&&!world.slabs.some(box=>intersects(a,b,box))&&!world.gates.some(g=>!locks?.[g.requires]&&intersects(a,b,g.box));
  return !walls.some(box=>intersects(a,b,box))&&!floors.some(box=>intersects(a,b,box))&&(doorOpen||!intersects(a,b,level.door.box));
}
