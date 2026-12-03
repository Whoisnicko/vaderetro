// Local review only. Never installs, downloads, publishes or opens a browser.
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {contentDigest,voiceAssets} from './voice-assets.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const usage='Uso: node scripts/launch-private.mjs [--voice] [--port=8913]';
export function parsePrivateArgs(args){
 let voice=false,port=8913,portSeen=false,help=false;
 for(const arg of args){
  if(arg==='--help'&&!help){help=true;continue;}
  if(arg==='--voice'&&!voice){voice=true;continue;}
  if(/^--port=\d{1,5}$/.test(arg)&&!portSeen){portSeen=true;port=Number(arg.slice(7));
   if(port>65535)throw Error('El puerto debe estar entre 0 y 65535.');continue;
  }
  throw Error('Opción desconocida o repetida. '+usage);
 }
 return {voice,port,help};
}
async function cli(args){
 const {voice,port,help}=parsePrivateArgs(args);
 if(help){console.log(usage);return;}
 if(Number(process.versions.node.split('.')[0])<22)throw Error('Usá Node.js 22 o posterior para esta prueba local.');
 const require=createRequire(new URL('../package.json',import.meta.url));
 try{for(const name of ['three','esbuild','ws'])require.resolve(name);}
 catch{throw Error('Faltan dependencias locales. En la carpeta con package.json, corré npm ci.');}
 const voiceDir=resolve(root,'.local-voice');
 if(voice){
  for(const {name,sha256} of voiceAssets){
   if(await contentDigest(resolve(voiceDir,name)).catch(()=>null)!==sha256)
    throw Error('Falta un archivo de voz o no coincide su integridad. Corré npm run prepare:voice desde la carpeta del proyecto.');
  }
 }
 const build=spawnSync(process.execPath,['scripts/build-lab.mjs'],{cwd:root,stdio:'inherit'});
 if(build.error||build.status!==0)throw Error('No se pudo preparar el cliente 3D. Revisá el mensaje de compilación.');
 const {launch}=await import('../src/coop/server.mjs');
 let server;
 try{server=await launch({port,root:resolve(root,'public'),voiceDir:voice?voiceDir:null});}
 catch(error){if(error.code==='EADDRINUSE')throw Error('El puerto '+port+' ya está en uso. Cerrá el servidor anterior o indicá --port=8914.');throw error;}
 process.once('SIGINT',()=>void server.close());
 process.once('SIGTERM',()=>void server.close());
 console.log('VADE RETRO! · http://127.0.0.1:'+server.port+'/holy-order/coop/');
 if(!voice)console.log('Voz desactivada: podés explorar, pero no completar los sellos de la Abadía.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{await cli(process.argv.slice(2));}catch(error){console.error(error.message);process.exitCode=1;}
}
