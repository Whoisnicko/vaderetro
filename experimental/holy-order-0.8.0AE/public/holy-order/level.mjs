// Geometry in meters: X east, Y up, Z south. Render and simulation share this data.
const room = (id,x0,x1,z0,z1,y) => ({id,x0,x1,z0,z1,y});
export const level = {
  spawn: {x:2.3,y:0,z:7,yaw:0},
  floors: [room('nave',-7,7,-6,8,0),room('choir',3,7,-6,8,3.6),room('gallery',-7,3,-6,-2,3.6)],
  ramps: [
    {...room('stair-south',-3.9,-2.1,0.7,4.65,0),axis:'z',from:4.65,to:0.7,rise:1.8},
    {...room('stair-east',-2.1,3,-1.1,0.7,1.8),axis:'x',from:-2.1,to:3,rise:1.8},
  ],
  landings:[room('landing',-3.9,-2.1,-1.1,0.7,1.8)],
  walls: [
    [-7.15,-7,-6.15,8.15,0,6.7], [7,7.15,-6.15,8.15,0,6.7],
    [-7,7,-6.15,-6,0,6.7], [-7,7,8,8.15,0,6.7],
    [-7,1.35,5.75,6,0,3.2], [3.25,7,5.75,6,0,3.2],
    [2.94,3.06,0.7,8,3.6,4.62,'rail'], [2.94,3.06,-2,-1.1,3.6,4.62,'rail'],
    [-7,2.95,-2.05,-1.94,3.6,4.62,'rail'],
    [-4.03,-3.9,-1.17,4.65,0,3,'rail'],
    [-3.9,2.94,-1.24,-1.1,0,4.3,'rail'],
    [-2.1,-1.97,0.7,4.65,0,2.8,'rail'],
    [-2.1,2.98,0.7,0.84,0,4.4,'rail'],
  ],
  door: {id:'nave-gate',box:[1.35,3.25,5.75,6,0,2.75],position:{x:2.3,y:0,z:5.875}},
  nav: {
    vestibule:{x:2.3,y:0,z:7,edges:['nave']},
    nave:{x:2.3,y:0,z:5.4,edges:['vestibule','foot']},
    foot:{x:-3,y:0,z:5.4,edges:['nave','turn']},
    turn:{x:-3,y:1.8,z:-0.2,edges:['foot','turnExit']},
    turnExit:{x:-2.1,y:1.8,z:-0.2,edges:['turn','choir']},
    choir:{x:4,y:3.6,z:-0.2,edges:['turnExit','gallery']},
    gallery:{x:0,y:3.6,z:-4,edges:['choir']},
  },
};
export function findRoute(start,end,doorOpen=true) {
  if (!Object.hasOwn(level.nav,start) || !Object.hasOwn(level.nav,end)) return null;
  const open=[[start]], seen=new Set([start]);
  while(open.length) {
    const path=open.shift(), here=path.at(-1);
    if(here===end) return path;
    for(const next of level.nav[here].edges) {
      if (!doorOpen && [here,next].includes('vestibule')) continue;
      if(!seen.has(next)) {seen.add(next);open.push([...path,next]);}
    }
  }
  return null;
}
