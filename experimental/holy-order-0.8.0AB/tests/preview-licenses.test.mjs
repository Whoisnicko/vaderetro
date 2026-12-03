import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {previewLicenseEntry,threeNotice} from '../scripts/preview-licenses.mjs';

test('standalone build enforces the full pinned Three.js notice, not just a copyright header',async()=>{
 const license=await readFile('node_modules/three/LICENSE','utf8');
 const lock=JSON.parse(await readFile('package-lock.json','utf8'));
 const installed=JSON.parse(await readFile('node_modules/three/package.json','utf8'));
 const note=threeNotice(lock,installed,license);
 assert.equal(note.file,'THREE-LICENSE.txt');
 assert.equal(note.version,installed.version);
 assert.match(note.sha256,/^[a-f0-9]{64}$/);
 assert.throws(()=>threeNotice(lock,{...installed,version:'missing'},license),/does_not_match_lock/);
 const sample='VADE_RETRO_0.8.0E_Abadia_del_Silencio.html';
 assert.equal(previewLicenseEntry(sample,'<script>\n/*\n'+license+'\n*/\n</script>',license),note.file);
 assert.throws(()=>previewLicenseEntry(sample,'<script>/* three.js authors */</script>',license),/missing_exact_three_license/);
 assert.equal(previewLicenseEntry('VADE_RETRO_0.8.0B_Banco_de_clases.html','<script>/* class game */</script>',license),null);
 assert.throws(()=>previewLicenseEntry('VADE_RETRO_0.8.0B_Banco_de_clases.html','<script>/* three.js authors */</script>',license),/unexpected_three_license/);
});
