import * as THREE from 'three';
import { hilos, medio, mix, pista, puntos, ss, u1, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';
import { crearSuelo, X } from './espuma';
import { PLANCK, RIZO, sueloEn } from './antes';

/**
 * Inflation (GUION 7–9): the wrinkle that was in front of you stretches until it does not fit in
 * anything; what you had beside you leaves in a straight line. Then quiet: the relief from which the
 * galaxies will come. And it catches fire.
 */
const I = { uFuga: u1(), uFA: u1(), uChi: u1(), uBrA: u1() };
const uI = { ...I, ...X } as unknown as Uni;
let suelo: ReturnType<typeof crearSuelo>, m: ReturnType<typeof medio>, fuga: Pieza, chispas: Pieza, todas: Pieza[] = [];
const p = new THREE.Vector3(), q = new THREE.Vector3();
const FUGA = pista([[-2, 0], [0, 0.4], [3, 6.5], [8, 21], [13, 32], [17, 35.4], [20, 35.8]]);
const LT = pista([[0, -36.2], [14, -32.2], [18, -32], [30, -31.8], [40, -31.2]]);
void PLANCK;

export const inflacion: Acto = {
  id: 'inflacion', dura: 40,
  voces: [[1.5, 16, 'Inflación', 'En una fracción de instante, el espacio se estira de golpe. Todo lo que hoy ves cabía en algo más pequeño que un protón.'], [18.5, 29, 'Las semillas', 'Unas arrugas diminutas quedan estiradas y quietas. De ellas saldrán las galaxias, también la tuya.'], [30.5, 38.8, 'El universo se enciende', 'La inflación se acaba y su energía se vuelve fuego.']],
  eras: [[0, 'Inflación', 'I', 'T'], [30, 'El fuego', 'I', 'T']],
  hora: (t) => [0, LT(t)[0]],
  escena: (t) => (t < 18 ? 'inflacion' : t < 30 ? 'Las semillas' : 'El universo se enciende'),
  crear(c) {
    suelo = crearSuelo(c.movil ? 44 : 60);
    m = medio(c.e, c.movil ? 2.4 : 2, [suelo.mesh]);
    // What was beside you: space carries it away, straight, always faster, until you cannot see it.
    fuga = hilos(Math.floor(720 * c.q), 12, `uniform float uFuga, uFA; uniform vec2 uAncla; void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id + 41), g = h4(id + 8041); float per = 6.0, fa = uFuga / per + g.x, e = fract(fa) * per; vec4 w = h4(id * 131 + int(floor(fa)) * 4391 + 7); float f = w.y * 6.2832, r = 0.22 * exp2(e * 1.05 - k * (0.02 + 0.34 * uFA)) * (0.5 + w.z); bool cielo = id % 7 == 0;
      p = vec3(uAncla.x, 0.10 + 0.20 * w.x, uAncla.y) + vec3(cos(f), 0.0, sin(f)) * r; if (cielo) p.y += r * (0.15 + 0.8 * w.x); p.y += 0.05 * r; 
      c = mix(vec3(0.60, 0.86, 1.0), vec3(0.45, 0.24, 1.0), ss(1.0, 3.6, e)); c = mix(c, vec3(0.9, 0.08, 0.16), ss(3.6, 5.4, e)); float m = pow(g.y, 5.0); s = 0.004 + 0.010 * m + 0.0010 * r; a = uFA * ss(0.0, 0.9, e) * ss(per, 4.2, e) * (0.10 + 1.6 * m) * pow(1.0 - k, 1.6) * 0.8; }`, uI, 5);
    // The first light: sparks over the valleys.
    chispas = puntos(Math.floor(26000 * c.q), `uniform float uChi, uFuego; uniform vec2 uAncla; void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id + 91), g = h4(id + 5091); float per = 1.4 + 2.2 * h.w, v = fract(uT / per + g.w); p = vec3(uCam.x + (h.x - 0.5) * 26.0, 0.0, uCam.z - 1.0 - 24.0 * h.y); p.y = 0.1 + (0.3 + 2.4 * g.x) * v; p.xz += 0.35 * vec2(sin(v * 5.0 + g.y * 9.0), cos(v * 4.0 + g.z * 9.0)) * v; c = brasa(3.4 - 2.4 * v); s = 0.008 + 0.022 * pow(g.y, 6.0); a = uChi * (0.3 + 2.4 * pow(g.z, 6.0)) * sin(3.1416 * v); }`, uI, 16);
    return (todas = [{ mesh: m.mesh, antes: m.antes, soltar: m.soltar, mirar: (k) => suelo.mirar(k) }, fuga, chispas]);
  },
  cuadro(t, amb, c) {
    sueloEn(40 + t, amb);
    I.uFuga.value = FUGA(t)[0]; I.uFA.value = ss(-1, 2.5, t) * (1 - ss(13.5, 17.5, t)); I.uChi.value = ss(31, 35, t);
    X.uLuzX.value = mix(1.15, 1.0, ss(0, 4, t));
    const baja = ss(13, 24, t), f = ss(30, 40, t);
    p.set(mix(0, 0.8, baja), mix(1.3, 1.25, baja) - 0.35 * f, -11 - 1.6 * ss(18, 40, t));
    q.set(mix(RIZO.x, 0.2, baja), mix(0, -0.35, baja), RIZO.y - 6 * baja - 1.6 * ss(18, 40, t));
    c.camara(p, q, mix(58, 50, baja), 0.06 * Math.sin(t * 0.17) * (1 - baja));
    const w = ss(36.8, 40, t);
    c.velo(1.15 * w * w, 0.62 * w * w, 0.24 * w * w);
    ver(todas, [todas[0], I.uFA.value > 0.003 && fuga, I.uChi.value > 0.003 && chispas]);
    return { expo: 1.15, bloom: mix(0.42, 0.36, f), radio: 0.7, umbral: 0.14, vineta: 0.45, sombra: 0.7 * ss(33, 36, t), tinta: 0 };
  },
};
