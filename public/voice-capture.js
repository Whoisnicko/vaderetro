class VoiceCapture extends AudioWorkletProcessor{
 constructor(){super();this.buffer=new Float32Array(2048);this.at=0}
 process(inputs,outputs){const channel=inputs[0]?.[0];if(channel){for(let i=0;i<channel.length;i++){this.buffer[this.at++]=channel[i];if(this.at===this.buffer.length){this.port.postMessage(this.buffer,[this.buffer.buffer]);this.buffer=new Float32Array(2048);this.at=0}}}return true}
}
registerProcessor("voice-capture",VoiceCapture);