import {test,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {abbey} from '../public/holy-order/abbey/layout.mjs';
import {compileAbbey} from '../public/holy-order/abbey/geometry.mjs';
import {terminalRoute} from '../public/holy-order/abbey/navigation.mjs';

const world=compileAbbey();
function waypoints(from,to,unlocked=false){
 const route=terminalRoute(abbey,from,to,{orderSolved:unlocked});
 return route.slice(1).flatMap((room,i)=>{
  const prev=route[i],edge=abbey.portals.find(x=>[x.a,x.b].includes(room)&&[x.a,x.b].includes(prev));
  const points=world.routes.get(edge.id);
  return prev===edge.a?points:[...points].reverse();
 });
}
test('offline vertical slice completes from keyboard, then permits defeat and a clean retry',async({page},info)=>{
 test.setTimeout(100_000);
 const seen=[],errors=[];page.on('request',r=>{if(/^https?:/.test(r.url()))seen.push(r.url());});
 page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1024,height:690});
 await page.addInitScript(()=>{
   HTMLCanvasElement.prototype.requestPointerLock=undefined;
   let raf,clock=performance.now();
   window.requestAnimationFrame=fn=>{raf=fn;return 1;};
   window.cycle=n=>{for(let i=0;i<n;i++)raf(clock+=50);};
   // This traversal measures input and mission logic, not GPU throughput.
   // Enable real rendering for the first frame and the evidence screenshots.
   const proto=WebGL2RenderingContext.prototype;
   for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
    const draw=proto[name];
    proto[name]=function(...args){if(!window.fastTraversal)return draw.apply(this,args);};
   }
 });
 await page.goto(pathToFileURL(resolve('dist/VADE_RETRO_0.8.0E_Abadia_del_Silencio.html')).href);
 const scene=page.locator('#world canvas');
 await page.evaluate(()=>window.cycle(2));
 await expect(scene).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:'Entrar al recorrido'}).click();
 async function travel(from,to,unlocked=false){
  await page.evaluate(points=>{
   const scene=document.querySelector('#world canvas');
   const put=(code,down)=>document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));
   window.fastTraversal=true;
   try{
    for(const point of points){
     let arrived=false;
     for(let i=0;i<500;i++){
      const dx=point.x-Number(scene.dataset.x),dz=point.z-Number(scene.dataset.z);
      if(Math.hypot(dx,dz)<.155){arrived=true;break;}
      const controls={'KeyW':dz<-.095,'KeyS':dz>.095,'KeyA':dx<-.095,'KeyD':dx>.095};
      for(const [code,down] of Object.entries(controls))put(code,down);
      window.cycle(1);
     }
     if(!arrived)throw Error('No se alcanzó '+JSON.stringify(point)+' desde '+scene.dataset.area+' '+scene.dataset.x+','+scene.dataset.z);
    }
   }finally{
    for(const code of ['KeyW','KeyS','KeyA','KeyD'])put(code,false);
    window.fastTraversal=false;window.cycle(1);
   }
  },waypoints(from,to,unlocked));
  await expect(scene).toHaveAttribute('data-area',to);
 }
 async function advance(frames=1){await page.evaluate(n=>{window.fastTraversal=n>2;window.cycle(n);window.fastTraversal=false;},frames);}
 async function investigate(){
  await travel('atrio','biblioteca');await page.keyboard.press('e');await advance();
  await travel('biblioteca','scriptorium');await page.keyboard.press('e');await advance();
  await travel('scriptorium','sacristia');await page.keyboard.press('e');await advance();
  await travel('sacristia','biblioteca');await expect(page.locator('#clues li')).toHaveCount(3);
  await page.keyboard.press('e');await expect(page.locator('#puzzle')).toBeVisible();
  const selects=page.locator('#pick select');
  for(const [i,name] of ['Llave','Llama','Campana'].entries())await selects.nth(i).selectOption(name);
  await page.getByRole('button',{name:'Confirmar',exact:true}).click();
  await expect(page.locator('#feedback')).toContainText('El orden no coincide');
  for(const [i,name] of ['Campana','Llama','Llave'].entries())await selects.nth(i).selectOption(name);
  await page.getByRole('button',{name:'Confirmar',exact:true}).click();await advance();
  await expect(scene).toHaveAttribute('data-phase','ritual');
  await travel('biblioteca','ancla',true);
 }
 await investigate();
 await expect(page.locator('#threatStatus')).toContainText('Espacio para repeler');
 await page.keyboard.press('e');await advance();
 await expect(scene).toHaveAttribute('data-seals','0');
 for(let seal=1;seal<=3;seal++){
  await page.keyboard.press('Space');await advance();
  await expect(page.locator('#threatStatus')).toContainText('E para sellar');
  await page.keyboard.press('e');await page.keyboard.press('e');await advance();
  await expect(scene).toHaveAttribute('data-seals',String(seal));
  if(seal<3){await advance(66);await expect(scene).toHaveAttribute('data-encounter','windup');}
 }
 await expect(scene).toHaveAttribute('data-phase','extraction');
 await travel('ancla','atrio',true);await page.keyboard.press('e');await advance();
 await expect(page.locator('#outcomeTitle')).toHaveText('La Orden escapó');
 await page.screenshot({path:info.outputPath('abadia-extraccion.png')});
 await page.getByRole('button',{name:'Volver a jugar'}).click();await advance();
 await expect(scene).toHaveAttribute('data-phase','investigation');
 await expect(scene).toHaveAttribute('data-seals','0');
 await investigate();await advance(222);
 await expect(page.locator('#outcomeTitle')).toHaveText('La abadía te reclamó');
 await page.getByRole('button',{name:'Volver a jugar'}).click();await advance();
 await expect(scene).toHaveAttribute('data-area','atrio');
 await expect(scene).toHaveAttribute('data-resolve','3');
 expect(seen).toEqual([]);expect(errors).toEqual([]);
});
