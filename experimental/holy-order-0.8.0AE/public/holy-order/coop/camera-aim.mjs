export const defaultAim=Object.freeze({sensitivity:100,invertY:false});
export function cameraAim(value){
  return {
    sensitivity:Number.isFinite(value?.sensitivity)?Math.round(Math.max(50,Math.min(200,value.sensitivity))/10)*10:100,
    invertY:value?.invertY===true,
  };
}
export function mouseLook(movementX,movementY,settings){
  const scale=.0024*settings.sensitivity/100;
  return {
    yaw:Number.isFinite(movementX)?-movementX*scale:0,
    pitch:Number.isFinite(movementY)?movementY*scale*(settings.invertY?1:-1):0,
  };
}
