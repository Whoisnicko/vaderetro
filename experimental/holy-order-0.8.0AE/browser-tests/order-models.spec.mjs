import {test,expect} from '@playwright/test';

test('the Order and both threats render as individually framed procedural figures',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/holy-order/vendor/THREE-LICENSE.txt');
 const measured=await page.evaluate(async()=>{
  const [T,{createOrderModels}]=await Promise.all([
   import('/holy-order/vendor/three.module.js'),import('/holy-order/coop/order-models.mjs'),
  ]);
  document.body.replaceChildren();document.body.style.margin='0';
  const scene=new T.Scene();scene.background=new T.Color(0x15171c);
  const key=new T.DirectionalLight(0xffdfb8,2);key.position.set(-3,5,-7);scene.add(key);
  const rim=new T.DirectionalLight(0xaebee5,1.25);rim.position.set(4,6,6);scene.add(rim);
  scene.add(new T.HemisphereLight(0xccd1de,0x795b4d,1.45));
  const camera=new T.OrthographicCamera(-3.3,3.3,1.2,-1.2,.1,30);
  camera.position.set(0,1.30,-9);camera.lookAt(0,.94,0);
  const {party,phantom,devourer}=createOrderModels(scene);
  const models=[...Object.values(party).map(x=>x.g),phantom,devourer];
  const labels=['Sacerdote','Inquisidor','Ocultista','Monja','Aparición','Devorador'];
  models.forEach((m,i)=>{m.position.x=2.7-i*1.08;m.rotation.y=(i%2?1:-1)*.14;});
  const sizes=models.map(o=>{
    const q=new T.Box3().setFromObject(o),s=q.getSize(new T.Vector3());
    return {height:s.y,width:s.x,depth:s.z};
  });
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(1110,410);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
  document.body.append(renderer.domElement);
  const row=document.createElement('div');row.style='display:flex;width:1090px;justify-content:space-around;font:600 16px Georgia;padding:7px 10px;background:#1c2026;color:#eee0c6';
  for(const label of labels){const a=document.createElement('span');a.textContent=label;row.append(a);}
  document.body.append(row);renderer.render(scene,camera);
  return {sizes,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles};
 });
 expect(measured.sizes).toHaveLength(6);
 expect(measured.sizes.slice(0,4).every(s=>s.height>1.52&&s.height<2.05)).toBe(true);
 expect(measured.sizes[5].width).toBeGreaterThan(measured.sizes[0].width);
 expect(measured.draws).toBeLessThan(80);
 expect(measured.triangles).toBeGreaterThan(5000);
 await page.locator('body').screenshot({path:info.outputPath('order-characters-render.png')});
 expect(errors).toEqual([]);
});

test('portable roster selects each role and turns a model without the network',async({page})=>{
 const {pathToFileURL}=await import('node:url'),{resolve}=await import('node:path');
 const requests=[];page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 await page.goto(pathToFileURL(resolve('dist/VADE_RETRO_0.8.0L_Galeria_Orden.html')).href);
 const canvas=page.locator('#stage canvas');
 await expect(canvas).toHaveAttribute('data-ready','true');
 const names={Sacerdote:'priest',Inquisidor:'inquisitor',Ocultista:'occultist',Monja:'nun','Aparición':'apparition',Devorador:'devourer'};
 for(const [name,id] of Object.entries(names)){
  await page.getByRole('button',{name,exact:true}).click();
  await expect(canvas).toHaveAttribute('data-subject',id);
 }
 await page.getByRole('button',{name:'Girar a la derecha',exact:true}).click();
 await expect(canvas).toHaveAttribute('data-angle','0.40');
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(page.getByRole('button',{name:/Giro automático/})).toBeDisabled();
 await page.waitForTimeout(240);
 await expect(canvas).toHaveAttribute('data-angle','0.40');
 expect(requests).toEqual([]);
});
