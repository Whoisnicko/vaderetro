import {test} from 'node:test';
import assert from 'node:assert/strict';
import {keyboardProfile,keyboardLayout,usesGameplayKey,keyboardAxes} from '../public/holy-order/coop/keyboard.mjs';
test('alternative arrow movement swaps only movement and look, without adding class or microphone keys',()=>{
  assert.equal(keyboardProfile('toString'),'classic');
  assert.equal(keyboardProfile(null),'classic');
  const classic=keyboardLayout('classic'),arrows=keyboardLayout('arrows');
  const pressed=new Set(['ArrowUp','KeyD','ShiftRight']);
  assert.deepEqual(keyboardAxes(classic,pressed,true),{side:1,forward:0,run:true,turn:0,tilt:1});
  assert.deepEqual(keyboardAxes(arrows,pressed,true),{side:0,forward:1,run:true,turn:-1,tilt:0});
  assert.deepEqual(keyboardAxes(arrows,pressed,false),{side:0,forward:1,run:true,turn:0,tilt:0});
  assert.ok(usesGameplayKey(arrows,'ArrowUp',false));
  assert.ok(usesGameplayKey(arrows,'KeyA',true));
  assert.equal(usesGameplayKey(arrows,'KeyA',false),false);
  for(const layout of [classic,arrows])for(const code of ['Space','KeyF','KeyE','KeyH','KeyX','KeyQ','KeyR','KeyV','KeyJ','Tab','Escape']){
    assert.equal(usesGameplayKey(layout,code,true),false);
  }
});
