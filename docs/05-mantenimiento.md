# 5. Mantenimiento

## Publicación

El juego se publica con GitHub Pages directamente desde la rama, sin GitHub Actions.

1. Sube los cambios a `main`.
2. En **Settings → Pages**, la fuente debe ser **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. Pages actualiza el sitio solo en uno o dos minutos.

`.nojekyll` debe quedarse en la raíz para que Pages sirva los archivos tal cual.

## Versiones

- La versión está en `package.json`. Sube el número menor con cada función nueva y el último con cada corrección.
- Antes de publicar corre `npm run format` y `npm test`.

## ZIP del proyecto

`dist/turista-mexicano.zip` tiene todo lo necesario para montar el repositorio en otro lugar.

1. Haz commit de tus cambios.
2. Corre `npm run zip`: arma el ZIP con `git archive` a partir del último commit.
3. Haz commit del ZIP nuevo.

`.gitattributes` deja fuera del ZIP la carpeta `.claude/`, la carpeta `dist/` y el propio `.gitattributes`.

## Ideas para versiones futuras

No hay tareas pendientes. Estas son ideas que podrían sumarse:

- Descargar la partida como archivo para continuarla en otro equipo.
- Centrar siempre la cámara en la ficha aunque esté en la orilla del tablero.
- Sonidos opcionales para los dados y los brincos.
