# Reinicio y rollback · ensayo privado local

La partida vive en memoria. Una interrupción de red de menos de un minuto puede recuperar la misma plaza si el proceso continúa. Detener el proceso, cambiar de build o terminar la reserva no conserva la partida. No programar un reinicio mientras alguien juega. El cierre deliberado avisa y limpia la sala anterior; no promete que una caída brusca pueda avisar.

1. En dos carpetas distintas, conservar el ZIP de fuentes de la candidata y el de la versión anterior ya verificada. No reutilizar archivos compilados entre versiones. Instalar con `npm ci` y verificar con `npm test` y `npm run verify:previews`. Vosk y sus permisos se validan aparte; sus archivos no vienen en los ZIP.
2. En la carpeta candidata, iniciar `PORT=8913 node src/coop/server.mjs` luego de compilar. Abrir `http://127.0.0.1:8913/holy-order/coop/`, crear sala y confirmar versión de build y ausencia de errores.
3. Con una sala de ensayo descartable, detener deliberadamente con Ctrl+C o SIGTERM. El cierre de WebSocket devuelve 1012; al recibirlo, la página cierra la sesión local, explica que la partida no se guarda y no vuelve a enviar la reserva anterior. El proceso no mantiene sesiones nuevas durante el cierre y corta las conexiones pendientes después de 1,5 s.
4. Desde la carpeta anterior, iniciar en el mismo puerto, recargar la página para que cargue la versión del servidor, crear una sala nueva y probar movimiento e inicio con cuatro plazas. Nunca apuntar ambas carpetas al mismo proceso ni interpretar la sala vieja como guardada. Si se corta abruptamente la conexión, la página puede intentar recuperar la sala; un proceso nuevo rechaza esa reserva.
5. Registrar build, hora, código de cierre y resultado de sala nueva, sin tokens ni material de voz.

Esto ensaya reemplazo de proceso y recuperación del vestíbulo en loopback solamente. No comprueba despliegue, enrutamiento, persistencia de salas, capacidad, staging remoto ni rollback de producción.
