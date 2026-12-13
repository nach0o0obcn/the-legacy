# Documento de diseño

The Legacy es un juego de lucha arcade 2D ambientado en Ámsterdam.
La demo enfrenta al jugador con la CPU durante 60 segundos. Gana quien deja al rival sin vida o conserva más vida al acabar el tiempo.

## Escenarios
De Wallen tiene público frente al canal. En Dam Square aparecen bandadas aleatorias con un aviso de 1,1 segundos. Cada pasada puede quitar 7 puntos a cada luchador y se esquiva saltando.
En el Barrio Judío se representa una persecución durante la ocupación nazi. En la guardería el público llora durante el combate. Los figurantes quedan fuera de las colisiones.
Los pétalos, las hojas y las luces animan los tulipanes, The Ghetto y el supermercado.

## Implementación
Canvas 2D y Web Audio. El selector recuerda el último escenario y el ajuste de sonido.
js/worlds.js contiene los fondos y sus eventos. js/game.js gestiona el combate y dibuja los cuerpos en drawFighter.
js/avatars.js recorta cuatro expresiones de cada personaje con Canvas. Los originales de Mundos y Personajes quedan fuera de Git.
js/specials.js controla los especiales. Se recargan en 8 segundos. La CPU espera 4 segundos para el primero.
Nacho, Mich, Anais, Paul y Anastasia quitan 20 puntos. Paul paraliza hasta terminar el canto. Wessel reduce un 50 % la velocidad de desplazamiento durante 5 segundos. Luuk y Emma quitan 30 puntos y Luuk lanza al rival por el aire.
