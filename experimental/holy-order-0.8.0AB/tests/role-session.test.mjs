import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRoleSession} from '../src/coop/role-session.mjs';
test('role-session projection keeps solution and undiscovered clue out, with server-gated actions',()=>{
 const sim=createRoleSession();
 assert.equal(sim.snapshot('intruder'),null);
 const priest=sim.snapshot('priest');
 assert.equal(priest.visibleEntities.some(e=>e.id==='tablet'),false);
 assert.equal(priest.journal.clues.length,0);
 assert.equal(priest.journal.order,undefined);
 assert.equal(sim.apply('priest',{type:'inspect',target:'tablet'}).ok,false);
 assert.equal(sim.apply('occultist',{type:'inspect',target:'tablet'}).ok,true);
 for(let i=0;i<13;i++)sim.advance(50);
 assert.equal(sim.snapshot('priest').journal.clues.length,3);
 assert.equal(sim.snapshot('priest').journal.order,undefined);
});
test('role-session keeps simulated microphone verdict off the ordinary command surface',()=>{
 const sim=createRoleSession();
 assert.equal(sim.apply('priest',{type:'castBegin',id:7,phrase:'away',target:'apparition'}).ok,true);
 assert.equal(sim.apply('priest',{type:'castResult',id:7,phrase:'away',accepted:true}).ok,false);
 assert.equal(sim.finalizeRitual({id:7,phrase:'away',accepted:true}).code,'repelled');
 assert.equal(sim.finalizeRitual({id:7,phrase:'away',accepted:true}).ok,false);
});

test('the live movement fast path keeps channel interruption and snapshot isolation',()=>{
 const session=createRoleSession({campaign:true});
 session.position('nun',{x:0,y:0,z:0});
 session.position('priest',{x:0,y:0,z:0});
 session.hazard('priest',{damage:200});
 assert.equal(session.apply('nun',{type:'revive',target:'priest'}).ok,true);
 const before=session.snapshot('nun');
 session.position('nun',{x:NaN,y:0,z:0});
 session.advance(50);
 assert.equal(session.snapshot('nun').self.channel.kind,'revive');
 session.position('nun',{x:1,y:0,z:0});
 session.advance(50);
 assert.equal(session.snapshot('nun').self.channel,null);
 assert.equal(session.snapshot('priest').party.find(p=>p.id==='priest').life,'down');
 assert.equal(before.self.channel.kind,'revive');
 assert.equal(before.events.length,0);
});
