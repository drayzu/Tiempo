import * as THREE from 'three';
import { hilos, puntos, ss } from './comun';

/**
 * Time seen from outside: every star, a thread; the two galaxies, two strands that wind into one
 * rope. Ahead is the future. Where nobody is sure any more, the rope opens in four.
 */
export const R = {
  /** Where the camera is along the rope (the fork is at 0) and how far ahead it is drawn. */
  uS: { value: -100 },
  uLargo: { value: 190 },
  /** How wide the four open (a phone opens them upwards). */
  uAbre: { value: new THREE.Vector2(1, 1) },
  /** How much you lean towards each one, and which ones you have already seen. */
  uVa: { value: new THREE.Vector4(0, 0, 0, 0) },
  uVisto: { value: new THREE.Vector4(0, 0, 0, 0) },
  uA: { value: 0 },
  /** How far ahead they start to be seen (no thread ends in front of your eyes). */
  uCerca: { value: 0.001 },
  uSolo: { value: 0 },
};
export const LB = 112;
/** Left to right: the cold, the rip, the crunch, the vacuum. */
export const DIR: [number, number][] = [[-1.24, -0.10], [-0.46, 0.66], [0.52, 0.62], [1.24, -0.12]];
const abre = (s: number) => (s <= 0 ? 0 : 24 * (Math.sqrt(1 + (s / 34) ** 2) - 1));
/** (They do not go straight: each one winds on its way.) */
const curva = (s: number) => 5.5 * ss(4, 46, s) * (1 - ss(70, LB, s));
export const centro = (b: number, s: number, o = new THREE.Vector3()) => o.set((DIR[b][0] * abre(s) + curva(s) * Math.sin(s * 0.062 + b * 2.1)) * R.uAbre.value.x, (DIR[b][1] * abre(s) + curva(s) * Math.cos(s * 0.055 + b * 1.7)) * R.uAbre.value.y, -s);

const COMUN = /* glsl */ `
  uniform float uS, uLargo, uA, uSolo, uCerca; uniform vec2 uAbre; uniform vec4 uVa, uVisto;
  const vec2 DIR[4] = vec2[4](${DIR.map((d) => `vec2(${d[0].toFixed(2)}, ${d[1].toFixed(2)})`).join(',')});
  const vec3 COL[4] = vec3[4](vec3(0.30, 0.55, 1.0), vec3(0.25, 1.0, 0.86), vec3(1.0, 0.46, 0.13), vec3(0.72, 0.30, 1.0));
  vec3 cuerda(int id, vec4 h, float s, out vec3 c, out float a) {
    int b = id & 3; float r = 3.1 * pow(h.x, 0.62) * (h.w > 0.94 ? 1.9 : 1.0), u = clamp(s / ${LB.toFixed(1)}, 0.0, 1.3), f = ss(-6.0, 26.0, s);
    float th = h.y * 6.2832 + s * (0.035 + 0.10 * exp(-r * 0.9)); vec2 q = vec2(cos(th), sin(th)) * r;
    float dos = ss(-62.0, -135.0, s), g = h.z < 0.44 ? 0.0 : 3.14159, fase = s * 0.055 + g; q = q * mix(1.0, 0.62, dos) + dos * 4.6 * vec2(cos(fase), sin(fase));
    q *= mix(1.0, 0.72 + 0.85 * u, f);
    vec3 origen = h.z < 0.44 ? vec3(0.13, 0.36, 1.0) : vec3(1.0, 0.40, 0.09); origen = mix(origen, vec3(1.0, 0.78, 0.58), 0.6 * exp(-r * 1.8)); c = mix(origen, COL[b], ss(-4.0, 34.0, s) * 0.92); a = 1.0;
    if (b == 0) { float fin = 0.45 + 0.6 * h.w; a *= 1.0 - 0.93 * ss(fin - 0.25, fin, u); c = mix(c, vec3(1.0, 0.14, 0.04), ss(fin - 0.3, fin, u)); q *= 1.0 - 0.25 * u; }
    if (b == 1) { float k = ss(0.42, 1.15, u); q *= 1.0 + 13.0 * k * k * (0.4 + h.w); a *= mix(1.0, step(0.42, fract(s * 0.085 + h.w * 7.0)), ss(0.5, 0.8, u)) * (1.0 + k); }
    if (b == 2) { float k = ss(0.35, 0.97, u); q *= 1.0 + 2.6 * sin(k * 3.14159) * h.w; q *= 1.0 - 0.93 * ss(0.7, 0.98, u); c = mix(c, vec3(1.0, 0.86, 0.62), k); a *= (1.0 + 1.6 * k) * step(u, 1.0); }
    if (b == 3) { a *= ss(0.935, 0.80, u) * (1.0 + 1.2 * ss(0.7, 0.85, u)); c = mix(c, vec3(0.93, 0.78, 1.0), ss(0.84, 0.92, u)); }
    a *= mix(1.0, mix(0.30, 1.9, uVa[b]), f * min(1.0, uVa.x + uVa.y + uVa.z + uVa.w)); a *= 1.0 + 0.5 * uVisto[b] * f; if (uSolo > 0.0) a *= mix(1.0, step(0.5, uVa[b]), uSolo * f);
    float o = 24.0 * (sqrt(1.0 + pow(max(s, 0.0) / 34.0, 2.0)) - 1.0); vec2 ce = (DIR[b] * o + 5.5 * ss(4.0, 46.0, s) * (1.0 - ss(70.0, 112.0, s)) * vec2(sin(s * 0.062 + float(b) * 2.1), cos(s * 0.055 + float(b) * 1.7))) * uAbre; return vec3(ce + q, -s);
  }
`;

export function crearCuerda(nHilos: number, tramos: number, nCuentas: number) {
  const hebras = hilos(nHilos, tramos, `${COMUN}
    void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id + 5); float z = uS + 0.15 + uLargo * pow(k, 2.3); p = cuerda(id, h, z, c, a);
      float pulso = pow(0.5 + 0.5 * sin(z * (0.10 + 0.12 * h.w) - uT * (1.1 + h.x) + h.y * 40.0), 9.0), d = z - uS;
      s = 0.020 + 0.012 * h.w; a *= uA * 0.06 * (0.16 + 1.5 * pulso) * ss(uLargo, uLargo * 0.72, d) * ss(0.0, uCerca, d) * (0.42 + 0.5 * h.z) * 0.75; c = mix(c, vec3(1.0), 0.22 * pulso);
    }`, R);
  // The stars themselves, running along their threads.
  const cuentas = puntos(nCuentas, `${COMUN}
    void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id + 5), g = h4(id + 90001); float z = uS + mod(g.x * uLargo + uT * (3.0 + 5.0 * g.y) - uS, uLargo); p = cuerda(id, h, z, c, a); float d = z - uS;
      s = 0.030 + 0.12 * pow(g.z, 9.0); a *= uA * 0.4 * (0.35 + 3.5 * pow(g.z, 9.0)) * ss(uLargo, uLargo * 0.7, d) * ss(0.2, 3.0, d); c = mix(c, vec3(1.0), 0.25);
    }`, R, 12);
  // What waits at each end.
  const bocas = puntos(4 * 2600, `${COMUN}
    void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
      int b = id & 3; vec4 h = h4(id + 33), g = h4(id + 777); float o = 24.0 * (sqrt(1.0 + pow(${LB.toFixed(1)} / 34.0, 2.0)) - 1.0); vec3 ce = vec3(DIR[b] * o * uAbre, -${LB.toFixed(1)});
      float cz = 2.0 * h.x - 1.0, f = 6.2832 * h.y; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz), v = normalize(uCam - ce); s = 0.10; a = 0.0; c = COL[b];
      if (b == 0) { p = ce + n * (1.0 + 13.0 * pow(h.z, 1.7)); float vive = fract(uT * 0.05 + h.w); c = mix(vec3(1.0, 0.30, 0.10), vec3(1.0, 0.10, 0.03), g.x); a = step(h.z, 0.35) * 1.1 * ss(0.0, 0.1, vive) * ss(1.0, 0.55, vive); s = 0.16; }
      if (b == 1) { float e = fract(h.z + uT * 0.11); p = ce + n * vec3(1.0, 1.0, 0.7) * (0.6 + 22.0 * e * e); a = 0.9 * ss(0.0, 0.08, e) * (1.0 - e); s = 0.13; }
      if (b == 2) { float e = fract(h.z - uT * 0.16); float rr = 0.4 + 11.0 * e * e; p = ce + giro(n, vec3(0.2, 0.96, 0.1), 3.0 / (0.6 + rr)) * rr * vec3(1.0, 0.75, 1.0); c = mix(vec3(1.0, 0.93, 0.80), vec3(1.0, 0.36, 0.08), ss(0.0, 0.8, e)); a = 1.2 * (1.0 - e); s = 0.15; }
      if (b == 3) { float R = 7.0 + 0.25 * sin(uT * 0.7); p = ce + n * R; float fr = pow(1.0 - abs(dot(n, v)), 5.0); a = 0.0; c = mix(vec3(0.62, 0.22, 1.0), vec3(0.55, 0.80, 1.0), 0.5 + 0.5 * sin(6.0 * n.y + uT * 0.6 + 4.0 * n.x)); s = 0.13; }
      a *= uA * ss(-110.0, -60.0, uS) * mix(1.0, mix(0.35, 1.7, uVa[b]), min(1.0, uVa.x + uVa.y + uVa.z + uVa.w)); if (uSolo > 0.0) a *= mix(1.0, step(0.5, uVa[b]), uSolo);
    }`, R, 30);
  return { hebras, cuentas, bocas };
}
