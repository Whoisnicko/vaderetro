import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlaytestReport} from '../public/holy-order/coop/playtest-report.mjs';

test('manual local playtest export aggregates timing and only approved metadata',()=>{
  let now=1000;const report=createPlaytestReport({now:()=>now,build:'qa'});
  assert.equal(report.export(),null);
  assert.equal(report.start({map:'wrong',role:'priest'}),false);
  assert.equal(report.start({map:'abbey',role:'priest',areas:['atrio','coro'],
    name:'Private name',token:'secret',transcript:'not exported'}),true);
  report.ping(990,500);report.ping(1001,3);
  report.snapshot(125);report.snapshot(250);
  report.frame(1002,'atrio');report.frame(1035,'atrio');report.frame(1070,'coro');
  report.frame(1106,'coro');report.frame(1154,'Private name');
  report.pauseFrames();report.frame(2200,'coro');report.frame(6000,'coro');
  report.disconnect();report.frame(6500,'coro');report.recovered();
  now=6600;report.stop('results');now=9000;report.snapshot(1000);report.ping(6600,3);
  const got=report.export();
  assert.equal(got.recording,false);
  assert.equal(got.reason,'results');
  assert.equal(got.durationSeconds,5.6);
  assert.deepEqual(got.localConnection,{roundTripMs:{samples:1,p50:4,p95:4,mean:3,max:3,overflow:0},snapshots:2,snapshotApplicationBytes:375,
    snapshotBytesPerMeasurementSecond:66.96,disconnects:1,recoveries:1});
  assert.deepEqual(got.firstPersonRender.intervalMs,{samples:5,p50:36,p95:2000,mean:790.4,max:3800,overflow:1});
  assert.deepEqual(got.firstPersonRender.matchingAreaIntervals.map(a=>[a.area,a.intervalMs.samples]),[['atrio',1],['coro',2]]);
  assert.doesNotMatch(JSON.stringify(got),/Private name|secret|transcript|token/);
  report.start({map:'mansion',role:'nun'});
  assert.equal(report.export().localConnection.snapshots,0);
  assert.equal(report.export().firstPersonRender.intervalMs.p95,null);
});

test('visual profiles are named and intervals that cross a quality change are omitted',()=>{
 const report=createPlaytestReport({now:()=>0,build:'qa'});
 report.start({map:'abbey',role:'priest',areas:['atrio']});
 report.frame(100,'atrio','standard');
 report.frame(134,'atrio','standard');
 report.frame(800,'atrio','lite');
 report.frame(836,'atrio','lite');
 const got=report.export().firstPersonRender;
 assert.deepEqual(got.profilesObserved,['standard','lite']);
 assert.equal(got.intervalMs.samples,2);
 assert.equal(got.intervalMs.max,36);
});
