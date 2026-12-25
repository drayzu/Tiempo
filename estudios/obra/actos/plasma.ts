import * as THREE from 'three';
import { crearAzul, hiloAzul, hilos, medio, mix, pista, puntos, RUIDO, ss, telon, u1, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * From the first fire to one electron for each proton (GUION 10–15): light that does not feel time;
 * the honey in which threads are born; the loose pieces; the three that become yours; and the rain of
 * flashes that leaves almost nothing.
 */
const P = { uTp: u1(), uRa: u1(), uSo: u1(), uMiel: u1(), uMi2: u1(), uFon: u1(), uFonK: u1(1.6), uTres: u1(), uTubo: u1(), uPares: u1(), uEl: u1(), uElA: u1(), uCab: { value: new THREE.Vector3() } };
const uP = P as unknown as Uni, H = hiloAzul();
export const NACE = 53.5;
/** Where yours is, at each second. */
export const cab = (t: number, o = new THREE.Vector3()) => { const x = t - NACE; return o.set(0.42 * x, 0.30 * Math.sin(x * 0.21) + 0.02 * x, 0.42 * Math.sin(x * 0.16 + 0.5) - 0.2); };
const RUTA = /* glsl */ `
  uniform float uTp, uRa, uSo, uMiel, uMi2, uFon, uFonK, uTres, uTubo, uPares, uEl, uElA; uniform vec3 uCab;
  vec3 ruta(float q) { float x = q - ${NACE.toFixed(1)}; return vec3(0.42 * x, 0.30 * sin(x * 0.21) + 0.02 * x, 0.42 * sin(x * 0.16 + 0.5) - 0.2); }
  /** They pull away, and the pull itself brings them back. */
  float suelto(float q) { float x = max(q - ${NACE.toFixed(1)}, -4.0); return 0.075 + 2.1 * exp(-max(x, -1.6) * 0.62) * (0.75 + 0.25 * sin(x * 2.1)) + 0.30 * exp(-pow((x - 5.6) / 0.55, 2.0)) + 0.24 * exp(-pow((x - 8.3) / 0.45, 2.0)) + 0.13 * exp(-pow((x - 10.4) / 0.4, 2.0)); }
  vec3 esfera(vec4 h) { float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; return vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz); }
`;
let fondo: ReturnType<typeof telon>, mf: ReturnType<typeof medio>, rayas: Pieza, sopa: Pieza, cerca: Pieza, tres: Pieza, tubo: Pieza, pares: Pieza, fot: Pieza, des: Pieza, pares2: Pieza, fot2: Pieza, des2: Pieza, el: Pieza, todas: Pieza[] = [];
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3();
const LT = pista([[0, -31.2], [9, -20], [16, -13.2], [20, -11.6], [33, -9.6], [44, -6.4], [54, -5], [70, -4.6], [74, -4.4], [90, -3.6], [94, 0], [102, 1.2]]);

/** Those that meet, and end: `T` when, `M` where. */
const cita = (semilla: number, t0: number, dura: number, radio: number) => `${RUTA}
  float cuando(int i) { return ${t0.toFixed(1)} + ${dura.toFixed(1)} * pow(h4(i * 3 + ${semilla}).x, 1.9); }
  vec3 donde(int i) { vec4 h = h4(i * 5 + ${semilla + 7001}); return ruta(${(t0 + 7).toFixed(1)}) + esfera(h) * (0.9 + ${radio.toFixed(1)} * pow(h.z, 0.7)); }`;
function ola(n: number, semilla: number, t0: number, dura: number, radio: number, vel: number, claro: boolean) {
  const C = cita(semilla, t0, dura, radio);
  const hebras = hilos(n * 2, 12, `${C} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    int i = id / 2; bool anti = (id & 1) == 1; vec4 g = h4(i * 7 + ${semilla + 333}), g2 = h4(id * 11 + ${semilla + 77}); float T = cuando(i), t = min(uTp, T) - (${claro ? '0.35' : '0.9'} + ${claro ? '0.5' : '1.4'} * g.w) * k, x = T - t; vec3 d = esfera(g2), e = normalize(cross(d, vec3(0.2, 0.9, 0.36)));
    float f = x * ${claro ? '9.0' : '4.2'} * (anti ? -1.0 : 1.0) + g.z * 6.0; p = donde(i) + d * x * ${vel.toFixed(2)} * (0.6 + 0.8 * g.y) * (1.0 - exp(-x * 2.5) * 0.6) + (e * cos(f) + cross(d, e) * sin(f)) * ${claro ? '0.05' : '0.075'} * (1.0 - exp(-x * 3.0));
    c = ${claro ? 'anti ? vec3(1.0, 0.72, 0.86) : vec3(0.78, 0.95, 1.0)' : 'anti ? mix(vec3(1.0, 0.42, 0.10), vec3(1.0, 0.20, 0.36), g.z) : mix(vec3(0.20, 0.50, 1.0), vec3(0.45, 0.72, 1.0), g.z)'}; s = ${claro ? '0.005' : '0.013'}; float ap = ss(${(t0 - (claro ? 1 : 5)).toFixed(1)}, ${(t0 - 0.2).toFixed(1)}, uTp - g.x * ${claro ? '0.5' : '2.0'}); a = ap * ${claro ? '0.75' : '0.85'} * pow(1.0 - k, 1.2) * exp(-max(uTp - T, 0.0) * 3.5) * (0.35 + 0.9 * g.y); }`, uP);
  const rayos = hilos(n * 2, 3, `${C} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    int i = id / 2; float x = uTp - cuando(i); vec3 d = esfera(h4(i * 13 + ${semilla + 91})) * ((id & 1) == 1 ? -1.0 : 1.0); float l = max(x, 0.0) * 19.0; p = donde(i) + d * max(l - 3.2 * k, 0.0); c = mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.70, 0.40), k); s = ${claro ? '0.005' : '0.008'}; a = step(0.0, x) * ${claro ? '0.45' : '0.75'} * exp(-x * 4.2) * (1.0 - k); }`, uP);
  const golpes = puntos(n, `${C} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { float x = uTp - cuando(id); vec4 g = h4(id * 7 + ${semilla + 333}); p = donde(id); float o = exp(-max(x, 0.0) * 6.0); s = ${claro ? '0.09' : '0.22'} * (0.5 + 1.3 * g.w * g.w) * (0.55 + 1.6 * (1.0 - o)); c = mix(vec3(1.0, 0.62, 0.30), vec3(1.0, 0.96, 0.90), o); a = step(0.0, x) * o * ${claro ? '1.8' : '2.6'}; }`, uP, 46);
  return [hebras, rayos, golpes] as Pieza[];
}

export const plasma: Acto = {
  id: 'plasma', dura: 102,
  voces: [[1.5, 16.5, 'Nada pesa', 'Todavía nada tiene masa. Todo vuela a la velocidad de la luz.'], [18.5, 32.5, 'El Higgs se enciende', 'De pronto, las cosas pesan. Sin esto no habría átomos, ni tú.'], [35, 51, 'El plasma de quarks', 'Hace demasiado calor para que exista un protón. Solo hay sus piezas, sueltas.'], [54, 72.5, 'Ahí está', 'Los quarks quedan presos de a tres. Uno de esos tríos es tu protón: el que buscábamos.'], [75, 91, 'Una de cada mil millones', 'Materia y antimateria se destruyen en destellos. Sobra una partícula de cada mil millones: de ese sobrante estás hecho.'], [92.5, 101, 'Los electrones también', 'Después les toca a los electrones. Sobra justo uno por cada protón.']],
  eras: [[18, 'El Higgs', 'I', 'O'], [34, 'Los quarks', 'I', 'O'], [74, 'Materia y antimateria', 'I', 'T']],
  hora: (t) => [0, LT(t)[0]],
  escena: (t) => (t < 18 ? 'Nada pesa' : t < 34 ? 'El Higgs se enciende' : t < 52 ? 'quarks' : t < 74 ? 'Ahí está' : t < 92 ? 'aniquilacion' : 'Los electrones también'),
  crear(c) {
    // The heat of everything, and the honey.
    fondo = telon(`${RUIDO} uniform float uFon, uFonK, uMiel, uMi2; float miel(vec3 d, out float a) { vec3 q = d * 1.55 + vec3(0.0, uT * 0.020, 0.0); a = fb(q + vec3(0.0, uT * 0.03, 0.0)); float b = fb(q * 1.25 + 2.4 * a + vec3(4.0, -uT * 0.05, 1.0)); return fb(vec3(q.x * 1.5, q.y * 0.62, q.z * 1.5) + 2.3 * b); }
    vec4 cielo(vec3 d, vec2 uv) {
      vec3 col = vec3(0.0); float A = uRes.x / uRes.y, r = length(uv * vec2(A, 1.0)) / length(vec2(A, 1.0));
      if (uFon > 0.001) { float w = fb(d * 2.3 + vec3(uT * 0.03, 0.0, uT * 0.02)), v = fb(d * 4.7 + 2.0 * w); col += brasa(uFonK * (0.7 + 0.7 * v)) * uFon * (0.15 + 2.4 * v * v * w * 1.7); }
      float al = 0.0;
      if (uMiel > 0.001) {
        // It comes in from every side, thick, folding over itself.
        vec3 ar = normalize(cross(d, vec3(0.0, 1.0, 0.0))), ab = cross(ar, d); float a, h0 = miel(d, a), a1, hx = miel(normalize(d + ar * 0.012), a1), hy = miel(normalize(d + ab * 0.012), a1), fr = uMiel * 2.4 - 1.35 * (1.0 - r) - 1.1 * (a - 0.45) - 0.12, en = ss(0.0, 0.22, fr); fr = min(fr, 1.0);
        float grosor = ss(0.0, 0.7, fr); vec3 n = normalize(vec3((h0 - hx) * 9.0, (h0 - hy) * 9.0, 1.0)); n = normalize(n + vec3(uv * vec2(-0.2, 0.2), 0.0)); float al1 = pow(max(dot(reflect(vec3(0.0, 0.0, -1.0), n), normalize(vec3(-0.35, 0.62, 0.70))), 0.0), 26.0), al2 = pow(max(dot(reflect(vec3(0.0, 0.0, -1.0), n), normalize(vec3(0.7, -0.2, 0.68))), 0.0), 10.0);
        // (Thin honey lets the light through; thick honey keeps it.)
        vec3 mi = mix(vec3(0.80, 0.27, 0.018), vec3(0.13, 0.022, 0.001), ss(0.34, 0.64, h0)) * mix(0.34, 0.24, grosor); mi += vec3(1.0, 0.70, 0.28) * al1 * 0.75 + vec3(1.0, 0.38, 0.05) * al2 * 0.13; float bo = exp(-pow((fr - 0.07) / 0.055, 2.0)); mi += vec3(1.0, 0.50, 0.10) * bo * 0.30;
        col = mix(col, mi, en * uMi2) ; al = en * uMi2 * 0.62; }
      return vec4(col, al); }`, { uFon: P.uFon, uFonK: P.uFonK, uMiel: P.uMiel, uMi2: P.uMi2 });
    mf = medio(c.e, 2, [fondo.mesh]);
    // Lines without tip or tail; where the honey reaches them, they stop being lines.
    rayas = hilos(Math.floor(3000 * c.q), 28, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id + 61), g = h4(id + 6061); bool luz = h.w < 0.10; vec3 lado = vec3((h.x - 0.5) * 30.0, (h.y - 0.5) * 18.0, 0.0); float TH = 19.5 + 7.5 * (1.0 - min(1.0, length(lado.xy) / 14.0)) + 1.6 * g.w; float per = 1.6 + 2.6 * g.x, tt = luz ? uTp : min(uTp, TH), fa = tt / per + g.y, e = fract(fa); vec4 w = h4(id * 89 + int(floor(fa)) * 7331 + 5);
      vec3 o = vec3((w.x - 0.5) * 30.0, (w.y - 0.5) * 18.0, -13.0 * h.z + 2.0), d = normalize(esfera(w.zwxy)); float F = luz ? 0.0 : ss(TH, TH + 3.8, uTp), Q = 1.0 - pow(1.0 - F, 5.0), x = max(uTp - TH, 0.0), cen = 0.55 * x - 1.6 * (w.z - 0.5), l = 0.9 + 1.7 * g.z, U = mix(mix(46.0, -46.0, k), cen - l * k, Q);
      vec3 e1 = normalize(cross(d, vec3(0.31, 0.85, 0.42))), e2 = cross(d, e1); p = o + d * U + F * (e1 * (0.55 * sin(U * 0.9 + g.x * 9.0) + 0.2 * sin(U * 2.3 + g.z * 9.0)) + e2 * 0.55 * cos(U * 0.8 + g.y * 9.0));
      vec3 vivo3 = 0.5 + 0.5 * cos(6.2832 * (g.z + vec3(0.0, 0.33, 0.67))); vivo3 = pow(vivo3, vec3(1.7)); int cl = id % 3; vec3 rgb = cl == 0 ? vec3(1.0, 0.16, 0.10) : cl == 1 ? vec3(0.14, 0.95, 0.32) : vec3(0.20, 0.38, 1.0); c = mix(vivo3, mix(vec3(1.0, 0.72, 0.26), rgb, ss(30.0, 35.0, uTp)), F); if (luz) c = vec3(1.0, 0.98, 0.94);
      float vi = sin(3.1416 * e); vi = mix(vi * vi, 1.0, F); s = 0.010 + 0.016 * pow(g.w, 4.0); a = uRa * vi * (0.024 + 0.56 * pow(g.w, 7.0)) * mix(1.0, 3.2 * pow(1.0 - k, 1.3), Q) * ss(46.0, 16.0, distance(uCam, p)); if (luz) a *= 0.8; }`, uP, 9);
    // The soup: they cross without touching.
    const SOPA = `${RUTA} vec3 cuarc(int id, float t) { vec4 h = h4(id + 17), g = h4(id + 1717), w = h4(id + 27717); vec3 o = (h.xyz - 0.5) * vec3(17.0, 11.0, 17.0); vec3 q = o + 1.5 * vec3(sin(t * (0.5 + 0.7 * g.x) + 6.3 * g.y), sin(t * (0.5 + 0.7 * g.z) + 6.3 * g.w), sin(t * (0.5 + 0.7 * g.y) + 6.3 * g.x)) + 0.32 * vec3(sin(t * 2.7 + 9.0 * w.x), cos(t * 2.4 + 9.0 * w.y), sin(t * 3.0 + 9.0 * w.z)); return q; }
      vec3 caja(vec3 o, vec3 ref) { vec3 L = vec3(17.0, 11.0, 17.0); return floor((uCam - ref) / L + 0.5) * L; } vec3 rgbDe(int id) { int cl = id % 3; return cl == 0 ? vec3(1.0, 0.13, 0.07) : cl == 1 ? vec3(0.12, 0.95, 0.28) : vec3(0.18, 0.34, 1.0); }`;
    sopa = hilos(Math.floor(7200 * c.q), 16, `${SOPA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 g = h4(id + 3717); float t = uTp * 0.8; vec3 h0 = cuarc(id, t); p = cuarc(id, t - (0.5 + 1.3 * g.x) * k) + caja(h0, h0); float d = distance(uCam, h0 + caja(h0, h0)); c = rgbDe(id); c = mix(c, vec3(1.0), 0.25 * pow(1.0 - k, 6.0)); s = 0.014; a = uSo * (0.20 + 0.9 * g.y * g.y) * pow(1.0 - k, 1.2) * ss(8.6, 4.5, d) * ss(0.5, 1.6, d); }`, uP, 8);
    cerca = hilos(Math.floor(64 * c.q), 18, `${SOPA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 g = h4(id + 909); id += 50000; float t = uTp * 0.8; vec3 h0 = cuarc(id, t); h0 *= vec3(0.35, 0.40, 0.35); p = cuarc(id, t - 1.6 * k) * vec3(0.35, 0.40, 0.35); vec3 L = vec3(5.95, 4.4, 5.95); p += floor((uCam - h0) / L + 0.5) * L; float d = distance(uCam, p); c = rgbDe(id); s = 0.012 + 0.10 / max(d, 0.4) * 0.35; a = uSo * 0.13 * sin(3.1416 * min(k + 0.08, 1.0)) * ss(3.2, 1.0, d); }`, uP, 64);
    // Yours.
    tres = crearAzul(RUTA, H, uP, 420, 16, 1.6);
    tubo = hilos(9, 22, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int j = id % 3, m = id / 3; vec3 o = ruta(uTp), v = normalize(ruta(uTp + 0.01) - ruta(uTp - 0.01)), e1 = normalize(cross(v, vec3(0.13, 0.96, 0.24))), e2 = cross(v, e1); float f = float(j) * 2.0944 + uTp * 6.0, r = suelto(uTp); vec3 A = o + (e1 * cos(f) + e2 * sin(f)) * r; p = mix(o, A, k); float w = sin(3.1416 * k); p += (e1 * sin(k * 17.0 + uT * 13.0 + float(id) * 2.1) + e2 * cos(k * 13.0 - uT * 11.0 + float(id) * 1.3) + v * sin(k * 15.0 + uT * 9.0 + float(id))) * w * r * 0.10; c = mix(vec3(1.0, 0.86, 0.62), vec3(0.75, 0.86, 1.0), 0.4 * float(m)); s = 0.005 + 0.012 * float(m); a = uTubo * (0.5 - 0.17 * float(m)) * (0.6 + 0.6 * sin(k * 25.0 - uT * 16.0)); }`, uP);
    [pares, fot, des] = ola(Math.floor(2300 * c.q), 40000, 75.5, 13.5, 13, 0.75, false);
    [pares2, fot2, des2] = ola(Math.floor(2600 * c.q), 90000, 92.4, 6.8, 9, 3.2, true);
    // One electron, that comes and goes and cannot stay.
    el = hilos(2, 90, `${RUTA} vec3 orb(float t) { float x = t - 92.0, f = x * 3.1, r = 0.75 + 0.55 * sin(x * 0.83) + 1.6 * exp(-x * 0.8); vec3 e = vec3(cos(f), 0.62 * sin(f), 0.75 * sin(f + 0.4)) * r; return ruta(t) + giro(e, normalize(vec3(0.3, 0.5, 0.8)), x * 0.35); } void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { p = orb(uTp - 1.5 * k); c = mix(vec3(1.0, 0.97, 0.86), vec3(1.0, 0.86, 0.55), float(id)); s = id == 0 ? 0.0035 : 0.016; a = uElA * (id == 0 ? 0.85 : 0.20) * pow(1.0 - k, 1.5); }`, uP);
    return (todas = [{ mesh: mf.mesh, antes: mf.antes, soltar: mf.soltar, mirar: (k) => fondo.mirar(k) }, rayas, sopa, cerca, tubo, tres, pares, fot, des, pares2, fot2, des2, el]);
  },
  cuadro(t, amb, c) {
    P.uTp.value = t; P.uRa.value = ss(0.4, 4, t) * (1 - ss(35, 41, t)); P.uSo.value = ss(31.5, 37, t) * (1 - 0.86 * ss(50, 57, t)) * (1 - ss(66, 72, t));
    P.uMiel.value = ss(16.5, 27.5, t); P.uMi2.value = ss(16.5, 18, t) * (1 - ss(29, 35.5, t));
    // Inside the fire at first; then the red heat of the plasma, that goes out.
    P.uFon.value = 1.6 * (1 - ss(0, 4.5, t)) + 0.05 * ss(2, 5, t) * (1 - ss(17, 22, t)) + 0.15 * ss(31, 38, t) * (1 - ss(52, 62, t)) + 0.17 * ss(74.5, 77, t) * (1 - ss(77, 89, t)); P.uFonK.value = mix(3.6, 1.15, ss(0, 6, t)) + 0.9 * ss(74, 77, t);
    const vel = (1 - ss(0, 2.2, t)) ** 2;
    c.velo(1.15 * vel, 0.62 * vel, 0.24 * vel);
    H.uHiT.value = t; H.uHiA.value = ss(49, 54, t); H.uHiL.value = mix(3, 26, ss(52, 66, t)); H.uHiC.value = ss(62.5, 68.5, t); H.uHiR.value = 1; H.uHiV.value = 6; H.uHiQ.value = 0.12; H.uHiG.value = mix(1, 0.62, ss(63, 69, t)) * mix(1, 1.6, ss(73, 80, t)); H.uHiA.value *= mix(1, 0.62, ss(63, 69, t));
    P.uTubo.value = ss(54, 57, t) * (1 - ss(66, 70, t)); P.uElA.value = ss(92.5, 95, t);
    cab(t, h);
    const a = ss(47, 57, t), b = ss(72, 80, t), v = ss(84, 91, t);
    // Through the light; through the soup; then around the three, once.
    p.set(0.8 * Math.sin(t * 0.11), 0.4 * Math.sin(t * 0.09 + 1), 6 - 0.16 * t); q.set(2.2 * Math.sin(t * 0.07 + 0.4), 0.7 * Math.sin(t * 0.06), p.z - 8);
    if (t > 34) { const x = t - 34; p.x += 0.02 * x * x * (1 - a); p.z -= 0.034 * x * x * (1 - a); q.x += 1.6 * Math.sin(x * 0.2); q.z -= 0.034 * x * x; }
    const an = 0.75 + 1.25 * ss(52, 74, t) + 0.018 * Math.max(0, t - 66), R = mix(mix(3.7, 1.28, ss(54, 65, t)), 5.2, b) + 1.3 * v - 3.3 * ss(91, 97, t);
    w.set(h.x + Math.cos(an) * R - 0.25 * (1 - b), h.y + R * (0.24 + 0.10 * Math.sin(t * 0.13)), h.z + Math.sin(an) * R);
    p.lerp(w, a); q.lerp(w.copy(h).add(new THREE.Vector3(mix(-0.55, 0, b), 0.02, 0)), a);
    c.camara(p, q, mix(56, 42, a), 0.10 * Math.sin(t * 0.13));
    c.azul(h, ss(65, 69, t) * 0.85, mix(0.8, 0.62, b));
    ver(todas, [(P.uFon.value > 0.002 || P.uMi2.value > 0.002) && todas[0], P.uRa.value > 0.002 && rayas, P.uSo.value > 0.002 && sopa, P.uSo.value > 0.002 && cerca, H.uHiA.value > 0.002 && tres, P.uTubo.value > 0.002 && tubo, t > 69 && t < 94 && pares, t > 75 && t < 94 && fot, t > 75 && t < 94 && des, t > 91 && pares2, t > 92 && fot2, t > 92 && des2, P.uElA.value > 0.002 && el]);
    return { expo: 1.15, bloom: mix(0.45, 0.5, a), radio: 0.7, umbral: 0.12, vineta: 0.45, sombra: 0.55 * ss(20, 26, t) * (1 - ss(33, 37, t)) + 0.4 * ss(75, 77, t) * (1 - ss(84, 88, t)) };
  },
};
