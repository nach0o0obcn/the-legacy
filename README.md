# The Legacy

Nuevo videojuego web, sucesor espiritual de MATHERHAPERS, con nombre, temática,
personajes y mecánicas propios.

Demo local v0.1.0. Abre index.html con doble clic, selecciona una miniatura y pulsa Luchar.
Usa las flechas para moverte y saltar, Z para golpear y X para dar una patada.
En pantallas táctiles hay botones. Activa o silencia el audio en la esquina superior.
La caché sin conexión requiere HTTPS o localhost. La demo también funciona como archivo local.
Para probar con Playwright instalado y Microsoft Edge ejecuta `node tools/tests/game.cjs`.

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
