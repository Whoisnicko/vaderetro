import {test} from 'node:test';
import assert from 'node:assert/strict';
import {abbeyWorld} from '../src/coop/abbey-session.mjs';
import {createAbbeyExtras} from '../src/coop/abbey-extras.mjs';
import {createRoleSession} from '../src/coop/role-session.mjs';

test('supply bounds, unique shared rewards, role and floor gating are independent of ritual',()=>{
 const extras=createAbbeyExtras(abbeyWorld),roles=createRoleSession({campaign:true}),siege='inquisitor';
 const near=room=>{const r=abbeyWorld.rooms.get(room);return {area:room,x:r.x,y:r.y,z:r.z};};
 assert.equal(extras.project('priest',near('nichos')).nearby,null);
 const niche=extras.project(siege,near('nichos')).nearby;
 assert.equal(niche.inReach,false);
 assert.equal(extras.pick(siege,{...niche,y:niche.y+4.2,area:'nichos'},roles.supply).code,'extra_too_far');
 assert.equal(extras.pick(siege,{...niche,area:'nichos'},roles.supply).code,'inventory_full');
 assert.equal(roles.apply(siege,{type:'shoot',target:'devourer'}).ok,false,'cannot target inactive foes');
 assert.equal(roles.apply(siege,{type:'shoot',target:'inquisitor'}).ok,true,'a missed shot still spends a bolt');
 assert.equal(roles.snapshot(siege).self.bolts,11);
 assert.equal(extras.pick(siege,{...niche,area:'nichos'},roles.supply).ok,true);
 assert.equal(roles.snapshot(siege).self.bolts,12);
 assert.equal(extras.project('nun',near('nichos')).nearby,null,'one reward across roles');
 assert.match(extras.project('nun',near('atrio')).found[0].details,/\+1 virotes/);
 extras.tunnel('nun');extras.tunnel('occultist');
 assert.equal(extras.project('nun',near('atrio')).found.length,2);
});
