# VADE RETRO! · alcance congelado para revisión privada
**Estado: candidato local, no release candidate aprobada.** No publicar ni habilitar acceso público. La demo estable de referencia sigue en `82f46d0`; este trabajo no incluye deploy, costos ni soporte remoto.

| Contenido | Se puede revisar | No habilitar todavía |
|---|---|---|
| Abadía | Partida individual autónoma con encuentro, victoria/derrota y reintento; sala local de 4 plazas con primera persona, voz opt-in, amenazas y extracción | Beta externa hasta completar las partidas humanas, voz y hardware objetivo |
| Hospital | Ensayo autónomo y opción cooperativa local con bandera explícita | Selector habitual y beta externa |
| Mansión | Ensayo autónomo y opción cooperativa local con bandera explícita | Selector habitual y beta externa |
| Mapas adicionales | Fuera del alcance de esta revisión | No ampliar catálogo antes de medir los tres existentes |

A partir de este punto, el candidato mínimo conserva Abadía. Priorizar claridad, interrupciones, accesibilidad, rendimiento, resiliencia y pruebas sobre añadir mecánicas. P1 sigue aislado; corregirlo no cambia el selector aprobado.

Para el estado por requisito del roadmap y la decisión de publicación, consultá [Qué está verificado y qué falta](BETA_ACCEPTANCE.md).

## Artefactos y procedencia
- `npm ci`, `npm run verify:previews` y `npm test`. La verificación reconstruye seis HTML y escribe `dist/VADE_RETRO_PREVIEW_MANIFEST.json` con bytes, SHA-256 y el hash del lockfile. Los HTML son ensayos autónomos; las URLs visuales que enlazan la demo requieren clic, no son dependencias de ejecución.
- Three.js 0.180.0 (MIT según paquete instalado; licencia se incluye dentro de cada HTML 3D). ws 8.23.1 (MIT), servidor local. esbuild 0.25.10 (MIT) y Playwright 1.56.1 (Apache-2.0) son herramientas de compilación/pruebas.
- Texturas, utilería, retratos, geometría y efectos de la rama son procedurales. No se incorporaron paquetes de modelos, tipografías web, música comercial ni grabaciones.
- Vosk de voz local es opcional y se prepara aparte mediante archivos fijados por SHA-256. Ver `scripts/prepare-voice.mjs`. No viene en el ZIP ni HTML. Verificar la licencia de redistribución del modelo y su procedencia exacta antes de incluirlo en una distribución; este checkpoint no es esa autorización.

## Ejecución técnica
- `npm run test:browser` verifica render, salas y recorridos básicos. Agregá `VADERETRO_TEST_VOICE=1` y el modelo de voz preparado para cubrir inicialización de Vosk con micrófono sintético. No equivale a reconocimiento humano.
- `npm run bench:coop -- --map=abbey --rooms=1,8 --seconds=60` (también `hospital` y `mansion`). Un proceso, cuatro referencias sintéticas por sala, simulación de 60 s a 20 Hz y 10 instantáneas/s, sin WebSocket real, audio, red, combate intensivo ni GPU. En el entorno de desarrollo, ocho salas dieron aproximadamente 2,49 / 2,76 / 3,27 ms p95 de tick y 19,4 / 19,6 / 19,9 kB/s por cliente en datos de aplicación, respectivamente. No son mediciones de WAN, hardware objetivo, facturación ni capacidad máxima de producción.
- Ver `ABBEY_PLAYTEST.md` para evidencia humana. Para un futuro candidato, completar cuatro personas, habla real, Chrome/Edge Windows con GPU objetivo, redes diferentes, sesión sostenida, revisión de audio con auriculares y redeploy/rollback en staging autorizado. No se dio por verificado ninguno de estos puntos.

## Revisión de rendimiento y controles
Se eliminó la copia de inventarios, canales e historial en cada actualización de posición. En una segunda corrida del mismo banco, ocho salas registraron p95 de 1,21 / 1,16 / 1,25 ms de tick y el mismo volumen de salida, respectivamente. Una corrida independiente de 20 minutos **simulados** por mapa y una sala conservó 12.000 instantáneas por plaza sin vencer. Las variaciones de memoria observadas no demuestran ni descartan fugas; falta una sesión de 60 minutos reales.
La preferencia de movimiento reducido del sistema pausa adornos animados y parpadeo de luces sin quitar avisos. Las acciones de Inquisidor y Monja también se pueden activar por teclado. Un ensayo de navegador fuerza el rechazo inicial de micrófono y luego recupera Vosk sin salir de sala; no mide la exactitud acústica.

### Recuperación sobre transporte (0.8.0L)
Con `node scripts/soak-local-coop.mjs abbey 300`, cuatro clientes WebSocket sobre loopback sostuvieron cinco minutos de reloj y tres cortes planificados (Sacerdote, Ocultista y Monja). Hubo 2.971–2.976 instantáneas por plaza, p95 del ping de aplicación de 1,50–1,57 ms y p99 de brecha entre instantáneas de 112,3–112,5 ms fuera de las interrupciones deliberadas. No se usaron navegador, voz, GPU, persona ni red externa en este ensayo. Los fixtures Chromium separados comprobaron pérdida de foco, cancelación durante el procesamiento local y rechazo de una bienvenida de versión desfasada.

### Mantenimiento local (0.8.0M)
Un cierre intencional envía 1012 y permite volver al vestíbulo sin mostrar una sala obsoleta. Si el proceso sigue, la misma plaza se recupera antes del límite de 60 s; al alcanzar el límite se rechaza incluso antes del próximo tick. La validación de rollback local cambió de M a L en el mismo puerto de loopback, rechazó la reserva antigua y abrió una sala nueva de Abadía. Las salas no se guardan. Ver [ensayo y límites de reinicio](LOCAL_RESTART.md). No se probó staging ni producción.

### Legibilidad del cooperativo (0.8.0N)
La vista 3D ofrece un botón de texto grande con contraste reforzado y textos que se ajustan al ancho. La preferencia queda en ese navegador; puede cambiarse desde el teclado y no se guarda en el servidor. La ubicación y la interacción cercana se anuncian como texto cuando cambian, sin repetir cada instantánea. Las instrucciones distinguen movimiento, cámara, interacción y salida del control de mouse. El panel angosto y los formularios experimentales pasan a una columna. Esto no agrega controles táctiles ni sustituye una revisión humana con lectores de pantalla, distintas escalas y hardware objetivo.
Sin WebGL se conserva el vestíbulo y hay aviso comprensible; la cámara y la opción de HUD no se ofrecen en ese modo.

## Procedencia y avisos incluidos
El inventario de esta entrega está en `ASSET_LICENSES.csv`. El laboratorio 3D, la Abadía, el Hospital, la Mansión y la galería usan Three.js. Cada uno incluye el texto completo de su licencia además de la copia separada `THREE-LICENSE.txt` en el ZIP. El banco de clases usa lógica del juego sin Three.js. Al verificar la entrega, el manifest registra versión, aviso y SHA-256; falla si falta el texto en un HTML que lo requiere.

Ni `node_modules` ni los binarios de Vosk y del modelo de idioma se incluyen. Los recursos opcionales de voz tienen origen y hash fijados para el ensayo local, pero eso no acredita derechos de redistribución, incluidos los del modelo alojado por un tercero. Este inventario no autoriza una publicación ni cierra ART-005 para assets futuros.

## Reconstruir ambos ZIP de revisión
Desde un checkout de Git limpio, con Python 3, Git, Node.js y dependencias ya instaladas, ejecutá `python3 scripts/package-private.py 0.8.0AB`. En Windows la variante es `py -3 scripts/package-private.py 0.8.0AB`; la ejecución verificada fue en Linux. No se deben tener cambios sin confirmar, ni siquiera nuevos archivos fuera de los directorios ignorados. El comando no instala, no descarga, no abre el navegador ni publica.

Se reconstruyen y validan los HTML, el manifest y los avisos; se comprueba el ZIP extraído en memoria y se comprime el commit exacto de fuentes. Los dos ZIP y `VADE_RETRO_0.8.0AB_Control.json` quedan en `dist/`. El control incluye el commit, hash del manifest y SHA-256 de cada ZIP. `python3 -B -m unittest discover -s tests -p 'test_private_package.py'` prueba el empaquetador, incluyendo rechazo de una alteración y exclusión de recursos opcionales de voz. Esto no reemplaza la revisión de publicación.
