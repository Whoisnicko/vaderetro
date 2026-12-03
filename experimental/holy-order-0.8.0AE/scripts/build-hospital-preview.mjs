import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
const root='public/holy-order/campaign';
const [html,base,style,license,js]=await Promise.all([
 readFile(root+'/hospital.html','utf8'),readFile('public/holy-order/lab.css','utf8'),readFile(root+'/hospital.css','utf8'),
 readFile('node_modules/three/LICENSE','utf8'),
 build({entryPoints:[root+'/hospital-walk.mjs'],bundle:true,write:false,minify:true,format:'iife',target:['chrome120','edge120']}),
]);
const result=html.replace(/<link rel="stylesheet"[^>]+><link rel="stylesheet"[^>]+>/,()=>'<style>'+base+'\n'+style+'</style>')
 .replace(/<script type="module"[^>]+><\/script>/,()=>'<script>\n/*\n'+license+'\n*/\n'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>');
await mkdir('dist',{recursive:true});
await writeFile('dist/VADE_RETRO_P1_Prototipo_Hospital.html',result);
