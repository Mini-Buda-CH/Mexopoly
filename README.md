# Turista Mexicano

Juego de mesa para el navegador inspirado en el clásico Turista: de 2 a 8 jugadores recorren los estados de México, compran propiedades, construyen casas y hoteles y cobran alquiler hasta que sólo queda uno o se acaba el tiempo.

Todo corre en el navegador de un solo equipo: los jugadores se turnan frente a la misma pantalla.

## Cómo jugar

- **En línea:** abre la página publicada en GitHub Pages.
- **En tu equipo:** descarga el proyecto y abre `index.html` con doble clic. No necesita servidor ni instalación.

Las reglas completas están en [docs/reglas.md](docs/reglas.md).

La partida se guarda sola en el navegador al terminar cada turno. Al volver a abrir el juego aparece **Continuar partida** en la pantalla de inicio; empezar una nueva la reemplaza.

En celular, tocar una casilla acerca el tablero a esa zona y tocarla otra vez muestra su información. **Ver todo** regresa a la vista completa.

### Atajos de teclado

| Tecla | Acción |
| --- | --- |
| D | Lanzar dados |
| C | Comprar |
| S | Subasta |
| B | Construir casa u hotel |
| H | Hipotecar o liberar |
| V | Vender propiedad |
| T | Terminar turno |
| P | Contraer o expandir el panel |
| A | Encender o apagar la animación |
| Espacio | Saltar la animación en curso |
| Esc | Cerrar la ventana |

Sobre el tablero (llega con Tab):

| Tecla | Acción |
| --- | --- |
| Flechas | Moverse a la casilla vecina |
| Inicio | Ir a la Salida |
| Fin | Ir a la casilla del jugador en turno |
| Enter | Ver la información de la casilla |

## Tecnologías

- HTML, CSS y JavaScript sin frameworks ni paso de compilación.
- Fuentes Nunito (títulos) e Inter (texto) incluidas en `assets/fonts`. El juego no hace peticiones externas y funciona sin conexión.

## Estructura

```
index.html              Página del juego
src/
  datos/                Tablero, propiedades, cartas y constantes del reglamento
  features/             Reglas del juego, una por archivo
    partida.js          Estado, turnos y fin del juego
    movimiento.js       Dados, avance y casillas
    economia.js         Pagos, alquiler y quiebra
    compra.js           Compra, subasta y expropiación
    carcel.js           Detenido e Islas Marías
    cartas.js           Cartas y llamadas
    construccion.js     Casas y hoteles
    hipoteca.js         Hipotecas
    venta.js            Venta entre jugadores
  ui/                   Tablero, paneles, controles, ventanas, menús y animación
  styles/               Tokens de diseño y estilos por sección
  main.js               Arranque y atajos de teclado
assets/img/             Logo CH
assets/fonts/           Fuentes Inter y Nunito con su licencia
docs/                   Documentación por fase
```

Los scripts se cargan en orden desde `index.html`: primero los datos, después las reglas y al final la interfaz. No se usan módulos, para que el juego funcione abriendo el archivo directamente.

## Licencia

Código bajo licencia [MIT](LICENSE). El logo de `assets/img/` pertenece a su autor y no se incluye en la licencia. Las fuentes de `assets/fonts/` se distribuyen con la licencia SIL Open Font License incluida junto a ellas.
