import * as THREE from 'three';
import { camino } from '../camino';
import { crearAzul, hiloAzul, hilos, medio, mix, pista, puntos, SOLV, ss, telon, u1, u3, u4, VOL, VOLU, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * What is left (GUION 61–63): dead stars, seen only by the grey threads they leave; one fire, once,
 * that shows what was around; and the hole in the middle, which bends the few threads behind it.
 * The galaxy's middle is at 0.
 */
const S = { uTr: u1(), uGr: u1(), uLado: u1(), uLente: u1(), uFu: u4(20, 6, 26, 0), uFuR: u1(), uFuE: u1(), uSo: u1(), uP0: u4(26, 3, 8, 0), uSaleT: u1() };
const uS = { ...S, ...VOLU } as unknown as Uni, H = hiloAzul();
/** The hole's own radius, and its shadow's. */
const RS = 0.5, SOMBRA = 1.3, CHOCA = 17.6;
export const P0 = new THREE.Vector3(26, 3, 8), VA = new THREE.Vector3(2.3, 0.28, 0.75);
const E0 = new THREE.Vector3(20, 6, 26), FIN = 44;
/** Where your proton is at the end, going straight. */
export const SALE = new THREE.Vector3(19.5, 3.4, 2.7);
const w = (t: number) => [t, SALE.x + VA.x * (t - FIN), SALE.y + VA.y * (t - FIN), SALE.z + VA.z * (t - FIN)];
const via = camino([[-8, 29.4, 2.4, 10], [0, 27.05, 3.42, 8.0], [5, 25.2, 4.6, 10.5], [10, 23.0, 7.4, 18], [14, 21.4, 7.2, 23.6], [18, 20.7, 6.9, 26.9], [22, 18.4, 6.0, 26.6], [26, 11.5, 4.2, 18], [29.6, 3.0, 2.1, 8.4], [32.0, -3.3, 1.1, 3.0], [33.6, -4.0, 0.8, -0.8], [35.2, -1.3, 0.95, -3.4], ...[37.2, 39, 41, 43, 45, 48].map(w)], 1, 768);
/** From where, to where, lens. */
const O = pista([
  [0, 26, 3, 10.35, 26, 3, 8, 52], [3, 26.4, 3.8, 14.5, 25, 3.2, 8, 54], [8, 34, 15, 47, 8, 1, 6, 56], [12, 30, 13, 46, 14, 3.6, 16, 54], [15, 22.5, 7.6, 32.4, 20, 6, 26, 52], [18, 21.3, 6.7, 30.0, 20, 6, 26, 52], [23, 20.6, 6.7, 30.6, 19.4, 6, 25.6, 52], [27, 13.0, 5.0, 21.5, 4, 1.6, 6, 54], [31, 5.0, 2.7, 12.2, 0, 0.1, 0, 54], [36, 1.6, 2.0, 11.2, 0.3, 0.15, 0, 54], [39.5, 3.0, 3.0, 14.0, 6.6, 1.6, 5, 54],
]);
/** Beside it, at the end (and at the beginning of the next act). */
export const LADO = new THREE.Vector3(-0.6, 1.1, 7.0), MIRA = new THREE.Vector3(-1.4, 0, 0);

const RESTO = /* glsl */ `
  uniform float uTr, uGr, uLado, uLente, uFuR, uFuE, uSo; uniform vec4 uFu, uP0;
  const float FALTA = 44.0;
  /** A dead star: round the middle, until something throws it out (or it falls). */
  vec3 resto(int id, float t, out float r0) {
    if (id == 0) { r0 = 26.0; return uP0.xyz + vec3(-0.10, 0.012, 0.03) * t * t * 0.5 - vec3(0.0, 0.0, 0.35) * min(t, 0.0) * 0.0; }
    vec4 h = h4(id + 611), g = h4(id + 60611), e = h4(id + 160611); float r = 3.2 + 40.0 * pow(h.x, 0.72); r0 = r; float ab = 0.42 + 0.5 * ss(8.0, 40.0, r); vec3 n = normalize(vec3((g.x - 0.5) * ab, 1.0, (g.y - 0.5) * ab)), a = normalize(cross(n, vec3(0.31, 0.2, 0.93))), b = cross(n, a);
    bool cae = h.z > 0.60; float te = cae ? 1e4 : 1.5 + 30.0 * pow(h.w, 0.9), f0 = 6.2832 * h.y, om = 2.1 / (2.4 + r * 0.42), T = min(t, te); r = cae ? r * mix(1.0, 0.30 + 0.35 * g.z, ss(22.0 + 6.0 * g.w, 42.0, t)) : r; float f = f0 + om * T * (cae ? 1.0 + 0.6 * ss(22.0, 40.0, t) : 1.0);
    vec3 p = (a * cos(f) + b * sin(f)) * r * vec3(1.0, 0.85, 1.0) + n * (g.z - 0.5) * r * 0.12; if (t > te) { float x = t - te; vec3 v = (b * cos(f) - a * sin(f)) * om * r * (1.2 + 0.9 * e.x) + n * (e.y - 0.5) * 2.0; p += v * x * (1.0 + 0.05 * x); } return p; }
  /** Heavy things bend what is behind them. */
  vec3 lente(vec3 p, out float detras) { vec3 v = p - uCam; float D = length(uCam); vec3 ax = -uCam / D; float z = dot(v, ax); detras = step(D, z); if (uLente <= 0.0 || z <= D) return p; vec3 b = v - ax * z; float l = max(length(b), 1e-4), th = l / z, e2 = uLente * 2.0 * ${RS.toFixed(2)} * (z - D) / (D * z), t2 = 0.5 * (th + sqrt(th * th + 4.0 * e2)); return uCam + ax * z + b * (t2 / th); }
`;
let todas: Pieza[] = [], lej: Pieza, cer: Pieza, som: ReturnType<typeof telon>, par: Pieza, sol: ReturnType<typeof telon>, ms: ReturnType<typeof medio>, motas: Pieza, caida: Pieza, brillo: Pieza, azul: Pieza;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3();

export const restos: Acto = {
  id: 'restos', dura: FIN,
  voces: [[1.8, 12, 'Las estrellas muertas', 'Quedan restos que se enfrían, y la galaxia se evapora.'], [15, 25, 'Un fuego raro', 'A veces dos estrellas fallidas chocan y se encienden un rato.'], [28, 41, 'Todo cae al centro', 'Lo que no escapa cae en el agujero negro del centro.']],
  eras: [[0, 'Las estrellas muertas', 'VI', 'T'], [14, 'Un fuego raro', 'VI', 'T'], [26, 'Todo cae al centro', 'VI', 'T']],
  hora: (t) => [3, pista([[0, 14.2], [7, 16.5], [14, 19.1], [20, 20.2], [26, 22.1], [36, 24.6], [44, 27.1]])(t)[0]],
  escena: (t) => (t < 14.5 ? 'degenerada' : t < 26 ? 'Un fuego raro' : 'Todo cae al centro'),
  crear(c) {
    const hilo = (lado: number) => {
      const o = hilos(Math.floor(1400 * c.q), c.movil ? 60 : 96, `${RESTO} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
        vec4 g = h4(id + 77), m = h4(id + 4477); float r0, d, L = 1.8 + 7.5 * m.x * m.x + 1.5 * ss(4.0, 14.0, uTr); if (id == 0) L = min(9.0, uTr + 0.4); vec3 q = resto(id, uTr - L * k, r0); p = lente(q, d); float fr = distance(q, uFu.xyz);
        c = mix(mix(vec3(0.34, 0.40, 0.50), vec3(0.58, 0.42, 0.33), m.y), vec3(0.24, 0.27, 0.34), ss(6.0, 40.0, uTr) * 0.7); a = uGr * 0.34 * (0.35 + 1.1 * g.x * g.x) * pow(1.0 - k, 1.25) * ss(0.0, 0.015, k); if (id == 0) a = 0.55 * ss(0.3, 3.0, uTr) * pow(1.0 - k, 1.2);
        // (The fire shows what is near it.)
        float il = uFuE * 9.0 / (4.0 + fr * fr); c = mix(c, vec3(1.0, 0.20, 0.06), min(il * 1.2, 0.9)); a *= 1.0 + 5.0 * il; float cer = ss(22.0, 6.0, length(q)) * uLente, z = distance(p, uCam); a *= mix(1.0, step(g.w, 0.62) * (0.35 + 1.5 * cer), uLente); if (id > 0) a *= ss(3.0, 13.0, z) * mix(1.0, ss(4.0, 11.0, z), uLente); a *= 1.0 + 3.0 * exp(-k * 60.0); s = 0.018 + 0.012 * g.y; a *= mix(d, 1.0 - d, uLado); }`, { ...uS, uLado: { value: lado } }, 5);
      return o;
    };
    lej = hilo(0); cer = hilo(1);
    // The hole: seen because nothing is.
    som = telon(`${RESTO} vec4 cielo(vec3 d, vec2 uv) { float D = length(uCam), b = dot(-uCam, d); if (b < 0.0 || uSo <= 0.0) return vec4(0.0); float r = length(uCam + d * b), px = 2.0 * D / uFocal; float al = ss(${SOMBRA.toFixed(2)} + px * 2.0, ${SOMBRA.toFixed(2)} - px, r); return vec4(vec3(0.0), al * uSo); }`, uS);
    // Two that never got to be stars.
    par = { ...hilos(6, 220, `${RESTO} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int i = id & 1, m = id >> 1; float t = uTr - 5.5 * pow(k, 1.3), x = max(${CHOCA.toFixed(1)} - t, 0.0), d = 0.10 + 0.34 * pow(x, 1.25), f = 2.2 + 9.0 / (x + 0.62) + float(i) * 3.14159; vec3 e1 = vec3(0.86, 0.36, -0.36), e2 = vec3(0.10, 0.55, 0.83); p = uFu.xyz + (e1 * cos(f) + e2 * sin(f)) * d * vec3(1.0, 0.9, 1.0) + vec3(-1.0, 0.25, 0.2) * (i == 0 ? 1.0 : -1.0) * 0.16 * pow(x, 1.4); c = mix(vec3(0.85, 0.12, 0.05), vec3(0.42, 0.09, 0.07), k); s = m == 0 ? 0.014 : m == 1 ? 0.06 : 0.26; a = (m == 0 ? 1.1 : m == 1 ? 0.16 : 0.022) * ss(11.0, 14.5, uTr) * (1.0 - ss(${CHOCA.toFixed(1)}, ${(CHOCA + 1.2).toFixed(1)}, uTr)) * pow(1.0 - k, 0.8); }`, uS, 12), fija: true };
    // The fire, and the dead things it finds: cinders of stars, frozen worlds.
    const N = 9, B: string[] = [], G = (x: number) => { const v = Math.sin(x * 127.1) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < N; i++) { const f = 0.7 + i * 2.4 + G(i) * 0.6, r = 1.25 + 0.34 * i + G(i + 9), y = (G(i + 20) - 0.5) * 2.0; B.push(`vec4(${(Math.cos(f) * r).toFixed(3)}, ${y.toFixed(3)}, ${(Math.sin(f) * r * 0.9).toFixed(3)}, ${[0.20, 0.10, 0.34, 0.13, 0.26, 0.09, 0.42, 0.16, 0.30][i].toFixed(2)})`); }
    sol = telon(`${VOL}${SOLV}${RESTO} const vec4 BO[${N}] = vec4[${N}](${B.join(', ')});
      vec4 cielo(vec3 d, vec2 uv) { vec3 col = vec3(0.0); float al = 0.0, T = 1e6, rs = length(uCam - uFu.xyz);
        if (uFuE > 0.0) { vec4 s = solv(d, uFu.xyz, uFuR, 2.7, 1.5 * uFuE, 1.1, uTr * 2.4, vec3(1.0, 0.62, 0.46)); col = s.rgb; al = s.a * ss(0.0, 0.05, uFuE); if (al > 0.5) T = rs; }
        for (int i = 0; i < ${N}; i++) { vec3 ce = uFu.xyz + BO[i].xyz + vec3(0.04, 0.012, -0.03) * (uTr - 18.0) * float(i % 3 - 1); float R = BO[i].w; vec3 o = uCam - ce; float b = dot(o, d), D2 = dot(o, o), hh = b * b - D2 + R * R; if (b > 0.0) continue; float r = sqrt(max(D2 - b * b, 0.0)), px = sqrt(D2) / uFocal, bo = clamp(0.5 - (r - R) / (px * 1.6), 0.0, 1.0); if (bo <= 0.0) continue; float t = -b - sqrt(max(hh, 0.0)); if (t > T) continue;
          vec3 n = normalize(o + d * t), x = uCam + d * t, L = uFu.xyz - x; float l2 = dot(L, L); L /= sqrt(l2); bool enana = i % 3 == 1; vec3 pn = n * (enana ? 0.9 : 0.75) + float(i) * 0.37; vec4 g = vo(pn), g2 = vo(GI * pn * 2.7), g3 = vo(pn * 7.0); vec3 e = vec3(0.03, 0.0, 0.0); float al0 = enana ? 0.42 - 0.30 * ss(0.42, 0.75, g.g * 0.7 + g2.g * 0.5) : 0.10 + 0.30 * g.b * g2.b + 0.16 * g2.r - 0.14 * ss(0.5, 0.8, g2.g); al0 *= 0.7 + 0.6 * g3.b;
          vec3 bu = vec3(vo(pn * 2.2 + e.xyy).b - vo(pn * 2.2 - e.xyy).b, vo(pn * 2.2 + e.yxy).b - vo(pn * 2.2 - e.yxy).b, vo(pn * 2.2 + e.yyx).b - vo(pn * 2.2 - e.yyx).b); vec3 m = normalize(n - bu * (enana ? 0.15 : 0.9)); float l = max(dot(m, L), 0.0) * ss(-0.1, 0.2, dot(n, L));
          vec3 s = vec3(1.0, 0.30, 0.11) * max(al0, 0.0) * l * uFuE * 5.2 / (0.4 + l2) + vec3(1.0, 0.22, 0.07) * pow(1.0 - max(dot(n, -d), 0.0), 3.0) * uFuE * 0.10 / (0.5 + l2); col = mix(col, s, bo); al = max(al, bo); T = bo > 0.5 ? t : T; }
        return vec4(col, al); }`, uS);
    ms = medio(c.e, 1.25, [sol.mesh]);
    motas = puntos(Math.floor(9000 * c.q), `${RESTO} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 881), g = h4(id + 8881); float cz = 2.0 * h.x - 1.0, f = 6.2832 * h.y, r = 0.7 + 9.0 * pow(h.z, 0.7); p = uFu.xyz + vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz).xzy * r + 0.3 * sin(vec3(uTr * 0.2 + 9.0 * g.x, uTr * 0.16 + 9.0 * g.y, 9.0 * g.z)); c = mix(vec3(1.0, 0.24, 0.07), vec3(1.0, 0.46, 0.22), g.x); s = 0.006 + 0.03 * pow(g.w, 10.0); float ll = uFuE * ss(r - 1.0, r + 0.5, (uTr - ${CHOCA.toFixed(1)}) * 6.0); a = ll * 4.0 / (0.8 + r * r); }`, uS, 9);
    // What falls: it stretches, shines and is gone.
    caida = hilos(Math.floor(1500 * c.q), 26, `${RESTO} vec3 cae(int e, float l, vec4 g, float t, out float r) { float x = t - (28.6 + 3.9 * float(e)) - l * 3.4 * ss(-3.6, 0.2, t - (28.6 + 3.9 * float(e))), u = max(-x, 0.0); r = 0.62 + 2.5 * pow(u, 0.72); float f = 2.1 * float(e) + 0.9 - 8.4 / (0.62 + r * 0.60), an = 0.10 + 0.05 * r; vec3 n = normalize(vec3(0.35 * sin(float(e) * 2.4), 1.0, 0.42 * cos(float(e) * 1.7))), a = normalize(cross(n, vec3(0.3, 0.1, 0.95))), b = cross(n, a); r += (g.x - 0.5) * an; return (a * cos(f) + b * sin(f)) * r + n * (g.y - 0.5) * an; }
      void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int e = id % 4; vec4 h = h4(id + 3301), g = h4(id + 33301); float r, r2, d, l = h.x * 0.92 + 0.10 * k; p = cae(e, l, g, uTr, r); float x = uTr - (28.6 + 3.9 * float(e)) - l * 3.4 * ss(-3.6, 0.2, uTr - (28.6 + 3.9 * float(e))); p = lente(p, d); float ca = ss(7.0, 1.2, r); c = mix(vec3(0.36, 0.38, 0.44), mix(vec3(1.0, 0.34, 0.09), vec3(1.0, 0.88, 0.70), ss(0.45, 0.95, ca)), ss(0.05, 0.40, ca)); s = 0.012; a = 0.17 * (0.10 + 2.6 * ca * ca) * step(x, 0.0) * ss(11.0, 7.0, r) * sin(3.1416 * k) * ss(24.5, 27.0, uTr) * (0.5 + h.y); float D = length(uCam); a *= 1.0 - d * step(length(cross(p - uCam, uCam / D)) / max(dot(p - uCam, -uCam / D), 0.1) * D, ${SOMBRA.toFixed(2)}); }`, uS, 5);
    brillo = { ...puntos(3, `${RESTO} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = uFu.xyz; float z = distance(p, uCam), f = exp(-pow((uTr - ${(CHOCA + 0.25).toFixed(2)}) / 0.42, 2.0)); c = id == 0 ? vec3(1.0, 0.86, 0.74) : vec3(1.0, 0.36, 0.14); s = id == 0 ? 0.5 : id == 1 ? 2.4 : 9.0; a = f * (id == 0 ? 3.0 : id == 1 ? 0.7 : 0.16); }`, uS, 900), fija: true };
    azul = crearAzul(via.glsl, H, via.u as unknown as Uni, 420, 9, 1.4);
    return (todas = [lej, { mesh: som.mesh, mirar: (k) => som.mirar(k) }, cer, caida, { mesh: ms.mesh, antes: ms.antes, soltar: ms.soltar, mirar: (k) => sol.mirar(k) }, motas, par, brillo, azul]);
  },
  cuadro(t, amb, c) {
    S.uTr.value = t; S.uGr.value = ss(1.5, 7.5, t) * (1 - ss(37.5, 42.6, t)); S.uFu.value.set(E0.x, E0.y, E0.z, 0);
    const ar = ss(CHOCA + 0.1, CHOCA + 1.4, t), ap = ss(21, 25.6, t);
    S.uFuE.value = ar * (1 - ap) * (1 + 0.05 * Math.sin(amb * 5.1) + 0.12 * Math.sin(amb * 1.7) * ap); S.uFuR.value = 0.12 + 0.50 * ar * (1 + 0.10 * Math.exp(-(t - CHOCA) * 0.9) * Math.sin((t - CHOCA) * 7)) - 0.14 * ap;
    S.uLente.value = ss(25, 30, t); S.uSo.value = ss(24.5, 28, t) * (1 - ss(41, 43, t));
    via.en(t, h);
    const [x, y, z, a, b, d, f] = O(t), k = ss(36.5, 42.5, t);
    p.set(x, y, z).lerp(q.copy(h).add(LADO), k); const m = q.set(a, b, d).lerp(new THREE.Vector3().copy(h).add(MIRA), k);
    p.x += 0.05 * Math.sin(amb * 0.21) * (1 - k) * ss(2, 6, t);
    c.camara(p, m, mix(f, 50, k), 0, undefined, 1.35);
    const de = Math.min(p.distanceTo(h), 24); H.uHiT.value = t; H.uHiL.value = mix(3, 7, ss(2, 10, t)); H.uHiR.value = mix(de * 0.0055, 0.075 * 0.7, k); H.uHiV.value = mix(2.6, 6, ss(30, 42, t)); H.uHiG.value = mix(de * 0.12, 0.84, k); H.uHiF.value = 0; H.uHiA.value = 0.62 * ss(1, 4, t); H.uHiQ.value = 0.12;
    // (Behind the hole there is nothing to see.)
    let vi = 1; { const D = p.length(), L = q.copy(h).sub(p).length(); q.divideScalar(L); const bb = -p.dot(q); if (S.uSo.value > 0.1 && bb > 0 && bb < L && Math.sqrt(Math.max(0, D * D - bb * bb)) < SOMBRA) vi = 0; }
    c.azul(h, vi, mix(0.8, 1, k));
    ver(todas, [S.uGr.value > 0.002 && lej, S.uSo.value > 0.002 && todas[1], S.uGr.value > 0.002 && cer, t > 25 && t < 42 && caida, t > 13 && t < 27.5 && todas[4], t > CHOCA && t < 27 && motas, t > 11 && t < CHOCA + 1.2 && par, t > CHOCA - 1.5 && t < CHOCA + 2.5 && brillo, H.uHiA.value > 0.003 && azul]);
    return { expo: 1.15, bloom: 0.42, radio: 0.7, umbral: 0.16, vineta: 0.42, sombra: 0.2 };
  },
};
void u3;
