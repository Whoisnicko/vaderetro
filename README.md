# Vade Retro / Ultima Oratio

v0.2 — prototipo de terror 2.5D controlado por voz. Juego estático en `public/index.html`; no necesita compilación. El micrófono se procesa localmente y detecta volumen sostenido, no palabras.

## Cloudflare
Workers: `npx wrangler deploy` (configuración incluida). Pages: framework None, sin build, output `public`, rama `main`. Abrir por HTTPS en Chrome o Edge y permitir micrófono. URL de juego pendiente de verificar.

- [Proyecto](PROJECT.md)
- [Playbook](PLAYBOOK.md)

## v0.3 Voice Lab
Acceso desde el menú o `/voice-lab.html`. Reconocimiento local experimental de latín; el combate sigue usando volumen. Ver PLAYBOOK.md.
