const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));

// Collect scalar RMS only, from the already-authorized capture graph. No
// samples escape this function, and profile persistence waits for engine ready.
export async function prepareMicProfile({calibration,store,settings,rate,analyser,isCurrent,wait=delay,now=()=>performance.now()}){
 const key=calibration.deviceProfileKey(settings,rate),saved=store.get(key);
 if(saved&&saved.kind!=='automatic')return isCurrent()?{key,profile:saved,source:'saved'}:null;
 const samples=new Float32Array(analyser.fftSize),frames=[],started=now();
 while(frames.length<24&&now()-started<1200){
  if(!isCurrent())return null;
  analyser.getFloatTimeDomainData(samples);
  frames.push({rms:calibration.frameMetrics(samples).rms});
  if(frames.length<24)await wait(45);
 }
 if(!isCurrent())return null;
 if(frames.length<12&&saved)return {key,profile:saved,source:'saved'};
 return {key,profile:calibration.autoNoiseProfile(frames,saved),source:frames.length<12?'provisional':saved?'refreshed':'automatic'};
}
