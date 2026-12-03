# Playbook — Vade Retro!

Para desarrollar o probar el cooperativo 3D usá [HANDOFF.md](docs/HANDOFF.md) y [EMPEZA_ACA.md](EMPEZA_ACA.md). Las instrucciones de abajo corresponden al prototipo anterior, no al ZIP actual.

## Windows
1. Extraer el ZIP completo.
2. Ejecutar INICIAR.bat (requiere Python 3 disponible como py o python). Mantener la consola abierta. Abre una pestaña en localhost:8765, 8766 o 8767.
3. Si el navegador predeterminado no es Chrome/Edge, copiar la URL de la consola y abrirla allí. Alternativa: abrir index.html directamente, aunque el permiso puede depender del navegador.
4. Pulsar Permitir / probar micrófono. Elegir la webcam en la lista y volver a probar si fuese necesario. Guardar silencio un segundo; luego hablar para ver la barra. Cuando funcione, pulsar Jugar con micrófono.
## Permisos
Chrome: chrome://settings/content/microphone. Revisar el permiso del sitio localhost y la entrada elegida. Edge: edge://settings/content/microphone. Windows 11: Configuración > Privacidad y seguridad > Micrófono: acceso al micrófono y acceso de aplicaciones de escritorio; Configuración > Sistema > Sonido > Entrada para comprobar la webcam. Usar auriculares para evitar realimentación del audio de juego.
## Controles
WASD caminar, mouse mirar (captura automática al iniciar; clic en escena para retomar), flechas girar, Esc liberar, Espacio recitar en modo prueba. Volumen y sensibilidad en pie de pantalla. Salir apaga micrófono y sonido.
## Pruebas
- Inicio, captura del mouse y giro sin mantener clic; Escape y recaptura.
- Webcam seleccionable, barra en vivo, calibración y ritual por voz.
- Ambiente, gruñidos, ataque, pasos y latido; volumen cero silencia.
- Cinco rituales, victoria, derrota y cierre de micrófono.
## Enlaces
GitHub: https://github.com/Whoisnicko/vaderetro (main).
Cloudflare (URL oficial aportada): https://vaderetro.nickuz.workers.dev/
Workers: conectar el repositorio, rama main, sin build, deploy `npx wrangler deploy`; assets en public/.
Pages (alternativa): Framework None, build vacío, output public, root del repositorio.
Abrir el sitio HTTPS directamente en Chrome/Edge y probar la webcam.
Drive: documentación incluida localmente; publicación pendiente.

## Voice Lab v0.3
1. Abrir el juego HTTPS y pulsar Voice Lab en el menú (o `/voice-lab.html`). Cargar motor local y esperar listo; puede tardar en la primera descarga.
2. Activar micrófono y verificar barra; seleccionar latín o español (control).
3. Seleccionar ritual, pulsar Recitar, decirlo y pulsar Terminar. La vista preliminar es provisional; el resultado final compara toda la grabación.
4. Probar frase correcta, una omitida, una cambiada, una extra y ruido/silencio. Comparar con reproducción local; exportar JSON para el próximo ajuste. No confundir error del motor con error de pronunciación.
5. Apagar micrófono o volver al juego. El combate continúa con volumen; no hay obligación de usar el modelo.

## v0.4 — HUD en inicio
Abrir URL HTTPS habitual y recargar Ctrl+F5. Ver VADE RETRO! / PROTOTIPO 0.4. Pulsar Permitir / probar micrófono. Tras calibrar, esperar ESCUCHANDO; decir Vade retro, Satana! y hacer una pausa. Ver texto real y coincidencias encima del escenario. Español: probar La luz protege mi camino. Pausar/reiniciar texto según necesidad. Iniciar partida: HUD desaparece y combate por volumen conserva su entrada. URL de Cloudflare aún no verificada.

## v0.4.1 — Recuperación de Whisper
Recargar Ctrl+F5, confirmar PROTOTIPO 0.4.1, probar micrófono. El HUD muestra el intento, la etapa, archivo y progreso; cambia automáticamente de perfil ante fallos. Esperar a ESCUCHANDO (incluye inferencia sintética). En caso de error pulsar Copiar diagnóstico y compartir el texto; no incluye audio. Si la primera descarga falla por bloqueo de Hugging Face, el cambio de CDN de librería no lo resolverá. El combate por volumen funciona sin modelo. URL Cloudflare todavía pendiente de registrar.

## v0.4.2 — Modelo vía Cloudflare
Actualizar Workers desde main con npx wrangler deploy. Debe incluir main src/worker.mjs y binding ASSETS de wrangler.jsonc; si se usa Pages estático, migrar a Workers para habilitar /__voice/. Abrir /__voice/models/Xenova/whisper-tiny/resolve/main/config.json en el dominio del juego: debe devolver JSON con model_type whisper (no HTML). Recargar Ctrl+F5, confirmar 0.4.2, activar micrófono; primer intento Cloudflare. Si falla, copiar diagnóstico que ahora incluye recurso/HTTP. La voz sigue siendo local. No se verificó URL pública.

## v0.4.3 — Responsive
Jugar: https://vaderetro.nickuz.workers.dev/
Recargar Ctrl+F5. Probar redimensionar ventana, pantalla completa, menú apilado y regreso desde la partida. Verificar proporción 16:9 y que botones/diagnóstico sean accesibles. Despliegue HTTP por verificar.

## v0.5 — Push-to-talk
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5. Menú: permitir micrófono, esperar LISTO, mantener botón de recitación, leer, soltar. Ver texto original, métricas y reproducción; diagnóstico continuo opcional. Partida: mantener ESPACIO, observar libro elevado, recitar y soltar; la defensa sigue dependiendo de volumen, no del texto. Whisper muestra qué entendió al terminar, sin escuchar continuamente. Probar conversaciones sin tecla (sin transcripción/repulsión), pérdida de foco, frases con pausa, dos intentos y modo sin mic. Modelo Tiny conservado. Drive pendiente.

## v0.5.1 — Minimal Ritual art playtest
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5. Check PROTOTIPO 0.5.1. Menu shows three tutorial panels. Enter no-mic mode to validate presentation, walk/turn, hold Space (book appears), release after charging (two gold rings and retreat), HUD updates; then test microphone and transcriptions as in 0.5. Check resizing and fullscreen. No change to combat or ASR logic. Drive pending.

## v0.6 — Registro de voz
Abrir https://vaderetro.nickuz.workers.dev/, Ctrl+F5. Activar mic y esperar LISTO. Marcar Guardar audio original si deseás compartir muestras (opt-in). Jugar en español: mantener Espacio, leer, soltar; criatura espera análisis. Probar correcta, frase incorrecta tres veces, silencio, salida. Al finalizar o salir, Registro de partidas: editar notas si lo realmente dicho difiere, exportar JSON o JSON + audio. Adjuntar archivo en el chat para análisis. No se suben logs a GitHub o Cloudflare automáticamente. El audio opt-in desaparece al recargar/iniciar otra partida; textos guardados localmente. Modo volumen anterior y teclado disponibles. Drive pendiente.

## v0.6.1 — Small
Open https://vaderetro.nickuz.workers.dev/ and Ctrl+F5. Confirm 0.6.1, keep Small selected, activate mic, wait LISTO and verify Modelo activo: whisper-small (not RESPALDO). First download ~249 MB plus runtime. Test the same six phrases and export JSON + audio if desired. Compare acceptance and inference time against v0.6 baseline 5/15 and ~0.99 s mean. Tiny can be selected before playing, or falls back visibly if Small fails. Record requested and actual model. No changes to calibration or matching yet. Drive pending.

## v0.6.2 — Ritual de iniciación
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5. Calibrar micrófono; seguir silencio, susurro, voz natural y firme (sin gritar). Repetir si ruido/saturación. Esperar LISTO; probar voz baja y fuerte, frases correctas e incorrectas. Exportar JSON + audio opt-in. Campos environment.calibration, audioMetrics.activeSeconds/threshold/gain y matchRule. La calibración no ajusta ganancia física del SO. Drive pendiente.

## v0.6.3 — Per-device profiles
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5. Activar micrófono → first calibration → verify profile saved. Finish or reload, activate again: perfil recuperado without four stages. Change device: known profile reused, unknown device calibrates once. Recalibrar on demand; cancel preserves saved profile. Test slider and threshold marker; export JSON shows calibrationSource, calibrationSaved, effective threshold. Browser storage scoped to site/browser, private mode or clearing data may remove profile. Drive pending.

## v0.6.4 — Streaming playtest
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5 · choose Vosk español experimental · activate mic and recover saved profile · wait LISTO · hold Space and speak; check partial text appears during hold, release for final result. Export JSON + optional audio; compare timing.releaseToResultMs, firstPartialMs, blocks and acceptance. Try incorrect phrases deliberately. If Vosk fails, copy diagnostic and choose Base. Then test Base under same conditions. Existing pause retained until latency is validated. No individualized voice training; calibration remains as before. Drive pending.

## v0.6.5 — Contextual comparison
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5. Activate mic; Vosk libre recommended until contextual validated. Expand Prueba de precisión y falsos positivos in menu. Select each of 12 cases; hold recitation button, say exactly shown input, release; repeat with Vosk contextual checkbox enabled. Silence means hold 2 s without speaking. Export benchmark JSON; compare by mode (don't pool modes). Technical errors excluded from accuracy denominators and reported separately. Goal <500 ms mean and p95, >=95% positive acceptance, <5% negative acceptance; larger and diverse negative dataset needed. Then play contextual game with optional WAV export. Select Base manually if Vosk unavailable. New live tests and deploy pending. Drive pending.

## v0.6.6 — Dual playtest
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5 · Vosk > Dual experimental. Activate saved mic profile. In menu benchmark, first repeat Dios no me protege and Dios me protege, then other positive and negative cases (including silence and out-of-grammar speech). Export benchmark JSON; compare dual.free and dual.contextual transcripts/confidence/timing and decisionRule. Check gameplay smoothness. Compare free vs dual on same cases; goal <500 ms p95 and <5% negative acceptance, requires more diverse trials. Free remains default. No compulsory voice training added; existing calibration and combat pause unchanged. GitHub https://github.com/Whoisnicko/vaderetro. Drive copy pending.

## v0.6.7 — Dual Flexible playtest
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5 · Modelo Vosk > Dual Flexible experimental. Activate microphone and recover saved profile. Compare exact phrase, suffix/prefix por favor, suffix sí, negation, unknown words, long unrelated extra speech, silence. Export benchmark and match JSON. Inspect decision.rule, decision.flexible.free/core/removed and contextual equivalent, timing.releaseToResultMs. Same QA validity labels for all modes; strict rejects variants by design. Check latency <500 ms and that arbitrary speech cannot activate rituals. Free remains default until validation. GitHub https://github.com/Whoisnicko/vaderetro. Drive pending.

## v0.6.8 — Zero Friction
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5 · Activar micrófono · permit access · JUGAR when ready. Existing manual profile reused with no wizard. New device samples ambient noise automatically and learns gain from accepted rituals; no exercises. Ajustes avanzados opens mic/device selection, manual optional wizard, diagnostics, QA, alternative engines, fine sensitivity and audio export option. Test new device, existing profile, permission denial, disconnect, manual cancel, reload and storage blocked. Compare actual acceptance and release latency with v0.6.7. No combat changes. GitHub https://github.com/Whoisnicko/vaderetro. Drive pending.

## v0.7.0 — Real-Time Combat playtest
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5 · Activate mic · Play. Move with WASD and mouse while holding/releasing Space. Confirm enemy continues moving, damage continues in contact during confirmation, book remains raised until result, correct ritual repels once, incorrect ritual does not repel, fifth accepted ritual wins. Try leaving or dying during a pending recognition; no late effect on next match. Test blur, rapid Space presses, and keyboard/volume modes. Export match JSON; inspect combatAnalysis and timing.releaseToResultMs; compare difficulty against v0.6.8. No change to voice engine or calibration. GitHub https://github.com/Whoisnicko/vaderetro. Drive copy pending.

## v0.7.1 — Living Grimoire playtest
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5 · Activate mic · Play. Recite slowly while holding Space; watch words illuminate in order (may revise). Full provisional light must not repel until final result. Try wrong phrase, negation, cancel/focus loss, new attempt, defeat/exit; verify no stale glow. Check book not obscured by HUD at multiple resolutions; move and take damage during confirmation; compare latency. Export JSON and inspect grimoire and combatAnalysis. Whisper batch only final feedback. Existing 12-second capture cap remains. GitHub https://github.com/Whoisnicko/vaderetro. Drive copy pending.

## v0.7.2 — Auto Cast
https://vaderetro.nickuz.workers.dev/ · Ctrl+F5 · Activate mic · Play with default Dual Flexible and Auto Cast. Hold Space, recite complete phrase, pause; do not release until auto repel. Keep holding through cooldown (no duplicate); release and repress. Test manual release, short pause midphrase, wrong/negative phrase, trailing por favor, noisy room, death/exit, and checkbox disabled. Other modes and menu QA remain manual. Export JSON; cast.trigger auto/manual/limit, cast.silenceMs and timing.releaseToResultMs (now closure-to-result for auto, not physical key release). Actual silence may exceed 300 ms. GitHub https://github.com/Whoisnicko/vaderetro. Drive pending.
