import {createHash} from 'node:crypto';
const classBench='VADE_RETRO_0.8.0B_Banco_de_clases.html';
const hash=data=>createHash('sha256').update(data).digest('hex');
export function previewLicenseEntry(name,html,notice){
 const needsThree=name!==classBench;
 if(needsThree&&(!notice||!html.includes('/*\n'+notice+'\n*/')))throw Error('missing_exact_three_license:'+name);
 if(!needsThree&&/three\.js authors/i.test(html)&&(!notice||!html.includes('/*\n'+notice+'\n*/')))throw Error('unexpected_three_license:'+name);
 return needsThree?'THREE-LICENSE.txt':null;
}
export function threeNotice(lock,installed,notice){
 const dep=lock?.packages?.['node_modules/three'];
 if(!dep||dep.version!==installed?.version||dep.license!=='MIT'||installed.license!=='MIT'||typeof dep.integrity!=='string'){
  throw Error('three_dependency_does_not_match_lock');
 }
 if(!notice.startsWith('The MIT License')||!notice.includes('three.js authors')||!notice.includes('THE SOFTWARE IS PROVIDED "AS IS"')){
  throw Error('unrecognized_three_license');
 }
 return {name:'three',version:dep.version,spdx:dep.license,file:'THREE-LICENSE.txt',sha256:hash(notice)};
}
