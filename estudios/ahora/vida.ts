import * as THREE from 'three';
import { hilos, puntos, ss } from '../cruce/comun';

/**
 * The whole piece from outside: one thread, your proton's, from the fire (s = 0) to its four ends
 * (s = 1), with everything it went through around it.
 */
export const W = {
  /** It is seen from here on (the camera goes back along it and it appears). */
  uVe: { value: 1 },
  uVA: { value: 0 },
  /** The rest of the universe (your thread stays a little longer). */
  uResto: { value: 1 },
  /** Which ends you have seen. */
  uVisto: { value: new THREE.Vector4(1, 0, 0, 0) },
  /** Upright on a phone. */
  uPie: { value: 0 },
  uPunteado: { value: 0 },
  /** From far, everything adds up: less of each. */
  uLuz: { value: 1 },
  /** From very near, thinner. */
  uFino: { value: 1 },
};
/** Where you are on it. */
export const TU = 0.548;
export const FORK = 0.79;
const RAMA = [-1.2, -0.42, 0.42, 1.2];
const PIE = (o: THREE.Vector3) => (W.uPie.value > 0.5 ? o.set(o.y * 0.86, -o.x * 0.94, o.z) : o);
/** The thread's way (without its turns in the galaxy). */
export function eje(s: number, b = 0, o = new THREE.Vector3()) {
  const g = s > 0.34 && s < 0.45 ? s - 0.015 * Math.sin((6.2832 * (s - 0.395)) / 0.11) : s, u = Math.max(0, (s - FORK) / (1 - FORK));
  return PIE(o.set((g - 0.5) * 124, 10 * Math.sin(s * 6.6 + 0.3) + RAMA[b] * 18 * u ** 1.45 + 1.4 * Math.sin(u * 7 + b * 2) * ss(0, 0.3, u) * (1 - u), 8 * Math.sin(s * 4.4 + 1)));
}

const COMUN = /* glsl */ `
  uniform float uVe, uVA, uResto, uPie, uPunteado, uLuz, uFino; uniform vec4 uVisto;
  const float RAMA[4] = float[4](-1.2, -0.42, 0.42, 1.2);
  const vec3 COL[4] = vec3[4](vec3(0.30, 0.55, 1.0), vec3(0.25, 1.0, 0.86), vec3(1.0, 0.46, 0.13), vec3(0.72, 0.30, 1.0));
  vec3 pie(vec3 p) { return uPie > 0.5 ? vec3(p.y * 0.86, -p.x * 0.94, p.z) : p; }
  vec3 ejeL(float s, int b) { float g = s > 0.34 && s < 0.45 ? s - 0.015 * sin(6.2832 * (s - 0.395) / 0.11) : s, u = max(0.0, (s - ${FORK}) / ${(1 - FORK).toFixed(3)});
    return vec3((g - 0.5) * 124.0, 10.0 * sin(s * 6.6 + 0.3) + RAMA[b] * 18.0 * pow(u, 1.45) + 1.4 * sin(u * 7.0 + float(b) * 2.0) * ss(0.0, 0.3, u) * (1.0 - u), 8.0 * sin(s * 4.4 + 1.0)); }
  const vec3 GA = vec3(0.98, 0.17, 0.0), GB = vec3(-0.09, 0.46, 0.88);
  /** Around the galaxy: r at its widest. */
  vec3 vuelta(float s, float r, float f0, float v) { float k = ss(0.335, 0.375, s) * ss(0.458, 0.415, s), f = f0 + 6.2832 * v * (s - 0.34) / 0.11; return (GA * cos(f) + GB * sin(f)) * r * k; }
  float ve(float s) { return uVA * ss(uVe - 0.012, uVe + 0.03, s); }
  float tr(float a, float b, float c, float d, float x) { return ss(a, b, x) * ss(d, c, x); }
  vec3 color(float s, vec4 h) {
    vec3 c = mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.72, 0.34), ss(0.0, 0.07, s)); c = mix(c, vec3(1.0, 0.45, 0.12), ss(0.10, 0.19, s)); c = mix(c, vec3(0.75, 0.10, 0.03), ss(0.195, 0.225, s)); c = mix(c, vec3(0.16, 0.30, 0.70), ss(0.225, 0.26, s));
    c = mix(c, mix(vec3(0.45, 0.66, 1.0), vec3(1.0, 0.45, 0.62), step(0.72, h.w)), ss(0.28, 0.32, s)); c = mix(c, mix(vec3(0.60, 0.74, 1.0), vec3(1.0, 0.80, 0.55), step(0.5, h.w)), ss(0.35, 0.40, s)); c = mix(c, vec3(1.0, 0.74, 0.36), tr(0.46, 0.49, 0.515, 0.54, s));
    c = mix(c, mix(vec3(0.28, 0.62, 1.0), vec3(0.4, 1.0, 0.8), h.w), tr(0.52, 0.54, 0.56, 0.58, s)); c = mix(c, vec3(1.0, 0.24, 0.07), tr(0.57, 0.60, 0.63, 0.66, s)); return mix(c, h.z < 0.5 ? vec3(0.16, 0.40, 1.0) : vec3(1.0, 0.44, 0.10), ss(0.65, 0.68, s)); }
`;

export function crearVida(nHilos: number, nPuntos: number, fino: number) {
  const u = W as unknown as Record<string, THREE.IUniform>;
  // Everything else that was there.
  const resto = hilos(nHilos, 32, `${COMUN} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    vec4 h = h4(id + 17), g = h4(id + 7717); int b = id & 3; float l = 0.05 + 0.13 * g.y, q = mix(-0.03, 1.0, g.x) + l * k; if (g.x < 0.22) q = 0.09 + 0.10 * g.x / 0.22 + l * 0.5 * k; q = max(q, 0.0); float f = h.y * 6.2832 + q * 15.0;
    float an = 0.25 + 2.2 * ss(0.0, 0.05, q) + 2.8 * tr(0.07, 0.11, 0.20, 0.23, q) + 0.9 * tr(0.21, 0.24, 0.27, 0.30, q) + 0.7 * ss(0.44, 0.47, q) - 1.9 * tr(0.47, 0.51, 0.56, 0.60, q) + 1.2 * tr(0.58, 0.60, 0.63, 0.66, q);
    float r = an * pow(h.x, 0.6); vec3 o = vec3(0.0, cos(f), sin(f)) * r;
    // The fog: light that cannot get anywhere.
    float ni = tr(0.085, 0.11, 0.195, 0.205, q); o += ni * 1.5 * vec3(sin(q * 610.0 + h.z * 40.0) * 0.7, sin(q * 470.0 + h.w * 40.0), sin(q * 530.0 + h.x * 40.0));
    // The dark: they bend around what is not seen.
    o.yz += tr(0.215, 0.235, 0.27, 0.30, q) * 2.0 * vec2(sin(q * 95.0 + h.z * 2.0), cos(q * 80.0 + h.z * 2.0));
    float rg = 1.2 + 9.0 * pow(h.x, 0.8), ga = ss(0.335, 0.375, q) * ss(0.458, 0.415, q); o = mix(o, o * 0.10, ga) + vuelta(q, rg, h.y * 6.2832, 1.2 + 5.0 / (0.6 + rg * 0.35));
    // Two galaxies, two strands; then nobody is sure.
    float dos = tr(0.655, 0.69, 0.755, 0.80, q), fa = q * 72.0 + (h.z < 0.5 ? 0.0 : 3.14159); o = mix(o, o * 0.42 + 1.75 * vec3(0.0, cos(fa), sin(fa)), dos); float x = clamp((q - ${FORK}) / ${(1 - FORK).toFixed(3)}, 0.0, 1.2);
    c = color(q, h); a = (0.55 + 1.5 * exp(-q * 40.0)) * mix(1.0, 0.40, ni) * (1.0 - 0.80 * tr(0.215, 0.24, 0.275, 0.295, q)) * (1.0 - 0.88 * ga) * (1.0 - 0.55 * tr(0.49, 0.52, 0.56, 0.59, q));
    if (x > 0.0) { c = mix(c, COL[b], ss(0.0, 0.25, x)); float v = uVisto[b]; a *= mix(1.0, mix(0.30, 1.35, v), ss(0.0, 0.2, x));
      if (b == 0) { float fin = 0.35 + 0.6 * h.w; a *= ss(fin, fin - 0.2, x); c = mix(c, vec3(1.0, 0.16, 0.05), ss(fin - 0.3, fin, x)); o *= 1.0 + 0.4 * x; }
      if (b == 1) { float e = ss(0.35, 1.0, x); o *= 1.0 + 3.6 * e * e * (0.3 + h.w); a *= mix(1.0, step(0.45, fract(q * 90.0 + h.w * 7.0)), ss(0.4, 0.7, x)) * ss(1.0, 0.9, x); }
      if (b == 2) { o *= 1.0 + 1.3 * sin(min(x, 1.0) * 3.1416); o *= 1.0 - 0.92 * ss(0.7, 1.0, x); c = mix(c, vec3(1.0, 0.85, 0.6), ss(0.5, 1.0, x)); a *= step(x, 1.0) * (1.0 + 1.3 * x); }
      if (b == 3) a *= ss(0.90, 0.80, x); }
    p = pie(ejeL(q, b) + o); s = 0.024; a *= ve(q) * uResto * uLuz * 0.20 * sin(3.1416 * k) * step(0.0005, q) * (0.35 + 0.65 * h.w); a *= 0.75 + 0.5 * sin(q * 60.0 - uT * 0.9 + h.y * 30.0); }`, u);
  // Yours: three that braid into one, and at the end come apart.
  const tuyo = hilos(12, fino, `${COMUN} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    int b = id & 3, t = id >> 2; float q = 0.012 + 0.985 * k, x = clamp((q - ${FORK}) / ${(1 - FORK).toFixed(3)}, 0.0, 1.0); vec3 rgb = t == 0 ? vec3(1.0, 0.16, 0.12) : t == 1 ? vec3(0.14, 0.95, 0.35) : vec3(0.22, 0.42, 1.0);
    float su = 1.0 - ss(0.030, 0.085, q), fi = b == 0 ? ss(0.90, 0.985, q) : b == 1 ? ss(0.945, 0.985, q) : b == 2 ? ss(0.93, 0.99, q) : 0.0, r = 0.075 + 2.0 * su + 1.5 * fi * (b == 1 ? 1.6 : 1.0), f = float(t) * 2.0944 + q * 190.0;
    p = ejeL(q, b) + vec3(0.0, cos(f), sin(f)) * r + vuelta(q, 6.2, 1.0, 3.2); p = pie(p); c = mix(vec3(0.30, 0.56, 1.0), rgb, max(su, fi)); s = 0.055 * uFino;
    a = ve(q) * uVA * 1.05 * ss(0.010, 0.035, q) * (0.85 + 0.35 * sin(q * 130.0 - uT * 1.6)); a *= x > 0.0 ? mix(0.25, mix(0.34, 1.5, uVisto[b]), ss(0.0, 0.10, x)) : 0.25; a *= b == 3 ? step(q, 0.972) : ss(0.997, 0.975, q); }`, u);
  // The light, when it could finally leave (each on its own, not drawn as rays).
  const rayos = hilos(Math.floor(nHilos * 0.09), 3, `${COMUN} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    vec4 h = h4(id + 170); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz); float L = 6.0 + 18.0 * h.z * h.z, e = fract(h.w + uT * 0.022 * (0.6 + h.y)), d = pow(e, 0.8); p = pie(ejeL(0.200, 0) + n * (1.6 + L * (d + 0.07 * (k - 0.5)))); c = mix(vec3(1.0, 0.56, 0.20), vec3(0.8, 0.10, 0.03), d); s = 0.03; a = ve(0.2) * uResto * 0.75 * sin(3.1416 * k) * pow(1.0 - e, 1.6) * ss(0.0, 0.08, e); }`, u);
  const luces = puntos(nPuntos, `${COMUN} vec3 bola(vec4 h) { float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; return vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz); }
    void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
    vec4 h = h4(id + 23), g = h4(id + 6023); vec3 n = bola(h); int m = id % 20; float q = 0.0; s = 0.06; a = 0.5; vec3 o = vec3(0.0); int b = 0;
    if (m < 4) { q = 0.0; float r = pow(h.z, 1.6); o = n * 6.5 * r * (0.8 + 0.4 * sin(n.x * 4.0 + n.y * 5.0)); c = mix(vec3(1.0, 0.96, 0.88), vec3(1.0, 0.44, 0.10), ss(0.1, 0.9, r)); s = 0.10 + 0.5 * g.x * g.x; a = 0.17 * (1.0 - 0.6 * r); }
    else if (m < 7) { q = 0.09 + 0.112 * h.w; o = n * 4.6 * pow(h.z, 0.45) + 0.8 * sin(vec3(q * 200.0, q * 170.0 + 2.0, q * 230.0)); c = mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.34, 0.08), ss(0.10, 0.20, q)); s = h.w > 0.5 ? 0.0 : 1.4; a = h.w > 0.5 ? 0.0 : 0.0072; q = 0.09 + 0.224 * min(h.w, 0.5); }
    else if (m == 7) { q = 0.292; float r = pow(h.z, 0.35); if (g.x < 0.35) { o = n * 0.5 * h.z; c = vec3(0.72, 0.85, 1.0); s = 0.4; a = 0.2; } else { o = n * 3.4 * r * (1.0 + 0.18 * sin(n.x * 5.0 + 1.0) * sin(n.y * 6.0)); c = vec3(1.0, 0.24, 0.42); a = 0.30; s = 0.10; } }
    else if (m == 8) { q = 0.30 + 0.045 * h.w; o = n * 3.6 * h.z; c = mix(vec3(0.6, 0.78, 1.0), vec3(1.0, 0.5, 0.66), step(0.6, g.y)); s = 0.08 + 0.25 * pow(g.x, 6.0); a = 0.32; }
    else if (m < 14) { q = 0.395; float r = 10.5 * pow(h.z, 0.75), an = floor(g.x * 2.0) * 3.1416 + r * 0.52 - uT * 0.05 + (g.y + g.z - 1.0) * (0.9 + 1.2 * step(0.7, g.w)); o = (GA * cos(an) + GB * sin(an)) * r + cross(GA, GB) * (h.w - 0.5) * (0.5 + 1.6 * exp(-r)); c = mix(vec3(1.0, 0.78, 0.50), mix(vec3(0.45, 0.64, 1.0), vec3(1.0, 0.30, 0.45), step(0.86, g.w)), ss(1.0, 5.0, r)); s = 0.06 + 0.16 * pow(g.z, 8.0); a = 0.13 + 0.12 * ss(1.0, 6.0, r); }
    else if (m == 14) { if (g.x < 0.6) { q = 0.503; float r = pow(h.z, 1.5); o = n * 1.4 * r; c = vec3(1.0, 0.76, 0.36); s = 0.24; a = 0.40 * (1.0 - r); } else { q = 0.503; float r = 1.7 + 2.0 * h.z; o = (GA * n.x + GB * n.y) / max(length(n.xy), 0.1) * r; c = vec3(1.0, 0.62, 0.34); a = 0.26; s = 0.05; } }
    else if (m < 17) { q = 0.612; float r = m == 15 ? 2.4 * pow(h.z, 0.3) : 3.2 + 2.6 * h.z; r *= 1.0 + 0.16 * sin(n.x * 4.0 + 2.0) * sin(n.y * 5.0 + n.z * 3.0); o = n * r; c = m == 15 ? vec3(1.0, 0.20, 0.05) : mix(vec3(0.15, 0.80, 0.70), vec3(1.0, 0.20, 0.32), ss(0.2, 0.8, h.z + 0.25 * n.x)); a = m == 15 ? 0.34 : 0.15; s = 0.12; }
    else if (m == 17) { b = 2; q = 1.0; float r = pow(h.z, 1.5); o = n * 3.6 * r; c = mix(vec3(1.0, 0.95, 0.85), vec3(1.0, 0.40, 0.09), r); s = 0.22; a = 0.36 * (1.0 - 0.7 * r); }
    else if (m == 18) { b = 3; q = 1.0; vec3 v = normalize(uCam - pie(ejeL(1.0, 3))); o = n * 3.4 * (1.0 + 0.10 * sin(n.x * 3.0 + uT * 0.4) + 0.08 * sin(n.y * 4.0 + n.z * 3.0 - uT * 0.3)); float fr = pow(1.0 - abs(dot(pie(n), v)), 2.2); c = mix(vec3(0.62, 0.24, 1.0), vec3(0.50, 0.80, 1.0), 0.5 + 0.5 * sin(5.0 * n.y + uT * 0.5)); a = 0.02 + 0.8 * fr; s = 0.10; }
    else { b = g.x < 0.5 ? 0 : 1; q = 1.0; if (b == 0) { q = 0.90 + 0.10 * h.w; o = n * 3.0 * h.z; c = vec3(1.0, 0.17, 0.05); a = 0.8 * step(h.w * 0.7, g.y) * step(0.5, g.z); s = 0.09; } else { q = 0.97 + 0.05 * h.w; o = n * 7.5 * pow(h.z, 0.7); c = COL[1]; a = 0.45; s = 0.07; } }
    if (m > 16) a *= mix(0.30, 1.4, uVisto[b]); p = pie(ejeL(q, b) + o); a *= ve(min(q, 0.985)) * uResto * uLuz; }`, u, 40);
  // Perhaps, if you wait long enough: from the end of the cold, back towards the beginning.
  const quiza = puntos(150, `${COMUN} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
    float t = (float(id) + 0.5) / 150.0; vec3 A = ejeL(1.0, 0), B = A + vec3(12.0, -19.0, 0.0), D = ejeL(0.0, 0) + vec3(-7.5, -4.0, 0.0), C = D + vec3(-9.0, -40.0, 0.0); t = 0.012 + 0.985 * t; vec3 q = A * pow(1.0 - t, 3.0) + 3.0 * B * t * pow(1.0 - t, 2.0) + 3.0 * C * t * t * (1.0 - t) + D * t * t * t;
    p = pie(q); c = mix(vec3(0.42, 0.62, 1.0), vec3(1.0, 0.80, 0.5), t); s = 0.26; a = uVA * uResto * 1.3 * ss(t - 0.04, t + 0.02, uPunteado) * (0.7 + 0.3 * sin(t * 40.0 - uT * 1.4)); if (id == 0) { p = pie(ejeL(0.985, 0)); c = vec3(0.62, 0.80, 1.0); s = 0.10; a = uVA * uResto * 3.0; } }`, u, 10);
  return { resto, tuyo, rayos, luces, quiza };
}
