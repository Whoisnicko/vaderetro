# Decisiones · VADE RETRO!

## ADR-001 · Laboratorio Three.js separado
- Estado: implementado como experimento reversible, pendiente de aceptación G1.
- Renderizador: Three.js 0.180.0, fijado por lockfile, MIT. Sin CDN en ejecución.
- Se mantiene intacta la demo individual. La nueva entrada no depende de voz ni de Cloudflare.
- Metros, eje Y arriba y ángulos en radianes. Los escalones visuales y rampas físicas se derivan de las mismas dimensiones. La simulación corre con timestep fijo y sin DOM.
- Alternativa: evaluar Babylon únicamente si se detecta un bloqueo concreto en WebGL2/verticalidad. El laboratorio actualmente no prueba rig, cuatro clientes, GPU real ni arte de producción.
- El servidor HTTP incluido es solo para desarrollo local y pruebas; no implementa rutas de voz.

## ADR-002 · Transporte autoritativo local antes de decidir hosting
- Estado: spike Node, solo loopback. Sin servicios de pago, sin preview HTTPS, sin cambios al Worker estable.
- WebSocket JSON v1 con datos de movimiento e identidad de sala; sin micrófono, mensajes de texto ni grabación. El estado lo mantiene el servidor y el jugador no anuncia su posición.
- Baseline: lógica compartida 20 Hz, snapshots 10 Hz. No se elige proveedor productivo hasta medir TLS, latencia y costo en condiciones reales. Marcadores tácticos provisionales en el cliente; no sustituirán el punto de vista de la beta.
- Componentes: `public/holy-order/coop/protocol.mjs`, `src/coop/room.mjs`, `src/coop/server.mjs`; un adaptador futuro debe preservar validación, límite de recursos y expiración.
