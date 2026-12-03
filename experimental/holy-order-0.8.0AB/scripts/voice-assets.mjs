import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';

export const voiceAssets=Object.freeze([
 Object.freeze({name:'vosk.js',url:'https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js',sha256:'29504515526e974f4cb053cf08811c4de5fb2a74007c0a5a957db50eaa8d5d0c'}),
 Object.freeze({name:'vosk-model-small-es-0.42.tar.gz',url:'https://huggingface.co/Andesprit/vosk-small/resolve/main/vosk-model-small-es-0.42.tar.gz',sha256:'357867a8d602f1ce7f605c8ccafadf42ab441e5b34c6b55ba3c65cdad2c28fa2'}),
]);
export async function contentDigest(path){
 const h=createHash('sha256');
 for await(const chunk of createReadStream(path))h.update(chunk);
 return h.digest('hex');
}
