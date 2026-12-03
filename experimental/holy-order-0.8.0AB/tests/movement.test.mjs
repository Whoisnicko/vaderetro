import {test} from 'node:test';
import assert from 'node:assert/strict';
import {body,freshPlayer,step,canToggleDoor,support} from '../public/holy-order/movement.mjs';
import {level,findRoute} from '../public/holy-order/level.mjs';
function move(p,x,z,{open=true,run=false,margin=.06}={}){
  let maxDeltaY=0;
  for(let i=0;i<650;i++){
    const dx=x-p.x,dz=z-p.z;
    if(Math.hypot(dx,dz)<margin)return {p,maxDeltaY};
    const q=step(p,{yaw:Math.atan2(-dx,-dz),forward:1,run},1/60,open);
    maxDeltaY=Math.max(maxDeltaY,Math.abs(q.y-p.y));p=q;
  }
  assert.fail('Stopped before '+JSON.stringify({x,z,last:p}));
}
test('door blocks movement and navigation when closed; opening requires proximity',()=>{
  let p=freshPlayer();
  assert.equal(canToggleDoor(p,false),true);
  assert.equal(canToggleDoor({...p,x:-4},false),false);
  for(let i=0;i<100;i++)p=step(p,{yaw:0,forward:1,run:true},1/60,false);
  assert.ok(p.z>=6.29);
  assert.equal(findRoute('vestibule','gallery',false),null);
  const q=move(p,2.3,5.4).p;
  assert.ok(q.z<5.5);
  assert.deepEqual(findRoute('vestibule','gallery'),['vestibule','nave','foot','turn','turnExit','choir','gallery']);
  assert.equal(canToggleDoor({...q,z:5.86},true),false);
});
test('continuous ascent, landing turn and descent at sprint, across both overlapping floors',()=>{
  let p=freshPlayer();
  const go=(x,z,r=false)=>{const result=move(p,x,z,{run:r});assert.ok(result.maxDeltaY<.1);p=result.p;};
  go(2.3,5.42);go(-3,5.42);go(-3,-.2,true);assert.ok(Math.abs(p.y-1.8)<1e-6);
  for(let i=0;i<120;i++)p=step(p,{yaw:p.yaw},1/60,true);
  assert.equal(p.area,'landing');
  go(4,-.2,true);assert.ok(Math.abs(p.y-3.6)<1e-6);
  go(4,-4,true);go(0,-4,true);assert.equal(p.area,'gallery');
  go(4,-4,true);go(4,-.2,true);go(-3,-.2,true);go(-3,5.42,true);
  assert.equal(p.y,0);assert.equal(p.area,'nave');
});
test('room walls, upper rail, normalization and invalid state recovery',()=>{
  let p={...freshPlayer(),x:5,z:2,y:3.6};
  for(let i=0;i<90;i++)p=step(p,{yaw:Math.PI/2,forward:1,run:true},1/60,true);
  assert.ok(p.x>=3.35);assert.equal(p.y,3.6);
  p={...freshPlayer(),x:5,z:2};
  for(let i=0;i<90;i++)p=step(p,{yaw:-Math.PI/2,forward:1,run:true},1/60,true);
  assert.ok(p.x<=7-body.radius+.01);
  assert.equal(support(5,2,0).y,0);assert.equal(support(5,2,3.6).y,3.6);
  assert.deepEqual(step({...p,y:NaN},{},.05,true),freshPlayer());
  const q=step({...freshPlayer(),x:0,z:3},{yaw:0,side:1,forward:1},.05,true);
  assert.ok(Math.hypot(q.x,q.z-3)<=.151);
});
