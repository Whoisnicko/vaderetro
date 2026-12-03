import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worldHint} from '../public/holy-order/coop/world-hint.mjs';
const rooms=new Map([['ancla',{x:18,y:-4.2,z:0}],['atrio',{x:0,y:0,z:14}],['enfermeria',{x:8,y:4.2,z:0}]]);
test('the first-person HUD only suggests an interaction for a nearby eligible role',()=>{
 const s={map:'abbey',voiceEnabled:true,mission:{phase:'ritual',locations:{relic:'ancla',exit:'atrio'}}};
 const p={role:'priest',area:'ancla',x:18,y:-4.2,z:0};
 assert.match(worldHint(s,p,rooms),/Espacio/);
 assert.equal(worldHint(s,{...p,y:0},rooms),'');
 assert.equal(worldHint(s,{...p,role:'nun'},rooms),'');
 assert.equal(worldHint(s,{...p,z:4.5},rooms),'');
 s.mission.phase='extraction';s.mission.evacuation={safe:2,remaining:4,down:0};
 assert.match(worldHint(s,{...p,area:'atrio',x:0,y:0,z:14},rooms),/Reuní/);
 assert.equal(worldHint({map:'hospital',mission:{phase:'stabilization'}},{role:'nun',area:'enfermeria',x:8,y:4.2,z:0},rooms),'E · Estabilizar el relicario');
});
