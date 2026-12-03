import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cameraAim,defaultAim,mouseLook} from '../public/holy-order/coop/camera-aim.mjs';

test('local mouse settings default safely and clamp to fixed slider steps',()=>{
  for(const value of [null,undefined,'150',{sensitivity:'200',invertY:'true'},{sensitivity:NaN}]){
    assert.deepEqual(cameraAim(value),defaultAim);
  }
  assert.deepEqual(cameraAim({sensitivity:48,invertY:true}),{sensitivity:50,invertY:true});
  assert.equal(cameraAim({sensitivity:203}).sensitivity,200);
  assert.equal(cameraAim({sensitivity:145}).sensitivity,150);
});
test('mouse axis scaling preserves the old default and inversion changes pitch only',()=>{
  const normal=mouseLook(20,30,defaultAim);
  const slower=mouseLook(20,30,cameraAim({sensitivity:50,invertY:true}));
  assert.ok(Math.abs(normal.yaw-(-.048))<1e-9);
  assert.ok(Math.abs(normal.pitch-(-.072))<1e-9);
  assert.equal(slower.yaw,normal.yaw/2);
  assert.equal(slower.pitch,-normal.pitch/2);
  assert.deepEqual(mouseLook(NaN,Infinity,defaultAim),{yaw:0,pitch:0});
});
