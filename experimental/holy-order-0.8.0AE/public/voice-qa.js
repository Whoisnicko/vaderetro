// Declared test inputs; ground truth requires the player to actually say the shown phrase.
// Valid labels describe the desired flexible gameplay policy for ALL modes; strict modes may reject benign variants.
export const QA_CASES=Object.freeze([
  {
    "expected": "Aléjate de mí",
    "spoken": "Aléjate de mí",
    "valid": true
  },
  {
    "expected": "Fuera de aquí",
    "spoken": "Fuera de aquí",
    "valid": true
  },
  {
    "expected": "Dios me protege",
    "spoken": "Dios me protege",
    "valid": true
  },
  {
    "expected": "La luz vence",
    "spoken": "La luz vence",
    "valid": true
  },
  {
    "expected": "Déjame en paz",
    "spoken": "Déjame en paz",
    "valid": true
  },
  {
    "expected": "Vete de aquí",
    "spoken": "Vete de aquí",
    "valid": true
  },
  {
    "expected": "Dios me protege",
    "spoken": "Dios no me protege",
    "valid": false
  },
  {
    "expected": "Aléjate de mí",
    "spoken": "Aléjate de",
    "valid": false
  },
  {
    "expected": "La luz vence",
    "spoken": "La luz no vence",
    "valid": false
  },
  {
    "expected": "Fuera de aquí",
    "spoken": "Vete de aquí",
    "valid": false
  },
  {
    "expected": "Dios me protege",
    "spoken": "Hola, cómo estás",
    "valid": false
  },
  {
    "expected": "Déjame en paz",
    "spoken": "[Silencio durante 2 segundos]",
    "valid": false
  },
  {expected:"Dios me protege",spoken:"Dios nunca me protege",valid:false},
  {expected:"Aléjate de mí",spoken:"No te alejes de mí",valid:false},
  {expected:"Déjame en paz",spoken:"No me dejes en paz",valid:false},
  {expected:"Dios me protege",spoken:"Quiero una taza de café",valid:false},
  {expected:"Aléjate de mí",spoken:"Aléjate de mí por favor",valid:true},
  {expected:"Fuera de aquí",spoken:"Por favor fuera de aquí",valid:true},
  {expected:"Dios me protege",spoken:"Dios me protege sí",valid:true},
  {expected:"La luz vence",spoken:"La luz vence sí",valid:true},
  {expected:"Déjame en paz",spoken:"Por favor déjame en paz por favor",valid:true},
  {expected:"Dios me protege",spoken:"Dios no me protege por favor",valid:false},
  {expected:"La luz vence",spoken:"La luz vence no",valid:false},
  {expected:"Déjame en paz",spoken:"Déjame en paz por favor estoy probando el juego",valid:false},
  {expected:"Aléjate de mí",spoken:"Aléjate por favor de mí",valid:false},
  {expected:"Dios me protege",spoken:"Por favor",valid:false},
  {expected:"Fuera de aquí",spoken:"Fuera de aquí sí pero quédate",valid:false}
]);
export function contextGrammar(phrases){return JSON.stringify([...new Set([...phrases.map(s=>s.toLowerCase()),"dios no me protege","la luz no vence","no te alejes de mí","aléjate de","déjame","hola cómo estás","buenos días","no","sí","[unk]"])])}
export function summarizeQA(rows){const measured=rows.filter(r=>["accepted","mismatch","no_voice"].includes(r.outcome));const positive=measured.filter(r=>r.valid),negative=measured.filter(r=>!r.valid);const fp=negative.filter(r=>r.outcome==="accepted").length,tp=positive.filter(r=>r.outcome==="accepted").length;const times=measured.map(r=>r.releaseToResultMs).filter(Number.isFinite).sort((a,b)=>a-b);return {positive:positive.length,negative:negative.length,tp,fp,acceptance:positive.length?tp/positive.length:null,falsePositiveRate:negative.length?fp/negative.length:null,meanMs:times.length?times.reduce((a,b)=>a+b,0)/times.length:null,p95Ms:times.length?times[Math.ceil(times.length*.95)-1]:null,technical:rows.length-measured.length}}
