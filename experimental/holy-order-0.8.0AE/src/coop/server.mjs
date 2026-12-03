import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,join,sep,extname} from 'node:path';
import {WebSocketServer} from 'ws';
import {makeRooms} from './room.mjs';
import {VERSION,MAX_BYTES,validate} from '../../public/holy-order/coop/protocol.mjs';
export const ROOT=resolve('public');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8'};
const runtimeAssets={ '/__voice/vosk/vosk.js':'vosk.js','/__voice/vosk/vosk-model-small-es-0.42.tar.gz':'vosk-model-small-es-0.42.tar.gz' };
const modules=new Set(['/ritual-policy.js','/ritual-capture.js','/voice-match.js','/auto-cast.js','/vosk-stream.js','/voice-qa.js','/voice-calibration.js']);
export async function launch({port=8913,rooms=null,root=ROOT,voiceDir=null,hospitalEnabled=false,mansionEnabled=false}={}){
  const enabled=voiceDir!==null&&await Promise.all(Object.values(runtimeAssets).map(name=>stat(resolve(voiceDir,name)).then(x=>x.isFile()&&x.size>1000,()=>false))).then(x=>x.every(Boolean));
  if(voiceDir&&!enabled)throw Error('Faltan los archivos de voz local. Preparalos antes de iniciar con --voice.');
  rooms??=makeRooms({voiceEnabled:enabled,hospitalEnabled,mansionEnabled});
  let stopping=null;
  const http=createServer(async(req,res)=>{
    if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
    try{
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(path==='/'){res.writeHead(302,{Location:'/holy-order/coop/'}).end();return;}
      if(path==='/holy-order/coop/capabilities.json'){
        res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
        return res.end(req.method==='HEAD'?undefined:JSON.stringify({hospital:hospitalEnabled,mansion:mansionEnabled}));
      }
      const asset=Object.hasOwn(runtimeAssets,path)?runtimeAssets[path]:null;
      let file;
      if(asset&&enabled)file=resolve(voiceDir,asset);
      else if(modules.has(path))file=resolve(root,'.'+path);
      else{
        if(!path.startsWith('/holy-order/'))throw Error();
        file=resolve(root,'.'+path);if(!file.startsWith(join(root,'holy-order')+sep))throw Error();
      }
      if((await stat(file)).isDirectory())file=join(file,'index.html');
      if(!(await stat(file)).isFile())throw Error();
      res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store'});
      if(req.method==='HEAD')return res.end();
      createReadStream(file).pipe(res);
    }catch{res.writeHead(404).end('Not found');}
  });
  const socketServer=new WebSocketServer({noServer:true,maxPayload:MAX_BYTES,perMessageDeflate:false});
  http.on('upgrade',(req,sock,buf)=>{
    if(stopping){sock.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');return;}
    const origin='http://127.0.0.1:'+http.address().port;
    if(req.url!=='/holy-order/coop/socket'||req.headers.host!=='127.0.0.1:'+http.address().port||req.headers.origin!==origin||socketServer.clients.size>=48){
      sock.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return;
    }
    socketServer.handleUpgrade(req,sock,buf,ws=>socketServer.emit('connection',ws));
  });
  socketServer.on('connection',ws=>{
    let rateSince=Date.now(), messages=0, bad=0,alive=true;
    ws.once('close',()=>rooms.disconnect(ws));
    ws.on('error',()=>{});
    ws.on('pong',()=>{alive=true;});
    ws.keepAlive=()=>{if(!alive)ws.terminate();else{alive=false;ws.ping();}};
    ws.on('message',(raw,isBinary)=>{
      if(stopping)return;
      const t=Date.now();if(t-rateSince>=1000){rateSince=t;messages=0;}
      if(++messages>56)return ws.close(1008,'message limit');
      let m;
      if(!isBinary)try{m=JSON.parse(raw.toString());}catch{}
      const result=validate(m);
      if(result.error){
        ws.send(JSON.stringify({v:VERSION,type:'error',code:result.error}));
        if(++bad>=3)ws.close(1008,'invalid messages');
        return;
      }
      rooms.receive(ws,result.value);
    });
  });
  await new Promise((ok,fail)=>{http.once('error',fail);http.listen(port,'127.0.0.1',ok);});
  const loop=setInterval(()=>rooms.tick(),50),heartbeat=setInterval(()=>{for(const ws of socketServer.clients)ws.keepAlive();},15_000);
  function close(){
    if(stopping)return stopping;
    clearInterval(loop);clearInterval(heartbeat);
    stopping=Promise.resolve().then(async()=>{
      const force=setTimeout(()=>{
        for(const ws of socketServer.clients)ws.terminate();
        http.closeAllConnections();
      },1500);
      try{
        for(const ws of socketServer.clients)ws.close(1012,'local server restart');
        await Promise.all([new Promise(ok=>socketServer.close(ok)),new Promise(ok=>http.close(ok))]);
      }finally{clearTimeout(force);}
    });
    return stopping;
  }
  return {port:http.address().port,close};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {port,close}=await launch({port:Number(process.env.PORT??8913),voiceDir:process.argv.includes('--voice')?resolve('.local-voice'):null,hospitalEnabled:process.argv.includes('--experimental-hospital'),mansionEnabled:process.argv.includes('--experimental-mansion')});
  process.once('SIGINT',()=>void close());
  process.once('SIGTERM',()=>void close());
  console.log('VADE RETRO! red local: http://127.0.0.1:'+port+'/holy-order/coop/');
}
