import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
const root='public/holy-order/roles';
const [html,base,style,js]=await Promise.all([
 readFile(root+'/index.html','utf8'),readFile('public/holy-order/coop/coop.css','utf8'),readFile(root+'/roles.css','utf8'),
 build({entryPoints:[root+'/station.mjs'],bundle:true,write:false,minify:true,format:'iife',target:['chrome105','edge105']}),
]);
const out=html.replace(/<link rel="stylesheet"[^>]+><link rel="stylesheet"[^>]+>/,()=>'<style>'+base+'\n'+style+'</style>')
 .replace(/<script type="module"[^>]+><\/script>/,()=>'<script>'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
 .replace('href="../" aria-label="Volver al laboratorio 3D"','href="https://vaderetro.nickuz.workers.dev/" aria-label="Abrir la demo original"');
await mkdir('dist',{recursive:true});await writeFile('dist/VADE_RETRO_0.8.0B_Banco_de_clases.html',out);
