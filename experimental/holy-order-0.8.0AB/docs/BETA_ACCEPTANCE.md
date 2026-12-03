# VADE RETRO! · Qué está verificado y qué falta para la beta

**Revisión del 3 de diciembre de 2026 · Candidato privado 0.8.0Z. Decisión: NO-GO para publicar.** La Abadía se puede revisar en una sala local. Hospital y Mansión siguen en ensayo y no aparecen en el selector normal. El [roadmap maestro](ROADMAP_BETA.md) conserva el alcance y sus casilleros: esta hoja registra evidencia, no sustituye la aceptación.

**Estados:** **Local** = la parte indicada se comprobó en código/ejecución local. **Parcial** = hay evidencia útil, pero faltan requisitos del hito. **Pendiente** = no hay evidencia suficiente de ejecución. **Bloqueado** = requiere personas, hardware o infraestructura controlada que no se verificaron aquí. Ninguno de estos estados aprueba una beta pública.

## Ruta de cierre: G5–G9

| Hito | Estado | Evidencia y condición para cerrarlo |
|---|---|---|
| G5 · DAY-018 | Parcial | Abadía con arte y ambiente procedurales, cuatro roles, tres niveles, secretos, amenazas y extracción determinista. Probar partida y voz reales con cuatro personas y medir GPU física antes de aprobar. |
| G6 · DAY-021 | Parcial | Hospital y Mansión pasan misiones automatizadas con cuatro plazas, veredictos de voz simulados y extracción. Conservarlos fuera del selector hasta validar pruebas humanas por mapa, duración, rendimiento y audio. |
| G7 · DAY-022 | Local | Se congeló el alcance del candidato local: Abadía para revisión, P1 experimental, sin tocar producción. Es un recorte documentado en [la guía de revisión](PRIVATE_PREVIEW_REVIEW.md), no una aprobación del alcance final. |
| G8 · DAY-027 | Bloqueado | Suites locales, manifest reproducible y procedencia parcial. Falta staging privado, prueba humana, métricas de voz/GPU, revisión de redistribución de voz e inventario de bloqueantes para un RC real. |
| G9 · DAY-030 | Bloqueado | No existe un deploy verificado para este candidato. Ensayar HTTPS/WSS y rollback en staging autorizado, jugar una partida humana y verificar el alcance antes de pensar en publicar. |

## Corte por criterio del roadmap

| ID | Estado | Qué se puede afirmar y qué sigue abierto |
|---|---|---|
| GO-001 | Parcial | Dirección medieval y cuatro roles están en el candidato; arte final y alcance de publicación no aprobados. |
| GO-002 | Parcial | Demo, rutas y Worker estables sin cambios frente a `82f46d0`; humo local de la entrada previa. No hubo validación acústica nueva ni rollback de la URL pública. |
| GO-003 | Parcial | Cuatro roles jugables en pruebas y bancos separados, guía breve y seis figuras procedurales. Falta aceptación humana y modelos/animaciones finales. |
| GO-004 | Bloqueado | Cuatro clientes reales en loopback y reserva/reconexión verificadas. No hubo cuatro personas en redes distintas. |
| GO-005 | Parcial | Vosk fijado carga con dispositivo sintético; servidor vincula cada intento a rol/etapa y rechaza duplicados. La voz real y la paridad completa de la demo con Auto Cast no se acreditan. |
| GO-006 | Parcial | Ataque, recarga, munición y cobertura en pruebas de rol. Faltan aceptación del combate, ritmo y balance. |
| GO-007 | Parcial | Investigación, diario y orden verificables con semillas múltiples; no se expone la solución al cliente. Falta probar que jugadores nuevos entiendan cómo investigar sin atascarse. |
| GO-008 | Parcial | Cura, corrupción, rescate, interrupción y recursos en pruebas deterministas. Falta comprobar coordinación y tiempos con personas. |
| GO-009 | Parcial | Abadía: 18 salas, tres niveles, escaleras/puertas físicas, amenazas, secretos, arte/audio procedurales y extracción automatizada. No es un mapa listo para anunciar como beta. |
| GO-010 | Bloqueado | Hospital (21 salas) y Mansión (22) están separados por banderas privadas. No se anuncian como mapas aprobados. |
| GO-011 | Parcial | Amenaza física y espiritual con ataques anunciados y persecución en pruebas; falta balance de encuentros con personas. |
| GO-012 | Parcial | Sala, cámaras, ayuda, resultados, HUD ampliable, audio separado, dos perfiles visuales y dos de teclado. Falta revisar ayudas y accesibilidad en equipos reales; no hay remapeo arbitrario. |
| GO-013 | Parcial | [Inventario](ASSET_LICENSES.csv), aviso íntegro de Three.js verificado y exclusión de los recursos opcionales de voz. Sin evaluación completa de fallbacks ni autorización de redistribución de voz. |
| GO-014 | Bloqueado | Perfil liviano reduce el buffer a ~49% de los píxeles de Normal. Eso no mide FPS de una GPU real ni el objetivo con voz/red. |
| GO-015 | Parcial | 56 casos Node y 27 Chromium en Linux. Vosk se inicializó con micrófono artificial. No se completó QA humana. |
| GO-016 | Bloqueado | Cuatro sockets sostuvieron 900,02 s reales de loopback con tres recuperaciones planificadas. No se completaron los 60 min exigidos ni las diez partidas humanas. |
| GO-017 | Pendiente | Registro de incidencias técnicas existente. Sin cero bloqueantes acreditado ni métricas de diversión humanas. |
| GO-018 | Bloqueado | Diagnóstico optativo local, sin audio ni transcripción en el servidor. Sin validación operativa de hosting, costo, permisos ni capacidad. |
| GO-019 | Parcial | Dos ZIP verificables, manifest, guía y fuentes bajo lockfile. No se auditó por completo documentación ni créditos finales de release. |
| GO-020 | Bloqueado | Reinicio y vuelta atrás locales sin conservación de partida. Sin deploy HTTPS/WSS ni ensayo de rollback de staging. |
| GO-021 | Parcial | Esta hoja separa trabajo local, recortes y evidencia pendiente; falta la entrega final y su verificación. |

## Evidencia técnica concreta

Los enlaces a código y pruebas requieren abrir esta hoja desde el ZIP de fuentes. El paquete jugable contiene el roadmap y las guías, no los tests.

| Tarea del roadmap | Resultado verificable en este corte |
|---|---|
| ABB-001 / ABB-003 / ABB-005 | [Grafo](../tests/abbey-layout.test.mjs) y [recorridos](../tests/abbey-movement.test.mjs): tres niveles, conectores transitables y ruta de investigación con seis órdenes. |
| ABB-006 / ABB-008 / ABB-009 | [Extras](../tests/abbey-extras.test.mjs) y [misión de Abadía](../tests/coop.test.mjs): recursos acotados, tres secretos y extracción sin camino opcional. No validan ritmo humano. |
| HOS-001 / HOS-002 / HOS-005 | [Hospital](../tests/hospital-prototype.test.mjs): cuatro plantas, seis escaleras, conectores y unicidad de registros con 36 semillas. No cierra HOS-012 / HOS-013. |
| MAN-001 / MAN-002 | [Mansión](../tests/mansion-prototype.test.mjs): cuatro plantas, seis escaleras, conectores y cambio de puertas con paso ocupado. No cierra aceptación del mapa. |
| NET-011 / NET-014 / NET-021 / NET-028 | [Red local](../tests/coop.test.mjs), [rituales](../tests/ritual-gate.test.mjs) y [navegador](../browser-tests/coop.spec.mjs): versión, orden de movimiento, intentos vinculados y reserva. Las demoras ensayadas son de mensajes de aplicación; no cierran NET-037 / NET-039. |
| AUD-017 / UX-017 / QA-024 | [Mezcla](../browser-tests/audio.spec.mjs), [teclado](../tests/keyboard.test.mjs) y prueba de HUD en Chromium. Volúmenes separados y atenuación al recitar, dos controles de teclado. Todavía no hay prueba humana de accesibilidad o sonido. |
| QA-014 / QA-015 | [Cooperativo](../browser-tests/coop.spec.mjs) y [resultado](../browser-tests/round-result.spec.mjs): cuatro contextos, movimiento, retorno de reserva y cierre de sala. El ensayo visual de resultados usa tiempo agotado; victoria se cubre mediante simulación determinista. |
| QA-026 / PERF-017 | 900,02 s de reloj en loopback recogidos en el JSON de evidencia N. Un intento anterior de 60 min no dejó resultado y no cuenta. |
| ART-005 / QA-030 / REL-006 | [Inventario](ASSET_LICENSES.csv), [control de avisos](../scripts/preview-manifest.mjs) y ZIP privado. La procedencia/redistribución de voz y los créditos de publicación quedan abiertos. |
| REL-013 / REL-018 | [Instrucciones](../EMPEZA_ACA.md) y [reinicio/rollback](LOCAL_RESTART.md) local. No equivalen al deploy de staging. |

**Siguiente paso de mayor impacto:** cerrar un protocolo de playtest repetible de Abadía con cuatro personas. Separar la prueba de reconocimiento humano, la medición de GPU y la prueba de infraestructura; no sustituir ninguna con fixtures. Las mejoras de interfaz y arte se pueden seguir verificando localmente, pero no levantan esos bloqueos.
