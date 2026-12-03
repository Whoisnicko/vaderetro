import {test,expect} from '@playwright/test';
import {launch} from '../src/coop/server.mjs';
import {ROLES} from '../public/holy-order/coop/protocol.mjs';

test('cooperative first-person mouse controls change real camera pitch and stay local',async({browser})=>{
  const server=await launch({port:0});
  const url='http://127.0.0.1:'+server.port+'/holy-order/coop/',contexts=[];
  try{
    const pages=await Promise.all(ROLES.map(async role=>{
      const context=await browser.newContext({viewport:{width:950,height:680}});contexts.push(context);
      const page=await context.newPage();await page.goto(url);
      await page.locator('#role').selectOption(role);
      await page.locator('#name').fill('Cámara '+role);
      return page;
    }));
    const [host,...guests]=pages;
    const mouse=host.locator('#mousePrefs');
    await mouse.locator('summary').click();
    const slider=host.getByRole('slider',{name:'Sensibilidad del mouse'});
    const invert=host.getByRole('checkbox',{name:'Invertir mirada vertical'});
    await expect(slider).toHaveValue('100');
    await expect(invert).not.toBeChecked();
    await host.locator('#mapChoice').selectOption('abbey');
    await host.getByRole('button',{name:'Crear sala'}).click();
    await expect(host.locator('#roomCode')).toHaveText(/^[A-Z0-9]{8}$/);
    const code=await host.locator('#roomCode').textContent();
    await Promise.all(guests.map(async page=>{
      await page.locator('#code').fill(code);
      await page.getByRole('button',{name:'Unirme a una sala'}).click();
      await page.getByRole('button',{name:'Estoy listo'}).click();
    }));
    await host.getByRole('button',{name:'Estoy listo'}).click();
    await host.getByRole('button',{name:'Iniciar recorrido'}).click();
    await host.getByRole('button',{name:'Primera persona',exact:true}).click();
    const canvas=host.locator('#stage canvas');
    await expect(canvas).toHaveAttribute('data-view','first-person');
    // Keep real pointer capture, but isolate the injected measurement from
    // native mousemove events queued by Chromium while clicking the canvas.
    await host.evaluate(()=>document.addEventListener('mousemove',event=>{
      if(event.isTrusted)event.stopImmediatePropagation();
    },true));
    async function lock(){
      await canvas.click();
      await expect.poll(()=>canvas.evaluate(el=>el.ownerDocument.pointerLockElement===el)).toBe(true);
    }
    async function motion(y){
      await canvas.evaluate((el,y)=>el.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:0,movementY:y})),y);
    }
    const pitch=async()=>Number(await canvas.getAttribute('data-pitch'));
    await lock();
    const start=await pitch();
    await motion(100);
    await expect.poll(pitch).toBeCloseTo(start-.24,2);
    await host.evaluate(()=>document.exitPointerLock());
    await expect.poll(()=>host.evaluate(()=>document.pointerLockElement===null)).toBe(true);
    await slider.press('End');
    await invert.check();
    await expect(host.locator('#mousePercent')).toHaveText('200%');
    await expect(slider).toHaveAttribute('aria-valuetext','200 por ciento');
    await host.getByRole('button',{name:'Volver al plano',exact:true}).click();
    await host.getByRole('button',{name:'Primera persona',exact:true}).click();
    await lock();
    const before=await pitch();
    await motion(100);
    await expect.poll(pitch).toBeCloseTo(before+.48,2);
    await host.evaluate(()=>document.exitPointerLock());
    await expect.poll(()=>host.evaluate(()=>document.pointerLockElement===null)).toBe(true);
    await guests[0].locator('#mousePrefs summary').click();
    await expect(guests[0].getByRole('slider',{name:'Sensibilidad del mouse'})).toHaveValue('100');
    await expect(guests[0].getByRole('checkbox',{name:'Invertir mirada vertical'})).not.toBeChecked();
    await host.reload();
    await host.locator('#mousePrefs summary').click();
    await expect(slider).toHaveValue('200');
    await expect(invert).toBeChecked();
    await host.getByRole('button',{name:'Restablecer mouse'}).click();
    await expect(slider).toHaveValue('100');
    await expect(invert).not.toBeChecked();
  }finally{
    await Promise.all(contexts.map(c=>c.close()));await server.close();
  }
});
