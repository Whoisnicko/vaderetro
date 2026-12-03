import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceEncounter,canSeal,spendSeal,startEncounter,wardEncounter} from '../public/holy-order/abbey/encounter.mjs';

test('solo apparition telegraphs, ward creates one seal opportunity per attack',()=>{
 const start=startEncounter(),alert=advanceEncounter(start,0,true);
 assert.equal(alert.mode,'windup');assert.equal(canSeal(alert),false);
 const ward=wardEncounter(alert);
 assert.equal(ward.mode,'window');assert.equal(ward.resolve,3);assert.equal(wardEncounter(ward),ward);
 const used=spendSeal(ward);
 assert.equal(canSeal(used),false);assert.equal(spendSeal(used),used);
 assert.equal(advanceEncounter(used,3.25,true).mode,'windup');
});

test('solo apparition ignores time outside the circle; three missed wards defeat the player',()=>{
 let e=advanceEncounter(startEncounter(),0,true);
 e=advanceEncounter(e,2,false);assert.equal(e.mode,'waiting');assert.equal(e.resolve,3);
 e=advanceEncounter(e,0,true);
 for(const hearts of [2,1,0]){
   e=advanceEncounter(e,2,true);assert.equal(e.resolve,hearts);
   if(hearts){assert.equal(canSeal(e),true);e=advanceEncounter(e,3,true);}
 }
 assert.equal(e.mode,'fallen');
 assert.equal(advanceEncounter(e,100,false),e);
 assert.equal(canSeal(e),false);assert.equal(wardEncounter(e),e);
 assert.equal(startEncounter().resolve,3);
});
