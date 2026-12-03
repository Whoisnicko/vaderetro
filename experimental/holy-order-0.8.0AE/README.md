# Vade Retro!

Para abrir la vista privada sin instalar nada o levantar el cooperativo local, leé [Empezá acá](EMPEZA_ACA.md).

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

## 0.8.0A · Laboratorio de verticalidad (rama de desarrollo)
No reemplaza la demo v0.7.2. Para abrir la prueba local: `npm ci`, `npm run build:lab`, `node scripts/serve.mjs`, luego http://127.0.0.1:8912/holy-order/. La vista general muestra ambas plantas. `npm run preview:lab` genera un archivo HTML autónomo en `dist/`. Funciona sin servidor y no incluye voz ni multijugador.

Pruebas: `npm test`; para navegador, `npx playwright install chromium` y `npm run test:browser` (o definir `CHROMIUM_PATH` para usar una instalación propia). Ver [estado](docs/STATUS.md) y [decisiones](docs/DECISIONS.md). No usar el servidor local para certificar las rutas de voz del Worker.

El [roadmap maestro](docs/ROADMAP_BETA.md) conserva el alcance y los gates originales. Las pruebas de esta rama no equivalen a aceptación humana.

## 0.8.0B · Laboratorio cooperativo local (dev)
`npm ci` y `npm run serve:coop`, luego abrir **http://127.0.0.1:8913/holy-order/coop/**. Crear una sala, copiar el código a otras tres pestañas o contextos, elegir los cuatro roles, marcar listo e iniciar desde el anfitrión. WASD, Shift y E. El servidor escucha solo en 127.0.0.1; no es accesible desde otra PC y no despliega Cloudflare. Se usan marcadores por rol en lugar de modelos finales. `npm run bench:coop` mide costo de procesamiento de salas sintéticas (sin navegador ni transporte).

## Banco de clases (ensayo de reglas)
Con el mismo servidor local, abrí **http://127.0.0.1:8913/holy-order/roles/**. Permite probar las acciones de los cuatro oficios sobre el mismo escenario de ensayo. El reconocimiento de voz no está conectado: los resultados del sacerdote se pueden aceptar o rechazar manualmente solo en este banco.
También se puede generar una vista privada sin servidor con `npm run preview:roles`. La salida es `dist/VADE_RETRO_0.8.0B_Banco_de_clases.html`.

## 0.8.0C · Abadía del Silencio
- Con el servidor local: **http://127.0.0.1:8913/holy-order/abbey/** abre el plano 3D. Desde ahí se entra al blockout en primera persona.
- `npm run preview:abbey` genera `dist/VADE_RETRO_0.8.0E_Abadia_del_Silencio.html`: se abre de forma autónoma en Chrome/Edge.
- El recorrido solitario verifica pistas, atril, acceso de cripta, sellos de ensayo y extracción. No incluye todavía IA hostil, voz o cuatro humanos.
- La sala cooperativa local tiene controles de clase bajo el mapa (protocolo v2). El resultado simulado del banco no se admite como acción de la sala.

## 0.8.0D · Investigación cooperativa local
- En la sala local, al crear elegí **Abadía del Silencio · investigación**. Las cuatro clases comparten el diario; el Ocultista descubre las pistas y confirma los sellos en biblioteca. La cripta abre con la solución, no con una acción de ensayo.
- Para habilitar Vosk local: `npm run prepare:voice` descarga y verifica los dos archivos (44 MB aproximadamente); después `npm run serve:coop:voice`. El servidor espera conexiones solo desde esta máquina.
- En esa modalidad, en el rol Sacerdote, activá micrófono por elección propia y mantené Espacio cerca de la reliquia. Auto Cast de 300 ms y cierre manual con 150 ms de cola usan la política Dual Flexible existente. El servidor recibe solo resultado/identificador, no audio ni transcripción. Sin Vosk, el ritual cooperativo queda desactivado.
- El veredicto acústico sigue siendo local y no equivale a prueba antitrampas ni calibración humana. La descarga de modelos es de desarrollo y no se incluye en los ZIP de código.

## 0.8.0E · Primera pasada gótica y audio de la Abadía
- Recorrido autónomo: aparejo y losas a escala métrica, arcos apuntados, galerías, faroles, estanterías, nichos y rejas. La opción **Visibilidad: alta** ilumina más y reduce la niebla. No necesita conexión y no contiene enemigos ni simulación de reconocimiento humano.
- Sala local: **Efectos: activos** habilita sonidos de amenaza y acciones de clase. Los avisos dependen de distancia, dirección y piso; se atenúan mientras la captura de voz está activa. El audio se sintetiza en el navegador sin solicitudes extra.
- La prueba técnica integral recorre la Abadía en la simulación de servidor con cuatro plazas: escalera real, diario, intento equivocado, apertura, amenazas, tres respuestas de ritual de prueba y extracción. Los resultados sintéticos no certifican reconocimiento con voz real, rendimiento en equipos de usuarios ni una partida con cuatro humanos.

## 0.8.0F · Perspectiva cooperativa de la Abadía
- En una partida de Abadía, **Primera persona** muestra el arte y las posiciones, puertas, objetivos y amenazas de la misma sala. Girá con flechas o hacé clic en la escena para capturar el mouse; Esc lo libera. Volvé al plano para orientarte.
- La vista cinemática usa siluetas de prueba y sigue las posiciones del servidor; no es arte final ni perfila el equipo del jugador.

## 0.8.0G · Secretos y extracción de la Orden
- El diario oculto, el nicho de velas y el pasadizo se registran para todos. El Inquisidor y la Monja pueden reponer recursos en alijos físicos, una vez por sala; si su inventario está lleno, no consumen el alijo.
- El tercer sello destierra a la aparición. La extracción no se confirma hasta que vuelvan al atrio todos los integrantes activos y no quede nadie derribado pendiente de rescate. Los poseídos o espectadores no cuentan entre quienes salieron.
- Prueba reproducible de cuatro plazas simuladas: diario oculto, orden inicial incorrecto, protección del Inquisidor, tres sellos de prueba, rechazo de extracción prematura y regreso de los cuatro. No utiliza una transcripción humana.

## 0.8.0H · Voz defensiva y ambiente de la Abadía
- Con Vosk activo, el Sacerdote mantiene **F** cerca de la aparición para repelerla temporalmente; **Espacio** sigue reservado al ancla. La sala vincula cada intento a su propósito, alcance y clase. Repeler no modifica los sellos.
- La mezcla distingue nave, biblioteca, patio y cripta; la apertura principal dispara una campana narrativa una sola vez. No reproduce eventos pasados al reconectar.

## Prototipo P1 privado · Hospital de la Misericordia
`npm run preview:hospital` arma `dist/VADE_RETRO_P1_Prototipo_Hospital.html`, un ensayo individual sin conexión. Tiene 21 espacios, cuatro plantas y seis escaleras. Cambiá entre Ocultista, Monja y Sacerdote para registrar las pistas, estabilizar el relicario, probar ambos focos y volver a la entrada. Los sellos de este HTML son de ensayo; no incluye enemigos, voz ni co-op. El Hospital todavía no aparece en el selector de la beta.

### Hospital cooperativo experimental (0.8.0I)
No aparece en el selector normal. Para un ensayo privado en el mismo equipo, ejecutá `npm run build:lab`, `npm run prepare:voice` y `npm run serve:coop:voice -- --experimental-hospital`. El anfitrión abre `http://127.0.0.1:8913/holy-order/coop/?experimental=hospital`; las otras tres plazas pueden entrar desde la pantalla habitual usando el código de la sala. Se mantienen las cuatro clases y el plano, más primera persona. El Ocultista comparte registros y completa la matriz; la Monja estabiliza el relicario; el Sacerdote usa Vosk y **Espacio** en el foco activo y **F** para repeler; el Inquisidor cubre a la Orden. El equipo vuelve a la entrada para confirmar extracción.

## 0.8.0J · Mansión de los Cuervos
- `npm run preview:mansion`: genera `dist/VADE_RETRO_P1_Prototipo_Mansion.html`, individual y autónomo, con 22 espacios, seis escaleras, retratos, bodega y códice. Los sellos del HTML son de ensayo.
- Para la versión de cuatro plazas privadas: `npm run serve:coop:voice -- --experimental-mansion` y el anfitrión abre `http://127.0.0.1:8913/holy-order/coop/?experimental=mansion`. Se pueden activar ambas banderas experimentales en un mismo servidor, pero cada sala carga un solo mapa. Invitados locales entran por código desde la vista habitual.
- Al alternar alas, la puerta nueva se abre antes de que cierre la otra. El cambio avisa y se pospone si alguien, incluidas criaturas o personas caídas, está cruzando. El acechante puede detenerse a escuchar al perder visión; el vestíbulo queda protegido al completar el ancla para que la Orden pueda reunirse.

Para reproducir el paquete local y verificar los hashes de los HTML, ejecutá `npm run verify:previews`. El alcance y las pruebas pendientes de lanzamiento están en `docs/PRIVATE_PREVIEW_REVIEW.md`.

Atajos durante la partida: **Q/R/X** para cambiar arma, recargar y atacar con el Inquisidor; **H/J/V** para curar, purificar o rescatar al aliado seleccionado por la Monja. Las luces y adornos animados respetan la preferencia **Reducir movimiento** del sistema.

### 0.8.0L · Legibilidad y recuperación
La Abadía incorpora señalización dentro del escenario, vidrieras, cámara de reliquia con altar y un modelo 3D propio para cada clase y amenaza. Son modelos procedurales de ensayo, no arte final fotorrealista. Al perder el foco no se quedan teclas ni un ritual activos: el resultado no se envía si la captura se interrumpió. Si el navegador y la sala tienen versiones distintas, se pide recargar antes de comenzar.

Para ver los seis modelos sin crear una sala, abrí la Galería de la Orden (`npm run preview:roster`).

Para probar recuperación en el servidor local, `node scripts/soak-local-coop.mjs abbey 60` abre cuatro clientes de WebSocket y provoca tres reconexiones planificadas. La medición es solo local y no usa voz ni GPU. Las pruebas automatizadas no certifican red externa ni reconocimiento humano.
