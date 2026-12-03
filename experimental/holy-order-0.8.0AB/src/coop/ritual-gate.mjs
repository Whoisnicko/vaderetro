import {randomBytes} from 'node:crypto';

export function createRitualGate({enabled=false,now=()=>Date.now(),quiet=1300,limit=12_000}={}){
 let attempt=null,readyAt=0;
 const cancel=id=>{if(attempt?.owner!==id)return false;attempt=null;return true;};
 function begin(owner,slot){
   if(!enabled)return {ok:false,code:'voice_not_configured'};
   if(!owner||!slot)return {ok:false,code:'ritual_unavailable'};
   const t=now();if(attempt?.until<=t)attempt=null;
   if(t<readyAt||attempt)return {ok:false,code:'ritual_busy'};
   const a={owner,id:randomBytes(18).toString('base64url'),phrase:slot.phrase,stage:slot.stage,purpose:slot.purpose??'seal',until:t+limit};
   attempt=a;
   return {ok:true,offer:{id:a.id,phrase:a.phrase,stage:a.stage,purpose:a.purpose,limitMs:limit}};
 }
 function resolve(owner,result,check,commit){
   if(!enabled||!attempt||!result||attempt.owner!==owner||attempt.id!==result.id||attempt.phrase.id!==result.phrase)return {ok:false,code:'unknown_attempt'};
   const a=attempt,t=now();attempt=null;readyAt=t+quiet;
   if(t>=a.until||!check(a))return {ok:false,code:'ritual_expired'};
   // The server checks ownership, time, position and stage; only the audio client can
   // assess what it heard. No raw speech or transcription is accepted here.
   if(result.accepted!==true)return {ok:false,code:'ritual_no_match'};
   const done=commit(a);return done?{ok:true,code:a.purpose==='repel'?'ritual_repelled':'ritual_applied'}:{ok:false,code:'ritual_unavailable'};
 }
 return {begin,resolve,cancel};
}
