# Vade Retro! — Proyecto
Fase: mejora del prototipo v0.1; juego de terror individual estilo Doom mediante Canvas 2D y raycasting.
## Cambios
- Mouse: captura al iniciar desde el clic del usuario, feedback de Pointer Lock, alternativa de movimiento libre dentro de la escena y flechas. Esc libera, clic recaptura.
- Micrófono: selector de entrada, enumeración, prueba independiente de la partida, medidor en vivo, calibración, errores explicados, cierre de pistas al salir. Audio procesado en el dispositivo, no se graba ni transmite.
- Audio original sintetizado mediante Web Audio API: ambiente de tonos disonantes, viento, gruñidos con panorama estéreo, latidos de proximidad, pasos, ataque y repulsión. Volumen configurable; auriculares recomendados para evitar falsos rituales.
- Lanzador local Windows con Python 3, sin dependencias externas; mantiene el servidor en loopback.
## QA
Validación sintáctica Node.js y Chromium headless con MediaStream sintético: entrada, activación de ritual por señal, modo Espacio, fallback mouse, Escape, cierre de audio y permiso rechazado simulados; sin errores JS. El entorno bloqueó navegación localhost/file, por lo cual no se validó Pointer Lock nativo, permiso real ni webcam física. Audio no evaluado auditivamente.
## Limitaciones
Reconoce volumen sostenido, no palabras en latín. No hay multijugador. La música y los efectos son sintetizados, no grabaciones. Próximo paso sujeto a playtest: reconocimiento de palabras y ajuste audiovisual.

## v0.3 — Voice Lab
- Página independiente `/voice-lab.html`, enlazada desde el menú. Combate v0.2 por volumen intacto.
- Whisper Tiny multilingüe (Xenova/whisper-tiny, Transformers.js 3.7.2, WASM q8, Web Worker). Primera carga descarga librería/modelo; inferencia en dispositivo. Sin enviar audio a servidor de transcripción.
- AudioWorklet, muestras mono a 16 kHz, selector de dispositivo, medidor, recitación hasta 15 s, vista preliminar aproximada cada 4 s si el motor está libre, análisis final completo y reproducción del último audio en memoria.
- Comparación Levenshtein por palabra (normalización de acentos, mayúsculas, puntuación), errores de sustitución, omisión e inserción; score textual no mide pronunciación. Historial de 50 intentos en sesión, exportación JSON manual sin audio.
- QA: 7 casos de comparación y 2 comprobaciones de remuestreo ejecutadas; falta probar carga real de Whisper, inferencia en latín, AudioWorklet y UI en Chrome/Edge de producción. No se ha verificado URL Cloudflare.

## v0.4 — Vade Retro! / Live Voice HUD
- Marca visible VADE RETRO! en título, menú y Voice Lab. HUD visible encima del escenario de inicio, enlazado al laboratorio avanzado.
- Al probar el micrófono existente, se comparte su MediaStream y AudioContext con AudioWorklet; Whisper arranca automáticamente después de calibrar. No se solicita segundo permiso. Primera descarga requiere Internet; inferencia local.
- Detección de fragmentos con pre-roll, pausa de ~650 ms o máximo ~4 s; muestra última transcripción, idioma, comparación y tiempo. Cola acotada a último fragmento si CPU ocupada. No es streaming palabra por palabra. Botones pausa/reinicio/limpieza. Al jugar se desconecta el HUD sin cerrar el micrófono del combate.
- QA: 5 casos sintéticos de segmentación (silencio, voz, límite, ruido de fondo, pico breve) pasaron. Falta validar navegador, Whisper real, micrófono y despliegue Cloudflare. Combate por volumen permanece.

## v0.4.1 — Auditoría y reparación de carga Whisper
Fecha: 2026-12-02. Se revisó el código v0.4 y las fuentes de Transformers.js 3.7.2/3.7.6, incluido package.json, webpack y backend ONNX. La versión 3.7.2 existe; no se confirmó que la URL anterior devolviera 404. Riesgos confirmados en nuestra integración: un único CDN, dependencia implícita del runtime, caché forzada, timeout fijo durante carga, error poco granular y ausencia de inferencia de verificación. ONNX retiene una promesa de inicialización en el módulo, por lo que cada intento debe usar un worker nuevo.
- Transformers.js 3.7.6 fijado; import explícito del bundle transformers.min.js (incluye ONNX), WASM del mismo directorio/versión, un hilo, sin proxy adicional. q8 jsDelivr, q8 unpkg sin caché, fp32 jsDelivr sin caché como último recurso. Todos procesan audio localmente; los archivos del modelo siguen descargándose de Hugging Face. fp32 puede necesitar unos 152 MB solo en pesos y más RAM.
- Estado y watchdog por actividad (120 s), diagnóstico acumulado, prueba de inferencia con audio sintético antes de READY. HUD copia diagnóstico; ambos clientes usan un controlador común.
- QA: 11 comprobaciones del controlador con workers simulados (arranque, fallback limpio, mensajes obsoletos, ready, envío/resultado, parada, timeout, precisión alternativa, error acumulado, renovación/limpieza del watchdog). No se reprodujo el error original ni se ejecutó el modelo real por falta de acceso de red del entorno de pruebas. No hay URL Cloudflare verificada. Combate por volumen sin cambios.

## v0.4.2 — Same-origin model delivery
Playtest 0.4.1: tres perfiles fallan con Failed to fetch en descarga/model sessions, no al importar librería. El recurso específico no estaba registrado; no confirma CORS ni bloqueo de Hugging Face. Todos compartían descarga directa de Hugging Face. Se agrega Worker Cloudflare con rutas GET/HEAD estrictamente permitidas para archivos Whisper Tiny q8 y runtime 3.7.6. Streaming de respuestas; sin upload de audio ni proxy arbitrario. Primer perfil usa mismo dominio y caché; segundo sin caché; tercero descarga directa q8. Se elimina fp32 como fallback de red. Diagnóstico incluye URL/HTTP y preflight config Whisper. Requiere deploy de Workers con wrangler.jsonc y src/worker.mjs; no se agregan bindings externos ni secretos. QA: 10 casos de rutas y 2 comprobaciones MIME; despliegue e inferencia reales pendientes. Modelo q8 encoder ~10.1 MB y decoder merged ~30.7 MB (supera límite de 25 MiB por asset estático); no se incluyó binario en GitHub. Dependencia upstream persiste del lado Cloudflare. Combate intacto.

## v0.4.3 — Responsive viewport layout
URL oficial indicada por el propietario: https://vaderetro.nickuz.workers.dev/ (verificación HTTP pendiente). Se elimina límite de 1100 px del juego y se adapta al área útil, no a la resolución física del monitor. Escenario fijo 16:9, canvas lógico 640×360; HUD relativo al escenario (cqw), no al ancho global. Menú escritorio amplio con Voice HUD lateral; pantallas pequeñas con menú y diagnóstico apilados, sin esconder controles y con scroll natural. Partida usa el mayor rectángulo 16:9 que entra entre cabecera/pie; botón pantalla completa opcional. Voice Lab más adaptable. Sin cambios de combate, audio, Whisper ni backend. QA: estructura y anclas verificadas, prueba visual en navegadores/monitores reales pendiente.

## v0.5 — Push-to-talk & audio capture
- Space abre libro durante partida; mantener para recitar, soltar para repeler si acumuló 0.8 s de señal sobre umbral (no texto, sigue siendo prueba por volumen). Máximo 12 s. Una repulsión por pulsación. Libro sube/baja suavemente. Pérdida de foco cancela. Modo sin mic sigue disponible.
- Whisper permanece precargado con el mismo worker que funciona en v0.4.3, sin inferencia ambiental. AudioWorklet separado recibe órdenes start/stop/cancel y no emite muestras fuera de captura; fragmento final se vacía al soltar, cola máx. 2 sin reemplazo. Texto diagnóstico en juego; opción continua voluntaria solo menú. Medidor de volumen existente permanece activo; micrófono con permiso abierto hasta salir.
- Procesamiento de oración completa (hasta 12 s), remuestreo a 16 kHz existente, sustracción de DC, ganancia normalizada acotada ×0.1–12 y pico ≤0.92, descarte de señales insuficientes, métricas RMS/pico/saturación, reproducción del audio procesado en menú. Advanced Lab usa normalizador. No se agregan API ni tokens pagos. No se cambia modelo, backend ni rutas Cloudflare para preservar carga confirmada por usuario. No se valida pronunciación aún.
- QA: pruebas sintéticas de buffer y normalización (8 aserciones), anclas de integración. Falta playtest de audio físico y navegador, inferencia y despliegue HTTP. URL oficial https://vaderetro.nickuz.workers.dev/
