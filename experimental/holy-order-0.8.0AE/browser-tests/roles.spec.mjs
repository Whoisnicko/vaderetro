import {test,expect} from '@playwright/test';
test('four class benches can be exercised with visible feedback',async({page},info)=>{
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.goto('/holy-order/roles/');
  const btn=name=>page.getByRole('button',{name,exact:true}),metrics=page.locator('#metrics');
  await expect(page.getByRole('heading',{name:'Sacerdote'})).toBeVisible();
  await btn('Empezar ritual de ensayo').click();await btn('Aceptar ensayo').click();
  await expect(metrics).toContainText('Repelida');
  await btn('Inquisidor').click();await btn('Disparar al devorador').click();
  await expect(metrics).toContainText('34 HP');
  await btn('Recargar').click();
  await expect(metrics).toContainText('Cargada',{timeout:6500});
  await btn('Ocultista').click();await btn('Examinar inscripción').click();
  await expect(page.locator('#journal li')).toHaveCount(3);
  await page.locator('#symbol1').selectOption('Llave');await page.locator('#symbol2').selectOption('Vela');await page.locator('#symbol3').selectOption('Luna');
  await btn('Confirmar combinación').click();await expect(page.locator('#feedback')).toHaveText('Atril resuelto.');
  await btn('Monja').click();await btn('Curar al sacerdote').click();
  await expect(metrics).toContainText('93 HP');
  await btn('Simular caída del sacerdote').click();await btn('Rescatar al sacerdote').click();
  await expect(metrics).toContainText('35 HP',{timeout:7500});
  await page.screenshot({path:info.outputPath('roles-practice.png')});
  expect(errors).toEqual([]);
});

test('class bench opens independently with no connections',async({page})=>{
  const {pathToFileURL}=await import('node:url');
  const {resolve}=await import('node:path');
  const seen=[];
  page.on('request',req=>{if(/^https?:/.test(req.url()))seen.push(req.url());});
  await page.goto(pathToFileURL(resolve('dist/VADE_RETRO_0.8.0B_Banco_de_clases.html')).href);
  await expect(page.getByRole('heading',{name:'Sacerdote'})).toBeVisible();
  await page.getByRole('button',{name:'Ocultista',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Ocultista'})).toBeVisible();
  expect(seen).toEqual([]);
});
