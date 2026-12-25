import * as THREE from 'three';
import { cargar } from '../../../src/horizontes/mapas';
import { camino } from '../camino';
import { crearAzul, h4, hiloAzul, hilos, medio, mix, pista, puntos, SOLV, ss, telon, u1, u3, VOL, VOLU, type Uni } from '../luz';
import { RAIZ } from '../raiz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * The planets let go, and the Earth breaks (GUION 70–71). The orbits, that were loops, open, from the
 * outside in; a blue one comes to you. Then the cracks, the pieces with their mantle in sight, and the
 * sea coming off in sheets. (The Earth's radius is 1; its star is at 0.)
 */
const RO = [22, 38, 60, 96, 150, 216], TE = [11.6, 9.4, 7.2, 5.4, 3.6, 2.0], F0 = [0.4, 2.9, 5.35, 3.9, 1.0, 4.7], OM = RO.map((r) => 1.15 * (60 / r) ** 1.15), CRUJE = 15.3, ROMPE = 17.5;
/** (Free, it keeps its turn: the wider, the slower.) */
const planeta = (i: number, t: number, o: THREE.Vector3) => { const x = Math.max(t - TE[i], 0), b = 0.045, r = RO[i] * (1 + b * x * x), sb = Math.sqrt(b), f = F0[i] + OM[i] * (Math.min(t, TE[i]) + 0.5 * (x / (1 + b * x * x) + Math.atan(sb * x) / sb)); const k = r * (1 + (0.035 + 0.035 * Math.sin(i * 4.1)) * Math.cos(f - i * 1.7)); return o.set(Math.cos(f) * k, 0.05 * r * Math.sin(f + i * 1.3), Math.sin(f) * k); };
const S = { uMr: u1(), uTr: u1(), uE: u3(), uEr: u1(1), uGr: u1(), uDes: u1(), uMar: u1(), uAi: u1(1), uSi: u1(1), uSt: u1(1), uFr: u1(), uTA: u1(1), uP: { value: Array.from({ length: 21 }, () => new THREE.Vector3()) }, uAx: { value: Array.from({ length: 21 }, () => new THREE.Vector4(0, 1, 0, 0)) } };
const uS = { ...S, ...VOLU } as unknown as Uni, H = hiloAzul(), N = 21;
/** Where each piece is, inside. */
const CEN = Array.from({ length: N }, (_, i) => { const h = h4(i + 9), y = 1 - (2 * (i + 0.5)) / N, f = i * 2.39996 + (h[0] - 0.5) * 0.9, r = Math.sqrt(1 - y * y), q = 0.70 + 0.16 * h[1]; return new THREE.Vector3(Math.cos(f) * r, y + (h[2] - 0.5) * 0.2, Math.sin(f) * r).multiplyScalar(q); });
const EJES = CEN.map((_, i) => { const h = h4(i + 509); return new THREE.Vector3(h[0] - 0.5, h[1] - 0.5, h[2] - 0.5).normalize(); });
const COM = /* glsl */ `
  uniform float uMr, uTr, uEr, uGr, uDes, uMar, uAi, uSi, uSt, uFr, uTA; uniform vec3 uE, uP[${N}]; uniform vec4 uAx[${N}];
  const vec3 CE[${N}] = vec3[${N}](${CEN.map((c) => `vec3(${c.toArray().map((x) => x.toFixed(4)).join(', ')})`).join(', ')});
  const float RO[6] = float[6](${RO.map((x) => x.toFixed(1)).join(', ')}), TE[6] = float[6](${TE.map((x) => x.toFixed(2)).join(', ')}), OM[6] = float[6](${OM.map((x) => x.toFixed(5)).join(', ')}), F0[6] = float[6](${F0.map((x) => x.toFixed(2)).join(', ')});
  vec3 suelta(float R, float te, float om, float f0, float t, float in0) { float x = max(t - te, 0.0), b = 0.045, r = R * (1.0 + b * x * x), sb = sqrt(b), f = f0 + om * (min(t, te) + 0.5 * (x / (1.0 + b * x * x) + atan(sb * x) / sb)); return vec3(cos(f) * r, 0.05 * r * sin(f + in0), sin(f) * r); }
  vec3 planeta(int i, float t) { float x = max(t - TE[i], 0.0), b = 0.045, r = RO[i] * (1.0 + b * x * x), sb = sqrt(b), f = F0[i] + OM[i] * (min(t, TE[i]) + 0.5 * (x / (1.0 + b * x * x) + atan(sb * x) / sb)), I = float(i), k = r * (1.0 + (0.035 + 0.035 * sin(I * 4.1)) * cos(f - I * 1.7)); return vec3(cos(f) * k, 0.05 * r * sin(f + I * 1.3), sin(f) * k); }
`;
let todas: Pieza[] = [], sol: ReturnType<typeof telon>, lazos: Pieza, cint: Pieza, mundos: Pieza, tie: ReturnType<typeof telon>, ms: ReturnType<typeof medio>, polvo: Pieza, agua: Pieza, est: Pieza, azul: Pieza, queda: Pieza, via: ReturnType<typeof camino>;
const p = new THREE.Vector3(), q = new THREE.Vector3(), e = new THREE.Vector3(), L = new THREE.Vector3(), h = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), lado = new THREE.Vector3();
/** From the star's side, a little round: seven tenths of it in daylight. */
planeta(2, 14, e); const VIS = new THREE.Vector3().copy(e).multiplyScalar(-1).normalize().multiplyScalar(0.62).add(new THREE.Vector3(0, 1, 0).cross(e).normalize().multiplyScalar(0.80)).add(new THREE.Vector3(0, 0.22, 0)).normalize();
/** Where the camera is from the Earth, when it is near. */
const cerca = (t: number, o: THREE.Vector3) => o.copy(VIS).applyAxisAngle(up, 0.06 * (t - 14)).multiplyScalar(pista([[14, 3.5], [17.4, 3.25], [20, 4.4], [24, 5.0], [27, 4.4], [30, 2.4]])(t)[0]);
const enTierra = (t: number, o: THREE.Vector3) => planeta(2, Math.min(t, 14) + (t > 14 ? (t - 14) * 0.02 : 0), o);
const KE: number[][] = []; for (let t = -8; t <= 30.01; t += 0.5) { enTierra(t, e); const k = ss(17.4, 23, t); cerca(Math.max(t, 14), h).normalize(); lado.copy(up).cross(h).normalize(); const f = t * 1.1, near = Math.max(t, 14); q.copy(lado).multiplyScalar(Math.cos(f) * 1.07).addScaledVector(h, Math.sin(f) * 1.07 * (1 - k)).addScaledVector(up, 0.28 * Math.sin(t * 0.7)); cerca(near, p); q.multiplyScalar(1 - ss(22, 28, t)).addScaledVector(h, p.length() * 0.42 * k).addScaledVector(up, 0.5 * k * (1 - ss(24, 29, t))); KE.push([t, e.x + q.x, e.y + q.y, e.z + q.z]); }

export const rota: Acto = {
  id: 'rota', dura: 30,
  voces: [[1.2, 11, 'Faltan tres meses', 'Los planetas se sueltan de su estrella.'], [15.6, 26, 'Faltan treinta minutos', 'La Tierra se rompe en pedazos.']],
  eras: [[0, 'Faltan tres meses', 'VI', 'E'], [14, 'Faltan treinta minutos', 'VI', 'E']],
  hora: () => [3, 10.342],
  escena: (t) => (t < 14 ? 'Faltan tres meses' : 'Faltan treinta minutos'),
  async crear(c) {
    const b = `${RAIZ}texturas/`, [dia, nubes] = await Promise.all([cargar(`${b}2k_earth_daymap.jpg`, true), cargar(`${b}2k_earth_clouds.jpg`, false)]);
    via = camino(KE, 1, 768);
    est = hilos(Math.floor(1500 * c.q), 6, `${COM} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 331), g = h4(id + 3331); float cz = 2.0 * h.x - 1.0, f = 6.2832 * h.y; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz); float x = uTr + 3.0 + 9.0 * h.z, l = 0.35 * k; p = n * (700.0 + 2600.0 * h.w) * (1.0 + 0.055 * (x - l) * (x - l) * 0.25); c = mix(vec3(0.70, 0.82, 1.0), vec3(1.0, 0.72, 0.46), g.x); float m = pow(g.y, 6.0); s = 3.0 + 12.0 * m; a = (0.40 + 1.5 * m) * (1.0 - k) * ss(30.0, 6.0, uTr) * ss(0.0, 1.5, uTr); }`, uS, 4);
    sol = telon(`${VOL}${SOLV}${COM} vec4 cielo(vec3 d, vec2 uv) { vec4 s = solv(d, vec3(0.0), 4.2, 4.6, 0.95 * uSt, 1.4, uTr * 1.6, vec3(1.0, 0.78, 0.50)); return vec4(s.rgb, s.a * ss(0.0, 0.3, uSt)); }`, uS);
    lazos = { ...hilos(21, 420, `${COM} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int i = id % 7, m = id / 7; float L = i == 6 ? 0.9 : min(6.2832 / OM[i], 26.0) * 1.0; float t = uTr - L * k; c = i == 0 ? vec3(0.75, 0.62, 0.50) : i == 1 ? vec3(1.0, 0.82, 0.52) : i == 2 ? vec3(0.24, 0.56, 1.0) : i == 3 ? vec3(1.0, 0.42, 0.24) : i == 4 ? vec3(0.95, 0.76, 0.55) : i == 5 ? vec3(0.42, 0.82, 0.90) : vec3(0.75, 0.78, 0.85);
      if (i == 6) { p = planeta(2, t) + vec3(cos(t * 7.0), 0.1, sin(t * 7.0)) * (2.6 + 0.5 * max(t - 6.6, 0.0) * max(t - 6.6, 0.0)); } else p = planeta(i, t); float d = distance(p, uCam); s = d * (m == 0 ? 0.0011 : m == 1 ? 0.0042 : 0.016); a = uSi * (m == 0 ? 0.62 : m == 1 ? 0.15 : 0.022) * (i == 6 ? 0.3 : 1.0) * pow(1.0 - k, 0.75) * ss(0.0, 2.2, uTr); a *= i == 2 ? ss(6.0, 30.0, distance(p, uE)) : 1.0; }`, uS, 9), fija: true };
    // The small ones, that never made a planet.
    cint = hilos(Math.floor(2600 * c.q), 12, `${COM} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 4001), g = h4(id + 40001); float R = 118.0 + 26.0 * (h.x + h.z - 1.0) * (0.7 + 0.5 * sin(6.2832 * h.y * 2.0 + 1.0)), om = 1.15 * pow(60.0 / R, 1.15), te = 4.5 + 1.2 * (h.w - 0.5) - (R - 116.0) * 0.05; float L = 0.5 + 0.8 * g.y; p = suelta(R, te, om, 6.2832 * h.y, uTr - L * k, h.z * 6.0) + vec3(0.0, (g.x - 0.5) * 9.0, 0.0); c = mix(vec3(0.62, 0.56, 0.52), vec3(1.0, 0.74, 0.48), g.w * g.w); s = 0.16 + 0.35 * pow(g.z, 8.0); a = uSi * 0.30 * (0.12 + g.w * g.w) * (1.0 - k) * ss(0.4, 2.8, uTr) * ss(8.0, 40.0, distance(p, uCam)); }`, uS, 4);
    mundos = { ...puntos(18, `${COM} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int i = id % 6, m = id / 6; p = planeta(i, uTr); float z = distance(p, uCam); c = i == 0 ? vec3(0.85, 0.74, 0.62) : i == 1 ? vec3(1.0, 0.88, 0.62) : i == 2 ? vec3(0.42, 0.70, 1.0) : i == 3 ? vec3(1.0, 0.52, 0.32) : i == 4 ? vec3(1.0, 0.84, 0.66) : vec3(0.60, 0.92, 1.0); if (m == 0) c = mix(c, vec3(1.0), 0.5); s = z * (m == 0 ? 0.0042 : m == 1 ? 0.014 : 0.05); a = uSi * (m == 0 ? 3.0 : m == 1 ? 0.6 : 0.05) * ss(0.0, 1.6, uTr); if (i == 2) a *= ss(12.0, 60.0, z); }`, uS, 200), fija: true };
    tie = telon(`${VOL}${COM} uniform sampler2D uMapa, uNubes;
      vec2 uvT(vec3 n) { return vec2(atan(-n.z, n.x) / 6.2831853 + 0.5, 0.5 + asin(clamp(n.y, -1.0, 1.0)) / 3.14159265); }
      /** How far the break between i and j goes from straight. */
      float mella(vec3 y) { return 0.17 * (vo(y * 0.62 + 0.21).r - 0.5) + 0.085 * (vo(y * 1.9).b - 0.45); }
      vec3 magma(vec3 y, float ry, vec3 n, float li) { vec4 a = vo(y * 1.05 + vec3(0.0, uTr * 0.006, 0.0)), b = vo(GI * y * 3.1 + 0.12 * a.r), e2 = vo(y * 8.0); float ho = ss(1.0, 0.50, ry), ve = ss(0.40, 0.78, b.g * 0.6 + a.g * 0.5), I = ho * ho * 1.5 + 0.10 + ve * (0.55 + 0.6 * ho); I *= 0.45 + 0.9 * a.b * (0.55 + 0.9 * e2.b); I *= mix(1.0, 0.42, uFr); vec3 c = mix(vec3(0.42, 0.018, 0.004), vec3(1.0, 0.17, 0.02), ss(0.04, 0.55, I)); c = mix(c, vec3(1.0, 0.52, 0.14), ss(0.5, 1.15, I)); c = mix(c, vec3(1.0, 0.86, 0.55), ss(1.1, 2.0, I)); vec3 co = mix(vec3(0.055, 0.040, 0.034), vec3(0.20, 0.13, 0.09), e2.b * b.b * 1.8); float cor = ss(0.930, 0.962, ry + 0.03 * (b.r - 0.5)); return mix(c * (0.05 + I * I * 1.1 + 0.45 * I) + co * li * 0.5, co * (li * 1.1 + 0.02) + vec3(1.0, 0.2, 0.03) * 0.05, cor); }
      vec4 cielo(vec3 d, vec2 uv) {
        vec3 O = uCam - uE, LZ = normalize(-uE), col = vec3(0.0); float al = 0.0, b0 = dot(O, d), D2 = dot(O, O), h0 = b0 * b0 - D2 + 1.0, r0 = sqrt(max(D2 - b0 * b0, 0.0)), T = 1e6; vec3 m0 = normalize(O - d * b0 + 1e-5);
        float fuera = ss(1.0, 1.02, r0);
        // The air: a line, and then a cloth that lifts.
        if (uAi > 0.0 && b0 < 0.0) { float x = max(r0 - 1.0, 0.0), l = ss(-0.25, 0.5, dot(m0, LZ)), w = 0.020 + 0.16 * uMar; col += mix(vec3(0.16, 0.42, 1.0), vec3(0.75, 0.86, 1.0), uMar * 0.5) * exp(-x / w) * (0.75 - 0.5 * uMar) * (0.35 + 1.3 * uMar * vo(m0 * 0.8 + vec3(0.0, uTr * 0.02, 0.0)).g + (1.0 - uMar) * 0.65) * l * uAi; }
        // The heart, in sight.
        float Rn = 0.45, ab = ss(${ROMPE.toFixed(1)}, ${(ROMPE + 1.6).toFixed(1)}, uTr); col += vec3(1.0, 0.36, 0.09) * ab * (0.42 * exp(-r0 * 1.5) + 0.10 * exp(-r0 * 0.6)) * (1.0 - uDes) * uTA;
        if (ab > 0.0) { float hh = b0 * b0 - D2 + Rn * Rn; if (hh > 0.0 && b0 < 0.0) { float t = -b0 - sqrt(hh); vec3 n = (O + d * t) / Rn; vec4 a = vo(n * 0.8 + uTr * 0.012), g = vo(GI * n * 2.4 + 0.2 * a.r + uTr * 0.02); float I = (0.22 + 1.5 * g.b * a.b + 0.75 * ss(0.4, 0.8, g.g)) * mix(1.0, 0.75, uFr); float mu = max(dot(n, -d), 0.0), vi = ss(uDes * 1.9 - 0.1, uDes * 1.9 + 0.1, g.r * 0.6 + 0.3); col = mix(col, mix(vec3(1.0, 0.24, 0.04), vec3(1.0, 0.82, 0.50), ss(0.45, 1.5, I)) * I * (0.55 + 0.6 * mu) * uTA, vi); al = vi; if (vi > 0.5) T = t; } }
        // The pieces.
        float cerco = 1.0; bool ent = uTr < ${ROMPE.toFixed(1)}; int gana = -1; vec3 Y, NN; float hu = 0.0, sl = 9.0; bool piel = false;
        if (ent) { if (h0 > 0.0 && b0 < 0.0) { T = -b0 - sqrt(h0); Y = O + d * T; NN = Y; piel = true; float z1 = -9.0, z2 = -9.0; int w1 = 0; for (int i = 0; i < ${N}; i++) { float z = dot(Y, CE[i]) - 0.5 * dot(CE[i], CE[i]); if (z > z1) { z2 = z1; z1 = z; w1 = i; } else if (z > z2) z2 = z; } gana = w1; sl = 1e3; float me = mella(Y); if (uGr > 0.0) for (int j = 0; j < ${N}; j++) { if (j == w1) continue; vec3 n = CE[j] - CE[w1]; float Ln = max(length(n), 1e-4), x = (0.5 * (dot(CE[j], CE[j]) - dot(CE[w1], CE[w1])) + (w1 < j ? 1.0 : -1.0) * me * Ln - dot(Y, n)) / Ln; sl = min(sl, abs(x)); } } }
        else for (int i = 0; i < ${N}; i++) {
          vec3 c = CE[i], Q = O - uP[i] - c; float bb = dot(Q, d); if (bb * bb - dot(Q, Q) + 0.50 <= 0.0) continue; vec3 o = c + giro(Q, uAx[i].xyz, -uAx[i].w), dd = giro(d, uAx[i].xyz, -uAx[i].w); float B = dot(o, dd), hh = B * B - dot(o, o) + 1.0; if (hh <= 0.0) continue; hh = sqrt(hh);
          float t0, t1, me = 0.0, cc = 0.5 * dot(c, c); int pl; for (int v = 0; v < 3; v++) { t0 = -B - hh; t1 = -B + hh; pl = -1; for (int j = 0; j < ${N}; j++) { if (j == i) continue; vec3 n = CE[j] - c; float den = dot(dd, n); den = abs(den) < 1e-6 ? 1e-6 : den; float t = (0.5 * dot(CE[j], CE[j]) - cc + (v == 0 ? 0.055 : (i < j ? 1.0 : -1.0) * me) * length(n) - dot(o, n)) / den; if (den > 0.0) t1 = min(t1, t); else if (t > t0) { t0 = t; pl = j; } if (t0 > t1) break; } if (t0 > t1) break; me = mella(o + dd * t0); }
          if (t0 > t1 || t0 < 0.02 || t0 > T) continue; vec3 y = o + dd * t0; float ry = length(y); bool con = false;
          if (ry < Rn) { float hi = B * B - dot(o, o) + Rn * Rn; t0 = -B + sqrt(max(hi, 0.0)); if (t0 > t1 || t0 > T) continue; y = o + dd * t0; con = true; pl = -2; }
          // (And in the end, dust.)
          float de = vo(y * 0.75 + float(i) * 0.13).r * 0.62 + vo(y * 2.6).b * 0.38, um = uDes * 1.05 + 0.10 * (length(y - c) - 0.3); if (uDes > 0.0 && de < um) continue; hu = uDes > 0.0 ? ss(um + 0.07, um, de) : 0.0;
          T = t0; gana = i; Y = y; piel = pl == -1; vec3 n = pl == -1 ? y : con ? -y / Rn : normalize(CE[max(pl, 0)] - c); if (pl >= 0) { vec3 z = y * 2.3, k = vec3(0.035, 0.0, 0.0); vec3 g = vec3(vo(z + k.xyy).b - vo(z - k.xyy).b, vo(z + k.yxy).b - vo(z - k.yxy).b, vo(z + k.yyx).b - vo(z - k.yyx).b); n = normalize(n - g * 1.1); }
          NN = giro(n, uAx[i].xyz, uAx[i].w); sl = 0.03 + max(1.0 - ry, 0.0);
          if (piel) { sl = 1e3; for (int j = 0; j < ${N}; j++) { if (j == i) continue; vec3 k = CE[j] - c; float Lk = max(length(k), 1e-4), x = (0.5 * dot(CE[j], CE[j]) - cc + (i < j ? 1.0 : -1.0) * me * Lk - dot(y, k)) / Lk; sl = min(sl, abs(x)); } }
        }
        if (gana >= 0) { float ry = length(Y), li = ss(-0.06, 0.6, dot(NN, LZ)), mu = max(dot(NN, -d), 0.0); vec3 s;
          if (piel) { vec3 n = Y; vec2 v = uvT(n); float lod = max(0.0, log2(T / uFocal / max(mu, 0.2) / (6.2831853 / 2048.0))); vec3 ma = textureLod(uMapa, v, lod).rgb, bl = textureLod(uMapa, v, max(lod, 4.0)).rgb; float ag = ss(0.004, 0.05, ma.b - ma.r) * ss(0.22, 0.10, ma.r), nu = ss(0.12, 0.85, textureLod(uNubes, v + vec2(uTr * 0.0008, 0.0), lod).r); vec4 r1 = vo(n * 0.9), r2 = vo(n * 3.1 + 0.1 * r1.r), r3 = vo(n * 9.0);
            float seco = ss(r1.r * 0.7 + 0.15 * r2.r - 0.05, r1.r * 0.7 + 0.15 * r2.r + 0.12, uMar * 0.95); vec3 fondo = mix(vec3(0.030, 0.026, 0.026), vec3(0.17, 0.125, 0.095), clamp(r2.b * 0.75 + r3.b * 0.5 - 0.1, 0.0, 1.0)); vec3 alb = mix(ma * 1.05, mix(vec3(0.010, 0.032, 0.095) + ma * 0.35, fondo, seco), ag); alb = mix(alb, alb * vec3(0.30, 0.19, 0.14), uFr * 0.7 + 0.5 * exp(-sl * 14.0) * uGr); nu *= (1.0 - ss(0.0, 0.7, uMar)); alb = mix(alb, vec3(0.80), nu * 0.9);
            s = alb * (li * 1.05 + 0.004); s += vec3(1.0, 0.82, 0.58) * ag * (1.0 - seco) * (1.0 - nu) * (pow(max(dot(reflect(d, normalize(NN + 0.10 * (r3.rgb - 0.45))), LZ), 0.0), 70.0) * 0.55 + pow(max(dot(reflect(d, NN), LZ), 0.0), 9.0) * 0.05); s = mix(s, vec3(0.30, 0.52, 1.0) * li * 0.6, (0.05 + 0.65 * pow(1.0 - mu, 3.0)) * uAi * (1.0 - uMar));
            // The cracks.
            float an = 0.004 + 0.030 * uGr * (0.25 + 1.5 * r2.r * r1.b), gr = ss(0.0, 0.5, uGr * 1.5 - r1.b * 0.9), ve = exp(-pow(sl / an, 1.4)), ha = exp(-sl / (0.035 + 0.05 * uGr)); float fi = ss(0.66, 0.80, r2.g * 0.6 + r3.g * 0.5) * ss(0.5, 1.0, uGr) * exp(-sl * 9.0); s = s * (1.0 - ve * gr) + (mix(vec3(1.0, 0.24, 0.03), vec3(1.0, 0.76, 0.36), ve) * (ve * 1.9 + fi * 0.9) + vec3(1.0, 0.20, 0.03) * ha * 0.24) * gr * mix(1.0, 0.6, uFr);
          } else s = magma(Y, ry, NN, li);
          s += vec3(1.0, 0.45, 0.14) * hu * 1.2; float bo = ent ? clamp(0.5 - (r0 - 1.0) / max(sqrt(D2) / uFocal * 1.6, 1e-6), 0.0, 1.0) : 1.0; col = mix(col, s * uTA, bo); al = max(al, bo); }
        // The sea, in sheets.
        if (uMar > 0.0 && uMar < 1.0) for (int k = 2; k >= 0; k--) { float fk = float(k), R = 1.012 + uMr * (1.0 + 0.55 * fk), hh = b0 * b0 - D2 + R * R * 1.06; if (hh <= 0.0 || b0 > 0.0) continue; float ra = R; for (int v = 0; v < 2; v++) { float h2 = b0 * b0 - D2 + ra * ra; if (h2 <= 0.0) break; vec3 x = normalize(O - d * (b0 + sqrt(h2))); ra = R * (1.0 + 0.30 * min(uMr, 1.0) * (vo(x * 0.55 + fk * 0.3 + uTr * 0.012).r - 0.5)); } float h2 = b0 * b0 - D2 + ra * ra; if (h2 <= 0.0) continue; float t = -b0 - sqrt(h2); if (t < 0.05 || t > T + 0.02) continue; vec3 x = normalize(O + d * t), bl = textureLod(uMapa, uvT(x), 4.0).rgb; float ag = ss(0.004, 0.05, bl.b - bl.r) * ss(0.24, 0.10, bl.r); vec4 a = vo(x * 0.9 + fk * 0.37 + uTr * 0.008), g = vo(GI * x * 2.6 + 0.15 * a.r + fk * 0.2 - uTr * 0.012); float be = a.r * 0.65 + g.r * 0.35, um = 0.455 + 0.23 * uMar + 0.035 * fk, hay = ag * ss(um, um + 0.05, be), fl = hay * (1.0 - ss(um + 0.05, um + 0.16, be)); if (hay <= 0.0) continue;
          vec3 kx = vec3(0.04, 0.0, 0.0), z = x * 1.7 + fk + uTr * 0.02, gn = vec3(vo(z + kx.xyy).g - vo(z - kx.xyy).g, vo(z + kx.yxy).g - vo(z - kx.yxy).g, vo(z + kx.yyx).g - vo(z - kx.yyx).g), n = normalize(x - gn * 0.8); float li = ss(-0.15, 0.7, dot(n, LZ)), fr = pow(1.0 - abs(dot(n, d)), 3.0), sp = pow(max(dot(reflect(d, n), LZ), 0.0), 26.0); vec3 w = mix(vec3(0.010, 0.07, 0.30), vec3(0.05, 0.36, 0.78), g.b) * li * 1.1 + vec3(0.62, 0.86, 1.0) * (fr * 0.42 * li + sp * 1.7 + fl * 0.26 * li) + vec3(1.0, 0.42, 0.14) * 0.10 * uGr * g.g; float ap = hay * (0.20 + 0.60 * fr + 0.26 * fl) * ss(1.0, 0.72, uMar) * ss(0.0, 0.10, uMr); col = mix(col, w * uTA, ap); al = 1.0 - (1.0 - al) * (1.0 - ap); }
        return vec4(col, al * ss(0.0, 0.2, uTA)); }`, { uMapa: { value: dia }, uNubes: { value: nubes }, ...uS });
    ms = medio(c.e, c.movil ? 1.8 : 1.35, [tie.mesh]);
    // What comes off them: sparks that cool to dust.
    polvo = puntos(Math.floor(42000 * c.q), `${VOL}${COM} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 6101), g = h4(id + 66101); int i = id % ${N}; bool fin = h.w > 0.42; float t0 = fin ? 22.8 + 4.6 * g.w : ${ROMPE.toFixed(1)} + 3.0 * g.w * g.w, x = uTr - t0; vec3 u = normalize(h.xyz - 0.5), y = CE[i] + u * (0.18 + 0.26 * g.x); y *= min(1.0, 0.985 / length(y)); vec3 w = uP[i] + CE[i] + giro(y - CE[i], uAx[i].xyz, uAx[i].w); vec3 v = normalize(w + u * 0.4) * (0.10 + 0.55 * g.y * g.y) + (g.xzy - 0.5) * 0.26; p = uE + w + v * max(x, 0.0) * (1.0 + 0.10 * x); vec3 r = vo(p * 0.13 - uE * 0.13 + 0.2).rgb - 0.5; p += r * 0.30 * max(x, 0.0); float ca = exp(-max(x, 0.0) * (fin ? 0.50 : 0.75)); c = mix(vec3(0.62, 0.54, 0.52), mix(vec3(1.0, 0.20, 0.03), vec3(1.0, 0.74, 0.38), ca), ss(0.0, 0.5, ca)); s = 0.006 + 0.014 * pow(g.z, 8.0); a = step(0.0, x) * ss(0.0, 0.25, x) * ((fin ? 0.55 : 0.12) + 1.1 * ca) * (0.3 + h.y) * ss(0.10, 0.6, distance(p, uCam)) * uTA; }`, uS, 9);
    agua = puntos(Math.floor(15000 * c.q), `${VOL}${COM} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 7101), g = h4(id + 77101); float cz = 2.0 * h.x - 1.0, f = 6.2832 * h.y; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz); float x = uTr - 17.6 - 4.5 * g.x, y = max(x, 0.0); p = uE + n * (1.0 + 0.24 * y + 0.035 * y * y * (1.0 + h.z)) ; p += (vo(n * 0.8 + 0.05 * y).rgb - 0.5) * 0.55 * y; float li = ss(-0.3, 0.7, dot(n, normalize(-uE))); c = mix(vec3(0.30, 0.62, 1.0), vec3(0.85, 0.95, 1.0), g.y); s = 0.003 + 0.012 * pow(g.z, 7.0); a = step(0.0, x) * 0.60 * ss(0.0, 0.4, x) * exp(-y * 0.28) * (0.12 + li) * uTA; }`, uS, 8);
    queda = { ...puntos(3, `${COM} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = vec3(0.0); float z = length(uCam); c = id == 0 ? vec3(1.0, 0.95, 0.88) : vec3(1.0, 0.70, 0.40); s = z * (id == 0 ? 0.006 : id == 1 ? 0.020 : 0.07); a = (1.0 - ss(0.6, 4.0, uTr)) * (id == 0 ? 6.0 : id == 1 ? 1.0 : 0.12); }`, uS, 260), fija: true };
    azul = crearAzul(via.glsl, H, via.u as unknown as Uni, 300, 10, 1.4);
    return (todas = [est, { mesh: sol.mesh, mirar: (k) => sol.mirar(k) }, cint, lazos, mundos, { mesh: ms.mesh, antes: ms.antes, soltar() { ms.soltar(); via.soltar(); dia.dispose(); nubes.dispose(); }, mirar: (k) => tie.mirar(k) }, polvo, agua, azul, queda]);
  },
  cuadro(t, amb, c) {
    enTierra(t, e); S.uTr.value = t; S.uE.value.copy(e);
    S.uSt.value = ss(0, 1.2, t) * (1 - ss(20, 27, t)) * 0.9 + 0.1 * (1 - ss(26, 28, t)); S.uSi.value = 1 - ss(12.5, 15.5, t);
    const x = Math.max(t - ROMPE, 0);
    S.uGr.value = 0.42 * ss(CRUJE - 0.05, CRUJE + 0.9, t) + 0.12 * ss(16.2, 17.2, t) + 0.46 * ss(ROMPE - 0.25, ROMPE + 0.7, t); S.uMar.value = ss(16.9, 25.5, t); { const y = Math.max(t - 17.2, 0); S.uMr.value = 0.10 * y + 0.055 * y * y; } S.uAi.value = 1 - ss(17, 23, t); S.uFr.value = ss(19, 27, t); S.uDes.value = ss(23.2, 28.6, t); S.uTA.value = 1 - ss(28.6, 29.9, t);
    CEN.forEach((ce, i) => { const g = h4(i + 77), v = (0.10 * x + 0.040 * x * x) * (0.65 + 0.75 * g[0]) + 0.035 * ss(0, 0.35, x); S.uP.value[i].copy(ce).normalize().multiplyScalar(v).addScaledVector(EJES[(i + 5) % N], 0.05 * x * g[1]); S.uAx.value[i].set(EJES[i].x, EJES[i].y, EJES[i].z, (0.05 * x + 0.016 * x * x) * (g[2] < 0.5 ? -1 : 1) * (0.4 + g[3])); });
    // From over the loops, to the blue one.
    const D = pista([[0, 330], [5, 300], [9, 235], [14, 150]])(t)[0], an = 0.153 + 0.05 * t, k = ss(6.2, 14, t); p.set(Math.sin(an) * D, D * mix(0.165, 0.60, ss(0, 6, t)), Math.cos(an) * D);
    cerca(Math.max(t, 14), h); L.copy(p).sub(e); const d0 = L.length(), d1 = h.length(); L.multiplyScalar(1 / d0).lerp(q.copy(h).multiplyScalar(1 / d1), ss(0, 0.85, k)).normalize().multiplyScalar(Math.exp(mix(Math.log(d0), Math.log(d1), k ** 1.15)));
    p.copy(e).add(L); q.set(0, 0, 0).lerp(e, ss(4.6, 9.4, t));
    // (The blows are felt.)
    const go = (y: number) => (t > y ? Math.exp(-(t - y) * 3.2) * Math.sin((t - y) * 38) : 0), te = 0.014 * (go(CRUJE) + 1.5 * go(ROMPE)); p.addScaledVector(up, te); q.addScaledVector(up, -te * 0.6);
    c.camara(p, q, mix(60, 50, k), 0.06 * Math.sin(t * 0.2) * k, up, 1.3); void amb;
    via.en(t, h); const de = Math.min(p.distanceTo(h), 300); H.uHiT.value = t; H.uHiL.value = Math.min(4.2, Math.max(t - 17.2, 0.1)); H.uHiR.value = Math.min(de * 0.0055, 0.03); H.uHiV.value = 3; H.uHiG.value = de * 0.11; H.uHiF.value = 0; H.uHiA.value = 0.6 * ss(17.6, 19.2, t) * (1 - ss(29, 29.9, t)); H.uHiQ.value = 0.12;
    // (Behind the Earth it is not seen.)
    let vi = ss(0.4, 2, t); if (t > 9 && t < 19) { q.copy(h).sub(p); const l = q.length(); q.divideScalar(l); const o = L.copy(p).sub(e), b = -o.dot(q); if (b > 0 && b < l && Math.sqrt(Math.max(o.lengthSq() - b * b, 0)) < 0.995) vi = 0; }
    c.azul(h, vi, mix(0.7, 0.85, k));
    ver(todas, [t < 4 && queda, t < 24 && est, S.uSt.value > 0.002 && todas[1], S.uSi.value > 0.002 && cint, S.uSi.value > 0.002 && lazos, S.uSi.value > 0.002 && mundos, t > 7 && todas[5], t > ROMPE && polvo, t > ROMPE && t < 29.5 && agua, H.uHiA.value > 0.003 && azul]);
    return { expo: 1.12, bloom: mix(0.44, 0.34, k), radio: 0.7, umbral: mix(0.14, 0.4, k), vineta: 0.4, sombra: 0.3 + 0.4 * ss(16.8, 18.2, t) * (1 - ss(24, 26, t)) };
  },
};
