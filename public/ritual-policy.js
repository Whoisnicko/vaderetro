const RITUAL_PHRASES=Object.freeze(["Aléjate de mí","Fuera de aquí","Dios me protege","La luz vence","Déjame en paz","Vete de aquí"]);
function advanceRitual(index,streak,outcome,total){if(outcome==="accepted")return {index:(index+1)%total,streak:0,changed:true};if(outcome!=="mismatch"&&outcome!=="no_voice")return {index,streak,changed:false};if(streak+1>=3)return {index:(index+1)%total,streak:0,changed:true};return {index,streak:streak+1,changed:false}}
function exactResult(comparison,text){return String(text||"").trim()!==""&&comparison.total>0&&comparison.errors===0?"accepted":"mismatch"}
window.RitualPolicy={phrases:RITUAL_PHRASES,advanceRitual,exactResult};
