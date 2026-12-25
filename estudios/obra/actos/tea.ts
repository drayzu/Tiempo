import * as THREE from 'three';
import { respiro, crearAzul, hiloAzul, hilos, medio, mix, pista, puntos, ss, telon, u1, u3, u4, VOL, VOLU, type Uni } from '../luz';
import { crearFluido, LEEFLU } from '../fluido';
import { ver, type Acto, type Pieza } from '../acto';
import teaUrl from '../datos/tea.bin?url';

/**
 * The Earth, red hot (GUION 41–43): an ocean of rock that every blow lights; the other planet, that
 * comes without hurry (what happens then was worked out by `tools/tea.mjs`: two bodies of particles
 * that pull on each other); and, from inside the ring they leave, the Moon.
 */
const T = { uTt: u1(), uTie: u4(0, 0, 0, 1), uTea: u4(0, 0, 0, 0.507), uCaT: u1(), uLun: u4(0, 0, 0, 0), uLuT: u1(1), uS: u1(), uSim: { value: null as THREE.Texture | null }, uNS: u1(1), uNF: u1(1), uFlA: u1(), uCal: u1(1), uFrio: u1(), uAn: u1(), uJu: u1(), uNub: u1(), uDes: u1(), uGol: u1(), uAr: u1(), uFla: u4(), uCab: u3() };
const uT = { ...T, ...VOLU } as unknown as Uni, H = hiloAzul();
const LUZ = new THREE.Vector3(-0.72, 0.30, 0.62).normalize(), RL = 3.05;
/** How the impact's own time goes by. */
const SIM = pista([[0, -40], [13, -17], [20, -5.2], [24.4, -0.2], [25.4, 0.42], [27.5, 1.6], [30.5, 4.0], [34, 8], [38, 14], [50, 17.9]]);
const RUTA = /* glsl */ `
  uniform float uTt, uCaT, uLuT, uS, uNS, uNF, uFlA, uCal, uFrio, uAn, uJu, uNub, uDes, uGol, uAr; uniform vec4 uFla, uTie, uTea, uLun; uniform vec3 uCab;
  const vec3 LZ = vec3(${LUZ.toArray().map((v) => v.toFixed(4)).join(', ')});
  vec3 esf(vec4 h) { float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; return vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz); }
  /** Where the blows fall, and when. */
  vec3 golpe(int i, out float t0) { vec4 h = h4(i * 7 + 21001); t0 = 0.6 + 1.35 * float(i) + 0.5 * h.w; float a = 1.05 + 2.2 * (h.x - 0.5) - 0.05 * t0, y = (h.y - 0.5) * 1.0; return normalize(vec3(cos(a), y, sin(a))); }
  float rad(float q) { return 1.02 + 13.0 * pow(ss(9.6, -2.0, q), 1.6) + 0.95 * ss(25.6, 31.0, q) - 0.72 * ss(35.0, 46.0, q); }
  vec3 ruta(float q) { float r = rad(q), a = 1.35 - 0.05 * q - 0.34 * max(q - 25.0, 0.0) + 0.17 * max(q - 38.0, 0.0) + 0.8 * ss(9.6, -2.0, q); return uTie.xyz + vec3(cos(a), 0.22 + 0.16 * sin(q * 0.31), sin(a)) * r * 0.96; }
  float suelto(float q) { return 0.06; }
`;
const rad = (q: number) => 1.02 + 13 * ss(9.6, -2, q) ** 1.6 + 0.95 * ss(25.6, 31, q) - 0.72 * ss(35, 46, q);
const ruta = (q: number, o: THREE.Vector3) => { const r = rad(q) * 0.96, a = 1.35 - 0.05 * q - 0.34 * Math.max(q - 25, 0) + 0.17 * Math.max(q - 38, 0) + 0.8 * ss(9.6, -2, q), t = T.uTie.value; return o.set(t.x + Math.cos(a) * r, t.y + (0.22 + 0.16 * Math.sin(q * 0.31)) * r, t.z + Math.sin(a) * r); };
const LAVA = /* glsl */ `
  /** Rock: dark where it has set, alight in its cracks, all of it alight where it is hot. */
  vec3 lava(vec3 u, vec3 n, vec3 d, float T, float claro, float luz) {
    vec4 a = vo(u * 0.21), b = vo(GI * u * 0.55 + 0.10 * a.r), c = vo(u * 1.55 + 0.05 * b.g); float pl = ss(0.20, 0.50, a.b * 0.45 + b.b * 0.40 + (c.r - 0.5) * 0.40), gr = max(ss(0.50, 0.86, b.g + 0.25 * (c.g - 0.3)), 0.55 * ss(0.55, 0.92, c.g));
    float k = clamp(T * (0.92 - 0.86 * pl) * (0.65 + 0.7 * a.r) + gr * T * 0.62, 0.0, 1.25); vec3 e = mix(vec3(1.0, 0.10, 0.012), vec3(1.0, 0.44, 0.10), ss(0.15, 0.75, k)); e = mix(e, vec3(1.0, 0.80, 0.46), ss(0.75, 1.2, k)) * (0.75 * pow(k, 2.2) + 0.9 * pow(k, 6.0)); vec3 al = mix(vec3(0.030, 0.025, 0.024), vec3(0.105, 0.088, 0.078), clamp(c.a * 0.6 + a.r * 0.5, 0.0, 1.0)) * (1.0 + claro * 2.6 * (0.45 + 0.75 * a.r));
    float l = max(dot(normalize(n + 0.35 * (vec3(c.r, c.a, b.a) - 0.5)), LZ), 0.0); return e + al * vec3(1.0, 0.92, 0.82) * l * 1.5 * luz + al * vec3(0.9, 0.25, 0.08) * 0.05; }
`;
/** Where the bigger body is, at each picture of the simulation. */
let centros: THREE.Vector3[] = [];
let todas: Pieza[] = [], cuerpos: ReturnType<typeof telon>, mc: ReturnType<typeof medio>, masa: ReturnType<typeof telon>, piedras: ReturnType<typeof telon>, est: Pieza, golpes: Pieza, brasas: Pieza, anillo: Pieza, azul: Pieza;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3(), n = new THREE.Vector3(), arr = new THREE.Vector3(0, 1, 0);
const D0 = 1.95, V0 = Math.sqrt((2 * 1.13) / D0 + 0.12), SEN = (0.75 * 1.5 * Math.sqrt((2 * 1.13) / 1.5 + 0.12)) / (D0 * V0), COS = Math.sqrt(1 - SEN * SEN), FT = 1 / 1.13, FE = 0.13 / 1.13;
//                t   D    elev   azim  look-at-horizon  fov
const CAM = pista([[0, 23.6, 0.10, 1.75, 0, 52], [5, 5.2, 0.24, 1.55, 0, 44], [8.5, 1.62, 0.36, 1.25, 0.75, 52], [13, 1.36, 0.30, 0.86, 1, 56], [16.5, 1.75, 0.30, 0.62, 0.85, 54], [21, 4.1, 0.26, 0.98, 0, 46], [25.5, 4.2, 0.34, 1.22, 0, 43], [30, 4.9, 0.46, 1.5, 0, 45], [35, 4.9, 0.28, 1.95, 0, 46], [38.5, 3.35, 0.035, 2.25, 0, 50]]);

export const tea: Acto = {
  id: 'tea', dura: 50, polvo: [0.115, 0.060, 0.042, 1.6, 2.2],
  voces: [[1, 13.2, 'La Tierra, al rojo', 'Cada choque la calienta. La Tierra es un océano de roca fundida.'], [15.4, 31, 'Tea', 'Un planeta del tamaño de Marte choca con la Tierra.'], [33.6, 48.8, 'Nace la Luna', 'De los restos nace la Luna, mucho más cerca que hoy.']],
  eras: [[0, 'La Tierra, al rojo', 'IV', 'T'], [14, 'Tea', 'IV', 'T'], [32, 'Nace la Luna', 'IV', 'T']],
  hora: (t) => [1, mix(9.6585, 9.6532, t / 50)],
  escena: (t) => (t < 14 ? 'La Tierra, al rojo' : t < 32 ? 'Tea' : 'Nace la Luna'),
  async crear(c) {
    const b = await (await fetch(teaUrl)).arrayBuffer(), v = new DataView(b), ns = v.getUint16(0, true), nf = v.getUint16(2, true), d = new Float32Array(ns * nf * 4);
    let o = 4;
    for (let f = 0; f < nf; f++) { for (let i = 0; i < ns; i++) for (let k = 0; k < 3; k++) { d[(f * ns + i) * 4 + k] = v.getInt16(o, true) / 3000; o += 2; } for (let i = 0; i < ns; i++) d[(f * ns + i) * 4 + 3] = v.getUint8(o++) / 255; }
    { const ce = new THREE.Vector3(-FE * D0, 0, 0); centros = []; let hr = performance.now(); for (let f = 0; f < nf; f++) { if (performance.now() - hr > 7) { await respiro(); hr = performance.now(); } for (let r = 0; r < 4; r++) { let k = 0, X = 0, Y = 0, Z = 0; for (let i = f * ns; i < (f + 1) * ns; i++) { const x = d[i * 4] - ce.x, y = d[i * 4 + 1] - ce.y, z = d[i * 4 + 2] - ce.z; if (x * x + y * y + z * z < 0.8) { k++; X += x; Y += y; Z += z; } } if (k) { ce.x += X / k; ce.y += Y / k; ce.z += Z / k; } } centros.push(ce.clone()); } }
    const sim = new THREE.DataTexture(d, ns, nf, THREE.RGBAFormat, THREE.FloatType); sim.needsUpdate = true;
    T.uSim.value = sim; T.uNS.value = ns; T.uNF.value = nf;
    const SIMU = `uniform sampler2D uSim; vec4 grano(int i, float s) { float f = clamp(s / 18.0, 0.0, 1.0) * (uNF - 1.0); int k = min(int(f), int(uNF) - 2); f -= float(k); vec4 a = texelFetch(uSim, ivec2(i, max(k - 1, 0)), 0), b = texelFetch(uSim, ivec2(i, k), 0), c = texelFetch(uSim, ivec2(i, k + 1), 0), d = texelFetch(uSim, ivec2(i, min(k + 2, int(uNF) - 1)), 0); return b + 0.5 * f * (c - a + f * (2.0 * a - 5.0 * b + 4.0 * c - d + f * (3.0 * (b - c) + d - a))); }`;
    est = puntos(Math.floor(5200 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 14301), g = h4(id + 104301); p = uCam + esf(h) * 300.0; float m = pow(g.x, 7.0); c = mix(vec3(0.70, 0.82, 1.0), vec3(1.0, 0.76, 0.52), g.y * g.y); s = 0.26 + 1.3 * m; a = (0.10 + 1.4 * m) * (1.0 - 0.5 * uAn) * ss(0.0, 2.0, uTt); }`, uT, 8);
    // The bodies while they are round: the Earth, the other, and at the end the Moon.
    cuerpos = telon(`${VOL}${RUTA}${LAVA}
      float corta(vec3 d, vec4 e, out float r) { vec3 o = uCam - e.xyz; float b = dot(o, d), D2 = dot(o, o), hq = b * b - D2 + e.w * e.w; r = b > 0.0 ? 1e3 : sqrt(max(D2 - b * b, 0.0)) / e.w; return hq > 0.0 && b < 0.0 ? -b - sqrt(hq) : -1.0; }
      vec4 cielo(vec3 d, vec2 uv) { vec3 col = vec3(0.0); float al = 0.0, r, mejor = 1e9; float tT = corta(d, uTie, r);
        { vec3 o = uFla.xyz - uCam; float b = max(dot(o, d), 0.0), q = length(o - d * b); col += (vec3(1.0, 0.80, 0.52) * 0.022 / (q * q + 0.012) + vec3(1.0, 0.36, 0.10) * 0.16 * exp(-q * 1.5)) * uFla.w; }
        { float D = distance(uCam, uTie.xyz), alt = max(r - 1.0, 0.0), cal = uCal * (1.0 - 0.7 * uFrio); col += mix(vec3(1.0, 0.24, 0.05), vec3(0.42, 0.50, 0.62) * 0.5, uNub) * (exp(-alt * 26.0) * 0.42 + exp(-alt * 6.0) * 0.12) * mix(cal, 0.9, uNub) * (0.4 + 0.6 * ss(-0.6, 0.6, dot(normalize(uCam + d * dot(uTie.xyz - uCam, d) - uTie.xyz), LZ)));
          if (tT > 0.0 && uDes > 0.0) { mejor = tT; vec3 x = uCam + d * tT - uTie.xyz, n = normalize(x), u = giro(x, vec3(0.0, 1.0, 0.0), uTt * 0.02); float mu = max(dot(n, -d), 0.0), cr = 0.0, hu = 0.0;
            for (int i = 0; i < 9; i++) { float t0; vec3 g = golpe(i, t0); float y = uTt - t0; if (y < 0.0 || y > 14.0) continue; float an = acos(clamp(dot(n, g), -1.0, 1.0)), wo = 0.045 + 0.05 * h4(i * 7 + 21001).z; an *= 1.0 + 0.35 * (vo(u * 1.1 + float(i)).r - 0.5); cr += exp(-pow(an / wo, 2.0)) * exp(-y * 0.30) * 1.6 + exp(-pow((an - wo * (1.1 + 1.3 * sqrt(y))) / 0.022, 2.0)) * exp(-y * 0.75) * 1.1; }
            vec3 q = lava(u, n, d, clamp(mix(0.80, 0.10, uFrio) * uCal + cr, 0.0, 1.2), 0.0, 1.0); q += vec3(1.0, 0.26, 0.06) * pow(1.0 - mu, 3.0) * 0.45 * uCal * (1.0 - uFrio);
            if (uNub > 0.001) { vec3 y = giro(x, vec3(0.0, 1.0, 0.0), uTt * 0.045); y += 0.10 * (vec3(vo(y * 0.35).r, vo(y * 0.35 + 0.3).r, vo(y * 0.35 + 0.6).r) - 0.5); float nb = nubes(y * vec3(0.42, 0.85, 0.42)), n2 = nubes(y * 1.3 + 0.4), k = ss(0.62 - 0.62 * uNub, 0.80 - 0.50 * uNub, nb * 0.75 + n2 * 0.35), li = ss(-0.12, 0.75, dot(n, LZ)); vec3 nu = vec3(0.60, 0.50, 0.42) * (0.02 + 0.80 * li) * (0.03 + 1.9 * n2 * n2 * n2 * (0.4 + nb)) + vec3(1.0, 0.22, 0.05) * 0.10 * (1.0 - k) + vec3(1.0, 0.30, 0.08) * 0.10 * ss(0.62, 0.30, n2) * (1.0 - uNub * 0.7); q = mix(q, nu, k); q += vec3(0.50, 0.62, 0.85) * pow(1.0 - mu, 3.0) * li * 0.35 * uNub; }
            col = mix(col, q, uDes); al = uDes; } }
        if (uTea.w > 0.0) { float tA = corta(d, uTea, r); float alt = max(r - 1.0, 0.0); if (tA > 0.0 && tA < mejor) { vec3 x = uCam + d * tA - uTea.xyz, n = normalize(x); float l = 0.5 + 0.5 * dot(n, normalize(uTie.xyz - uTea.xyz)); mejor = tA; col = mix(col, lava(x * 1.5 + 3.0, n, d, 0.20 + 0.6 * uCaT, 0.22, 1.0) + vec3(0.12, 0.022, 0.005) * uCaT * l * l, uDes); al = uDes; } }
        if (uLun.w > 0.0005) { float tL = corta(d, uLun, r); if (tL > 0.0 && tL < mejor) { vec3 x = (uCam + d * tL - uLun.xyz) / uLun.w, n = normalize(x); vec4 cr = vo(x * 0.42 + 0.3); vec3 N = normalize(n + 0.55 * (vec3(vo(x * 0.8).b, vo(x * 0.8 + 0.3).b, vo(x * 0.8 + 0.6).b) - 0.4)); float mar = ss(0.46, 0.66, cr.r + 0.25 * (vo(x * 1.1).r - 0.5)); vec3 q = lava(x * 1.2 + 7.0, N, d, uLuT, 0.55, 1.0 - 0.55 * mar); q += vec3(0.16, 0.035, 0.010) * max(dot(n, normalize(uTie.xyz - uLun.xyz)), 0.0) * uCal * (1.0 - uFrio); col = q; al = 1.0; } else col += vec3(1.0, 0.30, 0.08) * uLuT * 0.18 * exp(-max(r - 1.0, 0.0) * 5.0) * (1.0 - al); }
        return vec4(col, al); }`, uT);
    mc = medio(c.e, c.movil ? 1.6 : 1.25, [cuerpos.mesh]);
    // The two that become one.
    const flu = crearFluido(c.e, c.movil ? 1.8 : 1.2, ns, `${RUTA}${SIMU} void gota(int id, out vec3 p, out float r, out float T) { vec4 q = grano(id, uS); p = q.xyz; T = q.w; r = (0.120 + 0.050 * h4(id + 991).x) * uFlA * (1.0 - 0.75 * ss(2.4, 4.6, length(p))) * (1.0 - 0.92 * ss(4.5, 10.0, uS) * ss(1.25, 1.8, length(p - uTie.xyz))); }`, uT, 0.2, 0.17);
    masa = telon(`${VOL}${RUTA}${LAVA}${LEEFLU} vec4 cielo(vec3 d, vec2 uv) { vec3 x, n; vec4 q; if (!leeFlu(uv, x, n, q)) return vec4(0.0); float mu = max(dot(n, -d), 0.0); float lej = ss(1.15, 1.7, length(x - uTie.xyz)); vec3 c = (0.42 + 0.58 * mu * mu) * lava(x * (1.0 + 0.5 * lej), n, d, clamp(0.80 * uCal + (0.45 + 0.5 * q.y) * uAr, 0.0, 1.28), 0.0, 1.0) + vec3(1.0, 0.26, 0.05) * (pow(1.0 - mu, 2.0) * 0.30 + (0.05 + 0.42 * q.y * q.y) * (0.3 + 0.9 * vo(x * 0.9 + 0.2).r) * mu) * (0.04 + 0.96 * uAr) * uCal; return vec4(c, 1.0) * uFlA * q.a; }`, { ...uT, uFluZ: flu.uFluZ, uFluP: flu.uFluP });
    brasas = puntos(Math.floor(90000 * c.q), `${RUTA}${SIMU} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int i = (id * 7) % int(uNS); vec4 q = grano(i, uS), h = h4(id + 22001), g = h4(id + 122001); vec3 j = (h4(id * 3 + 5).xyz + h4(id * 3 + 6).xyz - 1.0); float R = length(q.xyz); p = q.xyz + j * mix(0.22, 0.85, ss(1.1, 2.4, R)) * ss(0.1, 2.0, uS) * (0.5 + 1.3 * h.w * h.w) + normalize(q.xyz + 1e-4) * 0.06 * g.x; vec3 o = p - uCam; float L = length(o), b = dot(uCam, o / L), hq = b * b - dot(uCam, uCam) + 0.95; float oc = hq > 0.0 && L > -b ? 0.0 : 1.0; float T = clamp(0.35 + 0.8 * q.w, 0.0, 1.1) * mix(1.0, 0.55, ss(6.0, 17.0, uS)); c = brasa(1.0 + 2.4 * T * (0.6 + 0.6 * g.y)); s = 0.007 + 0.022 * pow(g.z, 8.0); a = uFlA * oc * ss(1.0, 1.35, R) * max(ss(0.3, 0.8, q.w), ss(1.7, 2.4, R)) * ss(0.2, 1.0, uS) * 1.1 * (0.12 + 0.7 * g.w * g.w) * (0.4 + T); }`, uT, 8);
    golpes = hilos(Math.floor(9 * 90 * Math.max(c.q, 0.6)), 16, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int i = id % 9; float t0; vec3 g = golpe(i, t0); vec4 h = h4(id + 23001), z = h4(id + 123001); float y = uTt - t0; vec3 e1 = normalize(cross(g, vec3(0.2, 0.9, 0.1))), e2 = cross(g, e1); if (id < 9) { float q = min(y, 0.0) - 0.10 * k; p = uTie.xyz + g * 1.0 + (g * 0.8 + e1 * 0.7) * (-q) * 3.2; c = vec3(1.0, 0.82, 0.55); s = 0.012; a = step(y, 0.02) * step(-1.4, y) * (1.0 - k) * 1.4 * uGol; } else { float q = max(y - 0.10 * k, 0.0), f = h.x * 6.2832, v = 0.10 + 0.34 * z.x; p = uTie.xyz + normalize(g + (e1 * cos(f) + e2 * sin(f)) * v * q * (0.5 + 0.6 * z.y)) * (1.0 + v * q - 0.13 * q * q); float al = v - 0.13 * q; c = brasa(1.3 + 3.0 * exp(-q * 1.1)); s = 0.0035 + 0.008 * pow(h.z, 4.0); vec3 o = p - uCam; float L = length(o); o /= L; vec3 w = uCam - uTie.xyz; float b = dot(w, o), hq = b * b - dot(w, w) + 0.99; a = uGol * step(0.0, y) * ss(4.0, 2.4, y) * step(0.0, al + 0.002) * exp(-q * 0.8) * (1.0 - k) * 1.1 * (hq > 0.0 && L > -b ? 0.0 : 1.0); } }`, uT, 6);
    // Inside the ring.
    const ANI = `void piedra(int id, out vec3 p, out float r, out float T) { vec4 h = h4(id + 24001), g = h4(id + 124001); float R = mix(1.75, 4.6, h.x), a = h.y * 6.2832 - uTt * 0.55 * pow(R / ${RL.toFixed(2)}, -1.5) + 0.0; float cerca = exp(-pow((R - ${RL.toFixed(2)}) / 0.55, 2.0)); p = vec3(cos(a) * R, (g.x + g.y - 1.0) * 0.16 * (0.4 + R * 0.3), sin(a) * R); r = 0.012 + 0.052 * pow(g.z, 7.0); T = clamp(0.95 - 0.65 * uJu + 0.35 * (g.w - 0.5), 0.05, 1.0); float t0 = 0.15 + 0.75 * h.z, j = ss(t0 - 0.22, t0, uJu * 1.05) * step(0.35, cerca); vec3 L = uLun.xyz; vec3 v = p - L; float w = (1.0 - j) * (0.3 + 0.7 * h.w); p = mix(p, L + giro(normalize(v) * (uLun.w * 1.02 + length(v) * (1.0 - j) * 0.5), vec3(0.1, 1.0, 0.2), -2.5 * j), j); r *= (1.0 - ss(0.92, 1.0, j)); }`;
    const flp = crearFluido(c.e, c.movil ? 2 : 1.5, Math.floor(9000 * Math.max(c.q, 0.6)), `${RUTA}${ANI} void gota(int id, out vec3 p, out float r, out float T) { piedra(id, p, r, T); r *= uAn; float d = distance(p, uCam); r *= ss(0.10, 0.30, d); }`, uT, 1);
    piedras = telon(`${VOL}${RUTA}${LAVA}${LEEFLU} vec4 cielo(vec3 d, vec2 uv) { vec3 x, n; vec4 q; if (!leeFlu(uv, x, n, q)) return vec4(0.0); vec4 b = vo(x * 5.0 + q.z * 9.0); vec3 c = lava(x * 7.0 + q.z * 31.0, normalize(n + 0.7 * (b.xyz - 0.4)), d, q.y * 1.15, uJu, 1.0) + vec3(1.0, 0.20, 0.03) * q.y * q.y * q.y * 0.42; float f = exp(-q.x * 0.12); vec3 o = x - uCam; float L = length(o); vec3 w = uCam - uTie.xyz; float B = dot(w, d), hq = B * B - dot(w, w) + 1.0; if (hq > 0.0 && B < 0.0 && L > -B - sqrt(hq)) return vec4(0.0); if (uLun.w > 0.001) { w = uCam - uLun.xyz; B = dot(w, d); hq = B * B - dot(w, w) + uLun.w * uLun.w; if (hq > 0.0 && B < 0.0 && L > -B - sqrt(hq)) return vec4(0.0); } return vec4(c * f, 1.0) * q.a; }`, { ...uT, uFluZ: flp.uFluZ, uFluP: flp.uFluP });
    anillo = puntos(Math.floor(70000 * c.q), `${RUTA}${ANI} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { float r, T; piedra(id + 200000, p, r, T); p.y *= 1.5; vec4 g = h4(id + 125001); vec3 o = p - uCam; float L = length(o); o /= L; vec3 w = uCam - uTie.xyz; float b = dot(w, o), hq = b * b - dot(w, w) + 0.99, oc = hq > 0.0 && L > -b ? 0.0 : 1.0; w = uCam - uLun.xyz; b = dot(w, o); hq = b * b - dot(w, w) + uLun.w * uLun.w; if (hq > 0.0 && b < 0.0 && L > -b) oc = 0.0; c = mix(brasa(0.9 + 2.0 * T), vec3(1.0, 0.86, 0.72), 0.6 * uJu); s = 0.0035 + 0.006 * pow(g.z, 6.0); a = uAn * oc * (0.10 + 0.5 * g.x * g.x) * (0.35 + 0.7 * T) * ss(0.05, 0.4, L); }`, uT, 6);
    azul = crearAzul(RUTA, H, uT, 420, 8, 1.4);
    return (todas = [est, { mesh: mc.mesh, antes: mc.antes, soltar() { mc.soltar(); sim.dispose(); }, mirar: (k) => cuerpos.mirar(k) }, { mesh: masa.mesh, mirar: (k) => masa.mirar(k), antes: () => { if (masa.mesh.visible) flu.antes(); }, soltar: flu.soltar }, golpes, { mesh: piedras.mesh, mirar: (k) => piedras.mirar(k), antes: () => { if (piedras.mesh.visible) flp.antes(); }, soltar: flp.soltar }, anillo, brasas, azul]);
  },
  cuadro(t, amb, c) {
    T.uTt.value = t; const s = SIM(t)[0], sE = Math.max(Math.min(s, 0), -5), sT = Math.min(s, 0);
    T.uS.value = Math.max(0, s);
    // (Until they touch, each one follows its line; then, what the particles do.)
    const suma = ss(-0.02, 0.03, s) > 0.5, fin = ss(33.5, 37.5, t);
    T.uTie.value.set(-FE * D0 + FE * V0 * COS * sE, 0, FE * V0 * SEN * sE, 1); T.uTea.value.set(FT * D0 - FT * V0 * COS * sT, 0, -FT * V0 * SEN * sT, t > 12.5 && !suma ? 0.507 : 0);
    if (suma) { const f = Math.min(Math.max(s, 0) / 18, 0.9999) * (centros.length - 1), i = Math.floor(f); w.copy(centros[i]).lerp(centros[i + 1], f - i).multiplyScalar(1 - ss(34, 39, t)); T.uTie.value.set(w.x, w.y, w.z, 1); }
    T.uFlA.value = suma ? 1 - fin : 0; T.uDes.value = suma ? fin : 1; T.uFla.value.w = 0; T.uCaT.value = ss(18, 24.4, t);
    T.uCal.value = suma ? mix(1, 0.72, ss(28, 40, t)) : 1; T.uFrio.value = 0.95 * ss(39, 48, t); T.uNub.value = ss(43, 49.5, t); T.uGol.value = 1 - ss(17, 20, t);
    T.uAn.value = ss(34, 38.5, t); T.uJu.value = ss(36.5, 46, t);
    const al = -0.55 * (t - 38) + 2.62; T.uLun.value.set(Math.cos(al) * RL, 0.02, Math.sin(al) * RL, 0.30 * ss(37, 46, t) ** 0.7); T.uLuT.value = mix(1, 0.16, ss(40.5, 48.5, t));
    T.uAr.value = ss(-0.3, 1.4, s) * (1 - 0.75 * ss(7, 15, s)); const k = CAM(t), D = k[0], tie = T.uTie.value; n.set(Math.cos(k[2]) * Math.cos(k[1]), Math.sin(k[1]), Math.sin(k[2]) * Math.cos(k[1])); q.set(tie.x, tie.y, tie.z).multiplyScalar(1 - ss(20, 25, t));
    p.copy(q).addScaledVector(n, D); { const te = T.uTea.value, m = 0.42 * ss(16.5, 21, t) * (1 - ss(25, 31, t)), xT = suma ? FT * D0 * Math.max(0, 1 - s * 0.4) : te.x, zT = suma ? 0 : te.z; w.set(xT - tie.x, 0, zT - tie.z); const L = Math.min(w.length(), 3.2) * m; if (L > 0) { w.normalize().multiplyScalar(L); q.add(w); p.addScaledVector(w, 0.45); } }
    arr.set(0, 1, 0); if (k[3] > 0) { const b = Math.acos(Math.min(1, 1 / D)) - 0.13; w.set(Math.sin(k[2]), 0, -Math.cos(k[2])).multiplyScalar(2.2 * Math.cos(b)).addScaledVector(n, -2.2 * Math.sin(b)).add(p); q.lerp(w, k[3]); arr.set(0, 1, 0).lerp(n, k[3]).normalize(); }
    let fov = k[4]; const an = ss(35.5, 39.5, t);
    if (an > 0) { // Turning with the ring, beside the one that grows.
      const a = al + 0.36 - 0.10 * ss(40, 48, t), R = RL - 0.26 - 0.1 * ss(40, 48, t); w.set(Math.cos(a) * R, 0.075 + 0.03 * Math.sin(t * 0.4), Math.sin(a) * R); p.lerp(w, an); const L = T.uLun.value, gi = ss(44.5, 49.5, t);
      w.set(L.x, L.y + 0.05, L.z); q.lerp(w, an); w.set(0, 0.25, 0); const m = 0.42 * an * (1 - ss(42, 45, t)); q.lerp(w, m * 0.5); q.lerp(w, gi); fov = mix(fov, 54, an); }
    { const ca = ss(47.6, 50.2, t) ** 2; if (ca > 0) { w.copy(p).normalize().multiplyScalar(1.012); p.lerp(w, ca); } }
    c.camara(p, q, fov, 0.05 * Math.sin(t * 0.17) + 0.16 * an * (1 - ss(44, 49, t)), arr, 1.6);
    const fl = s > 0 ? 1.5 * Math.exp(-s * 1.1) * ss(0.02, 0.5, s) : 0; T.uFla.value.set(0.80, 0.05, 0.10, fl);
    ruta(t, h); T.uCab.value.copy(h); const de = p.distanceTo(h), tapa = (() => { w.copy(h).sub(p); const L = w.length(); w.divideScalar(L); n.copy(p).sub(new THREE.Vector3(T.uTie.value.x, T.uTie.value.y, T.uTie.value.z)); const b = n.dot(w), hq = b * b - n.lengthSq() + 0.97; return hq > 0 && L > -b ? 1 : 0; })();
    H.uHiT.value = t; H.uHiL.value = mix(5, 9, ss(26, 32, t)); H.uHiR.value = Math.min(de, 7) * 0.05; H.uHiV.value = 5; H.uHiG.value = Math.min(de, 7) * 0.13; H.uHiF.value = 0; H.uHiQ.value = 0.14; H.uHiA.value = 0.6 * (1 - 0.55 * ss(9, 11, t) * (1 - ss(26, 29, t)));
    H.uHiA.value *= ss(0.3, 2.5, t);
    c.azul(h, ss(0.3, 2.5, t) * (tapa ? 0.12 : 1.0 - 0.3 * ss(9, 11, t) * (1 - ss(26, 29, t))), 0.6);
    ver(todas, [est, todas[1], T.uFlA.value > 0.001 && todas[2], T.uGol.value > 0.002 && t < 20 && golpes, T.uAn.value > 0.002 && todas[4], T.uAn.value > 0.002 && anillo, T.uFlA.value > 0.002 && brasas, H.uHiA.value > 0.003 && azul]);
    return { expo: 1.12, bloom: 0.42, radio: 0.62, umbral: 0.22, vineta: 0.42, sombra: 0.3 };
  },
};
