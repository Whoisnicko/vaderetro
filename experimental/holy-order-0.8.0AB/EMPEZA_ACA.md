# VADE RETRO! · cómo probar la vista privada

## La forma más rápida: abrí la Abadía sin instalar nada

1. Descargá y extraé por completo **Paquete_Jugable.zip**. No abras el HTML desde dentro del ZIP.
2. Abrí **VADE_RETRO_0.8.0E_Abadia_del_Silencio.html** con Chrome o Edge. La letra E del archivo identifica el ensayo autónomo y no el número de versión de todo el paquete.
3. Entrá en primera persona y recorré atrio, claustro y escaleras. Usá WASD, mouse o flechas y Esc para liberar el mouse. Los textos del ensayo te indican cómo interactuar. Si querés ver las figuras por separado, abrí **VADE_RETRO_0.8.0L_Galeria_Orden.html**.

Estos HTML son ensayos individuales de recorrido, arte y mecánicas acotadas. No tienen conexión cooperativa, captura de voz ni la partida completa. Hospital y Mansión son ensayos experimentales; no equivalen a mapas aprobados para la beta.

## Si querés probar el cooperativo local con cuatro roles

En Windows, extraé **Fuentes.zip** y abrí la terminal en la carpeta **vaderetro** que contiene `package.json`. Necesitás Node.js 22 o posterior y npm. No hace falta Git, una cuenta ni abrir puertos. La instalación inicial de dependencias requiere Internet.

En Símbolo del sistema (CMD), o en PowerShell con **npm.cmd**, ejecutá:

```text
npm.cmd ci
node scripts/launch-private.mjs
```

El lanzador compila, inicia solo en este equipo y muestra la dirección. Abrí **http://127.0.0.1:8913/holy-order/coop/** en Chrome o Edge. Creá una sala en **Abadía del Silencio** y copiá el código a otras tres pestañas del mismo navegador. Elegí un rol diferente en cada pestaña; los cuatro tienen que marcarse listos y el anfitrión inicia. El mismo equipo sirve para verificar que se vea y arranque; no reemplaza jugar con cuatro personas.

Si preferís moverte con las flechas, elegí **Controles de teclado → Alternativos**. En primera persona podés mirar con WASD o el mouse. Eso solo cambia la sala cooperativa de tu navegador.

### Para probar el ritual con voz

Detené primero el servidor con **Ctrl+C**. En la misma carpeta:

```text
npm.cmd run prepare:voice
node scripts/launch-private.mjs --voice
```

El paso de preparación descarga el motor y el modelo de español (aprox. 45 MB) y verifica su integridad. No los incluye el ZIP. El lanzador no hace esa descarga por su cuenta. Volvé a abrir la sala: solo el Sacerdote activa el micrófono, una vez iniciada la partida. Usá las indicaciones del diario: mantené **Espacio** para sellar o **F** para repeler. Sin voz podés explorar, pero no terminar los sellos de Abadía. La voz se procesa en ese navegador; el servidor recibe el resultado del intento, no audio ni transcripción.

- **«Faltan dependencias locales»**: comprobá que estés junto a `package.json` y que `npm.cmd ci` haya terminado sin errores.
- **Problema al descargar el modelo**: comprobá que `curl.exe --version` funcione y volvé a ejecutar la preparación. No pases por alto una advertencia de integridad.
- **«El puerto 8913 ya está en uso»**: cerrá el servidor anterior o agregá `--port=8914` al comando y usá la dirección que imprime.
- **Sin imagen 3D o letras chicas**: con WebGL disponible, probá **Resolución 3D → Liviana** o **Texto grande en la vista 3D**. Si WebGL no está disponible, el vestíbulo funciona, pero la escena no.
- **Para salir**: **Ctrl+C**. Las salas viven en memoria y no se guardan al cerrar. No compartas la dirección local con otras computadoras: no pueden entrar por ella.

El lanzador se verificó en Linux con Chromium y en una carpeta diferente de la del proyecto. Esta entrega describe el procedimiento para Windows, pero no afirma haberlo validado en una PC Windows ni haber publicado el cooperativo por Internet.

Para ver qué parte del roadmap está validada y qué falta para una beta, abrí **BETA_ACCEPTANCE.md**: está en la raíz del paquete jugable y en `docs/` dentro de Fuentes.
