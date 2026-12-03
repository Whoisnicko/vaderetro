function prepareSpeech(input,rate,resample,profile=null){
 const data=resample(input,rate),n=data.length;
 let peak=0,sum=0,active=0,activeSq=0,mean=0,clipped=0;
 if(!n)return {audio:data,seconds:0,rms:0,peak:0,gain:1,clipped:0,valid:false};
 for(const v of data)mean+=v/n;
 for(let i=0;i<n;i++){const v=data[i]-mean,a=Math.abs(v);data[i]=v;peak=Math.max(peak,a);sum+=v*v;if(Math.abs(v)>=.99)clipped++;if(a>=.002){active++;activeSq+=v*v}}
 let activeSeconds=active/16000,threshold=null;let speechRms=active?Math.sqrt(activeSq/active):0;
 if(profile?.ok){threshold=Math.max(.0008,profile.threshold);let ss=0,nn=0;for(let i=0;i<n;i+=320){const end=Math.min(n,i+320);let e=0;for(let j=i;j<end;j++)e+=data[j]*data[j];if(Math.sqrt(e/(end-i))>=threshold){ss+=e;nn+=end-i}}activeSeconds=nn/16000;speechRms=nn?Math.sqrt(ss/nn):0}
 const rms=Math.sqrt(sum/n),valid=profile?.ok?n>=5600&&activeSeconds>=.12&&peak>=threshold&&speechRms>=threshold:n>=5600&&active>=320&&peak>=.004&&rms>=.0008;
 const gain=valid?Math.max(profile?.ok ? .01 : .1,Math.min(profile?.ok?profile.maxGain:12,(profile?.ok?profile.targetRms:.10)/Math.max(speechRms,.00001),(profile?.ok?profile.peakLimit:.92)/Math.max(peak,.00001))):1;
 if(valid)for(let i=0;i<n;i++)data[i]*=gain;
 return {audio:data,seconds:n/16000,rms,peak,gain,clipped:clipped/n,valid,activeSeconds,threshold,speechRms,calibrated:!!profile?.ok};
}
function makeHoldBuffer(rate,maxSeconds=12){
 let active=false,frames=[],size=0;
 return {start(){if(active)return false;frames=[];size=0;active=true;return true},feed(block){if(!active)return false;const take=Math.min(block.length,rate*maxSeconds-size);if(take>0){frames.push(block.slice(0,take));size+=take}return size>=rate*maxSeconds},finish(){if(!active)return null;active=false;const out=new Float32Array(size);let off=0;for(const b of frames){out.set(b,off);off+=b.length}frames=[];size=0;return out},cancel(){active=false;frames=[];size=0},get active(){return active},get seconds(){return size/rate}};
}
export {prepareSpeech,makeHoldBuffer};
