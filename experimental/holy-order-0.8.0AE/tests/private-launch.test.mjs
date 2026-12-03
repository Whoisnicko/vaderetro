import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {parsePrivateArgs} from '../scripts/launch-private.mjs';
import {voiceAssets} from '../scripts/voice-assets.mjs';

test('private launcher takes only explicit flags: no hostname, publishing or automatic setup',()=>{
 assert.deepEqual(parsePrivateArgs([]),{voice:false,port:8913,help:false});
 assert.deepEqual(parsePrivateArgs(['--voice','--port=0']),{voice:true,port:0,help:false});
 for(const args of [['--host=0.0.0.0'],['--publish'],['--voice','--voice'],['--port=65536'],['--port=-1']])
  assert.throws(()=>parsePrivateArgs(args));
 assert.ok(voiceAssets.every(v=>v.url.startsWith('https://')&&/^[a-f0-9]{64}$/.test(v.sha256)));
});

test('private launcher serves the lobby on a loopback port from another working directory',{timeout:15_000},async t=>{
 const script=fileURLToPath(new URL('../scripts/launch-private.mjs',import.meta.url));
 const cp=spawn(process.execPath,[script,'--port=0'],{cwd:tmpdir(),stdio:['ignore','pipe','pipe']});
 const errors=[];cp.stderr.on('data',b=>errors.push(b.toString()));
 t.after(()=>{if(cp.exitCode===null)cp.kill();});
 const finished=once(cp,'exit'),lines=createInterface({input:cp.stdout});
 t.after(()=>lines.close());
 const address=new Promise(resolve=>lines.on('line',s=>{const url=s.match(/http:\/\/127\.0\.0\.1:\d+\/holy-order\/coop\//)?.[0];if(url)resolve(url);}));
 const base=await Promise.race([address,finished.then(([code])=>{throw Error('Launcher exited '+code+': '+errors.join(''));})]);
 const status=await fetch(base);
 assert.equal(status.status,200);
 assert.match(await status.text(),/Sala de pruebas/);
 const caps=await (await fetch(new URL('capabilities.json',base))).json();
 assert.deepEqual(caps,{hospital:false,mansion:false});
 assert.equal((await fetch(new URL('/__voice/vosk/vosk.js',base))).status,404);
 // Windows does not give Node a graceful POSIX SIGTERM, so don't assert its exit code there.
 cp.kill('SIGTERM');const [code]=await finished;
 if(process.platform!=='win32')assert.equal(code,0);
});
