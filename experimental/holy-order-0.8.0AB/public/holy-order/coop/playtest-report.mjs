import {normalizeRenderProfile} from './render-quality.mjs';
// Deliberate, ephemeral player-side measurements. There is no upload or storage.
const scope='manual_local_client_diagnostics';
const quantum=2,maxBucket=1000;
const round=x=>Math.round(x*100)/100;
function histogram(){
  const bins=new Uint32Array(maxBucket+1);let samples=0,sum=0,max=0,overflow=0;
  return {
    add(x){if(!Number.isFinite(x)||x<0)return;const bucket=Math.ceil(x/quantum);
      if(bucket>maxBucket)overflow++;
      bins[Math.min(maxBucket,bucket)]++;samples++;sum+=x;max=Math.max(max,x);
    },
    read(){
      if(!samples)return {samples:0,p50:null,p95:null,mean:null,max:null,overflow:0};
      const percentile=q=>{
        let left=Math.ceil(samples*q);
        for(let i=0;i<bins.length;i++)if((left-=bins[i])<=0)return i*quantum;
        return null;
      };
      return {samples,p50:percentile(.5),p95:percentile(.95),mean:round(sum/samples),max:round(max),overflow};
    },
  };
}
const validMaps=new Set(['lab','abbey','hospital','mansion']);
const validRoles=new Set(['priest','inquisitor','occultist','nun']);
export function createPlaytestReport({now=()=>performance.now(),build}){
  let r=null;
  function resumeGap(){if(r)r.previous=null;}
  return {
    get recording(){return r!==null&&r.ended===null;},
    get available(){return r!==null;},
    start({map,role,areas=[]}){
      if(!validMaps.has(map)||!validRoles.has(role))return false;
      r={map,role,began:now(),ended:null,reason:null,previous:null,bytes:0,snapshots:0,
        disconnects:0,reconnects:0,rtt:histogram(),frame:histogram(),
        areas:new Set(areas),groups:new Map(),profiles:new Set()};
      return true;
    },
    stop(reason='manual'){
      if(!this.recording)return;
      r.ended=now();r.reason=['manual','left','restart','new_session','results','expired'].includes(reason)?reason:'manual';
      resumeGap();
    },
    pauseFrames:resumeGap,
    disconnect(){if(this.recording){r.disconnects++;resumeGap();}},
    recovered(){if(this.recording)r.reconnects++;},
    ping(since,elapsed){if(this.recording&&since>=r.began)r.rtt.add(elapsed);},
    snapshot(bytes){if(this.recording&&Number.isSafeInteger(bytes)&&bytes>=0){r.snapshots++;r.bytes+=bytes;}},
    frame(at,area,profile){
      if(!this.recording||!Number.isFinite(at))return;
      const previous=r.previous,bucket=r.areas.has(area)?area:null,mode=normalizeRenderProfile(profile);
      r.previous={at,bucket,mode};
      if(!previous||at<=previous.at||mode!==previous.mode)return;
      r.profiles.add(mode);
      const delta=at-previous.at;
      r.frame.add(delta);
      if(bucket&&bucket===previous.bucket){
        if(!r.groups.has(bucket))r.groups.set(bucket,histogram());
        r.groups.get(bucket).add(delta);
      }
    },
    export(){
      if(!r)return null;
      const seconds=Math.max(0,((r.ended??now())-r.began)/1000);
      return {schema:1,scope,build,map:r.map,role:r.role,recording:this.recording,reason:r.reason,
        durationSeconds:round(seconds),timingQuantileBucketMs:quantum,timingQuantileCeilingMs:quantum*maxBucket,
        firstPersonRender:{targetCadenceCapFPS:30,profilesObserved:[...r.profiles],intervalMs:r.frame.read(),
          matchingAreaIntervals:[...r.groups].map(([area,h])=>({area,intervalMs:h.read()}))},
        localConnection:{roundTripMs:r.rtt.read(),snapshots:r.snapshots,snapshotApplicationBytes:r.bytes,
          snapshotBytesPerMeasurementSecond:seconds?round(r.bytes/seconds):null,
          disconnects:r.disconnects,recoveries:r.reconnects},
      };
    },
  };
}
