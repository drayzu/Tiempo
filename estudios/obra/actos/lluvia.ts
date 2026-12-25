import * as THREE from 'three';
import { cargar } from '../../../src/horizontes/mapas';
import { ASTROS, COMUN, crearCielo, crearProton, G } from '../../ahora/tierra';
import { cieloEn, dir, dondeEstas } from '../../ahora/lugar';
import { crearAzul, hiloAzul, hilos, medio, mix, pista, puntos, RUIDO, ss, telon, u1, u3, u4, VOL, VOLU, type Uni } from '../luz';
import { RAIZ } from '../raiz';
import { cortar, moverPlacas, PL, PLACAS, plaza } from '../placas';
import { hitos } from '../hitos';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * It rains (GUION 44–47): down with the drops, at their speed, to a rock that still glows; then up
 * with the steam. The Earth nobody knows, under an orange haze; the ice that closes over it; and the
 * ground, all together and then apart, until it is the one you know.
 */
const L = { uTl: u1(), uAg: u1(-2), uCa: u1(1), uRa: u1(), uNb: u1(), uCab: u3(), uAzA: u1(), uHaz: u1(), uNie: u1(), uGri: u1(), uVer: u1(), uPol: u1(), uImp: u4(), uTor: u1(1), uSuc: u1() };
const uA = { ...L, ...VOLU } as unknown as Uni, H = hiloAzul(), RAD = Math.PI / 180, lg = Math.log;
const CAE = 5.4, TOCA = 12.6;
const yCam = pista([[-1, 66], [0, 60.5], [8, 17.5], [11, 4.2], [13, 1.35], [15, 1.7], [16.3, 6], [18.5, 40]]);
const RUTA = /* glsl */ `
  uniform float uTl, uAg, uCa, uRa, uNb, uAzA; uniform vec3 uCab;
  float caida(float q) { return ${CAE.toFixed(1)} * (${TOCA.toFixed(1)} - q); }
  vec3 ruta(float q) { float y = max(caida(q), 0.45 + 0.9 * max(q - 15.0, 0.0) * max(q - 15.0, 0.0)); return vec3(0.55 + 0.05 * sin(q * 0.8), y, -3.3 - 0.02 * q); }
  float suelto(float q) { return 0.02; }
`;
const ruta = (q: number, o: THREE.Vector3) => o.set(0.55 + 0.05 * Math.sin(q * 0.8), Math.max(CAE * (TOCA - q), 0.45 + 0.9 * Math.max(q - 15, 0) ** 2), -3.3 - 0.02 * q);
let todas: Pieza[] = [], bajo: ReturnType<typeof telon>, mb: ReturnType<typeof medio>, globo: ReturnType<typeof telon>, mg: ReturnType<typeof medio>, lluviaP: Pieza, salpica: Pieza, azul: Pieza, cie: ReturnType<typeof crearCielo>, pro: ReturnType<typeof crearProton>;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), nn = new THREE.Vector3(), ee = new THREE.Vector3(), hh = new THREE.Vector3(), up = new THREE.Vector3();
const X = dondeEstas().lon, CI = cieloEn(Date.now());
//             t   lat  lon      height     heading tilt lens
const OJO = pista([
  [16.5, 6, X - 176, lg(0.06), 30, 80, 60], [20, 8, X - 168, lg(0.42), 26, 52, 58], [24.5, 14, X - 150, lg(1.55), 14, 12, 54], [31, 18, X - 128, lg(1.35), 8, 16, 54], [36, 22, X - 114, lg(1.5), 6, 6, 54], [39.4, 16, X - 104, lg(1.32), 5, 10, 54], [43.2, 10, X - 92, lg(0.30), 4, 60, 58], [46.5, 6, X - 74, lg(0.60), 2, 42, 56],
  [51, 4, -44, lg(1.75), 0, 4, 50], [56.5, -4, -10, lg(1.5), 0, 0, 50], [61, 10, mix(-30, X - 26, 0.45), lg(1.5), 8, 6, 52], [68, 27, X - 26, lg(0.95), 24, 25, 56],
]);
/** log10 years ago. */
export const EDAD = pista([[0, 9.6532], [18, 9.62], [22, 9.44], [27, 9.375], [31, 9.1], [35.5, 8.858], [46, 8.822], [49.5, 8.74], [54.5, 8.525], [57.5, 8.32], [60, 8.05], [62, 7.82], [65, 7.1], [68, 5.653]]);
const RAYOS = [1.7, 4.6, 7.9, 10.8];

export const lluvia: Acto = {
  id: 'lluvia', dura: 68,
  voces: [[2, 16.4, 'Llueve', 'La Tierra se enfría, llueve y nacen los océanos. Tu protón cae con la lluvia.'], [20, 32.6, 'Hacia ahora', 'Volvemos hacia ti. Cada gesto, diez veces menos tiempo.'], [36, 48, 'Bola de nieve', 'El hielo cubre casi todo el planeta. Así, durante más de cincuenta millones de años.'], [52.4, 66.4, 'Un solo continente', 'Casi toda la tierra firme, junta. Después se parte, y cada pedazo toma su camino.']],
  eras: [[0, 'Llueve', 'IV', 'O'], [18, 'Hacia ahora', 'IV', 'O'], [34, 'Bola de nieve', 'IV', 'O'], [50, 'Un solo continente', 'IV', 'O']],
  hora: (t) => [1, EDAD(t)[0]],
  escena: (t) => (t < 18 ? 'Llueve' : t < 33 ? 'Hacia ahora' : t < 49 ? 'Bola de nieve' : 'Un solo continente'),
  async crear(c) {
    const b = `${RAIZ}texturas/`, [dia, nubes] = await Promise.all([cargar(`${b}2k_earth_daymap.jpg`, true), cargar(`${b}2k_earth_clouds.jpg`, false)]);
    await cortar(dia);
    bajo = telon(`${VOL}${RUTA}
      float alt(vec2 x) { return 2.1 * (vo(vec3(x * 0.021, 0.31)).r - 0.47) + 0.95 * (vo(vec3(x * 0.072, 0.62)).b - 0.36) + 0.20 * (vo(vec3(x * 0.27, 0.12)).b - 0.4); }
      float grieta(vec2 x) { vec4 a = vo(vec3(x * 0.050, 0.8)), b = vo(vec3(x * 0.13 + 0.03 * a.r, 0.4)); vec4 e = vo(vec3(x * 0.31 + 0.05 * b.r, 0.7)); float zo = ss(0.30, 0.68, vo(vec3(x * 0.012, 0.15)).r); return max(max(ss(0.40, 0.84, a.g), 0.8 * ss(0.44, 0.88, b.g)), 0.45 * ss(0.50, 0.92, e.g)) * (0.25 + 0.95 * zo); }
      /** Rings, where the drops fall. */
      vec2 aros(vec2 x, float R) { vec2 g = vec2(0.0); for (int k = 0; k < 2; k++) { vec2 y = x * (1.6 + 0.9 * float(k)) * R + float(k) * 7.3, i = floor(y), f = fract(y) - 0.5; vec4 h = h4(int(i.x + 4000.0) * 131 + int(i.y + 4000.0) * 7919 + k * 77); float T = uT * (0.9 + 0.5 * h.z) + h.w * 9.0, n = floor(T), z = fract(T); vec2 o = (vec2(fract(h.x + n * 0.37), fract(h.y + n * 0.61)) - 0.5) * 0.4; vec2 d = f - o; float r = length(d) + 1e-4, w = (r - z * 0.42) * 34.0; g += d / r * sin(w) * exp(-w * w * 0.12) * (1.0 - z) * ss(0.5, 0.38, r); } return g; }
      float nie(vec3 x) { float n = nubes(x * vec3(0.030, 0.045, 0.030) + vec3(0.0, -uTl * 0.020, 0.0)), m = vo(x * vec3(0.085, 0.06, 0.085) - vec3(0.0, uTl * 0.05, 0.0)).r; return (0.030 + 0.24 * exp(-max(x.y, 0.0) * 0.34) * ss(0.36, 0.72, n * 0.7 + m * 0.35) * uNb + 0.55 * ss(27.0, 50.0, x.y) * ss(0.30, 0.62, n)); }
      vec4 cielo(vec3 d, vec2 uv) {
        float ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)), T = 1e3; vec3 col = vec3(0.0), x; bool hay = false, mar = false; float g = 0.0;
        if (d.y < -0.004) { float t = max((1.9 - uCam.y) / d.y, 0.05), tM = (uAg - uCam.y) / d.y; for (int i = 0; i < 34; i++) { x = uCam + d * t; float y = x.y - alt(x.xz); if (y < 0.004 * t || t > tM || t > 260.0) break; t += max(y, 0.012 * t) * 0.62; } if (tM > 0.0 && t >= tM) { t = tM; mar = true; } T = min(t, 260.0); hay = true; x = uCam + d * T; }
        if (hay) {
          float e = 0.03 + 0.004 * T, a0 = alt(x.xz); vec3 n = normalize(vec3(a0 - alt(x.xz + vec2(e, 0.0)), e, a0 - alt(x.xz + vec2(0.0, e)))); g = grieta(x.xz);
          float hu = ss(0.0, 0.5, a0 - uAg), cal = uCa * (0.35 + 0.65 * hu); vec4 gr = vo(vec3(x.xz * 0.42, 0.5)); float k = clamp(g * (0.75 + 0.6 * gr.r) * cal, 0.0, 1.2);
          vec3 lav = mix(vec3(1.0, 0.13, 0.015), vec3(1.0, 0.62, 0.22), ss(0.3, 1.0, k)) * (1.5 * k * k + 2.2 * pow(k, 6.0));
          if (!mar) { vec3 al = mix(vec3(0.020, 0.018, 0.018), vec3(0.070, 0.062, 0.058), gr.a); float moj = pow(1.0 - max(dot(n, -d), 0.0), 4.0); col = lav + al * (vec3(0.42, 0.40, 0.42) * (0.4 + 0.6 * n.y) + vec3(1.0, 0.30, 0.08) * 0.8 * uCa + vec3(2.6, 3.0, 3.6) * uRa) + (vec3(0.16, 0.13, 0.12) + vec3(0.5, 0.6, 0.8) * uRa) * moj * 0.8; }
          else { vec2 z = aros(x.xz, 1.0) * ss(30.0, 4.0, T); vec4 w = vo(vec3(x.xz * 0.05 + uT * 0.004, uT * 0.02)), w2 = vo(vec3(x.xz * 0.19 - uT * 0.010, uT * 0.03)); vec3 m = normalize(vec3((w.r - 0.5) * 0.16 + (w2.r - 0.5) * 0.14 + z.x * 0.16, 1.0, (w.b - 0.4) * 0.16 + (w2.b - 0.4) * 0.12 + z.y * 0.16)); float mu = max(dot(m, -d), 0.0), fr = 0.03 + 0.97 * pow(1.0 - mu, 5.0); vec3 r = reflect(d, m); float hon = ss(0.0, 1.1, uAg - a0);
            vec3 ref = mix(vec3(0.30, 0.17, 0.11) * (0.45 + 0.55 * uCa), vec3(0.075, 0.085, 0.105), ss(0.0, 0.40, r.y)) + vec3(0.9, 1.1, 1.5) * uRa * (0.3 + 0.7 * ss(0.3, 0.0, r.y)); col = ref * fr + (lav * 0.75 + vec3(0.006, 0.012, 0.018)) * exp(-hon * vec3(0.9, 2.2, 3.2)) + vec3(0.004, 0.011, 0.018) + abs(z.x + z.y) * vec3(0.10, 0.12, 0.15) * (0.12 + fr);
            vec3 b = uCab - x; float rr = length(x.xz - uCab.xz), ta = uTl - ${TOCA.toFixed(1)}; if (ta > 0.0) { float w = (rr - ta * 1.3) * 5.0; col += vec3(0.16, 0.40, 1.0) * (exp(-rr * rr * 2.6) * 0.24 + 0.05 * exp(-rr * 0.9) + 0.16 * exp(-w * w) * exp(-ta * 0.9)) * uAzA; } }
        } else col = vec3(0.020, 0.020, 0.024) + vec3(0.075, 0.066, 0.064) * nubes(vec3(d.xz / max(d.y, 0.05) * 0.10, uT * 0.004)) + vec3(0.7, 0.8, 1.0) * uRa * pow(nubes(vec3(d.xz / max(d.y, 0.05) * 0.10, 0.2)), 2.0);
        // The steam, lit from under.
        float tr = 1.0; vec3 lu = vec3(0.0); float paso = 0.35 + 0.5 * ru, t = paso * 0.5; for (int i = 0; i < 20; i++) { if (t > T || tr < 0.02) break; float ds = 0.45 + t * 0.32; vec3 y = uCam + d * t; float D = nie(y) * min(ds, T - t + 0.2), a = 1.0 - exp(-D * 0.75); float ab = exp(-max(y.y, 0.0) * 0.13); vec3 q = vec3(0.050, 0.047, 0.050) * (0.35 + 0.014 * y.y + 1.1 * vo(y * 0.045 + 0.3).r) + vec3(1.0, 0.34, 0.09) * 0.46 * ab * (0.12 + 0.88 * ab) * uCa * (0.20 + 1.2 * vo(vec3(y.xz * 0.03, 0.8)).g) + vec3(0.75, 0.90, 1.25) * uRa * (0.35 + 1.1 * vo(y * 0.03).r); lu += tr * a * q; tr *= 1.0 - a; t += ds * (0.85 + 0.3 * ru); }
        col = col * tr + lu; col = mix(col, (vec3(0.046, 0.034, 0.030) + vec3(0.085, 0.034, 0.014) * uCa + vec3(0.20, 0.24, 0.32) * uRa) * (0.55 + 0.9 * nubes(vec3(d.x / max(length(d.xz), 0.1) * 0.5, d.y * 2.0, uTl * 0.01))), hay ? 1.0 - exp(-T * 0.012) : 0.96 * exp(-max(d.y, 0.0) * 5.0)); return vec4(col, 1.0);
      }`, uA);
    mb = medio(c.e, c.movil ? 2 : 1.6, [bajo.mesh]);
    // The drops: with you, almost still; the ground takes them.
    lluviaP = hilos(Math.floor(2600 * Math.max(c.q, 0.5)), 8, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 31001), g = h4(id + 131001); vec3 B = vec3(15.0, 13.0, 15.0); float v = ${CAE.toFixed(1)} * (0.94 + 0.12 * g.x); vec3 o = vec3(h.x * B.x, h.y * B.y - v * uTl, h.z * B.z); p = uCam + mod(o - uCam, B) - 0.5 * B; float z = distance(p.xz, uCam.xz), y0 = p.y; p.y += k * (0.22 + 0.55 * g.y) * (0.5 + 0.10 * z); p.x += 0.02 * k; float ab = exp(-max(p.y, 0.0) * 0.16) * uCa; c = mix(vec3(0.62, 0.72, 0.86), vec3(1.0, 0.52, 0.24), clamp(ab * 1.2, 0.0, 0.85)) * (0.6 + 1.2 * ab) + vec3(0.9, 1.0, 1.2) * uRa * 1.5; s = 0.010 * (1.0 - 0.75 * k); a = (0.42 * exp(-k * 5.0) + 0.16) * (1.0 - k) * ss(7.4, 4.5, length(p - uCam)) * step(max(uAg, -0.2), y0) * ss(0.3, 1.6, uTl) * ss(17.0, 15.0, uTl); }`, uA, 6);
    salpica = puntos(Math.floor(2600 * Math.max(c.q, 0.5)), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int i = id / 5; vec4 h = h4(i + 33001), g = h4(id + 133001); float T = uT * 1.9 + h.w * 7.0, n = floor(T), z = fract(T); vec2 q = (vec2(fract(h.x + n * 0.317), fract(h.y + n * 0.733)) - 0.5) * vec2(16.0, 15.0) + vec2(0.0, -7.0); float f = g.x * 6.2832, r = z * 0.10 * (0.5 + g.y); p = vec3(uCam.x + q.x + cos(f) * r, max(uAg, -0.1) + (0.9 * z - 1.1 * z * z) * 0.20 * (0.5 + g.z), q.y + sin(f) * r); c = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.60, 0.32), 0.5 * uCa); s = 0.009; a = 0.30 * (1.0 - z) * ss(8.0, 11.0, uTl) * ss(16.5, 15.0, uTl) * ss(11.0, 5.0, distance(p, uCam)); }`, uA, 5);
    azul = crearAzul(RUTA, H, uA, 240, 8, 1.4);
    // The planet, in long exposure.
    globo = telon(`${COMUN}${VOL}${RUIDO}${PLACAS} uniform sampler2D uMapa, uNubes; uniform float uTl, uHaz, uNie, uGri, uVer, uPol, uTor, uSuc; uniform vec4 uImp; ${ASTROS}
      float hoja(float la, float lo, float cla, float clo, float r) { vec3 a = dirLL(la, lo), b = dirLL(radians(cla), radians(clo)); return radians(r) - acos(clamp(dot(a, b), -1.0, 1.0)); }
      vec4 cielo(vec3 d, vec2 uv) {
        vec3 col = astros(d) * uCA; float al = 0.0, b = dot(uCam, d), c = dot(uCam, uCam) - 1.0, h = b * b - c;
        if (b < 0.0) {
          float r = sqrt(max(1.0 - h, 0.0)), alt = r - 1.0; vec3 m = normalize(uCam - d * b); float l = dia(m), px = -b / uFocal;
          if (h < 0.0) col += ((vec3(0.16, 0.42, 1.0) * exp(-alt / 0.017) * 0.95 + vec3(0.75, 0.88, 1.0) * exp(-alt / 0.004) * 0.35) * (1.0 - uHaz) + (vec3(1.0, 0.46, 0.14) * exp(-alt / 0.030) * 0.55 + vec3(0.55, 0.30, 0.55) * exp(-alt / 0.065) * 0.14) * uHaz) * l;
          float borde = clamp(0.5 - alt / max(px * 1.5, 1e-6), 0.0, 1.0);
          if (borde > 0.0) {
            float t = h > 0.0 ? -b - sqrt(h) : -b; vec3 n = normalize(uCam + d * t); float la = asin(clamp(n.y, -1.0, 1.0)), lo = atan(-n.z, n.x); float mu = max(dot(n, -d), 0.0), huella = t / uFocal / max(mu, 0.18), lod = max(0.0, log2(huella / (6.2831853 / 2048.0))), fino = ss(0.02, 0.003, huella), det = fb(n * 46.0);
            // The ground, wherever its plate is.
            vec3 nz = normalize(n + 0.006 * (vec3(vo(n * 1.9).r, vo(n * 1.9 + 0.3).r, vo(n * 1.9 + 0.6).r) - 0.5) * (1.0 - uYa)); vec4 P = placa(nz); float ti = ss(0.35, 0.62, P.z); vec3 gr = textureLod(uMapa, P.xy, max(lod, 0.0)).rgb; float lum = dot(gr, vec3(0.33)), blanco = ss(0.30, 0.55, min(gr.r, min(gr.g, gr.b)));
            vec3 viejo = mix(vec3(0.115, 0.066, 0.040), vec3(0.30, 0.185, 0.110), clamp(lum * 1.8 + 0.9 * (vo(n * 0.7).r - 0.5) + 0.5 * (det - 0.5), 0.0, 1.0)); gr = mix(mix(viejo, mix(gr, viejo * vec3(0.72, 0.95, 0.62), blanco), uVer), gr, uPol);
            vec3 mar = mix(vec3(0.012, 0.034, 0.092), vec3(0.022, 0.095, 0.150), ss(0.05, 0.55, P.w) * 0.8) * (0.9 + 0.2 * det); mar = mix(mar, vec3(0.030, 0.062, 0.048), uHaz * 0.8); vec3 alb = mix(mar, gr * (0.72 + 0.56 * det), ti); float agua = 1.0 - ti;
            if (uYa > 0.0) { vec3 ya = textureLod(uMapa, vec2(lo / 6.2831853 + 0.5, 0.5 + la / 3.14159265), lod).rgb; float w = ss(0.004, 0.05, ya.b - ya.r) * ss(0.22, 0.10, ya.r); ya *= mix(1.0, mix(0.55 + 0.9 * det, 0.94 + 0.12 * det, w), fino); ya = mix(ya, vec3(0.010, 0.030, 0.085), 0.55 * w); alb = mix(alb, ya, uYa); agua = mix(agua, w, uYa); } alb *= 1.0 - 0.35 * ss(0.45, 0.85, dot(alb, vec3(0.33)));
            // The ice of the last ages.
            float ru = (fb(n * 9.0) - 0.5) * 0.24 + (det - 0.5) * 0.05, f = -1.0; f = max(f, hoja(la, lo, 60.0, -88.0, 27.0)); f = max(f, hoja(la, lo, 57.0, -116.0, 13.0)); f = max(f, hoja(la, lo, 64.0, 22.0, 17.0)); f = max(f, hoja(la, lo, 57.0, -4.0, 7.0)); f = max(f, hoja(la, lo, 74.0, 78.0, 12.0)); f = max(f, hoja(la, lo, -49.0, -73.5, 5.0)); f = max(f, radians(1.0) * (abs(degrees(la)) - 66.0));
            float ic = ss(-0.012, 0.022, f + ru - (1.0 - uHielo) * 0.50) * ss(0.02, 0.25, uHielo); alb = mix(alb, vec3(0.50, 0.57, 0.66) * (0.72 + 0.55 * det), ic);
            float nu = textureLod(uNubes, vec2(lo / 6.2831853 + 0.5, 0.5 + la / 3.14159265), max(lod, 4.6)).r * 0.42;
            // And the ice that closed over everything.
            float bn = 0.0; if (uTor < 1.6) { vec4 v1 = vo(n * 0.55 + 0.2), v2 = vo(n * 1.7 + 0.1); float fz = abs(la) - uTor + 0.42 * (v1.r - 0.5) + 0.16 * (v2.r - 0.5) + 0.05 * (det - 0.5) + 0.12 * ti; bn = ss(-0.012, 0.016, fz);
              vec4 w = vo(n * 2.6 + 0.10 * v2.r), w3 = vo(n * 7.0 + 0.06 * w.r); float raj = max(ss(0.66 - 0.40 * uGri, 0.90 - 0.36 * uGri, w.g + 0.12 * (det - 0.5)), 0.6 * ss(0.74 - 0.30 * uGri, 0.94 - 0.2 * uGri, w3.g) * fino); vec3 hi = vec3(1.10, 1.20, 1.32) * (0.62 + 0.42 * v2.b + 0.34 * (det - 0.5) + 0.26 * (w3.b - 0.4)); hi = mix(hi, vec3(0.045, 0.30, 0.52), raj * 0.9); hi += vec3(0.02, 0.10, 0.15) * ss(0.10, 0.0, fz);
              // Its volcanoes: the only thing that is not white.
              for (int i = 0; i < 6; i++) { vec4 z = h4(i + 41001); vec3 V = dirLL((z.x - 0.5) * 1.1, lo * 0.0 + (z.y - 0.5) * 2.4 + ${((X - 96) * RAD).toFixed(4)}), E = normalize(cross(vec3(0.0, 1.0, 0.0), V)), N = cross(V, E); vec3 o = n - V; float x = dot(o, E), y = dot(o, N) + 0.05 * sin(x * 9.0 + z.z * 6.0) * ss(0.0, 0.2, x), D = length(o); if (dot(n, V) < 0.5) continue; float an = 0.006 + 0.17 * max(x, 0.0); float so = ss(-0.012, 0.01, x) * exp(-y * y / (an * an)) * exp(-max(x, 0.0) * 3.2) * (0.35 + 1.1 * vo(n * 2.2 + z.w).r) * uSuc; hi = mix(hi, vec3(0.045, 0.040, 0.040), clamp(so * 1.15, 0.0, 0.92)); hi += vec3(1.0, 0.30, 0.07) * (2.2 * exp(-D * D / 0.000035) + 0.35 * exp(-D / 0.012)) * uSuc; }
              alb = mix(alb, hi, bn); }
            nu *= 1.0 - 0.9 * bn; alb = mix(alb, vec3(0.60, 0.64, 0.70), nu * 0.86); float li = dia(n); vec3 s = alb * (li * 0.92 + 0.0035) + alb * vec3(0.05, 0.08, 0.16) * 0.05;
            s = mix(s, vec3(0.22, 0.46, 1.0) * li * 0.62, (0.10 + 0.72 * pow(1.0 - mu, 3.2)) * (1.0 - uHaz));
            if (uHaz > 0.0) { float ba = 0.5 + 0.5 * sin(la * 15.0 + 3.0 * vo(n * vec3(0.5, 1.6, 0.5)).r); vec3 br = mix(vec3(0.62, 0.27, 0.085), vec3(0.86, 0.45, 0.17), 0.35 * ba + 0.65 * vo(n * vec3(0.7, 2.4, 0.7) + 0.4).r) * (li * 0.80 + 0.004); s = mix(s, br, uHaz * (0.70 + 0.28 * pow(1.0 - mu, 2.0))); }
            if (uImp.w > 0.0) { float an = acos(clamp(dot(n, uImp.xyz), -1.0, 1.0)); float e = uImp.w; s = mix(s, s * 0.30, ss(0.0, 0.5, e) * ss(1.0, 0.6, e) * 0.5); s += (vec3(1.0, 0.82, 0.55) * 3.5 * exp(-an * an / 0.00006) + vec3(1.0, 0.36, 0.10) * 0.8 * exp(-pow((an * (1.0 + 0.5 * (vo(n * 2.0).r - 0.5)) - 0.26 * e) / 0.016, 2.0)) * (0.3 + vo(n * 3.0).b)) * pow(1.0 - e, 2.5) * ss(0.0, 0.03, e); }
            col = mix(col, s * uTA, borde); al = borde;
          }
        }
        // Still inside the steam.
        if (uNie > 0.0) { float n = nubes(d * 0.35 + vec3(0.0, -uTl * 0.03, 0.0)); float k = clamp(uNie * 1.9 - 0.9 * (1.0 - n), 0.0, 1.0); col = mix(col, vec3(0.092, 0.066, 0.054) * (0.35 + 1.3 * n), k); al = max(al, k); }
        return vec4(col, al);
      }`, { uMapa: { value: dia }, uNubes: { value: nubes }, ...(G as unknown as Uni), ...uA, ...(PL as unknown as Uni) });
    mg = medio(c.e, c.movil ? 1.5 : 1.15, [globo.mesh]);
    cie = crearCielo(Math.floor(2600 * c.q), c.movil ? 24 : 32); pro = crearProton();
    return (todas = [{ mesh: mb.mesh, antes: mb.antes, soltar: mb.soltar, mirar: (k) => bajo.mirar(k) }, lluviaP, salpica, azul, cie.arcos, { mesh: mg.mesh, antes: mg.antes, soltar() { mg.soltar(); dia.dispose(); nubes.dispose(); PL.uIds.value?.dispose(); PL.uTie.value?.dispose(); }, mirar: (k) => globo.mirar(k) }, pro.hilo, pro.punto]);
  },
  cuadro(t, amb, c) {
    L.uTl.value = t;
    if (t < 17.6) {
      const y = yCam(t)[0], tok = ss(TOCA - 0.2, TOCA + 0.6, t);
      p.set(0.10 * Math.sin(t * 0.7), y, 0); ruta(t, h); L.uCab.value.copy(h);
      const mir = mix(-0.62, -0.16, ss(6, 13, t)), al = ss(14.6, 17, t); q.set(0.10 + 0.10 * Math.sin(t * 0.25), y + mix(mir, 0.55, al), -1).setX(0.1 + p.x);
      c.camara(p, q, 58, 0.03 * Math.sin(t * 0.33), undefined, 1.3);
      L.uAg.value = mix(-1.5, 0.42, ss(2, 15, t)); L.uCa.value = mix(1, 0.16, ss(5, 16, t)); L.uNb.value = mix(0.75, 1.5, ss(10, 17, t)); L.uAzA.value = ss(0.8, 2.4, t);
      let ra = 0; for (const r of RAYOS) { const z = t - r; if (z > 0 && z < 1.2) ra += Math.exp(-z * 5) * (0.55 + 0.45 * Math.cos(z * 42)) * 0.42; } L.uRa.value = ra;
      H.uHiT.value = t; H.uHiL.value = 3.2; H.uHiR.value = 0.045; H.uHiV.value = 6; H.uHiG.value = 0.16; H.uHiF.value = 0; H.uHiQ.value = 0.1; H.uHiA.value = 0.75 * ss(0.8, 2.4, t) * (1 - ss(15.6, 17.2, t)) * (1 - 0.3 * tok);
      c.azul(h, ss(0.8, 2.4, t) * (1 - 0.35 * tok) * (1 - ss(16, 17.4, t)), 0.85);
      ver(todas, [todas[0], lluviaP, t > 7.5 && salpica, azul]);
      return { expo: 1.18, bloom: 0.42, radio: 0.66, umbral: 0.2, vineta: 0.5, sombra: 0.35 };
    }
    // From here, the Earth of «Ahora»: the ground is still and the sky is what leaves trails.
    const D = (10 ** EDAD(t)[0]) * 365.25, giro = (((amb * 0.03) % 1) + 1) % 1; void D;
    G.uW.value = 1; G.uAnual.value = 1; G.uGiro.value = giro * 6.2832; G.uSol.value.set(CI.sol.lon + giro * 6.2832, CI.sol.decl); dir(CI.sol.decl, G.uSol.value.x, G.uSolD.value); G.uLuna.value.set(CI.luna.lon + giro * 6.1, CI.luna.decl);
    G.uTA.value = 1; G.uCA.value = ss(18.5, 21, t) * mix(0.42, 1, ss(61, 68, t)); G.uDeriva.value = 0; G.uHielo.value = 0.775 * ss(63.5, 68, t); dir(dondeEstas().lat * RAD, X * RAD, G.uTu.value);
    G.uVa.value = 30 + (68 - t) * 1.15; G.uCola.value = 9; G.uAzul.value = ss(20, 23, t);
    moverPlacas(t < 55.5 ? ss(45, 54.6, t) : 1, ss(57, 67.4, t));
    L.uNie.value = 1 - ss(17.6, 20.6, t); L.uHaz.value = 1 - ss(25.5, 32.5, t); L.uVer.value = ss(51.5, 55, t); L.uPol.value = ss(63, 67, t);
    const fr = ss(31.5, 38.5, t), de = ss(44, 49.6, t); L.uTor.value = t < 31 || t > 50.5 ? 1.7 : mix(mix(1.62, 0.03, fr ** 0.8), 1.62, de ** 1.3); L.uGri.value = ss(41.5, 47.5, t); L.uSuc.value = ss(39.5, 43, t) * (1 - ss(47, 49.5, t));
    const im = (t - 61.6) / 1.9; dir(21.3 * RAD, -89.5 * RAD, q).applyQuaternion(plaza[0]); L.uImp.value.set(q.x, q.y, q.z, im > 0 && im < 1 ? im : 0);
    const [la, lo, r, he, ti, fov] = OJO(t);
    dir(la * RAD, lo * RAD, nn); ee.set(0, 1, 0).cross(nn).normalize(); hh.copy(nn).cross(ee); hh.multiplyScalar(Math.cos(he * RAD)).addScaledVector(ee, Math.sin(he * RAD));
    p.copy(nn).multiplyScalar(1 + Math.exp(r)); q.copy(nn).multiplyScalar(-Math.cos(ti * RAD)).addScaledVector(hh, Math.sin(ti * RAD)); up.copy(hh).multiplyScalar(Math.cos(ti * RAD)).addScaledVector(nn, Math.sin(ti * RAD)); q.addScaledVector(up, 0.006 * Math.sin(amb * 0.23)).add(p);
    c.camara(p, q, fov, 0, up, 1.35);
    ver(todas, [cie.arcos, todas[5], pro.hilo, pro.punto]);
    return { expo: 1.1, bloom: 0.36, radio: 0.7, umbral: 0.2, vineta: 0.36, sombra: 0.25 };
  },
  placa(g, u, t, _c, tinta) { hitos(g, u, 10 ** EDAD(t)[0], 0.85 * ss(20, 21.5, t), tinta, 0.075); },
};
