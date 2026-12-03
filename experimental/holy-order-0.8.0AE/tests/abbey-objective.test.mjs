import {test} from 'node:test';
import assert from 'node:assert/strict';
import {abbeyObjective} from '../public/holy-order/coop/abbey-objective.mjs';
const state={phase:'playing',map:'abbey',voiceEnabled:true};
const investigation={...state,mission:{phase:'investigation',clues:['secret clue'],locations:{clues:['hidden room']}}};
test('Abbey objective uses public counts and role-specific steps without revealing hidden evidence',()=>{
 assert.deepEqual(abbeyObjective(investigation,'occultist'),{status:'Pistas registradas: 1 de 3',brief:'Registrá inscripciones',next:'Acercate a una inscripción y registrala con E.'});
 const found={...state,mission:{phase:'investigation',clues:[1,2,3],order:'hidden order'}};
 assert.match(abbeyObjective(found,'occultist').next,/confirmá el orden/);
 assert.match(abbeyObjective(found,'nun').next,/Acompañá al Ocultista/);
 assert.equal(abbeyObjective({...state,map:'hospital',mission:found.mission},'occultist'),null);
 assert.equal(abbeyObjective({...found,phase:'results'},'occultist'),null);
 assert.equal(abbeyObjective(found,'__proto__'),null);
});
test('ritual and extraction guidance follows real availability, including downed teammates',()=>{
 const phase={...state,mission:{phase:'ritual',seal:2,active:'unreported phrase'}};
 assert.equal(abbeyObjective(phase,'priest').status,'Sellos confirmados: 2 de 3');
 assert.match(abbeyObjective(phase,'inquisitor').next,/Cubrí/);
 assert.match(abbeyObjective({...phase,voiceEnabled:false},'priest').next,/no completar/);
 assert.equal(abbeyObjective(phase,'priest','down').status,'Estás caído');
 const extraction={...state,mission:{phase:'extraction',evacuation:{safe:3,remaining:3,down:1}}};
 assert.match(abbeyObjective(extraction,'nun').next,/Rescatá/);
 extraction.mission.evacuation={safe:3,remaining:4,down:0};
 assert.match(abbeyObjective(extraction,'priest').next,/reuní/);
 extraction.mission.evacuation={safe:4,remaining:4,down:0};
 assert.match(abbeyObjective(extraction,'priest').next,/salida con E/);
});
