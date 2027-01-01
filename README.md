# Feliz Año Nuevo 2027

Saludo de Año Nuevo: una ciudad de fiesta, cuenta regresiva y fuegos artificiales que escriben el mensaje, con una salsa original hecha en el navegador.

**Ver:** https://dice9030.github.io/feliz2027/

## Personalizar el enlace

- `?nombre=Ana` pone el nombre de quien lo recibe.
- `&de=Familia Celis` cambia quién lo manda (si falta, firma Diego Celis Gotia).

## Archivos

- `site/index.html`, `site/estilos.css`: página y diseño.
- `site/fiesta.js`: ciudad, reflectores, letras y fuegos (WebGL2).
- `site/sonido.js`: música, estallidos y botones.

Para verla en tu equipo: `python -m http.server 5340 -d site`. Al cambiar un archivo CSS o JS, sube su número `?v=` en `index.html`.
