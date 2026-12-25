import * as THREE from 'three';
import { crearAzul, hiloAzul, hilos, medio, mix, pista, puntos, ss, telon, u1, u3, VOL, VOLU, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * Your galaxy (GUION 32–35): small ones fall in and are drawn out into ribbons; two dead stars wind
 * down to a touch, and leave gold; the shaking crosses everything, you too; and the others go.
 * The origin is where the two stars are; the galaxy's centre, C, is off to a side.
 */
const G = { uTg: u1(), uArma: u1(), uGa: u1(), uCint: u1(), uOrb: u1(), uNata: u1(), uDos: u1(), uChi: u1(), uKil: u1(), uKiA: u1(), uOro: u1(), uRw: u1(0), uOnA: u1(), uE1: u3(1), uE2: u3(0, 1), uExp: u1(), uExA: u1(), uLejG: u1(), uNube: u1(), uCab: u3(), uAleja: u1() };
const uG = { ...G, ...VOLU } as unknown as Uni, H = hiloAzul();
const C = new THREE.Vector3(-1650, -14, 860), TOCA = 33.2, CS = C.toArray().map((v) => v.toFixed(1)).join(', ');
const RUTA = /* glsl */ `
  uniform float uTg, uArma, uGa, uCint, uOrb, uNata, uDos, uChi, uKil, uKiA, uOro, uRw, uOnA, uExp, uExA, uLejG, uNube, uAleja; uniform vec3 uE1, uE2, uCab;
  const vec3 CG = vec3(${CS});
  /** The space it crosses is stretched one way and squeezed the other. */
  vec3 onda(vec3 p) { if (uOnA < 0.001) return p; float R = length(p), s = 1.0 - R / max(uRw, 1.0), w = uOnA * sin(s * 17.0) * ss(0.0, 0.10, s) * exp(-max(s, 0.0) * 2.6); vec3 v = p - uCam; return p + w * (uE1 * dot(v, uE1) - uE2 * dot(v, uE2)); }
  float vuelta(float r) { return 0.11 * 3000.0 / (r + 420.0); }
  vec3 disco(float r, float an, float y) { return CG + vec3(cos(an) * r, y, sin(an) * r); }
  /** The arms: where the stars crowd as they pass. */
  float brazo(float r, float an) { float f = an - 3.1 * log(r / 500.0 + 0.35) + uTg * 0.035; return 0.62 * pow(0.5 + 0.5 * cos(2.0 * f), 2.2) + 0.38 * pow(0.5 + 0.5 * cos(4.0 * f + 1.1), 3.0) * ss(700.0, 1800.0, r); }
  vec3 ruta(float q) { float s = ss(20.5, 25.0, q) * (1.0 - ss(38.0, 45.0, q)); float r = 1860.0 + 180.0 * sin(q * 0.21), an = -0.4796 - (q - 29.0) * vuelta(1860.0); vec3 g = disco(r, an, 60.0 * sin(q * 0.4)), l = vec3(1.9 + 0.35 * (q - 30.0) * 0.4, 1.35 + 0.10 * sin(q * 0.6), 1.2 - 0.10 * (q - 30.0)); return onda(mix(g, l, s)); }
  float suelto(float q) { return 0.06; }
`;
const ruta = (q: number, o: THREE.Vector3) => { const s = ss(20.5, 25, q) * (1 - ss(38, 45, q)), r = 1860 + 180 * Math.sin(q * 0.21), an = -0.4796 - (q - 29) * ((0.11 * 3000) / (1860 + 420)); o.set(C.x + Math.cos(an) * r, C.y + 60 * Math.sin(q * 0.4), C.z + Math.sin(an) * r); return o.set(mix(o.x, 1.9 + 0.14 * (q - 30), s), mix(o.y, 1.35 + 0.1 * Math.sin(q * 0.6), s), mix(o.z, 1.2 - 0.1 * (q - 30), s)); };
let todas: Pieza[] = [], est: Pieza, cint: Pieza, orb: Pieza, dos: Pieza, nieve: Pieza, expa: Pieza, cab: Pieza, azul: Pieza;
let nata: ReturnType<typeof telon>, mn: ReturnType<typeof medio>, par: ReturnType<typeof telon>, mp: ReturnType<typeof medio>, nub: ReturnType<typeof telon>, mu: ReturnType<typeof medio>;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3(), d = new THREE.Vector3();
//               t   log d  elev  azim  near the pair  fov  roll
const VIA = pista([[0, 9.95, 0.95, 2.2, 0, 44, 0.75], [8, 9.22, 0.72, 2.5, 0, 42, 0.35], [15, 8.55, 0.40, 2.95, 0.15, 44, 0.1], [20.5, 7.2, 0.34, 3.3, 0.92, 46, 0], [25.5, 1.45, 0.62, 3.6, 1, 46, 0.12], [31, 0.98, 0.40, 4.1, 1, 44, 0.18], [33.4, 1.25, 0.34, 4.3, 1, 46, 0.12], [38, 2.35, 0.30, 4.6, 1, 48, 0.05], [43, 7.2, 0.42, 4.8, 0.8, 46, 0], [48, 8.95, 0.52, 5.2, 0, 44, 0], [54, 8.95, 0.30, 5.6, 0, 50, 0], [60, 8.98, 0.20, 5.9, 0, 52, 0], [63, 8.4, 0.24, 6.0, 0.3, 48, 0], [66, 5.6, 0.22, 6.1, 1, 46, 0]]);
const LT = pista([[0, 16.6], [22, 17.1], [40, 17.36], [54, 17.42], [66, 17.45]]);

export const vialactea: Acto = {
  id: 'vialactea', dura: 66,
  voces: [[2, 20, 'La Vía Láctea se arma', 'Tu galaxia crece tragándose otras más pequeñas. Tu protón viaja en su gas.'], [24.5, 38.6, 'El oro', 'Dos estrellas muertas giran hasta chocar. Así nace buena parte del oro. Quizá el de un anillo que conoces.'], [41.5, 52.8, 'El espacio tiembla', 'El choque hace temblar el espacio. Temblores así te cruzan, y no los sientes.'], [55, 65, 'La expansión acelera', 'Desde aquí, el universo crece cada vez más rápido. Nadie sabe bien por qué.']],
  eras: [[0, 'La Vía Láctea', 'IV', 'O'], [22, 'El oro', 'IV', 'O'], [54, 'La expansión acelera', 'IV', 'O']],
  hora: (t) => [0, LT(t)[0]],
  escena: (t) => (t < 22 ? 'via-lactea' : t < 40 ? 'El oro' : t < 54 ? 'El espacio tiembla' : 'La expansión acelera'),
  crear(c) {
    // The light of all the stars too small to tell apart, and the dust that hides them.
    nata = telon(`${VOL}${RUTA} vec4 cielo(vec3 d, vec2 uv) { float ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)); vec3 o = uCam - CG; float Y = 420.0, t0, t1; if (abs(d.y) < 1e-4) d.y = 1e-4; float a = (Y - o.y) / d.y, b = (-Y - o.y) / d.y; t0 = max(min(a, b), 0.0); t1 = max(a, b); if (t1 <= 0.0) return vec4(0.0); float B = dot(o.xz, d.xz), A = dot(d.xz, d.xz), CC = dot(o.xz, o.xz) - 3900.0 * 3900.0, hh = B * B - A * CC; if (hh <= 0.0) return vec4(0.0); hh = sqrt(hh); t0 = max(t0, (-B - hh) / A); t1 = min(t1, (-B + hh) / A); if (t1 <= t0) return vec4(0.0);
      float N = ${c.movil ? '26.0' : '38.0'}, dt = (t1 - t0) / N; vec3 s = vec3(0.0); float al = 0.0; for (float i = 0.0; i < N; i++) { vec3 x = o + d * (t0 + (i + ru) * dt); float r = length(x.xz), an = atan(x.z, x.x), br = brazo(r, an); vec3 g = vec3(x.xz * mat2(cos(uTg * 0.03), sin(uTg * 0.03), -sin(uTg * 0.03), cos(uTg * 0.03)), x.y * 1.3).xzy; float n = nubes(g * 0.00042), he = hebra(g * 0.00036 + 0.2), hz = exp(-abs(x.y) / 95.0), gr = uArma;
        float R = r / gr, e = exp(-R / 1150.0) * ss(3800.0, 2600.0, R) * hz, bul = exp(-length(x * vec3(1.0, 1.35, 1.0)) / (170.0 * gr)); float du = br * ss(260.0, 700.0, r) * exp(-R / 1500.0) * exp(-abs(x.y) / 38.0) * (0.10 + 3.6 * ss(0.30, 0.62, he));
        vec3 l = mix(vec3(1.0, 0.70, 0.42), vec3(0.36, 0.55, 1.0), ss(300.0, 1500.0, R)) * e * (0.10 + 2.5 * br * br) * (0.25 + 1.5 * n * n) + vec3(1.0, 0.66, 0.36) * bul * 0.85 + vec3(1.0, 0.16, 0.30) * e * br * pow(max(n - 0.42, 0.0) * 3.2, 3.0) * 2.0 * ss(500.0, 1000.0, r); s += (1.0 - al) * l * dt; al += (1.0 - al) * (1.0 - exp(-du * dt * 0.0075)); }
      return vec4(s * uNata * 0.0022, al * min(uNata, 1.0) * 0.92); }`, uG);
    mn = medio(c.e, c.movil ? 2.2 : 1.8, [nata.mesh]);
    const HUE = 'mix(vec3(1.0, 0.76, 0.50), vec3(0.58, 0.75, 1.0), ss(200.0, 1700.0, r0))';
    est = puntos(Math.floor(110000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 8301), g = h4(id + 98301); float r0 = min(-760.0 * log(1.0 - h.x * 0.992), 3700.0), r = r0 * uArma, an = h.y * 6.2832 - uTg * vuelta(r0), y = (g.x + g.y - 1.0) * (60.0 + 190.0 * exp(-r0 / 240.0)); float ex = 0.12 * sin(an * 1.4 + g.z * 6.3); r *= 1.0 + ex; float br = brazo(r, an); p = onda(disco(r, an, y)); c = ${HUE}; bool jo = g.w > 0.86; if (jo) c = g.z < 0.35 ? vec3(1.0, 0.30, 0.42) : vec3(0.55, 0.74, 1.0); float d = distance(uCam, p); s = 3.4 + 7.0 * pow(g.z, 10.0); a = uGa * (jo ? 2.6 * pow(br, 1.5) : 0.30 + 0.8 * br) * (0.35 + 0.65 * g.y); a *= ss(20.0, 160.0, d); }`, uG, 8);
    // The small ones. What was a galaxy is a stream; what was a stream is the halo.
    const ENANA = `vec3 enana(int e, float j1, float j2, vec3 z, float t) { vec4 h = h4(e * 31 + 12001), g = h4(e * 31 + 12777); float ti = -2.0 + 13.0 * h.x, x = max(t - ti, 0.0), R = mix(6800.0 + 3500.0 * g.x, 1500.0 + 1700.0 * g.y, 1.0 - exp(-max(t + 4.0, 0.0) * 0.10)), ro = ss(ti, ti + 9.0, t), lag = (j1 - 0.5) * (0.12 + 5.2 * ro * (0.5 + g.z)); float th = h.y * 6.2832 - (t + 4.0) * 0.36 * pow(4000.0 / R, 0.8) * (0.8 + 0.4 * g.w) + lag; float rr = R * (1.0 + 0.40 * sin(th * 0.72 + h.z * 6.3)) * (1.0 + 0.10 * (j2 - 0.5) * ro); vec3 n = normalize(vec3((h.z - 0.5) * 1.7, 1.0, (h.w - 0.5) * 1.7)), e1 = normalize(cross(n, vec3(0.1, 0.0, 1.0))), e2 = cross(n, e1); return CG + (e1 * cos(th) + e2 * sin(th)) * rr + z * mix(430.0, 150.0, ro); }`;
    cint = puntos(Math.floor(64000 * c.q), `${RUTA}${ENANA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 9301), g = h4(id + 99301); int e = id % 9; vec3 z = (h4(id * 3 + 1).xyz + h4(id * 3 + 2).xyz + h4(id * 3 + 3).xyz - 1.5) * vec3(1.0, 0.7, 1.0); p = onda(enana(e, 0.5 * (h.x + h.y), h.z, z, uTg)); vec4 k = h4(e * 31 + 13001); c = mix(vec3(1.0, 0.80, 0.56), vec3(0.50, 0.72, 1.0), k.x); c = mix(c, vec3(1.0, 0.40, 0.55), step(0.93, g.x)); s = 9.0 + 26.0 * pow(g.y, 9.0); a = uCint * (0.18 + 0.7 * g.z); }`, uG, 6);
    // Every star draws where it goes.
    orb = hilos(Math.floor(1500 * Math.max(c.q, 0.5)), 48, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 10301), g = h4(id + 100301); float t = uTg - 5.5 * k * (0.5 + g.w), r0 = 120.0 + 2900.0 * pow(h.x, 0.8), r = r0 * mix(uArma, 1.0, 0.0) * (1.0 + 0.10 * sin((h.y * 6.2832 - t * vuelta(r0)) * 1.4 + g.z * 6.3)), an = h.y * 6.2832 - t * vuelta(r0); p = onda(disco(r, an, (g.x - 0.5) * 90.0)); c = ${HUE}; s = 2.2; a = uOrb * (0.10 + 0.5 * pow(g.y, 3.0)) * pow(1.0 - k, 1.4); }`, uG, 4);
    // Two dead stars. Each turn is quicker.
    const PAR = `float sep(float q) { return 2.5 * pow(clamp((${TOCA.toFixed(1)} - q) / 10.0, 0.0, 1.6), 0.40); } float fas(float q) { return -8.2 * pow(max(${TOCA.toFixed(1)} - q, 0.0), 0.625); } vec3 una(int i, float q) { float a = fas(q) + float(i) * 3.14159, r = 0.5 * sep(q) * (i == 0 ? 0.92 : 1.08); return vec3(cos(a) * r, 0.0, sin(a) * r); }`;
    dos = hilos(64, 220, `${RUTA}${PAR} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int i = id % 2, m = id < 4 ? id / 2 : 3; vec4 g = h4(id + 501); float q = uTg - (id < 4 ? 1.7 : 3.4 * (0.35 + 0.65 * g.w)) * k; p = una(i, q); if (id >= 4) { float ab = 0.05 + 0.55 * k; p *= 1.0 + (g.x - 0.5) * ab * 0.9; p.y += (g.y - 0.5) * ab * 0.55 * (1.0 + 0.4 * sin(q * 5.0 + g.z * 6.0)); } p = onda(p); c = i == 0 ? vec3(0.50, 0.72, 1.0) : vec3(0.84, 0.88, 1.0); c = mix(c, vec3(1.0, 0.66, 0.30), ss(0.0, 0.8, k) * 0.7); s = m == 0 ? 0.005 : m == 1 ? 0.030 : 0.0025; a = uDos * (m == 0 ? 0.55 : m == 1 ? 0.10 : 0.10 + 0.5 * pow(g.z, 3.0)) * pow(1.0 - k, 1.5); }`, uG, 30);
    par = telon(`${VOL}${RUTA}${PAR} vec4 cielo(vec3 d, vec2 uv) { vec3 col = vec3(0.0); float al = 0.0, ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0));
      if (uDos > 0.001) for (int i = 0; i < 2; i++) { float S = sep(uTg), ma = ss(0.75, 0.16, S); vec3 ce = una(i, uTg), o = uCam - ce, hacia = normalize(-ce + 1e-5); float es = 1.0 + 0.9 * ma; vec3 oo = o - hacia * dot(o, hacia) * (1.0 - 1.0 / es), dd = d - hacia * dot(d, hacia) * (1.0 - 1.0 / es); float R = 0.21, A = dot(dd, dd), b = dot(oo, dd) / A, cc = (dot(oo, oo) - R * R) / A, hq = b * b - cc; float r = sqrt(max(dot(oo, oo) - b * b * A, 0.0)) / R; vec3 az = vec3(0.42, 0.66, 1.0); col += az * uDos * (0.10 * exp(-max(r - 1.0, 0.0) * 3.5) + 0.016 / (1.0 + r * r * 0.3)) * (1.0 - al); if (hq > 0.0 && b < 0.0) { vec3 x = (oo + dd * (-b - sqrt(hq))) / R; float mu = max(dot(normalize(x), -normalize(dd)), 0.0), n = ss(0.2, 0.75, hebra(x * 0.20 + vec3(uT * 0.02) + float(i))); vec3 e = mix(vec3(0.10, 0.28, 0.95), vec3(0.72, 0.88, 1.0), n) * (0.08 + 0.30 * mu + 0.55 * n) + az * pow(1.0 - mu, 3.0) * 0.55; e = mix(e, vec3(1.0, 0.92, 0.80) * 1.6, ma * 0.7); float bo = ss(1.0, 0.985, r); col = mix(col, e * uDos, bo * (1.0 - al)); al = max(al, bo * uDos); } }
      if (uKiA > 0.001) {
        // Out of it: blue where it is lighter, then red; and in the red, the gold.
        float R = uKil, Rm = R * 1.2, b = dot(uCam, d), hq = b * b - dot(uCam, uCam) + Rm * Rm; if (hq > 0.0) { float t0 = max(-b - sqrt(hq), 0.0), t1 = -b + sqrt(hq), N = 44.0, dt = (t1 - t0) / N; vec3 s = vec3(0.0); float a2 = 0.0; for (float i = 0.0; i < N; i++) { vec3 x = (uCam + d * (t0 + (i + ru) * dt)) / R; float r = length(x); vec3 n = x / max(r, 1e-3); float cz = abs(n.y), v = vo(n * 0.22 + 0.6).r, f = ss(0.22, 0.72, hebra(x * 0.50 + 0.3)), f2 = ss(0.24, 0.74, hebra(GI * x * 0.75 + 0.7)); float pol = ss(0.05, 0.95, cz + 0.7 * (v - 0.5)), q1 = r + 0.36 * (v - 0.5) + 0.10 * (f - 0.5); float dp = exp(-pow((q1 - 0.86) / 0.11, 2.0)) * (0.22 + 0.78 * pol), de = exp(-pow((q1 - 0.52) / 0.21, 2.0)) * (1.0 - 0.75 * pol);
          vec3 az = mix(vec3(0.16, 0.42, 1.0), vec3(0.72, 0.10, 0.24), ss(1.6, 4.4, uTg - ${TOCA.toFixed(1)})), ro = mix(vec3(1.0, 0.62, 0.34), vec3(1.0, 0.16, 0.05), ss(0.8, 3.6, uTg - ${TOCA.toFixed(1)})); vec3 e = az * dp * (0.06 + 2.6 * f * f) + ro * de * (0.03 + 2.0 * f2 * f2) + vec3(1.0, 0.60, 0.12) * de * f * f * f * 3.4 * uOro; s += (1.0 - a2) * e * dt; a2 += (1.0 - a2) * (1.0 - exp(-dt / R * (dp * f + de * (f2 + 0.2)) * 1.6)); }
          col = mix(col, vec3(0.0), a2 * uKiA) + s * uKiA * 0.34 / pow(R, 0.92) * (1.0 + 4.0 * exp(-R * 0.9)); al = max(al, a2 * uKiA * 0.8); } }
      return vec4(col, al); }`, uG);
    mp = medio(c.e, c.movil ? 2 : 1.7, [par.mesh]);
    nieve = puntos(Math.floor(30000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 11301), g = h4(id + 101301); float cz = (h.x + g.x - 1.0) * 0.75, f = h.y * 6.2832; vec3 n = vec3(sqrt(1.0 - cz * cz) * cos(f), cz, sqrt(1.0 - cz * cz) * sin(f)); p = onda(n * (0.30 + 0.62 * h.z) * uKil); float br = pow(0.5 + 0.5 * sin(uT * (1.5 + 3.0 * g.y) + g.z * 40.0), 6.0); c = mix(vec3(1.0, 0.60, 0.14), vec3(1.0, 0.88, 0.52), br); s = 0.012 * (0.6 + g.w) * (1.0 + 0.06 * uKil); a = uOro * uKiA * (0.10 + 2.4 * br * pow(g.y, 2.0)); }`, uG, 7);
    // The others, going. Slow; then less slow; then you see it.
    const EXP = `vec3 fuga(int id, float t) { vec4 h = h4(id + 13301); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832, x = max(t - 47.0, 0.0), e = exp(0.026 * x + 0.0062 * x * x); f += 0.022 * x * (h.w - 0.5) + 0.00016 * x * x * x * (h.w - 0.3); vec3 n = vec3(sqrt(1.0 - cz * cz) * cos(f), cz * 0.8, sqrt(1.0 - cz * cz) * sin(f)); return CG + n * (14000.0 + 120000.0 * pow(h.z, 0.7)) * e; }`;
    expa = hilos(Math.floor(2600 * Math.max(c.q, 0.5)), 24, `${RUTA}${EXP} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 g = h4(id + 103301); p = onda(fuga(id, uTg - 4.0 * k)); float x = ss(54.0, 65.0, uTg); c = mix(mix(vec3(0.60, 0.76, 1.0), vec3(1.0, 0.82, 0.62), g.x), vec3(1.0, 0.30, 0.10), 0.75 * x * g.y + 0.35 * k); s = 60.0; a = uExA * (0.12 + 0.65 * pow(g.z, 2.0)) * pow(1.0 - k, 1.3) * ss(0.0, 0.02, k + 0.012); }`, uG, 4);
    cab = puntos(Math.floor(2600 * Math.max(c.q, 0.5)) * 14, `${RUTA}${EXP} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int e = id / 14; vec4 g = h4(e + 103301), h = h4(id + 14301), k = h4(e + 203301); float r = pow(h.x, 1.4), f = h.y * 6.2832; vec3 x = vec3(cos(f) * r, (h.z - 0.5) * 0.25 * (k.x < 0.3 ? 5.0 : 1.0), sin(f) * r); x = giro(x, normalize(k.xyz - 0.5), k.w * 6.3); p = onda(fuga(e, uTg) + x * (500.0 + 900.0 * k.y)); c = mix(mix(vec3(0.60, 0.76, 1.0), vec3(1.0, 0.80, 0.58), g.x), vec3(1.0, 0.34, 0.12), 0.7 * ss(54.0, 65.0, uTg) * g.y); s = 260.0; a = uLejG * (0.10 + 0.6 * g.z * g.z) * (1.4 - r); }`, uG, 7);
    // A dark cloud, before you.
    nub = telon(`${VOL}${RUTA} vec4 cielo(vec3 d, vec2 uv) { vec2 u = uv * vec2(uRes.x / uRes.y, 1.0); vec3 x = vec3(u * (0.55 - 0.16 * uNube), uNube * 0.12 + uT * 0.002); float n = nubes(x * 0.42 + 0.35), f = hebra(x * 0.5 + 0.1), bo = ss(0.72, 0.38, n + (1.05 - uNube * 1.7) + 0.10 * length(u)); float fi = bo * (1.0 - bo) * 4.0; return vec4(vec3(0.85, 0.40, 0.18) * fi * f * 0.16 * (1.0 - uNube * 0.6), bo); }`, uG);
    mu = medio(c.e, 2, [nub.mesh]);
    azul = crearAzul(RUTA, H, uG, 420, 8, 1.4);
    return (todas = [{ mesh: mn.mesh, antes: mn.antes, soltar: mn.soltar, mirar: (k) => nata.mirar(k) }, cab, expa, cint, orb, est, { mesh: mp.mesh, antes: mp.antes, soltar: mp.soltar, mirar: (k) => par.mirar(k) }, dos, nieve, azul, { mesh: mu.mesh, antes: mu.antes, soltar: mu.soltar, mirar: (k) => nub.mirar(k) }]);
  },
  cuadro(t, amb, c) {
    G.uTg.value = t; ruta(t, h); G.uCab.value.copy(h);
    const cie = ss(50, 56, t) * (1 - ss(60.5, 63.5, t)), k = VIA(t), D = Math.exp(k[0]); q.copy(C).multiplyScalar(1 - k[3]); d.set(Math.cos(k[2]) * Math.cos(k[1]), Math.sin(k[1]), Math.sin(k[2]) * Math.cos(k[1])); p.copy(q).addScaledVector(d, D);
    if (cie > 0) { // (Ours below, to a side; the sky, for the rest.)
      w.set(-d.z, 0, d.x).normalize(); q.addScaledVector(w, 2300 * cie).y += 2600 * cie; }
    c.camara(p, q, k[4], k[5] + 0.03 * Math.sin(t * 0.17), undefined, mix(1.45, 2.1, ss(23, 26, t) * (1 - ss(33, 35, t))));
    c.e.camera.matrixWorld.extractBasis(G.uE1.value, G.uE2.value, w);
    G.uArma.value = mix(0.42, 1, ss(0, 19, t)); G.uGa.value = (0.55 + 0.20 * ss(3, 14, t)) * (1 - 0.86 * ss(20.5, 25, t) * (1 - ss(37.5, 42, t))) * (1 - 0.4 * ss(56, 60, t)); G.uNata.value = 0.9 * ss(-4, 3, t) * (1 - ss(19.5, 23, t) * (1 - ss(40, 45, t)));
    G.uCint.value = 0.75 * ss(0, 3.4, t) * (1 - 0.55 * ss(14, 22, t)) * (1 - ss(21, 24, t)) + 0.18 * ss(44, 49, t); G.uOrb.value = 0.55 * ss(3, 10, t) * (1 - ss(20, 23.5, t)) + 0.3 * ss(43, 47, t) * (1 - 0.5 * ss(54, 58, t));
    const x = Math.max(0, t - TOCA); G.uDos.value = ss(22.5, 25, t) * (t < TOCA ? 1 : 0); G.uKil.value = 0.25 + 1.15 * x ** 0.86; G.uKiA.value = t < TOCA ? 0 : 1 - ss(39, 43, t); G.uOro.value = ss(TOCA + 0.8, TOCA + 3.2, t);
    const fl = x > 0 ? Math.exp(-x * 6) : 0.12 * ss(TOCA - 0.7, TOCA, t); c.velo(0.9 * fl, 1.0 * fl, 1.25 * fl);
    G.uRw.value = x > 0 ? 1.5 * Math.exp(1.02 * x) : 0; G.uOnA.value = 0.23 * ss(TOCA + 1.5, TOCA + 5, t) * (1 - ss(52, 56, t));
    G.uLejG.value = 0.35 * ss(1, 8, t) * (1 - ss(20, 23, t)) + 0.9 * ss(43, 48, t); G.uExA.value = ss(50, 56, t) * 1.4; G.uNube.value = ss(61.8, 65.6, t);
    const de = p.distanceTo(h), lj = ss(3, 9, t);
    H.uHiT.value = t; H.uHiL.value = mix(9, 5, ss(20, 26, t) * (1 - ss(38, 44, t))); H.uHiR.value = de * 0.10; H.uHiV.value = 5; H.uHiG.value = de * 0.15; H.uHiF.value = 0; H.uHiQ.value = 0.14; H.uHiA.value = 0.62 * lj * (1 - ss(61, 64, t));
    if (t > 34) { // (Stretched as everything is.)
      const s = 1 - h.length() / Math.max(G.uRw.value, 1), wv = G.uOnA.value * Math.sin(s * 17) * ss(0, 0.1, s) * Math.exp(-Math.max(s, 0) * 2.6); w.copy(h).sub(p); const a = w.dot(G.uE1.value), b = w.dot(G.uE2.value); h.addScaledVector(G.uE1.value, wv * a).addScaledVector(G.uE2.value, -wv * b); }
    c.azul(h, 0.9 * lj * (1 - ss(61, 64, t)), 0.62);
    ver(todas, [G.uNata.value > 0.003 && todas[0], G.uLejG.value > 0.003 && cab, G.uExA.value > 0.003 && expa, G.uCint.value > 0.003 && cint, G.uOrb.value > 0.003 && orb, G.uGa.value > 0.003 && est, (G.uDos.value > 0.002 || G.uKiA.value > 0.002) && todas[6], G.uDos.value > 0.002 && dos, G.uKiA.value * G.uOro.value > 0.002 && nieve, H.uHiA.value > 0.003 && azul, G.uNube.value > 0.002 && todas[10]]);
    return { expo: 1.15, bloom: 0.42, radio: 0.7, umbral: 0.16, vineta: 0.42 };
  },
};
