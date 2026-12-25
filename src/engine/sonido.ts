import type { Capa, Plan } from '../horizontes/sonido/motor';
import type { Config, Director, Escena, Lluvia, Toque } from '../horizontes/sonido/director';
import { crearSonido as crear, type Sonando } from '../horizontes/sonido/obra';
import { hz } from '../horizontes/sonido/notas';
import { clamp } from '../lib/math';

/**
 * Tiempo's score, played on the series' engine (made in the browser, no files). Off until asked for.
 *
 * - **The pitch falls with the temperature** (BIBLIA.md): everything is a fifth higher in the first
 *   instants and comes down by steps as the universe cools, until now, where it is in tune with you.
 * - **Your proton is three notes**, D F# A, for its three quarks. Loose in the plasma, they fall in any
 *   order; when it forms they come together. From then on it passes by wherever the journey finds it:
 *   left alone among the nuclei, taking its electron (a fourth note), in the rain, in you. At its end
 *   the three come apart.
 * - **«El universo sonaba».** While the universe is an opaque plasma it rings with its real sound
 *   waves, some fifty octaves up: overtones at the ratios of the acoustic peaks of the microwave
 *   background, falling in pitch as it cools, gone when the light breaks free. (If the universe falls
 *   back, it rings again, rising.)
 * - **The far future empties.** The `silencio` track takes the sound away by degrees; the last light is
 *   the last bell. After it there is nothing, and then you.
 *
 * One scene per moment: a caption by its Spanish name, an era by its id. The third number of a layer
 * is its low-pass (Hz). No held bass: it is felt as a threat.
 */

const PLAN: Plan = {
  sostenidos: {
    calido: [hz('D3'), hz('A3')],
    cuerdas: [hz('D3'), hz('A3')],
    vidrio: [hz('D4'), hz('A4'), hz('D5')],
    brillo: [hz('A5')],
    plasma: [hz('A3')],
  },
  texturas: ['aire', 'radio', 'enjambre', 'burbujas', 'rafaga', 'rumor', 'mar', 'fuego', 'grillos', 'lluvia'],
  golpes: {
    'piano-suave': ['D4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5'].map(hz),
    vibrafono: ['A4', 'D5', 'E5', 'F#5', 'A5', 'D6'].map(hz),
    gota: ['A4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6'].map(hz),
    cristal: ['A5', 'D6', 'E6'].map(hz),
    destello: [hz('D5')],
    chispa: [hz('A5'), hz('D6')],
    golpe: [hz('Bb1')],
    soplo: [hz('G4')],
  },
};

const CFG: Config = {
  plan: PLAN,
  capas: {
    calido: { instr: 'calido', base: 0.45, seco: 0.45, envio: 0.65, deriva: 0.25 },
    cuerdas: { instr: 'cuerdas', base: 0.4, seco: 0.42, envio: 0.72, deriva: 0.25 },
    vidrio: { instr: 'vidrio', base: 0.27, seco: 0.38, envio: 0.72, deriva: 0.2 },
    brillo: { instr: 'brillo', base: 0.17, seco: 0.3, envio: 0.8, deriva: 0.3 },
    radio: { instr: 'radio', base: 0.2, seco: 0.65, envio: 0.35, deriva: 0.4, transpone: false },
    enjambre: { instr: 'enjambre', base: 0.27, seco: 0.38, envio: 0.72, transpone: false },
    burbujas: { instr: 'burbujas', base: 0.28, seco: 0.55, envio: 0.55, deriva: 0.2, transpone: false },
    viento: { instr: 'rafaga', base: 0.36, seco: 0.7, envio: 0.35, deriva: 0.1, transpone: false },
    rumor: { instr: 'rumor', base: 0.16, seco: 0.7, envio: 0.35, deriva: 0.3, transpone: false },
    mar: { instr: 'mar', base: 0.38, seco: 0.7, envio: 0.35, deriva: 0.1, transpone: false },
    fuego: { instr: 'fuego', base: 0.34, seco: 0.7, envio: 0.35, deriva: 0.1, transpone: false },
    grillos: { instr: 'grillos', base: 0.22, seco: 0.55, envio: 0.45, transpone: false },
    lluvia: { instr: 'lluvia', base: 0.4, seco: 0.7, envio: 0.4, transpone: false },
  },
  campana: { instr: 'piano-suave', nivel: 0.12, envio: 0.8, seco: 0.4 },
  tu: { instr: 'vidrio', notas: 'A4 D5', nivel: 0.14 },
  aire: { nivel: 0.11, desde: 260, hasta: 1900 },
};

/** Notes one after another: `paso` seconds apart, starting `tras` seconds after the moment does. */
const frase = (notas: string, o: { paso?: number; tras?: number; nivel?: number; pan?: number; instr?: string } = {}): Toque[] =>
  notas.split(' ').map((nota, i) => ({
    instr: o.instr ?? 'piano-suave',
    nota,
    nivel: (o.nivel ?? 0.13) * (1 - 0.06 * i),
    pan: o.pan ?? 0,
    envio: 0.8,
    seco: 0.45,
    tras: (o.tras ?? 0.8) + i * (o.paso ?? 0.6),
  }));
const gotas = (notas: string, ritmo: number, nivel = 0.04, arpegio = false): Lluvia => ({ instr: 'gota', notas, ritmo, nivel, arpegio });
const vibra = (notas: string, ritmo: number, nivel = 0.035, arpegio = false): Lluvia => ({ instr: 'vibrafono', notas, ritmo, nivel, arpegio });
const chispas = (ritmo: number, nivel = 0.035): Lluvia => ({ instr: 'chispa', notas: 'A5 D6', ritmo, nivel, envio: 0.65 });
const destello = (nivel: number, tras = 0): Toque => ({ instr: 'destello', nota: 'D5', nivel, envio: 0.85, tras });
const soplo = (nivel: number, tras = 0): Toque => ({ instr: 'soplo', nota: 'G4', nivel, envio: 0.6, tras });
const golpe = (nivel: number, tras = 0): Toque => ({ instr: 'golpe', nota: 'Bb1', nivel, envio: 0.5, tras });
/** Your proton. */
const TRES = 'D5 F#5 A5';

const ESCENAS: Record<string, Escena> = {
  // ---- the opening: you, and something older
  Llegaste: { capas: { calido: ['D3 A3', 0.24, 1200] }, tu: true, fundido: 3 },
  'Más viejo que tú': { capas: { calido: ['D3 A3', 0.32, 1600], vidrio: ['A4', 0.15] }, tu: true, llegada: frase(TRES, { tras: 1.6 }), fundido: 4 },
  'Hacia atrás': { capas: { cuerdas: ['D3 A3 F#4', 0.45], calido: ['D3 A3 E4', 0.44, 2800], brillo: ['A5', 0.25] }, lluvia: vibra('A5 F#5 D5', 0.4, 0.04, true), fundido: 5 },
  // before time: almost nothing
  antes: { capas: { vidrio: ['D4', 0.14], brillo: ['A5', 0.1] }, fundido: 6 },
  planck: { capas: { burbujas: ['', 0.4, 2400], vidrio: ['D4 A4', 0.3], enjambre: ['', 0.25] }, campana: 'A4', fundido: 4 },
  inflacion: { capas: { cuerdas: ['D3 A3 E4', 0.5], vidrio: ['A4 E5', 0.35], brillo: ['A5', 0.3] }, llegada: soplo(0.28), fundido: 2 },
  'Las semillas': { capas: { vidrio: ['D4 A4 E5', 0.4], brillo: ['A5', 0.25] }, lluvia: gotas('A5 D6 E5', 0.8, 0.035), fundido: 5 },
  'El universo se enciende': { capas: { fuego: ['', 0.5, 3200], calido: ['D3 A3 F#4', 0.46, 3200], cuerdas: ['D3 A3', 0.4], brillo: ['A5', 0.3] }, llegada: destello(0.24), fundido: 2 },
  // everything at the speed of light, nothing with weight
  'Nada pesa': { capas: { vidrio: ['A4 E5', 0.4], brillo: ['A5 E6', 0.35], enjambre: ['', 0.4], fuego: ['', 0.2, 2600] }, lluvia: chispas(5), fundido: 4 },
  'El Higgs se enciende': { capas: { calido: ['D3 A3 F#4', 0.5, 2600], cuerdas: ['D3 A3 F#4', 0.42], enjambre: ['', 0.25], fuego: ['', 0.15, 2000] }, llegada: [golpe(0.22), ...frase('D4', { tras: 0.1, nivel: 0.14 })], fundido: 3 },

  // ---- your proton
  // its pieces, loose
  quarks: { capas: { fuego: ['', 0.35, 2800], enjambre: ['', 0.4], calido: ['D3 A3', 0.36, 2400] }, lluvia: gotas(TRES, 5, 0.05), fundido: 4 },
  'Ahí está': { capas: { calido: ['D3 A3 F#4', 0.46, 2600], cuerdas: ['D3 A3', 0.36], fuego: ['', 0.14, 2000] }, fundido: 3 },
  // flashes, two by two
  aniquilacion: { capas: { fuego: ['', 0.3, 3000], calido: ['B2 F#3 D4', 0.4, 2200] }, lluvia: [chispas(9, 0.045), { instr: 'destello', notas: 'D5', ritmo: 0.35, nivel: 0.07, envio: 0.85 }], fundido: 3 },
  'Los electrones también': { capas: { fuego: ['', 0.2, 2400], calido: ['B2 F#3 D4', 0.4, 2000], vidrio: ['F#4', 0.2] }, lluvia: chispas(2.5, 0.04), fundido: 5 },
  nucleos: { capas: { calido: ['G3 D4 B4', 0.45, 2300], fuego: ['', 0.2, 1700], cuerdas: ['G3 D4', 0.32] }, lluvia: vibra('D5 A5', 0.8, 0.035, true), campana: 'B4', fundido: 4 },
  // the others joined; yours is alone
  'Un cuarto de helio': { capas: { calido: ['G3 D4', 0.4, 2000], cuerdas: ['G3 D4 B4', 0.36] }, llegada: frase(TRES, { tras: 2.4, nivel: 0.12 }), fundido: 5 },
  // the plasma itself is what sounds here (the hook below)
  'El universo sonaba': { capas: { calido: ['D3 A3', 0.2, 1100] }, fundido: 5 },
  'Se hace la luz': { capas: { calido: ['D3 A3 F#4', 0.48, 3000], cuerdas: ['D3 A3 F#4', 0.45], brillo: ['A5 E6', 0.4] }, llegada: frase(TRES, { tras: 1, nivel: 0.12 }), fundido: 4 },
  'El universo deja de brillar': { capas: { calido: ['B2 F#3 D4', 0.4, 1500], cuerdas: ['B2 F#3', 0.32, 1600] }, fundido: 7 },

  // ---- the dark, and the light
  gas: { capas: { viento: ['', 0.16, 700], calido: ['B2 F#3', 0.3, 1100] }, fundido: 6 },
  'La edad oscura': { capas: { viento: ['', 0.12, 500], calido: ['B2 F#3', 0.2, 800] }, fundido: 6 },
  'La primera estrella': { capas: { fuego: ['', 0.3, 2800], cuerdas: ['D3 A3 F#4', 0.46], calido: ['D3 A3', 0.4, 2800], brillo: ['A5', 0.35] }, llegada: destello(0.2), campana: 'D5', fundido: 3 },
  // it bursts, and leaves the heavy atoms
  'Muere joven': { capas: { fuego: ['', 0.3, 2000], calido: ['D3 A3', 0.34, 1700] }, lluvia: gotas('A5 D6 E5 F#5', 2.2, 0.04), fundido: 3 },
  'El amanecer': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.52], calido: ['D3 A3 E4', 0.46, 3200], brillo: ['A5 D6', 0.4] }, lluvia: vibra('D5 F#5 A5 D6', 0.9, 0.04), fundido: 4 },
  'Más temprano de lo esperado': { capas: { cuerdas: ['G3 D4 B4', 0.46], calido: ['G3 D4', 0.42, 2800], brillo: ['B5', 0.3], burbujas: ['', 0.15, 1300] }, campana: 'B4', lluvia: vibra('B5 D6 A5', 0.6), fundido: 5 },
  'Un cuásar': { capas: { fuego: ['', 0.42, 3000], cuerdas: ['B2 F#3 D4', 0.46], brillo: ['F#5', 0.3] }, llegada: destello(0.16), fundido: 4 },
  // the shadow in the middle
  'El borde': { capas: { cuerdas: ['B2 F#3 C#4', 0.4, 1500], rumor: ['', 0.4], fuego: ['', 0.16, 1200] }, fundido: 5 },
  Chorros: { capas: { viento: ['', 0.45, 2400], fuego: ['', 0.32, 2800], cuerdas: ['B2 F#3 D4', 0.42] }, llegada: soplo(0.28), fundido: 2 },
  'via-lactea': { capas: { cuerdas: ['D3 A3 F#4', 0.48], calido: ['D3 A3 E4', 0.44, 2800], brillo: ['A5', 0.3], enjambre: ['', 0.25] }, llegada: frase(TRES, { tras: 2.4, nivel: 0.11 }), fundido: 5 },
  // the bubbles of clear space meet
  'Las burbujas se tocan': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.5], calido: ['G3 D4', 0.44, 3000], burbujas: ['', 0.22, 1500], brillo: ['A5', 0.32] }, lluvia: vibra('D5 A5 E5 D6', 0.8, 0.035), fundido: 5 },
  // two dead stars, faster and faster (the notes that climb are on their beats, below)
  'El oro': { capas: { rumor: ['', 0.3], cuerdas: ['B2 F#3 D4', 0.4, 1500], calido: ['B2 F#3', 0.3, 1200] }, fundido: 5 },
  'El espacio tiembla': { capas: { rumor: ['', 0.5], cuerdas: ['G3 D4 B4', 0.4], vidrio: ['D4 A4', 0.3], brillo: ['B5', 0.2] }, lluvia: chispas(1.4, 0.03), fundido: 4 },
  'La expansión acelera': { capas: { viento: ['', 0.24, 1500], cuerdas: ['A3 E4', 0.42], brillo: ['E6', 0.25] }, fundido: 5 },

  // ---- the Sun, the Earth
  'Nace el Sol': { capas: { viento: ['', 0.24, 1000], calido: ['G3 D4', 0.4, 1700], vidrio: ['B4', 0.16] }, llegada: frase(TRES, { tras: 2.6, nivel: 0.1 }), fundido: 6 },
  'Restos de estrellas muertas': { capas: { viento: ['', 0.2, 1100], calido: ['G3 D4 B4', 0.42, 2000] }, lluvia: gotas('B5 D6 A5', 1.2, 0.035), campana: 'B4', fundido: 5 },
  'Se enciende el Sol': { capas: { fuego: ['', 0.36, 2600], calido: ['D3 A3 F#4', 0.5, 3000], cuerdas: ['D3 A3 F#4', 0.46], brillo: ['A5', 0.3] }, llegada: destello(0.2), campana: 'F#4', fundido: 3 },
  'Polvo, piedras, planetas': { capas: { rumor: ['', 0.4], calido: ['G3 D4', 0.38, 1800] }, lluvia: [{ instr: 'golpe', notas: 'Bb1', ritmo: 0.5, nivel: 0.08, envio: 0.6 }, chispas(2.5)], llegada: frase(TRES, { tras: 3, nivel: 0.1 }), fundido: 4 },
  'La Tierra, al rojo': { capas: { fuego: ['', 0.5, 2000], calido: ['B2 F#3 D4', 0.42, 1800], burbujas: ['', 0.25, 800] }, fundido: 4 },
  Tea: { capas: { viento: ['', 0.24, 900], cuerdas: ['B2 F#3 C#4', 0.4, 1700], fuego: ['', 0.24, 1600] }, fundido: 4 },
  'Nace la Luna': { capas: { calido: ['D3 A3 E4', 0.42, 2200], vidrio: ['A4 E5', 0.35], cuerdas: ['D3 A3', 0.3] }, campana: 'E5', fundido: 5 },
  // your proton comes down with the rain
  Llueve: { capas: { lluvia: ['', 0.7, 5000], mar: ['', 0.3, 1800], calido: ['D3 A3 F#4', 0.42, 2200] }, fundido: 5 },
  // ---- now
  'Hacia ahora': { capas: { mar: ['', 0.25, 2200], cuerdas: ['D3 A3 F#4', 0.46], calido: ['D3 A3 E4', 0.44, 2800], grillos: ['', 0.2, 4500] }, lluvia: gotas('D5 E5 F#5 A5 B5 D6', 2, 0.04), fundido: 5 },
  // ice nearly everywhere: nearly nothing
  'Bola de nieve': { capas: { viento: ['', 0.10, 600], vidrio: ['D5', 0.07] }, fundido: 6 },
  // the theme comes nearer each time
  'Un solo continente': { capas: { mar: ['', 0.28, 2000], cuerdas: ['D3 A3 F#4', 0.44], calido: ['D3 A3', 0.44, 2600] }, llegada: frase(TRES, { tras: 1.6, nivel: 0.11, paso: 0.9 }), fundido: 5 },
  'Las últimas luces': { capas: { mar: ['', 0.16, 1800], cuerdas: ['D3 A3 F#4 E5', 0.46], calido: ['D3 A3 F#4', 0.46, 2600], grillos: ['', 0.24, 4500] }, lluvia: gotas(TRES, 1.4, 0.035, true), llegada: frase(TRES, { tras: 1.2, nivel: 0.14, paso: 0.75 }), fundido: 5 },
  'Este protón está en ti': { capas: { calido: ['D3 A3 F#4', 0.4, 2000], cuerdas: ['D3 A3', 0.3] }, tu: true, llegada: frase(TRES, { tras: 1.4, nivel: 0.15, paso: 0.8 }), fundido: 4 },
  'Y el tiempo sigue': { capas: { calido: ['D3 A3 E4', 0.36, 1700], vidrio: ['A4', 0.2] }, tu: true, fundido: 5 },

  // ---- what comes
  'El Sol se apaga': { capas: { fuego: ['', 0.22, 2000], calido: ['D3 A3 F#4', 0.42, 2100], cuerdas: ['D3 A3', 0.32] }, fundido: 6 },
  'La Tierra pierde sus océanos': { capas: { mar: ['', 0.3, 1000], fuego: ['', 0.24, 1800], calido: ['B2 F#3 D4', 0.42, 1900] }, llegada: frase('D5 F#5 A5', { tras: 3, nivel: 0.1 }), fundido: 5 },
  'Gigante roja': { capas: { fuego: ['', 0.5, 1900], cuerdas: ['B2 F#3 D4', 0.46], calido: ['B2 F#3', 0.38, 1700] }, fundido: 4 },
  'Nebulosa planetaria': { capas: { vidrio: ['D4 A4 E5', 0.42], cuerdas: ['D3 A3 F#4', 0.42], brillo: ['A5 E6', 0.35] }, llegada: soplo(0.18), lluvia: vibra('A5 D6 E5', 0.5), fundido: 5 },
  'Andrómeda se acerca': { capas: { cuerdas: ['G3 D4 B4', 0.5], calido: ['G3 D4 A4', 0.44, 2800], brillo: ['B5', 0.3], enjambre: ['', 0.25] }, campana: 'D5', fundido: 6 },
  // the stars pass by each other; the galaxies do not
  'El choque': { capas: { cuerdas: ['B2 F#3 D4 A4', 0.55], calido: ['B2 F#3 D4', 0.44, 2400], enjambre: ['', 0.4], viento: ['', 0.2, 1200] }, lluvia: chispas(3), fundido: 4 },
  'Una sola galaxia': { capas: { cuerdas: ['D3 A3 F#4', 0.48], calido: ['D3 A3', 0.42, 2400], brillo: ['A5', 0.25] }, campana: 'A4', fundido: 6 },
  'Un cielo con una sola galaxia': { capas: { calido: ['B2 F#3', 0.34, 1400], cuerdas: ['B2 F#3 D4', 0.32, 1700] }, fundido: 6 },
  'La última estrella': { capas: { fuego: ['', 0.1, 900], calido: ['B2 F#3 D4', 0.34, 1300] }, lluvia: gotas('D5', 0.12, 0.04), fundido: 6 },

  // ---- the cold: the sound empties
  degenerada: { capas: { viento: ['', 0.3, 700], calido: ['D3 A3', 0.34, 1100] }, fundido: 6 },
  'Un fuego raro': { capas: { viento: ['', 0.25, 700], fuego: ['', 0.3, 1800], calido: ['D3 A3 F#4', 0.4, 1800] }, llegada: destello(0.2), fundido: 2 },
  'Todo cae al centro': { capas: { viento: ['', 0.3, 600], cuerdas: ['B2 F#3', 0.4, 1200], rumor: ['', 0.4] }, fundido: 6 },
  protones: { capas: { vidrio: ['A4', 0.35], calido: ['D3 A3', 0.34, 1200] }, llegada: frase(TRES, { nivel: 0.2 }), fundido: 5 },
  // the three come apart
  Adiós: { capas: { vidrio: ['A4', 0.25], calido: ['D3 A3', 0.3, 1000] }, fundido: 6 },
  'ultima-luz': { capas: { viento: ['', 0.3, 500], calido: ['D3 A3', 0.4, 900] }, fundido: 6 },
  'La última luz': { capas: { calido: ['D3 A3', 0.45, 1000], brillo: ['A5', 0.3] }, fundido: 6 },
  oscuridad: { silencio: true, fundido: 6 },
  despues: { silencio: true, fundido: 4 },
  // the whole piece again, in a few seconds; and the ring it might make
  'Después del tiempo': { capas: { vidrio: ['D4 A4', 0.3], calido: ['D3 A3', 0.3, 2000], brillo: ['A5', 0.25] }, lluvia: [vibra('A5 F#5 D5 A4 E5 D6', 5.5, 0.045, true), gotas('A4 D5 F#5 A5 D6', 3, 0.035, true)], fundido: 2 },
  'Quizá otra vez': { capas: { vidrio: ['D4 A4 E5', 0.26], calido: ['D3 A3', 0.3, 1500] }, lluvia: gotas('D5 A5', 0.35, 0.03), fundido: 6 },
  'Este instante': { capas: { calido: ['D3 A3', 0.28, 1300] }, tu: true, llegada: frase('A4 D5', { tras: 2, nivel: 0.12, paso: 1 }), fundido: 4 },

  // ---- the other endings
  // the great rip: each thing let go
  'Faltan 60 millones de años': { capas: { viento: ['', 0.35, 1400], cuerdas: ['B2 F#3 C#4', 0.48], enjambre: ['', 0.35] }, fundido: 4 },
  'Faltan tres meses': { capas: { viento: ['', 0.42, 1700], cuerdas: ['B2 F#3 C#4', 0.44], fuego: ['', 0.16, 1500] }, lluvia: gotas('F#5 D5 B5', 0.7, 0.04), fundido: 3 },
  'Faltan treinta minutos': { capas: { viento: ['', 0.48, 2000], fuego: ['', 0.4, 2200], rumor: ['', 0.4] }, fundido: 3 },
  'Faltan 10⁻¹⁹ segundos': { capas: { viento: ['', 0.5, 2600], vidrio: ['A4 E5', 0.3] }, fundido: 2 },
  // the great crunch: the sky lights up, and the plasma rings again
  'Todo vuelve a caer': { capas: { cuerdas: ['D3 A3 F#4 E5', 0.5], calido: ['D3 A3', 0.42, 2600], brillo: ['A5', 0.35], viento: ['', 0.2, 1500] }, campana: 'E5', fundido: 5 },
  'De vuelta a la niebla': { capas: { fuego: ['', 0.45, 3000], cuerdas: ['D3 A3 F#4', 0.45], calido: ['D3 A3', 0.4, 2800] }, fundido: 4 },
  // the vacuum decays: calm, and then not even that
  vacio: { capas: { cuerdas: ['D3 A3 F#4', 0.42], calido: ['D3 A3', 0.4, 2200], brillo: ['A5', 0.25] }, campana: 'A4', fundido: 5 },
  'Sin aviso': { capas: { calido: ['D3 A3', 0.3, 1500], brillo: ['A5', 0.15] }, lluvia: gotas('A5 D6', 0.4, 0.03), fundido: 6 },
};

/** One note, now. */
const nota = (n: string, nivel: number, pan = 0, instr = 'piano-suave'): Toque => ({ instr, nota: n, nivel, pan, envio: 0.8, seco: 0.45 });
/** What happens inside a moment, by beats after it begins (from each era's choreography). */
const A_COMPAS: Record<string, [beat: number, Toque[]][]> = {
  // two dead stars going round: the real sound of it climbs, faster and faster, and is cut
  'El oro': [
    [0.46, [nota('A4', 0.035, 0.50, 'gota')]],
    [0.90, [nota('D5', 0.036, -0.48, 'gota')]],
    [1.33, [nota('A4', 0.037, 0.45, 'gota')]],
    [1.75, [nota('D5', 0.039, -0.43, 'gota')]],
    [2.15, [nota('E5', 0.041, 0.40, 'gota')]],
    [2.54, [nota('D5', 0.044, -0.38, 'gota')]],
    [2.91, [nota('E5', 0.046, 0.36, 'gota')]],
    [3.27, [nota('F#5', 0.049, -0.33, 'gota')]],
    [3.61, [nota('E5', 0.053, 0.31, 'gota')]],
    [3.93, [nota('F#5', 0.056, -0.29, 'gota')]],
    [4.24, [nota('A5', 0.060, 0.26, 'gota')]],
    [4.53, [nota('F#5', 0.063, -0.24, 'gota')]],
    [4.80, [nota('A5', 0.067, 0.21, 'gota')]],
    [5.05, [nota('B5', 0.072, -0.19, 'gota')]],
    [5.28, [nota('A5', 0.076, 0.17, 'gota')]],
    [5.48, [nota('B5', 0.080, -0.14, 'gota')]],
    [5.67, [nota('D6', 0.085, 0.12, 'gota')]],
    [5.83, [nota('B5', 0.090, -0.10, 'gota')]],
    [5.96, [nota('D6', 0.095, 0.07, 'gota')]],
    [6.05, [nota('D6', 0.100, -0.05, 'gota')]],
    [6.10, [nota('D6', 0.105, 0.02, 'gota')]],
    [6.16, [golpe(0.3), destello(0.22)]],
  ],
  // the three, caught
  'Ahí está': [
    [1.6, [nota('A5', 0.13, 0.5)]],
    [2.3, [nota('D5', 0.13, -0.5)]],
    [3.0, [nota('F#5', 0.13)]],
    [4.5, [nota('D5', 0.1, -0.1), nota('F#5', 0.1), nota('A5', 0.1, 0.1)]],
  ],
  // the electron
  'Se hace la luz': [[2.4, [nota('E6', 0.05, 0.2, 'cristal'), destello(0.16)]]],
  'Muere joven': [[0.3, [golpe(0.26), destello(0.22)]]],
  Tea: [[2.85, [golpe(0.32), destello(0.2)]]],
  Llueve: [
    [3.0, [nota('A5', 0.13)]],
    [3.4, [nota('F#5', 0.12)]],
    [3.8, [nota('D5', 0.12)]],
  ],
  // the three come apart
  Adiós: [
    [0.8, [nota('A5', 0.24, 0.3)]],
    [2.4, [nota('F#5', 0.22, -0.5)]],
    [4.0, [nota('D5', 0.2, 0.7)]],
  ],
  // the last bell: low and long
  'La última luz': [[7.8, [{ instr: 'piano-suave', nota: 'D4', nivel: 0.5, envio: 0.95, seco: 0.4 }]]],
  'Faltan treinta minutos': [
    [0.7, [golpe(0.3)]],
    [1.9, [golpe(0.22)]],
  ],
  'Faltan 10⁻¹⁹ segundos': [
    [0.9, [nota('D5', 0.14, -0.8)]],
    [1.7, [nota('F#5', 0.14, 0.8)]],
    [2.5, [nota('A5', 0.14)]],
  ],
};

/** What the page tells the sound each frame, besides the moment and the pace. */
export interface SonandoTiempo extends Sonando {
  /** Beats since the moment began (what happens inside it is struck on its beat). */
  desde: number;
  /** The temperature of the universe (log10 K). */
  logT: number;
  /** Orders of magnitude per second (of time and of size). */
  velocidad: number;
  /** How much the universe is a ringing plasma (0..1), and its waves' phase. */
  plasma: number;
  onda: number;
  /** The far future's silence (0..1). */
  vacio: number;
}

/**
 * Strikes what a moment shows on the beat it shows it, however fast the hand goes: when the journey
 * crosses it, going forward.
 */
const alCompas = (d: Director) => {
  let escena: string | null = null;
  let antes = 0;
  return (s: SonandoTiempo) => {
    if (s.escena !== escena) antes = 0;
    escena = s.escena;
    if (s.ritmo > 0.02 && !s.salto)
      for (const [b, toques] of A_COMPAS[escena ?? ''] ?? [])
        if (antes < b && s.desde >= b) for (const q of toques) d.toque(q.instr, q.nota, q.nivel, { pan: q.pan, envio: q.envio, seco: q.seco });
    antes = s.desde;
  };
};

/** The step the score is transposed by (semitones), by the temperature: down to now's in fifths and fourths. */
const paso = (logT: number) => (logT > 25 ? 7 : logT > 11 ? 5 : logT > 6 ? 2 : 0);

/** The plasma's fundamental (Hz): its waves stretch as it cools. */
const raizPlasma = (logT: number) => clamp(118 * Math.pow(2, (logT - 3.47) * 0.19), 118, 700);

export const crearSonido = () =>
  crear<SonandoTiempo>(CFG, ESCENAS, {
    nivel: 1.1,
    gancho: (m, d) => {
      const plasma: Capa = m.capa('plasma', { seco: 0.5, envio: 0.6, filtro: 2400, deriva: 0.2 });
      plasma.acorde([hz('A3')], 0.01);
      const compas = alCompas(d);
      return (s) => {
        compas(s);
        // The far future empties by degrees, but its last bell is heard; and the silence ends with you.
        const v = clamp(s.vacio, 0, s.escena === 'La última luz' ? 0.7 : 1);
        const vacio = s.escena === 'Este instante' ? 0 : v < 0.7 ? v * 0.7 : 0.49 + (v - 0.7) * 1.7;
        const respira = 0.78 + 0.22 * Math.sin(s.onda * 2.2);
        plasma.transponer(raizPlasma(s.logT) / hz('A3'), 0.3);
        plasma.nivel(0.34 * clamp(s.plasma, 0, 1) * respira * (1 - vacio), 0.2);
        return { tono: Math.pow(2, paso(s.logT) / 12), silencio: vacio, viento: clamp(Math.abs(s.velocidad) / 6, 0, 1) };
      };
    },
  });
