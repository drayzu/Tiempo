import * as THREE from 'three';
import { crearAzul, ESTRELLA, hiloAzul, hilos, igual, medio, mix, pista, puntos, RUIDO, ss, telon, u1, u3, VOL, VOLU, type Uni, type Vista } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';
import { nudo, NUDOST, nudosT, RED } from './red';

/**
 * The dark, and the first light (GUION 22–28): the gas slides into the drawing of the seeds; the
 * threads bend around what is not seen; a star, its life and its colours; and then all of them.
 */
const D = { uTd: u1(), uGas: u1(), uJunta: u1(), uComp: u1(), uCae: u1(), uFl: u1(), uFlK: u1(), uEst: { value: new THREE.Vector4(0, 0, 0, 0.5) }, uEsK: u1(30), uEsE: u1(), uRosa: u1(), uRosaA: u1(), uNova: u1(), uNoA: u1(), uLuc: u1(), uLucA: u1(), uBur: u1(), uBurA: u1(), uGal: u1(), uRayo2: u1(), uCua: u1(), uCab: u3() };
const uD = { ...D, ...VOLU } as unknown as Uni, H = hiloAzul();
const ESTALLA = 63.4;
/** The proton as the fog's last picture shows it. */
const NIEBLA: Vista = { c: [55.96577, 3.90302, -2.26897], q: [-0.0738538, -0.809032, -0.0981921, 0.5747792], h: [60.6858, 2.626205, -0.619331], d: [0.021, 0.0024895, 0.0001762] };
const arr = new THREE.Vector3(), d1 = new THREE.Vector3(), w1 = new THREE.Vector3();
const suave = (x: number) => (x + Math.sqrt(x * x + 4)) / 2;
const giroR = (q: number) => 0.05 * q + 0.36 * suave(q - 16) - 0.24 * suave(q - 47) + 2.2;
const radioR = (q: number) => mix(mix(mix(15, 5.2, ss(0, 19, q)), 2.3, ss(33, 46, q)), 9.6, ss(62, 86, q)) * (1 + 0.30 * Math.sin(giroR(q) * 1.37 + 1) * (1 - ss(62, 80, q)));
const ruta = (q: number, o = new THREE.Vector3()) => { const a = giroR(q), r = radioR(q); return o.set(Math.cos(a) * r, 0.32 * r * Math.sin(a * 0.73 + 0.5), Math.sin(a) * r); };
const RUTA = /* glsl */ `
  uniform float uTd, uGas, uJunta, uComp, uCae, uFl, uFlK, uEsK, uEsE, uRosa, uRosaA, uNova, uNoA, uLuc, uLucA, uBur, uBurA, uGal, uRayo2, uCua; uniform vec4 uEst; uniform vec3 uCab;
  float suave(float x) { return (x + sqrt(x * x + 4.0)) * 0.5; }
  float giroR(float q) { return 0.05 * q + 0.36 * suave(q - 16.0) - 0.24 * suave(q - 47.0) + 2.2; }
  float radioR(float q) { return mix(mix(mix(15.0, 5.2, ss(0.0, 19.0, q)), 2.3, ss(33.0, 46.0, q)), 9.6, ss(62.0, 86.0, q)) * (1.0 + 0.30 * sin(giroR(q) * 1.37 + 1.0) * (1.0 - ss(62.0, 80.0, q))); }
  vec3 ruta(float q) { float a = giroR(q), r = radioR(q); return vec3(cos(a) * r, 0.32 * r * sin(a * 0.73 + 0.5), sin(a) * r); }
  float suelto(float q) { return 0.075; }
`;
let cielo: ReturnType<typeof telon>, burb: ReturnType<typeof telon>, mc: ReturnType<typeof medio>, mb: ReturnType<typeof medio>, capas: ReturnType<typeof telon>, mn: ReturnType<typeof medio>, todas: Pieza[] = [];
let gas: Pieza, comp: Pieza, cae: Pieza, azul: Pieza, nova: Pieza, luces: Pieza, gal: Pieza, rayo: Pieza, cua: Pieza;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3();
/** Next door, where the quasar is; and the galaxy a ray leaves from. */
const QN = nudo(1, -2).p.clone(), GN = nudo(0, -1).p.clone();
const LT = pista([[0, 13.9], [16, 14.9], [36, 15.5], [56, 15.53], [72, 15.62], [84, 15.85], [100, 16.08], [112, 16.2]]);
//            t    px    py    pz    lx    ly   lz   fov
const CAM = pista([
  [0, 9, 12, 22, 0, -1, 0, 42], [6, 6, 21, 34, 0, -3, -4, 44], [14, 2, 15, 26, 0, -1, -3, 44], [20, 5, 5.5, 13.5, 0, 0, 0, 40], [34, -7.5, 4.0, 9.5, 0, 0, 0, 40], [44, -5.6, 2.6, 5.2, 0, 0, 0, 40], [50, -4.4, 1.7, 4.0, 0, 0, 0, 42],
  [57, -2.5, 0.9, 4.1, 0, 0.05, 0, 40], [63, 0.2, 0.7, 4.6, 0, 0.05, 0, 40], [68, 1.8, 1.3, 6.2, 0, 0, 0, 48], [74, 5, 9, 18, 0, 0, 0, 48], [82, 6, 19, 33, 0, -3, -6, 48], [89, 1.5, 5.5, 13, 1, 0.5, -6, 56], [97, -1, 6.5, 15, 1, 0, -6, 54], [104, -1.5, 4.8, 3.2, 1.5, 1, -9, 46], [112, 0.5, 4.2, -2.4, 6, 1.5, -13, 40],
]);

export const amanecer: Acto = {
  id: 'amanecer', dura: 112,
  voces: [[2, 14.8, 'El gas se enfría', 'Ya no hay nada que ver. Pero el gas guarda unas arrugas, y la gravedad las agranda.'], [18, 34, 'La edad oscura', 'Nada brilla en ninguna parte. Así, durante cien millones de años.'], [48.6, 55.6, 'La primera estrella', 'Se enciende la primera estrella. Cien veces el Sol, azul de tan caliente.'], [57.5, 71.4, 'Muere joven', 'Vive unos pocos millones de años y estalla. Deja los primeros átomos pesados: carbono, oxígeno, hierro.'], [73.2, 83.4, 'El amanecer', 'En otros nudos se encienden otras. El universo vuelve a tener luz.'], [85.5, 99.2, 'Las burbujas se tocan', 'Su luz abre burbujas en el gas, que crecen hasta tocarse.'], [101, 111.2, 'Más temprano de lo esperado', 'Hoy un telescopio ve estas galaxias, y son más brillantes y tempranas de lo que nadie esperaba.']],
  eras: [[0, 'La edad oscura', 'III', 'O'], [36, 'Las primeras estrellas', 'III', 'T'], [100, 'Las primeras galaxias', 'III', 'O']],
  hora: (t) => [0, LT(t)[0]],
  escena: (t) => (t < 16 ? 'gas' : t < 47 ? 'La edad oscura' : t < 57 ? 'La primera estrella' : t < 72 ? 'Muere joven' : t < 84 ? 'El amanecer' : t < 100 ? 'Las burbujas se tocan' : 'Más temprano de lo esperado'),
  crear(c) {
    // The star, the light that fills everything with the web against it, and the pink it leaves around.
    cielo = telon(`${RUIDO}${ESTRELLA}${VOL}${RUTA} vec4 cielo(vec3 d, vec2 uv) {
      vec3 col = vec3(0.0); float al = 0.0, ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)); vec3 az = vec3(0.13, 0.36, 1.0); vec3 o = uCam - uEst.xyz; float b = dot(o, d), D2 = dot(o, o), r = sqrt(max(D2 - b * b, 0.0)); if (b > 0.0) r = sqrt(D2);
      float tau = 0.0; vec3 luz = vec3(0.0);
      if (uFl > 0.001) {
        // The light arrives through the gas: every strand between you and it is a shadow; those near it burn.
        float D0 = sqrt(D2), T = D0 * 1.9, dt = T / 40.0; for (int i = 0; i < 40; i++) { vec3 x = o + d * (float(i) + ru) * dt; float R = length(x); vec3 y = x; y.xz = mat2(cos(1.1 / (R + 0.4)), sin(1.1 / (R + 0.4)), -sin(1.1 / (R + 0.4)), cos(1.1 / (R + 0.4))) * y.xz; float f = hebra(y * 0.062 + 0.21), n = 1.2 * ss(0.52, 0.80, f) * ss(0.15 + uFlK * 0.12, 0.8 + uFlK * 0.22, R); luz += exp(-tau) * n * dt * mix(az, vec3(0.65, 0.82, 1.0), exp(-R * 0.7)) * 1.5 / (0.5 + R * R) * exp(-f * 1.4); tau += n * dt * 3.0; }
        float bri = 0.52 * exp(-r * 0.20) + 0.75 * exp(-r / max(uFlK * 0.35, 0.05)) + 0.05; col += (mix(az, vec3(0.50, 0.74, 1.0), exp(-r * 0.9)) * bri * exp(-tau * 1.25) + luz * 0.5) * uFl; }
      if (uRosaA > 0.001) {
        // Around it, a hollow in the gas, with a rosy wall.
        float R = uRosa, N = 26.0, h = b * b - D2 + R * R * 1.35; if (h > 0.0) { float t0 = max(-b - sqrt(h), 0.0), t1 = -b + sqrt(h), dt = (t1 - t0) / N; vec3 s = vec3(0.0); for (float i = 0.0; i < N; i++) { vec3 x = o + d * (t0 + (i + ru) * dt); float q = length(x) / R; vec3 n = x / max(length(x), 1e-3); float v = vo(n * 0.24 + 0.4).r, g = hebra(x / R * 0.42 + 0.1), w = exp(-pow((q - 0.86 - 0.34 * (v - 0.5)) / 0.085, 2.0)); s += dt * w * mix(vec3(0.80, 0.045, 0.15), vec3(1.0, 0.30, 0.42), ss(0.3, 0.8, g)) * (0.10 + 2.6 * g * g); s += dt * ss(0.9, 0.2, q) * vec3(0.10, 0.03, 0.09) * 0.10; } col += s * uRosaA * 0.50 / pow(R, 0.55); } }
      if (uEsE > 0.001) { vec4 e = estrella(d, uEst.xyz, uEst.w, uEsK, uEsE, 5.5, uT * 2.0); col = mix(col, vec3(0.0), e.a) + e.rgb * mix(vec3(0.50, 0.78, 1.25), vec3(1.0, 0.86, 0.62), ss(12.0, 5.5, uEsK)); al = e.a; }
      return vec4(col, al); }`, uD);
    mc = medio(c.e, c.movil ? 1.9 : 1.6, [cielo.mesh]);
    burb = telon(`${VOL}${RUTA}${NUDOST} float dist(vec3 x) { ivec2 c = ivec2(floor(x.xz / 9.0 + 0.5)); float s = 0.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec4 n = nudoT(c + ivec2(i, j)); float R = max(0.0, uBur * (5.0 + 3.6 * n.w) - 2.4 * fract(n.w * 13.7)); vec3 v = x - n.xyz; v.y *= 0.92; s += exp(-(length(v) - R) * 1.6) * step(0.02, R); } return -log(max(s, 1e-9)) / 1.6 + 2.6 * (vo(x * 0.045).r - 0.5); }
      vec4 cielo(vec3 d, vec2 uv) { vec3 col = vec3(0.0); float al = 0.0, t = 0.3 + 0.9 * h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)); for (int i = 0; i < ${c.movil ? 34 : 52}; i++) { vec3 x = uCam + d * t; float s = dist(x), dt = clamp(abs(s) * 0.5, 0.16, 1.9) * (1.0 + t * 0.012), al2 = ss(15.0, 10.0, abs(x.y)); if (al2 > 0.0) { float w = exp(-pow((s + 0.15) / 0.24, 2.0)) * ss(0.5, 4.5, t), g = hebra(x * 0.05 + 0.3), fu = ss(0.0, 1.2, s); vec3 e = mix(vec3(0.62, 0.030, 0.13), vec3(1.0, 0.27, 0.42), ss(0.25, 0.8, g)) * w * (0.05 + 1.7 * g * g) + vec3(0.05, 0.11, 0.36) * fu * (0.004 + 0.075 * g * g) + vec3(0.42, 0.06, 0.20) * ss(0.2, -2.0, s) * 0.0022; col += (1.0 - al) * e * dt * exp(-t * 0.022) * al2; al += (1.0 - al) * (1.0 - exp(-(w * (0.12 + 0.6 * g) + fu * (0.02 + 0.10 * g)) * dt * al2)); } t += dt; if (t > 66.0 || al > 0.97) break; } return vec4(col * uBurA, al * uBurA); }`, { ...uD, uNudos: { value: nudosT } });
    mb = medio(c.e, c.movil ? 2.8 : 2.2, [burb.mesh]);
    gas = puntos(Math.floor(190000 * c.q), `${RED}${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { float ju; ivec2 cu; vec3 x = enRed(id, 3, ju, cu); vec4 g = h4(id * 5 + 77), h = h4(id * 5 + 90077); float cae = ss(0.0, 1.0, uJunta * 1.5 - 0.5 * g.x); vec3 des = (h.xyz - 0.5) * vec3(11.0, 9.0, 11.0) + (h4(id * 5 + 5511).xyz - 0.5) * 4.0; p = x + des * (1.0 - cae); p += 0.12 * sin(p.zxy * 1.3 + uT * 0.15); c = mix(vec3(0.16, 0.30, 0.85), vec3(0.42, 0.62, 1.0), ju * cae); c = mix(c, vec3(1.0, 0.34, 0.52), uLucA * ju * 0.55); s = 0.035 + 0.035 * g.y; a = uGas * (0.16 + 0.34 * cae * (0.4 + ju)) * (0.4 + 0.6 * g.z); }`, uD, 6);
    // Those that go with yours, around nothing.
    comp = hilos(Math.floor(34 * Math.max(c.q, 0.6)), 110, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 401), g = h4(id + 4401); float t = uTd - 13.0 * k * (0.6 + 0.7 * g.w); float r = mix(3.0 + 6.5 * h.x, 0.25 + 0.7 * h.x, ss(34.0, 46.5, t)) * (1.0 + 0.42 * sin(t * 0.31 * (0.7 + h.y) + h.z * 6.3)), an = h.w * 6.2832 + (0.16 * t + 0.55 * suave(t - 36.0) * 0.8) * (1.4 - 0.7 * h.x) * 1.7; vec3 n = normalize(vec3(g.x - 0.5, 0.9, g.y - 0.5)), e1 = normalize(cross(n, vec3(0.2, 0.1, 0.97))), e2 = cross(n, e1); p = (e1 * cos(an) + e2 * sin(an)) * r + n * r * 0.25 * sin(an * 0.61 + g.z * 6.0); c = mix(vec3(0.30, 0.44, 0.95), vec3(0.62, 0.66, 0.90), g.x); s = 0.010; a = uComp * (0.10 + 0.30 * g.y) * pow(1.0 - k, 1.2) * ss(0.0, 0.03, k + 0.02); }`, uD);
    // The gas falls, turning, tighter; and it heats.
    cae = puntos(Math.floor(90000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 601), g = h4(id + 60601); float r0 = 0.6 + 9.5 * pow(h.x, 0.75), u = clamp(uCae * 1.25 - 0.28 * r0 / 10.0, 0.0, 1.0), r = r0 * pow(max(1.0 - u, 0.0), 1.25) + 0.05 + 0.42 * h.x * u; float an = h.y * 6.2832 + 3.3 * log((r0 + 0.3) / (r + 0.12)) + uT * 0.05 / (0.2 + r) + 0.5 * sin(h.z * 6.0 + r * 1.4); float y = (h.z - 0.5) * r * mix(1.1, 0.30, u) + 0.12 * sin(an * 2.0 + r * 3.0) * r * 0.5; p = vec3(cos(an) * r, y, sin(an) * r); float q = exp(-r * 1.7) * uCae; c = mix(vec3(0.20, 0.32, 0.85), vec3(1.0, 0.30, 0.10), ss(0.10, 0.5, q)); c = mix(c, vec3(1.0, 0.66, 0.36), ss(0.45, 0.95, q)); s = 0.012 + 0.012 * g.x; float br = 0.5 + 0.5 * sin(an * 2.0 - 2.2 * log(r + 0.2) * 3.0); a = uComp * ss(0.02, 0.35, uCae) * (0.04 + 0.16 * br + 0.9 * q * q) * (0.3 + 0.7 * g.y); }`, uD, 8);
    azul = crearAzul(RUTA, H, uD, 420, 14, 1.5);
    // What it leaves: the first colours that are not hydrogen, in curtains that go through you.
    // (Gold and iron inside, oxygen around, and the shock ahead of it all.)
    capas = telon(`${VOL}${RUTA} vec4 cielo(vec3 d, vec2 uv) { float R = uNova, Rm = R * 1.16, b = dot(uCam, d), h = b * b - dot(uCam, uCam) + Rm * Rm; if (h <= 0.0) return vec4(0.0); float t0 = max(-b - sqrt(h), 0.0), t1 = -b + sqrt(h), N = ${c.movil ? '34.0' : '42.0'}, dt = (t1 - t0) / N, ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)); vec3 s = vec3(0.0); float al = 0.0;
      for (float i = 0.0; i < N; i++) { vec3 x = (uCam + d * (t0 + (i + ru) * dt)) / R; float r = length(x); vec3 n = x / max(r, 1e-3); vec4 v = vo(n * 0.21 + 0.37), z = vo(GI * x * 0.62); float f1 = hebra(x * 0.52 + 0.15), f2 = hebra(GI * x * 0.66), f3 = hebra(x * 0.84 + 0.6), q = r + 0.26 * (v.r - 0.5) + 0.10 * (z.r - 0.5); f1 = ss(0.24, 0.72, f1); f2 = ss(0.24, 0.72, f2); f3 = ss(0.24, 0.72, f3);
        float fu = exp(-pow((q - 0.97) / 0.035, 2.0)), me = exp(-pow((q - 0.76 - 0.10 * f2) / 0.075, 2.0)), de = exp(-pow((q - 0.50 - 0.16 * f3) / 0.12, 2.0));
        vec3 e = fu * (vec3(0.10, 0.30, 1.0) * (0.05 + f1 * f1 * 2.4) + vec3(1.0, 0.05, 0.20) * 2.2 * f3 * f3) + me * (vec3(0.00, 0.72, 0.62) * f2 * f2 * 3.4 + vec3(1.0, 0.05, 0.16) * f1 * f1 * f1 * 3.6) + de * (vec3(1.0, 0.22, 0.02) * f3 * f3 * 5.0 + vec3(1.0, 0.62, 0.16) * f2 * f2 * f2 * 5.0);
        s += (1.0 - al) * e * dt; al += (1.0 - al) * (1.0 - exp(-dt * (de * f3 * 3.0 + me * f2 * 1.6) * 1.6 / R)); }
      return vec4(s * uNoA * (0.085 / pow(R, 0.70)) * (1.0 + 2.5 * exp(-R * 0.55)), 0.0); }`, uD);
    mn = medio(c.e, c.movil ? 2.4 : 2.1, [capas.mesh]);
    nova = puntos(Math.floor(46000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 701), g = h4(id + 70701); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; vec3 n = vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz); float v = 0.35 + 0.66 * h.z; p = n * v * uNova; c = v < 0.58 ? vec3(1.0, 0.62, 0.22) : v < 0.82 ? vec3(0.35, 0.95, 0.80) : vec3(0.50, 0.68, 1.0); s = 0.010 + 0.022 * pow(g.x, 6.0); a = uNoA * (0.05 + 1.1 * pow(g.y, 8.0)) * (0.6 + 0.4 * sin(uT * 3.0 + g.z * 40.0)); }`, uD, 7);
    // One, three, a hundred: they light along the strands.
    luces = puntos(Math.floor(6400 * c.q), `${RED}${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { float ju; ivec2 cu; p = enRed(id * 2 + 700001, 3, ju, cu); vec4 g = h4(id + 801), h = h4(id + 80801); float d = length(p.xz), T = 0.02 + 0.45 * d / 36.0 + 0.55 * pow(g.x, 0.7) * (1.0 - 0.5 * ju); if (id < 4) T = 0.03 + 0.05 * float(id); float x = uLuc - T, on = ss(0.0, 0.03, x); float m = pow(g.y, 5.0); c = mix(vec3(0.42, 0.62, 1.0), vec3(0.85, 0.92, 1.0), h.x); c = mix(c, vec3(1.0, 0.70, 0.45), step(0.86, h.y)); s = 0.08 + 0.32 * m; a = uLucA * on * (0.35 + 2.4 * m) * (1.0 + 4.0 * exp(-max(x, 0.0) * 26.0)) * (0.85 + 0.15 * sin(uT * 2.0 + h.z * 40.0)); }`, uD, 22);
    gal = puntos(Math.floor(121 * 640 * c.q), `${RED}${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int n = id % 121; ivec2 cu = ivec2(n % 11 - 5, n / 11 - 5); vec4 A = nudo(cu), h = h4(id + 901), g = h4(id + 90901), e = h4(n * 7 + 31), e2 = h4(n * 7 + 5031); int gr = int(h.w * 6.0); vec4 b = h4(n * 97 + gr * 13 + 5); float r = pow(h.z, 1.6); vec3 x = esferaR(h) * r * (0.10 + 0.34 * b.w) + (b.xyz - 0.5) * vec3(1.5, 0.35, 0.9); float an = length(x.xz) * 2.4 * (e.x - 0.3) + uT * 0.02; x.xz = mat2(cos(an), sin(an), -sin(an), cos(an)) * x.xz; if (g.x < 0.18) x += vec3(1.0, 0.1, 0.4) * pow(g.y, 1.6) * 1.8 * (e.y > 0.5 ? 1.0 : -1.0) * vec3(1.0, 1.0, sin(g.y * 3.0)); vec3 k = normalize(e.xyz - 0.5 + vec3(0.0, 0.4, 0.0)); x = giro(x, normalize(cross(k, vec3(0.0, 1.0, 0.1))), 1.3 * e2.x); x = giro(x, k, e.w * 6.28);
      p = A.xyz + x * (0.45 + 0.85 * A.w); c = mix(vec3(0.46, 0.66, 1.0), vec3(1.0, 0.90, 0.80), pow(1.0 - r, 3.0)); c = mix(c, vec3(1.0, 0.30, 0.50), step(0.90, g.z)); s = 0.016 + 0.07 * pow(g.w, 9.0); a = uGal * (0.30 + 1.2 * pow(1.0 - r, 2.0)) * (0.4 + 0.8 * g.y) * (0.5 + 0.8 * A.w); }`, uD, 12);
    rayo = hilos(2, 24, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { float x = max(uTd - 102.6, 0.0); vec3 d = normalize(vec3(-0.80, 0.36, 0.46)); p = vec3(${GN.x.toFixed(3)}, ${GN.y.toFixed(3)}, ${GN.z.toFixed(3)}) + d * max(x * 1.2 + x * x * 0.5 - (0.5 + 1.1 * x) * k, 0.0); c = mix(vec3(1.0, 0.80, 0.55), vec3(1.0, 0.45, 0.20), max(k, 0.6 * float(id))); s = id == 0 ? 0.008 : 0.034; a = uRayo2 * (id == 0 ? 1.5 : 0.32) * pow(1.0 - k, 1.3); }`, uD);
    cua = puntos(4, `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = vec3(${QN.x.toFixed(3)}, ${QN.y.toFixed(3)}, ${QN.z.toFixed(3)}); float z = distance(uCam, p); s = z * (id == 0 ? 0.012 : id == 1 ? 0.04 : id == 2 ? 0.14 : 0.42) * (0.4 + 0.6 * uCua); c = id == 0 ? vec3(1.0) : mix(vec3(1.0, 0.90, 0.74), vec3(1.0, 0.66, 0.38), float(id) * 0.33); a = uCua * (id == 0 ? 6.0 : id == 1 ? 1.6 : id == 2 ? 0.32 : 0.10); }`, uD, 420);
    return (todas = [{ mesh: mc.mesh, antes: mc.antes, soltar: mc.soltar, mirar: (k) => cielo.mirar(k) }, { mesh: mb.mesh, antes: mb.antes, soltar: mb.soltar, mirar: (k) => burb.mirar(k) }, { mesh: mn.mesh, antes: mn.antes, soltar: mn.soltar, mirar: (k) => capas.mirar(k) }, gas, comp, cae, nova, luces, gal, azul, rayo, cua]);
  },
  cuadro(t, amb, c) {
    D.uTd.value = t; ruta(t, h); D.uCab.value.copy(h);
    D.uGas.value = 0.75 * ss(0.5, 4, t) * (1 - ss(13.5, 19, t)) + 0.9 * ss(70, 77, t) * (1 - ss(84, 88, t)) + 0.35 * ss(96, 102, t) * (1 - ss(107, 111, t)); D.uJunta.value = 0.92 * ss(1.5, 16, t) + 0.08 * ss(70, 80, t);
    D.uComp.value = ss(15, 21, t) * (1 - ss(45.7, 46.4, t)); D.uCae.value = ss(33, 47, t) ** 1.3;
    // A second of nothing. Then, light.
    D.uFl.value = 1.5 * ss(47.3, 47.6, t) * (1 - 0.72 * ss(48.2, 52, t)) * (1 - ss(52, 56, t)); D.uFlK.value = mix(7, 0.9, ss(47.4, 53.5, t));
    const la = 1 + 0.05 * Math.sin(t * 5.2) * ss(56, 59, t), hin = ss(59.5, 62.9, t), mue = ss(ESTALLA - 0.35, ESTALLA, t);
    D.uEst.value.set(0, 0, 0, (0.34 + 0.02 * Math.sin(amb * 0.7)) * la * (1 + 1.25 * hin) * (1 - 0.93 * mue) * (0.75 + 0.25 * ss(47.3, 48.5, t))); D.uEsK.value = mix(26, 5.2, hin) ; D.uEsE.value = 0.70 * (1 + 2.2 * (1 - ss(47.6, 51, t))) * ss(47.3, 47.5, t) * (t < ESTALLA ? 1 : 0);
    D.uRosa.value = 1.0 + 2.2 * ss(50, 58, t) + 0.03 * (t - 50); D.uRosaA.value = ss(50, 55, t) * (1 - ss(63.3, 64.2, t));
    const x = Math.max(0, t - ESTALLA); D.uNova.value = 0.35 + 1.55 * x ** 0.92; D.uNoA.value = t < ESTALLA ? 0 : 1 - ss(72, 78.5, t);
    const fl = x > 0 ? Math.exp(-x * 3.6) : 0;
    c.velo(1.3 * fl, 1.05 * fl, 0.85 * fl);
    D.uLuc.value = ss(70.5, 86, t) * 1.05; D.uLucA.value = ss(70, 71, t) * (1 - 0.75 * ss(86, 92, t)) * (1 - ss(98, 103, t)); D.uBur.value = 1.05 * ss(80, 98.5, t); D.uBurA.value = ss(80, 86, t) * (1 - ss(96.5, 102, t)); D.uGal.value = ss(88, 100, t) * (1 - ss(109, 111.8, t));
    D.uRayo2.value = ss(102.4, 103.4, t) * (1 - ss(108, 110, t)); D.uCua.value = ss(105, 112, t) ** 2;
    const k = CAM(t), z = 1 - ss(2.0, 12, t);
    p.set(k[0], k[1], k[2]); q.set(k[3], k[4], k[5]);
    // (It is seen as it was, and little by little from elsewhere.)
    arr.set(0, 1, 0); if (z > 0) { ruta(t + 0.05, d1).sub(h); igual(NIEBLA, h, d1, w, w1, arr); p.lerp(w, z); q.lerp(w1, z); arr.lerp(d1.set(0, 1, 0), 1 - z).normalize(); }
    if (t > 106) q.lerp(QN, ss(105, 111.5, t));
    c.camara(p, q, mix(k[6], 48, z), 0.05 * Math.sin(t * 0.11), arr, 1.7);
    const d = p.distanceTo(h), g = 1 + d * 0.05;
    H.uHiT.value = t; H.uHiL.value = mix(26, 14, ss(0, 16, t)); H.uHiR.value = 1 + d * 0.03; H.uHiV.value = mix(6, 3, ss(2, 12, t)); H.uHiG.value = g; H.uHiF.value = 0.006; H.uHiQ.value = 0.14; H.uHiA.value = mix(0.62, 0.42, ss(16, 24, t)) * (1 - ss(46, 47, t)) + 0.55 * ss(49, 52, t) * (1 - ss(63, 63.6, t)) + 0.55 * ss(66, 69, t) * (1 - 0.6 * ss(86, 92, t));
    c.azul(h, H.uHiA.value * 1.2, 0.6);
    ver(todas, [(D.uFl.value > 0.002 || D.uEsE.value > 0.002 || D.uRosaA.value > 0.002) && todas[0], D.uBurA.value > 0.002 && todas[1], D.uNoA.value > 0.003 && todas[2], D.uGas.value > 0.003 && gas, D.uComp.value > 0.003 && comp, D.uComp.value > 0.003 && D.uCae.value > 0.01 && cae, D.uNoA.value > 0.003 && nova, D.uLucA.value > 0.003 && luces, D.uGal.value > 0.003 && gal, H.uHiA.value > 0.003 && azul, D.uRayo2.value > 0.003 && rayo, D.uCua.value > 0.0005 && cua]);
    return { expo: 1.15, bloom: 0.5, radio: 0.72, umbral: 0.12, vineta: 0.42, sombra: 0.7 * ss(47.3, 47.6, t) * (1 - ss(52, 56, t)) + 0.45 * ss(86, 90, t) * (1 - ss(97, 101, t)) };
  },
};
