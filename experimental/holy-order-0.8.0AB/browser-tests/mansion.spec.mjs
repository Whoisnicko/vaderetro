import {test,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
test('Mansion preview is offline and the player can leave the entrance',async({page},info)=>{
 const requests=[],errors=[];
 page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=undefined;});
 await page.goto(pathToFileURL(resolve('dist/VADE_RETRO_P1_Prototipo_Mansion.html')).href);
 const stage=page.locator('#world canvas');
 await expect(stage).toHaveAttribute('data-ready','true',{timeout:12000});
 await page.getByRole('button',{name:'Entrar a la mansión'}).click();
 await expect(page.locator('#zone')).toContainText('Vestíbulo');
 await expect(page.locator('#doorNotice')).toContainText('Atajo oeste abierto');
 await page.keyboard.down('w');
 try{await expect.poll(async()=>Number(await stage.getAttribute('data-z')),{timeout:10000}).toBeLessThan(11.2);}
 finally{await page.keyboard.up('w');}
 await expect(stage).toHaveAttribute('data-phase','investigation');
 await page.screenshot({path:info.outputPath('mansion-entrance.png')});
 expect(requests).toEqual([]);expect(errors).toEqual([]);
});

test('Mansion experimental room renders the family journal and first-person entrance',async({browser},info)=>{
 const {launch}=await import('../src/coop/server.mjs'),{once}=await import('node:events');
 const {default:WebSocket}=await import('ws'),{VERSION}=await import('../public/holy-order/coop/protocol.mjs');
 const server=await launch({port:0,mansionEnabled:true}),origin='http://127.0.0.1:'+server.port;
 const ctx=await browser.newContext({viewport:{width:1160,height:760}}),others=[],errors=[];
 try{
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/holy-order/coop/');
  await expect(page.getByRole('button',{name:'Crear sala'})).toBeEnabled();
  await expect(page.locator('#mapChoice option')).toHaveCount(2);
  await page.goto(origin+'/holy-order/coop/?experimental=mansion');
  await expect(page.locator('#mapChoice')).toHaveValue('mansion');
  await page.locator('#name').fill('Guía de mansión');
  await page.getByRole('button',{name:'Crear sala'}).click();
  await expect(page.locator('#roomCode')).toHaveText(/^[A-Z2-9]{8}$/);
  const code=await page.locator('#roomCode').textContent();
  for(const role of ['inquisitor','occultist','nun']){
   const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/holy-order/coop/socket',{origin});
   others.push(ws);await once(ws,'open');const response=once(ws,'message');
   ws.send(JSON.stringify({v:VERSION,type:'join',code,role,name:role}));
   expect(JSON.parse((await response)[0].toString()).type).toBe('welcome');
   ws.send(JSON.stringify({v:VERSION,type:'ready',ready:true}));
  }
  await page.getByRole('button',{name:'Estoy listo'}).click();
  await page.getByRole('button',{name:'Iniciar recorrido'}).click();
  await expect(page.locator('.mansion-stage')).toContainText('Vestíbulo');
  await page.getByRole('button',{name:'Primera persona',exact:true}).click();
  await expect(page.locator('#stage canvas')).toHaveAttribute('data-view','first-person');
  await page.locator('#stage').screenshot({path:info.outputPath('mansion-coop-entrance.png')});
  expect(errors).toEqual([]);
 }finally{
  for(const ws of others)ws.close();await ctx.close();await server.close();
 }
});
