import test from 'node:test';
import assert from 'node:assert/strict';
import {abbeyFirstRun} from '../public/holy-order/coop/first-run-guide.mjs';
import {ROLES,ROLE_LABELS} from '../public/holy-order/coop/protocol.mjs';
test('the private Abbey guide stays scoped to four real roles and current phase',()=>{
  for(const role of ROLES){
    const guide=abbeyFirstRun({map:'abbey',role,phase:'investigation'});
    assert.equal(guide.role,ROLE_LABELS[role]);
    assert.match(guide.current,/desde el atrio/);
    assert.ok(guide.firstStep);
  }
  assert.equal(abbeyFirstRun({map:'mansion',role:'priest'}),null);
  assert.equal(abbeyFirstRun({map:'abbey',role:'toString'}),null);
  assert.match(abbeyFirstRun({map:'abbey',role:'priest',voiceEnabled:false}).voice,/no se puede completar/);
  assert.equal(abbeyFirstRun({map:'abbey',role:'nun',voiceEnabled:false}).voice,'');
  assert.match(abbeyFirstRun({map:'abbey',role:'nun',phase:'extraction'}).current,/rescátenlo/);
});
