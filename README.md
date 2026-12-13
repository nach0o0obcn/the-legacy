# The Legacy

Nuevo videojuego web, sucesor espiritual de MATHERHAPERS, con nombre, temática,
personajes y mecánicas propios.

Demo local v0.5.0. Abre The-Legacy-Caras.html con doble clic para jugar con los retratos integrados. Contiene recortes personales. Mantén este archivo privado hasta obtener permiso para distribuirlo.
También puedes abrir index.html para jugar desde el proyecto. Elige Play vs CPU o Waves. Si quieres elegir escenario, usa Arena antes de seleccionar al rival. Random sortea un personaje. Gana dos asaltos para vencer.
En Oleadas tendrás ocho rivales diferentes. Al finalizar puedes guardar tu nombre y consultar Leaderboard en el mismo navegador y archivo.
Encadena cinco golpes sin fallar ni recibir daño. Cuando se iluminen los cinco segmentos, pulsa C o Especial. La carga completa se conserva hasta usarla.
The-Legacy-WhatsApp.html reúne el juego con máscaras de colores en un solo archivo. Ábrelo en el navegador.
El index.html de desarrollo requiere las fotos originales de Personajes. No se incluyen en Git. No publiques la carpeta local.
Usa las flechas para moverte y saltar, Z para golpear y X para dar una patada.
Mantén ↓ para bloquear ataques básicos. Mode permite elegir PC o Mobile. Music controla la música.
La caché sin conexión requiere HTTPS o localhost. La demo también funciona como archivo local.
Para probar con Playwright instalado y Microsoft Edge ejecuta `node tools/tests/game.cjs`, `node tools/tests/avatars.cjs` y `node tools/tests/waves.cjs`.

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
