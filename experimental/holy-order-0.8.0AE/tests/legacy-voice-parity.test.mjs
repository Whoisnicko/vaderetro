import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const load=(path,globals={})=>{
  const window={};
  vm.runInNewContext(readFileSync(new URL('../public/'+path,import.meta.url),'utf8'),{window,...globals},{filename:path});
  return window;
};
const storage=()=>{
  const map=new Map();
  return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)};
};
test('v0.7.2 calibration generates a local profile, isolates devices and handles unavailable storage',()=>{
  const v=load('voice-calibration.js').VoiceCalibration,now='2026-12-03T17:00:00Z';
  const local=storage();
  const audio={deviceId:'demo-mic-a',echoCancellation:true,noiseSuppression:true,channelCount:1};
  const k=v.deviceProfileKey(audio,48_000);
  assert.equal(v.deviceProfileKey({...audio,deviceId:'default'},48_000),null);
  const p=v.autoNoiseProfile(Array(24).fill({rms:.0025}),null,now);
  assert.equal(p.kind,'automatic');assert.ok(Math.abs(p.threshold-.0055)<1e-12);
  const adjusted=v.adaptAutoProfile(p,{speechRms:.05,activeSeconds:.6,clipped:0},now);
  assert.equal(adjusted.acceptedSamples,1);
  const store=v.createProfileStore(local);
  assert.equal(store.save(k,adjusted),true);
  assert.equal(v.createProfileStore(local).get(k).acceptedSamples,1);
  assert.equal(store.get(v.deviceProfileKey({...audio,deviceId:'demo-mic-b'},48_000)),null);
  assert.equal(store.get(v.deviceProfileKey(audio,44_100)),null);
  const disabled=v.createProfileStore({getItem(){throw Error('denied');},setItem(){throw Error('denied');}});
  assert.equal(disabled.get(k),null);assert.equal(disabled.save(k,adjusted),false);
  assert.ok(v.effectiveProfile(adjusted,80).threshold<adjusted.threshold);
});
test('v0.7.2 progressive grimoire handles partials, stale attempts, negation and a final result',()=>{
  const g=load('grimoire.js').Grimoire;
  let s=g.create('Aléjate de mí','a','dual_flexible');
  s=g.observe(s,'a','por favor aléjate de');
  assert.equal(s.matched,2);
  assert.equal(g.observe(s,'stale','aléjate de mí'),s);
  s=g.observe(s,'a','no aléjate de mí');
  assert.equal(s.matched,0);assert.equal(g.stats(s).downwardRevisions,1);
  s=g.confirm(s);assert.equal(s.phase,'confirming');
  s=g.resolve(s,false,20);assert.equal(s.phase,'rejected');assert.equal(s.matched,0);
  assert.equal(g.observe(s,'a','aléjate de mí'),s);
});
test('v0.7.2 default diagnostic keeps attempts local and raw audio is opt-in',()=>{
  const localStorage=storage(),document={getElementById:()=>null};
  const log=load('ritual-logs.js',{localStorage,document}).RitualLogs;
  log.start('test',false,{model:'fixture'});
  const a=log.open('Aléjate de mí');
  assert.equal(log.acceptsAudio(),false);
  log.attachAudio(a,Float32Array.of(.01,-.01),16_000);
  assert.equal(log.complete(a,{status:'accepted',transcript:'fixture-transcript'}),true);
  assert.equal(log.complete(a,{status:'accepted'}),false);
  log.finish('win');
  const [persisted]=JSON.parse(localStorage.getItem('vaderetro.voice.sessions.v1'));
  assert.equal(persisted.attempts[0].transcript,'fixture-transcript');
  assert.equal(persisted.attempts[0].audioWavBase64,undefined);
  assert.equal(persisted.outcome,'win');
});
