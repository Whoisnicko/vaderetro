// Fictional register puzzle; cases and clock are symbols, not medical advice.
const beds=Object.freeze(['Espiral','Campana','Hoja']),rooms=Object.freeze(['Sala norte','Enfermería','Aislamiento']);
const perm=a=>a.flatMap(x=>a.filter(y=>y!==x).map(y=>[x,y,a.find(z=>z!==x&&z!==y)]));
const focusByMark=Object.freeze({Espiral:'ward',Campana:'vault',Hoja:'ward'});
const candidates=perm(beds).flatMap(b=>perm(rooms).map(r=>b.map((symbol,i)=>({symbol,room:r[i],watch:i+1}))));
function matches(table,rule){
 const a=table.find(r=>r.symbol===rule.a),b=table.find(r=>r.symbol===rule.b);
 if(!a)return false;
 switch(rule.type){
  case 'notRoom':return a.room!==rule.room;
  case 'room':return a.room===rule.room;
  case 'before':return !!b&&a.watch<b.watch;
  case 'watch':return a.watch===rule.watch;
  default:return false;
 }
}
export const solveRecords=rules=>candidates.filter(t=>rules.every(r=>matches(t,r))).map(t=>t.map(x=>({...x})));
function text(rule){
 if(rule.type==='notRoom')return rule.a+' nunca estuvo en '+rule.room+'.';
 if(rule.type==='room')return rule.a+' figura en '+rule.room+'.';
 if(rule.type==='before')return rule.a+' se registró antes que '+rule.b+'.';
 return 'La guardia '+rule.watch+' registró '+rule.a+'.';
}
export function makeHospitalRecords(seed=0){
 const index=Number.isSafeInteger(seed)?Math.abs(seed)%candidates.length:0;
 const [early,mid,late]=candidates[index];
 const rules=[
  {type:'before',a:early.symbol,b:mid.symbol},
  {type:'before',a:mid.symbol,b:late.symbol},
  {type:'room',a:early.symbol,room:early.room},
  {type:'notRoom',a:late.symbol,room:mid.room},
 ];
 const resolved=solveRecords(rules);
 if(resolved.length!==1)throw Error('non_unique_assignment');
 const entries=[{room:'botica',lines:[text(rules[0]),text(rules[2])]}, {room:'archivo',lines:[text(rules[1]),text(rules[3]),'La marca de la guardia 1 define qué foco se cierra primero.']}];
 return {public:{symbols:[...beds],rooms:[...rooms],watches:[1,2,3],entries,focusByMark:{...focusByMark}},
  answer:resolved[0],focusOrder:focusByMark[early.symbol]==='ward'?['ward','vault']:['vault','ward']};
}
