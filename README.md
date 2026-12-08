# Biblioteca

Una biblioteca curada de transcripciones y clases, servida como páginas HTML estáticas:
sin servidor, sin build, sin dependencias y sin instalar nada. Se lee en el navegador y
tiene un buscador que corre entero del lado del cliente, sin backend.

[![Sitio web](https://img.shields.io/badge/sitio_web-martinrdilo.github.io%2Fbiblioteca-2ea043?style=flat-square)](https://martinrdilo.github.io/biblioteca/)
[![Buscador](https://img.shields.io/badge/buscador-buscar.html-1f6feb?style=flat-square)](https://martinrdilo.github.io/biblioteca/buscar.html)
[![Repositorio](https://img.shields.io/badge/repositorio-martinrdilo%2Fbiblioteca-24292f?style=flat-square&logo=github&logoColor=white)](https://github.com/martinrdilo/biblioteca)

- Sitio publicado: <https://martinrdilo.github.io/biblioteca/>
- Repositorio: <https://github.com/martinrdilo/biblioteca>

## Colecciones

**6 colecciones, 140 clases.** Cada colección tiene su propio índice y se puede abrir
directo desde el sitio.

| Colección | Carpeta | Clases |
| --- | --- | ---: |
| [Lauren Tan](https://martinrdilo.github.io/biblioteca/lauren-tan/) | `lauren-tan/` | 1 |
| [Midudev](https://martinrdilo.github.io/biblioteca/midudev/) | `midudev/` | 1 |
| [Platzi](https://martinrdilo.github.io/biblioteca/platzi/) | `platzi/` | 1 |
| [Santiago Bilinkis](https://martinrdilo.github.io/biblioteca/santiago-bilinkis/) | `santiago-bilinkis/` | 1 |
| [Conseguir trabajo dev para EEUU](https://martinrdilo.github.io/biblioteca/trabajo-dev-eeuu/) | `trabajo-dev-eeuu/` | 135 |
| [Uso de IA](https://martinrdilo.github.io/biblioteca/uso-de-ia/) | `uso-de-ia/` | 1 |
| **Total** |  | **140** |

`trabajo-dev-eeuu/` es la única colección con módulos: sus 135 clases están repartidas en
carpetas numeradas, de `00-introduccion-y-clase-0` a `15-bono-fiscalidad-y-manejo-en-usd`.

## Cómo verlo localmente

No hace falta instalar nada: los enlaces, los assets y el buscador son relativos.

1. Abrí `index.html` con doble clic.
2. O servilo desde la raíz del proyecto y entrá a <http://localhost:8000/>:

   ```bash
   python3 -m http.server 8000
   ```

## Estructura

```text
.
├── index.html          # portada: las 6 colecciones y el árbol de navegación
├── buscar.html         # buscador
├── assets/             # app.css, site.css, site.js, indice.js, buscar.js
├── <coleccion>/        # las 6 carpetas de la tabla de arriba: index.html + clases
├── .nojekyll           # GitHub Pages sirve los archivos tal cual, sin procesarlos
├── .gitignore          # ignora .thub-export.json, el manifiesto del export
└── README.md
```

En total son 148 archivos HTML: 140 páginas de clase, los 6 índices de colección,
`index.html` y `buscar.html`.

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
`thub export` (la herramienta externa **transcript-hub**): no las edites a mano, porque el
próximo export reemplaza su contenido. Este README y `.nojekyll` son tuyos: el export
nunca los reescribe.
