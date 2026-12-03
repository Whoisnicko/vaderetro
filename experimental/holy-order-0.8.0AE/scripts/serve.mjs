import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {join,resolve,extname,sep} from 'node:path';
const root=resolve('public');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.txt':'text/plain'};
createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    let file=resolve(root,'.'+path);if(file!==root&&!file.startsWith(root+sep))throw Error();
    if((await stat(file)).isDirectory())file=join(file,'index.html');
    if(!(await stat(file)).isFile())throw Error();
    res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream'});
    createReadStream(file).pipe(res);
  }catch{res.writeHead(404).end('Not found');}
}).listen(8912,'127.0.0.1');
