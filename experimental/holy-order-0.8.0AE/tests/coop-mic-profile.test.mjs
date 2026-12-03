import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {prepareMicProfile} from '../public/holy-order/coop/mic-profile.mjs';

const window={};
vm.runInNewContext(readFileSync(new URL('../public/voice-calibration.js',import.meta.url),'utf8'),{window});
const calibration=window.VoiceCalibration;
const profileKey='vaderetro.mic.profiles.v1';

function fixture({deviceId='lab-a',rms=.0025,gap=45}={}){
 const cache=new Map();
 const storage={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)};
 const store=calibration.createProfileStore(storage);
 let elapsed=0,reads=0,active=true;
 const options={calibration,store,settings:{deviceId},rate:48_000,
  analyser:{fftSize:32,getFloatTimeDomainData(samples){reads++;samples.forEach((_,i)=>{samples[i]=i%2?rms:-rms;});}},
  isCurrent:()=>active,wait:async()=>{elapsed+=gap;},now:()=>elapsed};
 return {options,store,storage,get reads(){return reads;},stop(){active=false;}};
}

test('coop auto calibration keeps only a local scalar profile, not captured frames',async()=>{
 const f=fixture();
 const {key,profile,source}=await prepareMicProfile(f.options);
 assert.equal(source,'automatic');assert.equal(f.reads,24);
 assert.ok(Math.abs(profile.noiseFloor-.0025)<1e-7);
 assert.equal(f.storage.getItem(profileKey),null);
 assert.equal(f.store.save(key,profile),true);
 const rows=JSON.parse(f.storage.getItem(profileKey));
 assert.equal(rows[0].profile.ambientFrames,24);
 assert.equal(Array.isArray(rows[0].profile.frames),false);
});

test('coop keeps learned gain only for the matching input and measures current environment again',async()=>{
 const f=fixture(),first=await prepareMicProfile(f.options);
 const learned=calibration.adaptAutoProfile(first.profile,{speechRms:.07,activeSeconds:.5,clipped:0});
 assert.ok(f.store.save(first.key,learned));
 const refreshed=await prepareMicProfile(f.options);
 assert.equal(refreshed.source,'refreshed');assert.equal(refreshed.profile.acceptedSamples,1);
 assert.equal(refreshed.profile.referenceGain,learned.referenceGain);
 const other=await prepareMicProfile({...f.options,settings:{deviceId:'lab-b'}});
 assert.equal(other.source,'automatic');assert.equal(other.profile.acceptedSamples,0);
 const ambiguous=await prepareMicProfile({...f.options,settings:{deviceId:'default'}});
 assert.equal(ambiguous.key,null);assert.equal(f.store.save(ambiguous.key,ambiguous.profile),false);
});

test('coop honors manually calibrated input without recording more ambient frames',async()=>{
 const f=fixture(),key=calibration.deviceProfileKey(f.options.settings,f.options.rate);
 const phase=(rms,frames)=>({voiceRms:rms,rms,frames,activeFrames:frames,peak:.25,clipped:0});
 const manual=calibration.deriveCalibration({silence:phase(.002,24),whisper:phase(.022,10),normal:phase(.05,10),strong:phase(.15,10)});
 assert.equal(f.store.save(key,manual),true);
 const loaded=await prepareMicProfile(f.options);
 assert.equal(loaded.source,'saved');assert.equal(f.reads,0);
 assert.ok(calibration.effectiveProfile(loaded.profile,99).threshold<loaded.profile.threshold);
});

test('coop calibration abort discards the pending sample; short sampling is provisional',async()=>{
 const f=fixture(),pending=prepareMicProfile(f.options);
 f.stop();
 assert.equal(await pending,null);assert.equal(f.reads,1);
 const short=fixture({gap:500});
 const prepared=await prepareMicProfile(short.options);
 assert.equal(prepared.source,'provisional');assert.match(prepared.profile.warning,/provisional/);
 assert.equal(short.storage.getItem(profileKey),null);
});
