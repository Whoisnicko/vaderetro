import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
const root='public/holy-order/coop';
const [html,css,license,js]=await Promise.all([
 readFile(root+'/order-gallery.html','utf8'),readFile(root+'/order-gallery.css','utf8'),readFile('node_modules/three/LICENSE','utf8'),
 build({entryPoints:[root+'/order-gallery.mjs'],bundle:true,write:false,minify:true,format:'iife',target:['chrome120','edge120']}),
]);
const rendered=html.replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
 .replace(/<script type="module"[^>]+><\/script>/,()=>'<script>\n/*\n'+license+'\n*/\n'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>');
await mkdir('dist',{recursive:true});await writeFile('dist/VADE_RETRO_0.8.0L_Galeria_Orden.html',rendered);
