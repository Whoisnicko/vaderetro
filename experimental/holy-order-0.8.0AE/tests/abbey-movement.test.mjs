import {test} from 'node:test';
import assert from 'node:assert/strict';
import {abbey} from '../public/holy-order/abbey/layout.mjs';
import {compileAbbey} from '../public/holy-order/abbey/geometry.mjs';
import {terminalRoute} from '../public/holy-order/abbey/navigation.mjs';
import {freshPlayer,step} from '../public/holy-order/movement.mjs';
const world=compileAbbey();
function walk(p,to,locks){
 for(let i=0;i<1300;i++){
   const dx=to.x-p.x,dz=to.z-p.z;
   if(Math.hypot(dx,dz)<.065)return p;
   const n=step(p,{yaw:Math.atan2(-dx,-dz),forward:1},1/60,false,world,locks);
   assert.ok(Math.abs(n.y-p.y)<.12,'stair step moved vertically too far');p=n;
 }
 assert.fail('cannot reach '+JSON.stringify({to,p,locks}));
}
function traverse(ids,locks,body=null){
 let p=body??freshPlayer(world);
 for(let i=1;i<ids.length;i++){
   const a=ids[i-1],b=ids[i];
   const edge=abbey.portals.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b);
   assert.ok(edge);
   let pts=world.routes.get(edge.id);if(edge.b===a)pts=[...pts].reverse();
   for(const pt of pts){p=walk(p,pt,locks);}
 }
 return p;
}
test('greybox collision permits both upper stairs, crypt and extraction with no optional tunnel',()=>{
 let p=traverse(['atrio','claustro','refectorio','dormitorios','scriptorium','galeria'],{});
 assert.ok(Math.abs(p.y-4.2)<.03);
 p=traverse(['galeria','nave','sacristia'],{},p);
 assert.ok(Math.abs(p.y)<.03);
 const target=terminalRoute(abbey,'sacristia','ancla',{orderSolved:true});
 p=traverse(target,{orderSolved:true},p);
 assert.ok(Math.abs(p.y+4.2)<.03);
 p=traverse(terminalRoute(abbey,'ancla','atrio',{orderSolved:true}),{orderSolved:true},p);
 assert.ok(Math.abs(p.y)<.03&&p.area==='atrio');
});
test('crypt shortcut and locked stair gate are physical',()=>{
 const edge=abbey.portals.find(e=>e.id==='C-tunel'),pts=world.routes.get(edge.id);
 const lower=world.rooms.get('tunel');
 const from={...freshPlayer(world),x:lower.x,z:lower.z,y:lower.y,area:lower.id};
 let p=traverse(['tunel','refectorio'],{tunnelUnlocked:true},from);
 assert.ok(Math.abs(p.y)<.02);
 p=from;
 const ascending=[...pts].reverse();
 for(const pt of ascending.slice(0,3))p=walk(p,pt,{});
 const top=ascending[3];
 for(let n=0;n<250;n++)p=step(p,{yaw:Math.atan2(p.x-top.x,p.z-top.z),forward:1},1/60,false,world,{});
 assert.ok(p.x<top.x-.4,'closed gate blocks reaching the upper landing');
 assert.ok(p.y<0);
});

test('every cataloged connector traverses in both directions when unlocked',()=>{
 const locks={orderSolved:true,tunnelUnlocked:true};
 const issues=[];
 for(const portal of abbey.portals)for(const [from,to] of [[portal.a,portal.b],[portal.b,portal.a]]){
   const r=world.rooms.get(from), target=world.rooms.get(to),p={...freshPlayer(world),x:r.x,y:r.y,z:r.z,area:r.id};
   try{
     const result=traverse([from,to],locks,p);
     assert.ok(Math.abs(result.y-target.y)<.03,'wrong floor');
   }catch(e){issues.push(from+' -> '+to+': '+e.message);}
 }
 assert.deepEqual(issues,[]);
});

test('complete physical investigation and solo-QA extraction across all six puzzle orders',async()=>{
 const {newMission,applyMission,briefMission,abbeySymbols}=await import('../public/holy-order/abbey/mission.mjs');
 const orders=abbeySymbols.flatMap(a=>abbeySymbols.filter(b=>b!==a).map(b=>[a,b,abbeySymbols.find(c=>c!==a&&c!==b)]));
 for(let seed=0;seed<6;seed++){
   let m=newMission(seed),p=freshPlayer(world);
   const advance=(room,action)=>{
     const route=terminalRoute(abbey,p.area,room,m);
     assert.ok(route);p=traverse(route,m,p);assert.equal(p.area,room);m=applyMission(m,p.area,action);
   };
   advance('biblioteca',{type:'inspect'});advance('scriptorium',{type:'inspect'});advance('sacristia',{type:'inspect'});
   const clueTexts=briefMission(m).clues;
   assert.equal(clueTexts.length,3);assert.equal(briefMission(m).order,undefined);
   const order=orders.find(x=>clueTexts[0].startsWith(x[0]+' precede a '+x[1])&&clueTexts[1].startsWith(x[1]+' precede a '+x[2]));
   assert.ok(order);
   advance('biblioteca',{type:'solve',order:[...order].reverse()});assert.equal(m.orderSolved,false);
   advance('biblioteca',{type:'solve',order});assert.equal(m.orderSolved,true);
   advance('ancla',{type:'qaSeal',stage:0});assert.equal(m.seal,1);
   advance('ancla',{type:'qaSeal',stage:0});assert.equal(m.seal,1);
   advance('ancla',{type:'qaSeal',stage:1});advance('ancla',{type:'qaSeal',stage:2});assert.equal(m.phase,'extraction');
   advance('atrio',{type:'exit'});assert.equal(m.phase,'complete');
 }
});
