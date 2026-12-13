# The Legacy

Juego de lucha arcade 2D en Ámsterdam con nuestras caras. Gratis, en el móvil y en el PC, desde el navegador.
Usa el motor de MATHERHAPERS (física, golpes, IA, controles y menús) con escenarios, luchadores y ataques propios.

**Versión:** 0.6.0 · **Enlace:** https://nach0o0obcn.github.io/the-legacy/ (cuando esté publicado)

## Cómo se juega
- **PC:** ← → / A D moverse · ↑ / W / Espacio saltar · ↓ / S agacharse · J / Z puñetazo · K / X patada · L / C especial. Esc pausa.
- **Móvil:** joystick a la izquierda; P (puñetazo), K (patada) y ★ (especial) a la derecha. Juega en horizontal.
- Mantén **hacia atrás** para bloquear. **Hacia el rival + puñetazo** = golpe propio.
- **4 golpes seguidos** sin recibir daño = modo súper; entonces ★ / L lanza el **ataque secreto**.
- **Oleadas:** rivales sin fin, jefe cada 5. Al perder, guarda tu nombre en la clasificación.

## Clasificación
- Solo se guardan las partidas de **Oleadas**. El 1 vs CPU no guarda resultados online.
- La tabla es **mundial** (Firebase, proyecto `the-legacy-ranking`, configurado en `js/online.js` y reglas en `docs/firestore.rules`): todos los jugadores ven la misma tabla. Sin conexión se guarda en el propio navegador.
- Reglas de seguridad de la base de datos: [docs/firestore.rules](docs/firestore.rules).

## Caras
- Las fotos originales están en `Personajes/` y **no se suben a GitHub** (.gitignore).
- `tools/cutout-faces.py` genera los recortes de cabeza en `img/caras/` (contorno real con pelo, sin fondo, 512 px) con rembg, gratis y en el propio PC. Las fotos de `Personajes/` nunca se suben.
- La posición de ojos y boca de cada cara está en `FACE_RIG` de `js/config.js`.

## Documentos
- [docs/PROMPT-MAESTRO.md](docs/PROMPT-MAESTRO.md) — reglas de trabajo del proyecto.
- [DISEÑO.md](DISEÑO.md) — documento de diseño.
- [VERSIONES.md](VERSIONES.md) — historial de versiones.

## Estructura
```
index.html, manifest.json, sw.js   entrada y caché sin conexión
css/style.css                      estilos y controles táctiles
js/config.js                       luchadores, mundos, rig de caras, frases
js/fighter.js  js/ai.js            física, golpes y CPU
js/supers.js                       ataques secretos
js/stages.js                       escenarios de Ámsterdam y palomas de Dam Square
js/render.js  js/fx.js             dibujo de luchadores, luz y efectos
js/music.js  js/audio.js           música electrónica y sonidos
js/game.js  js/ui.js  js/input.js  combate, menús y controles
js/online.js                       clasificación mundial (Firebase)
img/caras/                         recortes de caras publicables
assets/escenarios/                 fondos
```
