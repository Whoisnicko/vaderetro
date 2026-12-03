import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeLesson,act,tick,hazard,moveActor,publicJournal} from '../public/holy-order/roles/rules.mjs';
import {phrases,symbols} from '../public/holy-order/roles/catalog.mjs';
const command=(s,role,type,target='',extra={})=>act(s,role,{type,target,...extra});
test('priest: approved single attempt with timed repel, wrong phrases and role exclusion',()=>{
  let s=makeLesson();const g={id:1,phrase:phrases[0].id};
  assert.equal(command(s,'nun','castBegin','apparition',g).ok,false);
  assert.equal(command(s,'priest','castBegin','devourer',g).ok,false);
  s=command(s,'priest','castBegin','apparition',g).state;
  assert.equal(command(s,'priest','castBegin','apparition',{...g,id:2}).ok,false);
  const result=command(s,'priest','castResult','',{...g,accepted:true});
  assert.equal(result.code,'repelled');s=result.state;assert.equal(s.entities.apparition.repelledUntil,3000);
  assert.equal(command(s,'priest','castResult','',{...g,accepted:true}).ok,false);
  s=tick(s,1300);assert.equal(command(s,'priest','castBegin','apparition',g).ok,false);
  s=command(s,'priest','castBegin','apparition',{...g,id:3}).state;
  const wrong=command(s,'priest','castResult','',{id:3,phrase:'wrong',accepted:true});
  assert.equal(wrong.code,'repel_rejected');assert.equal(wrong.state.entities.apparition.repelledUntil,3000);
});
test('inquisitor: one loaded shot, reloading interrupted on change and line of sight',()=>{
  let s=makeLesson();assert.equal(command(s,'nun','shoot','devourer').ok,false);
  s=command(s,'inquisitor','shoot','devourer').state;assert.equal(s.entities.devourer.hp,34);
  assert.equal(command(s,'inquisitor','shoot','devourer').ok,false);
  let re=command(s,'inquisitor','reload').state;
  re=command(re,'inquisitor','equip','',{weapon:'sword'}).state;
  assert.equal(tick(re,2000).actors.inquisitor.loaded,false);
  s=tick(command(s,'inquisitor','reload').state,2000);assert.equal(s.actors.inquisitor.loaded,true);
  const blocked=act(s,'inquisitor',{type:'shoot',target:'devourer'},{visible:()=>false});
  assert.equal(blocked.state.entities.devourer.hp,34);assert.equal(blocked.state.actors.inquisitor.bolts,10);
  re=tick(command(re,'inquisitor','swing','devourer').state,250);
  assert.equal(re.entities.devourer.hp,16);
});
test('occultist: only a completed nearby inspection reveals unique seeded clues',()=>{
  function permutations(items){return items.flatMap((x,i)=>items.length===1?[[x]]:permutations(items.filter((_,j)=>j!==i)).map(r=>[x,...r]));}
  for(let seed=0;seed<6;seed++){
    let s=makeLesson(seed);
    assert.equal(Object.hasOwn(publicJournal(s),'order'),false);
    assert.equal(command(s,'nun','inspect','tablet').ok,false);
    assert.equal(command(s,'occultist','solve','altar',{order:s.study.order}).ok,false);
    s=command(s,'occultist','inspect','tablet').state;
    assert.equal(publicJournal(tick(s,649)).clues.length,0);
    s=tick(s,650);assert.equal(publicJournal(s).clues.length,3);
    assert.equal(permutations(symbols).filter(order=>command(s,'occultist','solve','altar',{order}).ok).length,1);
  }
});
test('nun: treatment consumes once, channel recovers in 3s, movement or expiry prevents rescue',()=>{
  let s=makeLesson();s=command(s,'nun','heal','priest').state;
  assert.equal(s.actors.priest.hp,93);assert.equal(s.actors.nun.supply,2);
  s=command(s,'nun','purify','priest').state;
  assert.equal(s.actors.priest.corruption,12);assert.equal(s.actors.nun.supply,1);
  s=hazard(s,'priest',{damage:100});const started=command(s,'nun','revive','priest');
  assert.equal(started.ok,true);assert.equal(tick(started.state,2999).actors.priest.life,'down');
  const moved=moveActor(started.state,'nun',{x:1,y:0,z:0});
  assert.equal(tick(moved,3000).actors.priest.life,'down');
  assert.equal(tick(started.state,3000).actors.priest.life,'active');
  assert.equal(tick(started.state,3000).actors.nun.supply,1);
  assert.equal(tick(s,30000).actors.priest.life,'spectator');
  const amateur=command(s,'occultist','revive','priest').state;
  assert.equal(tick(amateur,3000).actors.priest.life,'down');assert.equal(tick(amateur,6000).actors.priest.life,'active');
});
