export const renderProfiles=Object.freeze({standard:1,lite:.7});
export function normalizeRenderProfile(profile){
  return Object.hasOwn(renderProfiles,profile)?profile:'standard';
}
export function renderPixelRatio(profile,deviceRatio){
  const base=Number.isFinite(deviceRatio)&&deviceRatio>0?Math.min(1.3,deviceRatio):1;
  return base*renderProfiles[normalizeRenderProfile(profile)];
}
