# VADE RETRO! — THE HOLY ORDER
## Roadmap maestro de producción · Beta privada 0.9.0 · 30 días

**Revisión:** 1.0 · 3 de diciembre de 2026<br>
**Estado:** planificación para aprobación; no es una implementación ni una certificación de funcionalidades futuras.<br>
**Género:** terror y acción cooperativa asimétrica, primera persona, Europa medieval ficticia.<br>
**Objetivo:** entregar una beta jugable desde el navegador con cuatro clases, escenarios tridimensionales extensos y verticales, investigaciones, exorcismos y extracción cooperativa.<br>
**Plataforma:** PC (Chrome y Edge como primera matriz), HTTPS; teclado y mouse. Sin instalación del juego.

---

## Índice rápido

0. Alcance, punto de partida y métricas
1. Stack, arquitectura y motor 3D
2. Multijugador y backend
3. Los cuatro personajes
4. Arte, modelos, animaciones y assets
5. Editor web y tres mapas por plantas, puzzles y secretos
6. Bestiario, director de terror, misiones y balance
7. Sonido y música
8. UX, accesibilidad y tutoriales
9. Rendimiento
10. QA integral, seguridad y privacidad
11. Distribución y operaciones
12. Calendario de 30 días, hitos y dependencias
13. Protocolo de trabajo paralelo
14. Riesgos, recortes y expansión posterior
15. Checklist final de beta
16. Fuentes técnicas y licencias
17. Decisiones a aprobar

**Control de seguimiento:** 504 ítems marcables con ID único: 453 tareas de producción/expansión/operación, 30 controles diarios y 21 verificaciones finales. Los controles de hito vuelven a comprobar tareas anteriores; no son trabajo adicional independiente. Las tareas P2 no son exigibles para la beta. Cada ID lleva un estado explícito. Los ítems no auditados siguen PENDING, aunque ya exista trabajo relacionado. Los estados no cierran criterios por sí mismos.

## 0. Cómo usar este documento

Este es el backlog maestro (lista de trabajo pendiente), el calendario, la guía de producción y el contrato de aceptación de la beta. Cada tarea tiene un identificador estable. Marcar `[x]` **solo después de verificar** el resultado y registrar evidencia: commit, captura real, informe de pruebas, enlace de preview o sesión de cuatro jugadores. No marcar una tarea simplemente porque se generó código o una ilustración. Las pruebas técnicas no equivalen a aprobación humana ni autorización de publicación.

- **P0:** bloquea la salida de cualquier beta; si falla, no publicar como beta estable.
- **P1:** alcance de la beta objetivo de tres mapas; se puede retirar una función o mapa entero de la selección pública si no cumple sus pruebas. Registrar el recorte y no anunciarlo como terminado.
- **P2:** expansión opcional; no consume capacidad antes de cerrar P0/P1.
- **Hecho de referencia:** capacidad existente del prototipo 0.7.2, no implica que esté portada a 3D ni a red.
- **Responsables sugeridos:** ENG (motor, arquitectura y herramientas), NET (red, backend y seguridad), ART (modelado, iluminación, interfaz, sonido), DESIGN (mapas, misiones, puzzles y balance), QA (pruebas y lanzamiento). Una persona puede asumir varias funciones, pero el trabajo no se vuelve paralelo por asignarle más nombres.

### Estados y registro único

- **PENDING**: sin cierre ni evidencia revisada para este ID; puede existir trabajo aún no clasificado.
- **IN_PROGRESS**: se está ejecutando. **PARTIAL**: evidencia o implementación parcial. **IMPLEMENTED**: implementación completa pendiente de comprobación.
- **TECH_VALIDATED**: criterios técnicos confirmados con evidencia reproducible. **USER_VALIDATED**: playtest humano explícito aceptado. **BLOCKED**: dependencia pendiente con motivo registrado.
- Los cambios por ciclo quedan al pie de este archivo. [BETA_ACCEPTANCE.md](BETA_ACCEPTANCE.md) es un corte histórico de la evidencia, no un registro paralelo de estados. [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) índice cronológico; [HANDOFF.md](HANDOFF.md) indica cómo verificar y retomar.

### Base contrastada

- GDD de referencia: `GDD_The_Holy_Order_v0.1.md` del 03/12/2026 y su playbook. Mantiene cuatro roles exclusivos, primera persona, vida/corrupción, recursos finitos, secuencias de tres frases conocidas, sala privada y reconexión a validar.
- GitHub `main` consultado durante la preparación de este documento: `82f46d0055ccb0cb53df962b2b0baf0b337a65bf`, v0.7.2 Auto Cast. `public/index.html` confirma esa versión; `wrangler.jsonc` sirve assets con Worker y rutas de voz. No hay binding Durable Object en esa configuración. No se auditó toda la base de código en esta fase.
- Playtest de referencia v0.7.2: `vaderetro-session-mx71r8mf-1.json`: victoria, 5 repulsiones automáticas aceptadas de 5 cierres automáticos, 2 intentos manuales rechazados, 100 HP, 31,96 s de simulación, 0 errores técnicos registrados. La demora media de cierre automático a validación es 110,6 ms; silencio observado 392,4 ms de media; suma estimada 503 ms. Sin grabaciones ni verdad de referencia independiente; no es evidencia de precisión universal ni de sincronización multijugador. Preservar estos flujos y el límite de una activación por pulsación.
- Demo actual: https://vaderetro.nickuz.workers.dev/ (prototipo individual, no beta cooperativa).
- Repositorio: https://github.com/Whoisnicko/vaderetro
- Commit base: https://github.com/Whoisnicko/vaderetro/commit/82f46d0055ccb0cb53df962b2b0baf0b337a65bf

### 0.1 Alcance realista de un mes

La meta es una **beta privada completa en su alcance**, no un juego comercial acabado con campaña de decenas de horas. Tres mapas grandes con arte detallado, cuatro clases, combate, voz y red en 30 días constituyen un objetivo de alto riesgo. Propongo cuatro líneas paralelas de producción: motor/red, arte/escenarios, diseño/contenido y QA/integración. Estimación de planificación, sin conocer equipo ni disponibilidad: alrededor de 90–120 jornadas-persona de trabajo concentrado para el objetivo de tres mapas; una persona en 30 días calendario dispone de bastante menos. No sumar tareas en paralelo si el mismo responsable es el cuello de botella. La IA ayuda a generar y revisar código y assets, pero las pruebas humanas y el control artístico siguen siendo necesarios.

**Beta mínima (P0):** cuatro roles jugables y cuatro personas conectadas, una abadía completa de tres niveles, partida repetible desde lobby hasta resultados, dos familias de amenaza y final de misión, acertijos con soluciones verificables, arte estilizado coherente, audio, controles, tutorial, fallbacks y despliegue HTTPS probado.

**Beta objetivo (P1):** añadir hospital medieval y mansión embrujada, cada uno de tres o cuatro niveles, tres misiones completas y diferentes, amenazas adicionales, secretos, dificultad y variedad de pistas. Los tres mapas deben estar terminados para anunciar la beta de tres escenarios. No publicar un mapa vacío con nombre de misión completa.

**Fuera del alcance mensual (P2):** campaña narrativa larga, mundo abierto, diez mapas únicos, matchmaking público, bots cooperativos sofisticados, progreso persistente complejo, clases adicionales, fotorealismo AAA, móvil/VR, doblaje multilingüe, contenido generado en vivo por IA, chat de voz integrado y PvP. Se pueden documentar sin implementarlos.

### 0.2 Métricas de salida iniciales (objetivos, no mediciones)

| Área | Objetivo de aceptación |
|---|---|
| Sala | 4 jugadores reales en redes distintas, 1 plaza por clase; no iniciar sin roles imprescindibles; reconectar dentro de 60 s o resolver abandono con extracción/reinicio |
| Duración | Abadía 12–18 min inicialmente (hasta 22 al aprender); hospital/mansión 18–25 min, ajustar con pruebas |
| Mapas | 3 plantas/niveles mínimo por mapa; rutas horizontales y verticales; secretos opcionales; nada obligatorio inaccesible |
| FPS | Meta 60 FPS a 1080p calidad media en equipo de referencia; mínimo jugable 30 FPS calidad baja; medir p95 de tiempo de frame, no solo promedio |
| Red | Simulación inicial 20 ticks/s; snapshots 10–15/s; objetivo p95 RTT (ida y vuelta) <150 ms en región de prueba; tolerar 200 ms y 2% pérdida simulada sin corrupción de estado; no prometer latencia mundial |
| Voz | P95 cierre→decisión ≤350 ms en Vosk objetivo, y silencio→efecto local estimado ≤900 ms; añadir medición de confirmación de servidor. Comparar con 0.7.2 en mismo hardware/clip. Objetivos ≥90% de positivos y ≤5% negativos en corpus etiquetado; demostrar con intervalos y tamaño de muestra |
| Carga | Primer menú <5 MB transferidos excluyendo audio/modelo diferido; primer mapa 15–30 MB comprimidos como objetivo; modelo Vosk se descarga aparte (~40 MB según referencia); cada asset estático <25 MiB, preferir <10 MiB |
| Estabilidad | 10 sesiones completas con 4 humanos, al menos 2 por mapa habilitado; 60 min de soak (prueba sostenida) con 4 clientes; 0 P0/P1 críticos abiertos |
| Diversión | Mediana ≥4/5 en encuesta de diversión y claridad; decisión relevante por rol cada 30–60 s en fase activa; 0 esperas obligatorias largas sin alternativa |
| Accesibilidad | UI y controles remapeables; alto contraste, subtítulos/señales redundantes, volumen separado, opción movimiento reducido; ruta alternativa explícita a micrófono cuando sea viable sin falsear equivalencia |

---

## 1. Motor y stack tecnológico: decisión propuesta

### 1.1 Por qué migrar de 2.5D a 3D

La demo actual dibuja un escenario de tipo raycasting en Canvas (2.5D). Es ideal para comprobar la voz, pero el objetivo nuevo exige escaleras transitables, habitaciones superpuestas, balcones, diferentes alturas de personajes, objetos e iluminación espacial. Extender el render anterior sería costoso y generaría deuda técnica. Mantendremos el prototipo como referencia estable y construiremos un cliente 3D separado, reutilizando voz, políticas, grabación y telemetría. No es una actualización de gráficos de un botón: hay que portar cámara, mundo, interacciones y combate, con pruebas de paridad.

| Capa | Elección inicial | Razón / restricción |
|---|---|---|
| Render | **Three.js + WebGL2**, JavaScript ES modules | 3D real desde navegador, GLB/glTF, animaciones, instancias, luces. Three.js es una biblioteca de render, no motor de juego completo; desarrollar sistemas propios. |
| Alternativas | Babylon.js (alternativa si spike falla), Godot/Unity no prioritarios | Babylon tiene más sistemas incluidos; migrar de estrategia solo antes del día 4. Godot/Unity suelen requerir editor y pipeline de exportación; no encajan tan bien con desarrollo web sin instalar. |
| Física | Colisión cinemática compartida en JS: cápsula/aproximación conservadora, cajas, suelo/rampa y prueba de barrido; sin físicas de cuerpos rígidos en beta | Servidor y cliente usan mismo código de colisión y datos. Stair mesh visual + rampa física, volúmenes explícitos por planta. No confiar en la malla visible. Rapier opcional solo si spike demuestra compatibilidad y necesidad; no mezclar simulaciones. |
| Navegación IA | Grafo de habitaciones/portales, nodos por planta, A* (ruta de menor coste) y waypoints | Permite puertas, rampas, ascensos, desvíos y comprobación de accesibilidad; distinto perfil de navegación por amenaza. |
| Animación | `AnimationMixer`, glTF esqueleto compartido + clips; interpolación de snapshots | Evita generar una animación distinta para cada instancia; procedurales sencillas como fallback. |
| Escenarios | Editor web propio de blockout y datos JSON + kit modular GLB | Diseñar, rotar, mover y exportar habitaciones sin Blender. Blockbench Web para props/modelos manuales. No usar un mapa gigante como una sola malla. |
| Audio | Web Audio API (AudioContext, PannerNode, buses, reverberación simple) | Audio posicional, distancia, atenuación, filtrado por puerta; audio local separado del micrófono. |
| Voz | Vosk local actual, dual flexible, Auto Cast 300 ms, AudioWorklet, fallback manual | Reutilizar sin cambiar reconocimiento por defecto. Whisper alternativo local se mantiene fuera del flujo principal si no cabe en presupuesto; QA compara paridad. |
| Red | WebSocket seguro (WSS), JSON versionado inicialmente | Intenciones de cliente + servidor autoritativo; simplificar depuración. Binario solo si medición lo justifica. |
| Backend | Worker Cloudflare + Durable Object (DO) por sala, sujeto a spike | Un coordinador por partida. Salas activas pagan/consumen recursos de ejecución; hibernación es para inactividad, no ahorro garantizado mientras simula. Alternativa servidor WebSocket Node hospedado si DO no cumple. |
| Persistencia | Estado de partida en RAM + checkpoint mínimo de sala, almacenamiento DO | No DB global para inventario/cuentas en P0. LocalStorage para opciones y logs locales; manejar cuotas y errores. |
| Assets | glTF/GLB, texturas WebP/PNG y KTX2 si necesario, audio OGG/MP3 con fallback | Descargar fuentes autorizadas, fijar versiones, servir archivos desde origen propio; R2 opcional para archivos grandes si se habilita. |
| Toolchain | GitHub, GitHub Actions, Node para pruebas y validación en CI, Wrangler para desplegar | No requiere instalar nada en PC del jugador. Instalación de herramientas ocurre en CI/entorno de desarrollo; editor y preview por HTTPS. npm/CDN fijado, evitar `latest`. |
| Pruebas | `node:test` para lógica pura; Playwright en CI para navegación y varios contextos; pruebas manuales con micrófono real | Pruebas de navegador simuladas no equivalen a cuatro humanos ni a precisión acústica real. |

**Flujo web-first:** repositorio → descarga legal/versionada de dependencias y assets → validación/compresión en CI → preview HTTPS → playtest en navegador. El jugador abre un enlace, concede permiso de audio solo si elige sacerdote y juega. Evitar abrir `file://` localmente: módulos, micrófono y WebSocket requieren un entorno web adecuado. Herramientas de desarrollo opcionales instaladas en CI no contradicen el objetivo. No instalar plugins en navegadores ni exigir cuentas de sitios de assets a jugadores.

### 1.2 Arquitectura objetivo (propuesta, no árbol existente)

```text
vaderetro/
  docs/                   # GDD, roadmap, ADR, mapa de dependencias, licencias
  public/
    legacy/               # demo 0.7.2 aislada, tras comprobar rutas y rollback
    holy-order/           # entry point de beta/preview, CSS, UI
      index.html
      app.mjs
      core/               # loop, escenas, input, loader, eventos
      render/             # Three.js, cámara, luces, interpolación, VFX
      systems/            # interacción, HUD, voz (adaptador), audio, animación
      net/                # cliente de red, predicción, reconciliación
      data/               # catálogos exportados y manifest
      assets/             # models, textures, audio, fonts
    tools/level-editor/   # editor web no expuesto a jugadores públicos
    vendor/               # dependencias fijadas y licencias
  shared/                 # simulación pura JS, contratos y schemas fuente
    protocol.mjs
    movement.mjs
    collisions.mjs
    navgraph.mjs
    combat.mjs
    objectives.mjs
    puzzles.mjs
    state.mjs
  content/                # fuente de niveles, prefabs, misiones, clases
  src/                    # Worker, Room DO, validación y gestión de salas
  scripts/                # importación/exportación, assets, validadores
  tests/                  # unit, integration, browser, fixtures de voz
  .github/workflows/     # CI, preview, release con aprobación
  PROJECT.md
  PLAYBOOK.md
  LINKS.md
  wrangler.jsonc
```

Evitar duplicar archivos compartidos a mano: pipeline de CI publica el artefacto del cliente y empaqueta el servidor desde el mismo commit; `protocolVersion`, `contentHash` y `buildId` identifican versiones compatibles. No reubicar la demo original sin prueba de sus rutas de modelos, scripts, almacenamiento y enlaces.

### 1.3 Checklist de fundamentos — ENG/NET (P0 salvo indicación)

- [ ] ENG-001 Congelar SHA y versión 0.7.2 de referencia; guardar tag y artefacto reproducible, sin alterar la demo pública. · **PARTIAL**
- [ ] ENG-002 Crear rama protegida `holy-order/dev`, preview aislado y reglas de integración; producción requiere aceptación explícita. · **PENDING**
- [ ] ENG-003 Auditar archivos existentes, dependencias, rutas `/__voice/`, localStorage y endpoints; inventario de deuda y regresiones. · **PENDING**
- [ ] ENG-004 Registrar ADR (decisión de arquitectura) Three.js vs Babylon y criterio de abandono de spike. · **PENDING**
- [ ] ENG-005 Confirmar WebGL2, módulos, Pointer Lock, permisos HTTPS, AudioWorklet y GPU en equipos objetivo. · **PENDING**
- [ ] ENG-006 Fijar versiones de Three.js/addons, Vosk, herramientas de CI, dependencias y checksums; licencias vendorizadas. · **PENDING**
- [ ] ENG-007 Crear build reproducible desde GitHub sin dependencias globales; lockfile y caché. · **PENDING**
- [ ] ENG-008 Diseñar datos de clases, enemigos, prefabs, objetos, misiones, puzzles, audio y materiales fuera de sistemas. · **PENDING**
- [ ] ENG-009 Definir contratos de estado y acciones; IDs estables de entidades, salas, jugadores, intentos, pistas y fases. · **PENDING**
- [ ] ENG-010 Definir coordenadas: metros, eje Y arriba, planta/nivel explícito, ángulos radianes y unidades consistentes. · **PENDING**
- [ ] ENG-011 Game loop con render `requestAnimationFrame`, tick fijo servidor, acumulador limitado y delta seguro; no congelar por voz/puzzle. · **PENDING**
- [ ] ENG-012 Separar estado autoritativo, representación gráfica y estado UI; no mutar estado de juego desde animaciones. · **PENDING**
- [ ] ENG-013 Escenas boot, menú, lobby, carga, tutorial, laboratorios, misión, espectador, resultados, error/reconexión. · **PARTIAL**
- [ ] ENG-014 Lifecycle de escena: suscribir/desuscribir eventos, liberar geometrías/texturas, cerrar sockets y nodos audio según alcance. · **PENDING**
- [ ] ENG-015 AssetLoader con manifest versionado, dependencias, carga por escena, progreso por bytes/archivos, timeout y reintento. · **PENDING**
- [ ] ENG-016 Asset faltante → geometría simple, material de respaldo, etiqueta legible y sonido procedural/silencio; objetivos siempre interactuables. · **PENDING**
- [ ] ENG-017 Distinguir assets críticos (colisión/objetivos/modelo de voz) de decorativos; bloquear entrada con diagnóstico si crítico falla. · **PENDING**
- [ ] ENG-018 Implementar controlador primera persona, WASD, yaw/pitch, suavizado opcional, sensibilidad e inversión de eje. · **PARTIAL**
- [ ] ENG-019 Pointer Lock sin mantener click, recuperación al perder foco, click para recuperar, Escape abre menú sin pausar sala. · **PENDING**
- [ ] ENG-020 Implementar caminar/correr, resistencia, gravedad y movimiento cinemático; velocidad inicial 3 m/s caminar, 4,8 correr, a balancear. · **PENDING**
- [ ] ENG-021 Colisión compartida, slide por paredes, sweep/substeps para no atravesar puerta ni barandilla al correr. · **PENDING**
- [ ] ENG-022 Suelo/rampas por nivel; escaleras visuales con colisión continua; no teletransportar entre plantas. · **PENDING**
- [ ] ENG-023 Cápsula de jugador inicial radio 0,3 m, altura 1,75 m, ojo 1,6 m; altura de escalón y pendiente comprobadas. · **PENDING**
- [ ] ENG-024 Caídas permitidas solo donde diseño las indica; no caída infinita; punto de recuperación ante posición inválida. · **PENDING**
- [ ] ENG-025 Interacción por distancia, línea de visión, clase y estado; indicador de tecla, prioridad entre objetos cercanos. · **PENDING**
- [ ] ENG-026 Puertas, pestillos, llaves, palancas, escalas y barreras con ID, collider y evento servidor; bloquear doble interacción. · **PENDING**
- [ ] ENG-027 Grafo de navegación multinivel; validación A* desde spawns a todas las habitaciones obligatorias. · **PENDING**
- [ ] ENG-028 Pings con posición y planta, distancia, marcador temporal; no atraviesan restricciones del puzzle. · **PENDING**
- [ ] ENG-029 Sistema de estados: sano, herido, caído, poseído/incapacitado, espectador, extraído; transiciones legales. · **PENDING**
- [ ] ENG-030 Reglas de colisión de jugadores: impedir bloqueo de pasillo estrecho; sin empuje que atraviese paredes. · **PENDING**
- [ ] ENG-031 Inventario liviano de slots por clase y recursos compartibles; sin drag-and-drop complejo obligatorio. · **PENDING**
- [ ] ENG-032 Validar recoger, soltar, transferir, consumir y guardar; IDs únicos y límites de stack/uso. · **PENDING**
- [ ] ENG-033 Sistema de daño/efectos temporales puro y reproducible: timestamps/ticks, alcance, cooldown, cancelación, muerte. · **PENDING**
- [ ] ENG-034 Motor de objetivos por estados/datos; fuente de verdad servidor, checkpoints y recuperación de fase. · **PENDING**
- [ ] ENG-035 Sistema de seed de partida reproducible para pistas, recursos, variantes y director (controlador de tensión). · **PENDING**
- [ ] ENG-036 Herramienta de depuración: planta, posición, collider, ruta IA, trigger, tick, FPS y eventos; solo dev/QA. · **PENDING**
- [ ] ENG-037 Prueba 3D mínima con dos plantas superpuestas, escalera en L, puertas, colisión y ruta IA; gate día 3. · **PENDING**
- [ ] ENG-038 Recuperar contexto WebGL perdido con aviso/reinicio seguro; degradar sombras y calidad, no perder sesión silenciosamente. · **PENDING**
- [ ] ENG-039 Registrar arquitectura, decisiones descartadas, limitaciones y procedimientos de emergencia. · **PENDING**

---

## 2. Multijugador y backend desde el principio — NET

### 2.1 Contrato de red

Servidor autoritativo decide daño, colisiones, enemigos, recursos, cooldowns, puertas, puzzles y resultados. El navegador envía **intenciones** (moverse, apuntar, interactuar, atacar, iniciar/finalizar ritual). Predicción local para movimiento; reconciliación cuando llega el estado de servidor; interpolación de otros jugadores entre snapshots. El cliente nunca autoriza daño propio, HP ni inventario. Voz local: se transmiten ID de intento/frase y resultado final, no WAV ni transcripción por defecto. El servidor valida rol, fase, objetivo, cooldown, validez del intento y unicidad, pero no puede comprobar acústicamente que el cliente habló. Admitirlo en beta privada; no usarlo para clasificación competitiva.

| Mensaje | Dirección | Campos mínimos |
|---|---|---|
| hello/join | cliente → servidor | protocol, build, room token, nombre saneado |
| welcome/snapshot | servidor → cliente | roomEpoch, tick, jugadores, mapa/hash, fase, objetos/estado, ack input |
| input | cliente → servidor | seq, dt/input normalizado, botones, yaw/pitch limitado |
| action | cliente → servidor | actionId, entityId, tipo, intento, payload validado |
| event | servidor → cliente | eventId, tick, entidad, efecto, datos permitidos |
| castBegin/castResult | cliente → servidor | attemptId, expectedId, targetId, resultado, contexto de misión |
| reconnect | cliente → servidor | token temporal firmado, última seq, roomEpoch |
| ping/pong/error | ambos | timestamps, códigos de error, RTT |

Cada evento lleva ID idempotente (repetirlo no duplica efectos). Entrada de voz solo abre un intento autorizado, un resultado válido lo cierra una vez; aplicar únicamente si jugador vivo y fase vigente. No pedir que se reenvíe audio ante pérdida de red. Evitar secretos de la misión en snapshots públicos: aunque un cliente pueda inspeccionar assets descargados, solo servidor conoce solución actual hasta revelarla.

### 2.2 Checklist de red

- [ ] NET-001 Crear spike Worker + sala DO con WebSocket HTTPS/WSS en preview separado. · **PENDING**
- [ ] NET-002 Comprobar plan, límites CPU/memoria/requests/bytes, costos de duración activa, presupuesto y alarmas; no asumir gratuidad ilimitada. · **PENDING**
- [ ] NET-003 Probar dos navegadores y después cuatro; medida de RTT, CPU por tick, duración y egreso. · **PENDING**
- [ ] NET-004 Medir 20 ticks/s de servidor y 10–15 snapshots/s; adaptar sin alterar lógica de combate. · **PENDING**
- [ ] NET-005 Si DO no sostiene presupuesto/latencia/timers, decidir alternativa Node WebSocket hospedada antes de día 6; no crear dos backends productivos. · **PENDING**
- [ ] NET-006 Crear sala con código aleatorio no secuencial, límite de intentos, tokens seguros y expiración. · **PENDING**
- [ ] NET-007 Join/leave/kick del anfitrión en lobby; plazas de clase exclusivas, roles y estado ready. · **PENDING**
- [ ] NET-008 Inicio solo con cuatro roles humanos listos (beta objetivo); laboratorio solo separado. · **PENDING**
- [ ] NET-009 Lista de mapas habilitados y versión de contenido compatible; impedir ingreso con hash incompatible. · **PENDING**
- [ ] NET-010 Fases de sala: lobby, loading, playing, extraction, results, closed; transición autorizada y replicada. · **PENDING**
- [ ] NET-011 Handshake con versión de protocolo y error entendible al cliente desactualizado. · **PARTIAL**
- [ ] NET-012 Esquema estricto y límites de tamaño/frecuencia para cada mensaje, rechazar `NaN`, coordenadas fuera de rango, IDs desconocidos y acciones inválidas. · **PENDING**
- [ ] NET-013 Comprobar Origin en upgrade, TLS, tokens expirados y permisos de sala; proteger claves de despliegue. · **PENDING**
- [ ] NET-014 Aplicar input normalizado, limitar velocidad, delta y giro; prevenir teletransporte y movimiento tras muerte. · **PENDING**
- [ ] NET-015 Predicción y reconciliación de posición local; pruebas en esquinas, escaleras y puertas. · **PENDING**
- [ ] NET-016 Interpolación de entidades remotas, rotación de cabeza y animaciones; suavizar saltos sin ocultar estado incorrecto. · **PENDING**
- [ ] NET-017 Snapshots full al entrar/reconectar, deltas o snapshots compactos posteriores, presupuesto de ancho de banda. · **PENDING**
- [ ] NET-018 Orden de inputs por secuencia, ack y descarte de antiguos; no aplicar dos veces acciones repetidas. · **PENDING**
- [ ] NET-019 Raycast/alcance/LOS de servidor para disparos e interacciones; no confiar en hit reportado por cliente. · **PENDING**
- [ ] NET-020 Simular ballesta, daño, resistencia, consumos y cooldown en servidor con seed de misión. · **PENDING**
- [ ] NET-021 Controlar `castBegin` y `castResult` por intento, sesión, estado vivo y frase/etapa; expiración y resultado tardío rechazado. · **PARTIAL**
- [ ] NET-022 Respetar Auto Cast y cierre manual; efectos predictivos visuales sin confirmar repulsión hasta evento autoritativo. · **PENDING**
- [ ] NET-023 Sincronizar puertas, colliders y rutas IA cuando cambia estado; resolver conflictos simultáneos. · **PENDING**
- [ ] NET-024 Reservar objetos/recursos al comenzar transacción; exactamente un propietario si dos jugadores recogen a la vez. · **PENDING**
- [ ] NET-025 Puzzles y fases aceptados solo con evidencia y prerrequisitos del servidor; ocultar solución actual hasta revelar. · **PENDING**
- [ ] NET-026 Sincronizar rescates, corrupción, sellos, estado de espectador y extracción con contador común. · **PENDING**
- [ ] NET-027 Manejar latencia/pérdida/jitter; tiempo de servidor y timeout de interacción; indicadores de mala conexión. · **PENDING**
- [ ] NET-028 Heartbeat y detección de desconexión; conservar plaza hasta 60 s; no regalar invulnerabilidad explotable. · **PARTIAL**
- [ ] NET-029 Reconectar con token y snapshot completo; invalidar socket anterior y reanudar sin duplicar inventario ni ritual. · **PENDING**
- [ ] NET-030 Si rol obligatorio abandona definitivamente, checkpoint/reinicio de fase o extracción fallida explícita; no softlock. · **PENDING**
- [ ] NET-031 Transferir funciones de lobby si host se va; partida no depende de host renderizando. · **PENDING**
- [ ] NET-032 Gestión de reinicio del DO: checkpoint de fase, recuperación o cierre informado; no prometer restauración perfecta. · **PENDING**
- [ ] NET-033 Limitar salas activas, tiempo inactivo y duración máxima; limpiar tokens, timers y objetos al cerrar. · **PENDING**
- [ ] NET-034 Hibernar o cerrar salas vacías; medir costo real de salas activas y plan de presupuesto; cortar nuevas salas si excede límite operativo. · **PENDING**
- [ ] NET-035 Telemetría de red agregada (RTT, bytes/s, tick p95, reconexiones); no registrar conversaciones, IP innecesaria ni audio. · **PENDING**
- [ ] NET-036 Sanitizar nombres/chat textual; bloquear XSS, spam y mensajes demasiado largos; pings y frases rápidas suficientes P0. · **PENDING**
- [ ] NET-037 Prueba de cuatro roles en redes separadas; no solo contextos del mismo navegador. · **BLOCKED**
- [ ] NET-038 Pruebas de abuso: dos roles iguales, token ajeno, intento duplicado, jugador muerto, puerta lejana, inventario negativo, reconexión simultánea. · **PENDING**
- [ ] NET-039 Prueba de red condicionada: 50/100/200 ms RTT, jitter, pérdida 0/2%, offline/reconexión y servidor reemplazado. · **PARTIAL**
- [ ] NET-040 Prueba de costo y carga a escala de beta: 1, 5 y 10 salas simuladas según presupuesto aprobado, no pruebas sin límites. · **PENDING**
- [ ] NET-041 Asegurar compatibilidad de versión durante deploy, drenar salas y mostrar mantenimiento; no actualizar estado en mitad de partida sin estrategia. · **PENDING**
- [ ] NET-042 Documentar seguridad residual de voz local y controles operativos, logs sin PII y procedimiento de incidente. · **PENDING**

---

## 3. Diseño de personajes: roles y mecánicas — DESIGN/ENG

### 3.1 Reglas compartidas

Mantener la esencia del GDD: cuatro especialistas, no cuatro personajes que hacen el mismo daño con distintas skins. La vida y corrupción son independientes. A 0 HP, ventana de rescate inicial 30 s. A 60 corrupción, señales personales (distorsión opcional), a 100, incapacitación; no imponer control hostil de jugador en P0. Cualquier compañero rescata en 6 s, monja 3 s. Si el rescate falla, espectador y recuperación en checkpoint o cierre explícito de misión. Sin fuego amigo. Sin progresión de niveles obligatoria. Ayudar a buscar llaves, llevar suministros, señalar, escoltar y rescatar son acciones universales.

| Rol | Bucle exclusivo | Recurso | Limitación |
|---|---|---|---|
| Sacerdote | Seleccionar objetivo, recitar, repeler, completar exorcismo | Tiempo/cooldown y riesgo | No elimina criaturas físicas |
| Inquisidor | Apuntar, disparar, recargar, bloquear, combatir de cerca | Virotes, resistencia | No elimina espíritus ni resuelve ritual |
| Ocultista | Inspeccionar, comparar, formular hipótesis, revelar secuencia | Tiempo y seguridad de investigación | Ofensiva débil; no resolver por azar |
| Monja | Priorizar heridas, purificar, rescatar y proteger espacio | Tratamientos y sellos | Sin curación infinita; sello no frena criaturas físicas |

### 3.2 Sacerdote — Exorcist (P0)

- [ ] PRI-001 Definir catálogo de las seis frases conocidas: Aléjate de mí, Fuera de aquí, Dios me protege, La luz vence, Déjame en paz, Vete de aquí; IDs estables. · **PENDING**
- [ ] PRI-002 Portar `ritual-policy`, `grimoire`, `auto-cast`, `vosk-stream`, calibración, capture y logs mediante adaptador; no reescribir validación sin necesidad. · **PARTIAL**
- [ ] PRI-003 Reutilizar perfil guardado por micrófono, auto ruido y ajuste fino; no exigir calibración manual al iniciar. · **PARTIAL**
- [ ] PRI-004 Conservar Vosk Dual Flexible, tolerancia acotada a frases benignas y veto de negación detectada; motores alternativos de diagnóstico accesibles. · **PARTIAL**
- [ ] PRI-005 Integrar grimorio 3D en primera persona (texto CanvasTexture o overlay anclado al libro); iluminación progresiva provisional y estado de confirmación. · **PENDING**
- [ ] PRI-006 Mantener Espacio para recitar, Auto Cast tras ≥300 ms silencio + consenso provisional, cierre manual y 150 ms tail manual; límite 12 s. · **PARTIAL**
- [ ] PRI-007 Una activación por pulsación; prevenir doble repulsión por respuesta tardía, repetición de tecla o cambio de sala. · **PARTIAL**
- [ ] PRI-008 Selección por foco/rango de entidad o ancla con indicador; asignar frase activa según contexto, no reconocimiento arbitrario de cualquier nombre. · **PENDING**
- [ ] PRI-009 Repulsión temporal: cooldown inicial 1,3 s, retroceso estimado 3 s de ventana; calibrar respecto al movimiento real y al daño. · **PENDING**
- [ ] PRI-010 Exorcismo final de 3 pasos en orden desbloqueado por ocultista; cada paso guardado, fallo aumenta presión sin reset total. · **PENDING**
- [ ] PRI-011 Condiciones de ritual final (ancla, rango, orientación y etapa); movimiento y daño siguen activos durante análisis. · **PENDING**
- [ ] PRI-012 No permitir daño físico significativo con repulsión; enemigo físico no debe ser stun-lockeado por sacerdote. · **PENDING**
- [ ] PRI-013 Señales diferenciadas: palabra provisional, cierre, éxito de servidor, rechazo, fuera de alcance, cooldown. · **PARTIAL**
- [ ] PRI-014 Manejar permiso rechazado, dispositivo desconectado, modelo que falla, cambio de foco y entrada vacía; detener captura al salir. · **PARTIAL**
- [ ] PRI-015 Plan de accesibilidad: modo teclado explícito de ensayo/privado, no mezclar estadísticas de voz; gate de decisión para partida oficial. · **PENDING**
- [ ] PRI-016 Laboratorio de 60 s con entidad, ancla y tres frases; paridad con 0.7.2, export JSON y comparación con fixtures. · **PARTIAL**
- [ ] PRI-017 Validar negaciones dentro de frase y justo antes del cierre; documentar límite: continuación tras endpoint queda fuera de captura, y ambos ASR pueden equivocarse. · **PARTIAL**
- [ ] PRI-018 Prueba 4 jugadores: recitación con sonido y ping, salida/desconexión durante análisis, resultado confirmado una sola vez. · **BLOCKED**

### 3.3 Inquisidor — Hunter (P0)

- [ ] HUN-001 Definir ballesta, espada corta, armadura y antorcha con IDs, modelos, valores y sonidos en catálogo. · **PENDING**
- [ ] HUN-002 Ballesta de un virote, 12 virotes iniciales, recarga 2 s como punto de partida; animación sincronizada y contador visible. · **PENDING**
- [ ] HUN-003 Disparo con raycast autoritativo y efecto de proyectil visual; hitbox/hurtbox (zona que ataca/recibe) de enemigo; no confiar en cliente. · **PENDING**
- [ ] HUN-004 Apuntar clic derecho, precisión/tiempo de preparación y retícula clara; sin disparo a través de puertas cerradas. · **PENDING**
- [ ] HUN-005 Recarga interrumpible por cambio de arma, caída o acción incompatible; consumo exactamente una vez. · **PENDING**
- [ ] HUN-006 Espada con arco/rango, windup (preparación), ventana de impacto y recuperación; no pegar varias veces por frame. · **PENDING**
- [ ] HUN-007 Bloqueo con resistencia finita y dirección; cooldown/recuperación que impiden invulnerabilidad permanente. · **PENDING**
- [ ] HUN-008 Seleccionar arma por 1/2 (o Q contextual según GDD); controles sin conflicto con movimiento. · **PENDING**
- [ ] HUN-009 Definir daño inicial de ballesta 40, espada 20, resistencia 100, bloqueo reduce 60% de daño frontal físico (hipótesis de laboratorio). · **PENDING**
- [ ] HUN-010 Enemigo materializado con 80 HP iniciales, reacción al impacto y muerte; ajustar para dos virotes o varios golpes de riesgo real. · **PENDING**
- [ ] HUN-011 Virotes de reposición limitados y visibles en zonas peligrosas; prevenir granja infinita o recursos inaccesibles. · **PENDING**
- [ ] HUN-012 Barreras designadas rompibles; señal visual y validación de herramienta; no romper geometría estructural. · **PENDING**
- [ ] HUN-013 No daño a espectros; rebote/sonido/aviso legible, sin gastar recursos de forma confusa. · **PENDING**
- [ ] HUN-014 Sin fuego amigo; no daño a jugadores ni cuerpos de aliados caídos. · **PENDING**
- [ ] HUN-015 VFX de impactos, reacción, recarga, vibración ligera y sonido direccional; reducir movimiento opcional. · **PENDING**
- [ ] HUN-016 Laboratorio tres oleadas cortas con dos rutas y recursos finitos; medir uso de espada, munición y daño. · **PENDING**
- [ ] HUN-017 Prueba de escolta/protección: mantener libre una escalera o pasillo sin matar a todo desde posición segura. · **PENDING**
- [ ] HUN-018 Validar rol activo fuera de combate (abrir camino, explorar suministros, escoltar, marcar rutas) sin ocupar puzzles exclusivos. · **PENDING**

### 3.4 Ocultista — Scholar (P0)

- [ ] SCH-001 Definir lente, códice y cuaderno; inspección con E y diario compartido Tab; interfaz no detiene servidor. · **PENDING**
- [ ] SCH-002 Revelar marcas solo al ocultista mediante capa render; los demás pueden señalar objeto pero no leer solución exclusiva. · **PENDING**
- [ ] SCH-003 Inspección a rango y línea de visión; tiempo de examen corto e interrumpible; registrar pista descubierta de forma idempotente. · **PENDING**
- [ ] SCH-004 Catálogo de pistas con texto, símbolo, localización, relación lógica, prerequisito y alternativas accesibles. · **PENDING**
- [ ] SCH-005 Diario registra hallazgos, hipótesis y orden pendiente; comparte lo revelado sin enviar respuestas ocultas. · **PENDING**
- [ ] SCH-006 Sistema de combinación/atril: seleccionar símbolos, revisar y confirmar explícitamente; no gastar recurso por misclick. · **PENDING**
- [ ] SCH-007 Resolver secuencias con pistas suficientes y solución única; generador semilla produce solución y luego pistas consistentes. · **PENDING**
- [ ] SCH-008 Validar unicidad por enumeración exhaustiva para espacios pequeños (3–5 símbolos); no publicar seed ambiguo. · **PENDING**
- [ ] SCH-009 Castigar error con corrupción/presión moderada; permitir reintento y pista gradual, nunca bloqueo irreversible. · **PENDING**
- [ ] SCH-010 Descifrar naturaleza de entidad y revelar ancla; no exigir idiomas reales, lectura religiosa externa ni memorización de internet. · **PENDING**
- [ ] SCH-011 Traducir símbolos a IDs de oraciones del sacerdote, publicar secuencia en diario y actualizar objetivo. · **PENDING**
- [ ] SCH-012 Puzle pausado al recibir daño, cancelar/retomar conservando progreso razonable, sin duplicar recompensa. · **PENDING**
- [ ] SCH-013 Tutorial de un ejemplo guiado; textos breves, iconos + etiquetas, controles teclado/mouse y alto contraste. · **PENDING**
- [ ] SCH-014 Diseñar tres familias de puzzle: orden lógico (P0), rutas/conexiones (P1), reconstrucción de secuencia por pistas (P1). · **PENDING**
- [ ] SCH-015 Laboratorio con tres soluciones reproducibles y pistas distintas; medir tiempo, errores y uso de ayudas. · **PENDING**
- [ ] SCH-016 Prueba con grupo: revelar y comunicar información bajo amenaza, no quedar jugando minijuegos durante toda misión. · **PENDING**
- [ ] SCH-017 Evitar tedio tras resolver: identificar siguiente amenaza, señalar ruta de escape, ayudar a rescates/objetos compartidos. · **PENDING**
- [ ] SCH-018 Añadir puzzle alternativo para texto/códice accesible cuando asset visual falla; no depender solo de color. · **PENDING**

### 3.5 Monja — Sister (P0)

- [ ] SIS-001 Definir relicario, vendas, ungüentos y sales en catálogo; animación de tratamiento y consumos. · **PENDING**
- [ ] SIS-002 Selección de aliado cercano con indicador de vida/corrupción y objetivo claramente visible; autocuración limitada por recurso. · **PENDING**
- [ ] SIS-003 Tres tratamientos de +35 HP iniciales, cap 100, validar recurso y objetivo en servidor. · **PENDING**
- [ ] SIS-004 Purificación reduce corrupción (propuesta inicial −30 puntos, usando tratamiento compartido); evaluar si separar recurso tras prueba. · **PENDING**
- [ ] SIS-005 Rescate básico 3 s monja / 6 s otros, sin ungüento obligatorio; canalización visible interrumpible por daño/movimiento/rango. · **PENDING**
- [ ] SIS-006 Caído no controla acciones ofensivas; ventana 30 s, ping de rescate, espectador si expira, checkpoint de recuperación. · **PENDING**
- [ ] SIS-007 Posesión a 100 corrupción incapacita sin obligar a atacar a amigos; estabilización universal lenta y purificación más eficiente. · **PENDING**
- [ ] SIS-008 Dos sellos de 8 s y radio 2,5 m inicial; colocar en suelo válido, previsualizar perímetro, no flotar entre plantas. · **PENDING**
- [ ] SIS-009 Sello reduce corrupción espiritual y ofrece ventana de trabajo, sin detener enemigos físicos ni restaurar salud gratis. · **PENDING**
- [ ] SIS-010 Servidor verifica carga, suelo, planta, rango y cooldown; no apilar protección infinita. · **PENDING**
- [ ] SIS-011 Efectos visuales/sonoros diferenciados de curación, purificación, reanimación y sello; accesibles sin color. · **PENDING**
- [ ] SIS-012 Reposición controlada de tratamientos en rutas expuestas; no curar a todos con suministros infinitos. · **PENDING**
- [ ] SIS-013 Rol activo con vida alta: anticipar corredor peligroso, detectar corrupción, planear refugio, recuperar suministros, cubrir retirada. · **PENDING**
- [ ] SIS-014 No exigir micrófono en P0; voz de protección como investigación P2, no duplicar sacerdote. · **PENDING**
- [ ] SIS-015 Laboratorio con aliados de prueba, una amenaza física y espiritual, rescate y decisión de gastar sello. · **PENDING**
- [ ] SIS-016 Probar dos aliados caídos a la vez, caída de monja, desconexión durante canalización y resurrección duplicada. · **PENDING**
- [ ] SIS-017 Balancear para evitar que monja sea obligatoriamente una máquina de curar o que sus acciones sean irrelevantes. · **PENDING**

---

## 4. Arte: dirección visual, personajes, props, UI y VFX — ART

### 4.1 Estilo de beta

**Medieval gótico estilizado en 3D, materiales realistas simplificados, siluetas fuertes, iluminación selectiva.** No copiar un render cinemático hiperrealista como promesa de resultado. Objetivo: entorno creíble con piedra húmeda, madera envejecida, metal oxidado, telas gruesas y luces cálidas de velas contra sombras frías. Personajes de proporciones humanas, rostro estilizado, prendas y herramientas identificables. Los escenarios no deben ser uniformemente negros. Referencia visual de trabajo será una habitación renderizada por el motor real en preview (no concept art). Aprobación temprana de una captura a 1080p en calidad media y comparación del mismo ángulo en calidad baja.

| Rol | Silueta | Paleta / material | Detalle distintivo |
|---|---|---|---|
| Sacerdote | Túnica larga y estola, libro levantado | Carbón, cuero, oro apagado | Crucifijo y páginas iluminadas |
| Inquisidor | Hombros anchos, capucha/armadura, ballesta | Hierro, cuero marrón, rojo terroso | Carcaj visible y guanteletes |
| Ocultista | Capa ligera, bolsa y lente, postura curiosa | Berenjena gris, pergamino, madera | Códice y herramientas de lectura |
| Monja | Hábito austero, bolsa médica y relicario | Hueso, carbón, verde apagado | Vendas y relicario reconocible |

No usar únicamente color para distinguir roles: silueta, equipo, icono y nombre deben funcionar para daltonismo y poca luz. Un rig (esqueleto animado) humano común permite reutilizar caminar/correr/caído/levantarse; clips exclusivos para cada clase. Primera persona necesita manos y herramientas propias, y los demás jugadores necesitan modelo completo. Evitar cámara atravesando cabeza o manos a través de paredes.

### 4.2 Pipeline de producción de assets (web, sin instalación obligatoria)

1. Diseñar fichas de silueta y material/escala; aprobar estilo. 2. Usar kit autorizado + geometría propia simple; modelar props específicos en Blockbench Web o generar geometría programática, exportar GLB. 3. Importar con GLTFLoader, comprobar unidades, pivot, bounding box, materiales, UV y clips. 4. Adaptar paleta, texturas y colisión separada; crear versión reducida si hace falta. 5. Generar thumbnail real desde editor/preview del motor; aprobar. 6. Registrar autor/licencia/origen/hash y archivar fuente; procesar/optimizar en CI. 7. Incluir manifest, fallback, pruebas de asset faltante. Un generador de imágenes produce referencias o texturas, **no** garantiza malla 3D, rig o animación usable. No prometer ese paso automáticamente. Si rig/animación avanzada excede capacidad web, emplear rig CC0 verificado + clips autorizados o un personaje segmentado funcional; Blender opcional en desarrollo, no jugador.

### 4.3 Fuentes concretas a evaluar (consultadas 03/12/2026)

| Fuente web | Uso propuesto | Licencia / acción requerida |
|---|---|---|
| [Kenney Modular Dungeon Kit](https://kenney.nl/assets/modular-dungeon-kit) | Bloques de cripta, corredores, prototipo de habitación | CC0 indicada en ficha; guardar licencia del ZIP. |
| [Kenney Castle Kit](https://kenney.nl/assets/castle-kit) | Muros, arcos y exteriores; inspeccionar piezas | CC0 indicada; adaptar escala/estilo. |
| [Kenney Furniture Kit](https://kenney.nl/assets/furniture-kit) | Muebles base; excluir piezas modernas | CC0 indicada; usar solo los elementos coherentes. |
| [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) | UI, confirmación, interacción | CC0 indicada. |
| [Poly Haven](https://polyhaven.com/) · [licencia](https://polyhaven.com/license) | Texturas piedra, madera, metal, HDRI e iluminación de referencia | CC0 para assets; descargar solo resoluciones necesarias; respetar términos del sitio. |
| [Freesound](https://freesound.org/) · [FAQ](https://freesound.org/help/faq/) | Campanas, pasos, puerta, viento y efectos ambientales | Elegir CC0 preferentemente; CC BY con créditos completos; excluir NC/ND y licencia dudosa; validar sonido individual. |
| [Blockbench Web](https://web.blockbench.net/) · [FAQ](https://blockbench.net/wiki/blockbench/faq/) · [glTF](https://blockbench.net/wiki/guides/model-rendering/) | Modelado y edición manual en navegador de objetos, texturas y clips compatibles | Herramienta, no licencia automática del contenido importado. Probar exportaciones reales antes de comprometer rig complejo. |
| [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) y [KTX2Loader](https://threejs.org/docs/pages/KTX2Loader.html) | Importación GLB/glTF y texturas comprimidas | Fijar versión y dependencias, conservar avisos de licencia. |

Los packs son candidatos concretos, no assets ya descargados o aprobados. Los modelos de Kenney pueden ser demasiado estilizados para arte final; servirán para geometría de laboratorio o piezas adaptadas. No usar assets extraídos de otros juegos, material con marca/autor desconocido, música popular ni texturas obtenidas sin derechos. CC0 permite reutilización amplia; registrar procedencia de todos modos. CC BY exige atribución. Verificar términos por archivo antes de distribuir; los servicios de generación automática pueden tener condiciones propias.

### 4.4 Inventario mínimo de producción visual

| Familia | Cantidad objetivo | Contenido |
|---|---:|---|
| Humano base | 1 | Rig, materiales piel/ropa, 4 variantes visibles por clase |
| Personajes jugables | 4 | Modelo completo + viewmodel (manos/herramienta primera persona) |
| Enemigos | 2 P0 + 2 P1 | Aparición, devorador, perseguidor acechante, guardián de ancla |
| Arquitectura modular | 30–40 piezas | Piso, techo, pared recta/esquina, pilar, arco, ventana, puerta, escalera recta/L, descansillo, baranda, bóveda, abertura, reja, zócalo, tejado y variantes |
| Props comunes | 25–35 | Mesa, banco, silla, vela, candelabro, barril, cajas, estante, estatua, altar, atril, libro, carta, llave, sello, reliquia, antorcha, cadena, saco, cama, jarra, herramientas |
| Props exclusivos | 8–12 por mapa | Abadía: campana/códice/sarcófago; hospital: biombos/camillas medievales/ungüentos; mansión: tapices, chimenea, cofres, mecanismos |
| Materiales | 8–12 | Piedra seca/húmeda, madera, hierro, tela, cuero, pergamino, vidrio opaco, suelo, cera |
| Animaciones | 8–10 comunes + 3–5 por rol | Idle, walk, run, turn, hit, down, revive, interact; recitar, disparar/recargar, examinar, tratar/consagrar |
| UI/VFX | 20–30 señales | Iconos de roles y recursos, símbolo puzzle, ping, marco, estado de voz, corrupción, repel, sello, impacto, daño y polvo |

### 4.5 Checklist artístico

- [ ] ART-001 Crear guía artística con referencias propias/autorizadas, paleta, escala, siluetas, materiales, valores de luz y ejemplos prohibidos (modernos, caricatura incompatible). · **PENDING**
- [ ] ART-002 Diseñar una habitación de referencia 3D en motor real: piedra, madera, arco, luz de vela, sombra, personaje y objeto interactivo. · **PENDING**
- [ ] ART-003 Aprobar comparación entre captura real y target, con FPS/escala; no aprobar un render conceptual como asset integrado. · **PENDING**
- [ ] ART-004 Definir estándares de naming, unidad 1 m, origen/pivot, orientación, rig, normales, UV y exportación GLB. · **PENDING**
- [ ] ART-005 Crear registro `ASSET_LICENSES.csv` con ID, tipo, URL, autor, licencia, atribución, archivo original, fecha, hash, modificaciones y ubicación. · **PARTIAL**
- [ ] ART-006 Descargar/versionar assets fuente autorizados y avisos; no hotlink de recursos productivos. · **PENDING**
- [ ] ART-007 Crear humano base riggeado y comprobar deformaciones; dedos/manos simplificados si necesario; no depender de ropa física. · **PENDING**
- [ ] ART-008 Modelar/vestir sacerdote: túnica, estola, crucifijo, grimorio; silueta visible a distancia. · **PENDING**
- [ ] ART-009 Modelar/vestir inquisidor: armadura ligera, capucha, ballesta, espada y carcaj; materiales distintos sin saturar. · **PENDING**
- [ ] ART-010 Modelar/vestir ocultista: capa, bolsa, lente, códice; evitar aspecto de otro sacerdote. · **PENDING**
- [ ] ART-011 Modelar/vestir monja: hábito, relicario, vendas y bolsa; silhouette legible en penumbra. · **PENDING**
- [ ] ART-012 Preparar manos/viewmodel de cuatro clases, perspectiva correcta, clipping contra paredes y ajuste por FOV (campo visual). · **PENDING**
- [ ] ART-013 Crear/retarget clips comunes: idle, caminar, correr, girar, recibir daño, caer, levantar, interactuar y resucitar. · **PENDING**
- [ ] ART-014 Crear clips sacerdote levantar/recitar/confirmar/bajar libro; texto sincronizado con UI y Auto Cast. · **PENDING**
- [ ] ART-015 Crear clips inquisidor equipar, apuntar, disparar, recargar, swing, bloquear; no adelantar impacto antes del evento. · **PENDING**
- [ ] ART-016 Crear clips ocultista examinar, abrir códice, señalizar y resolver atril; no congelar cuerpo remoto. · **PENDING**
- [ ] ART-017 Crear clips monja tratamiento, rescate, purificación y sello; transiciones interrumpibles. · **PENDING**
- [ ] ART-018 Integrar animaciones remotas por velocidad/estado y evento servidor; evitar deslizamiento de pies excesivo y snaps. · **PENDING**
- [ ] ART-019 Crear aparición con silueta, ojos, material espectral, desplazamiento y repulsión; evitar depender de transparencia cara. · **PENDING**
- [ ] ART-020 Crear devorador con cuerpo material, locomoción, anticipación de ataque, impacto, muerte y variantes. · **PENDING**
- [ ] ART-021 (P1) Crear acechante y guardián de ancla con silueta/animación legibles distintas; reutilizar rig donde sea razonable. · **PENDING**
- [ ] ART-022 Crear kit modular 3D: suelo, pared, esquinas, pilares, arcos, ventanas, puertas, bóvedas, techos. · **PENDING**
- [ ] ART-023 Crear piezas verticales: escalera, descansillo, rampa collider, barandillas, hueco de escalera, balcón y reja. · **PENDING**
- [ ] ART-024 Crear variantes de piedra/madera por mapa y desgaste coherente, sin tres packs estilísticamente incompatibles. · **PENDING**
- [ ] ART-025 Crear props comunes y colisiones ligeras; decorative vs interactable definidos en manifest. · **PENDING**
- [ ] ART-026 (P1) Crear props temáticos de hospital y mansión; sin camillas/equipos electrónicos modernos. · **PENDING**
- [ ] ART-027 Construir biblioteca de materiales con color/normal/roughness (rugosidad); limitar mapas y resoluciones. · **PENDING**
- [ ] ART-028 Texturas atlas o compartidas, 512/1024 px comunes, 2048 solo hero asset justificado; KTX2 opcional tras medición. · **PENDING**
- [ ] ART-029 Establecer iluminación ambiental baja, antorchas/velas, luna/ventanas; contrastes y señales de salida. · **PENDING**
- [ ] ART-030 Limitar luces dinámicas con sombra (1–2 relevantes por vista inicial); usar detalles de luz horneada/falsa donde sirva. · **PENDING**
- [ ] ART-031 Configurar niebla por distancia y niebla localizada sencilla, sin postprocesos que oculten pistas o hundan FPS. · **PENDING**
- [ ] ART-032 VFX repulsión, grimorio, aura y sello (anillo/partículas), éxito/error de ritual, impacto de ballesta/espada, polvo. · **PENDING**
- [ ] ART-033 VFX corrupción y ataque con intensidad configurable; opción reducir flashes, cámara y distorsión. · **PENDING**
- [ ] ART-034 Efectos de interacción de puerta/reliquia/runa, animaciones de props y estados abiertos/rotos coherentes en todos clientes. · **PENDING**
- [ ] ART-035 Tipografía de títulos y texto legible, máximo dos fuentes con licencia verificada; fallback system-ui/Georgia. · **PENDING**
- [ ] ART-036 Crear componentes de menú, botones, cards de clase, estados de lobby, HUD, iconos y mensajes coherentes. · **PENDING**
- [ ] ART-037 Componer interfaz responsiva para 1366×768, 1920×1080, ultrawide; safe areas y escala sin tapar libro/retícula. · **PENDING**
- [ ] ART-038 Crear iconos/símbolos de pistas y objetos con contornos y texto, no color único. · **PENDING**
- [ ] ART-039 Thumbnail de cada personaje, enemigo, prop y mapa capturado desde motor real; comparar con ficha de aprobación. · **PENDING**
- [ ] ART-040 Auditoría de mallas: triángulos, materiales, draw calls, rig, pivots, escalas, UV, duplicados y archivos sin usar. · **PENDING**
- [ ] ART-041 LOD (nivel de detalle) o variantes simplificadas para personajes/props distantes; instanciar arquitectura repetida. · **PENDING**
- [ ] ART-042 Probar ausencia/corrupción de GLB, textura y fuente; fallback no impide completar misión. · **PENDING**
- [ ] ART-043 Crear captura final de 3 ángulos representativos por mapa habilitado; evidenciar la calidad realmente entregada. · **PENDING**
- [ ] ART-044 Revisar créditos y licencias de todos assets incluidos, excluir cualquier archivo de origen no autorizado. · **PENDING**

---

## 5. Level design: cómo construir mapas grandes, verticales y memorables

### 5.1 Tecnología de mapas y metodología

Un mapa grande no debe ser una colección de habitaciones vacías. Debe ofrecer decisiones espaciales: atajos, rutas expuestas y seguras, escaleras que conectan alturas, puertas que cambian el recorrido y referencias para orientarse. Usar un diseño artesanal modular con variaciones de pistas y amenazas, **no** un generador aleatorio de arquitectura como dependencia del primer mes. Primero construir un bloque gris jugable (greybox); después vestirlo con arte. En niveles grandes, la versión gráfica se carga por sectores/plantas cercanas, pero el servidor conserva el grafo y colliders de toda la misión.

**Estándar inicial de módulo:** grilla horizontal de 0,5 m o 1 m; piezas de pared de 2 o 4 m; altura de planta 3,5–4,5 m; puerta normal ≥1 m, puerta de combate ≥1,6 m; pasillos principales 2,2–3 m, secundarios 1,5–2 m; descansillos para giro y rescate de dos jugadores. Ajustar todo tras locomoción real. Escaleras visuales con contrahuellas proporcionadas, collider de rampa y barandilla con collider; ascenso/descenso a pie, sin cambio instantáneo de nivel. Puertas nunca deben abrir hacia un jugador y atraparlo. Los nombres de plantas pueden ser −1, 0, 1, 2; no usar solo coordenadas X/Z para identificar habitación, objetivo o sonido.

### 5.2 Editor web de niveles

Crear una herramienta sencilla, interna y ejecutable mediante HTTPS: vista cenital por planta, preview 3D, biblioteca de prefabs y exportación/importación JSON. Es una inversión para construir los tres mapas en lugar de escribir miles de coordenadas a mano. No intentar desarrollar un editor equivalente a Unity.

```json
{
  "schemaVersion": 1,
  "id": "abbey",
  "units": "meters",
  "floors": [{"id": "crypt", "y": -4}, {"id": "ground", "y": 0}, {"id": "upper", "y": 4}],
  "rooms": [{"id": "atrium", "floor": "ground", "bounds": [0,0,12,10], "sector": "A"}],
  "prefabs": [{"id": "wall-a01", "type": "stone_wall_4m", "pos": [0,0,0], "yaw": 0, "floor": "ground"}],
  "portals": [{"id": "p-stair-01", "a": "atrium", "b": "upper_hall", "kind": "stairs", "navLink": "stair-a"}],
  "spawns": [{"id": "entry-priest", "role": "priest", "pos": [1,0,1], "floor": "ground"}],
  "puzzleSockets": [{"id": "clue-a", "room": "library", "kind": "inscription"}],
  "secretSockets": [], "objectiveSockets": [], "lootSockets": [], "enemySockets": []
}
```
Ejemplo ilustrativo incompleto de contrato, no un mapa válido listo para importar. El validador rechazará referencias inexistentes. Los colliders y rampas se exportan a un archivo pequeño común para servidor/cliente; la malla de arte no define reglas de combate. Cada misión referencia sockets disponibles y genera su solución en servidor. Generar navgraph/colisión desde las mismas fuentes, con ediciones manuales explícitas cuando haga falta.

### 5.3 Checklist editor y pipeline de mapas (P0)

- [ ] MAP-001 Inventariar dimensiones del personaje, velocidad, FOV, distancias de interacción y límites de movimiento antes de diseñar habitaciones. · **PENDING**
- [ ] MAP-002 Crear fichas de prefabs: medidas, origen, conectores, collider, material, etiquetas y nivel de detalle. · **PENDING**
- [ ] MAP-003 Editor web con grilla, zoom/pan, selector de planta y biblioteca de piezas; no necesita instalación. · **PENDING**
- [ ] MAP-004 Colocar/mover/rotar/duplicar/eliminar prefabs con snap; selección múltiple y deshacer/rehacer básico. · **PENDING**
- [ ] MAP-005 Crear habitaciones, conexiones, portales, escaleras, huecos, puertas y rampas; preview de colisión. · **PENDING**
- [ ] MAP-006 Definir marcadores de spawn, enemigo, pista, objeto, objetivo, suministro, zona sonora, refugio y secreto. · **PENDING**
- [ ] MAP-007 Importar/exportar JSON con versión, validación de tipos y referencias; evitar sobrescribir archivos fuente sin confirmación. · **PENDING**
- [ ] MAP-008 Exportar sectores renderizables, colliders y grafo de navegación, manifest y hash reproducible desde datos comunes. · **PENDING**
- [ ] MAP-009 Mostrar camino mínimo desde spawn a objetivos y extracción, incluyendo cambios de planta y puertas bloqueadas. · **PENDING**
- [ ] MAP-010 Validar que cada llave/pista se alcance antes de su puerta, sin dependencia circular de clase, secreto o recurso agotable. · **PENDING**
- [ ] MAP-011 Validar altura libre de escaleras, intersección de pisos, muros duplicados, objetos fuera de bounds, agujeros y barandillas. · **PENDING**
- [ ] MAP-012 Validar puntos de spawn seguros, espacio de giro, rutas de reanimación y dos vías cuando sea parte del diseño. · **PENDING**
- [ ] MAP-013 Visualizar nodos de IA por planta, rutas alternativas y paso de puertas; excluir spawns bajo piso o sobre muebles. · **PENDING**
- [ ] MAP-014 Hacer preview en primera persona desde editor, probar medidas y recorrido cronometrado con cuatro jugadores. · **PENDING**
- [ ] MAP-015 Separar fase greybox → navegación/objetivos → combate → arte → luz/audio → optimización → QA de mapa. · **PENDING**
- [ ] MAP-016 Preparar manifiesto de variantes por seed; ninguna variante altera geometría/colliders de forma no sincronizada. · **PENDING**
- [ ] MAP-017 Carga incremental de sectores con precarga antes de escalera/puerta; fallback si decorativo tarda; impedir entrada solo si faltan datos críticos. · **PENDING**
- [ ] MAP-018 Revisar capturas y playtest de cada planta, tiempos de recorrido, ocupación y zonas sin actividad; recortar espacio muerto. · **PENDING**
- [ ] MAP-019 Archivar fuente editable, JSON, arte exportado, colisión, grafo, ficha de misión y versión de cada mapa. · **PENDING**

### 5.4 Los tres mapas de beta: visión general

Dimensiones y número de habitaciones son **metas de greybox**, no metros medidos de mapas existentes. Se refiere a superficie transitable aproximada, no al rectángulo completo de terreno. Recortar alas si el espacio no ofrece decisiones; mantener al menos tres niveles por escenario. El hospital será un hospicio medieval de caridad, no un hospital moderno; la mansión será una residencia nobiliaria de piedra/madera. Ambos preservan la ambientación acordada.

| Mapa | Niveles | Huella aproximada / superficie transitable objetivo | Habitaciones o espacios | Fantasía de juego | Prioridad |
|---|---|---|---:|---|---|
| La Abadía del Silencio | −1, 0, +1; torre opcional +2 | 55×45 m, 2.000–3.000 m² sumados | 16–20 | Investigación religiosa, exorcismo y defensa de cripta | P0 |
| Hospital de la Misericordia | −1, 0, +1, +2 parcial | 65×45 m, 2.400–3.600 m² | 20–26 | Rescate, corrupción, corredores peligrosos y elección de rutas | P1 |
| Mansión de los Cuervos | −1, 0, +1, +2 ático | 55×40 m, 2.000–3.200 m² | 18–24 | Misterio doméstico, atajos ocultos y persecuciones verticales | P1 |

### 5.5 Mapa A — La Abadía del Silencio (P0)

**Historia:** una orden local dejó de tocar sus campanas. Una reliquia bajo la cripta encadena una aparición; un devorador protege el lugar. El equipo debe reconstruir el orden de los sellos, exorcizar la reliquia y regresar al atrio. Mapa introductorio, enseña sin hacer de la primera misión un pasillo lineal.

| Planta | Espacios y recorrido | Mecánicas |
|---|---|---|
| −1 Cripta | Escalera de sacristía → osario → nichos → cámara de reliquia; túnel de servicio conecta con claustro | Ancla final, corrupción alta, línea de defensa estrecha, ruta de escape alternativa |
| 0 Planta baja | Atrio/refugio → nave → claustro central → biblioteca/sacristía/refectorio → patio lateral | Punto de reunión, pistas, enemigos físicos, suministros y visión vertical |
| +1 Alta | Dormitorios, scriptorium, galería sobre nave, puente/balcón → escalera secundaria al refectorio | Pista de campana, observación desde altura, atajo desbloqueable |
| +2 (P2) | Campanario y techo parcial | Historia ambiental y campana opcional; no necesario para terminar |

```text
PLANTA +1        Dormitorios ─ Scriptorium ─ Galería
                      │ A                         │ B
PLANTA  0        Refectorio ─ Claustro ─ Biblioteca ─ Sacristía
                      │ C         │                 │ D
                Atrio/Salida ─ Nave ─ Patio        │
PLANTA −1        Túnel de servicio ─ Osario ─ Cámara de reliquia
```
A/B son escaleras de conexión alta; C/D son conexiones hacia cripta (una inicialmente cerrada, desbloqueable desde dentro). Diagrama conceptual, no plano de coordenadas. Diseñar el claustro como referencia central que se ve desde varias plantas. La ruta inicial a cripta pasa por la sacristía; el túnel ofrece regreso corto y recompensa explorar.

**Puzle obligatorio:** Campana, Llama, Llave. El servidor elige orden válido de los tres símbolos. Para una semilla ejemplo, biblioteca contiene «La campana precede a la llama», scriptorium «La llave va después del fuego», sacristía contiene correspondencia símbolo→oración. Solución única campana→llama→llave; tres frases del catálogo existente. En cada semilla se generan las relaciones a partir de la solución, no se permuta sin cambiar pistas. El ocultista confirma en atril y todos reciben el objetivo siguiente. El sacerdote exorciza tres etapas en cámara de reliquia; cada avance queda guardado. El inquisidor protege las dos entradas; la monja dispone refugio ante corrupción y rescata. Cuando el ancla cae, la aparición desaparece y el equipo vuelve al atrio sin que una puerta cerrada bloquee salida.

| Secreto opcional | Ubicación concreta | Pista y motivo | Recompensa acotada |
|---|---|---|---|
| Diario del bibliotecario | Estante marcado detrás de atril de biblioteca, planta 0 | Surco en suelo y libro con símbolo repetido; enseña observar objetos sin pixel hunting | Lore y ubicación de un alijo; no pista obligatoria |
| Depósito de velas | Nicho lateral del osario, −1, fuera del camino directo al ancla | Gotas de cera y corriente de aire; obliga decidir si desviarse bajo presión | 3 virotes o 1 tratamiento según presupuesto de misión |
| Pasadizo del sacristán | Puerta con mecanismo accesible desde túnel inferior | Marcas de bisagra y señal en diario; premia explorar antes de final | Atajo hacia claustro para extracción, nunca única salida |

**Motivo de diseño:** tres plantas obligan a desplazarse y comunicarse; dos rutas de cripta evitan camping de una sola puerta. El primer puzzle es pequeño para enseñar cooperación; secretos fuera de la ruta principal no son requisitos para sobrevivir.

- [ ] ABB-001 Greybox 3 niveles, 16–20 espacios, atrio visible, dos rutas altas y acceso cripta; escala y recorrido real. · **PARTIAL**
- [ ] ABB-002 Modelar nave, claustro, biblioteca, refectorio, sacristía, dormitorio, scriptorium, osario y cámara del ancla. · **PENDING**
- [ ] ABB-003 Escaleras A/B y C/D transitables, balcones con barandillas y visibilidad a planta baja. · **PARTIAL**
- [ ] ABB-004 Definir salida y refugio inicial, puerta de túnel desbloqueable, rutas de rescate y spawn por rol. · **PENDING**
- [ ] ABB-005 Colocar tres sockets de pistas y atril; generar solución única y mapear símbolos a frases. · **PARTIAL**
- [ ] ABB-006 Distribuir virotes/ungüentos/sellos según riesgo; asegurar ruta principal ganable sin secretos. · **PARTIAL**
- [ ] ABB-007 Colocar aparición y devorador con spawns fuera de vista; director activa por avance, no por RNG imposible. · **PARTIAL**
- [ ] ABB-008 Implementar ancla de tres fases, fallo recuperable, protección de área y extracción sin softlock. · **PARTIAL**
- [ ] ABB-009 Añadir tres secretos con pista visual/sonora, recompensa única y telemetría; no necesarias para misión. · **PARTIAL**
- [ ] ABB-010 Arte modular piedra húmeda, velas, libros y campana; pasar de greybox a una planta completa de referencia. · **PENDING**
- [ ] ABB-011 Sonido por nave, cripta, biblioteca y patio; campana narrativa; orientación vertical correcta. · **PENDING**
- [ ] ABB-012 Validar camino de misión, escaleras, bloqueo de puertas, puzzles, rescates, salida y spawn para toda seed aprobada. · **PARTIAL**
- [ ] ABB-013 Realizar ≥3 partidas humanas completas, medir 12–18 min objetivo y corregir espacios muertos. · **PENDING**
- [ ] ABB-014 Capturas reales y ficha de misión; liberar mapa solo si pasa P0. · **PENDING**

### 5.6 Mapa B — Hospital de la Misericordia (P1)

**Historia:** un hospicio medieval atendió a enfermos durante una epidemia ficticia; su sanadora desapareció y los instrumentos de la enfermería actúan como focos de corrupción. Evitar convertir enfermedades reales o víctimas en villanos; el peligro es sobrenatural y ficticio. No usar neon, quirófano moderno ni instrumental contemporáneo. Es el mapa donde la monja debe brillar sin volver a los demás espectadores.

| Planta | Espacios | Dinámica |
|---|---|---|
| −1 | Almacén de hierbas, lavandería, osario/morgue medieval, conducto de servicio | Suministros, atajo peligroso, pista de registro |
| 0 | Entrada/recepción, sala común larga, cocina, patio, escalera ancha, capilla | Rutas de escolta, dos zonas de amenaza física, punto de extracción |
| +1 | Salas de aislamiento, enfermería, botica, dormitorio de cuidadores, galería | Corrupción elevada, localizar focos, investigar casos ficticios |
| +2 parcial | Archivo alto, cuarto del encargado, escalera de servicio | Segundo foco, pista importante y ruta alternativa de regreso |

**Mecánica exclusiva:** dos focos malditos (sala de aislamiento y morgue) incrementan la corrupción en zonas concretas. Encontrar su orden de cierre en registros, estabilizar un testigo ficticio si hay capacidad de contenido (P1), sino estabilizar una reliquia transportable. La monja elige cuándo gastar sello; sacerdote purifica anclas mediante frases existentes; inquisidor escolta por corredor ancho; ocultista determina ruta correcta. Objetivo principal: cerrar ambos focos y extraer el equipo. No exigir escolta de IA compleja para P1 si compromete entrega; el testigo puede ser un objetivo estático o reliquia.

**Puzle de registros:** tres camas/objetos identificados por símbolos, tres horarios ficticios y tres salas. Pistas en botica y archivo delimitan asociación única mediante matriz lógica pequeña. La cama marcada con espiral no estuvo en sala norte; campana precede a hoja; una tercera pista fija relación habitación/horario. El generador construye restricciones y rechaza las que admiten cero o varias soluciones. Diario muestra tabla para tachar; no pedir conocimiento médico real. Resultado revela orden de los focos y las frases correspondientes.

| Secreto | Ubicación | Pista y razón | Recompensa |
|---|---|---|---|
| Armario de la boticaria | Botica +1, detrás de estante accesible | Una receta ficticia coincide con marcas del mueble; premia lectura | 1 tratamiento de emergencia |
| Puerta del montacargas manual | Lavandería −1 conecta corredor de servicio de planta 0 mediante escalera, no ascensor funcional obligatorio | Cadena, bisagras y marcas de servicio; alternativa al corredor principal | Atajo seguro parcial tras abrir pestillo |
| Carta del cuidador | Archivo +2, escritorio con cajón falso señalizado | Dos notas contradicen inventario; incentiva inspección de la planta alta | Lore y aviso de aparición posterior, no solución obligatoria |

- [ ] HOS-001 (P1) Greybox de 4 niveles, 20–26 espacios y gran sala común; validar ruta de escolta y servicio. · **PARTIAL**
- [ ] HOS-002 (P1) Escaleras principales/de servicio, galería y descansillos amplios; conexión al sótano sin salto de planta. · **PARTIAL**
- [ ] HOS-003 (P1) Crear camas, cortinas, hierbas, estantes, registros, jarras, camillas medievales y señalización de sala. · **PENDING**
- [ ] HOS-004 (P1) Dos focos de corrupción con reglas y feedback; zonas claramente delimitadas sin color exclusivo. · **PENDING**
- [ ] HOS-005 (P1) Puzzle de asociación de registros, solver de unicidad, al menos 3 variantes aprobadas y ayudas. · **PARTIAL**
- [ ] HOS-006 (P1) Definir objetivo transportable sencillo o testigo estático; comprobar rescate/abandono y recuperación. · **PENDING**
- [ ] HOS-007 (P1) Colocar rutas de criatura física, aparición y persecuciones de aislamiento; evitar aparición junto a caídos. · **PENDING**
- [ ] HOS-008 (P1) Diseñar suministros escasos que premian volver por servicio; sin ruta obligatoria bloqueada por consumo. · **PENDING**
- [ ] HOS-009 (P1) Tres secretos opcionales, pista perceptible y recompensa acotada; puerta de servicio replicada. · **PENDING**
- [ ] HOS-010 (P1) Diferenciar iluminación: tonos más pálidos, textiles húmedos, ventanas altas, zonas contaminadas. · **PENDING**
- [ ] HOS-011 (P1) Ambientes de corredor, patio y sótano; pasos y crujidos, sin audio invasivo sobre recitación. · **PENDING**
- [ ] HOS-012 (P1) Gate de hospital: misión completa con cuatro roles, extracción válida, FPS y red dentro de objetivos. · **BLOCKED**
- [ ] HOS-013 (P1) ≥2 partidas humanas completas con semilla distinta, corregir deadlocks y tiempos de 18–25 min. · **BLOCKED**

### 5.7 Mapa C — Mansión de los Cuervos (P1)

**Historia:** una familia noble selló un objeto maldito en la casa. Las habitaciones se sienten habitadas, pero algo desordena puertas y pasadizos. La arquitectura debe contar historia: habitaciones privadas, servicio y sótano conectados, no un castillo genérico. Mapa de persecución e investigación, con pequeñas zonas de defensa y escape.

| Planta | Espacios | Dinámica |
|---|---|---|
| −1 | Bodega, despensa, túnel de servicio, cámara sellada | Encuentro final y ruta corta de extracción |
| 0 | Vestíbulo alto, salón, comedor, cocina, biblioteca, patio posterior | Escalera central visible, atajos, exploración en circuito |
| +1 | Dormitorios, despacho, galería de retratos, corredor de servicio | Pistas familiares, aparición acechante, rutas paralelas |
| +2 ático | Trastero, torre pequeña, archivo familiar | Objeto/reliquia y tercera pista; escalera secundaria estrecha con descansillo |

**Mecánica exclusiva:** en ciertos hitos una puerta de atajo queda temporalmente bloqueada y se abre otra ruta señalizada. No mover paredes arbitrariamente ni desincronizar colliders; cambios de puertas autoritativos y anunciados. El perseguidor acechante cambia de zona por rutas reales, no teletransporte invisible junto a un jugador. El objetivo exige recuperar tres marcas familiares en biblioteca, despacho y ático para descubrir el ancla en bodega. El final consiste en identificar orden de sellos, exorcizar y escapar por vestíbulo o servicio.

**Puzle de rutas familiares:** símbolos en tres retratos y una carta ordenan una secuencia de tres habitaciones; ejemplo: «El cuervo vigila el roble; el roble antecede a la llave». Corresponden a tres objetos con marcas repetidas y el códice indica su traducción a las frases. Usar restricciones explícitas, no acertijos ambiguos; verificar solución única, y ofrecer ayuda después de intentos. Una variante puede usar conexión de nodos de heráldica en tablero, con pistas suficientes y solución única.

| Secreto | Ubicación | Pista y razón | Recompensa |
|---|---|---|---|
| Biblioteca giratoria | Planta 0, estante con emblema de cuervo; salida a corredor de servicio | Huellas en suelo, lomo desplazado; explorar en lugar de correr en línea recta | Atajo de persecución y 3 virotes |
| Cofre de la torre | Ático +2, bajo un tapiz; no requiere saltos de precisión | Marcas heráldicas visibles y carta secundaria | Coleccionable de lore y 1 consumible, según presupuesto |
| Relicario de la cocinera | Bodega −1, detrás de barriles movibles mediante interacción | Corriente de aire y símbolo en pared; enseña inspección bajo presión | 1 sello o ruta corta, nunca ancla obligatoria |

- [ ] MAN-001 (P1) Greybox de 4 niveles, 18–24 espacios, vestíbulo de doble altura, escaleras central/de servicio y ático. · **PARTIAL**
- [ ] MAN-002 (P1) Conectar biblioteca, cocina, galería y bodega en circuitos; ruta de escape legible desde cámara final. · **PARTIAL**
- [ ] MAN-003 (P1) Crear muebles de casa nobiliaria, tapices, retratos ficticios, chimeneas, barriles, pasadizos y cofres. · **PENDING**
- [ ] MAN-004 (P1) Marcas familiares y puzzle de orden/rutas con solución única y variantes consistentes. · **PENDING**
- [ ] MAN-005 (P1) Sistema de puertas que alterna ruta con señal; asegurar al menos un camino válido a objetivo/salida en cada estado. · **PENDING**
- [ ] MAN-006 (P1) Implementar acechante o variante del devorador con patrón diferente; telegráfico y navegable por escalera. · **PENDING**
- [ ] MAN-007 (P1) Pistas en biblioteca, despacho y ático; ancla en bodega, objetivo y tres pasos rituales. · **PENDING**
- [ ] MAN-008 (P1) Tres secretos opcionales con evidencia física, interacción y recompensa única. · **PENDING**
- [ ] MAN-009 (P1) Luz cálida de hogar apagado, ventanas de luna, siluetas en galería y contraste de profundidad. · **PENDING**
- [ ] MAN-010 (P1) Crujidos de madera, viento, chimenea, objetos que caen y sonido entre plantas con oclusión. · **PENDING**
- [ ] MAN-011 (P1) Validar que cambios de puerta no encierren jugadores, caídos ni IA; servidor replica colisión y estado. · **PENDING**
- [ ] MAN-012 (P1) ≥2 partidas humanas completas, semillas distintas, balance de recursos, ruta, tensión y FPS. · **PENDING**
- [ ] MAN-013 (P1) Gate de mansión: arte, objetivos, extracción, secretos, QA y capturas reales; deshabilitar si no pasa. · **PENDING**

### 5.8 Reglas transversales de placement de secretos y puzzles

- Un secreto debe estar cerca de una ruta razonable pero fuera de la trayectoria óptima; indicio previo (marca, sonido, luz, diario) en vez de exigir probar cada pared.
- Distribuirlos entre plantas para premiar verticalidad. No colocar todas las recompensas en la misma planta segura.
- Cada secreto tiene acción clara, estado persistente durante la misión, recompensa finita y alternativa si no se encuentra.
- No esconder llave obligatoria detrás de un secreto opcional. No depender de una textura que pueda faltar.
- Las pistas obligatorias se distribuyen de manera que al menos una de ellas sea accesible desde ruta secundaria. Señalizar el área sin revelar respuesta. La secuencia final no requiere leer durante un ataque sin protección.
- Dar tiempo de decisión: en investigación el director reduce frecuencia de amenaza, pero no congela mundo; durante exorcismo sube tensión de forma predecible, con telegráficos y rutas de retirada.
- Evitar que una sola clase tenga todo el tiempo de pantalla. La solución se comparte en diario; los demás siguen explorando, defendiendo, cuidando recursos o identificando salida.

---

## 6. Enemigos, director de terror, objetivos y rejugabilidad — DESIGN/ENG

### 6.1 Bestiario y gramática de amenazas

| Enemigo | Familia | Comportamiento | Cómo enfrentarlo | Beta |
|---|---|---|---|---|
| Aparición | Espiritual | Merodea, detecta, persigue, aumenta corrupción; retrocede ante oración; ligada a ancla | Sacerdote + ocultista + monja | P0 |
| Devorador | Físico | Patrulla, oye, persigue, prepara ataque cuerpo a cuerpo, recupera; puede subir escaleras | Inquisidor, apoyo/escape del equipo | P0 |
| Acechante | Físico/variante | Se oculta en nodos permitidos, anuncia ataque con sonido, embosca tras giro o puerta | Inquisidor + comunicación y rutas | P1 |
| Guardián del ancla | Espiritual/variante | Protege objetivo; alterna amenaza de proximidad y ventana de repulsión, fases por progreso | Sacerdote y equipo coordinado | P1 |
| Poseído | Mixto | Víctima a estabilizar, no matar | Contención, purificación, exorcismo | P2 hasta validar, no necesario para 3 mapas |

Usar máquina de estados (FSM): idle/patrol → investigate → chase → windup → attack → recover, más repel/stagger/death según clase. Los ataques deben tener preparación y posibilidad de respuesta; no daño instantáneo porque el enemigo toca un collider invisible. Puede conservarse el contacto en apariciones como presión espiritual con ticks y telegráficos. No reciclar exactamente el mismo patrón y únicamente subir HP. El guardián puede reutilizar el espectro con conducta nueva, sin crear un jefe cinemático costoso.

### 6.2 Director de tensión

Un director servidor evalúa etapa de misión, recursos, jugadores caídos, tiempo sin amenaza y presupuesto de encuentros. Alterna exploración, presagio, persecución, alivio y ritual final. Evitar spawns frente al jugador, sobre un caído, detrás de puerta sin ruta o durante recuperación crítica sin ventana. Los sonidos falsos son señales ambientales, nunca una mecánica que engaña sobre estado de vida o objetivo real. Eventos controlados: vela se apaga, puerta cruje, golpe distante, sombra, susurro, caída de objeto decorativo. Sin sobresaltos continuos; el silencio también es parte del terror.

| Intensidad | Situación | Regla inicial |
|---|---|---|
| 0 — refugio/entrada | Preparación y onboarding | Sin ataque en spawn; ventana de 15 s para orientarse |
| 1 — exploración | Buscar pistas | Aparición distante, amenaza sonora, recursos visibles |
| 2 — investigación | Reunir/revisar evidencia | Uno o dos frentes activos; nunca cortar todos los caminos |
| 3 — exorcismo | Defender el ancla | Oleadas finitas, telegráficos, sello de monja útil, avance guardado |
| 4 — extracción | Vuelta a salida | Ruta clara, presión controlada y duración máxima; no castigar eternamente |

### 6.3 Checklist amenazas y misión

- [ ] AI-001 Definir catálogos de enemigos: HP o corrupción, velocidad, rango, ataque, telegráfico, cooldown, sentidos, navegación y resistencias. · **PENDING**
- [ ] AI-002 Implementar FSM con transición por evento/tick, pruebas deterministas y cancelación cuando muere/desaparece. · **PENDING**
- [ ] AI-003 Percepción por distancia, línea de visión y ruido de acción permitido; no captar conversaciones del micrófono para IA. · **PENDING**
- [ ] AI-004 Navegación A* por planta, puertas y rampas, actualizaciones escalonadas y replanificación ante bloqueo. · **PENDING**
- [ ] AI-005 Evitar que enemigos atraviesen paredes/techos, aparezcan bajo piso o ataquen a través de planta. · **PENDING**
- [ ] AI-006 Aparición: corrupción, retroceso temporal, vínculo a ancla y objetivo exorcismo. · **PENDING**
- [ ] AI-007 Devorador: ataque físico telegráfico, hitbox, cooldown, stagger, muerte y limpieza de cadáveres. · **PENDING**
- [ ] AI-008 Garantizar daño solo en ventana/rango/LOS correctos; sincronizar animación con servidor. · **PENDING**
- [ ] AI-009 Targeting de equipo sin focalizar siempre a monja/sacerdote; ponderar distancia, ruido y amenaza. · **PENDING**
- [ ] AI-010 Límite activo inicial de 1 espectro + 2 físicos en encuentro normal; director ajusta con playtest. · **PENDING**
- [ ] AI-011 Presupuesto de encuentros y reposo; no spawn ilimitado, no granja ni castigo sin respuesta. · **PENDING**
- [ ] AI-012 Spawns elegibles por grafo, distancia, visibilidad y exclusiones; rechazar si no hay lugar razonable. · **PENDING**
- [ ] AI-013 Comportamiento de enemigos en escaleras, pasillos estrechos, múltiples alturas y puertas. · **PENDING**
- [ ] AI-014 Probar persecución con 4 jugadores, targets distintos, cambio de planta y reanimación. · **PENDING**
- [ ] AI-015 Director de tensión con fases, recuperación de equipo y caps de eventos; semilla reproducible. · **PENDING**
- [ ] AI-016 Eventos de miedo procedurales acotados: golpes, apagones visuales, sombras, puertas y susurros con cooldown. · **PENDING**
- [ ] AI-017 No forzar flasheo, cámara o sonido excesivo; respetar opción de movimiento reducido y volumen. · **PENDING**
- [ ] AI-018 (P1) Acechante: patrón de emboscada y audio/visual reconocible, sin teletransporte arbitrario. · **PENDING**
- [ ] AI-019 (P1) Guardián de ancla: fases ligadas a pasos de ritual, ventana de vulnerabilidad, fin inequívoco. · **PENDING**
- [ ] AI-020 (P1) Variantes por mapa y dificultad; ajustar comportamiento, recursos y ubicación en lugar de multiplicar vida. · **PENDING**
- [ ] AI-021 Mostrar debug de rutas, estado, objetivo y spawn; registrar razones de derrota para balance. · **PENDING**
- [ ] AI-022 Fallback de animación ausente conserva hitbox, tiempos y señal de ataque visible. · **PENDING**
- [ ] MIS-001 Objetivo común claro al entrar; briefing en lobby y mapa, diario actualiza en tiempo real. · **PENDING**
- [ ] MIS-002 Definir etapas de misión y prerrequisitos en JSON; estados únicos por sala y seed. · **PENDING**
- [ ] MIS-003 Distribuir sockets de pistas/objetos, seleccionar variante válida y registrar semilla de QA. · **PENDING**
- [ ] MIS-004 Validador estático de grafo de dependencias, claves, recursos y rutas; detectar dependencia circular. · **PENDING**
- [ ] MIS-005 Resolver puzzles de orden/relación mediante solver puro; probar cada variante con solución única y pistas completas. · **PENDING**
- [ ] MIS-006 Añadir ayudas diegéticas tras tiempo/fallos (diario, marca de pista) sin dar respuesta inmediata ni castigo infinito. · **PENDING**
- [ ] MIS-007 Prevenir pérdida permanente de objeto clave; si cae fuera del mundo, recuperar en ubicación segura definida. · **PENDING**
- [ ] MIS-008 Definir interacción de inventario compartido y objetos únicos; servidor arbitra transferencias. · **PENDING**
- [ ] MIS-009 Guardar etapa de ritual exitosa; fallo no borra todo el progreso, aumenta tensión moderada. · **PENDING**
- [ ] MIS-010 Definir condiciones de victoria, fracaso, todos caídos, abandono, ventana de rescate y recuperación por checkpoint. · **PENDING**
- [ ] MIS-011 Diseñar extracción visible y desbloqueada al cumplir objetivo; no exigir que un espectador llegue físicamente. · **PENDING**
- [ ] MIS-012 Resultado incluye objetivos, supervivientes, rescates, pistas, recursos y secretos; sin ranking que castigue soporte. · **PENDING**
- [ ] MIS-013 Reiniciar/repetir misión con misma seed (QA) o nueva variante (jugadores) sin estado de sesión anterior. · **PENDING**
- [ ] MIS-014 (P1) Dificultades Explorador/Orden: modificar intensidad, ayudas y recursos; conservar reglas fundamentales y legibilidad. · **PENDING**
- [ ] MIS-015 (P1) Al menos 3 configuraciones consistentes de pistas/recursos por mapa, sin generar arquitectura impredecible. · **PENDING**
- [ ] MIS-016 Revisar misión con 4 roles, objetivo completo, salida, secretos y fallos recuperables; no aceptar recorrido de un solo jugador como prueba de co-op. · **PENDING**

### 6.4 Balance: decisiones antes que números

Hipótesis inicial, a validar en laboratorios. Vida 100. Daño físico de ataque 18–25 HP con windup ~0,6 s y recuperación ~1,2 s; aparición causa 6–10 corrupción/s de exposición relevante, mitigada por sello. Valores no definitivos; calibrar evitando que un contacto de 300 ms borre al jugador. Inquisidor 12 virotes + reposiciones limitadas; estimar coste de dos virotes por devorador, suficientes para encuentros obligatorios más margen, no todos los eventos. Monja 3 tratamientos + dos sellos, reparto de usos; suministros opcionales alivian riesgo, no obligan. Sacerdote conserva cooldown, su poder depende de ancla y alcance, no maná. Si el grupo puede encadenar repulsión sin riesgo, usar rutas/ventanas de objetivo y amenazas mixtas, no bajar artificialmente fiabilidad de voz.

- [ ] BAL-001 Hoja de parámetros central de daño, HP, corrupción, velocidades, stamina, recursos y cooldown; cambios versionados. · **PENDING**
- [ ] BAL-002 Calcular presupuesto de daño y suministros por misión, incluyendo fallos razonables; ruta principal ganable sin secretos. · **PENDING**
- [ ] BAL-003 Medir tasa de éxito de voz vs oportunidades, tiempo de vulnerabilidad y daño durante confirmación; no penalizar error técnico como fallo de jugador. · **PENDING**
- [ ] BAL-004 Medir virotes por encuentro, uso de melee, bloqueos, tiempo de recarga y daño; evitar estrategia dominante. · **PENDING**
- [ ] BAL-005 Medir tiempo de puzzle, errores, ayudas, pistas faltantes y tiempo de inactividad de otros roles. · **PENDING**
- [ ] BAL-006 Medir tratamientos/sellos gastados, curación desperdiciada, rescates y tiempo de monja sin acción significativa. · **PENDING**
- [ ] BAL-007 Medir corrupción por planta y fase, frecuencia de posesión y posibilidad de recuperación; evitar espiral irreversible. · **PENDING**
- [ ] BAL-008 Revisar posibilidad de kite infinito (correr en círculo), camping, bloquear puertas, duplicar suministros o farmear. · **PENDING**
- [ ] BAL-009 Probar equipo novato y equipo experimentado, rotar clases; separar problemas de aprendizaje de balance. · **PENDING**
- [ ] BAL-010 Encuesta por rol (1–5 diversión, claridad, tensión, agencia y cooperación), comentario libre y momento favorito/aburrido. · **PENDING**
- [ ] BAL-011 Ajustar un conjunto pequeño de variables por iteración y comparar logs de seed idéntica; no cambiar diez sistemas simultáneamente. · **PENDING**
- [ ] BAL-012 Comprobar duración objetivo y al menos una decisión relevante por rol cada 30–60 s durante fase activa. · **PENDING**
- [ ] BAL-013 (P1) Validar dificultad adicional con más presión/menos ayudas, sin romper puzzles ni hacer enemigos esponjas. · **PENDING**
- [ ] BAL-014 Cerrar parámetros de beta, documentar hipótesis no resueltas y límites de contenido; no rebalancear en último día sin regresión. · **PENDING**

---

## 7. Sonido y música — ART/ENG

El audio es una herramienta jugable: escuchar una criatura antes de verla, diferenciar planta o habitación y avisar a compañeros. Evitar saturar el micrófono con audio de juego; la captura permanece local, sin ruta a altavoces. No reproducir las grabaciones de oraciones como ambientación. La música debe dar espacio al silencio y la voz. El usuario puede usar auriculares, pero no exigirlos si el micrófono funciona sin ellos; probar altavoz y reducción de eco real.

| Grupo | Inventario inicial |
|---|---|
| Pasos (12–18 clips/variantes) | Piedra, madera, escalera, tierra, caminar/correr, enemigo pesado; pitch acotado |
| Arquitectura (10–15) | Puertas, pestillo, bisagra, reja, madera, cadena, escalera, golpe y caída de objeto |
| Amenazas (10–15) | Susurros ficticios, rugido, respiración, ataque anticipado, golpe, muerte, espectro repelido |
| Roles (12–18) | Libro, páginas, sello, oración confirmada sin voz grabada, ballesta, recarga, espada, bloqueo, códice, vendas y purificación |
| UI (6–10) | Selección, listo, ping, objetivo nuevo, error, pista, victoria y derrota |
| Ambientes (3–6 loops) | Abadía/crípta, hospital/patio, mansión/ático; viento, humedad, madera y reverberación |
| Música (3–4 stems/loops) | Menú, exploración muy sutil, tensión ritual y resultado; original/licenciada |

- [ ] AUD-001 Guía sonora: volumen relativo, identidad de cada amenaza, espacio de silencio, momentos de música y fuentes permitidas. · **PENDING**
- [ ] AUD-002 Descargar/crear sonidos autorizados, registrar licencia y autor por clip, eliminar material con restricciones incompatibles. · **PENDING**
- [ ] AUD-003 Mantener master original y versiones comprimidas; normalizar con headroom, cortar silencios no deseados, loop sin click. · **PENDING**
- [ ] AUD-004 AudioContext iniciado por interacción del jugador; manejar suspensión, reanudación, salida y pérdida de dispositivo. · **PENDING**
- [ ] AUD-005 Buses master, música, ambiente, efectos y UI; volumen persistente, mute, opción dinámica reducida. · **PENDING**
- [ ] AUD-006 PannerNode o audio posicional equivalente, distancia, dirección y posición Y; prueba desde distintas plantas. · **PENDING**
- [ ] AUD-007 Occlusión sencilla por habitaciones/puertas y reverberación por zona; no calcular cientos de raycasts de audio por frame. · **PENDING**
- [ ] AUD-008 Pasos por superficie y velocidad, sincronizados a movimiento/animación; evitar sonidos duplicados en snapshots. · **PENDING**
- [ ] AUD-009 Sonidos de puerta, reja, palanca, cofre y pistas activados por evento único del servidor. · **PENDING**
- [ ] AUD-010 Amenazas: señal anticipada de ataque y sonido de persecución; no revelar ubicación exacta si no corresponde. · **PENDING**
- [ ] AUD-011 Sacerdote: libro, progreso suave y confirmación, repulsión y rechazo diferenciados; no interferir con reconocimiento. · **PENDING**
- [ ] AUD-012 Inquisidor: disparo, recarga, impacto, golpe, bloqueo, virote agotado; distinguir arma lista/no lista. · **PENDING**
- [ ] AUD-013 Ocultista: inspección, página y puzzle resuelto/error; no dar pista accidental con sonido de opción correcta. · **PENDING**
- [ ] AUD-014 Monja: tratamiento, sello, rescate y purificación, peligro de aliado; feedback local y compartido apropiado. · **PENDING**
- [ ] AUD-015 Ambiente por planta y sector, transición de audio suave al atravesar escalera o puerta. · **PENDING**
- [ ] AUD-016 Director de audio: eventos aleatorios con límite, música de tensión según fase, sin sobresaltos constantes. · **PENDING**
- [ ] AUD-017 Ducking moderado (bajar ciertos buses durante recitación) solo local y configurable; verificar que no oculta peligro. · **PARTIAL**
- [ ] AUD-018 Subtítulos/señales visuales para alertas relevantes, dirección opcional; juego comprensible con sonido reducido. · **PENDING**
- [ ] AUD-019 Límites de voces simultáneas y pools; no aumentar memoria con cada repetición, liberar buffers al salir. · **PENDING**
- [ ] AUD-020 Fallback procedural/silencio seguro por sonido faltante; aviso visual redundante si afecta gameplay. · **PENDING**
- [ ] AUD-021 Prueba altavoz/auriculares y voz real con efectos simultáneos; medir precisión y latencia, evitar captura de audio del juego. · **PENDING**
- [ ] AUD-022 (P1) Identidad sonora diferenciada hospital, mansión y abadía con loops, amenazas y materiales propios. · **PENDING**
- [ ] AUD-023 Mezcla final a volumen cómodo, sin clipping ni picos extremos; verificar controles y créditos. · **PENDING**

---

## 8. UX, accesibilidad, onboarding y producto — DESIGN/ART/ENG

- [ ] UX-001 Menú principal con Jugar, Crear/Unirse a sala, Tutorial/Laboratorios, Ajustes, Créditos y Salir de sala; navegación teclado/mouse. · **PENDING**
- [ ] UX-002 Selección de clases con arte real del juego, rol, controles, fortalezas/debilidades y estados ocupado/listo. · **PENDING**
- [ ] UX-003 Lobby: código de sala copiable, mapa/dificultad, cuatro plazas, estado de conexión, listo y anfitrión; errores legibles. · **PENDING**
- [ ] UX-004 Intro breve de misión con objetivos y amenazas conocidas; omitir si equipo ya la vio. · **PENDING**
- [ ] UX-005 Tutorial común: movimiento, apuntar, interactuar, ping, diario, recoger y rescatar; práctica en zona segura. · **PENDING**
- [ ] UX-006 Tutorial sacerdote: micrófono, permiso, carga, una oración, Auto Cast y confirmación manual; explicación breve de rechazo. · **PENDING**
- [ ] UX-007 Tutorial inquisidor: apuntar, disparar, recargar, espada, bloqueo y munición. · **PENDING**
- [ ] UX-008 Tutorial ocultista: lente, pista, diario, hipótesis, confirmación y ayuda. · **PENDING**
- [ ] UX-009 Tutorial monja: selección aliado, curar, purificar, sello, rescate y administración de recursos. · **PENDING**
- [ ] UX-010 HUD común de vida, corrupción, stamina cuando aplica, compañeros y objetivo; iconos y texto breves. · **PENDING**
- [ ] UX-011 HUD específico por rol: palabras del grimorio, virotes/recarga, pistas pendientes y cargas médicas/sellos. · **PENDING**
- [ ] UX-012 Indicadores de daño, corrupción, alerta de aliado caído, cooldown y acción interrumpida; información clara sin cubrir visión. · **PENDING**
- [ ] UX-013 Ping de objeto/ruta/peligro con nombre y planta; diario compartido muestra solo información revelada. · **PENDING**
- [ ] UX-014 Mapa/diario básico de habitaciones descubiertas, planta actual y rutas; no minimapa omnisciente de enemigos. · **PENDING**
- [ ] UX-015 Interacción contextual con indicación de distancia, tecla, requisito de clase y estado; evitar prompts que se superponen. · **PARTIAL**
- [ ] UX-016 Ajustes gráficos bajo/medio/alto, resolución dinámica, FOV, sensibilidad, inversión de eje, movimiento reducido y gamma calibrable. · **PARTIAL**
- [ ] UX-017 Ajustes de audio separados, subtítulos, contraste, escala de texto y remapeo de controles; persistencia y restablecer defaults. · **PARTIAL**
- [ ] UX-018 Ajustes avanzados de voz: selector micrófono/motor, perfil, Auto Cast, diagnóstico/export, sin complicar onboarding. · **PENDING**
- [ ] UX-019 Pantalla de carga con fases, progreso real, descarga de mapa/modelo, reintento y regreso al lobby; evitar barra falsa. · **PENDING**
- [ ] UX-020 Escape abre overlay de opciones sin pausar partida; advertir que el equipo sigue jugando. · **PENDING**
- [ ] UX-021 Espectador de aliados, estado de rescate/checkpoint y salida; no entregar información oculta de enemigo. · **PENDING**
- [ ] UX-022 Resultados con objetivos, supervivencia, aportes por rol, secretos y volver a jugar; sin penalizar rol de soporte. · **PENDING**
- [ ] UX-023 Aviso de horror/sensibilidad, opción reducir destellos y sobresaltos visuales, evitar flashes rápidos y efectos obligatorios. · **PENDING**
- [ ] UX-024 Flujo de error de WebGL, red, asset y micrófono; códigos para QA, recuperar sesión o salir seguro. · **PENDING**
- [ ] UX-025 Verificar foco visible, teclado, contraste, escalado 125–150% navegador y texto español sin desbordes. · **PENDING**
- [ ] UX-026 Prueba de cinco novatos sin instrucciones externas: medir tiempo hasta jugar, errores y comprensión; ajustar tutorial. · **PENDING**
- [ ] UX-027 Página de ayuda, requisitos, limitaciones, privacidad, créditos y canal de feedback; no prometer plataformas no verificadas. · **PENDING**
- [ ] UX-028 Verificar menú/escenas en 1366×768, 1920×1080, ultrawide, pantalla completa y ventana; aspect ratio correcto y HUD no invasivo. · **PENDING**

---

## 9. Rendimiento y calidad técnica — ENG/QA

Metas iniciales ajustables según hardware medido. Perfil de referencia propuesto: PC Windows, CPU 4–6 núcleos, 8–16 GB RAM y GPU integrada moderna o dedicada básica; registrar hardware real del usuario y de un segundo tester. No afirmar FPS sin hardware y captura. Presupuesto de escena visible aproximado: 100–200 draw calls (llamadas de dibujo) en calidad media, 150–250k triángulos visibles como punto de partida, textura GPU 256–384 MB objetivo, 1–2 luces con sombra relevantes. Ajustar por mediciones; no imponer límites arbitrarios si el motor cumple tiempo de frame. El modelo de voz y su consumo de RAM cuentan especialmente en el sacerdote.

- [ ] PERF-001 Benchmark reproducible: ruta fija de 90 s por mapa, combate con cuatro jugadores y sacerdote recitando; registrar FPS y p95 frame time. · **PENDING**
- [ ] PERF-002 Medir CPU/GPU, memoria JS, recursos GPU estimados, draw calls, triángulos, carga inicial y pico durante modelo de voz. · **PENDING**
- [ ] PERF-003 InstancedMesh/agrupado de geometría repetida de piedra, antorchas y props; conservar materiales y colisiones correctas. · **PENDING**
- [ ] PERF-004 Culling por cámara y sectores/puertas, LOD y distancia de render; sin pop-in de objetivos/peligros críticos. · **PENDING**
- [ ] PERF-005 Sombras selectivas, luces agrupadas y materiales compartidos; reducir postprocesos en calidad baja. · **PENDING**
- [ ] PERF-006 Escala de render y límite de pixel ratio configurable; evitar 4K automático en pantallas de alta densidad. · **PENDING**
- [ ] PERF-007 Texturas optimizadas y atlas; no PNG enorme por cada pared; medir calidad y tiempo de decodificación. · **PENDING**
- [ ] PERF-008 GLB por sector/asset, compresión opcional tras validar decodificador; no archivos >25 MiB en assets estáticos Workers. · **PENDING**
- [ ] PERF-009 Modelo Vosk separado de descarga de mapa; caché versionada/origen propio o almacenamiento autorizado; verificar integridad y recuperación de carga fallida. · **PENDING**
- [ ] PERF-010 Precarga por sectores según ruta/vecindad y manifest; carga diferida de mapa no elegido; presupuesto de transferencias. · **PENDING**
- [ ] PERF-011 Pool para partículas, proyectiles, sonidos y entidades visuales; evitar allocation churn (asignaciones repetidas) en loop. · **PENDING**
- [ ] PERF-012 Limitar frecuencia de actualización UI, solver, IA, audio y snapshots; no recalcular todo cada frame. · **PENDING**
- [ ] PERF-013 Revisar que el reconocimiento no bloquee el render; mantener worker y medir picos CPU durante dos reconocedores. · **PENDING**
- [ ] PERF-014 Probar varias partidas consecutivas, cambios de escena y desconexiones; detectar fuga de memoria/listeners/WebGL/audio. · **PENDING**
- [ ] PERF-015 Probar calidad baja a 30 FPS mínimo objetivo y media a 60, con captura de métricas; documentar equipos donde no alcanza. · **PENDING**
- [ ] PERF-016 Prueba cold cache/warm cache, red lenta, CDN caído, R2 opcional y timeout; no depender de hotlinks. · **PENDING**
- [ ] PERF-017 Prueba 60 minutos con 4 clientes y salas concurrentes según presupuesto; registrar latencia, estabilidad y costos. · **PENDING**
- [ ] PERF-018 Gate de rendimiento por mapa antes de habilitarlo; degradar arte antes de recortar funcionalidad esencial. · **PENDING**

---

## 10. QA integral: pruebas, seguridad, privacidad y criterios de beta

### 10.1 Pirámide de pruebas y evidencia

Unitarias (`node:test`) verifican lógica sin navegador. Integración prueba servidor y protocolo con datos reproducibles. Playwright automatiza pantallas, movimiento, fixtures de voz, cuatro contextos, fallos de assets y reconexión. Prueba humana real valida voz acústica, cooperación, miedo, rendimiento y legibilidad. No confundir mocks con el motor verdadero. Guardar por build: fecha, commit, navegador/hardware, seed, pasos, resultado, logs y captura real si aplica. El dashboard de QA muestra PASS/FAIL/BLOCKED, no «implementado» como sinónimo de PASS.

### 10.2 Matriz de escenarios mínimos

| Suite | Casos esenciales |
|---|---|
| Inicio/menú | Carga, refresh, permiso mic, elección/ocupación de clase, código inválido, salir, pantalla completa |
| Locomoción | Pasillos estrechos, rampas/escaleras rectas y L, balcones, puertas, colisiones a 30/60 FPS, cambio foco |
| Voz | 6 frases, benignas, negaciones, silencios, ruido, Auto Cast, cierre manual, 12 s, desconexión, perfil, respuesta tardía |
| Combate | Espada/ballesta, recarga, daño, bloqueo, espectro inmune, repulsión, cooldown y muerte |
| Investigación | Unicidad por seed, evidencia y prerrequisitos, fallo, reintento, cancelación, pista inaccesible, ayuda |
| Soporte | Tratamiento, purificación, sello, rescate por cualquiera, doble rescate, caída de monja, posesión, espectador |
| Coop | Dos y cuatro clientes, latencia, pérdida, reconexión, abandono obligatorio, duplicados, versión incompatible, fin de misión |
| Mapas | Todas plantas, spawns, rutas IA y jugador, recursos, secretos, objetivo, extracción, puerta alternativa, colisión |
| Arte/audio | Missing assets, clips, cámaras, paleta, texto legible, sonido entre plantas, volumen y opción reducida |
| Seguridad | Payload inválido, límites, token, intentos repetidos, XSS, inventario/daño/posición manipulados |
| Despliegue | HTTPS, modelo cargado, rutas, MIME, cache bust, rollback, ambiente aislado y URL correcta |

### 10.3 Checklist QA

- [ ] QA-001 Crear matriz de trazabilidad requisito→ID→prueba→evidencia y checklist por fase. · **PENDING**
- [ ] QA-002 CI ejecuta lint/sintaxis, unitarias, validadores de JSON/manifest, colisión/grafo, puzzles y build; fallo impide merge. · **PENDING**
- [ ] QA-003 Tests de movimiento/colisión, pendiente, escaleras, puertas cerradas, suelo por planta, NaN y alta velocidad. · **PENDING**
- [ ] QA-004 Tests de combat FSM, alcance, cooldown, daño, consumo, muerte, repulsión y estados incompatibles. · **PENDING**
- [ ] QA-005 Tests de inventario y transacciones simultáneas, recursos negativos, doble pickup, caída y recuperación de llave. · **PENDING**
- [ ] QA-006 Tests de puzzles: enumerar semillas aprobadas, solución única, todas pistas alcanzables y ausencia de dependencias circulares. · **PENDING**
- [ ] QA-007 Tests de misión: etapa, fallo recuperable, victoria, derrota, abandono, checkpoint, extracción y reinicio. · **PENDING**
- [ ] QA-008 Tests de red/protocolo: input fuera de orden, mensaje duplicado, snapshot viejo, reconnect, versiones y abuso. · **PENDING**
- [ ] QA-009 Tests de voz lógica existentes y fixtures de frases correctas, benignas, parciales, negadas y contradictorias; no modificar política sin evaluación. · **PARTIAL**
- [ ] QA-010 Corpus acústico etiquetado, consentimiento explícito, mínimo objetivo 100 positivos y 100 negativos repartidos en ≥5 hablantes/dispositivos/condiciones si hay acceso; guardar evidencia local y no afirmar generalización con menos. · **BLOCKED**
- [ ] QA-011 Medir aceptación positiva, falsos positivos negativos, intervalos de confianza, latencia p50/p95 y técnicas separadas; comparar mismas grabaciones o condiciones controladas. · **BLOCKED**
- [ ] QA-012 Probar Auto Cast ≥300 ms, pausa en frase incompleta, cierre manual 150 ms tail, voz al final, una activación por pulsación, interrupción por muerte/foco/timeout. · **PARTIAL**
- [ ] QA-013 Probar error de modelo, permiso rechazado, ausencia de dispositivo, dispositivo desconectado, perfil nuevo/guardado, storage denegado. · **PARTIAL**
- [ ] QA-014 Playwright: menú, sala, selección, loading, cuatro contextos, interacción, victoria/derrota y regreso; reportes y screenshots solo de ejecución real. · **PARTIAL**
- [ ] QA-015 Playwright: reintento asset, simulación de conexión lenta/offline, WebSocket drop, rejoin y fin de sala; detectar errores de consola. · **PARTIAL**
- [ ] QA-016 Prueba Windows Chrome/Edge estable; Firefox como compatibilidad exploratoria, WebKit/Safari no prometido hasta pasar pruebas. · **BLOCKED**
- [ ] QA-017 Prueba teclado/mouse, resolución/zoom, pantalla completa, Alt+Tab, Escape, pointer lock y foco de UI. · **PENDING**
- [ ] QA-018 Playtest individual de cada laboratorio con acciones exclusivas y fallback; criterio de salida por clase. · **PENDING**
- [ ] QA-019 Playtest humano 4 jugadores con roles repartidos, voz real, redes y equipos distintos; recoger logs de cliente/servidor. · **BLOCKED**
- [ ] QA-020 Probar 4 humanos con abandono/reconexión a mitad de exorcismo, un jugador caído, rol imprescindible ausente y rollback. · **BLOCKED**
- [ ] QA-021 Prueba por mapa de todas las escaleras, puertas, alturas, refugios, secretos, rutas de IA, spawns y extracción. · **PARTIAL**
- [ ] QA-022 Probar assets corruptos/faltantes, tipografía no carga, textura, GLB, audio; fallback visible y misión sigue si no crítico. · **PENDING**
- [ ] QA-023 Prueba de audio posicional, pisos, volumen, clipping, altavoces y auriculares; medir interferencia con voz. · **PARTIAL**
- [ ] QA-024 Prueba de accesibilidad: contraste, señales redundantes, remapeo, subtítulos, reducción de movimiento y legibilidad del grimorio. · **PARTIAL**
- [ ] QA-025 Prueba de carga/performance de todos mapas habilitados con hardware real y telemetría; no FPS inventados. · **BLOCKED**
- [ ] QA-026 Prueba sostenida 60 min, múltiples partidas, memoria, reconexión y manejo de sala vacía. · **PARTIAL**
- [ ] QA-027 Validar privacidad: no WAV/transcripciones por defecto en backend; grabación local opt-in, exportación y borrado local funcionan. · **PARTIAL**
- [ ] QA-028 Revisar seguridad de origen, CSP según Vosk/WASM, tokens, XSS, límites, secretos de CI y no incluir credenciales en public. · **PENDING**
- [ ] QA-029 Fuzz de mensajes con tamaños/rangos limitados en ambiente autorizado; verificar rechazo sin colgar sala. · **PENDING**
- [ ] QA-030 Auditoría de licencias y procedencia del manifest, modelos, fuentes, sonidos, música y código; créditos publicados. · **PARTIAL**
- [ ] QA-031 Clasificar bugs: P0 crash/softlock/seguridad/desync/pérdida de estado; P1 regresión grave/rol roto; P2 defecto menor; P3 cosmético. · **PENDING**
- [ ] QA-032 Mantener registro de reproducción, responsable, build, fix, prueba de regresión y evidencia; no ocultar fallos. · **PENDING**
- [ ] QA-033 Asegurar 10 sesiones humanas completas, ≥2 por mapa habilitado, rotación de roles, seeds y dificultad; obtener encuesta de diversión. · **BLOCKED**
- [ ] QA-034 Repetir test de demo v0.7.2 en rama/URL preservada; verificar que nueva beta no rompe links, rutas de voz ni storage anterior. · **PARTIAL**
- [ ] QA-035 Release candidate: repetir suites críticas, inventario de P0/P1 abiertos = 0, aprobar limitaciones menores y rollback. · **PENDING**

---

## 11. Distribución, repositorio y operaciones — NET/ENG/QA

### 11.1 Web sin instalador

El enlace actual es la demo individual. Beta y preview usarán rutas/entornos separados o Worker distinto con URL real solo después de deploy. No inventar URL. Cloudflare sirve assets estáticos y rutas de voz; la documentación de Workers consultada indica máximo de 25 MiB por archivo estático. No intentar meter el modelo Vosk (~40 MB) como archivo estático mayor a ese límite: conservar/probar ruta autorizada actual o preparar R2 (almacenamiento de objetos) con checksums y caching. Revisar permisos y licencia de redistribución del modelo. Los DO activos pueden facturar duración; la hibernación no equivale a simulación gratuita continua. Aprobación de presupuesto y límites de concurrencia antes de habilitar invitaciones.

- [ ] REL-001 Mantener GitHub como fuente de verdad, rama `main` estable; release tags, previews por rama y commit identificable. · **PENDING**
- [ ] REL-002 Crear/validar entornos dev/preview/staging/prod con secretos separados y límites de concurrencia. · **PENDING**
- [ ] REL-003 Configurar Worker y binding DO/migraciones, rutas WSS y static assets; prueba de deploy desde CI. · **PENDING**
- [ ] REL-004 Mantener rutas de voz actuales en demo; versionar archivos nuevos y comprobar CORS/MIME/cache, HTTPS y permisos. · **PENDING**
- [ ] REL-005 Definir ubicación de assets/modelos grandes y costo, no depender de servicios externos que puedan fallar sin fallback. · **PENDING**
- [ ] REL-006 Pipeline descarga/valida licencias y hashes, genera manifest, pruebas, artefacto y checksum de release. · **PARTIAL**
- [ ] REL-007 Workflow CI de PR, preview, staging y publicación manual aprobada; no publicar por cada experimento artístico. · **PENDING**
- [ ] REL-008 Versionar cachés y storage; update detectado y recarga sin romper sesión activa. · **PENDING**
- [ ] REL-009 Definir logs agregados de servidor, alertas de error, tasa de conexión y costo; no capturar audio por defecto. · **PENDING**
- [ ] REL-010 Probar respuesta de límites/cupo/429, mantenimiento, sala llena, rollback y recuperación; no revelar stack traces al jugador. · **PENDING**
- [ ] REL-011 Proteger secretos/tokens, permisos mínimos de GitHub Actions/Cloudflare y rotación ante incidente. · **PENDING**
- [ ] REL-012 Preparar changelog, requisitos, tutorial, aviso de beta, feedback, política de privacidad y créditos/licencias. · **PENDING**
- [ ] REL-013 Empaquetar fuente reproducible del juego, assets autorizados y documentación; ZIP de desarrollo opcional, no instalador para jugador. · **PARTIAL**
- [ ] REL-014 Actualizar PROJECT.md, PLAYBOOK.md, LINKS.md, roadmap y GDD; conservar historial de decisiones. · **PENDING**
- [ ] REL-015 Sincronizar copia documental en carpeta Drive `HTML Games/VADE RETRO!`; verificar readback real o registrar pendiente, no inventar enlace. · **PENDING**
- [ ] REL-016 Aprobar RC con checklist, backup y commit; publicar a producción solo con aceptación del usuario. · **BLOCKED**
- [ ] REL-017 Verificar URL real post-deploy: buildId, menú, creación de sala, 4 jugadores, voz, partida completa, extracción y replay. · **BLOCKED**
- [ ] REL-018 Confirmar que rollback devuelve versión conocida y que salas activas se drenan/cierran de forma informada; test antes de lanzamiento. · **PARTIAL**
- [ ] REL-019 Registrar métricas de primera beta, bugs, costos, feedback y plan de hotfix; no prometer soporte autónomo continuo. · **PENDING**
- [ ] REL-020 Cerrar reporte de lanzamiento con alcance real: mapas habilitados, funciones recortadas, bugs conocidos, limitaciones y enlaces verificados. · **PENDING**

---

## 12. Plan maestro: 30 días, entregables y dependencias

**Calendario relativo:** día 1 es el inicio aprobado, no una fecha ya comprometida. Cada fila es una jornada de coordinación con trabajo paralelo, no una promesa de que una sola persona terminará todos los IDs ese día. P0 tiene prioridad; ART puede preparar assets mientras NET prueba sala y DESIGN prepara mapas. QA trabaja desde día 1. Aprobar cada hito con evidencia antes de expandir. A partir de día 22, congelar funcionalidades; días 27–30 reservados a regresiones, lanzamiento y contingencia.

### 12.1 Hitos de control

| Hito | Día límite | Entrega verificable | Decisión GO / NO-GO |
|---|---:|---|---|
| G0 — contrato de alcance | 1 | GDD/roadmap aprobados, versión 0.7.2 aislada, tareas asignadas | No tocar producción sin respaldo |
| G1 — 3D y escalera | 3 | Habitación real 3D y dos pisos, escalera transitable, colisión, FPS medido | Si falla, ajustar stack inmediatamente; no generar mapas grandes antes |
| G2 — red viable | 6 | Sala de 4 conexiones, estado autoritativo, medición CPU/latencia/costo, reconexión básica | Elegir backend; si no funciona, detener expansión P1 |
| G3 — laboratorios | 11 | Cuatro roles independientes, voz portada, acciones exclusivas y QA | No diseñar misión final con clases rotas |
| G4 — vertical slice | 14 | Una partida cooperativa greybox de abadía, inicio→pistas→ritual→extracción | Si falla, dedicarse a P0 y retirar hospital/mansión del lanzamiento objetivo |
| G5 — abadía vestida | 18 | Abadía completa en motor real, arte, audio, secretos, rendimiento y cuatro humanos | Proteger el mapa mínimo; no sacrificar estabilidad por cantidad |
| G6 — alcance de contenido | 21 | Hospital y mansión jugables de punta a punta (si P1), registro de bugs | Si un mapa no pasa, excluirlo de selector y anuncios |
| G7 — content freeze | 22 | No nuevas mecánicas ni cambios de arquitectura | Solo fixes, balance con regresión y pulido de contenido existente |
| G8 — release candidate | 27 | Pruebas críticas, 0 bugs P0/P1 críticos, métricas y licencias | Si falla, no publicar como beta estable |
| G9 — beta privada | 30 | Deploy real verificado, partida de cuatro humanos y rollback documentado | Publicar únicamente alcance validado con aprobación |

### 12.2 Calendario diario (checklist)

| Día | Objetivo del día | Motor/red | Arte/mapas/contenido | QA y evidencia |
|---:|---|---|---|---|
| 1 | Alcance y protección | ENG-001–010, NET-001–002; base y branches | GDD, ART-001, mapa/pipeline y presupuesto | Matriz QA-001, criterios de aceptación y aprobación G0 |
| 2 | Spike de 3D | ENG-011–021, 037; escena, cámara, colisión | Greybox de dos niveles, kit inicial ART-002/004 | Prueba Pointer Lock, escalas y render real |
| 3 | Verticalidad real | ENG-022–028, MAP-002/005; escaleras y navgraph | Aprobación de habitación real y estilo, importar GLB | G1: escaleras, rampas, puertas, FPS medido |
| 4 | Sala y protocolo | NET-003/006–013, ENG-012–017 | MAP-003–008, greybox de atrio/claustro | Dos clientes, join, handshake, invalid inputs |
| 5 | Movimiento online | NET-014–019, 023; snapshots e inputs | ART-007–011, mapa de tres plantas | Prueba cuatro contextos, escaleras, reconciliación |
| 6 | Red y costo | NET-004–005, 027–034; reconnect, DO benchmark | Kit de arquitectura ART-022/023, blockout abadía | G2 con 4 conexiones reales, costo y decisión backend |
| 7 | Sacerdote en 3D | PRI-001–008, NET-021–022 | ART-012/014, grimorio real y materiales | Voz real: perfil, 6 frases, cierre manual/auto |
| 8 | Inquisidor | HUN-001–015, NET-019/020, AI-007 | Ballesta/espada, clips, devorador | Lab: disparo, recarga, bloqueo, escalera |
| 9 | Ocultista | SCH-001–012, MIS-003–006, puzzle solver | Códice, inscripciones, símbolos y atril | Tres semillas y unicidad, interrupción por daño |
| 10 | Monja | SIS-001–012, NET-026, estados de caída | Relicario, vendas, sello, animaciones | Rescate, tratamiento y corrupción, monja caída |
| 11 | Cuatro laboratorios | Completar PRI/HUN/SCH/SIS, resolver cruces de controles | ART-013–018 y UI específica, UX-005–009 | G3: cada clase jugable, pruebas exclusivas y paridad |
| 12 | Misión de abadía | MIS-001–010, AI-001–010 | ABB-001–006, grafo/pistas/secreto | Ruta completa sin arte, validación dependencias |
| 13 | Amenazas y final | AI-011–017, MIS-011–013, NET-024–026 | ABB-007–009, ancla y extracción | Prueba cooperación, caída, puzzle y cierre |
| 14 | Vertical slice | Integración de red/voz/objetivos; corregir bloqueos | ABB greybox completo y director simple | G4: 4 humanos, partida de principio a fin, encuesta |
| 15 | Arte de abadía | PERF-003–008, sectores y materiales | ABB-010; kit completo, props, tres plantas | Capturas del motor, colisión vs malla y rendimiento |
| 16 | Sonido e interfaz | AUD-004–020, UX-010–015 | ABB-011, ambiente, efectos de rol | Prueba audio posicional, micrófono con efectos |
| 17 | Pulir abadía | Fixes P0, UX-016–024, recuperación | ABB-009/012, iluminación y secretos | Cuatro humanos, duración, rescate, recursos |
| 18 | Abadía completa | Gate de performance, rollback de demo | ABB-013/014, capturas y lista de pendientes | G5: P0 real jugable con arte y audio |
| 19 | Hospital (si GO) | HOS-004–006, lógica de focos, puzzle | HOS-001–003/008; reutilizar kit y cuatro niveles | Ruta de misión, colisión, unicidad y focos |
| 20 | Mansión (si GO) | MAN-004–007/011, estado de puertas, acechante | MAN-001–003/008; kit de casa, ático/bodega | Puertas y rutas bajo todas configuraciones |
| 21 | Integrar P1 | Fixes, AI-018–020, MIS-014–015 | HOS-007/009–013, MAN-009–013, audio/arte por mapa | G6: partida completa de cada mapa; deshabilitar los que fallen |
| 22 | Congelar alcance | Bloquear nuevas funciones, versión RC base | Revisar contenido, secretos y créditos | G7: alcance final de release y backlog de recortes |
| 23 | Balance | BAL-001–008, ajustar recursos/IA por evidencia | Legibilidad, señales, ayudas de puzzles | Rotación de roles con novatos y experimentados |
| 24 | Red y resiliencia | NET-027–042, pruebas de reconexión/abuso | Correcciones únicamente | 200 ms RTT, pérdida, DO lifecycle, duplicados |
| 25 | Rendimiento y voz | PERF-001–018, QA-009–013 | LOD, texturas, audio, calidad baja | Benchmark real y corpus etiquetado; comparar base |
| 26 | Pruebas integrales | Fixes de regresión, REL-001–011 | QA por mapa, accesibilidad y licencias | 10 sesiones humanas acumuladas, soak y bugs |
| 27 | Release candidate | QA-035, build reproducible, REL-012–016 | Changelog, créditos, ayuda, capturas reales | G8: 0 bloqueantes, smoke test staging y rollback |
| 28 | Contingencia | Corregir P0/P1 pendientes; sin nuevos features | Revisar mapas habilitados, pulido mínimo | Reejecutar pruebas afectadas; aprobación de usuario |
| 29 | Ensayo general | Deploy staging y comprobación de URLs, costo | Tutorial/documentación final | Partida real de 4, prueba de mantenimiento/rollback |
| 30 | Lanzamiento | REL-016–020, deploy aprobado y monitorización inicial | Publicar solo contenido validado | G9: build verificado, informe de alcance y feedback |

**Preparación de mapas P1 no comienza el día 19 desde cero.** DESIGN/ART dejan antes de día 14 sus planos, prefabs, props y greyboxes candidatos (en paralelo con motor/red), revisados en la arquitectura ya aprobada. Días 19–21 se reservan a integración y aceptación de mapas P1, no modelar dos edificios completos a último momento. Si no hay capacidad paralela, congelar alcance a la abadía desde G2/G4. Las pruebas humanas se realizan durante todo el mes; día 26 es cierre acumulado, no hacer diez sesiones ese mismo día.

- [ ] DAY-001 Alcance, respaldo y G0 aprobados. · **PENDING**
- [ ] DAY-002 Cámara/escena 3D y pruebas de escala. · **PENDING**
- [ ] DAY-003 G1 escalera real, navegación y estilo aprobados. · **PENDING**
- [ ] DAY-004 Sala inicial, protocolo y editor blockout. · **PENDING**
- [ ] DAY-005 Movimiento online con cuatro contextos. · **PENDING**
- [ ] DAY-006 G2 red, costo y backend aceptados. · **PENDING**
- [ ] DAY-007 Sacerdote portado, voz y libro probados. · **PENDING**
- [ ] DAY-008 Inquisidor jugable, recarga y melee probados. · **PENDING**
- [ ] DAY-009 Ocultista jugable, puzzles verificables. · **PENDING**
- [ ] DAY-010 Monja jugable, rescates y corrupción. · **PENDING**
- [ ] DAY-011 G3 cuatro laboratorios aprobados. · **PENDING**
- [ ] DAY-012 Objetivos, pistas y greybox de abadía completos. · **PENDING**
- [ ] DAY-013 IA, exorcismo y extracción conectados. · **PENDING**
- [ ] DAY-014 G4 vertical slice de cuatro humanos aprobada. · **PENDING**
- [ ] DAY-015 Arte, sectores y materiales de abadía. · **PENDING**
- [ ] DAY-016 Audio y HUD integrados con voz. · **PENDING**
- [ ] DAY-017 Playtest de abadía, fixes de claridad y rutas. · **PENDING**
- [ ] DAY-018 G5 abadía completa aprobada. · **PARTIAL**
- [ ] DAY-019 Hospital integrado o recorte P1 registrado. · **PENDING**
- [ ] DAY-020 Mansión integrada o recorte P1 registrado. · **PENDING**
- [ ] DAY-021 G6 alcance de mapas confirmado. · **PARTIAL**
- [ ] DAY-022 G7 congelar contenido y features. · **PARTIAL**
- [ ] DAY-023 Balance por rol con métricas. · **PENDING**
- [ ] DAY-024 Resiliencia de red, abuso y reconexión. · **PENDING**
- [ ] DAY-025 Benchmark real y evaluación de voz. · **PENDING**
- [ ] DAY-026 QA integral, sesiones, licencias y soak. · **PENDING**
- [ ] DAY-027 G8 release candidate aprobada. · **BLOCKED**
- [ ] DAY-028 Contingencia, fixes y regresión. · **PENDING**
- [ ] DAY-029 Ensayo general staging y rollback. · **PENDING**
- [ ] DAY-030 G9 release privada verificada y documentada. · **BLOCKED**

### 12.3 Dependencias críticas (ruta crítica)

```mermaid
flowchart TD
    A[Preservar v0.7.2 y aprobar GDD] --> B[3D, colision y escaleras]
    A --> C[Spike de servidor y protocolo]
    B --> D[Editor web y kit modular]
    B --> E[Laboratorios de cuatro clases]
    C --> E
    D --> F[Greybox abadía y puzzles]
    E --> G[Integracion coop 4 jugadores]
    F --> G
    G --> H[Abadia completa: arte y audio]
    D --> I[Greyboxes hospital y mansion]
    H --> J{P0 aprobado y capacidad P1}
    I --> J
    J -->|Si| K[Integrar y probar mapas P1]
    J -->|No| L[Beta minima de abadía]
    K --> M[Congelar alcance]
    L --> M
    M --> N[Balance, QA, seguridad y rendimiento]
    N --> O{RC sin bloqueantes}
    O -->|No| P[Corregir y repetir pruebas]
    P --> O
    O -->|Si| Q[Deploy aprobado y smoke test]
```

### 12.4 Asignación de capacidad orientativa

| Línea | Capacidad estimada para 3 mapas | Entregas principales |
|---|---:|---|
| Motor y sistemas | 25–32 jornadas-persona | 3D, locomoción, colisión, interacción, roles, editor y performance |
| Red y operación | 18–24 | Sala, autoridad, protocolo, reconexión, seguridad, deploy y costos |
| Arte y sonido | 23–30 | Kit modular, cuatro personajes, bestiario, props, UI, materiales, iluminación y audio |
| Diseño y contenido | 14–18 | Tres planos, greyboxes, puzzles, secretos, misiones, balance y tutorial |
| QA e integración | 10–16 | Automatización, playtests, métricas, regresión y release |
| **Total ilustrativo** | **90–120** | No es cotización ni garantía de calendario |

Los rangos suponen reutilización agresiva de modelos/prefabs y trabajo paralelo. Para una sola persona, la decisión sensata es limitar la beta a una abadía completa, mantener hospital/mansión como layouts candidatos no públicos y extender calendario según evidencia. No utilizar números de jornadas como permiso para saltar gates.

---

## 13. Protocolo de trabajo paralelo (para evitar conflictos entre chats y desarrolladores)

- [ ] OPS-001 Crear `docs/ROADMAP_BETA.md` como única lista oficial y registrar revisión; guardar copia editable en Drive cuando se pueda verificar transferencia. · **PENDING**
- [ ] OPS-002 Definir propiedad de archivos y contratos: ENG `core/shared/render`, NET `src/net`, ART `assets`, DESIGN `content`, QA `tests/docs`; archivos transversales requieren coordinación. · **PENDING**
- [ ] OPS-003 Una rama por tarea/hito (`feat/eng-037-verticality`, `art/abbey-kit`, `map/hospital-greybox`), no dos chats editan mismo archivo a la vez. · **PENDING**
- [ ] OPS-004 Cada tarea inicia leyendo HEAD, contrato vigente, riesgos y dependencias; no trabajar sobre una versión vieja por memoria. · **PENDING**
- [ ] OPS-005 Usar PR con descripción, IDs, archivos completos, pruebas reales vs simuladas, capturas si arte y limitaciones; revisar antes de merge. · **PENDING**
- [ ] OPS-006 Cada asset se entrega con fuente, manifest, licencia, preview real y fallback; cada mapa con JSON y validador; cada sistema con pruebas. · **PENDING**
- [ ] OPS-007 Evitar cambios de schema silenciosos; versionar y actualizar consumidor/servidor/fixtures juntos. · **PENDING**
- [ ] OPS-008 Mantener `STATUS.md` diario: hecho con evidencia, en curso, bloqueado, siguiente, recortes, enlace preview y commit. · **PENDING**
- [ ] OPS-009 Mantener `DECISIONS.md` con contexto, alternativas, razón, efectos y fecha; no reabrir decisiones aprobadas sin motivo verificable. · **PENDING**
- [ ] OPS-010 Cada sesión de trabajo: inspeccionar → proponer alcance de fase → implementar → probar → entregar → solicitar aceptación; no continuar fase automáticamente sin aprobación. · **PENDING**
- [ ] OPS-011 Definir canal de feedback de tester y responsable de integración; las notas de chats no sustituyen los archivos fuente. · **PENDING**
- [ ] OPS-012 Revisar gates y capacidad diariamente; congelar contenido antes de pulir; no prometer trabajo en segundo plano desde una conversación. · **PENDING**

### 13.1 Formato de ticket y Definition of Done

```markdown
### ENG-037 — Escalera y dos niveles
- Prioridad: P0
- Responsable: ENG
- Depende de: ENG-010, ENG-018, ENG-021, ENG-022
- Entrega: escena de dos plantas conectadas por escalera, collider y grafo
- Aceptación: subir/bajar corriendo, detenerse en descansillo, IA cruza y servidor coincide; sin teleport ni atravesar techo
- Evidencia: commit, enlace preview, vídeo/captura real, pruebas y métricas
- Estado: TODO / IN PROGRESS / BLOCKED / REVIEW / DONE
- Riesgos/limitaciones: documentar
```

Una tarea está DONE si: el contrato se cumple, el código/asset completo está versionado, el test adecuado pasó, no rompió flujos existentes, tiene fallback cuando aplica, el rendimiento es aceptable, la documentación se actualizó y la evidencia es accesible. En los gates de aceptación de cada fase, el usuario puede aprobar, pedir cambios o detener la expansión. No cambiar a DONE sin esa evidencia.

---

## 14. Riesgos, contingencia y prioridades de recorte

| Riesgo | Impacto | Prevención / decisión |
|---|---|---|
| Migración 2.5D→3D más larga de lo previsto | Alto | Spike G1; reusar voz, no reescribirla; laboratorio simple antes de arte y mapas |
| DO activo supera presupuesto o latencia | Alto | Spike G2, medir duración/CPU, límite de salas, alternativa Node hospedado si necesario |
| Cliente y servidor difieren en escaleras/puertas | Crítico | Datos y simulación compartidos; grafo por planta, pruebas de reconciliación y autoridad |
| Mapas grandes vacíos o repetitivos | Alto | Recorrer greybox temprano, 3 niveles útiles y rutas alternativas, medir decisiones por rol |
| Modelos 3D/rig no salen de herramientas web | Alto | Rig compartido autorizado, modelos estilizados, fallback segmentado, desarrollo opcional en CI/editor externo |
| Arte demasiado pesado para PC modesto | Alto | Kit instanciado, materiales compartidos, LOD/calidad baja, limitar sombras, benchmarks reales |
| Voz pierde precisión con audio/3D | Alto | Reusar modelo, probar altavoces/auriculares y hardware, ducking opcional, rollback por feature flag |
| Falso rechazo/activación tras silencio | Alto | Mantener manual, consenso final, corpus etiquetado, no prometer negaciones omitidas por ASR |
| Una clase cae/abandona y bloquea misión | Crítico | Rescate universal, checkpoint, extracción/reinicio explícito, reconexión y QA |
| Puzzle imposible o ambiguo | Crítico | Generar solución→pistas, solver, validar rutas y dependencias; ayudas y reintento |
| Monja/ocultista se aburren | Alto | Acciones proactivas, métricas tiempo sin agencia, rotación roles y ajustes antes de expansión |
| Dependencia de CDN o licencia dudosa | Alto | Assets autorizados fijados y servidos desde origen, fallback y registro; quitar asset sin derechos |
| Cambios concurrentes rompen main | Alto | Branch por tarea, PR, CI, preview, ownership y aprobación antes de publicar |
| No hay cuatro testers disponibles | Alto | Reclutar al comienzo, calendarizar pruebas, automatizar casos técnicos; no llamar validada a beta sin humanos |
| Exceso de alcance | Crítico | G4/G6 deciden recortes, congelar día 22, reservar últimos días a calidad |

**Orden de recorte si faltan días:** primero P2; después variantes cosméticas, guardián/acechante extra y dificultad adicional; luego mapa P1 que no pase gate (retirar por completo de selector); preservar cuatro clases, red, voz, escalera, misión completa de abadía, señales claras, licencias y estabilidad. No recortar pruebas críticas, seguridad, fallback, rutas de recuperación ni guardar la demo base. Si P0 no alcanza, entregar build de desarrollo etiquetada como tal y plan de cierre; no declarar beta terminada.

### Backlog P2 (después de beta, no obligación del mes)

- [ ] FUT-001 Más mapas: fortaleza, aldeas, monasterio, cementerio, catacumbas y mina; usar kit modular validado. · **PENDING**
- [ ] FUT-002 Poseído como amenaza mixta, rescate de huésped, IA civil y consecuencias narrativas. · **PENDING**
- [ ] FUT-003 Chat de voz integrado WebRTC (audio entre jugadores) con permisos, moderación y PTT separado del sacerdote; evaluar costo/TURN y privacidad. · **PENDING**
- [ ] FUT-004 Cooperativo 1–3 jugadores con bots o cambio de rol, evitar trivializar objetivos; diseño y pruebas propios. · **PENDING**
- [ ] FUT-005 Matchmaking público, cuentas, amigos y moderación; infraestructura y seguridad ampliadas. · **PENDING**
- [ ] FUT-006 Campaña, historia persistente, progresión, coleccionables y nuevos rituales; no poderes que rompan especialización. · **PENDING**
- [ ] FUT-007 Idiomas adicionales y reconocimiento de nombres específicos; verificar modelos, pronunciación, accesibilidad y licencias. · **PENDING**
- [ ] FUT-008 Arte de mayor fidelidad, animaciones avanzadas, destructibilidad y físicas complejas si benchmark lo permite. · **PENDING**
- [ ] FUT-009 Gamepad, móvil, WebGPU/VR y soporte multiplataforma tras evaluación independiente. · **PENDING**
- [ ] FUT-010 Editor de niveles para comunidad, mods, publicación segura y contenido generado; separar del editor interno. · **PENDING**

---

## 15. Checklist final GO / NO-GO de la beta

- [ ] GO-001 Dirección medieval, cooperativa y cuatro clases aprobada; alcance real coincide con lo anunciado. · **PARTIAL**
- [ ] GO-002 Demo v0.7.2 accesible o rollback verificado; sin regresiones de reconocimiento en la base preservada. · **PARTIAL**
- [ ] GO-003 Cuatro clases completas, tutoriales, controles y modelos reconocibles; ninguna plaza simulada como funcional. · **PARTIAL**
- [ ] GO-004 Sala privada de 4 humanos en redes distintas, autoridad de estado, conexión/reconexión y abandono validados. · **BLOCKED**
- [ ] GO-005 Sacerdote: grimorio, Dual Flexible, Auto Cast y cierre manual, efectos únicos, privacidad, fallos recuperables. · **PARTIAL**
- [ ] GO-006 Inquisidor: combate físico, munición, melee, recarga, bloqueo, enemigos y cobertura. · **PARTIAL**
- [ ] GO-007 Ocultista: pistas, solver, diario, puzzles con solución única y comunicación; no softlocks. · **PARTIAL**
- [ ] GO-008 Monja: cura, corrupción, rescate, protección, recursos limitados y caída recuperable. · **PARTIAL**
- [ ] GO-009 Abadía de al menos 3 niveles con escaleras reales, puertas, IA, arte y audio, secretos y misión/extracción de principio a fin. · **PARTIAL**
- [ ] GO-010 Si se anuncia beta de tres mapas, hospital y mansión pasan idénticos criterios de completitud y pruebas propias; si no, alcance reducido explícito. · **BLOCKED**
- [ ] GO-011 Dos familias de enemigos, ataque telegráfico, director de tensión, variantes de encuentros y balance sin estrategia dominante evidente. · **PARTIAL**
- [ ] GO-012 UX: menú/lobby/resultados, carga/error, resolución, HUD, controles, accesibilidad, audio y ayuda. · **PARTIAL**
- [ ] GO-013 Assets con licencia y fallbacks verificados; código y contenido completos, sin placeholders que rompan objetivo. · **PARTIAL**
- [ ] GO-014 Rendimiento medido en equipos objetivo, bajo/medio, voz activa, red y carga; limitaciones declaradas. · **BLOCKED**
- [ ] GO-015 Pruebas unitarias, integración, browser y QA humana realizadas; resultados y evidencia accesibles. · **PARTIAL**
- [ ] GO-016 Al menos 10 partidas de 4 humanos acumuladas, ≥2 por mapa habilitado; 60 min soak, sin bloqueos críticos. · **BLOCKED**
- [ ] GO-017 Sin P0/P1 graves conocidos, bugs menores documentados, métricas de diversión evaluadas y no inventadas. · **PENDING**
- [ ] GO-018 Seguridad, privacidad, costo, permisos, tasas y límites aprobados; logs sin audio por defecto. · **BLOCKED**
- [ ] GO-019 Build reproducible, README, GDD, ROADMAP, PLAYBOOK y LINKS actualizados; créditos y release notes. · **PARTIAL**
- [ ] GO-020 Deploy HTTPS aprobado y verificado con buildId/commit real, partida smoke test y rollback ensayado. · **BLOCKED**
- [ ] GO-021 Entrega final distingue lo terminado, lo recortado, lo no validado y siguiente fase; no prometer funciones ausentes. · **PARTIAL**

---

## 16. Fuentes técnicas y referencias verificadas

Los enlaces técnicos fueron consultados para preparar este plan el 03/12/2026. Antes de implementar fijar versiones exactas y conservar evidencia de licencia, límites y costos vigentes. No se descargaron ni probaron las bibliotecas/sets nuevos para este documento; las especificaciones de rendimiento y balance son propuestas.

- Three.js — instalación y CDN/import maps: https://threejs.org/manual/pages/installation.html
- Three.js — GLTFLoader: https://threejs.org/docs/pages/GLTFLoader.html
- Three.js — KTX2Loader: https://threejs.org/docs/pages/KTX2Loader.html
- Three.js — InstancedMesh: https://threejs.org/docs/pages/InstancedMesh.html
- Cloudflare — Durable Objects WebSockets: https://developers.cloudflare.com/durable-objects/best-practices/websockets/
- Cloudflare — Durable Objects limits: https://developers.cloudflare.com/durable-objects/platform/limits/
- Cloudflare — Durable Objects pricing: https://developers.cloudflare.com/durable-objects/platform/pricing/
- Cloudflare — code updates/compatibilidad de salas: https://developers.cloudflare.com/durable-objects/deployments/durable-objects-code-updates/
- Cloudflare — Workers limits y máximo de asset individual: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare — static assets: https://developers.cloudflare.com/workers/static-assets/
- MDN — getUserMedia (HTTPS y permiso): https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- MDN — Web Audio API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
- Playwright — automatización de navegadores: https://github.com/microsoft/playwright
- Vosk — proyecto ASR: https://github.com/alphacep/vosk ; verificar por separado runtime `vosk-browser` y modelo español específico antes de redistribuir.
- Blockbench — web y compatibilidad: https://blockbench.net/wiki/blockbench/faq/ ; https://web.blockbench.net/
- Blockbench — exportación glTF: https://blockbench.net/wiki/guides/model-rendering/
- Kenney — packs y licencias CC0: https://kenney.nl/assets/modular-dungeon-kit ; https://kenney.nl/assets/castle-kit ; https://kenney.nl/assets/furniture-kit ; https://kenney.nl/assets/interface-sounds
- Poly Haven — licencia: https://polyhaven.com/license
- Freesound — FAQ y licencias individuales: https://freesound.org/help/faq/

## 17. Decisiones a aprobar antes de implementar

1. Migrar a Three.js 3D con demo anterior intacta, condicionado a G1.
2. Beta privada de cuatro humanos y un rol de cada clase; salas online probadas desde la primera semana.
3. Alcance objetivo tres mapas grandes y verticales, beta mínima abadía de tres niveles; hospital medieval y mansión como P1; no diez mapas ni campaña en el primer mes.
4. Estilo medieval gótico estilizado, no fotorealismo prometido; validar una habitación renderizada por motor.
5. Herramientas web-first, pipeline y CI sin instalación para jugador; licencia y procedencia obligatorias.
6. Presupuesto real de Cloudflare/hosting y capacidad humana: disponibilidad de cuatro testers, responsables y criterio de recortes.
7. Congelación de contenido día 22 y aprobación por fase; despliegue beta separado hasta aceptación.

**Primera acción después de aprobar:** fase 0.8.0A/G0–G1, proteger v0.7.2 y construir el laboratorio 3D de dos plantas con escaleras, cámara, colisión y captura real. No implementar todavía hospital, mansión, cuatro clases completas ni publicar producción en esa fase.

---

## Registro de estados y evidencia

### 2026-12-03 · control de incorporación del protocolo · corte 17:13 UTC

- **Migración del registro:** preservados los **504 IDs** y sus descripciones, sin marcar aceptación. **PENDING → PARTIAL** en las tareas que ya tienen evidencia local: ver filas marcadas arriba y [corte técnico local](BETA_ACCEPTANCE.md). Son partes del requisito, no cierres. La procedencia y los reportes de audio/QA conservan sus bloqueos.
- **QA-034 / GO-002, PENDING → PARTIAL:** comparación contra `82f46d0` de todos los archivos versionados de `public/` fuera de `holy-order/` y del Worker: sin cambios. Pruebas nuevas en `tests/legacy-voice-parity.test.mjs` de perfil/calibración, degradación sin storage, palabras progresivas y registros de texto sin WAV por defecto.
- **PRI-002 / PRI-004 / PRI-006 / PRI-013 / PRI-016, PENDING → PARTIAL:** el nuevo cliente reusa Vosk y parte de política/Auto Cast, pero no el perfil ni el grimorio progresivo completo; diagnóstico cooperativo con menos detalle por diseño. Revisar [paridad de voz](VOICE_PARITY.md). **PRI-003 / PRI-005, permanecen PENDING:** confirmado que la calibración por dispositivo y palabras progresivas no están portadas al cliente cooperativo.
- **Bloqueos externos, PENDING → BLOCKED:** la muestra acústica y sesiones humanas (PRI-018/QA-010/011/019/020/033; GO-004/016); Windows y GPU físicos (QA-016/025; GO-014); redes separadas (NET-037), mapas P1 (HOS-012/013; GO-010) y staging/aceptación/producción (REL-016/017; GO-018/020; DAY-027/030). La actividad local puede continuar.
- **Próximo control:** priorizar PRI-003; preparar calibración automática y reutilización local del perfil sin tocar v0.7.2, si la misma captura del cooperativo permite obtener medidas correctas. No reemplazar esta evidencia por un test de voz con grabación inventada ni usar micrófonos de personas sin permiso.

### 2026-12-03 · control 17:30 UTC · cierre 17:37 UTC · 0.8.0AD

- **PRI-003, PENDING → PARTIAL; PRI-002, PARTIAL → PARTIAL.** En el cooperativo, un micrófono activado voluntariamente mide ruido sin recitación mientras carga Vosk. Reusa perfil por dispositivo/configuración/frecuencia; conserva perfiles manuales compatibles y refresca el ruido para los automáticos. Si no hay ID identificable, usa el perfil solo en memoria. Se aplica ganancia al motor dentro de sus límites y umbral ajustable al próximo Auto Cast, sin alterar el criterio de coincidencia final. Al desconectar, se libera la entrada y se cancela el intento. Archivos: `coop/{mic-profile,voice-input,coop}.mjs`, `coop/index.html` y lista de módulos del servidor local.
- **Evidencia:** 67 Node (4 nuevos en `tests/coop-mic-profile.test.mjs`), 28 Chromium con Vosk del proyecto, y repetición 2/2 de voz con fixtures explícitos de ID identificable y alias `default`. La primera corrida no sirve como evidencia: cambió el build mientras se ejecutaba y el micrófono sintético predeterminado no garantizó un ID persistible. La repetición aislada confirmó guardado/recuperación, ausencia de persistencia con alias, rechazo de permiso, desconexión y reactivación. No se usó un micrófono físico ni se midió reconocimiento o latencia humana. Sin cambios en la demo v0.7.2, sus rutas de voz ni el Worker contra `82f46d0`; los 504 requisitos mantienen su texto e ID.
- **Pendientes:** selector de dispositivo, aprendizaje de ganancia por ritual aceptado en cooperativo y comparación con voz y ruido físicos. No hubo publicación. Próximo control: **PRI-005/013**, portar palabras provisionales en primera persona sin confundir un parcial con confirmación del servidor ni transmitir transcripciones.

### 2026-12-03 · prioridad directa 17:38 UTC · cierre de la primera demo individual · 0.8.0AE

- **ABB-007 PENDING → PARTIAL; ABB-005/008/012 y QA-014 siguen PARTIAL.** La Abadía HTML ahora tiene un encuentro jugable después de investigar y resolver el atril. La aparición avisa antes de atacar; repeler permite sellar, un sello por apertura, tres para completar el ritual; tres impactos consumen la entereza. Victoria al volver al atrio, derrota al caer y reintento en ambos casos. El juego individual no solicita voz, servidor ni conexión. No reemplaza ni relaja el ritual de voz de la sala cooperativa.
- **Evidencia:** el test `browser-tests/abbey-slice.spec.mjs` abre el HTML autónomo, mueve al jugador por colisiones y escaleras con entradas de teclado, comprueba las pistas, orden incorrecto y correcto, atraviesa la cripta, repele, aplica exactamente tres sellos, regresa al atrio y valida victoria, derrota y reinicio. El test acelera el reloj y reduce el dibujo durante recorridos; no mide duración humana, latencia ni FPS. Dos pruebas adicionales cubren ventanas y derrota. No se editó la v0.7.2, no hubo acceso público. Sólo la aparición forma parte del encuentro individual; no es una aceptación del director cooperativo.
- **Pendiente prioritario:** G4/DAY-014, MIS-016 y ABB-013. Ejecutar la misma cadena por los cuatro roles del cooperativo y comprobar en especial ritual con los permisos correctos, extracción conjunta y resultado replicado. Se pueden aislar las entradas de ASR con un fixture de pruebas, pero siguen pendientes voces y cuatro personas reales, Windows/GPU y red. No avanzar mapas P1 antes de resolver los bloqueos locales de la Abadía.
