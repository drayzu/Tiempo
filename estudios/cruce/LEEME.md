# Prueba del cruce

*24 de diciembre de 2026, rama `estelas`. No toca la obra publicada. Diego la aprobó el mismo día.*

El choque con Andrómeda, el cruce y la entrada a los cuatro finales, en una sola página que nunca recarga.
Se abre con `npm run dev -- --port 5191 --strictPort` en http://localhost:5191/estudios/cruce/index.html

- **La idea:** el tiempo se ve. Cada estrella deja un hilo, más largo mientras más rápido pasa el tiempo; los hilos se vuelven una cuerda y la cuerda se abre en cuatro.
- **El choque es una simulación** (`sim.worker.ts`): 40 960 estrellas sin peso entre dos halos que caen uno sobre otro (Toomre y Toomre, 1972). Las colas de marea no están dibujadas. Los colores (la nuestra azul, Andrómeda dorada) son para distinguirlas.
- **Elegir:** acercar el mouse a un camino cambia el cielo entero; seguir bajando entra. También con clic, flechas, 1 a 4, o el dedo hacia el lado. Sin elegir, lleva el frío. Al terminar, el tiempo retrocede hasta el cruce y ese final queda «visto».
- **Archivos:** `choque.ts` (galaxias), `cuerda.ts` (hilos y ramas), `finales.ts` (los cuatro), `main.ts` (tiempos, cámara, textos, manos). Todo es función de `t` y del final `b`.
- **Textos:** los aprobados en `GUION.md`. Nuevos, solo de interfaz: «Volver al cruce», «visto» y las ayudas de arriba.
- **Probar:** `node tools/cruce.mjs "cap=1600x900" "return await prueba.hoja('tools/capturas/x.jpg', [[66,-1],[66,2]])"`.
- **Veredicto:** «me voló la cabeza» (24 de diciembre). Sigue el guion de la obra entera, `GUION-estelas.md`.
- **Pendiente:** un teléfono de verdad, y oír el sonido con calma (usa la partitura de la obra).
