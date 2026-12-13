# Historial de versiones

## v0.8.0 — Juego en inglés (2026-12-13)
- Todo el juego en inglés: menús, controles, clasificación, selección de luchador, golpes propios, ataques secretos, escenarios, frases de los luchadores y textos del combate.
- Vista previa al compartir el enlace también en inglés.
- La documentación del proyecto sigue en español.

## v0.7.1 — Clasificación mundial (2026-12-13)
- La clasificación de OLEADAS ya es mundial: todos ven la misma tabla (Firebase Firestore, plan gratuito Spark, datos en Europa).
- Reglas de seguridad: cualquiera puede ver y añadir marcas válidas; nadie puede editarlas ni borrarlas, y se rechazan marcas imposibles.
- Si no hay conexión, la marca se guarda en el propio navegador como antes. El 1 vs CPU no guarda nada online.

## v0.7.0 — Caras recortadas y Cucumber Attack (2026-12-13)
- Caras nuevas a 512 px recortadas por el contorno real de la cabeza (pelo incluido), sin círculo ni óvalo, con más nitidez y color; ojos y boca recolocados para parpadear y hablar.
- Wessel tiene un ataque secreto nuevo: CUCUMBER ATTACK. Lanza zanahorias, tomates, pepinos y brócoli y remata con un pepino gigante que derriba (unos 34 de daño en total).
- Se quita el Dad Mode (rival a cámara lenta).

## v0.6.0 — Motor de MATHERHAPERS (2026-12-13)
- Jugabilidad igual que MATHERHAPERS: física, puñetazo, patada, agacharse, bloqueo, parry, contraataques, golpe propio (hacia el rival + puño), bola especial ★ y modo súper tras 4 golpes seguidos.
- Avatares estilo recortable: cabeza grande con la foto y cuerpo de dibujo, con 4 gestos por luchador (reposo, ataque, apartarse y victoria), parpadeo y boca que se abre.
- Controles móviles iguales: joystick a la izquierda y botones P, K y ★ a la derecha. Sin zoom por doble toque ni pellizco.
- Selección de luchador como MATHERHAPERS: cuadrícula de caras, ficha con estadísticas, golpe propio, ataque secreto y ropa (CALLE / TRAJE).
- Se mantienen los 7 escenarios de Ámsterdam y sus animaciones; las palomas de Dam Square quitan 7 de vida (salta para esquivarlas).
- Nueve ataques secretos nuevos: escupitajo de Nacho, patada de puntas de Mich, Milk Blast de Anais, Dad Mode de Wessel (rival a media velocidad 5 s), solo de rock de Paul, onda de viola de Anastasia, Dino Luuk, mirada de ángel de Emma y tacos de Vic.
- Oleadas sin fin con jefe cada 5. Clasificación de Oleadas preparada para ser mundial (Firebase); el 1 vs CPU no guarda nada online.
- Caras recortadas en img/caras/ (sin fotos completas) e imagen para compartir por WhatsApp.

## v0.5.0 — Combates a dos victorias (2026-12-13)
- Menú centrado en inglés con cinco dificultades, modo PC o móvil y control de música.
- Selección de rival o sorteo. Dos asaltos ganados por combate, con repetición de empates.
- Cuerpos articulados individuales, guardia, golpes con tiempo de impacto, comentarios en bocadillos y público bilingüe.

## v0.4.0 — Menú y oleadas (2026-12-13)
- Menú principal, selección por retrato, gestos y mandíbula articulada.
- Duelo contra la CPU o serie de ocho rivales sin repetición.
- Clasificación local por modo con nombre, avatar, avance, golpes y especiales.
- Archivo autónomo privado con retratos y edición con máscaras.

## v0.3.1 — Combos y música (2026-12-13)
- Vic y su especial Taco a peso. Nueve personajes seleccionables.
- Siete temas sintetizados. El especial requiere cinco golpes consecutivos.
- Exportación para compartir sin incluir archivos personales.

## v0.2.0 — Avatares (2026-12-13)
- Ocho personajes con selector, intercambio de rival y expresiones a partir de fotos locales.
- Ocho especiales con animaciones, audio sintético y recarga. Tecla C o botón táctil.
- Pruebas en Edge con pantalla táctil emulada.

## v0.1.0 — The Legacy (2026-12-13)
- Siete escenarios, cuatro inspirados en las fotos locales y tres nuevos.
- Combate de prueba contra la CPU, audio sintético y controles táctiles.
- Pruebas en Edge. Pendiente de validar en móviles físicos.

## v0.0.0 — Preparación (2026-12-13)
- Estructura de carpetas del proyecto.
- Prompt maestro guardado en `docs/PROMPT-MAESTRO.md`.
- Documentos base: README, DISEÑO, VERSIONES.
- Sin código de juego todavía.
