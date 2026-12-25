import * as THREE from 'three';
import { crearAzul, hiloAzul, hilos, medio, mix, pista, puntos, SOLV, ss, telon, u1, u3, VOL, VOLU, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * Your star (GUION 36–38): pillars of dust with their edge alight, one that falls into itself; a
 * neighbour that bursts, and combs the cloud with what it made; and the Sun, that clears its house.
 */
const N = { uTn: u1(), uPil: u1(), uLu: u1(), uDi: u1(), uFr: u1(-20), uFrA: u1(), uSolE: u1(), uSolK: u1(3), uBar: u1(), uSur: u1(), uPla: u1(), uCol: u1(), uEst: u1(), uCab: u3() };
const uN = { ...N, ...VOLU } as unknown as Uni, H = hiloAzul(), RSOL = 0.30, CAMBIO = 14.6;
const RUTA = /* glsl */ `
  uniform float uTn, uPil, uLu, uDi, uFr, uFrA, uSolE, uSolK, uBar, uSur, uPla, uCol, uEst; uniform vec3 uCab;
  float om(float r) { return 0.95 * pow(max(r, 0.4), -1.1); }
  vec3 ruta(float q) { if (uTn < ${CAMBIO.toFixed(1)}) { float x = q - 13.0; return vec3(0.0, 3.1, 0.0) + vec3(-0.42 * x + 0.5 * sin(q * 0.5), 0.16 * x + 0.35 * sin(q * 0.37), -0.10 * x * x * 0.2 + 0.6) * ss(14.8, 4.0, q); } float r = mix(6.4, 4.75, ss(12.0, 34.0, q)), a = 2.2 - q * 0.24; return vec3(cos(a) * r, 0.10 * r * sin(a * 0.9 + 0.7) * (1.0 - 0.7 * ss(26.0, 38.0, q)), sin(a) * r); }
  float suelto(float q) { return 0.06; }
`;
const ruta = (q: number, t: number, o: THREE.Vector3) => { if (t < CAMBIO) { const x = q - 13, s = ss(14.8, 4, q); return o.set((-0.42 * x + 0.5 * Math.sin(q * 0.5)) * s, 3.1 + (0.16 * x + 0.35 * Math.sin(q * 0.37)) * s, (-0.02 * x * x + 0.6) * s); } const r = mix(6.4, 4.75, ss(12, 34, q)), a = 2.2 - q * 0.24; return o.set(Math.cos(a) * r, 0.1 * r * Math.sin(a * 0.9 + 0.7) * (1 - 0.7 * ss(26, 38, q)), Math.sin(a) * r); };
const PLA = [0.85, 1.25, 1.75, 2.45, 4.75, 6.4, 8.3, 10.2];
let todas: Pieza[] = [], pil: ReturnType<typeof telon>, mp: ReturnType<typeof medio>, dis: ReturnType<typeof telon>, md: ReturnType<typeof medio>, est: Pieza, gran: Pieza, col: Pieza, pla: Pieza, plh: Pieza, azul: Pieza;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3();
//              t   px   py   pz   lx   ly   lz  fov
const CAM = pista([[0, 4.6, -1.2, 13.5, 0.6, 1.2, 0, 42], [6, 2.6, 1.4, 10.5, 0.2, 2.2, 0, 42], [10.5, 0.8, 2.9, 6.4, 0, 3.0, 0, 42], [14.6, 0.1, 3.15, 0.9, 0, 3.1, -0.6, 42]]);
//               t   log d  elev  azim  fov  aside
const VIA = pista([[14.6, 2.05, 0.95, 0.4, 42, 0], [20, 2.60, 0.52, 0.75, 44, 0], [27, 2.35, 0.34, 1.15, 44, 0], [31.5, 0.02, 0.24, 1.55, 44, 0.16], [35, -0.05, 0.22, 1.75, 44, 0.20], [39, 2.1, 0.44, 2.25, 46, 0], [44, 1.72, 0.05, 2.75, 46, -1.7]]);

export const nube: Acto = {
  id: 'nube', dura: 44, polvo: [0.085, 0.048, 0.024, 2.2, 2.6],
  voces: [[2, 14.6, 'Nace el Sol', 'Una nube de gas y polvo se derrumba en un disco. En el centro se enciende tu estrella.'], [16.4, 27.2, 'Restos de estrellas muertas', 'Una estrella que estalla cerca siembra la nube. Todo lo pesado de tu cuerpo se hizo en estrellas así. Tu protón no: viene del principio.'], [29.5, 42.8, 'Se enciende el Sol', 'El Sol empieza a brillar. En el polvo que gira alrededor nacen los planetas.']],
  eras: [[0, 'Nace el Sol', 'IV', 'O']],
  hora: () => [1, 9.663],
  escena: (t) => (t < 16 ? 'Nace el Sol' : t < 28 ? 'Restos de estrellas muertas' : 'Se enciende el Sol'),
  crear(c) {
    pil = telon(`${VOL}${RUTA}
      const vec3 LZ = vec3(-0.62, 0.66, -0.42);
      float pilar(vec3 x, vec3 b, float al, float R) { float y = x.y - b.y, k = clamp(y / al, 0.0, 1.0); vec2 c = b.xz + vec2(0.55 * sin(y * 0.55 + b.x), 0.40 * cos(y * 0.5 + b.z)) * k + vec2(0.9, 0.2) * k * k; float r = R * mix(1.55, 0.62, k) * (1.0 + 0.24 * sin(y * 1.7 + b.x * 3.0)); return max(length(x.xz - c) - r, (y - al) * 0.85 + 0.35 * dot(x.xz - c, x.xz - c) / max(r, 0.1)); }
      float dens(vec3 x) { vec3 v = x + 0.9 * (vec3(vo(x * 0.055).r, vo(x * 0.055 + 0.31).r, vo(x * 0.055 + 0.63).r) - 0.5); float d = pilar(v, vec3(0.0, -7.0, 0.0), 10.6, 0.95); d = min(d, pilar(v, vec3(-3.9, -7.5, -1.8), 8.6, 1.25)); d = min(d, pilar(v, vec3(4.6, -8.0, -3.2), 8.3, 1.5)); d = min(d, pilar(v, vec3(-8.5, -8.0, -5.5), 9.8, 2.0)); d = min(d, pilar(v, vec3(9.6, -8.0, -7.0), 11.0, 2.2)); d = min(d, x.y + 5.6 + 1.6 * sin(x.x * 0.5) * cos(x.z * 0.4));
        float n = nubes(x * 0.105), e = hebra(x * 0.16 + 0.2); return ss(0.22, -0.75, d + 2.1 * (n - 0.5) - 0.55 * (e - 0.3)); }
      vec4 cielo(vec3 d, vec2 uv) { float ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)), al = 0.0, t = 0.25; vec3 s = vec3(0.0); vec3 L = normalize(LZ);
        // Behind: gas alight, thin; warmer near the light.
        float lz = max(dot(d, normalize(vec3(-0.55, 0.45, -0.7))), 0.0), n = min(nubes(d * 0.42 + 0.1), 0.60) * 0.9 + 0.1 * nubes(d * 1.1), f = hebra(d * 0.5 + 0.33); vec3 fo = mix(vec3(0.010, 0.050, 0.085), vec3(0.10, 0.20, 0.22), pow(lz, 3.0) * 1.2) * (0.35 + 1.5 * n * n) + vec3(0.34, 0.13, 0.05) * pow(lz, 6.0) * (0.35 + 0.7 * n) * 0.8 + vec3(0.10, 0.03, 0.05) * min(f * f, 0.35) * 1.3;
        for (int i = 0; i < ${c.movil ? 42 : 62}; i++) { float dt = 0.10 + t * 0.021; vec3 x = uCam + d * (t + dt * ru); if (x.y > 5.4 && d.y > 0.0) break; float D = dens(x); if (D > 0.006) { float s1 = dens(x + L * 0.30), s2 = dens(x + L * 0.95), so = exp(-(s1 * 1.3 + s2 * 2.4) * 1.5), bo = exp(-D * 3.2); vec3 e = mix(vec3(0.030, 0.012, 0.008), vec3(0.26, 0.105, 0.045), so) + vec3(1.0, 0.56, 0.24) * so * bo * 1.35 + vec3(0.12, 0.42, 0.50) * so * bo * bo * 0.45; e = mix(e, fo * 1.2, 1.0 - exp(-t * 0.018)); float a = 1.0 - exp(-D * dt * 3.0); s += (1.0 - al) * a * e; al += (1.0 - al) * a; } t += dt * mix(1.0, 1.35, float(D < 0.006)); if (al > 0.985 || t > 34.0) break; }
        s += (1.0 - al) * fo; float ne = ss(12.4, 14.4, uTn); return vec4(s * uLu * (1.0 - ne) * uPil, max(uPil, 0.0) * max(al, 1.0)); }`, uN);
    mp = medio(c.e, c.movil ? 2.6 : 2.2, [pil.mesh]);
    dis = telon(`${VOL}${SOLV}${RUTA}
      float surco(float r) { float s = 0.0; ${PLA.map((r, i) => `s = max(s, exp(-pow((r - ${r.toFixed(2)}) / ${(0.055 + 0.055 * r * (i > 3 ? 1.2 : 0.8)).toFixed(3)}, 2.0)));`).join(' ')} return s; }
      vec3 frente(vec3 x, out float ab) { float s = dot(x, normalize(vec3(0.86, 0.16, -0.48))) - uFr + 2.2 * (vo(x * 0.05).r - 0.5), f1 = ss(0.28, 0.70, hebra(x * 0.085 + 0.1)), f2 = ss(0.26, 0.70, hebra(GI * x * 0.11 + 0.4)), f3 = ss(0.30, 0.72, hebra(x * 0.15 + 0.7)); float a = exp(-pow(s / 0.35, 2.0)), b = exp(-pow((s + 1.3) / 0.7, 2.0)), g = exp(-pow((s + 3.0) / 1.0, 2.0)); ab = 0.0; return vec3(0.20, 0.45, 1.0) * a * (0.04 + f1 * f1) * 0.9 + vec3(0.0, 0.80, 0.62) * b * f2 * f2 * 1.3 + vec3(1.0, 0.10, 0.18) * a * f3 * f3 * 1.0 + (vec3(1.0, 0.25, 0.03) * f3 * f3 * 1.7 + vec3(1.0, 0.70, 0.18) * f1 * f1 * f2 * 2.2) * g; }
      vec4 cielo(vec3 d, vec2 uv) { float ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)), al = 0.0; vec3 s = vec3(0.0); vec4 so = solv(d, vec3(0.0), ${RSOL.toFixed(2)}, uSolK, 1.0, 0.95, uT, vec3(1.0, 0.70, 0.34)); float tS = 1e9; { float b = dot(uCam, d), hh = b * b - dot(uCam, uCam) + ${(RSOL * RSOL).toFixed(4)}; if (hh > 0.0 && b < 0.0) tS = -b - sqrt(hh); }
        float D0 = length(uCam), t = 0.02 * D0, R1 = 13.0, b = dot(uCam, d), hh = b * b - D0 * D0 + R1 * R1; if (hh <= 0.0) return vec4(so.rgb * uSolE, 0.0); float t1 = -b + sqrt(hh); t = max(t, -b - sqrt(hh));
        for (int i = 0; i < ${c.movil ? 56 : 84}; i++) { vec3 x = uCam + d * t; float r = length(x.xz), Hh = r * mix(0.085, 0.045, uSur) + 0.010, z = abs(x.y) / Hh, dt = clamp(max(Hh * 0.45, (abs(x.y) - 2.0 * Hh) * 0.55), 0.010, uFrA > 0.001 ? 0.42 : 1.2) * (1.0 + 0.02 * t); if (uFrA > 0.001) dt = max(dt, 0.10); x = uCam + d * (t + dt * ru); if (t > tS || t > t1 || al > 0.985) break; r = length(x.xz); Hh = r * mix(0.085, 0.045, uSur) + 0.010; z = abs(x.y) / Hh;
          if (z < 2.6 && r > 0.34) { float lr = log(r), an = atan(x.z, x.x), T = 9.0, f1 = fract(uT / T), f2 = fract(uT / T + 0.5), k = abs(2.0 * f1 - 1.0); vec2 A = an - (1.0 - uSur) * 1.5 * lr + om(r) * 1.6 * T * (vec2(f1, f2) - 0.5) + vec2(0.0, 2.3); vec3 c1 = vec3(cos(A.x), sin(A.x), 0.0) * 0.34 + vec3(0.0, z * 0.04, lr * 0.80), c2 = vec3(cos(A.y), sin(A.y), 0.0) * 0.34 + vec3(0.0, z * 0.04, lr * 0.80); float n = mix(nubes(c1) * 0.7 + hebra(c1 * 1.4) * 0.6, nubes(c2) * 0.7 + hebra(c2 * 1.4) * 0.6, k), ani = clamp(vo(vec3(0.3, 0.7, r * 0.42)).r * 0.5 + vo(vec3(0.1, 0.2, r * 1.9)).r * 0.8 - 0.15, 0.0, 1.0);
            float su = surco(r) * uSur, bar = ss(uBar, uBar - 1.6, r), de = exp(-z * z * 1.1) * ss(mix(0.34, 0.62, uSur), mix(0.60, 0.95, uSur), r) * ss(12.5, 9.0, r) * mix(ss(0.34, 0.90, n), 0.35 + 1.3 * ss(0.30, 0.7, ani) * (0.5 + n), uSur) * (1.0 - 0.96 * su) * (1.0 - 0.62 * bar) * uDi;
            float fr = exp(-pow((r - uBar) / 0.55, 2.0)) * uSur, luz = mix(0.10, 1.0, bar) * (0.35 + 0.65 * ss(0.0, 1.6, z + 0.4 * n)); vec3 e = mix(vec3(1.0, 0.30, 0.09), vec3(1.0, 0.56, 0.26), bar) * (mix(1.0, 0.46, uSur) / (0.20 + r * 0.75)) * luz * mix(0.30 + 1.5 * n * n, 0.10 + 1.7 * ani * ani * (0.5 + n), uSur) + vec3(1.0, 0.56, 0.24) * exp(-r * 1.7) * mix(1.1, 0.22, uSur) + vec3(1.0, 0.72, 0.42) * fr * 0.30 * (0.3 + n * n);
            float a = 1.0 - exp(-de * dt / Hh * 0.62); s += (1.0 - al) * a * e; al += (1.0 - al) * a; }
          if (uFrA > 0.001) { float ab; vec3 e = frente(x, ab); s += (1.0 - al) * e * dt * uFrA * 0.13; }
          t += dt; }
        float niebla = (1.0 - ss(26.0, 30.0, uTn)) * uDi; s += (1.0 - al) * vec3(1.0, 0.42, 0.16) * exp(-length(uCam - d * dot(uCam, d)) * 1.5) * 0.55 * niebla * (0.6 + 0.8 * nubes(d * 0.6));
        // (Its light, through what is left.)
        s = s * uDi + (1.0 - al * uDi * (tS < 1e8 ? 1.0 : 0.85)) * so.rgb * uSolE; return vec4(s, max(al * uDi, so.a * ss(0.0, 0.2, uSolE))); }`, uN);
    md = medio(c.e, c.movil ? 2.4 : 1.9, [dis.mesh]);
    est = puntos(Math.floor(5200 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 14301), g = h4(id + 104301); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; vec3 n = vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz); p = uCam + n * 300.0; float m = pow(g.x, 7.0); c = mix(vec3(0.70, 0.82, 1.0), vec3(1.0, 0.76, 0.52), g.y * g.y); s = 0.28 + 1.4 * m; a = uEst * (0.10 + 1.6 * m) * (0.85 + 0.15 * sin(uT * 2.0 + g.z * 40.0)); }`, uN, 9);
    // What it carries: you have seen these colours. They join the turning.
    col = hilos(Math.floor(620 * Math.max(c.q, 0.6)), 44, `${RUTA} vec3 llega(vec4 h, vec4 g, float t) { vec3 n = normalize(vec3(0.86, 0.16, -0.48)), e1 = normalize(cross(n, vec3(0.0, 1.0, 0.1))), e2 = cross(n, e1); float x = t - 17.0 - 5.0 * g.x; vec3 a = n * (x * 2.6 - 9.0) + e1 * (h.x - 0.5) * 17.0 + e2 * (h.y - 0.5) * 5.0; a += 0.5 * vec3(sin(x * 0.8 + h.z * 6.0), cos(x * 0.7 + h.w * 6.0), sin(x * 0.9 + h.x * 9.0)); float r = 1.2 + 8.5 * h.z, an = h.w * 6.2832 - t * om(r) * 1.6; vec3 b = vec3(cos(an) * r, (g.y - 0.5) * 0.12 * r, sin(an) * r); return mix(a, b, ss(1.6, 6.5, x)); }
      void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 15301), g = h4(id + 105301); p = llega(h, g, uTn - 1.8 * k * (0.5 + g.w)); int e = id % 5; c = e == 0 ? vec3(1.0, 0.36, 0.08) : e == 1 ? vec3(0.06, 0.86, 0.66) : e == 2 ? vec3(1.0, 0.14, 0.20) : e == 3 ? vec3(1.0, 0.76, 0.26) : vec3(0.34, 0.60, 1.0); s = 0.010; a = uCol * (0.16 + 0.8 * pow(g.z, 3.0)) * pow(1.0 - k, 1.3) * ss(17.0 + 5.0 * g.x, 18.0 + 5.0 * g.x, uTn); }`, uN, 5);
    gran = puntos(Math.floor(60000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 16301), g = h4(id + 106301); float r = 0.5 + 10.8 * pow(h.x, 0.75), an = h.y * 6.2832 - uTn * om(r); p = vec3(cos(an) * r, (g.x + g.y - 1.0) * 0.075 * r, sin(an) * r); float b = ss(uBar + 0.2, uBar - 0.8, r); vec3 L = normalize(p), V = normalize(uCam - p); float fo = 0.35 + 1.8 * pow(max(dot(-L, V), 0.0), 3.0); c = mix(vec3(1.0, 0.66, 0.38), vec3(1.0, 0.92, 0.80), g.z); s = 0.006 + 0.014 * pow(g.w, 9.0); a = uPla * b * (0.16 + 0.9 * pow(g.w, 4.0)) * fo * 1.5 / (0.5 + 0.35 * r); }`, uN, 5);
    const PL = `float rp(int i) { return i == 0 ? 0.85 : i == 1 ? 1.25 : i == 2 ? 1.75 : i == 3 ? 2.45 : i == 4 ? 4.75 : i == 5 ? 6.4 : i == 6 ? 8.3 : 10.2; } vec3 pla(int i, float t) { float r = rp(i), a = h4(i + 77).x * 6.2832 - t * om(r); return vec3(cos(a) * r, 0.0, sin(a) * r); }`;
    pla = hilos(16, 90, `${RUTA}${PL} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int i = id % 8; float r = rp(i); p = pla(i, uTn - 1.9 / (om(r) + 0.25) * k); c = i < 4 ? vec3(1.0, 0.70, 0.46) : vec3(0.72, 0.82, 1.0); s = id < 8 ? 0.006 : 0.032; a = uPla * ss(r, r + 0.8, uBar) * (id < 8 ? 0.85 : 0.10) * pow(1.0 - k, 1.7); }`, uN, 5);
    plh = puntos(16, `${RUTA}${PL} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int i = id % 8; float r = rp(i); p = pla(i, uTn); c = i < 4 ? vec3(1.0, 0.82, 0.62) : vec3(0.84, 0.90, 1.0); s = (id < 8 ? 0.034 : 0.12) * (i > 3 ? 1.7 : 1.0); a = uPla * ss(r, r + 0.8, uBar) * (id < 8 ? 2.2 : 0.20); }`, uN, 26);
    azul = crearAzul(RUTA, H, uN, 360, 8, 1.4);
    return (todas = [est, { mesh: mp.mesh, antes: mp.antes, soltar: mp.soltar, mirar: (k) => pil.mirar(k) }, { mesh: md.mesh, antes: md.antes, soltar: md.soltar, mirar: (k) => dis.mirar(k) }, col, gran, pla, plh, azul]);
  },
  cuadro(t, amb, c) {
    N.uTn.value = t; ruta(t, t, h); N.uCab.value.copy(h);
    let fov = 42;
    if (t < CAMBIO) { const k = CAM(t); p.set(k[0], k[1], k[2]); q.set(k[3], k[4], k[5]); fov = k[6]; c.camara(p, q, fov, 0.04 * Math.sin(t * 0.3), undefined, 1.7); }
    else { const k = VIA(t), D = Math.exp(k[0]); p.set(Math.cos(k[2]) * Math.cos(k[1]) * D, Math.sin(k[1]) * D, Math.sin(k[2]) * Math.cos(k[1]) * D); w.set(-Math.sin(k[2]), 0.12, Math.cos(k[2])).multiplyScalar(-k[4]); q.copy(w); c.camara(p, q, k[3], 0.10 * Math.sin(t * 0.13), undefined, 1.8); }
    N.uPil.value = t < CAMBIO ? 1 : 0; N.uLu.value = 0.95 * ss(0.4, 5, t);
    N.uDi.value = ss(CAMBIO - 0.1, 17, t); N.uEst.value = 0.9 * ss(18, 24, t) + (t < CAMBIO ? 0.0 : 0);
    const x = ss(17, 27, t); N.uFr.value = mix(-12, 15, x); N.uFrA.value = ss(16.6, 19, t) * (1 - ss(25, 28.5, t)); N.uCol.value = 0.85 * ss(18, 21, t) * (1 - ss(29, 34, t));
    const fl = Math.exp(-(((t - 17.2) / 0.55) ** 2)); c.velo(0.075 * fl, 0.066 * fl, 0.058 * fl);
    N.uSolE.value = 0.46 * ss(27.5, 31, t) * mix(1, 4, ss(36, 40, t)); N.uSolK.value = mix(2.6, 5.7, ss(28, 33.5, t)); N.uBar.value = -1.7 + 14.5 * ss(33.2, 42.5, t); N.uSur.value = ss(28.5, 33, t); N.uPla.value = ss(34, 36, t);
    const de = p.distanceTo(h), cu = ss(12.8, 13.8, t) * (1 - ss(15.4, 17, t));
    H.uHiT.value = t; H.uHiL.value = t < CAMBIO ? 7 : Math.min(8, 0.5 + (t - CAMBIO) * 0.9); H.uHiR.value = de * 0.09; H.uHiV.value = 5; H.uHiG.value = de * 0.15; H.uHiF.value = 0; H.uHiQ.value = 0.14; H.uHiA.value = 0.6 * ss(3, 6, t) * (1 - cu) * (1 - 0.8 * ss(29, 31, t) * (1 - ss(35, 38, t)));
    c.azul(h, 1.5 * H.uHiA.value, 0.6);
    ver(todas, [N.uEst.value > 0.003 && est, N.uPil.value > 0 && todas[1], N.uDi.value > 0.002 && todas[2], N.uCol.value > 0.003 && col, N.uPla.value > 0.003 && gran, N.uPla.value > 0.003 && pla, N.uPla.value > 0.003 && plh, H.uHiA.value > 0.003 && azul]);
    return { expo: 1.15, bloom: 0.38, radio: 0.7, umbral: 0.18, vineta: 0.42, sombra: 0.35 * ss(3, 7, t) };
  },
};
