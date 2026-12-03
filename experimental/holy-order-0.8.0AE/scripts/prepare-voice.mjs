import {mkdir,rename,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {contentDigest,voiceAssets} from './voice-assets.mjs';
const dir=resolve('.local-voice');
await mkdir(dir,{recursive:true});
for(const {name,url,sha256:checksum} of voiceAssets){
 const file=resolve(dir,name),part=file+'.part';
 if(await contentDigest(file).catch(()=>null)===checksum){console.log(name+' verificado');continue;}
 const r=spawnSync('curl',['-fsSL','--max-time','180',url,'-o',part],{stdio:'inherit'});
 if(r.status!==0||await contentDigest(part).catch(()=>null)!==checksum){await rm(part,{force:true});throw Error('Descarga o integridad incorrecta: '+name);}
 await rename(part,file);console.log(name+' verificado');
}
