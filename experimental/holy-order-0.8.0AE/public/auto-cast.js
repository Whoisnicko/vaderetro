// Acoustic endpoint only; the existing final recognition policy alone authorizes a ritual.
export const AUTO_CAST_MS=300;
export function createAutoCastTracker(rate,profile,delay=300){
 const threshold=Math.max(.0008,(profile?.noiseFloor||0)*1.5,(profile?.threshold||.004)*.65);
 let quiet=0,voiced=0,closed=false;
 const partials={free:null,contextual:null};
 return {
  feed(raw){if(closed||!raw?.length)return;let mean=0,ss=0;for(const x of raw)mean+=x/raw.length;for(const x of raw)ss+=(x-mean)**2;const rms=Math.sqrt(ss/raw.length);if(!Number.isFinite(rms)||rms>=threshold){quiet=0;if(Number.isFinite(rms))voiced+=raw.length}else if(voiced>=rate*.12)quiet+=raw.length},
  observe(branch,text){if(!closed&&(branch==="free"||branch==="contextual"))partials[branch]=String(text||"")},
  candidate(validate){if(closed||voiced<rate*.12||quiet<Math.ceil(rate*delay/1000)||!partials.free||!partials.contextual)return null;if(!validate(partials.free,partials.contextual))return null;closed=true;return {trigger:"auto",silenceMs:Math.round(quiet/rate*1000),targetMs:delay,threshold}},
  get silenceMs(){return Math.round(quiet/rate*1000)}
 };
}
