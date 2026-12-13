# Documento de diseño

The Legacy es un juego de lucha arcade 2D ambientado en Ámsterdam.
Cada asalto dura hasta 60 segundos. Gana quien deja al rival sin vida o conserva más vida al acabar el tiempo. Los empates se repiten y el primero en ganar dos asaltos vence.

## Modos y resultados
En ambos modos se eligen o sortean los dos primeros luchadores. En Waves se barajan los otros siete rivales, se cambia de escenario entre combates y se repone la vida en cada asalto. La CPU se mueve más rápido conforme avanza la serie. Perder un combate termina la serie.
La dificultad modifica la velocidad, la frecuencia de decisión, la defensa, los saltos y el daño de la CPU. La guardia bloquea golpes básicos. Los especiales y el daño ambiental atraviesan la guardia.
Cada impacto del oponente o del jugador cuenta una vez, incluidos los especiales con daño. Las palomas quedan fuera de la estadística. Los especiales se cuentan al activarlos. La tabla de cada modo se ordena por victorias, menos golpes recibidos y más golpes dados. Se guarda en localStorage.

## Escenarios
De Wallen tiene público frente al canal. En Dam Square aparecen bandadas aleatorias con un aviso de 1,1 segundos. Cada pasada puede quitar 7 puntos a cada luchador y se esquiva saltando.
En el Barrio Judío se representa una persecución durante la ocupación nazi. En la guardería el público llora durante el combate. Los figurantes quedan fuera de las colisiones.
Los pétalos, las hojas y las luces animan los tulipanes, The Ghetto y el supermercado.

## Implementación (v0.6.0)
Desde la v0.6.0 el juego usa el motor de MATHERHAPERS: mundo lógico de 480 x 270 a 60 fps, estados de luchador (idle, walk, crouch, jump, attack, hitstun, blockstun, down, ko, super), parry, contraataques, IA por niveles, oleadas sin fin y música procedural.
Los fondos de The Legacy se siguen dibujando en su espacio de 1120 x 630 y se escalan (js/stages.js). El suelo coincide.
Las caras son recortes de 512 px por el contorno de la cabeza (pelo incluido) con transparencia y un rig (ojos, boca, barbilla) para parpadear y abrir la boca.
Los ataques secretos están en js/supers.js. El modo súper se activa con 4 golpes seguidos sin recibir daño.

## Implementación anterior (hasta v0.5.0)
Canvas 2D y Web Audio. El selector recuerda el último escenario y el ajuste de sonido.
js/worlds.js contiene los fondos y sus eventos. js/game.js gestiona el combate y dibuja los cuerpos en drawFighter.
js/avatars.js recorta cuatro expresiones de cada personaje con Canvas. Los originales de Mundos y Personajes quedan fuera de Git.
js/specials.js controla los especiales. Ambos luchadores ganan una carga por cinco golpes consecutivos y la conservan hasta usarla. Vic lanza tres tacos por 20 puntos de daño total.
Nacho, Mich, Anais, Paul y Anastasia quitan 20 puntos. Paul paraliza hasta terminar el canto. Wessel reduce un 50 % la velocidad de desplazamiento durante 5 segundos. Luuk y Emma quitan 30 puntos y Luuk lanza al rival por el aire.
