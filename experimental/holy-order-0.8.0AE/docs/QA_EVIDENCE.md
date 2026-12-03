# VADE RETRO! · registro técnico y siguientes controles
La columna «hecho» solo incluye pruebas reproducibles. Los casos sintéticos no son partidas humanas.

| Caso | Hallazgo y corrección | Evidencia |
|---|---|---|
| VR-QA-01 | El HUD del Inquisidor fallaba antes de activar un devorador. Ahora distingue exploración sin objetivo. | Sala Abadía de cuatro navegadores, sin errores de página |
| VR-QA-02 | Se podía pedir extracción sin reunir a la Orden. Ahora exige a los participantes vivos en la salida y comprueba derribos pendientes. | Casos de partida completa y salida prematura en Node |
| VR-QA-03 | La IA podía abandonar su ruta al volver a planificar desde el punto de inicio. Ahora conserva los tramos hasta que cambie el objetivo. | Persecución continua y recorrido completo |
| VR-QA-04 | Una puerta de la Mansión podía ser injusta si cerraba con alguien en el umbral. El nuevo camino se abre antes; el cierre espera cruce y avisa. | Matriz de puertas y partida sintética de Mansión |
| VR-QA-05 | La vista y los efectos impedían jugar cómodamente sin mouse. Conservan avisos de texto, flechas, botones y atajos por rol; respetan reducción de movimiento. | Playwright verifica giro y ataque por teclado; confort humano pendiente |
| VR-QA-06 | El inicio tras denegar micrófono debía dejar la sala usable. El fixture verifica rechazo, reintento y apagado. | Chromium, Vosk fijado y dispositivo sintético |
| VR-QA-07 | El tick copiaba objetos innecesarios al mover una clase. El bucle conserva autoridad y prueba la interrupción de un canal. | Pruebas de sesión y banco sintético antes/después |
| VR-QA-08 | Una tecla repetida tras perder foco podía volver a activar movimiento; una captura liberada podía seguir procesándose tras cambiar de pestaña. Ahora se eliminan movimientos retenidos y se cancela captura o procesamiento. | Fixtures Chromium de foco y micrófono sintético; Alt+Tab físico pendiente |
| VR-QA-09 | Una bienvenida de versión desfasada podía abrir una sala que no recibiría instantáneas posteriores. Ahora no se guarda el token y se pide recargar. | Fixture Chromium separado, sin modificar el servidor real |
| VR-QA-10 | Se comprobaron tres reconexiones conservando rol, identidad e instancia de la Abadía sin crear plazas duplicadas. | Cuatro WebSockets reales sobre loopback, reloj real; no usuarios remotos |

## Pendientes que no se dan por aprobados
- P0 lanzamiento: cuatro personas, audio real, GPU de referencia, una red privada remota con costos autorizados y recuperación/rollback medidos.
- P1 alcance: Hospital y Mansión fuera del selector normal. Faltan partidas humanas por mapa y validación de ritmo, consumibles, arte y audio.
- QA local siguiente: sesión WebSocket sostenida en tiempo real, reintento al final de la reserva, cierre informado, foco/Alt+Tab y perfil de fotogramas. No ejecutar pruebas contra servicios públicos.

### 0.8.0M · vencimiento y mantenimiento local
- Reloj inyectado: reconexión a 799 ms con reserva de 800 ms conserva ID y época y renueva el token; a 800 ms se rechaza sin esperar al tick de limpieza. La duración real de la reserva sigue en 60 s.
- SIGTERM real sobre proceso hijo local: cierre 1012 antes de salir con estado 0, reapertura del mismo puerto y rechazo del token anterior. Ensayo adicional M → L desde fuentes separadas en loopback: comenzó una nueva sala Abadía, con build L y época nueva.
- Estos ensayos no son un reemplazo de las pruebas humanas, del transporte de 60 min ni del rollback de staging.

### 0.8.0O · diagnóstico local optativo
El jugador puede exportar un JSON de su pestaña con percentiles de cadencia visual, pings, bytes de instantáneas y recuperación. Es un instrumento para recoger evidencia futura: ni los tests de exportación ni la cadencia de Chromium en software cumplen por sí mismos el gate de GPU, voz, WSS o playtest humano.

### 0.8.0P · pérdida de la vista WebGL durante una partida
Si se pierde el contexto gráfico, el cliente interrumpe entradas sostenidas y rituales pendientes, libera el mouse si estaba capturado y no registra la pausa como un fotograma lento. La sala sigue recibiendo instantáneas y los demás jugadores no quedan pausados. Si WebGL vuelve, la escena se dibuja de nuevo sin cambiar de rol, partida o token, sin recapturar el mouse. Si no vuelve, el aviso indica recargar para intentar recuperar la plaza dentro de la reserva normal. La prueba usa el ciclo WebGL real de Chromium, provocado con su extensión de QA; no mide una falla de controlador ni garantiza que un dispositivo pueda restaurar el contexto.

### 0.8.0Q · avisos de conexión
Dos respuestas consecutivas de al menos 150 ms activan el aviso de lentitud; dos de hasta 120 ms lo retiran. Al siguiente sondeo tras 6,5 s sin una respuesta reciente se retira el número obsoleto y se avisa por separado, sin declarar que el socket se cerró ni interrumpir la partida. Se reinicia la lectura al reconectar o volver a la pestaña. El ensayo Chromium reenvía los mensajes a un servidor real de juego en loopback y demora o descarta únicamente las respuestas a los sondeos. No simula pérdida de paquetes TCP, no modifica la calidad de una conexión real y no acredita la meta WAN. El tiempo es ida y vuelta de mensajes, no latencia entre una acción y su efecto.

### 0.8.0V · acción normal retenida antes de enviarse
Cuatro clientes WebSocket conectados a una sala real de la Abadía en loopback ven al Sacerdote en la misma posición mientras su orden de caminar espera al menos 200 ms en el cliente de ensayo (pausa configurada: 220 ms). El tick sigue corriendo durante la espera. Tras enviar esa entrada normal, los cuatro ven el mismo primer tick que la confirma y la misma nueva posición. Después de una orden de detenerse, la posición queda estable. Esto prueba el estado autoritativo bajo una demora previa al envío, no la respuesta del visor ni una red real con pérdida de paquetes, jitter o latencia medidos.

### 0.8.0W · perfil alternativo de teclado
En una sala real de Chromium, el perfil Clásicos conserva el movimiento con WASD y el giro con flechas. En Alternativos, el movimiento con flechas llega al servidor y el giro funciona con WASD en primera persona. Cambiar en medio de una pulsación limpia el estado anterior y volver a cargar conserva la elección de esa pestaña/navegador sin cambiar la de otros jugadores. Comprobar accesibilidad con personas y distintos teclados físicos sigue pendiente.

### 0.8.0X · resultado real en el navegador
Cuatro clientes de Chromium entran a una sala Abadía real en loopback y reciben un resultado con límite acortado solo desde la configuración de los ensayos. Verifican resultado, duración, progreso público, anuncio accesible y regreso al vestíbulo con una nueva sala. La prueba pura cubre extracción y otros motivos; no equivale a cuatro personas completando el ritual con voz.

### 0.8.0Y · procedencia de la entrega
El verificador coteja la versión de Three.js instalada contra el lockfile y lee el texto completo del paquete. Exige el aviso en los cinco HTML 3D y guarda el mismo texto por separado con su hash. El banco de clases no lo necesita. Una prueba descarta un aviso truncado y una versión que no coincide. El inventario separa componentes realmente empaquetados de herramientas locales y del motor/modelo de voz pendientes de revisión.

### 0.8.0AA · claridad del objetivo de Abadía
Cuatro contextos Chromium reciben el contador de la misión activa y pasos distintos por rol. El contador y la instrucción se muestran en primera persona con el HUD ampliado y desaparecen al terminar. Las pruebas de lógica cubren fases, voz desactivada, aliados caídos, retorno al atrio y exclusión de información oculta. Claridad y ritmo con personas reales siguen pendientes.

### 0.8.0AC · cámara en primera persona
El test coloca al Sacerdote en una Abadía local real y captura el puntero en Chromium. Con movimientos de mouse sintéticos bajo esa captura, verifica el giro vertical anterior al 100% y el cambio de sentido y magnitud al 200% con inversión. Comprueba aislamiento de clientes, persistencia y botón de restablecimiento. No hay medición de latencia del ratón físico ni validación ergonómica humana.
