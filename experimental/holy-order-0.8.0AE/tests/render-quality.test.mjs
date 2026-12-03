import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRenderProfile,renderPixelRatio} from '../public/holy-order/coop/render-quality.mjs';
test('lighter rendering multiplies the same capped device pixel ratio without changing viewport dimensions',()=>{
  assert.equal(normalizeRenderProfile('bogus'),'standard');
  assert.equal(normalizeRenderProfile('__proto__'),'standard');
  assert.equal(renderPixelRatio('standard',4),1.3);
  assert.equal(renderPixelRatio('lite',1),.7);
  assert.ok(Math.abs(renderPixelRatio('lite',4)-.91)<1e-10);
  assert.equal(renderPixelRatio('standard',NaN),1);
  assert.equal(renderPixelRatio('lite',0),.7);
});
