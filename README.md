# Biblioteca

El contenido curado de la biblioteca, con el mismo diseño de la biblioteca y un buscador
que funciona en el navegador: son páginas HTML estáticas, sin servidor y sin compilar.

Generado con **transcript-hub**. Los `.html` y los archivos de `assets/` ya están listos
para publicarse tal como están.

## Publicar en GitHub Pages

1. Subí esta carpeta a un repositorio de GitHub.
2. En el repositorio, abrí **Settings → Pages**.
3. En *Build and deployment*, elegí **Source: Deploy from a branch**.
4. Elegí la rama **main** y la carpeta **/ (root)**, y guardá.

GitHub publica el sitio en `https://<usuario>.github.io/<repositorio>/`. Los enlaces, los
assets y el buscador son relativos, así que funcionan bajo esa ruta y también abriendo
`index.html` con doble clic desde el disco.

## Qué conviene editar

`index.html`, `buscar.html`, `assets/` y las páginas de las colecciones las escribe
`thub export`: no las edites a mano, porque el próximo export reemplaza su contenido. Este
README y `.nojekyll` son tuyos: el export nunca los reescribe.
