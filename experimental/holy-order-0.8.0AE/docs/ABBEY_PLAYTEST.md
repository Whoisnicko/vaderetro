# Playtest de Abadía del Silencio · beta privada
**No publicar ni aprobar G5 a partir de esta lista.** La suite técnica no reemplaza tres partidas humanas ni la medición en la GPU objetivo.

## Antes de jugar
1. En el checkout privado: `npm ci`, `npm run build:lab`, `npm run prepare:voice` y `npm run serve:coop:voice`.
2. Abrí `http://127.0.0.1:8913/holy-order/coop/` en Chrome o Edge. El servidor está limitado a este equipo: no envíes esa URL a jugadores en otras máquinas ni abras puertos públicos. Para cuatro personas remotas hace falta un entorno privado autorizado con WSS; registrar como no ejecutado si no existe.
3. En el host seleccioná **Abadía del Silencio**, elegí un rol por plaza y usá el código en las otras sesiones. Los cuatro marcan **Estoy listo**. En cada sesión, decidí si habilitar efectos; solo el Sacerdote necesita activar reconocimiento de voz. Usa Espacio para sellar y F para repeler a la aparición. No conservar grabaciones, transcripciones ni credenciales en el reporte.

## Guión y variantes
- Partida 1, ruta principal sin secretos. Ocultista registra tres pistas y prueba el atril. Sacerdote prueba una frase equivocada y una correcta. Inquisidor cubre la cripta. Los supervivientes vuelven juntos. Objetivo orientativo: 12–18 minutos.
- Partida 2, exploración. Probar las dos escaleras superiores, diario, depósito de velas, suministros por clase y palanca. Confirmar que no se consume una reserva si el inventario ya está lleno. Salir por túnel.
- Partida 3, fallos recuperables. Probar desconexión breve y reconexión al mismo rol; derribo, rescate y recuperación; giro con teclado y con mouse; intento de extracción prematuro, reencuentro en el atrio. Si es posible, probar dos condiciones de ruido de fondo sin guardar voz.

## Qué anotar por partida
| Dato | Registro |
|---|---|
| Resultado y duración | completa, falló, bloqueada; minutos |
| Plataforma | navegador, GPU/CPU, resolución; sin nombres de sesión |
| Primer desvío o tramo poco claro | planta, sala, síntoma, instrucción que faltó |
| Voz | esperada/rechazada/indeterminada por intento, sin transcripción |
| Audiovisual | luces legibles, alerta bien orientada, interferencia con voz |
| Rendimiento | p95 de tiempo de cuadro en atrio, escalera y combate; especificar equipo |
| Recuperación | resultado de reconexión, rescate y salida en equipo |

## Automatizado y separado
`npm test` verifica colisión, roles, ruta completa en simulación de servidor y progreso sincronizado. `VADERETRO_TEST_VOICE=1 npm run test:browser` verifica WebGL, HTML autónomo, cuatro contextos de navegador, audio PCM y que Vosk se inicializa con micrófono sintético. Agregar `PLAYWRIGHT_BROWSERS_PATH` si Chromium se instaló en una ruta local. Estas pruebas no producen un resultado de playtest humano ni de red remota.

## Cómo tomar una medición técnica en el navegador
1. Ya dentro de una partida, abrí **Medición técnica de esta pestaña** debajo de la escena y elegí **Empezar medición**. Activa solo si decidís medir. Volvé a enfocar la escena para mover y apuntar.
2. Recorré atrio, escaleras y combate. Si querés comparar dos tramos, descargá uno antes de reiniciar la medición del siguiente. Anotá en la ficha del playtest si estabas mirando el plano, en primera persona, con otra pestaña abierta o probando un corte de conexión.
3. Elegí **Detener medición** y **Descargar informe local**. El archivo es JSON. No se guarda en el servidor ni se recuerda al recargar. No contiene nombres, código de sala, credenciales, audio, transcripciones ni identificadores del equipo. Anotá navegador, GPU y resolución aparte si decidís compartirlos.

`firstPersonRender.intervalMs` registra el intervalo observado entre dos imágenes solicitadas por el juego en primera persona (no tiempo de GPU ni estabilidad a 60 FPS: la versión limita esa vista a 30). El desglose por sala solo incluye intervalos cuyos dos extremos pertenecen a la misma sala; excluye el cambio a plano, pestaña oculta y el primer cuadro al recuperarse, pero conserva demoras durante el juego. Las cifras p50 y p95 se redondean hacia arriba en bandas de 2 ms, con techo de 2.000 ms y un contador de desbordes; el máximo no se corta. Un valor nulo indica que no hubo muestras. `localConnection` mide ida y vuelta de mensajes, cortes, recuperaciones y volumen JSON recibido por esta pestaña, sin sobrecarga de transporte; los bytes por segundo usan todo el tiempo medido, incluidos los cortes. El informe de una pestaña no reemplaza medir cuatro personas hablando, rendimiento de la GPU objetivo o conectividad remota.

### Primera partida sin spoilers
En la sala, elegí Abadía del Silencio y abrí **Primera partida en la Abadía** para ver los controles y el primer paso de tu clase. La ayuda no se abre sola, no impide marcarte listo y sigue disponible durante la partida. No contiene el orden de los sellos ni rutas secretas. Probá si una persona que no leyó este documento entiende su primer objetivo con esa ayuda y el diario. Registrá qué instrucción faltó sin tomar las pruebas de interfaz por una validación humana.

### Resolución y mediciones comparables
En la sala local, **Resolución 3D → Liviana** reduce el ancho y alto del dibujo interno al 70% de Normal: aproximadamente 49% de los píxeles para la misma ventana. Conserva el tamaño de la escena y de las letras, los controles, la colisión y la partida. La elección queda en ese navegador; para volver al aspecto original elegí **Normal**. Una prueba compara dimensiones reales del lienzo, no los FPS del equipo.

Si comparás rendimiento, exportá el diagnóstico de Normal antes de pasar a Liviana y empezá otra medición para la segunda pasada. El campo `firstPersonRender.profilesObserved` identifica los modos que aportaron muestras. Si aparecen ambos, el agregado corresponde a una pasada mixta y no sirve para comparar calidad contra calidad. La cadencia de primera persona sigue limitada a 30 FPS en esta versión.

### Escuchar la partida sin tapar la voz
Con **Efectos: activos**, abrí **Volumen del juego** para ajustar ambiente y efectos/avisos por separado. Si bajás los avisos, seguí los avisos visuales del HUD. Ambas preferencias quedan en este navegador; no activan el audio ni el micrófono al recargar. Durante capturas y procesamiento, el juego reduce el ambiente a un 16% y los efectos a un 38% de sus niveles elegidos, y los recupera al terminar. Esto no cambia la ganancia del micrófono ni demuestra mejor reconocimiento de voz. Probá con tus auriculares y compará comodidad, claridad de alertas y ruido de fondo.

### Teclado alternativo
En la sala cooperativa, **Controles de teclado → Alternativos** mueve al personaje con las flechas, tanto en el plano como en primera persona. En primera persona, WASD (o el mouse) maneja la mirada. Shift, E, los atajos de clase y las teclas de voz no cambian. El perfil queda guardado en ese navegador; elegí **Clásicos** para volver a WASD como movimiento. Después de cambiar, volvé a enfocar la escena y presioná de nuevo la tecla. Los HTML individuales conservan sus controles originales.

### Después de la partida
El **Informe de la Orden** aparece arriba de la escena y distingue una extracción de un tiempo agotado o una sala interrumpida. Resume el tiempo de juego en el servidor y los sellos confirmados. Si empezaste una medición, descargala antes de cerrar la pestaña. Para iniciar otra partida, usá **Volver al vestíbulo** y creá otra sala.

Durante la partida, mirá la esquina superior derecha para ver el próximo paso y cuántas pistas o sellos completó el equipo. El texto junto al diario da la misma indicación en detalle. Anotá si alguien encontró su siguiente acción sin leer la guía voluntaria. La indicación no reemplaza leer y resolver las pistas.

### Ajuste del mouse cooperativo
En **Mouse en primera persona**, la sensibilidad va de 50% a 200%. El 100% conserva el giro anterior. **Invertir mirada vertical** cambia solo el eje arriba/abajo del mouse: no cambia el teclado, la velocidad de caminar ni la voz. Los valores se guardan en ese navegador. **Restablecer mouse** vuelve al 100% sin inversión. Si estás dentro de la escena, liberá primero el mouse con Esc para ajustar los controles.
