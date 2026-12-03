# Auditoría de voz: estable v0.7.2 y candidato cooperativo

Base estable: `82f46d0`. Los archivos de la demo fuera de `public/holy-order/` y el Worker no cambiaron. Esto conserva el código anterior, **no** prueba que se mantenga la exactitud del reconocimiento en micrófonos reales ni una URL pública que no se relevó en este control.

| Área | Estable v0.7.2 | Cooperativo local al auditar | Brecha |
|---|---|---|---|
| Calibración | Ruido automático, medición avanzada y umbral fino. | Mide ruido tras activar el micrófono, mientras carga Vosk. Pasa perfil a Vosk y a Auto Cast; ajuste fino incide en el próximo Auto Cast. | Falta probar con voces, ruido y micrófonos físicos, y medir adaptación de ganancia por voz aceptada. PRI-002/003. |
| Micrófono | Perfil local por identificación/configuración y frecuencia; valores por dispositivo. | Solicita entrada predeterminada; recupera por ID, configuración y frecuencia si el navegador la identifica. | No hay selector cooperativo ni traslado de perfiles entre orígenes. PRI-003/QA-013. |
| Grimorio | Palabras provisionales, revisiones, confirmación y resultado. | Indica frase completa, validación y confirmación; los parciales se usan para Auto Cast pero no iluminan palabras. | Portar progreso visual accesible sin enviar parciales al servidor. PRI-005/013. |
| Reconocimiento | Vosk Dual Flexible y laboratorios alternativos; modo manual y automático. | Usa lógica Dual Flexible, Auto Cast y cola manual; resultado ligado a intento. | Por ahora no hay laboratorios alternativos ni comparativa humana. PRI-004/006. |
| Diagnóstico | Registro de intentos locales; JSON con texto, audio WAV solo optativo. | Informe técnico optativo de cadencia/red; al servidor va el veredicto único, no audio ni transcripciones. | Faltan conteos y latencia local por intento sin elevar datos privados. PRI-016/QA-027. |

Los fixtures de `tests/legacy-voice-parity.test.mjs` cubren funciones de la base. No simulan que una persona habló ni miden condiciones acústicas. No se añadieron nuevos datos ni binarios de voz al paquete.

En AD, las muestras ambientales se descartan después del cálculo de RMS. Un perfil manual compatible se conserva; uno automático conserva su ganancia y vuelve a medir el ruido. Si falta tiempo o el dispositivo no se puede identificar, el perfil provisional/de sesión no reemplaza el guardado. El ajuste del umbral no cambia el cotejo final de la frase. No se guarda audio ni se envían RMS, nombres de micrófono ni transcripciones al servidor.
