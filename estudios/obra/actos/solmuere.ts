import * as THREE from 'three';
import { cargar } from '../../../src/horizontes/mapas';
import { crearCielo, crearTierra, G } from '../../ahora/tierra';
import { dir, dondeEstas } from '../../ahora/lugar';
import { crearAzul, hiloAzul, medio, mix, pista, puntos, ss, SOLV, telon, u1, u3, u4, VOL, VOLU, type Uni } from '../luz';
import { RAIZ } from '../raiz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * The Sun dies (GUION 51–54): the Earth, a mote in front of it; the sea that leaves in a tail like a
 * comet's, with your proton in it; a red wall that boils and grows; and the veils it lets go, open
 * around you.
 */
const RAD = Math.PI / 180, A = dondeEstas(), lg = Math.log;
const S = { uTs: u1(), uC: u4(0, 0, 0, 1), uSolA: u1(), uSeca: u1(), uVap: u1(), uAire: u1(1), uCoA: u1(), uEj: u3(1, 0, 0), uBrA: u1(), uRg: u1(1), uRomp: u1(), uNe: u1(1), uNeA: u1(), uEn: u1(), uQue: u1(), uMe: u4(0, 0, 0, 0), uVe: u4(0, 0, 0, 0), uTi: u4(0, 0, 0, 0), uBase: { value: new THREE.Matrix3() } };
const uS = { ...S, ...VOLU } as unknown as Uni, H = hiloAzul();
/** From the last picture of «Ahora»: where one was, and what one saw. */
const nn = dir(A.lat * 0.25 * RAD, (A.lon + 30) * RAD), H1 = (A.lat < 0 ? 184 : 6) + 8, ee = new THREE.Vector3(0, 1, 0).cross(nn).normalize(), hh = new THREE.Vector3().copy(nn).cross(ee).multiplyScalar(Math.cos(H1 * RAD)).addScaledVector(ee, Math.sin(H1 * RAD)), la = new THREE.Vector3().copy(hh).cross(nn).normalize();
const v3 = (v: THREE.Vector3) => `vec3(${v.toArray().map((x) => x.toFixed(5)).join(', ')})`;
/** Away from the Sun; up; to the side. */
const EJE = `const vec3 AF = ${v3(nn)}, AR = ${v3(hh)}, AL = ${v3(la)};`;
const GIG = 28;
const RUTA = /* glsl */ `
  uniform float uTs, uSolA, uSeca, uVap, uAire, uCoA, uBrA, uRg, uRomp, uNe, uNeA, uEn, uQue; uniform vec4 uC, uMe, uVe, uTi; ${EJE}
  vec3 ruta(float q) {
    if (uTs >= ${GIG.toFixed(1)}) { float s = q - ${GIG.toFixed(1)}; return vec3(-6.0 + 2.6 * sin(s * 0.26), 23.5 + 0.17 * s + 1.6 * sin(s * 0.37 + 1.0), 112.0 + 0.55 * s) + vec3(-0.9, 0.35, 0.0) * max(-s, 0.0); }
    float a = q * 0.85, sa = max(q - 18.0, 0.0), r = 1.03 + 0.05 * ss(16.0, 18.5, q); vec3 en = (-AF * cos(a * 0.35) * 0.35 + AL * cos(a) + AR * sin(a)); en = normalize(en) * r; vec3 ido = AF * (0.6 + 0.62 * sa + 0.05 * sa * sa) + (AL * cos(q * 0.9) + AR * sin(q * 0.9)) * (0.75 + 0.05 * sa); return mix(en, ido, ss(17.6, 21.0, q)); }
  float suelto(float q) { return 0.05; }
`;
const ruta = (q: number, t: number, o: THREE.Vector3) => {
  if (t >= GIG) { const s = q - GIG; return o.set(-6 + 2.6 * Math.sin(s * 0.26) - 0.9 * Math.max(-s, 0), 23.5 + 0.17 * s + 1.6 * Math.sin(s * 0.37 + 1) + 0.35 * Math.max(-s, 0), 112 + 0.55 * s); }
  const a = q * 0.85, sa = Math.max(q - 18, 0), r = 1.03 + 0.05 * ss(16, 18.5, q), k = ss(17.6, 21, q);
  o.set(0, 0, 0).addScaledVector(nn, -Math.cos(a * 0.35) * 0.35).addScaledVector(la, Math.cos(a)).addScaledVector(hh, Math.sin(a)).normalize().multiplyScalar(r);
  return o.multiplyScalar(1 - k).addScaledVector(nn, k * (0.6 + 0.62 * sa + 0.05 * sa * sa)).addScaledVector(la, k * Math.cos(q * 0.9) * (0.75 + 0.05 * sa)).addScaledVector(hh, k * Math.sin(q * 0.9) * (0.75 + 0.05 * sa));
};
/** Seen from a little over the Earth's road: from where, to where; the lens and the roll. */
function mirador(t: number, p: THREE.Vector3, q: THREE.Vector3): [number, number] {
  const s = t - GIG, gr = ss(30, 41, t), lj = ss(46, 58, t); p.set(2 + 6 * Math.sin(s * 0.05), mix(17, 31, gr) + 8 * lj, 131 - 3 * gr + 34 * lj); q.set(mix(-2, 5, gr), mix(3, 46, gr) * (1 - 0.9 * ss(45, 50, t)), 0);
  return [mix(50, 60, ss(32, 44, t)) + 8 * ss(47, 54, t), 0.05 * Math.sin(s * 0.13) + 0.10 * lj];
}
/** Its sky (at no distance: only directions), which the next act still sees. */
export const CIELO = `void cielo0(int id, out vec3 n, out vec3 c, out float s, out float a) { vec4 h = h4(id + 14301), g = h4(id + 104301); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; n = vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz); float m = pow(g.x, 7.0); c = mix(vec3(0.70, 0.82, 1.0), vec3(1.0, 0.76, 0.52), g.y * g.y); s = 4.3 + 21.0 * m; a = 0.10 + 1.4 * m; }`;
/** Its last picture: how the camera was turned, the lens, and which way your proton was (in the camera's own axes) and how far. */
export function ultimaVista() {
  const k = new THREE.PerspectiveCamera(), a = new THREE.Vector3(), b = new THREE.Vector3(), h = new THREE.Vector3(), [fov, giro] = mirador(62, a, b);
  k.position.copy(a); k.lookAt(b); k.rotateZ(giro); ruta(62, 62, h); h.sub(a); const lejos = h.length();
  return { giro: k.quaternion.clone(), fov, azul: h.normalize().applyQuaternion(k.quaternion.clone().invert()), lejos };
}
let todas: Pieza[] = [], sol: ReturnType<typeof telon>, seca: ReturnType<typeof telon>, ms: ReturnType<typeof medio>, giga: ReturnType<typeof telon>, mg: ReturnType<typeof medio>, neb: ReturnType<typeof telon>, mn: ReturnType<typeof medio>, tierra: ReturnType<typeof crearTierra>, cie: ReturnType<typeof crearCielo>, est: Pieza, polvo: Pieza, brasa: Pieza, azul: Pieza;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3(), up = new THREE.Vector3();
//               t   how far (log) round  up    look: along the tail   lens
const OJO = pista([[0, lg(2.9), 0, 0, 0, 50], [3.4, lg(74), 0.05, 0.02, 0, 48], [8, lg(100), 0.36, 0.05, 0, 46], [11.5, lg(46), 1.10, 0.16, 0, 48], [15, lg(3.6), 2.02, 0.20, 0.3, 52], [20, lg(3.9), 1.92, 0.26, 1.2, 56], [24, lg(6.6), 1.76, 0.30, 2.6, 58], [28, lg(26), 1.60, 0.34, 6, 56]]);
/** The Sun's size, in millionths... of nothing: 100 is where the Earth goes round. */
const GRANDE = pista([[28, 0.5], [31, 2.2], [33.5, 14], [36, 39], [39.5, 72], [43.5, 97], [46, 99], [48.5, 104]]);
const NEBU = pista([[46, 104], [49, 150], [53, 300], [58, 560], [62, 820]]);

export const solmuere: Acto = {
  id: 'solmuere', dura: 62,
  voces: [[1, 10.4, 'El Sol se apaga', 'Al Sol le queda la mitad de su vida.'], [13, 26.4, 'La Tierra pierde sus océanos', 'El Sol brilla cada vez más y el agua de la Tierra se evapora. Tu protón se va con ella.'], [30, 45, 'Gigante roja', 'El Sol se hincha y se traga a Mercurio y a Venus. Quizá también a la Tierra.'], [48.4, 60.6, 'Nebulosa planetaria', 'Suelta sus capas en una nube de colores. Queda un rescoldo del tamaño de la Tierra.']],
  eras: [[0, 'El Sol se apaga', 'V', 'T'], [12, 'La Tierra pierde sus océanos', 'V', 'T'], [28, 'Gigante roja', 'V', 'T'], [46, 'Nebulosa planetaria', 'V', 'T']],
  hora: (t) => [3, pista([[0, 8.39], [12, 8.85], [20, 9.05], [28, 9.55], [36, 9.875], [46, 9.89], [62, 9.892]])(t)[0]],
  escena: (t) => (t < 12 ? 'El Sol se apaga' : t < 28 ? 'La Tierra pierde sus océanos' : t < 46 ? 'Gigante roja' : 'Nebulosa planetaria'),
  async crear(c) {
    const b = `${RAIZ}texturas/`, [dia, nubes] = await Promise.all([cargar(`${b}2k_earth_daymap.jpg`, true), cargar(`${b}2k_earth_clouds.jpg`, false)]);
    est = puntos(Math.floor(5200 * c.q), `${RUTA}${CIELO} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec3 n; cielo0(id, n, c, s, a); p = uCam + n * 5000.0; a *= uEn; }`, uS, 8);
    sol = telon(`${VOL}${SOLV}${RUTA} vec4 cielo(vec3 d, vec2 uv) { vec4 s = solv(d, uC.xyz, uC.w, 5.8, 0.66 * uSolA, 1.5, uTs * 1.4 + uT * 0.15, vec3(1.0, 0.80, 0.52)); return vec4(s.rgb, s.a * ss(0.0, 0.3, uSolA)); }`, uS);
    // The Earth that dries, and what it loses.
    seca = telon(`${VOL}${RUTA} uniform sampler2D uMapa, uNubes;
      vec2 uvT(vec3 n) { float la = asin(clamp(n.y, -1.0, 1.0)), lo = atan(-n.z, n.x), g = degrees(lo), m = 50.0 * ss(-180.0, -80.0, g) * (1.0 - ss(-30.0, 25.0, g)); float a = lo - radians(m), b = la; a += 0.16 * sin(la * 1.6 + lo + 1.3) * cos(lo * 2.0 - la * 1.1); b = clamp(b + 0.13 * cos(la * 1.3 - lo * 2.0 + 0.8) * cos(la), -1.55, 1.55); return vec2(a / 6.2831853 + 0.5, 0.5 + b / 3.14159265); }
      vec4 cielo(vec3 d, vec2 uv) {
        float ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)), b = dot(uCam, d), c = dot(uCam, uCam) - 1.0, h = b * b - c, tT = 1e6; vec3 col = vec3(0.0), LZ = -AF; float al = 0.0;
        if (b < 0.0) { float r = sqrt(max(1.0 - h, 0.0)), alt = r - 1.0; vec3 m = normalize(uCam - d * b); float l = ss(-0.25, 0.5, dot(m, LZ));
          if (h < 0.0) col += (mix(vec3(0.16, 0.42, 1.0), vec3(0.90, 0.95, 1.0), uVap) * (exp(-alt / 0.022) * 0.75 + exp(-alt / 0.09) * 0.16 * uVap) + vec3(0.75, 0.88, 1.0) * exp(-alt / 0.005) * 0.3) * l * uAire;
          float bo = clamp(0.5 - alt / max(-b / uFocal * 1.5, 1e-6), 0.0, 1.0);
          if (bo > 0.0) { tT = h > 0.0 ? -b - sqrt(h) : -b; vec3 n = normalize(uCam + d * tT); float mu = max(dot(n, -d), 0.0), li = ss(-0.06, 0.55, dot(n, LZ)), lod = max(0.0, log2(tT / uFocal / max(mu, 0.2) / (6.2831853 / 2048.0))); vec2 v = uvT(n); vec3 ma = textureLod(uMapa, v, lod).rgb; vec3 bl = textureLod(uMapa, v, max(lod, 4.0)).rgb; float ag = ss(0.004, 0.05, ma.b - ma.r) * ss(0.22, 0.10, ma.r), an = ss(0.004, 0.06, bl.b - bl.r) * ss(0.22, 0.08, bl.r); vec4 r1 = vo(n * 0.8), r2 = vo(n * 2.9 + 0.1 * r1.r), r3 = vo(n * 8.0);
            float hondo = 0.45 * an + 0.75 * (r1.r - 0.2) + 0.25 * (r2.r - 0.5), mar = ag * ss(uSeca * 1.5 - 0.12, uSeca * 1.5 + 0.02, hondo + 0.02); vec3 sal = mix(vec3(0.44, 0.38, 0.31), vec3(0.80, 0.76, 0.70), clamp(r2.b * 0.8 + r3.a * 0.5 - 0.15, 0.0, 1.0)) * (1.0 - 0.55 * ss(0.55, 0.85, r3.g)) * (1.0 - 0.45 * ss(0.5, 0.8, r2.g)), roca = mix(vec3(0.10, 0.060, 0.040), vec3(0.34, 0.205, 0.125), clamp(r1.b * 0.7 + r2.b * 0.5 + (r3.b - 0.4) * 0.7, 0.0, 1.0));
            vec3 suelo = mix(mix(ma, roca, ss(0.05, 0.55, uSeca)), sal, ag * (1.0 - ss(0.75, 1.15, uSeca))); suelo = mix(suelo, roca, ag * ss(0.80, 1.2, uSeca)); vec3 az = mix(vec3(0.010, 0.030, 0.085), vec3(0.03, 0.10, 0.13), uSeca); vec3 alb = mix(suelo, az, mar);
            vec3 y = n + 0.05 * (vec3(r1.r, r1.b, r1.a) - 0.4); float nu = nubes(vec3(y.x, y.y * 1.8, y.z) * 0.62 + vec3(uTs * 0.012, 0.0, 0.0)), n2 = nubes(y * 1.9 - vec3(uTs * 0.02, 0.0, 0.0)), nb = max(ss(0.66, 0.86, textureLod(uNubes, v, 3.0).r + 0.3 * nu) * 0.7 * (1.0 - uSeca), ss(0.74 - 0.66 * uVap, 0.92 - 0.55 * uVap, nu * 0.75 + n2 * 0.35)); vec3 cl = vec3(0.74, 0.77, 0.82) * (0.10 + 1.15 * n2 * n2 + 0.35 * nu); alb = mix(alb, cl, nb * 0.95);
            vec3 s = alb * (li * 1.05 + 0.004); s += vec3(1.0, 0.86, 0.66) * mar * (1.0 - nb) * pow(max(dot(reflect(d, n), LZ), 0.0), 50.0) * 1.0; s = mix(s, vec3(0.30, 0.52, 1.0) * li * 0.6, (0.06 + 0.7 * pow(1.0 - mu, 3.0)) * uAire * (1.0 - 0.6 * uVap)); s += vec3(0.75, 0.86, 1.0) * pow(1.0 - mu, 3.0) * li * 0.22 * uVap; col = mix(col, s, bo); al = bo; } }
        // The tail.
        if (uCoA > 0.0) { vec3 o = uCam; float t = 0.15 + 0.3 * ru, tr = 1.0; vec3 L = vec3(0.0); for (int i = 0; i < ${c.movil ? 30 : 42}; i++) { float ds = 0.10 + t * 0.085; if (t > tT || t > 90.0) break; vec3 x = o + d * t; float X = dot(x, AF), ye = dot(x, AR), ze = dot(x, AL); if (X > -2.6) { float X0 = max(X + 0.3, 0.0), an = 1.02 + 0.17 * X0; vec2 y = vec2(ye, ze); y += 0.30 * (vec2(vo(vec3(X * 0.09 - uTs * 0.05, y * 0.12)).r, vo(vec3(X * 0.09 - uTs * 0.05, y * 0.12) + 0.5).r) - 0.5) * X0 * 0.5; float ro = length(y) / an, R = length(x); if (ro < 1.7) { float fi = hebra(vec3(X * 0.045 - uTs * 0.085, y / an * 0.42)), n = vo(vec3(X * 0.16 - uTs * 0.22, y / an * 0.9)).r; float D = (0.18 + 2.6 * ss(0.30, 0.72, fi) * (0.3 + n)) * exp(-ro * ro * 2.2) * ss(-1.2, 0.2, X) * exp(-X0 * 0.040) / (1.0 + 0.16 * X0); D += 0.5 * exp(-(R - 1.0) * 9.0) * n; D *= uCoA * ss(1.0, 1.02, R); float k = 1.0 - exp(-D * ds * 0.85), so = 1.0 - ss(1.02, 0.86, length(vec2(ye, ze))) * ss(0.0, 0.6, X) * exp(-max(X, 0.0) * 0.25); L += tr * k * mix(vec3(0.80, 0.90, 1.0), vec3(0.42, 0.62, 1.0), ss(0.0, 12.0, X0)) * (0.10 + 0.75 * so) * 0.62; tr *= 1.0 - 0.7 * k; } } t += ds * (0.8 + 0.4 * ru); } col = col * tr + L; al = 1.0 - (1.0 - al) * tr; }
        return vec4(col, al); }`, { uMapa: { value: dia }, uNubes: { value: nubes }, ...uS });
    ms = medio(c.e, c.movil ? 1.9 : 1.5, [seca.mesh]);
    // The wall.
    const PLA = `float bola(vec3 d, vec4 e) { vec3 o = uCam - e.xyz; float b = dot(o, d), h = b * b - dot(o, o) + e.w * e.w; return e.w > 0.0 && h > 0.0 && b < 0.0 ? -b - sqrt(h) : -1.0; }`;
    giga = telon(`${VOL}${RUTA}${PLA}
      vec3 piel(vec3 p, float mu, float hueco, out float I) { vec3 q = p * 1.15; vec4 a = vo(q * 0.62 + vec3(0.0, uTs * 0.0045, 0.0)), b = vo(GI * q * 1.6 + 0.16 * a.r + vec3(uTs * 0.011, 0.0, 0.0)), e = vo(q * 4.4 + 0.12 * b.g - vec3(0.0, uTs * 0.030, 0.0)), g = vo(GI * q * 11.0 + vec3(uTs * 0.05)); float ce = ss(0.22, 0.72, a.b * 0.42 + b.b * 0.40 + (e.b - 0.35) * 0.34), li = ss(0.30, 0.78, b.g * 0.55 + e.g * 0.5); I = ce * ce * 0.9 + 0.20 * li + 0.22 * (g.b - 0.35) * ce + 0.05; I *= mix(0.42, 1.0, pow(mu, 0.75)); vec3 c = mix(vec3(0.60, 0.030, 0.006), vec3(1.0, 0.20, 0.030), ss(0.05, 0.60, I)); c = mix(c, vec3(1.0, 0.50, 0.17), ss(0.60, 1.35, I)); return c * (0.045 + 0.92 * I * I + 0.25 * I) + vec3(0.95, 0.19, 0.035) * 0.34 * pow(1.0 - mu, 3.0); }
      vec4 cielo(vec3 d, vec2 uv) {
        vec3 col = vec3(0.0); float al = 0.0, ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)), b = dot(uCam, d), D2 = dot(uCam, uCam), R = uRg, h = b * b - D2 + R * R, r = sqrt(max(D2 - b * b, 0.0)), chico = ss(9.0, 1.5, R); float px = sqrt(D2) / uFocal, bo = b < 0.0 ? clamp(0.5 - (r - R) / max(px * 1.6, 1e-6), 0.0, 1.0) : 0.0, tS = bo > 0.0 ? -b - sqrt(max(h, 0.0)) : 1e6, I;
        // (Its own air, thick and torn, around it.)
        float Ra = R * 1.55, ha = b * b - D2 + Ra * Ra; if (ha > 0.0 && b < 0.0 || D2 < Ra * Ra) { float t0 = max(-b - sqrt(max(ha, 0.0)), 0.0), t1 = min(tS, -b + sqrt(max(ha, 0.0))), dt = (t1 - t0) / 26.0; vec3 L = vec3(0.0); float tr = 1.0; for (int i = 0; i < 26; i++) { vec3 x = (uCam + d * (t0 + (float(i) + ru) * dt)) / R; float al = length(x) - 1.0; if (al < 0.0 || al > 0.55) continue; vec3 y = x * (1.0 - 0.55 * al); float f = hebra(y * 1.05 + vec3(0.0, uTs * 0.006, 0.0) - 0.4 * al), n = vo(y * 0.62 - vec3(uTs * 0.004)).r; float D = (exp(-al * 15.0) * 0.9 + exp(-al * 5.0) * 1.7 * ss(0.36, 0.74, f) * ss(0.36, 0.66, n)); L += tr * D * mix(vec3(1.0, 0.24, 0.045), vec3(0.75, 0.07, 0.015), ss(0.0, 0.35, al)) * dt / R * 1.7; tr *= exp(-D * dt / R * 1.1); } col += L * (1.0 - chico); }
        col += vec3(1.0, 0.72, 0.42) * chico * (0.30 * R * R / (r * r + 0.3 * R * R) * 0.35 + 0.05 * exp(-r * 0.10));
        if (bo > 0.0) { vec3 p = (uCam + d * tS) / R; float mu = max(dot(p, -d), 0.0); vec3 s = mix(piel(p, mu, 0.0, I), vec3(1.0, 0.86, 0.62) * 1.9, chico);
          // Where a planet has gone in, the wound it leaves.
          if (uMe.w < 0.0) { float a = distance(p, uMe.xyz), y = -uMe.w; s += vec3(1.0, 0.62, 0.26) * exp(-a * a * 260.0 / (0.3 + y)) * 1.5 * exp(-y * 0.8); } if (uVe.w < 0.0) { float a = distance(p, uVe.xyz), y = -uVe.w; s += vec3(1.0, 0.62, 0.26) * exp(-a * a * 200.0 / (0.3 + y)) * 1.8 * exp(-y * 0.7); }
          float hu = 1.0; if (uRomp > 0.0) { float f = nubes(p * 0.75 + 0.2), g = hebra(p * 1.1); hu = 1.0 - ss(1.10 - 1.25 * uRomp, 1.24 - 1.1 * uRomp, 1.0 - (f * 0.75 + g * 0.35)); hu = clamp(hu, 0.0, 1.0) * (1.0 - ss(0.75, 1.0, uRomp)); s += vec3(1.0, 0.40, 0.14) * 1.2 * hu * (1.0 - hu) * 2.0; } col = mix(col, s, bo * hu); al = bo * hu; }
        // The planets: dark, burnt by one side.
        for (int k = 0; k < 3; k++) { vec4 e = k == 0 ? uMe : k == 1 ? uVe : uTi; if (e.w <= 0.0) continue; float t = bola(d, e); vec3 o = uCam - e.xyz; float bb = -dot(o, d), rr = sqrt(max(dot(o, o) - bb * bb, 0.0)) / e.w; float cal = ss(R * 1.9, R * 1.02, length(e.xyz)); if (bb > 0.0 && bb < tS) col += vec3(1.0, 0.44, 0.13) * cal * (0.22 * exp(-max(rr - 1.0, 0.0) * 1.8)) * (1.0 - al * 0.5); if (t > 0.0 && t < tS) { vec3 n = normalize(uCam + d * t - e.xyz), L = normalize(-e.xyz); float l = ss(-0.25, 0.9, dot(n, L)); vec4 g = vo(n * 0.8 + float(k) * 0.3), g2 = vo(n * 2.6 + float(k) * 0.3); vec3 roca = mix(vec3(0.035, 0.024, 0.020), vec3(0.14, 0.085, 0.060), g.r * 0.6 + g2.b * 0.6); col = roca * l * mix(vec3(1.4, 1.2, 1.0), vec3(3.2, 1.0, 0.35), ss(4.0, 40.0, R)) + vec3(1.0, 0.20, 0.03) * cal * l * l * (0.20 + 0.9 * ss(0.5, 0.85, g2.g + 0.3 * g.g)); al = 1.0; } }
        return vec4(col, al); }`, uS);
    mg = medio(c.e, c.movil ? 1.7 : 1.3, [giga.mesh]);
    // The veils.
    neb = telon(`${VOL}${RUTA} vec4 cielo(vec3 d, vec2 uv) { float R = uNe, Rm = 1.5 * R, b = dot(uCam, d), D2 = dot(uCam, uCam), h = b * b - D2 + Rm * Rm; if (h <= 0.0) return vec4(0.0); float t0 = max(-b - sqrt(h), 0.0), t1 = -b + sqrt(h); if (t1 <= 0.0) return vec4(0.0); const float N = ${c.movil ? '34.0' : '46.0'}; float ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)), dt = (t1 - t0) / N; vec3 L = vec3(0.0); float tr = 1.0;
      const vec3 E = vec3(0.42, 0.78, 0.46); for (float i = 0.0; i < N; i++) { float t = t0 + (i + ru) * dt; vec3 x = (uCam + d * t) / R; float r = length(x); if (r < 0.06) continue; vec4 g = vo(x * 0.33 + 0.10), g2 = vo(GI * x * 0.75 + 0.2 * g.r); float ax = abs(dot(x, E)) / r, f = r / (0.62 + 0.42 * ax * ax + 0.55 * (g.r - 0.5) + 0.22 * (g2.r - 0.5)); float he = hebra(x * 0.95 + 0.06 * g2.r), fi = ss(0.30, 0.74, he), n = nubes(x * 0.8 + 0.3);
        float ve = exp(-pow((f - 0.62) / 0.13, 2.0)), ro = exp(-pow((f - 1.02) / 0.11, 2.0)), az = exp(-pow((f - 0.34) / 0.16, 2.0)), ex = exp(-pow((f - 1.36) / 0.16, 2.0)); float ce = ss(0.0, 0.10, t / R);
        vec3 q = vec3(0.07, 0.85, 0.56) * ve * (0.10 + 1.7 * fi * n) + vec3(1.0, 0.15, 0.10) * ro * (0.06 + 2.3 * fi * fi * (0.3 + n)) + vec3(0.16, 0.36, 1.0) * az * (0.14 + 0.9 * n * n) + vec3(0.95, 0.26, 0.20) * ex * 0.55 * fi * n; float po = (ro + 0.5 * ve) * ss(0.62, 0.90, vo(x * 1.7 + 0.4).g) * 5.0; q *= ce; L += tr * q * dt / R; tr *= exp(-po * dt / R * ce); }
      return vec4(L * uNeA, (1.0 - tr) * min(uNeA, 1.0)); }`, uS);
    mn = medio(c.e, c.movil ? 2.2 : 1.9, [neb.mesh]);
    polvo = puntos(Math.floor(26000 * c.q), `${VOL}${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 52301), g = h4(id + 152301); float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832, r = 0.32 + 0.75 * pow(h.z, 0.7); vec3 y = vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz) * r; vec4 v = vo(y * 0.95); p = y * uNe; float d = distance(p, uCam) / uNe; c = r > 0.8 ? vec3(1.0, 0.42, 0.30) : r > 0.5 ? vec3(0.45, 1.0, 0.78) : vec3(0.55, 0.72, 1.0); s = uNe * (0.0007 + 0.0011 * pow(g.x, 6.0)); a = uNeA * 0.34 * ss(0.30, 0.70, v.g) * (0.2 + g.y) * ss(0.02, 0.2, d); }`, uS, 5);
    brasa = puntos(3, `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = vec3(0.0); float z = length(uCam); c = id == 0 ? vec3(0.90, 0.95, 1.0) : vec3(0.50, 0.66, 1.0); s = z * (id == 0 ? 0.0050 : id == 1 ? 0.018 : 0.070); a = uBrA * (id == 0 ? 9.0 : id == 1 ? 1.0 : 0.13); }`, uS, 260);
    azul = crearAzul(RUTA, H, uS, 340, 8, 1.3);
    tierra = crearTierra(dia, nubes); cie = crearCielo(Math.floor(2600 * c.q), c.movil ? 24 : 32);
    return (todas = [est, cie.arcos, { mesh: sol.mesh, mirar: (k) => sol.mirar(k) }, { mesh: tierra.mesh, mirar: (k) => tierra.mirar(k) }, { mesh: ms.mesh, antes: ms.antes, soltar() { ms.soltar(); dia.dispose(); nubes.dispose(); }, mirar: (k) => seca.mirar(k) }, { mesh: mg.mesh, antes: mg.antes, soltar: mg.soltar, mirar: (k) => giga.mirar(k) }, { mesh: mn.mesh, antes: mn.antes, soltar: mn.soltar, mirar: (k) => neb.mirar(k) }, polvo, { ...brasa, fija: true }, azul]);
  },
  cuadro(t, amb, c) {
    S.uTs.value = t; S.uEn.value = ss(0.6, 3, t);
    ruta(t, t, h);
    if (t < GIG) {
      const [ld, ph, el, mi, fov] = OJO(t), D = Math.exp(ld);
      p.set(0, 0, 0).addScaledVector(nn, Math.cos(ph) * Math.cos(el)).addScaledVector(la, Math.sin(ph) * Math.cos(el)).addScaledVector(hh, Math.sin(el)).multiplyScalar(D);
      q.set(0, 0, 0).addScaledVector(nn, mi); const cru = ss(2.4, 5, t) * (1 - ss(7.2, 10.4, t)); q.addScaledVector(la, 34 * cru * (0.55 - 1.0 * ss(2.4, 11.5, t))).addScaledVector(hh, 9 * cru);
      c.camara(p, q, fov, 0.0, up.copy(hh), 1.35);
      const cS = 520; w.copy(nn).multiplyScalar(-cS); S.uC.value.set(w.x, w.y, w.z, mix(205, 150, ss(9, 15, t))); S.uSolA.value = ss(0.3, 2.6, t) * (1 - 0.25 * ss(12, 16, t)) * (1 + 0.5 * ss(17, 24, t));
      // The picture of «Ahora», until the shutter is quick again.
      const an = 1 - ss(0, 2.2, t); G.uW.value = 1; G.uAnual.value = 1; G.uGiro.value = (amb * 0.03 % 1) * 6.2832; G.uHielo.value = 0; G.uDeriva.value = 1; G.uTA.value = 1 - 0.93 * ss(0.2, 2.6, t); G.uCA.value = an; G.uW.value = 1;
      S.uVap.value = 0.92 * ss(12.8, 17, t) * (1 - ss(19, 22.4, t)); S.uSeca.value = mix(0.8 * ss(14.5, 21, t), 1.25, ss(23, 27, t)); S.uAire.value = 1 - 0.8 * ss(20, 26, t); S.uCoA.value = ss(14.2, 18.5, t) * (1 - 0.6 * ss(23, 28, t));
      H.uHiT.value = t; H.uHiL.value = mix(3, 8, ss(18, 24, t)); const de = p.distanceTo(h); H.uHiR.value = Math.min(de, 8) * 0.045; H.uHiV.value = 5; H.uHiG.value = Math.min(de, 8) * 0.13; H.uHiF.value = 0; H.uHiQ.value = 0.12;
      let vis = 1; { const L = de; w.copy(h).sub(p).divideScalar(L); const b = p.dot(w), hq = b * b - p.lengthSq() + 0.99; if (hq > 0 && b < 0 && L > -b) vis = 0; }
      const az = ss(13, 16, t) * (1 - ss(26, 28, t)); H.uHiA.value = 0.7 * ss(17.5, 20, t) * (1 - ss(26, 28, t)); c.azul(h, az * vis, 0.75);
      const ap = ss(26.4, 28, t); c.velo(0, 0, 0);
      ver(todas, [est, an > 0.002 && cie.arcos, todas[2], t < 12 && todas[3], t >= 12 && todas[4], H.uHiA.value > 0.003 && azul]);
      return { expo: 1.1 * (1 - ap), bloom: 0.40, radio: 0.7, umbral: 0.2, vineta: 0.4, sombra: 0.3 };
    }
    const R = GRANDE(t)[0], s = t - GIG; S.uRg.value = R; S.uRomp.value = ss(45.4, 49.4, t);
    const orb = (r: number, w0: number, a0: number, ra: number, u: { value: THREE.Vector4 }, traga: number) => {
      const y = t - traga, a = a0 + w0 * Math.min(s, traga - GIG) + (y > -2.5 ? 0.02 * (y + 2.5) ** 2 : 0), rr = r; q.set(Math.sin(a) * rr, 0, Math.cos(a) * rr);
      if (y > 0) { q.normalize(); u.value.set(q.x, q.y, q.z, -Math.max(y, 0.001)); } else u.value.set(q.x, q.y, q.z, ra);
    };
    orb(39, 0.10, -1.05, 0.95, S.uMe, 36.0); orb(72, 0.060, 0.02, 1.7, S.uVe, 39.5); orb(101.5, 0.010, 0.085, 1.9, S.uTi, 99);
    if (t > 45.4) S.uTi.value.w = Math.max(0.0001, 1.9 * (1 - ss(46.5, 48, t)));
    S.uNe.value = NEBU(t)[0]; S.uNeA.value = ss(46.2, 49.5, t) * (1 - ss(57, 61.6, t)) * 1.0;
    const [fo, gi] = mirador(t, p, q); c.camara(p, q, fo, gi, undefined, 1.3);
    const de = p.distanceTo(h); H.uHiT.value = t; H.uHiL.value = Math.min(9, 1 + s); H.uHiR.value = Math.min(de, 16) * 0.045; H.uHiV.value = 5; H.uHiG.value = Math.min(de, 16) * 0.13; H.uHiF.value = 0; H.uHiQ.value = 0.12; H.uHiA.value = 0.62 * ss(28.6, 31, t) * (1 - ss(59.6, 61.8, t));
    c.azul(h, ss(28.4, 30, t), 0.7);
    // The ember: as big as the Earth, white.
    const br = ss(46.8, 50, t) * (1 - ss(59, 61.6, t)); S.uBrA.value = br;
    ver(todas, [est, t < 49.6 && todas[5], S.uNeA.value > 0.002 && todas[6], S.uNeA.value > 0.002 && polvo, br > 0.001 && todas[8], H.uHiA.value > 0.003 && azul]);
    return { expo: 1.1 * ss(28, 29.4, t), bloom: 0.42, radio: 0.7, umbral: 0.2, vineta: 0.42, sombra: 0.35 };
  },
};
