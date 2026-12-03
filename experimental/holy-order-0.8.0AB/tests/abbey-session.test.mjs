import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createAbbeySession,abbeyWorld} from '../src/coop/abbey-session.mjs';
const actor=id=>{const r=abbeyWorld.rooms.get(id);return {area:id,x:r.x,y:r.y,z:r.z};};
const symbols=['Campana','Llama','Llave'];
const perms=symbols.flatMap(a=>symbols.filter(b=>b!==a).map(b=>[a,b,symbols.find(c=>c!==a&&c!==b)]));
test('authoritative Abbey mission uses role and actual interaction position',()=>{
 for(let seed=0;seed<6;seed++){
  const m=createAbbeySession(seed);
  assert.equal(m.apply('nun',actor('biblioteca'),{type:'inspect'}).code,'wrong_role');
  assert.equal(m.apply('occultist',{...actor('biblioteca'),x:100},{type:'inspect'}).code,'too_far');
  assert.equal(m.apply('occultist',actor('biblioteca'),{type:'inspect'}).ok,true);
  assert.equal(m.apply('occultist',actor('scriptorium'),{type:'inspect'}).ok,true);
  assert.equal(m.apply('occultist',actor('sacristia'),{type:'inspect'}).ok,true);
  const [one,two]=m.snapshot().clues;
  const order=perms.find(([a,b,c])=>one.startsWith(a+' precede a '+b)&&two.startsWith(b+' precede a '+c));
  assert.ok(order);
  assert.equal(m.snapshot().order,undefined);
  assert.equal(m.apply('occultist',actor('atrio'),{type:'solve',order}).ok,false);
  assert.equal(m.apply('occultist',actor('biblioteca'),{type:'solve',order}).ok,true);
  assert.equal(m.locks().orderSolved,true);
  assert.equal(m.phase(),'ritual');
  assert.equal(m.apply('priest',actor('ancla'),{type:'qaSeal',stage:0}).code,'invalid_mission_intent');
  assert.equal(m.apply('priest',actor('atrio'),{type:'exit'}).ok,false);
  assert.equal(m.apply('nun',actor('tunel'),{type:'lever'}).ok,true);
  assert.equal(m.locks().tunnelUnlocked,true);
 }
});
