import {test} from 'node:test';
import assert from 'node:assert/strict';
import {roundResult} from '../public/holy-order/coop/round-result.mjs';

test('result summary uses only server-confirmed outcome, duration and progress, never clues, names or tokens',()=>{
  assert.equal(roundResult(null),null);
  assert.equal(roundResult({phase:'playing',reason:'extracted'}),null);
  const final={phase:'results',reason:'extracted',map:'abbey',elapsedMs:64_700,
    token:'private',players:[{name:'private'}],mission:{seal:3,clues:['private'],active:'private'}};
  assert.deepEqual(roundResult(final),{
    title:'Extracción completada',detail:'La Orden terminó la misión y se reunió en la salida.',
    meta:'Abadía del Silencio · 1 min 04 s',progress:'Sellos confirmados: 3 de 3.',
  });
  const timeout=roundResult({...final,reason:'role_timeout',elapsedMs:-1,mission:{seal:1}});
  assert.equal(timeout.title,'No volvió un compañero');
  assert.equal(timeout.meta,'Abadía del Silencio');
  assert.equal(timeout.progress,'Sellos confirmados: 1 de 3.');
  assert.equal(roundResult({...final,reason:'lab_timeout'}).title,'Se agotó el tiempo');
  assert.equal(roundResult({...final,reason:'role_left'}).title,'Un compañero salió de la sala');
  assert.equal(roundResult({...final,reason:'priest_lost'}).title,'La Orden perdió a su Sacerdote');
  assert.equal(roundResult({...final,reason:'party_lost'}).title,'La Orden no logró salir');
  assert.equal(roundResult({...final,map:'hospital',mission:{phase:'cleansing',focus:{closed:['ward']}}}).progress,'Focos purificados: 1 de 2.');
  assert.equal(roundResult({...final,map:'hospital',mission:{phase:'complete'}}).progress,'Focos purificados: 2 de 2.');
  assert.equal(roundResult({phase:'results',reason:'toString',map:'__proto__',mission:{seal:44}}).title,'Partida terminada');
});
