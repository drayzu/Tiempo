import * as THREE from 'three';
import { hilos, medio, mix, pista, puntos, ss, telon, u1, u3, u4, VOL, VOLU, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * The last light (GUION 66–67): shadows with a warmth nobody could feel; they go, and one is left. It
 * shrinks and heats: red, orange, white, blue, and a flash. Its light goes away and reddens until it
 * is lost. Then, nothing.
 */
const N = 8, FIN = 18.6;
const S = { uSo: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, uCo: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, uUl: u1(), uDe: u1(), uBr: u1(), uCe: u3(), uLu: u4() };
const uS = { ...S, ...VOLU } as unknown as Uni;
/** Where, how big, and when it goes (the first is the last). */
const DONDE: [number, number, number, number, number][] = [[0, 0, 0, 1.15, FIN], [-7.5, 2.6, -9, 1.5, 9.8], [9, -2.4, -15, 2.1, 11.4], [5.4, 3.4, -4, 0.5, 6.4], [-16, -5, -28, 2.6, 8.2], [19, 8, -36, 2.4, 7.0], [-3.2, -3.0, 2.4, 0.34, 4.8], [3, 9, -30, 1.6, 5.6]];
/** Its colour as it heats: hardly red, orange, white, blue. */
const CAL = pista([[0, 0.55, 0.035, 0.012], [0.45, 0.95, 0.10, 0.02], [0.68, 1.0, 0.34, 0.08], [0.84, 1.0, 0.80, 0.52], [0.94, 0.72, 0.86, 1.0], [1, 0.42, 0.62, 1.0]]);
let som: ReturnType<typeof telon>, ms: ReturnType<typeof medio>, chispa: Pieza, ida: Pieza, todas: Pieza[] = [];
const p = new THREE.Vector3(), q = new THREE.Vector3();

export const ultimaluz: Acto = {
  id: 'ultimaluz', dura: 40,
  voces: [[1.2, 7.6, 'La última luz', 'Solo quedan agujeros negros, que se evaporan muy, muy despacio.'], [9, 22.6, 'La última luz', 'El último agujero negro se encoge, se calienta y termina en un destello. Después, nada vuelve a brillar.'], [27, 37, 'La oscuridad', 'Frío, vacío y calma. Ya nada cambia.']],
  eras: [[0, 'La última luz', 'VI', 'T'], [24, 'La oscuridad', 'VI', 'T']],
  hora: (t) => [3, t < 24 ? pista([[0, 40.1], [5, 68], [12, 92], [FIN, 100], [24, 104]])(t)[0] : 104 * 10 ** (8 * ((t - 24) / 16) ** 1.5)],
  escena: (t) => (t < 4.4 ? 'ultima-luz' : t < 25.5 ? 'La última luz' : 'oscuridad'),
  crear(c) {
    som = telon(`${VOL} uniform vec4 uSo[${N}], uCo[${N}]; vec4 cielo(vec3 d, vec2 uv) { vec3 col = vec3(0.0); float al = 0.0, ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0));
      for (int i = ${N - 1}; i >= 0; i--) { float R = uSo[i].w; if (R <= 0.0 || uCo[i].w <= 0.0) continue; vec3 o = uCam - uSo[i].xyz; float b = dot(o, d); if (b > 0.0) continue; float D = length(o), r = sqrt(max(dot(o, o) - b * b, 0.0)), px = D / uFocal, x = r / R; vec3 m = normalize(o - d * b + 1e-5); float fi = float(i) * 0.31;
        // (What it gives off is not a ring: it comes and goes round it, like breath in the cold.)
        float e = max(x - 1.0, 0.0); vec3 y = giro(m, d, 0.9 * e / (1.0 + 0.5 * e)) * (1.0 + 0.75 * e); float g = vo(y * 0.34 + fi + vec3(0.0, uT * 0.006, 0.0)).r, h = hebra(y * 0.52 + 0.10 * g + fi + vec3(0.0, uT * 0.010, 0.0)); x *= 1.0 + 0.05 * (g - 0.5);
        float gl = exp(-e * 5.0) * (0.10 + 1.5 * ss(0.36, 0.70, g) * (0.35 + h)) + exp(-e * 1.5) * 0.36 * ss(0.30, 0.72, g) * (0.2 + 1.1 * h) + 0.045 / (1.0 + e * e * 1.6); float bo = ss(1.03 + px / R, 0.93 - px / R, x) * ss(0.0, 0.06, uCo[i].w * 3.0);
        // A shadow, with a little of its own light come round to the front.
        vec3 lu = uCo[i].rgb * uCo[i].w; float fr = pow(clamp(x, 0.0, 1.0), 9.0) * (0.10 + 0.8 * g * h); col = col * (1.0 - bo) + mix(lu * gl, lu * fr * 0.55, bo); al = 1.0 - (1.0 - al) * (1.0 - bo); }
      return vec4(col * (0.985 + 0.03 * ru), al); }`, uS);
    ms = medio(c.e, 1.0, [som.mesh]);
    // Each one's end, seen from far: a spark.
    chispa = { ...puntos(N * 3, `uniform vec4 uSo[${N}]; uniform float uUl; uniform vec4 uLu; const float CU[${N}] = float[${N}](${DONDE.map((x) => x[4].toFixed(2)).join(', ')}); void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int i = id / 3, m = id % 3; p = uSo[i].xyz; float z = distance(p, uCam), x = uUl - CU[i], f = x < 0.0 ? exp(x * 7.0) * step(-0.8, x) : exp(-x * 2.6); f *= i == 0 ? 1.0 : 0.75; c = mix(vec3(1.0), vec3(0.42, 0.60, 1.0), float(m) * 0.5); s = z * (m == 0 ? 0.0035 : m == 1 ? 0.013 : i == 0 ? 0.11 : 0.045); a = f * (m == 0 ? 7.0 : m == 1 ? 1.3 : 0.16); }`, uS, 900), fija: true };
    // Its light, going away for ever: the space it crosses grows, and it reddens.
    ida = hilos(Math.floor(2600 * c.q), 14, `uniform float uUl; void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 71), g = h4(id + 7071); float cz = 2.0 * h.x - 1.0, f = 6.2832 * h.y; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz), t = normalize(cross(n, vec3(0.3, 0.8, 0.52))); float x = max(uUl - ${FIN.toFixed(1)} + 0.35 - 0.9 * pow(g.x, 3.0), 0.0), y = max(x - 0.020 * k * (1.0 + 2.0 * g.y), 0.0), r = 26.0 * y * (0.80 + 0.20 * g.z) + 2.0 * y * y; p = n * r + t * sin(y * (0.8 + 1.4 * g.w) + 6.2832 * h.z) * 0.045 * r;
      float w = clamp(y / 5.2, 0.0, 1.0); c = mix(mix(vec3(0.55, 0.74, 1.0), vec3(1.0, 0.86, 0.66), ss(0.04, 0.30, w)), vec3(1.0, 0.13, 0.03), ss(0.24, 0.72, w)); s = 0.02 + 0.03 * pow(h.w, 6.0); a = ss(0.35, 0.9, y) * 1.3 * (0.3 + 1.6 * h.w * h.w) * pow(1.0 - w, 1.5) * (1.0 - k); }`, uS, 3);
    return (todas = [{ mesh: ms.mesh, antes: ms.antes, soltar: ms.soltar, mirar: (k) => som.mirar(k) }, ida, chispa]);
  },
  cuadro(t, amb, c) {
    S.uUl.value = t; const ini = ss(0.2, 3.4, t), x = t - FIN;
    DONDE.forEach(([a, b, d, R0, cu], i) => {
      const w = Math.min(t / cu, 1), m = Math.pow(Math.max(1 - w ** (i ? 3 : 1.7), 0), i ? 1 / 3 : 0.6), [r, g, bl] = CAL(1 - m);
      S.uSo.value[i].set(a, b, d, t < cu ? R0 * m + (i ? 0.02 : 0.012) : 0);
      S.uCo.value[i].set(r, g, bl, ini * (0.20 + 0.10 * Math.sin(amb * 0.5 + i) + 1.5 * (1 - m) ** 1.6) * (i ? 0.75 : 1));
    });
    // Nearer as there is less of it; and at the flash one is thrown back.
    const cer = ss(3, 13.5, t), D = mix(12.5, 4.6, cer) - 0.9 * ss(13, FIN, t) + 3.2 * (1 - Math.exp(-Math.max(x, 0) * 1.3)), an = 0.30 - 0.5 * cer + 0.05 * Math.sin(amb * 0.1);
    p.set(Math.sin(an) * D, 0.10 * D, Math.cos(an) * D); q.set(mix(0.8, 0, ss(3, 10, t)), mix(0.35, 0, ss(3, 10, t)), 0);
    c.camara(p, q, 50, 0, undefined, 1.3);
    const f = x < 0 ? 0.9 * Math.exp(x * 9) : 0.9 * Math.exp(-x * 3.0) + 0.10 * Math.exp(-x * 0.8), z = ss(0.3, 3.2, x);
    c.velo(f * mix(1, 1, z), f * mix(1, 0.32, z), f * mix(1.12, 0.10, z));
    ver(todas, [t < FIN && todas[0], x > 0 && x < 7 && ida, t < FIN + 2.5 && chispa]);
    return { expo: 1.15, bloom: 0.5, radio: 0.78, umbral: 0.1, vineta: 0.42 * (1 - Math.min(f * 1.4, 1)), sombra: 0.15 };
  },
};
