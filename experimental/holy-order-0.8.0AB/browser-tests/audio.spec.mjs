import {test,expect} from '@playwright/test';
test('procedural Abbey cues render to a finite stereo signal with directional panning',async({page})=>{
 await page.goto('/holy-order/');
 const cues=await page.evaluate(async()=>{
  const {renderCue}=await import('/holy-order/coop/sound.mjs');
  const result=[];
  for(const kind of ['devourer','apparition','shoot','repel','treat','reload','bell']){
   const ctx=new OfflineAudioContext(2,48000,48000),bus=ctx.createGain(),noise=ctx.createBuffer(1,48000,48000);
   const input=noise.getChannelData(0);
   for(let i=0;i<input.length;i++)input[i]=Math.sin(i*.77)*Math.cos(i*.381);
   bus.connect(ctx.destination);
   renderCue(ctx,bus,{kind,pan:.65,gain:.8},noise);
   const out=await ctx.startRendering(),measure=(n)=>{let peak=0,energy=0,finite=true;for(const s of out.getChannelData(n)){finite&&=Number.isFinite(s);peak=Math.max(peak,Math.abs(s));energy+=s*s;}return {peak,energy,finite};};
   const [a,b]=[measure(0),measure(1)];result.push({kind,finite:a.finite&&b.finite,ratio:b.energy/a.energy,peak:Math.max(a.peak,b.peak)});
  }
  return result;
 });
 for(const cue of cues){
   expect(cue.finite,cue.kind).toBe(true);
   expect(cue.peak,cue.kind).toBeGreaterThan(.03);
   expect(cue.peak,cue.kind).toBeLessThan(.4);
   expect(cue.ratio,cue.kind).toBeGreaterThan(1.8);
 }
});

test('game audio has independent ambient and alert gains and voice ducking lowers each',async({page})=>{
 await page.goto('/holy-order/');
 const results=await page.evaluate(async()=>{
  const {createSoundMix}=await import('/holy-order/coop/sound.mjs');
  const measure=async (ambient,effects,ducked=false,enabled=true)=>{
   const ctx=new OfflineAudioContext(2,12000,48000),mix=createSoundMix(ctx);
   for(const [channel,pan] of [['ambient',-1],['effects',1]]){
    const osc=ctx.createOscillator(),level=ctx.createGain(),position=ctx.createStereoPanner();
    level.gain.value=.1;position.pan.value=pan;
    osc.connect(level).connect(position).connect(mix[channel]);osc.start(0);
   }
   mix.apply({enabled,ducked,levels:{ambient,effects}},false);
   const out=await ctx.startRendering();
   return [0,1].map(i=>Math.sqrt(out.getChannelData(i).reduce((s,v)=>s+v*v,0)/out.length));
  };
  return {both:await measure(1,1),effects:await measure(0,1),ambient:await measure(1,0),voice:await measure(1,1,true),off:await measure(1,1,false,false)};
 });
 expect(results.both[0]).toBeGreaterThan(.02);
 expect(results.both[1]).toBeGreaterThan(.02);
 expect(results.effects[0]).toBeLessThan(1e-6);
 expect(results.effects[1]).toBeCloseTo(results.both[1],5);
 expect(results.ambient[0]).toBeCloseTo(results.both[0],5);
 expect(results.ambient[1]).toBeLessThan(1e-6);
 expect(results.voice[0]/results.both[0]).toBeCloseTo(.16,2);
 expect(results.voice[1]/results.both[1]).toBeCloseTo(.38,2);
 expect(results.off).toEqual([0,0]);
});

test('game audio sliders persist without starting audio or requesting microphone permission',async({page})=>{
 await page.goto('/holy-order/coop/');
 const audio=page.locator('#audioMix');
 await audio.locator('summary').click();
 const ambient=page.getByRole('slider',{name:'Ambiente'}),effects=page.getByRole('slider',{name:'Efectos y avisos'});
 await ambient.focus();await page.keyboard.press('Home');
 await effects.focus();await page.keyboard.press('ArrowLeft');
 await expect(ambient).toHaveValue('0');await expect(effects).toHaveValue('95');
 await expect(page.getByRole('button',{name:'Efectos: apagados'})).toHaveAttribute('aria-pressed','false');
 await page.reload();await audio.locator('summary').click();
 await expect(ambient).toHaveValue('0');await expect(effects).toHaveValue('95');
 await expect(page.getByRole('button',{name:'Efectos: apagados'})).toHaveAttribute('aria-pressed','false');
});
