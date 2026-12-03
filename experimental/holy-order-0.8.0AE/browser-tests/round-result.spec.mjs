import {test,expect} from '@playwright/test';
import {launch} from '../src/coop/server.mjs';
import {makeRooms} from '../src/coop/room.mjs';
import {ROLES} from '../public/holy-order/coop/protocol.mjs';

test('four real clients see a timed-out Abbey round and can return to the lobby locally',async({browser})=>{
  const server=await launch({port:0,rooms:makeRooms({maxGameMs:2500})});
  const url='http://127.0.0.1:'+server.port+'/holy-order/coop/',contexts=[];
  try{
    const pages=await Promise.all(ROLES.map(async role=>{
      const context=await browser.newContext({viewport:{width:850,height:650}});contexts.push(context);
      const page=await context.newPage();await page.goto(url);
      await page.locator('#role').selectOption(role);
      await page.locator('#name').fill('Prueba '+role);
      return page;
    }));
    const [host,...guests]=pages;
    await host.locator('#mapChoice').selectOption('abbey');
    await host.getByRole('button',{name:'Crear sala'}).click();
    const codeField=host.locator('#roomCode');
    await expect(codeField).toHaveText(/^[A-Z0-9]{8}$/);
    const code=await codeField.textContent();
    await Promise.all(guests.map(async page=>{
      await page.locator('#code').fill(code);
      await page.getByRole('button',{name:'Unirme a una sala'}).click();
      await expect(page.locator('#roomCode')).toHaveText(code);
    }));
    await Promise.all(pages.map(page=>page.getByRole('button',{name:'Estoy listo'}).click()));
    await expect(host.locator('#roundResult')).toBeHidden();
    await host.getByRole('button',{name:'Iniciar recorrido'}).click();
    await host.getByRole('button',{name:'Primera persona',exact:true}).click();
    await expect(host.locator('#stage')).toBeFocused();
    for(const page of pages){
      const result=page.getByRole('region',{name:'Se agotó el tiempo'});
      await expect(result).toBeVisible();
      await expect(result).toContainText(/Abadía del Silencio · 0 min 0[2-9] s/);
      await expect(result).toContainText('Sellos confirmados: 0 de 3');
      await expect(result).not.toContainText('Prueba');
      await expect(result).not.toContainText(code);
      await expect(page.locator('#abbeyObjective')).toBeHidden();
      await expect(page.locator('#roundAnnounce')).toHaveText('Partida terminada. Se agotó el tiempo.');
      await expect(page.getByRole('button',{name:'Primera persona',exact:true})).toBeHidden();
    }
    await expect(host.getByRole('region',{name:'Se agotó el tiempo'})).toBeInViewport();
    await host.setViewportSize({width:360,height:700});
    await expect.poll(()=>host.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await host.getByRole('button',{name:'Volver al vestíbulo'}).click();
    await expect(host.getByRole('button',{name:'Crear sala'})).toBeEnabled();
    await expect(host.locator('#name')).toBeFocused();
    await expect(host.locator('#roundResult')).toBeHidden();
    await host.getByRole('button',{name:'Crear sala'}).click();
    await expect(host.locator('#roomCode')).not.toHaveText(code);
    await expect(host.locator('#roundResult')).toBeHidden();
  }finally{
    await Promise.all(contexts.map(c=>c.close()));await server.close();
  }
});
