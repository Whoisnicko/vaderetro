import {test} from 'node:test';
import assert from 'node:assert/strict';
import {abbey} from '../public/holy-order/abbey/layout.mjs';
import {terminalRoute,validateLayout} from '../public/holy-order/abbey/navigation.mjs';
test('abbey three-floor graph is valid, all clues before puzzle, exit needs no shortcut',()=>{
  const v=validateLayout(abbey);
  assert.deepEqual(v.issues,[]);
  assert.equal(v.rooms,18);assert.equal(v.floors,3);assert.equal(v.stairs,4);
  assert.ok(v.roomAreaM2>=2000&&v.roomAreaM2<=3000);
  assert.equal(terminalRoute(abbey,'atrio','ancla'),null);
  assert.ok(terminalRoute(abbey,'ancla','atrio',{orderSolved:true,skip:new Set(['tunel'])}));
  const back=terminalRoute(abbey,'ancla','atrio',{orderSolved:true,tunnelUnlocked:true});
  assert.ok(back.includes('tunel'));
});
test('abbey graph catches circular progress and room overlaps',()=>{
  const broken=structuredClone(abbey);
  broken.clues[0].room='ancla';broken.rooms.find(r=>r.id==='patio').x=0;
  const result=validateLayout(broken);
  assert.equal(result.ok,false);
  assert.ok(result.issues.includes('blocked_before_puzzle:bell'));
  assert.ok(result.issues.some(i=>i.startsWith('room_overlap:')));
});
