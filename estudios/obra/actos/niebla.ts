import * as THREE from 'three';
import { crearAzul, h4, hiloAzul, hilos, LADO, medio, mix, nodo, pista, puntos, RUIDO, ss, telon, u1, u3, type Uni } from '../luz';
import { ver, type Acto, type Ctx, type Pieza } from '../acto';
import { cab, NACE } from './plasma';

/**
 * The fog (GUION 16–21): the knots of helium; light that cannot get anywhere; the sound of it, with
 * the drawing of the seeds; and the instant when every ray straightens at once.
 */
const N = { uTn: u1(), uNu: u1(), uLana: u1(), uRecto: u1(), uNi: u1(), uNiK: u1(5), uVe: u1(), uManA: u1(), uMar: u1(), uMarO: u3(), uTau: u1(), uElA: u1(), uAtA: u1(), uLejos: u1(), uRayA: u1(), uOscuro: u1(), uCie: u1(), uCab: u3() };
const uN = N as unknown as Uni, H = hiloAzul(), HT = hiloAzul();
const T0 = 102;
const CAPTA = 62.6;
const RUTA = /* glsl */ `
  uniform float uTn, uNu, uLana, uRecto, uNi, uNiK, uVe, uManA, uMar, uTau, uElA, uAtA, uLejos, uRayA, uOscuro, uCie; uniform vec3 uMarO, uCab;
  vec3 ruta(float q) { float x = q - ${NACE.toFixed(1)}; return vec3(0.42 * x, 0.30 * sin(x * 0.21) + 0.02 * x, 0.42 * sin(x * 0.16 + 0.5) - 0.2); }
  float suelto(float q) { return 0.075; }
  vec3 esfera(vec4 h) { float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; return vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz); }
`;
const LT = pista([[0, 1.2], [8, 2.3], [26, 3.1], [42, 9.5], [60, 12.9], [66, 13.08], [82, 13.12], [96, 13.9]]);
let fondo: ReturnType<typeof telon>, mar: ReturnType<typeof telon>, mf: ReturnType<typeof medio>, mm: ReturnType<typeof medio>, todas: Pieza[] = [];
let nuc: Pieza, fus: Pieza, lana: Pieza, azul: Pieza, tinta: Pieza, el: Pieza, atomo: Pieza, lejos: Pieza, rayo: Pieza;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3();
void h4;

// ---- The sound: a ring from every seed, and all of them together. (Painted in a tile that repeats.)
const nodosT = (() => { const d = new Float32Array(LADO * LADO * 4); for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) { const [x, y, z] = nodo(i, j); d.set([x - i, y - j, z, 0], (j * LADO + i) * 4); } const t = new THREE.DataTexture(d, LADO, LADO, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; })();
export const OND = { uOnd: { value: null as THREE.Texture | null } };
export function crearOndas(c: Ctx) {
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true });
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { uNod: { value: nodosT }, uTau: N.uTau }, vertexShader: 'out vec2 v; void main() { v = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; in vec2 v; out vec4 sal; uniform sampler2D uNod; uniform float uTau;
      void main() { vec2 p = v * 16.0; ivec2 c = ivec2(floor(p + 0.5)); float h = 0.0, f = 0.0, fr; for (int j = -3; j <= 3; j++) for (int i = -3; i <= 3; i++) { ivec2 k = c + ivec2(i, j); vec4 n = texelFetch(uNod, ivec2((k.x + 32) % 16, (k.y + 32) % 16), 0); float d = distance(p, vec2(k) + n.xy); fr = max(uTau - 1.6 - 1.8 * fract(n.z * 7.7), 0.0) * 0.62; float en = smoothstep(fr + 0.15, fr - 0.45, d) * exp(-d * 0.62) * smoothstep(3.4, 2.4, d);
          h += n.z * en * sin(6.4 * (fr - d)) * smoothstep(0.0, 1.2, uTau); float g = (d - fr) / 0.17; f += n.z * exp(-g * g) * exp(-d * 0.35) * smoothstep(3.4, 2.6, d) * smoothstep(0.0, 0.6, uTau); }
        sal = vec4(h, f, 0.0, 1.0); }` });
  const e = new THREE.Scene(), cam = new THREE.Camera(), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
  o.frustumCulled = false; e.add(o); OND.uOnd.value = rt.texture;
  return { pinta() { const r = c.e.renderer, a = r.getRenderTarget(); r.setRenderTarget(rt); r.render(e, cam); r.setRenderTarget(a); }, soltar() { rt.dispose(); m.dispose(); } };
}
/** The waves stop where the light leaves them. */
export const TAU = pista([[41, 0], [44, 1.2], [56, 5.6], [60, 6.4], [63, 6.6]]);
const VERDE = new THREE.Vector3();
void VERDE;

export const niebla: Acto = {
  id: 'niebla', dura: 96,
  voces: [[1.2, 14.8, 'Veinte minutos de cocina', 'Protones y neutrones se pegan en núcleos de helio. El tuyo queda solo: será hidrógeno.'], [17, 25.4, 'Un cuarto de helio', 'Sale un cuarto de helio y casi todo lo demás es hidrógeno. La misma mezcla de las estrellas más viejas.'], [28, 41, 'La niebla', 'Todo brilla y no se ve nada: la luz choca y choca, y no puede avanzar.'], [43.5, 58.5, 'El universo sonaba', 'La niebla vibra con ondas de sonido de verdad, demasiado graves para cualquier oído.'], [61, 80.5, 'Se hace la luz', 'Tu protón atrapa un electrón: ya es hidrógeno. Y la luz, por fin, puede viajar.'], [82.5, 95, 'El universo deja de brillar', 'Esa luz se enfría hasta dejar de verse. Todavía te llega: es el fondo de microondas.']],
  eras: [[0, 'Los primeros núcleos', 'II', 'O'], [26, 'La niebla', 'II', 'O'], [60, 'La primera luz', 'II', 'O']],
  hora: (t) => [0, LT(t)[0]],
  escena: (t) => (t < 16 ? 'nucleos' : t < 26 ? 'Un cuarto de helio' : t < 42 ? 'De vuelta a la niebla' : t < 60 ? 'El universo sonaba' : t < 82 ? 'Se hace la luz' : 'El universo deja de brillar'),
  crear(c) {
    // The fog from inside; and, once it opens, the sky it leaves, with the waves stopped on it.
    fondo = telon(`${RUIDO} ${RUTA} uniform sampler2D uOnd; float man(vec2 g) { g *= 3.6; return textureLod(uOnd, g / 16.0, 1.0).r + 0.55 * textureLod(uOnd, g.yx / 16.0 * 2.1 + 0.3, 1.0).r; }
    vec4 cielo(vec3 d, vec2 uv) {
      vec3 q = d * 1.9 + vec3(uT * 0.02, 0.0, 0.0); float a = fb(q * 1.6 + vec3(0.0, uT * 0.05, 0.0)), b = fb(q * 3.1 + 2.2 * a + vec3(uT * 0.07, 3.0, 0.0)); vec3 col = brasa(uNiK * (0.80 + 0.45 * b)) * vec3(1.25, 0.95, 0.60) * uNi * (0.55 + 0.9 * b) * (1.0 - uVe);
      if (uCie > 0.001) { vec3 e = normalize(d); vec3 w3 = pow(abs(e), vec3(8.0)); w3 /= w3.x + w3.y + w3.z; float o = w3.x * man(e.yz / abs(e.x)) + w3.y * man(e.xz / abs(e.y) + 5.0) + w3.z * man(e.xy / abs(e.z) + 11.0); float m = o * uManA; col += brasa(uNiK * (1.0 + 0.10 * m)) * uCie * max(0.12, 1.0 + 0.80 * m) * (0.85 + 0.3 * a); }
      return vec4(col, 0.0); }`, { ...uN, ...OND });
    mf = medio(c.e, 2, [fondo.mesh]);
    // The fog from above, as a drum's skin.
    const ond = crearOndas(c);
    mar = telon(`${RUIDO} ${RUTA} uniform sampler2D uOnd;
      /** Ours first, wide; then all the others. */
      float mia(vec2 x) { x += 0.20 * vec2(sin(x.y * 0.9 + 1.0) + 0.5 * sin(x.y * 2.1), sin(x.x * 1.0 + 2.0) + 0.5 * sin(x.x * 1.9 + x.y)); float d = length(x), fr = uTau * 1.55, en = ss(fr + 0.1, fr - 0.7, d) * exp(-d * 0.20) * ss(0.0, 0.5, uTau); return en * sin(5.0 * (fr - d)) * mix(1.0, 0.45, ss(2.5, 5.0, uTau)); }
      float alto(vec2 x, float l) { vec4 o = textureLod(uOnd, x / 16.0, l); return (o.r * 0.42 + o.g * 0.10 + 0.62 * mia(x)) * 0.30; }
      vec4 cielo(vec3 d, vec2 uv) { vec3 o = uCam - uMarO; float top = 0.42, t = 0.0, ca = exp(-abs(d.y + 0.015) * 7.0); vec3 hori = brasa(uNiK * 0.72) * vec3(1.0, 0.8, 0.55) * 0.42, col = hori * (0.18 + 0.95 * ca) * (0.8 + 0.5 * fb(d * vec3(2.0, 7.0, 2.0) + uT * 0.02));
        if (d.y < -0.002 && o.y > top) { t = (o.y - top) / -d.y; bool toca = false; for (int i = 0; i < 40; i++) { vec3 x = o + d * t; float l = log2(max(0.0022 * t, 0.031) * 32.0), r = x.y - alto(x.xz, l); if (r < 0.003 * t) { toca = true; break; } t += r * 0.75; if (t > 60.0) break; }
          vec3 x = o + d * t; float l = log2(max(0.003 * t, 0.031) * 32.0), e = 0.035 + 0.004 * t, h = alto(x.xz, l); vec3 n = normalize(vec3(alto(x.xz - vec2(e, 0.0), l) - alto(x.xz + vec2(e, 0.0), l), 2.0 * e, alto(x.xz - vec2(0.0, e), l) - alto(x.xz + vec2(0.0, e), l)));
          float nu = fb(vec3(x.xz * 1.3 + 0.25 * n.xz, uT * 0.10)), n2 = fb(vec3(x.xz * 4.1 + 2.0 * nu, uT * 0.22)), mu = max(dot(n, -d), 0.0), cr = clamp(0.42 + 2.5 * h, 0.0, 1.25), lad = ss(-0.45, 0.55, dot(n, normalize(vec3(0.62, 0.32, 0.30))));
          // (Pressed, it is hotter; between waves, it cools.)
          vec3 q = brasa(uNiK * (0.30 + 0.52 * cr + 0.16 * (n2 - 0.5))) * vec3(1.0, 0.72, 0.42) * (0.05 + 1.25 * cr * cr) * (0.35 + 0.95 * lad) * (0.45 + 1.1 * n2); q += vec3(1.0, 0.55, 0.20) * pow(1.0 - mu, 4.0) * 0.30 + vec3(1.0, 0.80, 0.50) * pow(max(cr - 0.75, 0.0), 2.0) * 2.2; float ni = 1.0 - exp(-t * 0.045); col = mix(q, hori * (0.6 + 0.6 * nu), ni); }
        return vec4(col * uMar, uMar); }`, { ...uN, ...OND });
    mm = medio(c.e, c.movil ? 2.6 : 2, [mar.mesh]);
    // Protons and neutrons: in twos, then in golden knots of four. One in sixteen of the groups.
    const NUC = `${RUTA} vec3 paseo(int i, float t) { vec4 h = h4(i * 3 + 101), g = h4(i * 3 + 90102), w = h4(i * 3 + 40103); vec3 L = vec3(26.0, 17.0, 26.0); vec3 o = (h.xyz - 0.5) * L; vec3 m = o + 0.9 * vec3(sin(t * (0.25 + 0.3 * g.x) + 6.3 * g.y), sin(t * (0.25 + 0.3 * g.z) + 6.3 * g.w), sin(t * (0.25 + 0.3 * g.y) + 6.3 * w.x)) + 0.16 * vec3(sin(t * 1.7 + 9.0 * w.y), cos(t * 1.5 + 9.0 * w.z), sin(t * 1.9 + 9.0 * w.w)); return m + uCab; }
      float juntos(int gr) { return 4.0 + 9.0 * h4(gr * 7 + 555).x; }
      vec3 nucleon(int id, float t, out float he, out float par) { int gr = id / 16, m = id % 16; he = 0.0; par = 0.0; vec3 a = paseo(id, t); if (m >= 4) return a; float J = juntos(gr); vec3 ce = paseo(gr * 16 + 700000, t); par = ss(J - 3.4, J - 2.0, t); he = ss(J - 0.6, J + 0.2, t); float x = max(t - J + 3.0, 0.0); vec4 g = h4(gr * 7 + 77); vec3 k = esfera(g), e1 = normalize(cross(k, vec3(0.2, 0.8, 0.56))), e2 = cross(k, e1);
        vec3 pa = ce + (m < 2 ? 1.0 : -1.0) * k * 0.55 * (1.0 - he); float f = float(m) * 3.1416 + t * 7.0; vec3 dos = (e1 * cos(f) + e2 * sin(f)) * 0.085; float f2 = float(m) * 1.5708 + t * 8.0; vec3 cu = (e1 * cos(f2) + e2 * sin(f2)) * 0.10 + k * 0.10 * sin(f2 * 1.5 + float(m)); vec3 b = pa + mix(dos, cu, he); return mix(a, b, par); }`;
    nuc = hilos(Math.floor(6400 * c.q), 14, `${NUC} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { float he, par, x1, x2; p = nucleon(id, uTn, he, par); int m = id % 16; vec4 g = h4(id + 71); float l = mix(1.6, 0.75, par) * (0.5 + g.x); p = nucleon(id, uTn - l * k, x1, x2); bool neu = m < 4 && (m & 1) == 1; c = neu ? vec3(0.62, 0.50, 0.86) : vec3(0.60, 0.78, 1.0); c = mix(c, vec3(1.0, 0.64, 0.17), he); s = mix(0.011, 0.024, he); float d = distance(p, uCab); a = uNu * mix(0.42 * (0.35 + 0.9 * g.y), 1.0, he) * pow(1.0 - k, 1.1) * ss(15.0, 9.0, d); }`, uN, 9);
    fus = puntos(Math.floor(400 * c.q), `${NUC} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { float J = juntos(id), x = uTn - J, he, par; p = paseo(id * 16 + 700000, uTn); float o = exp(-max(x, 0.0) * 3.2) * step(0.0, x); vec4 g = h4(id + 9); s = 0.30 + 0.9 * o * g.x; c = mix(vec3(1.0, 0.56, 0.12), vec3(1.0, 0.92, 0.72), o); a = uNu * (1.9 * o + 0.16 * ss(-0.4, 0.4, x)) * ss(15.0, 9.0, distance(p, uCab)); }`, uN, 50);
    // Light: it goes a little way, hits something, and turns. Until it does not.
    lana = hilos(Math.floor(6400 * c.q), 30, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id + 301), g = h4(id + 30301); float per = 5.0 + 4.0 * h.w, tq = min(uTn, ${(CAPTA + 1.1).toFixed(1)}), fa = tq / per + g.x, e = fract(fa); int v = int(floor(fa)); vec4 w = h4(id * 53 + v * 7919 + 3); vec3 o = esfera(w) * (0.5 + 8.0 * pow(w.z, 0.6)); o.xz *= 1.25; vec3 d0 = esfera(h4(id * 53 + v * 104729 + 8)); float R = uRecto, pa = mix(0.55, 0.30, h.x) , x = e * 9.0 * mix(1.0, 0.0, 0.0), y = max(x + 3.5 * (1.0 - k) - 3.5, 0.0); 
      // The path is the same; what changes is whether it turns.
      vec3 q = vec3(0.0); float l = pa * (1.0 + 9.0 * R); for (int i = 0; i < 10; i++) { float f = clamp(y - float(i), 0.0, 1.0); if (f <= 0.0) break; vec3 di = normalize(esfera(h4(id * 211 + v * 3571 + i * 17 + 1)) + 0.25 * d0); q += normalize(mix(di, d0, min(1.0, R * 1.6))) * l * f; }
      float sale = max(uTn - ${(CAPTA + 1.1).toFixed(1)}, 0.0); p = uCab + o + q + d0 * (R * 1.2 * sale * sale * (0.5 + g.y)); float vi = sin(3.1416 * e); vi = mix(vi, 1.0, R); c = mix(brasa(uNiK * 1.1), vec3(1.0, 0.92, 0.75), 0.25); s = 0.010 + 0.006 * h.z; float d = distance(uCam, p); a = uLana * vi * (0.13 + 0.9 * pow(g.z, 4.0)) * mix(0.55 + 0.45 * sin(3.1416 * k), pow(1.0 - k, 0.8) * 1.5, R) * ss(0.25, 1.1, d) * ss(15.0 + 30.0 * R, 7.0 + 10.0 * R, d); }`, uN, 9);
    azul = crearAzul(RUTA, H, uN, 420, 16, 1.6);
    tinta = crearAzul(RUTA, HT, uN, 300, 16, 1.6, true);
    // The electron, that at last stays.
    const ORB = `${RUTA} vec3 orb(float t, out float ya) { float x = t + ${(T0 - 92).toFixed(1)}; ya = ss(${(CAPTA - 1.6).toFixed(1)}, ${CAPTA.toFixed(1)}, t); float f = x * 3.1 + 6.0 * max(t - ${(CAPTA - 1).toFixed(1)}, 0.0), r = mix(0.75 + 0.55 * sin(x * 0.83), 0.42, ya); vec3 e = vec3(cos(f), 0.62 * sin(f), 0.75 * sin(f + 0.4)) * r; return ruta(t + ${T0.toFixed(1)}) + giro(e, normalize(vec3(0.3, 0.5, 0.8)), x * mix(0.35, 0.5, ya)); }`;
    el = hilos(2, 100, `${ORB} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { float ya, z; p = orb(uTn, ya); p = orb(uTn - mix(1.5, 1.0, ya) * k, z); c = mix(vec3(1.0, 0.97, 0.86), vec3(1.0, 0.86, 0.55), float(id)); s = id == 0 ? 0.0035 : 0.016; a = uElA * (id == 0 ? 0.85 : 0.20) * pow(1.0 - k, 1.5); }`, uN);
    // An atom: where the electron may be, all at once.
    atomo = hilos(Math.floor(70 * Math.max(c.q, 0.7)), 60, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 811), g = h4(id + 8811); vec3 n = esfera(h), e1 = normalize(cross(n, vec3(0.2, 0.8, 0.56))), e2 = cross(n, e1); float f = 6.2832 * (h.z + k * (0.35 + 0.5 * h.w)) + uT * (1.5 + 2.0 * g.x), r = 0.42 * (0.45 + 0.75 * pow(g.y, 0.6)) * (1.0 + 0.05 * sin(f * 3.0 + g.z * 9.0)); p = uCab + (e1 * cos(f) + e2 * sin(f)) * r + n * r * 0.25 * sin(f * 2.0 + g.w * 6.0); c = mix(vec3(0.30, 0.55, 1.0), vec3(0.85, 0.93, 1.0), pow(g.y, 2.0)); s = 0.0028; a = uAtA * 0.20 * sin(3.1416 * k) * (0.3 + g.x); }`, uN);
    // The rest of the hydrogen: the first time you see far.
    lejos = puntos(Math.floor(9000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 21), g = h4(id + 2121); float r = 2.0 + 46.0 * pow(h.z, 0.55); p = uCab + esfera(h) * r; float ve = ss(r * 0.95, r * 0.95 + 3.0, uLejos * 60.0); c = mix(vec3(1.0, 0.90, 0.74), vec3(0.62, 0.78, 1.0), step(0.55, g.x)); s = 0.020 + 0.05 * pow(g.y, 8.0); a = ve * (0.45 + 1.6 * pow(g.y, 5.0)) * uCie * 1.6; a += ve * uNu * 0.0; }`, uN, 10);
    // One of those rays goes on by itself. You will see it arrive.
    rayo = hilos(2, 24, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { float x = uTn - 87.0; vec3 d = normalize(vec3(0.72, 0.30, -0.62)); p = uCab + vec3(-3.4, -0.75, 1.1) + d * (x * x * 0.35 + x * 1.0 - 4.6 * k); c = mix(vec3(1.0, 0.62, 0.30), vec3(1.0, 0.22, 0.05), max(k, 0.5 * float(id))); s = id == 0 ? 0.005 : 0.024; a = uRayA * (id == 0 ? 1.3 : 0.30) * pow(1.0 - k, 1.4); }`, uN);
    return (todas = [{ mesh: mf.mesh, antes: mf.antes, soltar() { mf.soltar(); ond.soltar(); }, mirar(k) { ond.pinta(); fondo.mirar(k); } }, { mesh: mm.mesh, antes: mm.antes, soltar: mm.soltar, mirar(k) { ond.pinta(); mar.mirar(k); } }, nuc, fus, lana, lejos, tinta, azul, atomo, el, rayo]);
  },
  cuadro(t, amb, c) {
    N.uTn.value = t; cab(t + T0, h); N.uCab.value.copy(h);
    N.uNu.value = ss(0, 3.4, t) * (1 - ss(28, 33, t)); N.uLana.value = 0.85 * ss(25, 31, t) * (1 - ss(40, 42, t) * (1 - ss(58, 60, t))) * (1 - ss(66, 73, t));
    N.uRecto.value = ss(CAPTA + 0.9, CAPTA + 3.2, t); N.uNi.value = 0.24 * ss(25.5, 33, t) + 0.55 * (ss(39.5, 42.2, t) * (1 - ss(43, 45, t)) + ss(56.8, 58.8, t) * (1 - ss(59.4, 62, t))); N.uVe.value = ss(CAPTA + 0.6, CAPTA + 5, t);
    N.uNiK.value = Math.exp(pista([[0, Math.log(7)], [26, Math.log(4.3)], [42, Math.log(3.9)], [60, Math.log(3.3)], [70, Math.log(2.6)], [80, Math.log(1.95)], [90, Math.log(1.25)], [96, Math.log(0.9)]])(t)[0]);
    N.uCie.value = ss(CAPTA + 0.6, CAPTA + 4, t) * mix(0.24, 0.30, ss(68, 80, t)) * (1 - ss(82, 93.5, t)) ; N.uManA.value = 0.15 + 0.95 * ss(74, 86, t); N.uLejos.value = ss(CAPTA + 0.8, CAPTA + 8, t);
    N.uTau.value = TAU(t)[0]; N.uMar.value = ss(41.5, 43.5, t) * (1 - ss(57, 59.2, t)); cab(T0 + 70, w); N.uMarO.value.copy(w).setY(w.y - 0.05);
    N.uElA.value = 1 - ss(CAPTA + 0.5, CAPTA + 3, t) - 0.9 * ss(26, 33, t) * (1 - ss(59.5, 61, t)); N.uAtA.value = ss(CAPTA - 0.3, CAPTA + 2, t) * (1 - ss(92.5, 95.8, t)); N.uRayA.value = ss(85, 87.5, t);
    const br = ss(27, 33, t) * (1 - ss(CAPTA + 0.8, CAPTA + 4.5, t));
    H.uHiT.value = t + T0; H.uHiL.value = 26; H.uHiR.value = 1; H.uHiV.value = 6; H.uHiQ.value = 0.12; H.uHiG.value = 1; H.uHiA.value = 0.62 * (1 - br);
    HT.uHiT.value = t + T0; HT.uHiL.value = 26; HT.uHiV.value = 6; HT.uHiG.value = 2.4; HT.uHiQ.value = 0.12; HT.uHiA.value = 0.42 * br * (1 - N.uMar.value);
    // Around yours; back, to see the mixture; inside the light; over it; and back to yours.
    const an = 2.65 + 0.018 * t - 0.9 * ss(10, 40, t), R = 3.2 + 5.5 * ss(14, 23, t) * (1 - ss(25, 33, t)) - 0.7 * ss(30, 38, t) - 0.9 * ss(58, 62, t) + 3.4 * ss(66, 84, t);
    p.set(h.x + Math.cos(an) * R, h.y + R * (0.24 + 0.05 * Math.sin(t * 0.13 + 0.4)), h.z + Math.sin(an) * R); q.copy(h).add(w.set(0, 0.02, 0));
    const s = ss(39.5, 47, t) * (1 - ss(53.5, 59.5, t));
    if (s > 0) { cab(T0 + 70, w); const a2 = an + 0.012 * (t - 42), b = new THREE.Vector3(w.x + Math.cos(a2) * 6.4 - 0.5, w.y + 2.9 + 0.3 * Math.sin(t * 0.1), w.z + Math.sin(a2) * 6.4); p.lerp(b, s); q.lerp(b.set(w.x, w.y - 0.9, w.z), s); }
    c.camara(p, q, 42 + 8 * s + 6 * ss(64, 72, t), 0.02 * Math.sin(t * 0.2));
    c.azul(h, (1 - br) * 0.85, 0.62);
    const m = br * (1 - ss(41.5, 43, t) * (1 - ss(58, 60, t)));
    ver(todas, [(N.uNi.value * (1 - N.uVe.value) > 0.002 || N.uCie.value > 0.002) && N.uMar.value < 0.999 && todas[0], N.uMar.value > 0.002 && todas[1], N.uNu.value > 0.002 && nuc, t < 16 && fus, N.uLana.value > 0.002 && lana, t > CAPTA && t < 93.5 && lejos, HT.uHiA.value > 0.003 && tinta, H.uHiA.value > 0.003 && azul, N.uAtA.value > 0.003 && atomo, N.uElA.value > 0.003 && el, t > 85 && rayo]);
    return { expo: 1.15 + 0.2 * m, bloom: mix(0.5, 0.3, br), radio: 0.7, umbral: mix(0.12, 0.3, br), vineta: mix(0.45, 0.25, br), tinta: ss(0.45, 0.55, ss(30, 33, t) * (1 - ss(40, 41.5, t))), sombra: 0.85 * (ss(27, 30, t) * (1 - ss(31, 32, t)) + ss(41, 43, t) * (1 - ss(80, 88, t))) };
  },
};
