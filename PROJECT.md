# Ultima Oratio — v0.2 Audio & Input Repair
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
