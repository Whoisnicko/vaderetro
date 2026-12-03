class RitualCapture extends AudioWorkletProcessor {
 constructor(){super();this.mode="off";this.buffer=new Float32Array(2048);this.at=0;this.token=0;this.tail=0;this.tailCaptured=0;this.port.onmessage=({data:m})=>{if(m.type==="start"){this.mode="on";this.token=m.token;this.at=0;this.tail=0;this.tailCaptured=0;this.buffer=new Float32Array(2048)}else if(m.type==="stop"&&m.token===this.token&&this.mode==="on"){this.tail=Math.max(0,Math.min(Math.round(sampleRate*.25),Math.floor(Number(m.tailSamples)||0)));if(this.tail)this.mode="tail";else this.end()}else if(m.type==="cancel"){this.mode="off";this.at=0;this.tail=0;this.tailCaptured=0;this.buffer=new Float32Array(2048)}}}
 flush(){if(!this.at)return;const data=this.buffer.slice(0,this.at);this.port.postMessage({type:"audio",token:this.token,data},[data.buffer]);this.at=0;this.buffer=new Float32Array(2048)}
 end(){this.flush();this.mode="off";this.port.postMessage({type:"end",token:this.token,tailSamples:this.tailCaptured})}
 process(inputs){const channel=inputs[0]?.[0];if(this.mode!=="off"&&channel){for(let i=0;i<channel.length;i++){this.buffer[this.at++]=channel[i];if(this.at===this.buffer.length)this.flush();if(this.mode==="tail"){this.tailCaptured++;if(--this.tail===0){this.end();break}}}}return true}
}
registerProcessor("ritual-capture",RitualCapture);
