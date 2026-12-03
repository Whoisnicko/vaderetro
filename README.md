# Vade Retro!

v0.2 — prototipo de terror 2.5D controlado por voz. Juego estático en `public/index.html`; no necesita compilación. El micrófono se procesa localmente y detecta volumen sostenido, no palabras.

## Cloudflare
Workers: `npx wrangler deploy` (configuración incluida). Pages: framework None, sin build, output `public`, rama `main`. Abrir por HTTPS en Chrome o Edge y permitir micrófono. URL oficial: https://vaderetro.nickuz.workers.dev/

- [Proyecto](PROJECT.md)
- [Playbook](PLAYBOOK.md)

## v0.3 Voice Lab
Acceso desde el menú o `/voice-lab.html`. Reconocimiento local experimental de latín; el combate sigue usando volumen. Ver PLAYBOOK.md.

## v0.4 Live Voice HUD
Transcripción automática local desde el menú al activar el micrófono. Modelo experimental, pausa/reinicio, comparación con frase de prueba. El juego sigue usando volumen.

## v0.4.1
Reparación de carga Whisper con bundle y WASM fijados, perfiles alternativos, inferencia de verificación y diagnóstico visible. Ver PROJECT.md y PLAYBOOK.md.

## v0.4.2
Worker Cloudflare entrega archivos de Whisper desde mismo dominio mediante streaming (rutas limitadas). Desplegar con npx wrangler deploy, no Pages estático para esta función. Sin secretos, sin envío de audio. Ver PLAYBOOK.md.

## v0.4.3
Escalado responsive de menú, escenario y HUD; pantalla completa. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.5
Push-to-talk con ESPACIO, libro animado, audio completo y normalizado, reconocimiento local bajo demanda. Diagnóstico continuo opcional. [Jugar](https://vaderetro.nickuz.workers.dev/)

## v0.5.1 Minimal Ritual
Official user-reference art direction for playtest: flat perspective, black silhouette/red eyes, geometric book, gold repulsion rings, clean HUD and three illustrated tutorial cards. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6
Spanish short-phrase playtest, three-failure phrase rotation, exact textual recognition and exportable session logs (optional audio, local only). [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6.1
Whisper Small Q8 default, Tiny fallback/selector, actual model in logs. Local CPU inference. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6.2
Guided microphone calibration, adaptive threshold and conservative phonetic equivalence. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6.3
Persistent per-device calibration profiles, manual recalibration, effective dBFS threshold and shared sensitivity adjustment. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6.4
Experimental Vosk Spanish streaming, Whisper Base/Tiny/Small, release-to-result timing. Credits: https://github.com/ccoreilly/vosk-browser and https://alphacephei.com/vosk/models (Apache-2.0); archive https://huggingface.co/Andesprit/vosk-small. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6.5
Opt-in Vosk contextual grammar, 150 ms release tail, labeled positive/negative voice QA with latency and JSON export. Vosk free remains default. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6.6
Experimental dual Vosk recognition with strict consensus, negation veto, word confidence diagnostics and per-recognizer timing. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6.7
Experimental Dual Flexible with bounded benign edge expressions (por favor, trailing sí), full-ritual consensus and negation veto. Extended QA and detailed decision telemetry. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.6.8
Zero Friction: Dual Flexible default, automatic ambient microphone setup with gradual accepted-speech gain adaptation, preserved manual profiles and collapsed advanced settings. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.7.0
Real-time combat: movement and enemy attacks continue while voice recognition runs, immediate validated repulsion, stale-result guards and analysis damage telemetry. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.7.1
Living Grimoire: real Canvas words illuminate from provisional streaming recognition; final validation remains authoritative, combat stays live. [Jugar](https://vaderetro.nickuz.workers.dev/).

## v0.7.2
Auto Cast: Dual Flexible provisional consensus and 300 ms acoustic silence trigger final validation automatically; manual release remains available. [Jugar](https://vaderetro.nickuz.workers.dev/).
