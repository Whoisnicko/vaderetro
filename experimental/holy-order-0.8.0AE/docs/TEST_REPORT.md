# Estado de pruebas

Consultar [evidencia técnica](QA_EVIDENCE.md) y [corte de aceptación](BETA_ACCEPTANCE.md). Los resultados por ciclo y los cambios de estado se inscriben en el [roadmap maestro](ROADMAP_BETA.md#registro-de-estados-y-evidencia).

En la incorporación del protocolo: 3 casos nuevos verifican calibración/perfiles, grimorio progresivo y diagnóstico de texto de la demo v0.7.2 con fixtures; preservación comprobada por diff de Git. No se midió exactitud acústica, GPU física o red remota. Los 28 casos Chromium previos corresponden al runtime idéntico del candidato AC.

AD: regresión local de 67 Node y 28 Chromium (Vosk real, entrada sintética); repetición dirigida de los dos casos de voz. Ver condiciones, correcciones y límites en el roadmap maestro.
