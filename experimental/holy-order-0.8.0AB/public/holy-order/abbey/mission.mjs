import {abbey} from './layout.mjs';
import {phrases} from '../roles/catalog.mjs';
const symbols=Object.freeze(['Campana','Llama','Llave']);
const choices=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
export const abbeySymbols=symbols;
export function newMission(seed=0){
 const n=Number.isSafeInteger(seed)?Math.abs(seed)%6:0;
 const order=choices[n].map(i=>symbols[i]);
 const verses=choices[n].map((i,j)=>phrases[(i+2*j+n)%6]).filter((v,i,arr)=>arr.findIndex(q=>q.id===v.id)===i);
 for(const p of phrases)if(verses.length<3&&!verses.some(x=>x.id===p.id))verses.push(p);
 return {phase:'investigation',order,verses,discovered:[],orderSolved:false,tunnelUnlocked:false,seal:0,last:null};
}
const message=(state,last)=>({...state,last});
const hint=(m,id)=>{
 const [one,two,three]=m.order;
 if(id==='bell')return one+' precede a '+two+'.';
 if(id==='flame')return two+' precede a '+three+'.';
 return 'El registro vincula los tres sellos con las invocaciones de la reliquia.';
};
export function briefMission(m){
 return {phase:m.phase,orderSolved:m.orderSolved,tunnelUnlocked:m.tunnelUnlocked,seal:m.seal,
   clues:m.discovered.map(id=>hint(m,id)),active:m.phase==='ritual'?m.verses[m.seal]?.text:null,last:m.last};
}
export function applyMission(m,room,action={}){
 if(!action||m.phase==='complete')return m;
 if(action.type==='inspect'&&m.phase==='investigation'){
   const clue=abbey.clues.find(c=>c.room===room);
   if(!clue)return message(m,'No hay un indicio obligatorio en este espacio.');
   if(m.discovered.includes(clue.id))return message(m,'Esta pista ya está en el diario.');
   return {...m,discovered:[...m.discovered,clue.id],last:hint(m,clue.id)};
 }
 if(action.type==='solve'&&room===abbey.lectern&&m.phase==='investigation'){
   if(m.discovered.length!==3)return message(m,'Todavía faltan pistas.');
   if(!Array.isArray(action.order)||action.order.length!==3||!m.order.every((s,i)=>s===action.order[i]))return message(m,'El orden no coincide. Las pistas siguen disponibles.');
   return {...m,orderSolved:true,phase:'ritual',last:'Se abrió el descenso de la sacristía.'};
 }
 if(action.type==='lever'&&room===abbey.tunnelLever&&m.orderSolved){
   return {...m,tunnelUnlocked:true,last:'El túnel de servicio queda abierto.'};
 }
 // This transition is only used by the explicitly labeled offline QA walk.
 // The live co-op never receives or treats this simulated result as microphone evidence.
 if(action.type==='qaSeal')return sealStage(m,room,action.stage,{practice:true});
 if(action.type==='exit'&&room===abbey.exit&&m.phase==='extraction')return {...m,phase:'complete',last:'Extracción de ensayo completada.'};
 return message(m,'La acción no está disponible acá.');
}

export function sealStage(m,room,stage,{practice=false}={}){
 if(room!==abbey.relic||m.phase!=='ritual')return message(m,'El sello no está disponible acá.');
 if(stage!==m.seal)return message(m,'La etapa no coincide.');
 const seal=m.seal+1;
 return {...m,seal,phase:seal===3?'extraction':'ritual',last:seal===3?'Reliquia sellada. Volvé al atrio.':'Sello '+(practice?'de ensayo ':'')+seal+' de 3.'};
}
