function normalize(s){return (s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])}
function compare(expected,heard){
 const a=normalize(expected),b=normalize(heard), n=a.length,m=b.length;
 const d=Array.from({length:n+1},()=>Array(m+1).fill(0));
 for(let i=0;i<=n;i++)d[i][0]=i;
 for(let j=0;j<=m;j++)d[0][j]=j;
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 let i=n,j=m,rows=[];
 while(i||j){
 if(i&&j&&d[i][j]===d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)){rows.push({expected:a[i-1],heard:b[j-1],kind:a[i-1]===b[j-1]?"ok":"wrong"});i--;j--}
 else if(i&&d[i][j]===d[i-1][j]+1){rows.push({expected:a[--i],heard:"",kind:"missing"})}
 else{rows.push({expected:"",heard:b[--j],kind:"extra"})}
 }
 return {rows:rows.reverse(),errors:d[n][m],score:n?Math.max(0,Math.round(100*(1-d[n][m]/n))):0,correct:rows.filter(x=>x.kind==="ok").length,total:n};
}
function resample(input,rate){if(rate===16000)return input;const ratio=rate/16000,out=new Float32Array(Math.floor(input.length/ratio));for(let i=0;i<out.length;i++){const start=i*ratio,end=(i+1)*ratio;let sum=0,weight=0;for(let j=Math.floor(start);j<Math.min(input.length,Math.ceil(end));j++){const w=Math.max(0,Math.min(j+1,end)-Math.max(j,start));sum+=input[j]*w;weight+=w}out[i]=weight?sum/weight:0}return out}
export {normalize,compare,resample};
