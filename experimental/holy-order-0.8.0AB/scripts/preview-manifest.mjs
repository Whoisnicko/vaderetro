import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {previewLicenseEntry,threeNotice} from './preview-licenses.mjs';

const names=[
 'VADE_RETRO_0.8.0A_Laboratorio.html',
 'VADE_RETRO_0.8.0B_Banco_de_clases.html',
 'VADE_RETRO_0.8.0E_Abadia_del_Silencio.html',
 'VADE_RETRO_0.8.0L_Galeria_Orden.html',
 'VADE_RETRO_P1_Prototipo_Hospital.html',
 'VADE_RETRO_P1_Prototipo_Mansion.html',
].sort();
const sha=(data)=>createHash('sha256').update(data).digest('hex');
const dist=resolve(process.argv[2]??'dist');
const [packageLock,threePackage,license]=await Promise.all([
 readFile('package-lock.json'),
 readFile('node_modules/three/package.json','utf8'),
 readFile('node_modules/three/LICENSE','utf8'),
]);
const notice=threeNotice(JSON.parse(packageLock),JSON.parse(threePackage),license);
const artifacts=await Promise.all(names.map(async name=>{
 const data=await readFile(resolve(dist,name)),html=data.toString('utf8');
 if(data.length<1024||data.length>10*1024*1024)throw Error('unexpected_size:'+name);
 if(!/^<!doctype html>/i.test(html.trim())||!/<\/html>\s*$/i.test(html)||!/<script\b[^>]*>/i.test(html))throw Error('not_self_contained_html:'+name);
 if(/<script\s+[^>]*\bsrc\s*=|<link\s+[^>]*\brel=["']stylesheet|<audio\b[^>]*src\s*=|<video\b[^>]*src\s*=/i.test(html.split('<script>')[0])){
  throw Error('requires_external_support:'+name);
 }
 const embeddedNotice=previewLicenseEntry(name,html,license);
 return {file:name,bytes:data.length,sha256:sha(data),...(embeddedNotice?{embeddedNotice}:{})};
}));
const manifest={
 schema:1,title:'VADE RETRO! The Holy Order',scope:'private_local_review_only',
 productionApproved:false,maps:{abbey:'local_coop_candidate',hospital:'experimental_only',mansion:'experimental_only'},
 sourceDependencyLockSHA256:sha(packageLock),
 bundledNotices:[notice],
 exclusions:['microphone_audio','speech_transcripts','voice_model_binaries','credentials','node_modules','test_caches'],
 externalValidation:['four_humans','real_speech','target_GPU','private_WSS','distribution_clearance'],
 artifacts,
};
await mkdir(dist,{recursive:true});
await writeFile(resolve(dist,notice.file),license);
await writeFile(resolve(dist,'VADE_RETRO_PREVIEW_MANIFEST.json'),JSON.stringify(manifest,null,2)+'\n');
for(const f of artifacts)console.log(f.sha256+'  '+f.file);
