import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {finalizeLocalVoice} from '../public/holy-order/roles/voice-bridge.mjs';
import {phrases} from '../public/holy-order/roles/catalog.mjs';
const code=await readFile(new URL('../public/ritual-policy.js',import.meta.url),'utf8');
const context={window:{}};runInNewContext(code,context);
const policy=context.window.RitualPolicy;
const pair=(a,b)=>({recognitionMode:'dual_flexible',dual:{free:{text:a},contextual:{text:b}}});
test('0.7.2 ritual labels are preserved and bridge never exports transcript',()=>{
  assert.deepEqual(Array.from(policy.phrases),phrases.map(p=>p.text));
  const attempt={id:4,phrase:'light',until:1200};
  const result=finalizeLocalVoice({policy,attempt,recognition:pair('Por favor la luz vence','La luz vence'),at:1100});
  assert.deepEqual(result,{type:'castResult',id:4,phrase:'light',accepted:true});
  assert.equal(finalizeLocalVoice({policy,attempt,recognition:pair('La luz no vence','La luz vence'),at:1190}).accepted,false);
  assert.equal(finalizeLocalVoice({policy,attempt,recognition:pair('[unk] La luz vence','La luz vence'),at:1190}).accepted,false);
  assert.equal(finalizeLocalVoice({policy,attempt,recognition:pair('La luz vence','La luz vence'),at:1200}),null);
});
