import * as THREE from 'three';
import { hilos, medio, mix, pista, puntos, ss, u1, U, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';
import { crearSuelo, X } from './espuma';

/**
 * Before time (GUION 5): guesses, drawn in dots, that never finish forming; nobody leaves a thread.
 * Then one of them moves, and falls into the first instant (6): a foam that boils.
 */
const B = { uTa: u1(), uBu: u1(), uOtro: u1(), uA1: u1(), uCu: u1(), uCuA: u1(), uPri: { value: new THREE.Vector4() }, uPriA: u1() };
const uB = B as unknown as Uni;
let bur: Pieza, otro: Pieza, primero: Pieza, cuerdas: Pieza, suelo: ReturnType<typeof crearSuelo>, m: ReturnType<typeof medio>, todas: Pieza[] = [];
const p = new THREE.Vector3(), q = new THREE.Vector3();
const VUELO = pista([[17, -9], [20, -7.6], [26, -2], [34, 7], [40, 11]]);
export const PLANCK = pista([[20, -43.3], [40, -36.2]]);
/** Where the wrinkle that will grow is. */
export const RIZO = new THREE.Vector2(0.6, -14.5);

/** How many times space has doubled (from the wrinkle that begins to grow to the end of the pull). */
const DOBLA = pista([[34, 0], [37, 0.5], [40, 3.2], [43, 13], [48, 34], [53, 47.5], [57, 51.6], [60, 52]]);
/** The ground under both acts, by the second of the first. */
export function sueloEn(t: number, amb: number) {
  const d = DOBLA(t)[0];
  X.uHierve.value = amb * 0.9; X.uAncla.value.copy(RIZO); X.uDobla.value = d; X.uZoom.value = 2 ** Math.min(d, 5); X.uMorf.value = ss(37, 41.5, t);
  X.uRug.value = 1 - ss(52, 59, t); X.uSemK.value = ss(51.5, 60, t); X.uFrio.value = ss(52, 60, t); X.uFuego.value = ss(70, 80.5, t);
}

export const antes: Acto = {
  id: 'antes', dura: 40,
  voces: [[2, 17.5, 'Antes del tiempo', 'Aquí se acaba lo que sabemos. Antes, quizá otro universo. Quizá nada.'], [21.5, 38, 'La época de Planck', 'El primer instante que se puede nombrar. Nadie sabe cómo es: quizá el espacio burbujea y todo son cuerdas que vibran.']],
  eras: [[0, 'Antes del tiempo', 'antes', 'E'], [20, 'Época de Planck', 'I', 'E']],
  hora: (t) => (t < 19 ? [4, 0] : [0, PLANCK(t)[0]]),
  escena: (t) => (t < 19 ? 'antes' : 'planck'),
  crear(c) {
    // Bubbles that show themselves and go: each surface is full of holes that never close.
    bur = puntos(Math.floor(110000 * c.q), `uniform float uTa, uBu; void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
      int b = id % 11; vec4 h = h4(id + 3), g = h4(b * 31 + 11), g2 = h4(b * 57 + 401); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz);
      vec3 ce = vec3((g.x - 0.5) * 15.0, (g.y - 0.5) * 8.0, -3.0 - 11.0 * g.z); float ph = uTa * (0.07 + 0.05 * g2.x) + g.w, vi = fract(ph), R = (1.0 + 2.6 * g2.y) * (0.45 + 0.75 * vi);
      float on = sin(n.x * 3.1 + uTa * 0.4 + g.x * 9.0) * sin(n.y * 2.7 - uTa * 0.33) + 0.6 * sin(n.z * 5.3 + n.x * 4.0 + uTa * 0.5); p = ce + n * R * (1.0 + 0.10 * on + 0.03 * sin(n.y * 11.0 + uTa));
      vec3 v = normalize(uCam - p); float fr = pow(1.0 - abs(dot(n, v)), 2.6), ag = ss(-0.15, 0.75, on + 0.7 * sin(n.y * 2.0 + n.z * 3.0 + g.y * 20.0 + uTa * 0.21)); c = mix(vec3(0.30, 0.42, 1.0), vec3(0.80, 0.42, 0.95), g2.z); c = mix(c, vec3(1.0, 0.76, 0.55), pow(h.z, 9.0)); s = 0.014 + 0.012 * h.w;
      a = uBu * (0.05 + 1.25 * fr) * ag * ss(0.0, 0.25, vi) * ss(1.0, 0.72, vi) * (0.4 + 0.6 * h.z) * 0.9; }`, uB, 7);
    // Perhaps another universe, that shrank until it could no more.
    otro = puntos(Math.floor(70000 * c.q), `uniform float uTa, uOtro; void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id + 77003), g = h4(id + 9001); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz); float T = uTa - 11.6, k = sqrt(T * T + 0.09) / 5.0, r = pow(h.z, 0.42) * 6.4;
      vec3 q = n * r; q += 0.9 * sin(q.yzx * 1.4 + 2.0) + 0.45 * sin(q.zxy * 3.1); p = vec3(1.6, 0.4, -9.0) + giro(q, vec3(0.2, 0.96, 0.18), 1.3 / (0.35 + k * k)) * pow(k, 0.72); float ca = exp(-k * 3.0);
      c = mix(T < 0.0 ? vec3(1.0, 0.50, 0.28) : vec3(0.36, 0.58, 1.0), vec3(1.0, 0.9, 0.78), ca); float hu = ss(0.2, 0.9, 0.5 + 0.5 * sin(q.x * 1.7 + 1.0) * sin(q.y * 1.9) + 0.4 * sin(q.z * 2.3)); s = 0.016 + 0.05 * pow(g.x, 12.0); a = uOtro * (0.16 + 0.30 * hu + 0.20 * ca) * (0.35 + 0.65 * g.y) * 0.9; }`, uB, 7);
    // The first that moves, and the first thread.
    primero = hilos(3, 60, `uniform vec4 uPri; uniform float uPriA; void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { float l = uPri.w * k; p = uPri.xyz + vec3(-0.5 * l * l + 0.10 * sin(l * 5.0), 0.75 * l + 0.10 * sin(l * 4.0 + 1.0), -1.3 * l); c = mix(vec3(0.9, 0.95, 1.0), vec3(0.30, 0.50, 1.0), float(id) * 0.5); s = id == 0 ? 0.004 : id == 1 ? 0.013 : 0.06; a = uPriA * (id == 0 ? 1.2 : id == 1 ? 0.4 : 0.05) * pow(1.0 - k, 1.2); }`, uB);
    suelo = crearSuelo(c.movil ? 44 : 64);
    m = medio(c.e, c.movil ? 2.4 : 2, [suelo.mesh]);
    // Strings: closed, taut, each with its own note; they are born and they die.
    cuerdas = hilos(Math.floor(200 * c.q), 72, `uniform float uCu, uCuA; void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      int hal = id & 1; id /= 2; vec4 h = h4(id + 501), g = h4(id + 7501); float per = 1.6 + 2.8 * h.w, fa = uT / per + g.w, vi = fract(fa); vec4 w = h4(id * 97 + int(floor(fa)) * 6151 + 11); vec3 o = vec3(uCam.x + (w.x - 0.5) * 11.0, 0.55 - 1.5 * w.y, uCam.z - 0.8 - 11.0 * w.z * w.z);
      vec3 e1 = normalize(w.xyz - 0.5), e2 = normalize(cross(e1, vec3(0.3, 0.8, 0.52))), e3 = cross(e1, e2); float R = 0.10 + 0.34 * g.x * g.x, f = 6.2832 * k; int mo = 2 + int(g.y * 2.9); float vib = sin(float(mo) * f + g.z * 6.0) * cos(uT * (7.0 + 5.0 * g.z)) ; 
      p = o + (e1 * cos(f) + e2 * sin(f)) * R * (1.0 + 0.13 * vib) + e3 * R * 0.30 * sin(float(mo) * f + 1.0) * cos(uT * 9.0 + h.y * 6.0); c = hal == 1 ? vec3(0.10, 0.34, 1.0) : mix(vec3(0.20, 0.50, 1.0), vec3(0.62, 0.84, 1.0), h.z); s = hal == 1 ? 0.055 : 0.0065; R *= 1.5; float en = sin(3.1416 * vi); a = uCuA * (hal == 1 ? 0.16 : 0.75) * en * en * (0.4 + 1.3 * h.z) * (0.65 + 0.35 * vib); }`, uB, 26);
    return (todas = [bur, otro, primero, { mesh: m.mesh, antes: m.antes, soltar: m.soltar, mirar: (k) => suelo.mirar(k) }, cuerdas]);
  },
  cuadro(t, amb, c) {
    B.uTa.value = t; B.uBu.value = ss(0.3, 4, t) * (1 - 0.75 * ss(6.5, 9.5, t) * (1 - ss(13, 15.5, t))) * (1 - ss(16.5, 19.4, t)); B.uOtro.value = ss(5.5, 9, t) * (1 - ss(14, 18, t)); B.uCuA.value = ss(21, 24, t) * (1 - ss(35, 38, t)) * 1.1;
    sueloEn(t, amb);
    X.uLuzX.value = ss(18, 21.5, t) * 1.15;
    const z = VUELO(t)[0], cae = ss(16.8, 20.5, t);
    // Adrift among the guesses; then down, after the one that moved.
    p.set(0.5 * Math.sin(t * 0.13), mix(0.3 + 0.2 * Math.sin(t * 0.17), 1.55 + 0.12 * Math.sin(amb * 0.4) - 0.25 * ss(22, 30, t), cae), mix(4.2 - 0.12 * t, -z, cae));
    q.set(mix(0.8, 0.5 * Math.sin(t * 0.2), cae), mix(0.2, -0.2, cae), mix(-9, -z - 5.2, cae));
    if (t > 32) q.lerp(new THREE.Vector3(RIZO.x, 0, RIZO.y), ss(32, 40, t));
    // (The foam lies on z going down; the camera flies along -z.)
    c.camara(p, q, mix(44, 58, cae), 0.10 * Math.sin(t * 0.21) * cae);
    const pr = ss(15.5, 20.5, t), l = pr * pr * 3.2, fin = ss(19.8, 21.6, t);
    B.uPri.value.set(mix(0.9, 0.35, pr), mix(0.7, 0.35, pr), mix(-1.5, 3.0, pr * pr), l); B.uPriA.value = ss(15.2, 16.6, t) * (1 - fin);
    U.uEsf.value.set(0, 0, 0, 0);
    ver(todas, [B.uBu.value > 0.004 && bur, B.uOtro.value > 0.004 && otro, B.uPriA.value > 0.004 && primero, t > 17.9 && todas[3], B.uCuA.value > 0.004 && cuerdas]);
    return { expo: 1.15, bloom: mix(0.5, 0.42, cae), radio: 0.7, umbral: 0.12, vineta: 0.5, sombra: 0.5 * ss(20, 22, t) };
  },
};
