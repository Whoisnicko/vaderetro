// Solo preview only: no microphone, multiplayer or network authority.
// Timing runs on the same fixed simulation steps as player movement.
const WINDUP=1.7,RECOVERY=2.65,WARD=3.2;
export const startEncounter=()=>({resolve:3,mode:'waiting',remaining:0,spent:false,flash:null});
export const canSeal=e=>e.resolve>0&&e.mode==='window'&&!e.spent;
export function advanceEncounter(e,dt,inCircle){
 if(e.resolve===0)return e;
 if(!inCircle)return e.mode==='waiting'?e:{...e,mode:'waiting',remaining:0,spent:false,flash:null};
 if(e.mode==='waiting')return {...e,mode:'windup',remaining:WINDUP,flash:null};
 const remaining=e.remaining-dt;
 if(remaining>1e-8)return {...e,remaining};
 if(e.mode==='windup'){
  const resolve=e.resolve-1;
  return {...e,resolve,mode:resolve?'window':'fallen',remaining:resolve?RECOVERY:0,spent:false,flash:'hit'};
 }
 return {...e,mode:'windup',remaining:WINDUP,spent:false,flash:null};
}
export function wardEncounter(e){
 if(e.mode!=='windup'||e.resolve<1)return e;
 return {...e,mode:'window',remaining:WARD,spent:false,flash:'ward'};
}
export function spendSeal(e){
 return canSeal(e)?{...e,spent:true,flash:'seal'}:e;
}
