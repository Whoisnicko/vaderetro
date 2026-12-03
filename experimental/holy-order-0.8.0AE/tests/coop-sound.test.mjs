import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ambienceFor,cueTracker,localMix} from '../public/holy-order/coop/sound.mjs';

test('Abbey cues are directional, floor aware, distance limited and not replayed on reconnect',()=>{
 const me={id:'a',x:0,y:0,z:0,yaw:0,role:'priest'},source={id:'devourer',x:4,y:0,z:-1};
 assert.ok(localMix(me,source).pan>0);
 assert.ok(localMix({...me,yaw:Math.PI},source).pan<0);
 assert.equal(localMix(me,{...source,y:4.2}),null);
 assert.equal(localMix(me,{...source,x:16}),null);
 const read=cueTracker(),s={epoch:'one',phase:'playing',map:'abbey',players:[me],roles:{visibleEntities:[source],events:[]},threats:[]};
 assert.deepEqual(read(s,'a'),[]);
 s.threats=[{id:source.id,mode:'windup',due:700}];
 assert.deepEqual(read(s,'a').map(e=>e.kind),['devourer']);
 assert.deepEqual(read(s,'a'),[]);
 s.roles.events=[{type:'repel',actor:'priest',target:'apparition',at:550}];
 assert.deepEqual(read(s,'a').map(e=>e.kind),['repel']);
 assert.deepEqual(read(null,'a'),[]);
 assert.deepEqual(read(s,'a'),[],'rejoin must not replay snapshot history');
 s.threats[0].due=1400;
 assert.equal(read(s,'a').length,1);
});


test('each Abbey space selects a distinct sound bed and the bell is one-time',()=>{
 assert.deepEqual(['nave','biblioteca','patio','crypt','common','off'].map((key,i)=>ambienceFor(i===5?null:{area:key,y:i===3?-4.2:0})),['nave','biblioteca','patio','crypt','common','off']);
 const read=cueTracker(),player={id:'p',x:0,y:0,z:0,yaw:0};
 const s={epoch:'bell',phase:'playing',map:'abbey',players:[player],mission:{orderSolved:false}};
 assert.deepEqual(read(s,'p'),[]);
 s.mission.orderSolved=true;
 assert.deepEqual(read(s,'p').map(x=>x.kind),['bell']);
 assert.deepEqual(read(s,'p'),[]);
 read(null,'p');
 assert.deepEqual(read(s,'p'),[],'reconnect does not replay the bell');
});

test('local volume clamps invalid and out-of-range values without accepting strings',async()=>{
 const {soundVolume}=await import('../public/holy-order/coop/sound.mjs');
 assert.deepEqual([NaN,Infinity,'0',null,-1,.5,1.4].map(soundVolume),[1,1,1,1,0,.5,1]);
});
