# Tiempo, el remake: estado (25 de diciembre de 2026)

Rama local `estelas`, sin push. Desde esta noche `index.html` de esta rama abre el remake (`estudios/obra/`), con la tarjeta final de la serie («Continúa en Destino», «Volver al cruce»). La obra publicada sigue en `main`, sin tocar.

## Cómo verla
`npx vite --port 5191` y abrir `http://localhost:5191/`.
- `?en=cruce&t=64`: empezar en un acto y un segundo. `?final=desgarro|colapso|vacio`: con ese final ya elegido.
- `?lang=en`: en inglés. `?lamina=1`: con la lámina abierta.

## Hecho
- Los 79 momentos de `GUION-estelas.md`, en 25 actos (`actos/`), y los cuatro finales.
- Los empalmes entre actos, las fichas de la lámina (`textos.ts`), el inglés y las escenas de sonido nuevas.
- Celular: revisados todos los actos, en imágenes fijas a 390x844.
- En vivo: reproducir, saltar, elegir con mouse, teclado y clic, volver al cruce, empezar de nuevo. La versión compilada carga sus texturas.

- 25 dic: cuatro empalmes que saltaban ahora se funden (`FUNDE` en `main.ts`); README nuevo con portada y siete momentos (`docs/media/`, `tools/readme_media.py`). Todas las pruebas de `tools/pruebas.mjs` pasan.
- 25 dic, fluidez (`estudios/cruce/fluidez.ts`): la nitidez de la película y la cantidad de luces bajan solas si la tarjeta de video no alcanza, y vuelven a subir; antes bajaban para siempre. Con la RTX 2060 (`GPU=fuerte node tools/pruebas.mjs ritmo:1/2`), media de unos 4,5 ms; en la integrada, en vivo, va a la velocidad de la pantalla.
- Sin uso desde entonces, por decidir si se borra: en `docs/media`, `hero-*`, `header-*`, `scroll-*`, `star-*` y `vacuum-*`; en `tools`, `readme_cover.py` y `readme_svg.py`; y unos 35 archivos de la obra anterior en `src/`.

## Falta
- El veredicto de Diego, y su sí para publicar.
- Oír la música: las escenas nuevas (el oro, el temblor, bola de nieve, el cruce, el cierre) no se han escuchado.
- Un teléfono de verdad: rendimiento y dedo en el cruce.
