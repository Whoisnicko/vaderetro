const catalog=Object.freeze(['Cuervo','Roble','Llave']);
const permutations=catalog.flatMap(a=>catalog.filter(b=>b!==a).map(b=>[a,b,catalog.find(c=>c!==a&&c!==b)]));
const reads=['biblioteca','despacho','trastero'];
export const solveMansionMarks=rules=>permutations.filter(perm=>rules.every(r=>{
 const a=perm.indexOf(r.a),b=perm.indexOf(r.b);
 return a>=0&&b>=0&&(r.kind==='precede'?a<b:r.kind==='adjacent'?Math.abs(a-b)===1:false);
})).map(order=>[...order]);
export function makeMansionPuzzle(seed=0){
 const i=Number.isSafeInteger(seed)?Math.abs(seed)%6:0,[first,second,third]=permutations[i];
 const rules=[
  {kind:'precede',a:first,b:second,text:first+' antecede a '+second+'.'},
  {kind:'precede',a:second,b:third,text:second+' antecede a '+third+'.'},
  {kind:'adjacent',a:second,b:i%2===0?first:third,text:second+' está al lado de '+(i%2===0?first:third)+' en el códice.'},
 ];
 const unique=solveMansionMarks(rules);
 if(unique.length!==1)throw Error('ambiguous_mansion_marks');
 return {marks:[...catalog],notes:reads.map((room,j)=>({room,text:rules[j].text})),order:unique[0]};
}
