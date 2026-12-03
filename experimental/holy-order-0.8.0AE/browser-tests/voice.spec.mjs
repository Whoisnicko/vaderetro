import {test,expect} from '@playwright/test';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {resolve} from 'node:path';
import WebSocket from 'ws';
import {launch} from '../src/coop/server.mjs';
import {ROLES,VERSION} from '../public/holy-order/coop/protocol.mjs';

async function startPrivateVoiceLauncher(){
 const p=spawn(process.execPath,['scripts/launch-private.mjs','--voice','--port=0'],{stdio:['ignore','pipe','pipe']});
 let stderr='';p.stderr.on('data',part=>{stderr+=String(part);});
 const closed=once(p,'exit'),out=createInterface({input:p.stdout});
 try{
  const port=await Promise.race([new Promise(ok=>out.on('line',s=>{
   const found=s.match(/http:\/\/127\.0\.0\.1:(\d+)\/holy-order\/coop\//);
   if(found)ok(Number(found[1]));
  })),closed.then(([code])=>{throw Error('Launch exited '+code+': '+stderr);})]);
  return {port,async close(){p.kill('SIGTERM');await closed;out.close();}};
 }catch(error){p.kill();out.close();throw error;}
}

test('explicit loopback voice mode initializes the actual pinned Vosk runtime and fake browser microphone',async({browser})=>{
 test.skip(process.env.VADERETRO_TEST_VOICE!=='1','Pass VADERETRO_TEST_VOICE=1 after npm run prepare:voice');
 test.setTimeout(125_000);
 const server=await startPrivateVoiceLauncher();
 const host='http://127.0.0.1:'+server.port;
 const ctx=await browser.newContext({permissions:['microphone']});
 const clients=[];
 try {
  const page=await ctx.newPage(),seen=[],sent=[];
  // Chromium's default fake alias may not identify a concrete input. Give
  // this fixture a stable ID to exercise real profile save and reload with
  // the actual media stream and Vosk worker.
  await page.addInitScript(()=>{
   const media=navigator.mediaDevices,original=media.getUserMedia.bind(media);
   media.getUserMedia=async(...args)=>{
    const stream=await original(...args),track=stream.getAudioTracks()[0],settings=track.getSettings.bind(track);
    track.getSettings=()=>({...settings(),deviceId:'fixture-concrete-mic'});
    return stream;
   };
  });
  // Only the browser lifecycle is under test here. The local server still
  // enforces position/role in the separate real-socket mission tests.
  await page.routeWebSocket(/\/holy-order\/coop\/socket$/,ws=>{
   const upstream=ws.connectToServer();
   ws.onMessage(raw=>{
    const m=JSON.parse(raw.toString());sent.push(m.type);
    if(m.type==='ritualBegin'){
     return ws.send(JSON.stringify({v:VERSION,type:'ritualStatus',ok:true,offer:{
      id:'TestFixtureOnlyAAABBBCCC',phrase:{id:'light',text:'La luz vence'},stage:0,purpose:'seal',limitMs:12_000,
     }}));
    }
    upstream.send(raw);
   });
  });
  page.on('request',r=>seen.push({url:r.url(),method:r.method()}));
  await page.goto(host+'/holy-order/coop/');
  await page.locator('#name').fill('Prueba de voz');
  await page.locator('#mapChoice').selectOption('abbey');
  await page.getByRole('button',{name:'Crear sala'}).click();
  await expect(page.locator('#roomCode')).toHaveText(/^[A-Z2-9]{8}$/);
  const code=await page.locator('#roomCode').textContent();
  for(const role of ROLES.slice(1)){
    const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/holy-order/coop/socket',{origin:host});
    clients.push(ws);await once(ws,'open');
    const got=once(ws,'message');
    ws.send(JSON.stringify({v:VERSION,type:'join',code,role,name:role}));
    assertWelcome((await got)[0]);
    ws.send(JSON.stringify({v:VERSION,type:'ready',ready:true}));
  }
  await page.getByRole('button',{name:'Estoy listo'}).click();
  await page.getByRole('button',{name:'Iniciar recorrido'}).click();
  await page.getByRole('button',{name:'Activar micrófono local'}).click();
  await expect(page.locator('#voiceStatus')).toHaveText(/Micrófono y Vosk listos/,{timeout:65_000});
  await expect(page.locator('#micProfileStatus')).toContainText('Ruido ambiental medido automáticamente');
  const profiles=await page.evaluate(()=>JSON.parse(localStorage.getItem('vaderetro.mic.profiles.v1')));
  expect(profiles).toHaveLength(1);
  expect(profiles[0].profile.ambientFrames).toBeGreaterThanOrEqual(12);
  expect(profiles[0].profile.normalRms).toBeNull();
  expect(seen.some(r=>r.url.endsWith('/vosk.js')&&r.method==='GET')).toBe(true);
  expect(seen.some(r=>r.url.endsWith('/vosk-model-small-es-0.42.tar.gz')&&r.method==='GET')).toBe(true);
  expect(seen.filter(x=>x.url.startsWith('http')).every(r=>r.url.startsWith(host)&&r.method==='GET')).toBe(true);
  await page.locator('#stage').focus();
  await page.keyboard.down('Space');
  try{
   await expect(page.locator('#voiceStatus')).toHaveAttribute('data-state','recording');
   // Release starts local processing. A blur in the same event loop cancels it.
   await page.evaluate(()=>{
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));
    window.dispatchEvent(new FocusEvent('blur'));
   });
   await expect(page.locator('#voiceStatus')).toHaveText('Intento interrumpido. El micrófono sigue listo.');
   await expect.poll(()=>sent.includes('ritualCancel')).toBe(true);
   await page.waitForTimeout(360);
   expect(sent).not.toContain('ritualResult');
  }finally{await page.keyboard.up('Space');}
  await page.getByRole('button',{name:'Apagar micrófono'}).click();
  await expect(page.locator('#voiceStatus')).toHaveText('Micrófono apagado.');
  await expect(page.locator('#micProfileStatus')).toHaveText(/Sin medir/);
  await page.getByRole('button',{name:'Activar micrófono local'}).click();
  await expect(page.locator('#voiceStatus')).toHaveText(/Micrófono y Vosk listos/,{timeout:45_000});
  await expect(page.locator('#micProfileStatus')).toContainText('Perfil local recuperado y ruido ambiental actualizado');
 }finally{for(const ws of clients)ws.close();await ctx.close();await server.close();}
});
function assertWelcome(raw){expect(JSON.parse(raw.toString()).type).toBe('welcome');}

test('a denied microphone keeps the cooperative room usable, and retry leaves a clean state',async({browser})=>{
 test.skip(process.env.VADERETRO_TEST_VOICE!=='1','Requires the pinned local voice model');
 const server=await launch({port:0,voiceDir:resolve('.local-voice')});
 const host='http://127.0.0.1:'+server.port,ctx=await browser.newContext({permissions:['microphone']});
 const clients=[];
 try{
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const media=navigator.mediaDevices,original=media.getUserMedia.bind(media);
   let allowed=false,track;
   media.getUserMedia=async(...args)=>{
    if(!allowed)throw new DOMException('Permiso rechazado (fixture)','NotAllowedError');
    const stream=await original(...args);track=stream.getAudioTracks()[0];
    const settings=track.getSettings.bind(track);
    track.getSettings=()=>({...settings(),deviceId:'default'});
    return stream;
   };
   window.endFixtureMicrophone=()=>{track.stop();track.dispatchEvent(new Event('ended'));};
   window.fixtureMicTrackState=()=>track?.readyState;
   window.allowFixtureMicrophone=()=>{allowed=true;};
  });
  await page.goto(host+'/holy-order/coop/');
  await page.locator('#name').fill('Prueba de permisos');
  await page.locator('#mapChoice').selectOption('abbey');
  await page.getByRole('button',{name:'Crear sala'}).click();
  const codeNode=page.locator('#roomCode');await expect(codeNode).toHaveText(/^[A-Z2-9]{8}$/);
  const code=await codeNode.textContent();
  for(const role of ROLES.slice(1)){
   const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/holy-order/coop/socket',{origin:host});
   clients.push(ws);await once(ws,'open');const got=once(ws,'message');
   ws.send(JSON.stringify({v:VERSION,type:'join',code,role,name:role}));
   assertWelcome((await got)[0]);ws.send(JSON.stringify({v:VERSION,type:'ready',ready:true}));
  }
  await page.getByRole('button',{name:'Estoy listo'}).click();
  await page.getByRole('button',{name:'Iniciar recorrido'}).click();
  const on=page.getByRole('button',{name:'Activar micrófono local'});
  await on.click();await expect(page.locator('#voiceStatus')).toContainText('Permiso rechazado');
  await expect(on).toBeEnabled();
  await expect(page.locator('#status')).toContainText('Recorrido en curso · 4/4');
  await page.evaluate(()=>window.allowFixtureMicrophone());
  await on.click();
  await expect(page.locator('#voiceStatus')).toContainText('Micrófono y Vosk listos',{timeout:35_000});
  await expect(page.locator('#micProfileStatus')).toContainText('Perfil usado solo en esta sesión');
  expect(await page.evaluate(()=>localStorage.getItem('vaderetro.mic.profiles.v1'))).toBeNull();
  await page.evaluate(()=>window.endFixtureMicrophone());
  await expect(page.locator('#voiceStatus')).toContainText('Se desconectó el micrófono');
  await expect(on).toBeEnabled();
  await expect(page.locator('#micProfileStatus')).toHaveText(/Sin medir/);
  await on.click();
  await expect(page.locator('#voiceStatus')).toContainText('Micrófono y Vosk listos',{timeout:35_000});
  await page.getByRole('button',{name:'Apagar micrófono',exact:true}).click();
  await expect(page.locator('#voiceStatus')).toHaveText('Micrófono apagado.');
  expect(await page.evaluate(()=>window.fixtureMicTrackState())).toBe('ended');
  expect(errors).toEqual([]);
 }finally{
  for(const ws of clients)ws.close();await ctx.close();await server.close();
 }
});
