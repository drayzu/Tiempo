# Prueba: «Ahora» y el cierre

Momentos 48–50 y 78–79 de `GUION-estelas.md`, en una página aparte. La obra publicada no usa nada de esto.

    npm run dev -- --port 5191
    http://localhost:5191/estudios/ahora/index.html

Rueda, dedo o flechas mueven el tiempo; `A` avanza solo; `S` sonido; `C` salta al cierre; `R` empieza de nuevo.
`?t=44` abre en ese segundo; `?hora=2026-12-24T17:00:00Z` simula otra hora (de día se ve distinto).

| Segundos | Momento |
|---|---|
| 0–25 | Las últimas luces: el largo de cada huella es cuánto tiempo cabe en medio segundo |
| 25–48 | Este protón está en ti: todo se detiene; 42–48, nada pasa, a propósito |
| 48–63 | Y el tiempo sigue: los continentes del futuro van punteados (una versión posible) |
| 63–67 | hueco: ahí van el Sol, Andrómeda, el cruce y los finales |
| 67–94 | Después del tiempo: toda la obra en un hilo |
| 94–116 | Este instante |

- `lugar.ts`: dónde estás (por la zona horaria, sin permisos), y el Sol y la Luna de esta hora.
- `ciudades.ts`: ciudades reales (posición y población redondeadas); los barrios y caminos son inventados.
- `tierra.ts`: la Tierra, el cielo, los satélites, el protón. Mapas: Solar System Scope, CC BY 4.0.
- `vida.ts`: el hilo entero. Los finales vistos se leen de `localStorage['tiempo.visto']` (`[1,0,0,0]`); todavía nadie lo escribe.
