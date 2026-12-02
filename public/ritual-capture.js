class RitualCapture extends AudioWorkletProcessor {
 constructor(){super();this.mode="off";this.buffer=new Float32Array(2048);this.at=0;this.token=0;this.port.onmessage=({data:m})=>{if(m.type==="start"){this.mode="on";this.token=m.token;this.at=0;this.buffer=new Float32Array(2048)}else if(m.type==="stop"&&m.token===this.token){this.flush();this.mode="off";this.port.postMessage({type:"end",token:this.token})}else if(m.type==="cancel"){this.mode="off";this.at=0;this.buffer=new Float32Array(2048)}}}
 flush(){if(!this.at)return;const data=this.buffer.slice(0,this.at);this.port.postMessage({type:"audio",token:this.token,data},[data.buffer]);this.at=0;this.buffer=new Float32Array(2048)}
 process(inputs){const channel=inputs[0]?.[0];if(this.mode==="on"&&channel){for(let i=0;i<channel.length;i++){this.buffer[this.at++]=channel[i];if(this.at===this.buffer.length)this.flush()}}return true}
}
registerProcessor("ritual-capture",RitualCapture);
