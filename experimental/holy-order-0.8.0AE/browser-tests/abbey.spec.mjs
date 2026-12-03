import {test,expect} from '@playwright/test';
test('abbey 3D overview shows that the crypt requires the puzzle; first person crosses the atrium',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/holy-order/abbey/');
 await expect(page.locator('#stage canvas')).toHaveAttribute('data-floor','ground');
 await expect(page.locator('#facts')).toContainText('18 espacios · 3 plantas · 4 conexiones verticales');
 await page.getByRole('button',{name:'Cripta',exact:true}).click();
 await page.getByRole('button',{name:'Cámara de reliquia',exact:true}).click();
 await expect(page.locator('#route')).toContainText('Sin ruta');
 await page.getByLabel('Simular puzle resuelto').check();
 await expect(page.locator('#route')).toContainText('Sacristía');
 await page.screenshot({path:info.outputPath('abbey-crypt.png')});
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=undefined;});
 await page.getByRole('link',{name:'Entrar al recorrido en primera persona'}).click();
 const canvas=page.locator('#world canvas');
 await expect(canvas).toHaveAttribute('data-ready','true',{timeout:12000});
 const exposure=page.getByRole('button',{name:/Visibilidad:/});
 await exposure.click();
 await expect(exposure).toHaveAttribute('aria-pressed','true');
 await exposure.click();
 await page.getByRole('button',{name:'Entrar al recorrido'}).click();
 await expect(page.locator('#menu')).toBeHidden();
 await page.keyboard.down('w');
 try{await expect.poll(async()=>Number(await canvas.getAttribute('data-z')),{timeout:12000}).toBeLessThan(11.5);}
 finally{await page.keyboard.up('w');}
 await expect(canvas).toHaveAttribute('data-phase','investigation');
 await page.screenshot({path:info.outputPath('abbey-first-person.png')});
 expect(errors).toEqual([]);
});

test('portable abbey build is playable without a server or network',async({page})=>{
 const {pathToFileURL}=await import('node:url');const {resolve}=await import('node:path');
 const requests=[];page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 await page.goto(pathToFileURL(resolve('dist/VADE_RETRO_0.8.0E_Abadia_del_Silencio.html')).href);
 await expect(page.locator('#world canvas')).toHaveAttribute('data-ready','true',{timeout:12000});
 await expect(page.getByRole('button',{name:'Entrar al recorrido'})).toBeEnabled();
 expect(requests).toEqual([]);
});

test('Abbey real scene renders readable atrium signs and a distinct reliquary chamber',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/holy-order/vendor/THREE-LICENSE.txt');
 await page.evaluate(async()=>{
  const [T,{dressAbbey},{compileAbbey}]=await Promise.all([
   import('/holy-order/vendor/three.module.js'),import('/holy-order/abbey/art.mjs'),import('/holy-order/abbey/geometry.mjs'),
  ]);
  document.body.replaceChildren();document.body.style.margin='0';
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1.72,.07,70),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.19;renderer.setSize(1100,640);
  document.body.append(renderer.domElement);
  scene.background=new T.Color(0x151922);scene.fog=new T.FogExp2(0x151922,.042);
  scene.add(new T.HemisphereLight(0xc4d5ff,0x887467,1.95));
  const moon=new T.DirectionalLight(0xbdcaee,.72);moon.position.set(-4,10,7);scene.add(moon);
  const art=dressAbbey(scene,compileAbbey());
  window.captureRoom=(zone)=>{
   const crypt=zone==='crypt';
   const loc=crypt?[18,-2.59,3.63]:[0,1.61,12.85],goal=crypt?[18,-3.6,-2.23]:[0,1.96,7.65];
   cam.position.set(...loc);cam.lookAt(...goal);art.illuminate({x:loc[0],y:loc[1]-1.61,z:loc[2]},900,1);
   renderer.render(scene,cam);
   return {signs:art.landmarks.signs,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles};
  };
 });
 const score=await page.evaluate(()=>window.captureRoom('atrium'));
 expect(score.signs).toContainEqual({from:'atrio',to:'claustro'});
 expect(score.draws).toBeGreaterThan(10);
 expect(score.draws).toBeLessThan(100);
 await page.locator('canvas').screenshot({path:info.outputPath('abbey-atrium-landmarks.png')});
 const lower=await page.evaluate(()=>window.captureRoom('crypt'));
 expect(lower.triangles).toBeGreaterThan(1000);
 await page.locator('canvas').screenshot({path:info.outputPath('abbey-reliquary-landmarks.png')});
 expect(errors).toEqual([]);
});
