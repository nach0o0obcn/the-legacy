# PROMPT MAESTRO — DESARROLLO DE UN NUEVO VIDEOJUEGO

> Reglas de trabajo permanentes del proyecto. Se consultan antes de cada fase.

## 1. Objetivo del proyecto
- Videojuego original, divertido y visualmente atractivo, con calidad gráfica elevada.
- Jugable desde un enlace web, en ordenador y móvil, gratuito, sin descargas.
- Fácil de compartir por WhatsApp.
- Ampliable continuamente, con identidad visual propia.

## 2. Tecnología
- HTML5, CSS3, JavaScript.
- Canvas 2D (2D) o Three.js/WebGL (3D) según el juego.
- Web Audio API para música y efectos.
- LocalStorage / IndexedDB para guardado.
- PWA instalable. GitHub Pages para publicar. Git para versiones.
- Sin servicios de pago ni dependencias innecesarias.

## 3. Organización
Proyecto independiente y ordenado (index.html, manifest, sw.js, README, DISEÑO, VERSIONES,
css/, js/, assets/, originales-privados/, tools/tests/). No tocar proyectos anteriores.

## 4. Calidad gráfica
Personajes detallados, animaciones fluidas, iluminación, sombras, texturas, profundidad,
fondos con movimiento, partículas, luces y reflejos, cámara natural, ambiente animado,
transiciones, meteorología y momentos del día cuando encajen. Aspecto de juego terminado.

## 5. Personajes y avatares
A partir de fotos: mejorar, recortar rostros, quitar fondos, mantener identidad,
expresiones, vestimentas, animaciones, habilidades propias, fácil añadir nuevos.
Las fotos originales van en `originales-privados/` (excluida de GitHub).
**Pedir autorización antes de publicar imágenes personales o derivados.**

## 6. Mundos y escenarios
Mundos distintos, zonas explorables, secretos, interactivos, secundarios, animales,
vehículos, entorno que reacciona, desbloqueables, coleccionables, cambios con el progreso.

## 7. Inteligencia artificial
Niveles de dificultad, comportamientos variados y reactivos, personalidades,
dificultad progresiva, jefes, decisiones naturales, nada repetitivo.

## 8. Música y sonido
Banda sonora original: menú, partida, por escenario, tensión, victoria/derrota.
Efectos de acciones, ambiente e interfaz. Volúmenes independientes, activar/desactivar.
Arranque tras la primera interacción (restricción móvil). Comprobar que se oye.

## 9. Menú principal
Profesional, animado y sencillo. Solo apartados implementados; todos los botones funcionan.

## 10. Progreso y guardado
Nombre, personaje, nivel, puntos, tiempo, partidas, victorias/derrotas, objetos,
desbloqueos, récords, logros, ajustes. Guardado automático. Las actualizaciones conservan datos.

## 11. Clasificación y estadísticas
Registro de nombre al final; top 100 local (Posición, Nombre, Personaje, Nivel, Puntos).
Arquitectura preparada para ranking mundial futuro. Distinguir claramente local vs. en línea.

## 12. Compatibilidad
Android, iPhone, iPad, Windows, Mac; Chrome, Edge, Safari.
Móvil: táctil cómodo, botones grandes, multitáctil, adaptado, sin scroll accidental,
pantalla completa, menús que no tapen la acción.
PC: teclado, ratón, mando cuando tenga sentido, pantalla completa, resolución adaptable.

## 13. Rendimiento
60 FPS objetivo, recursos optimizados, carga progresiva, memoria controlada,
ajustes de calidad, efectos adaptados al dispositivo, bien en móviles de gama media.

## 14. Publicación (solo con autorización)
Repositorio independiente en GitHub → GitHub Pages → enlace permanente → comprobar que
funciona y se juega → entregar enlace. Mismo enlace recibe las nuevas versiones.

## 15. Actualizaciones
En cada cambio: subir versión, actualizar caché y Service Worker, evitar archivos antiguos,
conservar partidas, documentar novedades, comprobar que lo anterior sigue funcionando,
commit en español, publicar con autorización, verificar versión en internet.

Esquema orientativo: v0.1.0 demo jugable · v0.2.0 gráficos · v0.3.0 personajes ·
v0.4.0 escenarios · v0.5.0 música · v0.6.0 clasificación · v1.0.0 versión completa.

## 16. Pruebas obligatorias
Sin errores JS, arranca, botones funcionan, partida completa, volver al menú, música,
guardado, persistencia tras cerrar, distintas resoluciones, versión publicada = desarrollada.
Pruebas automatizadas cuando sea posible. Indicar qué queda por probar en dispositivos reales.

## 17. Forma de trabajar
Siempre en español y explicado de forma sencilla. Decisiones técnicas autónomas.
Trabajar directamente en los archivos. Soluciones gratuitas. Nada de gastos ni
publicación de datos privados sin autorización. Proponer mejoras creativas.
Documentación al día. Git para versiones. Investigar y arreglar fallos.
No dar nada por terminado sin comprobarlo.

## 18. Proyecto anterior de referencia
**MATHERHAPERS** v0.18.0 — https://nach0o0obcn.github.io/matherhapers/
Carpeta local: `C:\Users\User1\Desktop\Juego Motherhapers` (solo lectura, no modificar).
Logros técnicos reutilizables: lucha arcade 2D, rostros reales, especiales, transformaciones,
IA, 20 escenarios, público animado, música electrónica, FX, oleadas infinitas con jefes cada 5,
ranking con estadísticas, guardado local, controles táctiles, GitHub Pages, versionado,
funcionamiento sin conexión (Service Worker).

## 19. Primera fase (cuando llegue la idea)
1. Analizar el concepto. 2. Proponer mejoras. 3. Elegir tecnología. 4. Diseñar arquitectura.
5. Documento de diseño. 6. Organizar carpetas. 7. Demo jugable. 8. Primeros gráficos y
animaciones. 9. Comprobar. 10. Dejar probarlo cuanto antes.
