import {phrases} from './catalog.mjs';
// Thin seam for the existing 0.7.2 RitualPolicy. This is not microphone capture.
export function finalizeLocalVoice({policy,attempt,recognition,at}){
  if(!policy||typeof policy.evaluateVoiceResult!=='function'||!attempt||!Number.isFinite(at)||at>=attempt.until)return null;
  const phrase=phrases.find(p=>p.id===attempt.phrase);
  if(!phrase||!Number.isSafeInteger(attempt.id))return null;
  // Keep structured free/contextual verdict inputs inside the browser. The intent
  // includes only result metadata and never audio, transcripts or their diagnostics.
  let accepted=false;
  try{accepted=recognition?.recognitionMode==='dual_flexible'&&policy.evaluateVoiceResult(phrase.text,recognition)?.outcome==='accepted';}catch{}
  return {type:'castResult',id:attempt.id,phrase:phrase.id,accepted};
}
