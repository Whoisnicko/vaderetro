import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {build} from 'esbuild';
const source='public/holy-order';
const output=resolve(process.argv[2]??'dist/VADE_RETRO_0.8.0A_Laboratorio.html');
const [html,css,lic,bundle]=await Promise.all([
  readFile(source+'/index.html','utf8'),readFile(source+'/lab.css','utf8'),readFile('node_modules/three/LICENSE','utf8'),
  build({entryPoints:[source+'/lab.mjs'],bundle:true,write:false,minify:true,format:'iife',target:['chrome105','edge105'],legalComments:'inline'}),
]);
const js=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const result=html.replace(/<link rel="stylesheet"[^>]+>/,()=>`<style>${css}</style>`)
 .replace('<a href="../">','<a href="https://vaderetro.nickuz.workers.dev/">')
 .replace(/<script type="module"[^>]+><\/script>/,()=>`<script>\n/*\n${lic}\n*/\n${js}\n</script>`);
await mkdir(dirname(output),{recursive:true});await writeFile(output,result);
console.log(output);
