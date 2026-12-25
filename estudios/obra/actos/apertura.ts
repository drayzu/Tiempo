import * as THREE from 'three';
import { HITOS, type Hito } from '../../../src/eras/ahora';
import { proyectar, rotulo } from '../../../src/engine/placa';
import { AGE, YEAR } from '../../../src/lib/cosmo';
import { hilos, mix, pista, puntos, RUIDO, ss, telon, u1, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * A moment ago (GUION 1–4). You, a point; your proton, a thread that does not end; along it, back
 * to the fire.
 */
const A = { uS: u1(), uVel: u1(), uAzulA: u1(), uDes: u1(), uTinta: u1(), uRay: u1(), uTu: u1(), uTuA: u1(), uK: u1(1), uE: u1(), uSube: u1() };
const EJE = /* glsl */ `
  uniform float uS, uVel, uAzulA, uDes, uTinta, uRay, uTu, uTuA, uK, uE, uSube;
  /** The thread's way into the past (s: how far back). */
  vec3 eje(float s) { float k = ss(2.0, 90.0, s), l = ss(120.0, 700.0, s); return vec3(k * (15.0 * sin(s * 0.0165) + 26.0 * l * sin(s * 0.0052 + 0.6)), k * (9.0 * sin(s * 0.0205 + 0.5) - 4.3 + 17.0 * l * sin(s * 0.0061 + 2.0)), -s); }
`;
const eje = (s: number, o = new THREE.Vector3()) => { const k = ss(2, 90, s), l = ss(120, 700, s); return o.set(k * (15 * Math.sin(s * 0.0165) + 26 * l * Math.sin(s * 0.0052 + 0.6)), k * (9 * Math.sin(s * 0.0205 + 0.5) - 4.3 + 17 * l * Math.sin(s * 0.0061 + 2)), -s); };

/** How far back we are, by second; and what time it is there. */
const S = pista([[17, 0], [19, 0.6], [21, 4], [24, 28], [28, 120], [32, 330], [36, 700], [40, 1060], [46, 1300], [54, 1420]]);
const LB = pista([[10.2, Math.log10(12 / YEAR)], [13, Math.log10(3600 / YEAR)], [16, Math.log10(86400 / YEAR)], [19, 0], [21, Math.log10(57)], [23, Math.log10(5200)], [25, Math.log10(3e5)], [27, Math.log10(2.3e8)], [29.6, Math.log10(4.55e9)], [30.6, Math.log10(4.79e9)]]);
const LT = pista([[30.6, Math.log10(AGE - 4.79e9 * YEAR)], [32.6, 14.6], [34.6, 13.3], [36.4, 12.2], [38.4, 10], [41, 6], [46, 1], [50, -5], [52.4, -14], [54, -43.4]]);
const PASAN: [string, number][] = [['hace una hora', 13.2], ['ayer a esta hora', 16], ['hace un año, hoy', 19.1], ['llegamos a la Luna', 21.1], ['la escritura', 23.1], ['Homo sapiens', 25.1], ['los primeros dinosaurios', 27.1], ['nacen el Sol y la Tierra', 29.7]];
const HIT: [Hito, number][] = PASAN.map(([x, t]) => [HITOS.find((h) => h.texto === x) ?? { L: () => 4.55e9, texto: x }, t]);
void HIT;

let cielo: ReturnType<typeof telon>, azul: Pieza, tinta: Pieza, rayas: Pieza, tuyo: Pieza, pts: Pieza, todas: Pieza[] = [];
const uA = A as unknown as Uni, p = new THREE.Vector3(), m = new THREE.Vector3(), q = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);

const TRES = `${EJE} vec3 trenza(int t, float k, out float q) { float L = 900.0; q = max(uS - 0.6, 0.0) + L * pow(k, 2.9); float d = max(0.0, q - uS), f = float(t) * 2.0944 + q * 2.9 + uT * 0.35, u = uDes, r = (0.017 + 0.005 * sin(q * 0.31)) / (1.0 + d * 0.12) + u * (0.35 + 5.0 * u) * (0.6 + 0.4 * sin(q * 0.05 + float(t) * 2.0)); f = mix(f, float(t) * 2.0944 + q * 0.02 + uT * 0.2, ss(0.0, 0.35, u)); return eje(q) + vec3(cos(f), sin(f), 0.0) * r + vec3(0.0, uSube * exp(-q * 1.2), 0.0); }`;

export const apertura: Acto = {
  id: 'apertura', dura: 54,
  voces: [[1.4, 7.6, 'Llegaste', 'Llegaste aquí hace un momento.'], [8.6, 19.4, 'Más viejo que tú', 'En una gota de agua de tu cuerpo hay un protón. Es mucho más viejo que tú.'], [22, 37.4, 'Hacia atrás', 'Más viejo que la Tierra y que el Sol. Vamos a buscar dónde empezó.']],
  eras: [],
  hora: (t) => (t < 10.2 ? [5, 0] : t < 30.6 ? [1, LB(t)[0]] : [0, LT(t)[0]]),
  escena: (t) => (t < 8 ? 'Llegaste' : t < 20 ? 'Más viejo que tú' : t < 38 ? 'Hacia atrás' : t < 53 ? 'El universo se enciende' : 'antes'),
  crear(c) {
    // The light behind everything, as hot as the universe was: smoke lit from within.
    cielo = telon(`${RUIDO} uniform float uE, uK, uS; vec4 cielo(vec3 d, vec2 uv) { vec3 q = d * 2.1 + vec3(0.0, 0.0, -uS * 0.004); float w = fb(q + 1.5 * fb(q * 1.7 + 4.0 + uT * 0.02)), v = fb(d * 5.0 + vec3(uT * 0.03, 0.0, uS * 0.012)); w = w * 0.75 + v * 0.25; float bla = ss(5.0, 9.0, uK); vec3 col = brasa(uK * (0.72 + 0.62 * w)); return vec4(col * uE * mix(0.10 + 2.2 * pow(w, 2.2), 1.0 + 0.25 * (w - 0.5), bla), 0.0); }`, { uE: A.uE, uK: A.uK, uS: A.uS });
    azul = hilos(9, 420, `${TRES} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      int t = id % 3, m = id / 3; float q; p = trenza(t, k, q); float d = distance(uCam, p); vec3 rgb = t == 0 ? vec3(1.0, 0.20, 0.14) : t == 1 ? vec3(0.16, 0.95, 0.40) : vec3(0.25, 0.45, 1.0); c = mix(mix(vec3(0.20, 0.46, 1.0), vec3(0.60, 0.80, 1.0), m == 0 ? 1.0 : 0.0), rgb, ss(0.0, 0.25, uDes));
      float on = pow(0.5 + 0.5 * sin(q * 0.9 - uT * 1.6), 6.0); s = m == 0 ? 0.0035 : m == 1 ? 0.013 : 0.060 + d * 0.004; a = uAzulA * (m == 0 ? 0.62 : m == 1 ? 0.24 : 0.030) * (0.55 + 1.0 * on * exp(-d * 0.05)) * exp(-d * 0.007) * (1.0 - uTinta) * ss(0.0, 0.0006, k); }`, uA, 16);
    // Over white, light cannot be drawn: these take it away.
    tinta = hilos(6, 260, `${TRES} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      int t = id % 3, m = id / 3; float q; p = trenza(t, k, q); vec3 rgb = t == 0 ? vec3(0.05, 0.95, 1.0) : t == 1 ? vec3(1.0, 0.25, 0.85) : vec3(1.0, 0.72, 0.05); c = mix(vec3(1.0, 0.70, 0.12), rgb, ss(0.05, 0.4, uDes)); s = m == 0 ? 0.03 : 0.16; a = uTinta * (m == 0 ? 0.75 : 0.22) * exp(-distance(uCam, p) * 0.02) * ss(1.0, 0.62, uDes) * ss(0.0, 0.0006, k); }`, uA, 22);
    ((tinta.mesh as THREE.Mesh).material as THREE.ShaderMaterial).blendEquation = THREE.ReverseSubtractEquation;
    // Everything that was there on the way, too fast to be told apart.
    rayas = hilos(Math.floor(5200 * c.q), 16, `${EJE} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id + 7), g = h4(id + 9007); float V = 300.0, q = uS + mod(g.x * V - uS, V) - 30.0, L = (0.6 + 2.6 * g.y) * (1.0 + 0.20 * uVel) + 0.08 * uVel; q += L * (k - 0.5); float r = 0.9 + 30.0 * pow(h.x, 1.1), f = h.y * 6.2832 + q * (0.011 + 0.010 * h.z) + 0.6 * sin(q * 0.02 + h.z * 6.0); p = eje(max(q, 0.0)) + vec3(cos(f), sin(f) * 0.8, 0.0) * r * (1.0 + 0.25 * sin(q * 0.031 + h.w * 9.0));
      float hot = ss(0.02, 0.9, uE); c = mix(vec3(0.42, 0.60, 1.0), vec3(1.0, 0.80, 0.56), step(0.45, h.w)); c = mix(c, vec3(1.0, 0.30, 0.42), step(0.9, h.w)); c = mix(c, brasa(uK * 1.3), hot); float m = pow(g.w, 5.0); s = 0.006 + 0.024 * m; a = uRay * (0.16 + 1.5 * m) * sin(3.1416 * k) * ss(270.0, 110.0, q - uS) / (1.0 + 0.012 * uVel); }`, uA, 9);
    tuyo = hilos(3, 40, `${EJE} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { p = vec3(0.0, 0.0, -uTu * k); p.y += 0.004 * sin(k * 9.0 - uT) * k; c = mix(vec3(0.70, 1.0, 0.90), vec3(0.14, 0.90, 0.66), min(1.0, float(id) + k)); s = id == 0 ? 0.0035 : id == 1 ? 0.011 : 0.05; a = uTuA * (id == 0 ? 1.4 : id == 1 ? 0.5 : 0.05) * pow(1.0 - k, 1.3); }`, uA);
    pts = puntos(HIT.length * 3, `${EJE} uniform float uHS[${HIT.length}]; void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int i = id % 3; float q = uHS[id / 3]; p = eje(q); float d = distance(uCam, p); s = d * (i == 0 ? 0.0035 : i == 1 ? 0.011 : 0.05); c = i == 0 ? vec3(1.0) : vec3(0.35, 0.60, 1.0); a = uAzulA * (i == 0 ? 2.2 : i == 1 ? 0.6 : 0.05) * ss(260.0, 30.0, d) * (1.0 - uTinta) * step(0.3, q); }`, { ...uA, uHS: { value: HIT.map((h) => S(h[1])[0]) } });
    return (todas = [cielo, rayas, azul, tuyo, pts, tinta]);
  },
  cuadro(t, amb, c) {
    const s = S(t)[0], ds = (S(t + 0.05)[0] - S(t - 0.05)[0]) / 0.1, sale = ss(8, 11.5, t), sigue = ss(16, 21, t);
    A.uS.value = s; A.uVel.value = ds; A.uSube.value = 0.055 * sale; A.uAzulA.value = ss(8.6, 11, t) * (1 - ss(40, 43, t));
    A.uDes.value = ss(38.6, 45, t); A.uTinta.value = ss(36.2, 38.2, t); A.uRay.value = ss(20.5, 26, t) * (1 - ss(37, 39.5, t)) * 0.8;
    A.uTu.value = 0.02 + 0.40 * ss(0.5, 9, t); A.uTuA.value = ss(0, 1.8, t) * (1 - ss(20, 21.5, t));
    A.uK.value = Math.exp(mix(Math.log(0.75), Math.log(6.3), ss(31, 38, t))); A.uE.value = (0.55 * ss(31, 34.5, t) + 0.75 * ss(34, 37.5, t) + 0.55 * ss(37, 40, t)) * (1 - ss(52.2, 53.9, t));
    // Beside you; then it turns to look back along the thread, and gets on it.
    const lado = 1 - ss(9.5, 18.5, t), a = mix(0.10, Math.PI / 2, lado), R = mix(1.55, 0.62, ss(9, 18, t)) * mix(1, 0.9, ss(0, 8, t));
    p.set(-Math.sin(a) * R, 0.10 + 0.16 * (1 - lado), Math.cos(a) * R);
    m.set(0, 0.02 * sale, mix(-0.10, -7, (1 - lado) ** 2));
    const e = eje(s + 0.001, q), v = eje(s + 20 + ds * 0.10), of = mix(0.62, 1.5, ss(24, 32, t));
    p.lerp(new THREE.Vector3(e.x - 0.34 * of + 0.05 * Math.sin(amb * 0.31), e.y + 0.24 * of + 0.04 * Math.sin(amb * 0.23), e.z), sigue); v.x += (5 + ds * 0.09) * ss(21, 27, t); v.y += 2 * ss(21, 27, t); m.lerp(v, sigue);
    c.camara(p, m, mix(34, 62, ss(18, 32, t)), 0.05 * Math.sin(t * 0.22) * sigue, up);
    const w = ss(0, 1.8, t) * (1 - ss(19.5, 21, t));
    q.set(0, 0, 0); c.verde(q, w, mix(1.15, 0.55, ss(9, 17, t)));
    q.set(0, 0.055 * sale, 0); c.azul(q, ss(8, 9.5, t) * (1 - ss(19.5, 21, t)), mix(1, 0.5, ss(9, 17, t)));
    const bl = ss(35.5, 38.5, t) * (1 - ss(52.6, 53.6, t));
    ver(todas, [A.uE.value > 0.001 && cielo, A.uRay.value > 0 && rayas, A.uAzulA.value > 0 && azul, A.uTuA.value > 0 && tuyo, t > 11 && t < 36 && pts, A.uTinta.value > 0 && t < 46 && tinta]);
    return { expo: mix(1.1, 1.75, bl), bloom: mix(0.55, 0.16, bl), radio: 0.75, umbral: mix(0.10, 0.4, bl), vineta: mix(0.4, 0.12, bl), tinta: ss(0.45, 0.55, bl), sombra: ss(32, 34, t) * (1 - ss(35.5, 37, t)) * 0.9 };
  },
  placa(g, u, t, c, tinta) {
    if (t < 12 || t > 33) return;
    const s = S(t)[0];
    HIT.forEach(([h, ti], i) => {
      const a = ss(ti - 1.9, ti - 1.2, t) * (1 - ss(ti - 0.28, ti + 0.02, t)), si = S(ti)[0];
      if (a < 0.01) return;
      // (Before the ride begins the first ones are only read.)
      const en = si > s + 0.4 ? proyectar(eje(si, q), c.e.camera, c.e.papelW, c.e.papelH) : { x: c.e.papelW * 0.5, y: c.e.papelH * 0.42, z: 0 };
      if (en.z < 1) rotulo(g, u, en.x, en.y - (26 + 8 * (i % 2)) * u, h.texto, 12.5, tinta, 0.82 * a, false);
    });
  },
};
