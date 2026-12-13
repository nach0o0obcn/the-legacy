# The Legacy

Nuevo videojuego web, sucesor espiritual de MATHERHAPERS, con nombre, temática,
personajes y mecánicas propios.

Demo local v0.2.0. Abre index.html con doble clic. Elige tu personaje y el de la CPU, selecciona una miniatura y pulsa Luchar.
Pulsa C o Especial para activar el poder. Se recarga en ocho segundos.
Los rostros necesitan las fotos originales de Personajes en este equipo. No se incluyen en Git ni en la caché del juego. No publiques la carpeta local.
Usa las flechas para moverte y saltar, Z para golpear y X para dar una patada.
En pantallas táctiles hay botones. Activa o silencia el audio en la esquina superior.
La caché sin conexión requiere HTTPS o localhost. La demo también funciona como archivo local.
Para probar con Playwright instalado y Microsoft Edge ejecuta `node tools/tests/game.cjs` y `node tools/tests/avatars.cjs`.

## Documentos
- [docs/PROMPT-MAESTRO.md](docs/PROMPT-MAESTRO.md) — reglas de trabajo del proyecto.
- [DISEÑO.md](DISEÑO.md) — documento de diseño.
- [VERSIONES.md](VERSIONES.md) — historial de versiones.

## Estructura
```
index.html, manifest.json, sw.js   entrada y caché
css/  js/                          código
assets/                            gráficos, música, sonidos...
originales-privados/               fotos originales — NUNCA se suben a GitHub
tools/tests/                       pruebas automatizadas
docs/                              documentación
```
