# Tiempo, el remake: estado (25 de diciembre de 2026)

Rama local `estelas`, sin push. La obra publicada (`src/`, `index.html`) sigue igual; solo se le agregaron textos en inglés y escenas de sonido.

## Cómo verla
`npx vite --port 5191` y abrir `http://localhost:5191/estudios/obra/index.html`.
- `?en=cruce&t=64`: empezar en un acto y un segundo. `?final=desgarro|colapso|vacio`: con ese final ya elegido.
- `?lang=en`: en inglés. `?lamina=1`: con la lámina abierta.

## Hecho
- Los 79 momentos de `GUION-estelas.md`, en 25 actos (`actos/`), y los cuatro finales.
- Los empalmes entre actos, las fichas de la lámina (`textos.ts`), el inglés y las escenas de sonido nuevas.
- Celular: revisados todos los actos, en imágenes fijas a 390x844.
- En vivo: reproducir, saltar, elegir con mouse, teclado y clic, volver al cruce, empezar de nuevo. La versión compilada carga sus texturas.

## Falta
- El veredicto de Diego, y su sí para publicar.
- Oír la música: las escenas nuevas (el oro, el temblor, bola de nieve, el cruce, el cierre) no se han escuchado.
- Un teléfono de verdad: rendimiento y dedo en el cruce.
- Al publicar: llevar esta página a `index.html` y quitar «en pruebas» del título.
