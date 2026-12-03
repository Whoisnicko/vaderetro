# Retomar VADE RETRO! sin tocar producción

1. Leer el [roadmap maestro](ROADMAP_BETA.md) hasta su historial y elegir la tarea útil no bloqueada de mayor prioridad.
2. En cada control registrar en el maestro los IDs, transición, fecha/hora, cambios, evidencia, pruebas, bloqueos y próximo trabajo. El [índice de desarrollo](DEVELOPMENT_LOG.md) apunta a ese historial.
3. Ejecutar `npm test` y las pruebas de navegador afectadas. Validar la base y el candidato por separado. No aprobar beta, voces humanas ni rendimiento real con fixtures.
4. Mantener cambios en la rama privada. Antes de cruzar trabajo de otros, comparar sus versiones. No publicar, modificar `main`, activar staging ni generar costos desde este control.
5. Guardar commits incrementales. Usar [empaquetado local](PRIVATE_PREVIEW_REVIEW.md#reconstruir-ambos-zip-de-revisión) en hitos sustanciales, no cada 30 minutos.
