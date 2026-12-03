const wasd=Object.freeze({up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD'});
const arrows=Object.freeze({up:'ArrowUp',left:'ArrowLeft',down:'ArrowDown',right:'ArrowRight'});
const profiles=Object.freeze({
  classic:Object.freeze({move:wasd,look:arrows,moveLabel:'WASD',lookLabel:'las flechas'}),
  arrows:Object.freeze({move:arrows,look:wasd,moveLabel:'las flechas',lookLabel:'WASD'}),
});
const sprint=Object.freeze(['ShiftLeft','ShiftRight']);
export function keyboardProfile(value){return value==='arrows'?'arrows':'classic';}
export function keyboardLayout(value){return profiles[keyboardProfile(value)];}
export function usesGameplayKey(layout,code,firstPerson){
  return sprint.includes(code)||Object.values(layout.move).includes(code)||(firstPerson&&Object.values(layout.look).includes(code));
}
export function keyboardAxes(layout,keys,firstPerson){
  const of=k=>Number(keys.has(k)),{move,look}=layout;
  return {
    side:of(move.right)-of(move.left),forward:of(move.up)-of(move.down),run:sprint.some(k=>keys.has(k)),
    turn:firstPerson?of(look.left)-of(look.right):0,tilt:firstPerson?of(look.up)-of(look.down):0,
  };
}
