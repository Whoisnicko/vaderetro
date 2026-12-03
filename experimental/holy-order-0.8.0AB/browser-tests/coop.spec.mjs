import {readFile} from 'node:fs/promises';
import {test,expect} from '@playwright/test';
import {launch} from '../src/coop/server.mjs';
import {ROLES} from '../public/holy-order/coop/protocol.mjs';
test('four Chromium contexts play, replicate door, move and recover after refresh',async({browser},info)=>{
  test.setTimeout(85_000);
  const server=await launch({port:0}),url='http://127.0.0.1:'+server.port+'/holy-order/coop/';
  const contexts=[],hostInputs=[];
  try{
    for(const role of ROLES){
      const ctx=await browser.newContext({viewport:{width:900,height:680}});contexts.push(ctx);
      const page=await ctx.newPage();
      if(role==='priest')page.on('websocket',socket=>socket.on('framesent',({payload})=>{
        const m=JSON.parse(payload);
        if(m.type==='input')hostInputs.push(m);
      }));
      await page.goto(url);
      await expect(page.getByRole('button',{name:'Crear sala'})).toBeEnabled({timeout:12_000});
      await page.locator('#name').fill(role);await page.locator('#role').selectOption(role);
    }
    const [host,...others]=contexts.map(c=>c.pages()[0]);
    await host.getByRole('button',{name:'Crear sala'}).click();
    await expect(host.locator('#roomCode')).toHaveText(/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
    const code=await host.locator('#roomCode').textContent();
    for(const client of others){
      await client.locator('#code').fill(code);
      await client.getByRole('button',{name:'Unirme a una sala'}).click();
      await expect(client.locator('#roomCode')).toHaveText(code);
    }
    await expect(host.getByRole('button',{name:'Iniciar recorrido'})).toBeDisabled();
    for(const page of [host,...others])await page.getByRole('button',{name:'Estoy listo'}).click();
    await expect(host.getByRole('button',{name:'Iniciar recorrido'})).toBeEnabled();
    await host.getByRole('button',{name:'Iniciar recorrido'}).click();
    for(const page of [host,...others])await expect(page.locator('#status')).toContainText('Recorrido en curso · 4/4');
    await host.locator('#stage').click();
    await host.keyboard.press('e');
    await expect(others[1].locator('#status')).toContainText('Puerta abierta');
    await expect(host.locator('#classPanel h2')).toHaveText('Sacerdote');
    await expect(others[0].locator('#classPanel h2')).toHaveText('Inquisidor');
    await others[0].locator('#stage').focus();
    await others[0].keyboard.press('x');
    await expect(others[0].locator('.role-stats')).toContainText('11 virotes');
    await expect(others[0].locator('.role-stats')).toContainText('34 HP del devorador');
    await expect(others[1].locator('#classPanel h2')).toHaveText('Ocultista');
    await expect(others[2].locator('#classPanel h2')).toHaveText('Monja');
    const pos=host.locator('#stage canvas');
    await expect(pos).toHaveAttribute('data-z','7.000');
    await host.keyboard.down('w');
    try{await expect.poll(async()=>Number(await pos.getAttribute('data-z')),{timeout:7000}).toBeLessThan(6.4);}
    finally{await host.keyboard.up('w');}
    await host.keyboard.down('w');
    try{
      await host.evaluate(()=>window.dispatchEvent(new FocusEvent('blur')));
      // A held key may emit repeat after tab focus returns. It must not rearm motion.
      await host.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',repeat:true})));
      await host.waitForTimeout(240);
      const rest=await pos.getAttribute('data-z');
      await host.waitForTimeout(300);
      await expect(pos).toHaveAttribute('data-z',rest);
    }finally{await host.keyboard.up('w');}
    const before=Number(await pos.getAttribute('data-z'));
    await host.keyboard.down('w');
    try{await expect.poll(async()=>Number(await pos.getAttribute('data-z'))).toBeLessThan(before-.22);}
    finally{await host.keyboard.up('w');}
    const keyboard=host.getByLabel('Controles de teclado');
    await host.keyboard.down('w');
    try{
      await keyboard.focus();
      await keyboard.selectOption('arrows');
      await host.locator('#stage').focus();
      await expect(host.locator('#movementKeys')).toHaveText('Flechas');
      const marker=hostInputs.length;
      await expect.poll(()=>hostInputs.length-marker).toBeGreaterThanOrEqual(3);
      expect(hostInputs.slice(marker).every(m=>m.forward===0&&m.side===0)).toBe(true);
    }finally{await host.keyboard.up('w');}
    const arrowStart=Number(await pos.getAttribute('data-z'));
    await host.keyboard.down('ArrowUp');
    try{await expect.poll(async()=>Number(await pos.getAttribute('data-z'))).toBeLessThan(arrowStart-.22);}
    finally{await host.keyboard.up('ArrowUp');}
    await expect(others[2].getByLabel('Controles de teclado')).toHaveValue('classic');
    await others[2].getByLabel('Controles de teclado').selectOption('arrows');
    const watch=others[2].waitForEvent('websocket');
    await others[2].reload();
    await watch;
    await expect(others[2].locator('#status')).toContainText('Recorrido en curso · 4/4',{timeout:14_000});
    await expect(others[2].locator('#slots')).toContainText('nun · vos');
    await expect(others[2].getByLabel('Controles de teclado')).toHaveValue('arrows');
    await others[2].getByLabel('Controles de teclado').selectOption('classic');
    await expect(others[2].locator('#movementKeys')).toHaveText('WASD');
    await expect(host.locator('#stage canvas')).toHaveAttribute('data-rendered','true');
    await host.screenshot({path:info.outputPath('coop-playing.png')});
  }finally{
    await Promise.all(contexts.map(c=>c.close()));await server.close();
  }
});

test('four browser roles enter the Abbey and see a common research objective',async({browser},info)=>{
  test.setTimeout(85_000);
  const server=await launch({port:0}),url='http://127.0.0.1:'+server.port+'/holy-order/coop/';
  const contexts=[],pageErrors=[];
  try{
    for(const role of ROLES){
      const ctx=await browser.newContext({viewport:{width:1024,height:760}});contexts.push(ctx);
      const page=await ctx.newPage();page.on('pageerror',e=>pageErrors.push(e.message));await page.goto(url);
      await expect(page.getByRole('button',{name:'Crear sala'})).toBeEnabled({timeout:12_000});
      await page.locator('#name').fill(role);await page.locator('#role').selectOption(role);
    }
    const [host,...guests]=contexts.map(c=>c.pages()[0]);
    const guide=host.locator('#abbeyGuide');
    await expect(guide).toBeHidden();
    await host.locator('#mapChoice').selectOption('abbey');
    await expect(guide).toBeVisible();
    await expect(guide).not.toHaveAttribute('open','');
    await guide.locator('summary').click();
    await expect(guide.locator('[data-guide="role"]')).toHaveText('Sacerdote');
    await expect(guide.locator('[data-guide="voice"]')).toContainText('Activar micrófono local');
    await host.getByRole('button',{name:'Crear sala'}).click();
    await expect(host.locator('#roomCode')).toHaveText(/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
    const code=await host.locator('#roomCode').textContent();
    for(const page of guests){await page.locator('#code').fill(code);await page.getByRole('button',{name:'Unirme a una sala'}).click();await expect(page.locator('#roomCode')).toHaveText(code);}
    for(const page of [host,...guests])await page.getByRole('button',{name:'Estoy listo'}).click();
    await host.getByRole('button',{name:'Iniciar recorrido'}).click();
    for(const page of [host,...guests]){
      await expect(page.locator('#stage canvas')).toHaveAttribute('data-map','abbey');
      await expect(page.locator('#missionPanel .objective')).toContainText('Investigación');
      await expect(page.locator('#missionPanel .objective')).toContainText('Atrio');
      await expect(page.locator('#abbeyObjective')).toContainText('Pistas registradas: 0 de 3');
    }
    await expect(guests[1].locator('#abbeyObjective')).toContainText('registrala con E');
    await expect(host.locator('#abbeyObjective')).toContainText('Acompañá al Ocultista');
    await expect(guide.locator('[data-guide="voice"]')).toContainText('voz está desactivada');
    await expect(guide.locator('[data-guide="current"]')).toContainText('Arranquen juntos desde el atrio');
    for(const [index,name] of ['Inquisidor','Ocultista','Monja'].entries()){
      const ownGuide=guests[index].locator('#abbeyGuide');
      await expect(ownGuide).not.toHaveAttribute('open','');
      await ownGuide.locator('summary').click();
      await expect(ownGuide.locator('[data-guide="role"]')).toHaveText(name);
      await expect(ownGuide.locator('[data-guide="voice"]')).toBeHidden();
    }
    await expect(guests[0].locator('.role-stats')).toContainText('Sin devorador a la vista');
    await host.getByRole('button',{name:'Interactuar en la sala'}).click();
    await expect(host.locator('.mission-result')).toContainText('No hay una interacción');
    await host.screenshot({path:info.outputPath('abbey-coop.png')});
    await host.locator('#playtestReport summary').click();
    await expect(host.getByRole('button',{name:'Descargar informe local'})).toBeDisabled();
    await host.getByRole('button',{name:'Empezar medición'}).click();
    const canvas=host.locator('#stage canvas');
    await host.getByRole('button',{name:'Primera persona',exact:true}).click();
    await expect(canvas).toHaveAttribute('data-view','first-person');
    await expect(host.locator('#mapOrientation')).toContainText('Atrio');
    await host.setViewportSize({width:360,height:700});
    const hud=host.getByRole('button',{name:'Texto grande en la vista 3D'});
    await hud.focus();
    await host.keyboard.press('Space');
    await expect(hud).toHaveAttribute('aria-pressed','true');
    await expect(host.locator('#viewRoom')).toHaveCSS('font-size','15px');
    await expect(host.locator('#viewObjective b')).toHaveText('Pistas registradas: 0 de 3');
    await expect(host.locator('#viewObjective small')).toHaveText('Acompañá al Ocultista');
    await expect(host.locator('#viewObjective')).toHaveCSS('font-size','15px');
    await expect.poll(()=>host.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await host.locator('#stage').focus();
    await host.locator('#stage').screenshot({path:info.outputPath('abbey-coop-first-person-small.png')});
    await host.setViewportSize({width:1024,height:760});
    await host.keyboard.down('ArrowLeft');
    try{await expect.poll(async()=>Number(await canvas.getAttribute('data-yaw'))).toBeGreaterThan(.6);}
    finally{await host.keyboard.up('ArrowLeft');}
    const before=Number(await canvas.getAttribute('data-x'));
    await host.keyboard.down('w');
    try{await expect.poll(async()=>Number(await canvas.getAttribute('data-x'))).toBeLessThan(before-.26);}
    finally{await host.keyboard.up('w');}
    const alternate=host.getByLabel('Controles de teclado');
    await alternate.selectOption('arrows');
    await expect(host.locator('#cameraHelp')).toContainText('Movete con las flechas y mirá con WASD');
    await expect(host.locator('#guideMove')).toHaveText('las flechas');
    await host.locator('#stage').focus();
    const yaw=Number(await canvas.getAttribute('data-yaw'));
    await host.keyboard.down('d');
    try{await expect.poll(async()=>Number(await canvas.getAttribute('data-yaw'))).toBeLessThan(yaw-.25);}
    finally{await host.keyboard.up('d');}
    await alternate.selectOption('classic');
    await expect(host.locator('#cameraHelp')).toContainText('Movete con WASD');
    const key='vade-retro-private-room-v3';
    const roomBeforeLoss=await host.evaluate(k=>sessionStorage.getItem(k),key);
    // Chromium's real WebGL context lifecycle, not a DOM-only synthetic event.
    await canvas.evaluate(el=>{
      const gl=el.getContext('webgl2'),extension=gl.getExtension('WEBGL_lose_context');
      if(!extension)throw Error('WEBGL_lose_context missing in this test environment');
      el.testContext=extension;extension.loseContext();
    });
    await expect(host.locator('#renderStatus')).toContainText('La sala sigue');
    await expect(canvas).toHaveAttribute('data-rendered','false');
    await expect(host.getByRole('button',{name:'Volver al plano',exact:true})).toBeDisabled();
    const statusWhileLost=await host.locator('#status').textContent();
    await expect.poll(()=>host.locator('#status').textContent()).not.toBe(statusWhileLost);
    await canvas.evaluate(el=>el.testContext.restoreContext());
    await expect(host.locator('#renderStatus')).toContainText('Vista 3D recuperada');
    await expect(canvas).toHaveAttribute('data-rendered','true');
    await expect(canvas).toHaveAttribute('data-view','first-person');
    expect(await host.evaluate(k=>sessionStorage.getItem(k),key)).toBe(roomBeforeLoss);
    await host.getByRole('button',{name:'Volver al plano',exact:true}).click();
    await expect(canvas).toHaveAttribute('data-view','overview');
    await host.getByRole('button',{name:'Detener medición'}).click();
    const downloadWaiting=host.waitForEvent('download');
    await host.getByRole('button',{name:'Descargar informe local'}).click();
    const reportText=await readFile(await (await downloadWaiting).path(),'utf8');
    const report=JSON.parse(reportText);
    expect(report.map).toBe('abbey');
    expect(report.role).toBe('priest');
    expect(report.recording).toBe(false);
    expect(reportText).not.toContain(code);
    expect(reportText).not.toMatch(/token|transcri|audio|username/i);
    expect(report.localConnection.snapshots).toBeGreaterThan(0);
    expect(report.firstPersonRender.intervalMs.samples).toBeGreaterThan(0);
    await host.getByRole('button',{name:'Efectos: apagados'}).click();
    await expect(host.getByRole('button',{name:'Efectos: activos'})).toHaveAttribute('aria-pressed','true');
    expect(pageErrors).toEqual([]);
  }finally{await Promise.all(contexts.map(c=>c.close()));await server.close();}
});

test('a stale room build asks to reload instead of starting with incompatible state',async({page})=>{
 const {VERSION}=await import('../public/holy-order/coop/protocol.mjs');
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.routeWebSocket(/\/holy-order\/coop\/socket$/,ws=>ws.onMessage(raw=>{
  const msg=JSON.parse(raw.toString());
  if(msg.type==='create')ws.send(JSON.stringify({v:VERSION,type:'welcome',token:'fixture-that-must-not-be-stored',id:'old',state:{build:'retired'}}));
 }));
 await page.goto('/holy-order/coop/');
 await page.locator('#name').fill('Prueba de versión');
 await page.getByRole('button',{name:'Crear sala'}).click();
 await expect(page.locator('#notice')).toContainText('Recargá esta página');
 await expect(page.locator('#joined')).toBeHidden();
 expect(await page.evaluate(()=>sessionStorage.getItem('vade-retro-private-room-v3'))).toBe(null);
 expect(errors).toEqual([]);
});

test('a local maintenance restart resets the lobby without presenting the old room as recoverable',async({page})=>{
 const before=await launch({port:0});let after;
 const key='vade-retro-private-room-v3',errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:'+before.port+'/holy-order/coop/');
  await page.locator('#name').fill('Prueba de mantenimiento');
  await page.getByRole('button',{name:'Crear sala'}).click();
  await expect(page.locator('#joined')).toBeVisible();
  const old=await page.evaluate(k=>JSON.parse(sessionStorage.getItem(k)),key);
  expect(old.token).toBeTruthy();
  await before.close();
  await expect(page.locator('#notice')).toContainText('La partida no se guarda');
  await expect(page.locator('#joined')).toBeHidden();
  expect(await page.evaluate(k=>sessionStorage.getItem(k),key)).toBeNull();
  after=await launch({port:before.port});
  await page.getByRole('button',{name:'Crear sala'}).click();
  await expect(page.locator('#joined')).toBeVisible();
  expect((await page.evaluate(k=>JSON.parse(sessionStorage.getItem(k)),key)).token).not.toBe(old.token);
  expect(errors).toEqual([]);
 }finally{await before.close();await after?.close();}
});

test('large HUD preference is private to this browser and persists when reloading',async({page})=>{
 await page.goto('/holy-order/coop/');
 const hud=page.getByRole('button',{name:'Texto grande en la vista 3D'});
 await expect(hud).toHaveAttribute('aria-pressed','false');
 await hud.focus();await page.keyboard.press('Space');
 await expect(hud).toHaveAttribute('aria-pressed','true');
 await page.reload();
 await expect(hud).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#stage')).toHaveAttribute('data-large-hud','true');
 await hud.click();
 await expect(page.locator('#stage')).toHaveAttribute('data-large-hud','false');
});

test('without WebGL the private lobby still works and the hidden HUD markers survive',async({page})=>{
 const server=await launch({port:0}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.addInitScript(()=>{
   const native=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){
    return /^webgl/.test(type)?null:native.call(this,type,...args);
   };
  });
  await page.goto('http://127.0.0.1:'+server.port+'/holy-order/coop/');
  await expect(page.getByText(/WebGL2 no disponible/)).toBeVisible();
  await expect(page.locator('#hudSize')).toBeHidden();
  await page.locator('#name').fill('Sin WebGL');
  await page.getByRole('button',{name:'Crear sala'}).click();
  await expect(page.locator('#joined')).toBeVisible();
  await expect(page.locator('#stage #viewRoom')).toHaveCount(1);
  await page.getByRole('button',{name:'Estoy listo'}).click();
  await expect(page.getByRole('button',{name:'Cancelar listo'})).toBeVisible();
  expect(errors).toEqual([]);
 }finally{await server.close();}
});

test('connection hint distinguishes delayed probes, missing probes, and recovery without leaving the room',async({page})=>{
 const server=await launch({port:0});
 const origin='http://127.0.0.1:'+server.port,timers=new Set();
 let profile='delayed';
 try{
  await page.routeWebSocket('ws://127.0.0.1:'+server.port+'/holy-order/coop/socket',client=>{
   const local=client.connectToServer();
   local.onMessage(raw=>{
    const {type}=JSON.parse(raw.toString());
    if(type!=='pong'||profile==='normal'){client.send(raw);return;}
    if(profile==='silent')return;
    const timer=setTimeout(()=>{timers.delete(timer);client.send(raw);},205);
    timers.add(timer);
   });
  });
  await page.goto(origin+'/holy-order/coop/');
  await page.locator('#name').fill('Prueba de conexión');
  await page.getByRole('button',{name:'Crear sala'}).click();
  await expect(page.locator('#roomCode')).toHaveText(/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
  const room=await page.locator('#roomCode').textContent();
  const hint=page.locator('#linkHealth');
  await expect(hint).toContainText('Respuesta lenta',{timeout:9000});
  profile='silent';
  await expect(hint).toContainText('no responde',{timeout:10000});
  await expect(page.locator('#ping')).toBeEmpty();
  await expect(page.locator('#connection')).toContainText('Conectado');
  await expect(page.locator('#roomCode')).toHaveText(room);
  profile='normal';
  await expect(hint).toHaveAttribute('data-state','good',{timeout:9000});
  await expect(hint).toBeEmpty();
  await expect(page.locator('#roomCode')).toHaveText(room);
 }finally{for(const timer of timers)clearTimeout(timer);await page.close();await server.close();}
});

test('lighter resolution shrinks the real drawing buffer and preserves the viewport, room and preference',async({page})=>{
 const server=await launch({port:0});
 try{
  await page.setViewportSize({width:1000,height:680});
  await page.goto('http://127.0.0.1:'+server.port+'/holy-order/coop/');
  const canvas=page.locator('#stage canvas'),quality=page.getByLabel('Resolución 3D');
  await expect(canvas).toHaveAttribute('data-rendered','true');
  await page.locator('#name').fill('Prueba de resolución');
  await page.getByRole('button',{name:'Crear sala'}).click();
  await expect(page.locator('#roomCode')).toHaveText(/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/);
  const code=await page.locator('#roomCode').textContent();
  const sizes=()=>canvas.evaluate(el=>({
   width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,
   pixels:el.width*el.height
  }));
  const full=await sizes();
  await quality.selectOption('lite');
  const low=await sizes();
  expect(low.width).toBe(full.width);expect(low.height).toBe(full.height);
  expect(low.pixels/full.pixels).toBeGreaterThan(.46);
  expect(low.pixels/full.pixels).toBeLessThan(.52);
  await expect(page.locator('#roomCode')).toHaveText(code);
  await page.reload();
  await expect(quality).toHaveValue('lite');
  await expect(page.locator('#roomCode')).toHaveText(code);
  expect(await sizes()).toEqual(low);
  await quality.selectOption('standard');
  expect(await sizes()).toEqual(full);
 }finally{await server.close();}
});
