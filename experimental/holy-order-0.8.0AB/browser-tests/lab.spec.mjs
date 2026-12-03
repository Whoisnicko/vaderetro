import {test,expect} from '@playwright/test';
test('legacy and independent WebGL2 entrypoints; visible keyboard movement, door, stairs and overview',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const legacy=await page.goto('/');
  expect(legacy.ok()).toBe(true);
  expect((await legacy.text())).toContain('0.7.2');
  await page.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=undefined;});
  await page.goto('/holy-order/');
  const canvas=page.locator('#world canvas');
  await expect(canvas).toHaveAttribute('data-ready','true');
  await expect(page.getByRole('heading',{name:'El coro de piedra'})).toBeVisible();
  await page.getByRole('button',{name:'Entrar al laboratorio'}).click();
  await expect(page.locator('#menu')).toBeHidden();
  const state=()=>canvas.evaluate(el=>({...el.dataset}));
  const drive=async(key,condition)=>{
    await page.keyboard.down(key);
    try{await expect.poll(state,{timeout:11000,intervals:[45]}).toEqual(expect.objectContaining(condition));}
    finally{await page.keyboard.up(key);}
  };
  const threshold=async(key,axis,predicate)=>{
    await page.keyboard.down(key);
    try{await expect.poll(async()=>predicate(+(await state())[axis]),{timeout:12000,intervals:[55]}).toBe(true);}
    catch(err){throw new Error(`Movimiento ${key}: ${JSON.stringify(await state())}`,{cause:err});}
    finally{await page.keyboard.up(key);}
  };
  await page.keyboard.press('e');
  await expect(canvas).toHaveAttribute('data-door','open');
  await expect(canvas).toHaveAttribute('data-route','true');
  await threshold('w','z',z=>z<5.22);
  await threshold('a','x',x=>x<.9);
  await threshold('s','z',z=>z>5.34);
  await threshold('a','x',x=>x<-2.72);
  await drive('w',{area:'landing'});
  // Center on the landing before taking the upper flight.
  if(+(await state()).z>.04)await threshold('w','z',z=>z<.04);
  await drive('d',{area:'choir'});
  await expect(canvas).toHaveAttribute('data-y','3.600');
  await page.screenshot({path:info.outputPath('choir.png')});
  const metrics=await state(); console.log('WebGL2 smoke metrics:',metrics.drawCalls,'draw calls;',await page.locator('#metric').textContent());
  expect(Number(metrics.drawCalls)).toBeGreaterThan(10);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Vista general'}).click();
  await expect(page.getByRole('button',{name:'Vista general'})).toHaveAttribute('aria-pressed','true');
  await page.screenshot({path:info.outputPath('overview.png')});
  expect(errors).toEqual([]);
});

test('single-file delivery opens without server or internet',async({page})=>{
  const {pathToFileURL}=await import('node:url');
  const {resolve}=await import('node:path');
  const network=[];
  page.on('request',r=>{if(r.url().startsWith('http:')||r.url().startsWith('https:'))network.push(r.url());});
  await page.goto(pathToFileURL(resolve('dist/VADE_RETRO_0.8.0A_Laboratorio.html')).href);
  await expect(page.locator('#world canvas')).toHaveAttribute('data-ready','true');
  await expect(page.getByRole('button',{name:'Entrar al laboratorio'})).toBeEnabled();
  expect(network).toEqual([]);
});
