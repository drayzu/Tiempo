import * as THREE from 'three';
import { crearAzul, hiloAzul, hilos, medio, mix, puntos, ss, telon, u1, u3, u4, VOL, VOLU, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * Rocks (GUION 39–40): low light, long shadows. Two that hit and go to pieces; two that hit and stay;
 * and one with ice, that your thread goes into. Ahead, something red.
 */
const R = { uTr: u1(), uSal: u1(), uHie: u4(0, 0, 0, 0.5), uDen: u1(), uA1: u4(0, 0, 0, 0), uA2: u4(0, 0, 0, 0), uB1: u4(0, 0, 0, 0), uB2: u4(0, 0, 0, 0), uCal: u1(), uChA: u4(0, 0, 0, -9), uChB: u4(0, 0, 0, -9), uRoja: u1(), uRoD: u3(0, 0, -1), uPre: u1(), uCab: u3() };
const uR = { ...R, ...VOLU } as unknown as Uni, H = hiloAzul(), LUZ = new THREE.Vector3(-0.80, 0.30, -0.52).normalize();
const V = 1.25, ENTRA = 13.2, HX = 4.4, HY = -5.2;
const via = (t: number, o: THREE.Vector3) => { const x = t * V; return o.set(0.55 * Math.sin(x * 0.34), 0.30 * Math.sin(x * 0.27 + 1), -x); };
const RUTA = /* glsl */ `
  uniform float uTr, uSal, uDen, uCal, uRoja, uPre; uniform vec4 uHie, uA1, uA2, uB1, uB2, uChA, uChB; uniform vec3 uRoD, uCab;
  vec3 via(float t) { float x = t * ${V.toFixed(2)}; return vec3(0.55 * sin(x * 0.34), 0.30 * sin(x * 0.27 + 1.0), -x); }
  /** Where the rock with ice is, seen from where we go. */
  vec3 hielo(float t) { float k = ss(5.5, 13.0, t); return via(t) + mix(vec3(${HX.toFixed(1)}, 1.6, ${HY.toFixed(1)}), vec3(0.34, -0.10, -2.35), k) + vec3(0.10 * sin(t * 0.5), 0.07 * sin(t * 0.63), 0.0) + ss(19.5, 25.2, t) * vec3(2.3, -1.0, 1.5); }
  vec3 ruta(float q) { vec3 h = hielo(q); float s = ${ENTRA.toFixed(1)} - q; if (s <= 0.0) return h; return h + vec3(-0.9 * s + 0.5 * sin(s * 1.3), 0.42 * s * sin(s * 0.5 + 0.4) * 0.5 + 0.12 * s, 0.35 * s * cos(s * 0.4)) * ss(0.0, 1.0, s * 0.5 + 0.2); }
  float suelto(float q) { return 0.06; }
`;
const hielo = (t: number, o: THREE.Vector3) => { via(t, o); const k = ss(5.5, 13, t); o.x += mix(HX, 0.34, k) + 0.1 * Math.sin(t * 0.5); o.y += mix(1.6, -0.1, k) + 0.07 * Math.sin(t * 0.63); o.z += mix(HY, -2.35, k); const s = ss(19.5, 25.2, t); o.x += 2.3 * s; o.y -= s; o.z += 1.5 * s; return o; };
const rutaR = (q: number, o: THREE.Vector3) => { hielo(q, o); const s = ENTRA - q; if (s <= 0) return o; const m = ss(0, 1, s * 0.5 + 0.2); o.x += (-0.9 * s + 0.5 * Math.sin(s * 1.3)) * m; o.y += (0.21 * s * Math.sin(s * 0.5 + 0.4) + 0.12 * s) * m; o.z += 0.35 * s * Math.cos(s * 0.4) * m; return o; };
let todas: Pieza[] = [], roc: ReturnType<typeof telon>, mr: ReturnType<typeof medio>, polvo: Pieza, est: Pieza, trozos: Pieza, azul: Pieza;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3(), n = new THREE.Vector3();
/** The two that break: when and where they meet. The two that stay. */
const CHA = 5.2, CHB = 16.4;

export const rocas: Acto = {
  id: 'rocas', dura: 26,
  voces: [[1, 9.2, 'La Tierra se forma', 'Rocas que chocan y se juntan.'], [11.2, 24.8, 'Polvo, piedras, planetas', 'El polvo se pega en piedras, y las piedras en rocas que chocan. Una trae tu protón, en un poco de hielo.']],
  eras: [[0, 'La Tierra se forma', 'IV', 'O']],
  hora: (t) => [1, mix(9.6597, 9.6585, t / 26)],
  escena: () => 'Polvo, piedras, planetas',
  crear(c) {
    roc = telon(`${VOL}${RUTA}
      const vec3 LZ = vec3(${LUZ.toArray().map((v) => v.toFixed(4)).join(', ')});
      /** One rock: lumps, dents, grain. */
      float roca(vec3 q, float r, float s) { float d = length(q) - r; if (d > r * 0.7 + 0.06) return d - r * 0.32; vec3 u = q / r; u.x *= 1.0 + 0.45 * fract(s * 7.31); u.y *= 1.0 + 0.55 * fract(s * 3.17); vec4 a = vo(u * 0.16 + s), b = vo(u * 0.45 + s * 1.7), g = vo(u * 1.35 + s); return (length(u) - 1.0 - 0.62 * (a.r - 0.5) + 0.20 * (b.b - 0.35) + 0.055 * (g.b - 0.4)) * r * 0.62; }
      vec3 gira(vec3 q, float s) { return giro(q, normalize(vec3(fract(s * 5.1), fract(s * 9.7), fract(s * 3.3)) - 0.5 + 1e-3), uT * (0.10 + 0.25 * fract(s * 17.0)) + s * 40.0); }
      // (Round the planet it is already swept.)
      const float LIMPIO = ${(-24.2 * V).toFixed(2)};
      float mat; float sem;
      float mapa(vec3 x) { const float CE = 3.1; vec3 c = floor(x / CE), f = x - (c + 0.5) * CE; float D = 1e3; mat = 0.0;
        vec4 h = h4(int(c.x) * 73 + int(c.y) * 9157 + int(c.z) * 70001 + 500000), g = h4(int(c.x) * 31 + int(c.y) * 7919 + int(c.z) * 104729 + 900000); float r = (0.10 + 0.95 * pow(h.w, 3.2)) * step(LIMPIO, (c.z + 0.5) * CE); vec3 o = (h.xyz - 0.5) * (CE - 2.0 * r - 0.1), ab = (c + 0.5) * CE + o, vi = via(-ab.z / ${V.toFixed(2)}); r *= step(g.x, 0.56) * ss(r * 1.45 + 0.30, r * 1.45 + 0.42, length(ab.xy - vi.xy)); vec3 bo = CE * 0.5 - abs(f); float pa = min(bo.x, min(bo.y, bo.z)) + 0.10;
        if (r > 0.02) { D = roca(gira(f - o, h.x), r, h.x * 7.0); sem = h.x * 7.0; } D = min(D, pa);
        // Those with a story.
        float d; d = roca(gira(x - uHie.xyz, 0.37), uHie.w, 0.37); if (d < D) { D = d; mat = 1.0; sem = 0.37; }
        if (uA1.w > 0.0) { d = roca(gira(x - uA1.xyz, 0.61), uA1.w, 0.61); if (d < D) { D = d; mat = 2.0; sem = 0.61; } d = roca(gira(x - uA2.xyz, 0.83), uA2.w, 0.83); if (d < D) { D = d; mat = 2.0; sem = 0.83; } }
        if (uB1.w > 0.0) { d = roca(gira(x - uB1.xyz, 0.29), uB1.w, 0.29); if (d < D) { D = d; mat = 3.0; sem = 0.29; } d = roca(gira(x - uB2.xyz, 0.71), uB2.w, 0.71); if (d < D) { D = d; mat = 3.0; sem = 0.71; } }
        return D; }
      vec3 cieloR(vec3 d) { float m = max(dot(d, LZ), 0.0), y = abs(d.y + 0.05), n = nubes(vec3(d.x * 0.5, d.y * 2.6, d.z * 0.5) + 0.2); return (vec3(1.0, 0.62, 0.34) * exp(-y * 7.0) * (0.045 + 0.20 * pow(m, 3.0)) * (0.3 + 1.3 * n) + vec3(1.0, 0.84, 0.62) * (0.10 * pow(m, 60.0) + 0.55 * pow(m, 900.0) + 14.0 * ss(0.99990, 0.99996, m)) + vec3(1.0, 0.70, 0.42) * 0.05 * pow(m, 10.0)) * uSal + uRoja * vec3(1.0, 0.20, 0.04) * ((1.5 - 0.95 * ss(23.0, 25.8, uTr)) * ss(cos(0.0045 + 0.040 * uRoja), cos(0.0035 + 0.036 * uRoja), dot(d, uRoD)) * mix(1.0, 2.6 * ss(0.38, 0.72, vo((d - uRoD) * 6.0).g) + 0.15, ss(22.0, 25.8, uTr)) + (1.0 - 0.8 * ss(23.0, 25.8, uTr)) * (0.22 * pow(max(dot(d, uRoD), 0.0), 900.0) + 0.05 * pow(max(dot(d, uRoD), 0.0), 60.0))); }
      vec4 cielo(vec3 d, vec2 uv) { float ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)), t = 0.03 + 0.05 * ru; bool toca = false; float D; for (int i = 0; i < ${c.movil ? 76 : 104}; i++) { D = mapa(uCam + d * t); if (D < 0.0012 * t + 0.0004) { toca = true; break; } t += D; if (t > 30.0) break; }
        vec3 fo = cieloR(d), col = fo; float al = 0.0;
        if (toca) { vec3 x = uCam + d * t; float M = mat, S = sem; vec2 e = vec2(0.0018 * t + 0.0015, 0.0); vec3 n = normalize(vec3(mapa(x + e.xyy) - mapa(x - e.xyy), mapa(x + e.yxy) - mapa(x - e.yxy), mapa(x + e.yyx) - mapa(x - e.yyx)));
          float so = 1.0, s = 0.02 + 0.02 * ru; for (int i = 0; i < 18; i++) { float q = mapa(x + n * 0.006 + LZ * s); so = min(so, 14.0 * q / s + 0.15); if (so < 0.02) break; s += clamp(q, 0.02, 0.4); if (s > 5.0) break; } so = clamp(so, 0.0, 1.0);
          float l = max(dot(n, LZ), 0.0), ro = max(dot(reflect(d, n), LZ), 0.0), fr = pow(1.0 - max(dot(n, -d), 0.0), 3.0), gr = vo(x * 0.9 + S).a, g2 = vo(x * 0.23 + S).r; vec3 b = mix(vec3(0.20, 0.155, 0.125), vec3(0.42, 0.33, 0.26), gr) * (0.55 + 0.9 * g2); vec3 q = vec3(0.0);
          if (M > 0.5 && M < 1.5) { vec3 u = gira(x - uHie.xyz, 0.37) / uHie.w; float hi = ss(0.40, 0.56, vo(u * 0.17 + 0.6).r + 0.22 * (vo(u * 0.7).r - 0.5)); vec3 ic = mix(vec3(0.60, 0.76, 0.92), vec3(0.95, 0.98, 1.0), vo(u * 0.9).g + 0.3); b = mix(b * 0.7, ic, hi); q += hi * (vec3(1.0, 0.94, 0.86) * (pow(ro, 40.0) * 1.6 + pow(ro, 8.0) * 0.16) * so + vec3(0.10, 0.20, 0.32) * 0.10); float ce = ss(0.55, 0.0, length(u - gira(uCab - uHie.xyz, 0.37) / uHie.w) * 0.62); q += (hi * 0.85 + 0.15) * vec3(0.06, 0.26, 1.0) * uPre * (0.05 + 0.85 * ce * ce * ce) * (0.35 + vo(u * 0.55).g * 1.7); }
          if (M > 1.5) { float cal = uCal * (M < 2.5 ? 1.0 : 1.0); vec3 u = (x - (M < 2.5 ? uChA.xyz : uChB.xyz)); float k = exp(-dot(u, u) * (M < 2.5 ? 7.0 : 5.0)), gri = ss(0.35, 0.75, hebra(x * 0.5 + S)); q += brasa(1.2 + 2.4 * k * cal) * cal * (k * 1.8 + 1.3 * gri * exp(-length(u) * 1.7)); }
          vec3 roj = uRoD; q += b * vec3(1.0, 0.22, 0.05) * uRoja * 0.55 * max(dot(n, roj) + 0.25, 0.0); col = b * (vec3(1.0, 0.88, 0.72) * 2.3 * l * so + vec3(0.05, 0.045, 0.06) * (0.5 + 0.5 * n.y) * 0.5 + vec3(1.0, 0.74, 0.50) * fr * max(dot(d, LZ), 0.0) * 0.5 * so) * uSal + q; float ni = 1.0 - exp(-t * 0.055); col = mix(col, fo * 0.9 + vec3(0.03, 0.017, 0.010) * uSal, ni); al = 1.0 - ni * 0.6; }
        // The light in the dust, cut by the rocks.
        float lu = 0.0; for (int i = 0; i < 5; i++) { float z = (float(i) + ru) * 1.3 + 0.2; if (z > t) break; vec3 x = uCam + d * z; float s = 0.1, k = 1.0; for (int j = 0; j < 6; j++) { float q = mapa(x + LZ * s); k = min(k, 6.0 * max(q, 0.0) / s + 0.05); s += clamp(q, 0.1, 0.8); } lu += clamp(k, 0.0, 1.0) * (0.4 + 0.9 * vo(x * 0.10 + 0.4).r); } col += vec3(1.0, 0.66, 0.40) * lu * (0.004 + 0.018 * pow(max(dot(d, LZ), 0.0), 4.0)) * uSal;
        return vec4(col, al); }`, uR);
    mr = medio(c.e, c.movil ? 2.2 : 1.7, [roc.mesh]);
    est = puntos(Math.floor(3600 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 14301), g = h4(id + 104301); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; p = uCam + vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz) * 300.0; float m = pow(g.x, 7.0); c = mix(vec3(0.70, 0.82, 1.0), vec3(1.0, 0.76, 0.52), g.y * g.y); s = 0.26 + 1.2 * m; a = uSal * (0.06 + 1.2 * m); }`, uR, 7);
    // Dust, close by.
    polvo = puntos(Math.floor(5200 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 17301), g = h4(id + 107301); vec3 B = vec3(7.0, 4.5, 9.0), o = h.xyz * B + vec3(0.12, 0.05, 0.0) * uT; p = uCam + mod(o - uCam, B) - B * 0.5; float d = distance(p, uCam); c = mix(vec3(1.0, 0.72, 0.48), vec3(1.0, 0.92, 0.82), g.x); s = 0.0035 + 0.007 * pow(g.y, 5.0); a = uSal * (0.10 + 0.55 * pow(g.z, 3.0)) * ss(4.4, 2.0, d); }`, uR, 6);
    trozos = hilos(Math.floor(700 * Math.max(c.q, 0.5)), 10, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 18301), g = h4(id + 108301); vec4 C = id % 3 < 2 ? uChA : uChB; float x = uTr - C.w, v = (id % 3 < 2 ? 1.0 : 0.55) * (0.16 + 1.15 * pow(g.x, 3.0)), cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; vec3 n = vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz); n = normalize(n * vec3(1.0, 1.3, 1.0) + 0.2); float y = max(x - 0.12 * k, 0.0); p = C.xyz + n * (0.12 + v * y / (1.0 + 0.10 * y)) + 0.05 * sin(y * 2.0 + h.z * 9.0); float T = exp(-max(x, 0.0) * (0.35 + 0.7 * g.y)); c = brasa(1.1 + 3.4 * T); s = 0.006 + 0.016 * pow(g.z, 4.0); a = step(0.0, x) * ss(9.0, 6.0, x) * (0.9 * T + 0.10) * (1.0 - k) * uSal; }`, uR, 7);
    azul = crearAzul(RUTA, H, uR, 300, 8, 1.3);
    return (todas = [est, { mesh: mr.mesh, antes: mr.antes, soltar: mr.soltar, mirar: (k) => roc.mirar(k) }, polvo, trozos, azul]);
  },
  cuadro(t, amb, c) {
    R.uTr.value = t; via(t, p); hielo(t, w); R.uHie.value.set(w.x, w.y, w.z, 0.46); rutaR(t, h); R.uCab.value.copy(h);
    R.uSal.value = ss(-0.5, 2.4, t) * (1 - 0.35 * ss(20, 24, t)) * (1 - ss(23.4, 25.8, t)); R.uPre.value = ss(ENTRA - 0.8, ENTRA + 1.6, t) * (0.8 + 0.2 * Math.sin(amb * 1.3));
    // The first two: to pieces.
    via(CHA + 2.1, n); n.x += 0.95; n.y += 0.42; n.z -= 1.6; const s = t - CHA;
    R.uChA.value.set(n.x, n.y, n.z, CHA);
    const ro = s < 0 ? 1 : Math.max(0, 1 - ss(0, 0.5, s) * 1.0);
    R.uA1.value.set(n.x - 0.30 + Math.min(s, 0) * 0.62, n.y + 0.10 + Math.min(s, 0) * 0.16, n.z + Math.min(s, 0) * 0.25, t < CHA + 0.5 ? 0.33 * ro + 0.001 : 0); R.uA2.value.set(n.x + 0.27 - Math.min(s, 0) * 0.40, n.y - 0.07 - Math.min(s, 0) * 0.20, n.z, t < CHA + 0.5 ? 0.27 * ro + 0.001 : 0);
    // The next two: they stay.
    via(CHB + 2.0, n); n.x -= 1.15; n.y += 0.30; n.z -= 2.4; const z = t - CHB, j = Math.min(z, 0) * 0.42;
    R.uChB.value.set(n.x, n.y, n.z, CHB); R.uB1.value.set(n.x - 0.33 + j, n.y + j * 0.3, n.z, t > 9 ? 0.46 : 0); R.uB2.value.set(n.x + 0.31 - j * 0.9, n.y + 0.06 - j * 0.35, n.z + 0.05, t > 9 ? 0.36 : 0);
    R.uCal.value = t < 9 ? ss(-0.05, 0.1, s) * Math.exp(-Math.max(s, 0) * 0.5) : ss(-0.05, 0.15, z) * (0.35 + 0.65 * Math.exp(-Math.max(z, 0) * 0.35));
    R.uRoja.value = ss(19, 26, t); R.uRoD.value.set(-0.62, 0.16, -1).normalize();
    q.copy(p).add(n.set(0.10 + 0.16 * Math.sin(t * 0.21), -0.03 + 0.05 * Math.sin(t * 0.3), -1)); if (t > 6) { n.copy(w).sub(p).normalize().add(p); q.lerp(n, 0.55 * ss(8, 13, t) * (1 - 0.4 * ss(20, 26, t))); }
    if (t > 20) { n.copy(p).add(R.uRoD.value); q.sub(p).normalize().add(p).lerp(n, 0.9 * ss(20.5, 26, t)); }
    c.camara(p, q, 52, 0.05 * Math.sin(t * 0.19), undefined, 1.35);
    const de = p.distanceTo(h), pre = ss(ENTRA - 0.5, ENTRA + 1, t);
    // (Already in the ice: its trail is that of the rock.)
    H.uHiT.value = t; H.uHiL.value = 6; H.uHiR.value = Math.min(de, 5) * 0.055; H.uHiV.value = 5; H.uHiG.value = Math.min(de, 6) * 0.15; H.uHiF.value = 0; H.uHiQ.value = 0.14; const fu = 1 - ss(23, 25.6, t); H.uHiA.value = 0.62 * ss(1.5, 4, t) * (1 - 0.45 * pre) * fu;
    c.azul(h, 1.0 * ss(1.5, 4, t) * (1 - 0.35 * pre) * fu, 0.62);
    ver(todas, [est, todas[1], polvo, trozos, azul]);
    return { expo: 1.15, bloom: 0.36, radio: 0.6, umbral: 0.2, vineta: 0.45 };
  },
};
