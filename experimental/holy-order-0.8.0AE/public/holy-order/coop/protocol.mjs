export const VERSION=3;
export const BUILD='0.8.0AD-dev';
export const ROLES=Object.freeze(['priest','inquisitor','occultist','nun']);
export const ROLE_LABELS=Object.freeze({priest:'Sacerdote',inquisitor:'Inquisidor',occultist:'Ocultista',nun:'Monja'});
export const MAX_BYTES=1024;
export const CODE=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/;
export const TOKEN=/^[a-zA-Z0-9_-]{32}$/;
const exact=(x,keys)=>Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const finite=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const whole=(x,min,max)=>finite(x,min,max)&&Number.isSafeInteger(x);
const name=x=>typeof x==='string'&&x.trim().length>=1&&x.trim().length<=22&&!/[\x00-\x1f\x7f<>]/.test(x);
export function validate(x){
  if(!x||typeof x!=='object'||Array.isArray(x))return {error:'malformed'};
  if(x.v!==VERSION)return {error:'version'};
  const has=(...keys)=>exact(x,['v','type',...keys]), code=k=>typeof k==='string'&&CODE.test(k);
  switch(x.type){
    case 'create': if((has('name','role')||has('name','role','map')&&['lab','abbey','hospital','mansion'].includes(x.map))&&name(x.name)&&ROLES.includes(x.role))return {value:{...x,name:x.name.trim()}}; break;
    case 'join': if(has('name','role','code')&&name(x.name)&&ROLES.includes(x.role)&&code(x.code))return {value:{...x,name:x.name.trim()}}; break;
    case 'resume': if(has('code','token')&&code(x.code)&&typeof x.token==='string'&&TOKEN.test(x.token))return {value:x}; break;
    case 'ready': if(has('ready')&&typeof x.ready==='boolean')return {value:x}; break;
    case 'start': case 'leave': if(has())return {value:x}; break;
    case 'input': if(has('seq','side','forward','yaw','run')&&whole(x.seq,0,2**31-1)&&finite(x.side,-1,1)&&finite(x.forward,-1,1)&&finite(x.yaw,-Math.PI,Math.PI)&&typeof x.run==='boolean')return {value:x}; break;
    case 'door': if(has('seq')&&whole(x.seq,0,2**31-1))return {value:x}; break;
    case 'ritualBegin': if(has()||has('purpose')&&x.purpose==='repel')return {value:x};break;
    case 'ritualCancel': if(has())return {value:x};break;
    case 'ritualResult':
      if(has('id','phrase','accepted')&&typeof x.id==='string'&&/^[A-Za-z0-9_-]{24}$/.test(x.id)&&['away','out','protect','light','peace','leave'].includes(x.phrase)&&typeof x.accepted==='boolean')return {value:x};
      break;
    case 'missionAction': case 'roleAction':
      if(has('seq','action')&&whole(x.seq,0,2**31-1)&&x.action&&typeof x.action==='object'&&!Array.isArray(x.action)&&typeof x.action.type==='string'&&x.action.type.length<=16)return {value:x};
      break;
    case 'ping': if(has('id')&&whole(x.id,0,2**31-1))return {value:x}; break;
  }
  return {error:'malformed'};
}
