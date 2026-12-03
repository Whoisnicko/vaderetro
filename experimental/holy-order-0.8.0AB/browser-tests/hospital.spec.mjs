import {test,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

test('private Hospital opens offline, renders the entrance and moves toward the ward',async({page},info)=>{
 const requests=[],errors=[];
 page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=undefined;});
 await page.goto(pathToFileURL(resolve('dist/VADE_RETRO_P1_Prototipo_Hospital.html')).href);
 const stage=page.locator('#world canvas');
 await expect(stage).toHaveAttribute('data-ready','true',{timeout:12000});
 await expect(page.getByText('No incluye enemigos, partida cooperativa ni reconocimiento de voz.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Entrar al hospital'}).click();
 await expect(page.locator('#zone')).toContainText('Entrada y extracción');
 await expect(page.locator('#route')).toContainText('Sala común');
 await page.keyboard.down('w');
 try{await expect.poll(async()=>Number(await stage.getAttribute('data-z')),{timeout:10000}).toBeLessThan(13);}
 finally{await page.keyboard.up('w');}
 await expect(stage).toHaveAttribute('data-phase','investigation');
 await expect(page.getByLabel('Clase de ensayo')).toHaveValue('occultist');
 await page.screenshot({path:info.outputPath('hospital-entrance.png')});
 expect(requests).toEqual([]);expect(errors).toEqual([]);
});

test('only the opted-in private Hospital server offers a cooperative Hospital room',async({browser},info)=>{
 const {launch}=await import('../src/coop/server.mjs');
 const base=await launch({port:0}),experiment=await launch({port:0,hospitalEnabled:true});
 const contexts=[];
 const page=async(server,query='')=>{
   const ctx=await browser.newContext({viewport:{width:1060,height:760}});
   contexts.push(ctx);const p=await ctx.newPage();
   await p.goto('http://127.0.0.1:'+server.port+'/holy-order/coop/'+query);return p;
 };
 try{
   const normal=await page(base,'?experimental=hospital');
   const withoutQuery=await page(experiment);
   for(const p of [normal,withoutQuery]){
     await expect(p.getByRole('button',{name:'Crear sala'})).toBeEnabled();
     await expect(p.locator('#mapChoice option')).toHaveCount(2);
   }
   const players=[];
   for(const role of ['priest','inquisitor','occultist','nun']){
     const p=await page(experiment,players.length?'':'?experimental=hospital');const errors=[];
     p.on('pageerror',e=>errors.push(e.message));players.push({p,errors});
     await p.locator('#name').fill(role);await p.locator('#role').selectOption(role);
   }
   const host=players[0].p;
   await expect(host.locator('#mapChoice')).toHaveValue('hospital');
   await host.getByRole('button',{name:'Crear sala'}).click();
   await expect(host.locator('#roomCode')).toHaveText(/^[A-Z2-9]{8}$/);
   const code=await host.locator('#roomCode').textContent();
   for(const {p} of players.slice(1)){
     await p.locator('#code').fill(code);
     await p.getByRole('button',{name:'Unirme a una sala'}).click();
     await expect(p.locator('#roomCode')).toHaveText(code);
   }
   for(const {p} of players)await p.getByRole('button',{name:'Estoy listo'}).click();
   await host.getByRole('button',{name:'Iniciar recorrido'}).click();
   for(const {p} of players){
     await expect(p.locator('#hospitalPanel')).toBeVisible();
     await expect(p.locator('.hospital-stage')).toContainText('Entrada y extracción');
     await expect(p.locator('#stage canvas')).toHaveAttribute('data-map','hospital');
   }
   await host.getByRole('button',{name:'Primera persona',exact:true}).click();
   await expect(host.locator('#stage canvas')).toHaveAttribute('data-view','first-person');
   await host.locator('#stage').screenshot({path:info.outputPath('hospital-coop-first-person.png')});
   expect(players.flatMap(({errors})=>errors)).toEqual([]);
 }finally{
   await Promise.all(contexts.map(c=>c.close()));await Promise.all([base.close(),experiment.close()]);
 }
});
