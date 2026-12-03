import {copyFile,mkdir} from 'node:fs/promises';
const dst='public/holy-order/vendor/';
await mkdir(dst,{recursive:true});
for (const name of ['three.module.js','three.core.js']) await copyFile('node_modules/three/build/'+name,dst+name);
await copyFile('node_modules/three/LICENSE',dst+'THREE-LICENSE.txt');
