import * as THREE from 'three';
import { crearVida, eje, TU, W } from '../../ahora/vida';
import { mix, pista, ss } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * After time (GUION 78–79), as in its test: the point was the tip of a thread, and the thread is the
 * whole piece. In the middle of it there is another point, very small: this instant.
 */
const RAD = Math.PI / 180, lg = Math.log, INST = 27;
const viaje = pista([[0, 0.985, lg(2.2), 0.0, 0.05, 0], [2.6, 0.965, lg(19), 0.2, 0.10, 0], [5, 0.86, lg(32), 0.5, 0.20, 0], [8, 0.60, lg(21), 0.55, 0.24, 0], [10.5, 0.395, lg(27), 0.35, 0.80, 0], [13, 0.15, lg(26), 0.25, 0.22, 0], [18.5, 0.12, lg(92), -0.12, 0.06, 1], [27, 0.12, lg(92), 0.10, 0.10, 1]]);
const frente = pista([[0, 0.985], [1.4, 0.975], [4.6, 0.76], [8, 0.50], [10.5, 0.30], [13.6, -0.06]]);
const a = new THREE.Vector3(), q = new THREE.Vector3(), g = new THREE.Vector3(), m = new THREE.Vector3();
let vi: ReturnType<typeof crearVida>, todas: Pieza[] = [];

export const cierre: Acto = {
  id: 'cierre', dura: 50,
  voces: [[15.5, 26, 'Después del tiempo', 'Quizá, si se espera lo suficiente, todo vuelve a empezar.'], [INST + 7.5, 51, 'Este instante', 'De todo este tiempo, a ti te tocó un instante. Este.']],
  eras: [[0, 'Después del tiempo', 'VI', 'E'], [INST, 'Este instante', '', 'O']],
  hora: (t) => (t < INST + 5 ? [4, 0] : [5, 0]),
  escena: (t) => (t < 1.6 ? 'despues' : t < 16 ? 'Después del tiempo' : t < INST + 6 ? 'Quizá otra vez' : 'Este instante'),
  crear(c) {
    vi = crearVida(Math.floor(8000 * (c.movil ? 0.45 : 1)), Math.floor(46000 * (c.movil ? 0.45 : 1)), c.movil ? 520 : 900);
    return (todas = [vi.luces, vi.rayos, vi.resto, { ...vi.quiza, fija: true }, { ...vi.tuyo, fija: true }]);
  },
  cuadro(T, amb, c) {
    const I = T - INST, asp = c.asp, tan = Math.tan(25 * RAD), v = c.est.visto, b = Math.max(0, c.est.b);
    W.uPie.value = asp < 1 ? 1 : 0; W.uVisto.value.set(v[0], v[1], v[2], v[3]).setComponent(b, 1);
    const [s, ld, az, el, k] = viaje(T), lejos = asp < 1 ? Math.max(74 / tan, 34 / (tan * asp)) : Math.max(80 / (tan * asp), 42 / tan);
    const cae = ss(0.4, 13, I); eje(s, b, q).lerp(m.set(0, asp < 1 ? 0 : -3, 0), k); eje(TU, 0, g); q.lerp(g, ss(0, 0.62, cae));
    const dist = Math.exp(mix(lg(Math.exp(mix(ld, lg(lejos), k))), lg(0.8), cae)), A = az + 0.5 * cae * (1 - cae), E = el * (1 - cae);
    a.set(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)).multiplyScalar(dist).add(q);
    c.camara(a, q, 50, 0, undefined, 1);
    W.uVe.value = frente(T)[0]; W.uVA.value = ss(0, 1.6, T) * (1 - ss(12.6, 15.4, I)); W.uResto.value = 1 - ss(9.5, 13, I); W.uFino.value = mix(1, 0.3, ss(0.35, 0.9, cae)); W.uLuz.value = mix(1, 0.5, k) * mix(1, 2, cae); W.uPunteado.value = -0.05 + 1.11 * ss(16, 22, T);
    c.verde(g, ss(13, 17, T), mix(0.42, 1.15, ss(4, 14, I)));
    ver(todas, W.uVA.value > 0.002 ? todas : []);
    // The point one saw: the tip of the path that was taken.
    c.azul(eje(0.985, b, m), ss(0, 1.6, T) * (1 - ss(5, 9, T)), 0.55 + 0.05 * Math.sin(amb));
    return { expo: 1.15, bloom: 0.46, radio: 0.7, umbral: 0.12, vineta: 0.36, sombra: 0.2 };
  },
};
