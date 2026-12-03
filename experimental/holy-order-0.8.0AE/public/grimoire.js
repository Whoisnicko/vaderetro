function grimoireTokens(value){return String(value??"").toLowerCase().normalize("NFC").replace(/ñ/g,"\uE000").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\uE000/g,"ñ").replace(/[^a-zñ0-9]+/g," ").trim().split(/\s+/).filter(Boolean)}
function createGrimoire(expected,id,mode){return {id,expected,words:String(expected).trim().split(/\s+/).filter(Boolean),mode,matched:0,maxMatched:0,updates:0,revisions:0,lastText:null,phase:"listening",until:0}}
function partialWordCount(expected,text,mode){
 const a=grimoireTokens(expected),b=grimoireTokens(text);
 if(/\[unk\]|<unk>/i.test(String(text||""))||b.some(w=>["no","nunca","jamas","ni","tampoco","nadie","nada","ningun","ninguna","ninguno","sin"].includes(w)))return 0;
 if(mode==="dual_flexible"&&b[0]==="por"&&b[1]==="favor")b.splice(0,2);
 let n=0;while(n<a.length&&n<b.length&&a[n]===b[n])n++;return n;
}
function observeGrimoire(state,id,text){if(!state||state.id!==id||!["listening","confirming"].includes(state.phase)||typeof text!=="string")return state;if(state.lastText===text)return state;const matched=partialWordCount(state.expected,text,state.mode);return {...state,lastText:text,matched,maxMatched:Math.max(state.maxMatched,matched),updates:state.updates+1,revisions:state.revisions+(matched<state.matched?1:0)}}
function confirmGrimoire(state){return state?.phase==="listening"?{...state,phase:"confirming"}:state}
function resolveGrimoire(state,accepted,elapsed){return state?{...state,phase:accepted?"accepted":"rejected",matched:accepted?state.words.length:0,until:elapsed+.42}:null}
function grimoireStats(state){return state?{words:state.words.length,partialUpdates:state.updates,maxProvisionalWords:state.maxMatched,provisionalWordsAtResult:state.matched,downwardRevisions:state.revisions}:null}
window.Grimoire={create:createGrimoire,observe:observeGrimoire,confirm:confirmGrimoire,resolve:resolveGrimoire,stats:grimoireStats,partialWordCount};
