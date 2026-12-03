# VADE RETRO! · Estado de beta

## 0.8.0A · Laboratorio G1

- Base estable preservada: `82f46d0055ccb0cb53df962b2b0baf0b337a65bf` (v0.7.2); no se modificaron la raíz de la demo, Vosk, rutas del Worker ni configuración Cloudflare.
- Implementación aislada en `public/holy-order/`: primera persona, dos pisos superpuestos, escalera continua en L con descansillo, puerta, colisión cinemática, vista general y grafo de navegación con puerta bloqueante. Grafo validado; no hay agente IA implementado.
- La primera planta aquí es un laboratorio de locomoción, no la abadía final del roadmap. Los materiales, la puerta y las velas usan geometría y texturas procedurales propias.
- Pruebas unitarias: puerta, ruta, colisión, sprint, recuperación y subida/bajada. G1 también requiere revisión visual y medición en PC objetivo.
- Pendiente antes de integrar G2: aceptación de G1, definición de presupuesto y prueba online separada. Sin red, voz portada, cuatro clases ni publicación en esta rama.

## Alcance de beta

P0: abadía de tres niveles, cuatro clases y una misión cooperativa de cabo a rabo. P1: hospital medieval y mansión si superan sus pruebas. P2 no condiciona la beta. Las pruebas de cuatro humanos y el despliegue aprobado no pueden sustituirse por simulación.

## Evidencia técnica de G1

- `npm test`: 3 pruebas de lógica cinemática y navegación.
- `npm run test:browser`: Chromium renderizó el laboratorio con WebGL2, abrió la puerta por teclado y llegó a 3,60 m por la escalera; además abrió la build autónoma sin peticiones HTTP. Las pruebas de simulación recorren también el descenso.
- El render de CI usa SwiftShader (software). Sus FPS no representan una GPU real ni prueban el objetivo de rendimiento.
- Prueba mínima de aceptación: descargar el HTML autónomo, abrirlo en Chrome/Edge y recorrer vestíbulo → puerta (E) → izquierda → escalera → coro. Comprobar el descenso, vista general, control de mouse y legibilidad. Registrar navegador, resolución, equipo y FPS orientativo. El siguiente gate evalúa el transporte de red; no publica la beta.

## 0.8.0B · Red cooperativa local (G2 técnico parcial)

- G1 auditado con pruebas automatizadas y captura anterior; sin medición en equipo objetivo. Autorizada la continuidad sin aceptación intermedia del dueño.
- Cuatro plazas exclusivas, salas por código, inicio por anfitrión tras cuatro listos, simulación compartida de locomoción/puerta, reconexión por 60 s y cierre de sesión al vencer una plaza activa.
- Autoridad local 20 Hz con snapshots 10 Hz y mensajes con versión. Reutiliza el mapa y movimiento de G1. Marcadores y vista táctica provisionales.
- Benchmark sintético: 1/5/8 salas, 60 segundos simulados cada una, 10 snapshots/s por cliente, ~10 KB/s por cliente en JSON en esta carga. Sin incluir transporte ni infraestructura. No constituye prueba de 60 minutos ni medición de Cloudflare.
- Pendiente del gate: WSS/HTTPS y costo de hosting real, pruebas humanas en redes separadas, comportamiento en red condicionada, predicción/reconciliación e interpolación. El laboratorio no incluye voz, sistema de misión o clases completas.
- Siguiente: preparar y validar laboratorios de clase separados sin esperar un servicio externo. No mezclar resultados de voz simulada con Vosk real.

- Evidencia de navegador G2: cuatro contextos de Chromium con roles distintos, sala lista, sincronización de puerta, movimiento y reconexión tras recargar. Prueba local, no cuatro jugadores humanos.
- Evidencia G3 inicial: banco de reglas de los cuatro oficios, tests de intentos únicos, consumo/recarga, pistas únicas y rescate interrumpible. No es G3 completo: falta adaptar la voz real, conectar al cliente 3D y al servidor, e integrar modelos y pelea real.
- Verificación de voz de alcance limitado: el puente consume resultados estructurados de Dual Flexible mediante la política original, conserva IDs/frases y no incluye texto o audio en el intento. Probado con fixtures, no con micrófono.
- Próximo: continuar G3 con la integración de controles y estados de clase en una escena; mantener el botón de ensayo fuera de la partida real. En paralelo al bloqueo externo, diagramar el mapa de abadía y desarrollar validador de rutas versionado antes de expandir a hospital/mansión.

## 0.8.0C · Clases en red local y abadía de ensayo
- G3 parcial: cuatro HUD de rol y acciones resueltas en servidor con alcance/línea de visión. La sala comparte pistas descubiertas, no envía la solución del atril ni la inscripción a otros roles antes de revelar. El protocolo no admite un veredicto de voz simulado como acción normal. Falta conectar captura real del sacerdote.
- En simulación controlada: puerta cerrada bloquea daño; otra clase no examina la inscripción; la lectura autorizada se comparte. En Chromium se verifica que las cuatro vistas de rol aparecen y el disparo autorizado descuenta un virote y aplica daño tras abrir la puerta.
- G4 parcial: blockout de 18 habitaciones en tres plantas, con cuatro escaleras, pasillos, atrio, túnel opcional representado por una compuerta y una ruta de extracción que no depende del atajo. Misma geometría para render y colisión en el recorrido de primera persona. El plano 3D permite consultar rutas con locks.
- Las pruebas de locomoción recorren las 23 conexiones en ambos sentidos cuando están abiertas. Se ensayaron las seis órdenes del puzle, error recuperable, descensos, tres sellos de ensayo y retorno al atrio. Esto no es playtest humano de 12–18 minutos.
- Pendiente: conectar al servidor el mapa y flujo de misión, amenazas y rescate en escena, micrófono real, caracterización y arte de producción, audio espacial, WAN, soak real, rendimiento y QA humana. No tocado main ni Cloudflare.

## 0.8.0D · Cooperativo de abadía y amenazas iniciales
- Selección de abadía en sala local; las cuatro plazas aparecen en el atrio. Colisiones y puertas de la misión son autoritativas; diario común con pistas obtenidas, sin solución expuesta, y límites por rol y posición.
- El devorador y la aparición permanecen inactivos hasta el descenso real a cripta. Usan navegación continua, preparación de ataques, alcance/visibilidad y recuperación. El devorador inflige daño físico; la aparición, corrupción. Sin arte o animaciones finales.
- La ruta opcional de túnel y el sello se resuelven separadamente. Reutilización de Vosk/AudioWorklet local optativa; el acto de ensayo fuera de línea no es mensaje aceptable en la sala. En red local el servidor comprueba rol, presencia, etapa, caducidad e intento, pero no escucha al jugador.
- Sin evaluación acústica humana ni partida de cuatro personas. No hay WSS externo. No se tocó producción.
- Automatización 0.8.0D: 26 unitarias/integración y 9 en Chromium. Con un dispositivo simulado de Chromium, el modelo Vosk real cargó y pasó la inicialización local; no se midió la aceptación de voz humana. La parte de red verifica permisos/posición, no que una persona pronunció la frase.

### 0.8.0E · G5 parcial
Arte procedural en el recorrido individual, audio localizado en el laboratorio de sala, y test técnico continuo de la misión co-op. El mapa de la sala sigue siendo una vista de diagnóstico; no confundir con el recorrido en primera persona. Faltan opcionales de la Abadía, perfil de GPU real y escucha/captura de cuatro humanos. G5 sigue abierto. P1 no se agrega todavía al selector ni a la versión estable.

### 0.8.0F · Cámara de Abadía cooperativa
La sala conserva su plano y suma cámara en primera persona usando la misma geometría y arte, giro y desplazamiento vinculados al servidor, siluetas de clases y amenazas, y avisos en el visor. Dos pruebas de Chromium confirmaron cuatro clientes y el cambio de modo con giro y movimiento autoritativos.

### 0.8.0G · Investigación opcional y extracción
La misión de Abadía cuenta con tres secretos opcionales y suministros limitados por rol, proximidad y presupuesto. El tercer sello destierra la aparición y la extracción exige reunir a los supervivientes activos. El test integral coloca al Inquisidor para cubrir al Sacerdote: el recorrido sin esa cobertura expuso que el devorador puede interceptar al Sacerdote junto a la reliquia. Al revisar cuatro pestañas se corrigió una excepción del HUD del Inquisidor cuando todavía no existe un devorador, y el navegador comprueba que no haya errores de página.

### 0.8.0H · Voz defensiva y ambiente por zona
Se integró la oración de repulsión con la misma captura local y autoridad de sala, sin confundirla con el sello de ancla. La Abadía tiene mezcla diferenciada y campana de apertura. La ruta automatizada cubre repulsión, intentos atados a propósito, destierro final, cuatro participantes y extracción. Siguen pendientes las partidas humanas, captura de voz espontánea, GPU objetivo y entorno privado remoto.

### P1 en ensayo privado · Hospital de la Misericordia
Primer blockout caminable de 21 salas, cuatro niveles y seis escaleras. Todos los conectores pasan en ambos sentidos cuando están abiertos, y el conducto tiene atajo con puerta física. La matriz ficticia admite una única respuesta en 36 semillas. El ensayo individual permite resolverla, estabilizar el relicario desde enfermería, sellar dos focos según la pista y extraer. El orden y la presión sobrenatural por zona son independientes del atajo. Sin sala cooperativa, amenazas, recursos, audio/voz ni evaluación humana. No se suma al selector ni se cierra G6.

### 0.8.0I · Hospital cooperativo experimental
Hospital usa estado autoritativo, presión de corrupción por zona, dos amenazas con navegación física, un diario de registros común, una matriz validada, estabilización por clase y dos intentos de voz con propósito, etapa y posición ligados al servidor. Extrae el grupo y no una plaza aislada. Solo el servidor local con la bandera experimental y su entrada explícita deja crear la sala. El selector normal, la Abadía y la demo estable no se publicaron ni cambiaron de alcance. Pruebas de cuatro plazas abarcan ambos órdenes mediante veredictos sintéticos; falta evidencia humana, remota y de GPU real. El Hospital todavía no pasa G6.

### 0.8.0J · Mansión de los Cuervos experimental
Mansión privada con 22 salas, cuatro plantas, seis escaleras y 30 conectores. Códice con seis semillas, alternancia de puertas con aviso, comprobación de cuerpos en umbral, muebles y retratos procedurales, y un acechante navegable que se detiene brevemente al perder visión. La prueba del servidor mueve a cuatro plazas, mantiene una puerta abierta bajo un cruce, resuelve el códice, valida los tres sellos mediante veredictos sintéticos, abre el túnel y completa extracción conjunta. No implica que la campaña esté publicada; faltan pruebas humanas, red remota, GPU de referencia y pulido de contenido. La Mansión tampoco aparece en el selector normal.

### Candidato local de revisión (no publicar)
Congelé el alcance mínimo para revisión en Abadía; Hospital y Mansión permanecen tras banderas privadas. Manifest reproducible de cinco HTML y baseline de simulación del servidor en `PRIVATE_PREVIEW_REVIEW.md`. La revisión humana, GPU, hosting y rollback real siguen pendientes. G7 técnico en curso; G8 y G9 abiertos.

### 0.8.0K · Auditoría de movimiento y accesibilidad
Se redujeron copias en el bucle autoritativo, preservando interrupción por movimiento y aislamiento de snapshots. Vista gótica respeta movimiento reducido; Inquisidor y Monja conservan botones y suman atajos de las mismas acciones. Rechazo de micrófono y reintento cubiertos por fixture. Ensayo de 20 minutos simulados por mapa registrado, aún sin medir 60 minutos de red real, GPU ni exactitud acústica.

### 0.8.0L · Legibilidad y recuperación
Señales físicas de navegación, vidrieras, reliquario e indicadores contextuales por clase y distancia. Seis modelos estilizados de ensayo están integrados a la vista cooperativa; sus piezas rígidas se agrupan por material. Se limpian teclas y rituales al perder foco, incluida la frase ya liberada que sigue en procesamiento local. La sala pide recarga si la bienvenida tiene otra versión. Cuatro clientes WebSocket sobre loopback sostuvieron 300 segundos reales y recuperaron tres roles sin duplicarlos. Todavía no son 60 minutos de red real ni una partida humana.

### Candidato privado · estado a 0.8.0V
La Abadía incluye cámara cooperativa y guía inicial por rol, perfiles visuales y volumen separado de ambiente y señales. Hospital y Mansión siguen experimentales. El paquete individual trae seis HTML autónomos, sin chat, micrófono ni conexión; los ensayos cooperativos se ejecutan por separado desde las fuentes en una sala local. El lanzador comprueba los recursos fijados de voz solo si se inicia con `--voice`; las instrucciones de Windows no equivalen a una prueba nativa.

Se sostuvo una sala en loopback durante 900 segundos reales con cuatro clientes automáticos y tres reconexiones. No hay un resultado válido de 60 minutos. Los ensayos de un sondeo lento y de una orden de movimiento retenida son dos pruebas distintas; no representan una partida WAN. Siguen abiertos el playtest de cuatro personas, la voz humana, el rendimiento en la GPU objetivo, la licencia de redistribución de recursos de voz, el entorno privado remoto y su rollback. No se publicó nada.

### 0.8.0W · teclado alternativo cooperativo
El perfil **Clásicos** sigue siendo el predeterminado. **Alternativos** intercambia el movimiento y la mirada entre flechas y WASD en la sala cooperativa, actualiza los avisos y no cambia las teclas de clase, interacción y voz. La elección es local y no altera a los demás ni a los HTML individuales. Es un aporte parcial a UX-017: todavía no hay remapeo arbitrario por tecla.

### 0.8.0X · resultado de partida
La sala presenta extracción, límite de tiempo, salida/ausencia de un compañero u otros finales según la decisión del servidor. Resume duración y progreso ya compartido, sin repetir nombres, códigos ni pistas. **Volver al vestíbulo** abandona la sala terminada; la próxima partida requiere una sala nueva. Es cobertura local parcial de ENG-013/GO-012, no aprobación humana de la experiencia.

### 0.8.0AA · siguiente paso de Abadía
La sala cooperativa muestra objetivo y avance por rol, tanto en el HUD de primera persona como en texto accesible junto al diario. Distingue búsqueda de pistas, sellos y extracción, incluidos aliados caídos y voz desactivada. Solo usa progreso ya compartido: no revela ubicaciones ocultas, pistas no encontradas ni el orden del atril. No cambia la simulación ni los otros mapas.

### 0.8.0AB · empaquetado local reproducible
Un único comando regenera la vista, comprueba los archivos y vuelca dos ZIP y un control de integridad. Solo funciona desde un checkout limpio y no altera la sala ni publica. La guía registra prerrequisitos, exclusiones y el alcance privado. Es un avance de REL-013, no la entrega de un RC aprobado.

### 0.8.0AC · sensibilidad del mouse
La cámara cooperativa ahora ofrece sensibilidad e inversión vertical locales, con valores acotados y retorno a los controles originales. No cambia el equilibrio, la simulación del servidor, la voz ni los HTML individuales. Cubre parte de UX-016 y ENG-018; no equivale a una prueba con jugadores reales y distintos ratones.
