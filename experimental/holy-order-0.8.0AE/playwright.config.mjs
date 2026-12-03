import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./browser-tests',workers:1,timeout:55_000,
 use:{baseURL:'http://127.0.0.1:8912',viewport:{width:1366,height:768},launchOptions:{
   ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
   args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader',...(process.env.VADERETRO_TEST_VOICE==='1'?['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']:[])]
 }},
 webServer:{command:'node scripts/serve.mjs',url:'http://127.0.0.1:8912/holy-order/',timeout:8000}
});
