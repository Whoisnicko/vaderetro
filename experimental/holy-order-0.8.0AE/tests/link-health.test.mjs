import test from 'node:test';
import assert from 'node:assert/strict';
import {createLinkHealth} from '../public/holy-order/coop/link-health.mjs';
test('link notice requires sustained delay, detects stale measurements, and resets on reconnect',()=>{
 const link=createLinkHealth();
 assert.equal(link.state(0),'offline');
 link.reset(1000);
 link.receive(800,300);assert.equal(link.state(1000),'checking');
 link.receive(1200,180);assert.equal(link.state(1200),'checking');
 link.receive(1400,60);assert.equal(link.state(1400),'good');
 link.receive(1600,151);link.receive(1800,200);assert.equal(link.state(1800),'slow');
 link.receive(2000,115);link.receive(2200,135);link.receive(2400,115);assert.equal(link.state(2400),'slow');
 link.receive(2600,110);assert.equal(link.state(2600),'good');
 assert.equal(link.state(9099),'good');assert.equal(link.state(9100),'stale');
 link.reset();assert.equal(link.state(9101),'offline');
 link.reset(9110);assert.equal(link.state(9111),'checking');
});
