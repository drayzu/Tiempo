import * as THREE from 'three';
import { crearAzul, hiloAzul, hilos, medio, mix, pista, puntos, ss, telon, u1, u3, VOL, VOLU, type Uni } from '../luz';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * A quasar (GUION 29–31). A unit is the hole's horizon. One whirl of gas from the galaxy to the edge,
 * the same at every size; the light of its last turns, bent by the hole; what falls, that from here
 * never finishes falling; and the jet that throws you out.
 */
const Q = { uTq: u1(), uGal: u1(), uLejos: u1(), uDi: u1(1), uCai: u1(), uJet: u1(), uJv: u1(), uJy: u1(1), uEsq: u1(), uMeta: u1(), uCab: u3() };
const uQ = { ...Q, ...VOLU } as unknown as Uni, H = hiloAzul();
const SALE = 38.5;
const RUTA = /* glsl */ `
  uniform float uTq, uGal, uLejos, uDi, uCai, uJet, uJv, uJy, uEsq, uMeta; uniform vec3 uCab;
  float alto(float q) { return 1.2 + 0.45 * sin(q * 0.7) + exp(0.60 * max(q - ${SALE.toFixed(1)}, 0.0)) - 1.0; }
  float fila(float y) { return 6.2 * pow(max(y, 0.5), 0.26); }
  float ancho(float y) { return 0.62 * pow(max(y, 0.5), 0.74); }
  vec3 ruta(float q) { float s = ss(${(SALE - 2).toFixed(1)}, ${(SALE + 3).toFixed(1)}, q), lr = mix(log(2600.0), log(7.2), ss(-10.0, 27.0, q)), y = alto(q), r = mix(exp(lr), ancho(y) * 0.50, s), a = -(0.12 * q + 1.9 * (log(2600.0) - lr) + 0.62 * max(q - 24.0, 0.0) - 0.18 * max(q - 40.0, 0.0)) + 0.6; return vec3(cos(a) * r, mix(0.03 * exp(lr) + 0.6, y, s), sin(a) * r); }
  float suelto(float q) { return 0.06; }
`;
const ruta = (q: number, o: THREE.Vector3) => {
  const s = ss(SALE - 2, SALE + 3, q), lr = mix(Math.log(2600), Math.log(7.2), ss(-10, 27, q)), y = 1.2 + 0.45 * Math.sin(q * 0.7) + Math.exp(0.6 * Math.max(q - SALE, 0)) - 1, r = mix(Math.exp(lr), 0.62 * Math.max(y, 0.5) ** 0.74 * 0.5, s);
  const a = -(0.12 * q + 1.9 * (Math.log(2600) - lr) + 0.62 * Math.max(q - 24, 0) - 0.18 * Math.max(q - 40, 0)) + 0.6;
  return o.set(Math.cos(a) * r, mix(0.03 * Math.exp(lr) + 0.6, y, s), Math.sin(a) * r);
};
let hoyo: ReturnType<typeof telon>, tubo: ReturnType<typeof telon>, mh: ReturnType<typeof medio>, mt: ReturnType<typeof medio>, todas: Pieza[] = [];
let gal: Pieza, remo: Pieza, punto: Pieza, cae: Pieza, trenza: Pieza, chispa: Pieza, azul: Pieza, meta: Pieza;
const p = new THREE.Vector3(), q = new THREE.Vector3(), h = new THREE.Vector3(), w = new THREE.Vector3(), arr = new THREE.Vector3();
//              t   log d  elev   azimuth  fov
const VIA = pista([[0, 9.3, 0.62, 0.2, 40], [8, 7.9, 0.50, 0.55, 44], [14, 5.6, 0.34, 1.0, 48], [19, 3.75, 0.24, 1.35, 46], [25, 3.02, 0.15, 1.7, 42], [32, 2.72, 0.105, 2.15, 42], [38, 2.62, 0.20, 2.7, 46], [42, 2.7, 0.5, 3.1, 58]]);
const LT = pista([[0, 16.2], [18, 16.42], [40, 16.45], [56, 16.6]]);

export const cuasar: Acto = {
  id: 'cuasar', dura: 56,
  voces: [[1.5, 16.6, 'Un cuásar', 'En una galaxia vecina, un agujero negro traga gas. Antes de caer, ese gas brilla más que toda su galaxia.'], [20, 37, 'El borde', 'Aquí la luz se curva. Al centro, una sombra de la que nada vuelve.'], [41.5, 54.5, 'Chorros', 'Parte del gas no cae: sale disparado, casi a la velocidad de la luz.']],
  eras: [[0, 'Un cuásar', 'III', 'O']],
  hora: (t) => [0, LT(t)[0]],
  escena: (t) => (t < 18 ? 'Un cuásar' : t < 40 ? 'El borde' : 'Chorros'),
  crear(c) {
    hoyo = telon(`${VOL}${RUTA}
      vec3 cieloE(vec3 d) { vec3 s = vec3(0.0); for (int k = 0; k < 2; k++) { vec3 x = d * (k == 0 ? 38.0 : 90.0), i = floor(x), f = x - i; vec4 h = h4(int(i.x) * 73 + int(i.y) * 9157 + int(i.z) * 70001 + k * 13 + 900000); vec3 o = 0.2 + 0.6 * h.xyz - f; float r = dot(o, o); s += (k == 0 ? 1.0 : 0.5) * step(0.72, h.w) * exp(-r * (k == 0 ? 1500.0 : 420.0)) * mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.75, 0.5), h.x) * pow(h.y, 3.0) * 5.0; } return s; }
      /** The gas: what it shines, and what it hides. The same drawing at every size. */
      vec4 gas(vec3 p, vec3 v) { float r = length(p.xz), H = r * mix(0.045, 0.13, ss(1.8, 6.0, log(r))), z = p.y / H; if (abs(z) > 2.4 || r < 2.7) return vec4(0.0);
        float lr = log(r), an = atan(p.z, p.x), om = 1.7 * pow(r / 4.0, -0.95), T = 10.0, f1 = fract(uT / T), f2 = fract(uT / T + 0.5), k = abs(2.0 * f1 - 1.0); vec2 A = an - 1.9 * lr + om * T * (vec2(f1, f2) - 0.5) + vec2(0.0, 2.3);
        float n1 = 0.0, n2 = 0.0; vec3 c1 = vec3(cos(A.x), sin(A.x), 0.0) * 0.30 + vec3(0.0, z * 0.05, lr * 0.72), c2 = vec3(cos(A.y), sin(A.y), 0.0) * 0.30 + vec3(0.0, z * 0.05, lr * 0.72); vec4 a1 = vo(c1), a2 = vo(c2), b1 = vo(GI * c1 * 2.6), b2 = vo(GI * c2 * 2.6); n1 = mix(a1.r * 0.6 + a1.g * 0.45 + (b1.r - 0.5) * 0.5 + b1.g * 0.35, a2.r * 0.6 + a2.g * 0.45 + (b2.r - 0.5) * 0.5 + b2.g * 0.35, k);
        float de = exp(-z * z * 1.3) * ss(0.30, 0.95, n1) * ss(2.7, 3.6, r) * ss(9.0, 7.6, lr);
        float be = min(sqrt(0.5 / max(r - 1.0, 0.4)), 0.68), D = sqrt(1.0 - be * be) / (1.0 - be * dot(vec3(p.z, 0.0, -p.x) / r, -v)), g = D * sqrt(max(1.0 - 1.0 / r, 0.02));
        float te = 4.7 * pow(3.6 / r, 0.50) * mix(g, 1.0, 0.45), I = pow(3.6 / r, 1.25) * pow(g, 2.7) * 0.78 + 0.050 * ss(2.4, 4.5, lr) * (0.4 + 1.6 * n1); vec3 co = lr < 4.0 ? brasa(max(te, 1.25)) : vec3(1.0, 0.36, 0.13);
        return vec4(mix(co, vec3(1.0, 0.34, 0.12), ss(2.8, 4.5, lr)) * I * (0.18 + 1.5 * n1 * n1) * de, de * mix(1.5, 0.75, ss(2.0, 4.5, lr))) / r * 3.2; }
      vec4 cielo(vec3 d, vec2 uv) { vec3 x = uCam, v = d, Lh = cross(x, v), col = vec3(0.0); float h2 = dot(Lh, Lh), al = 0.0, ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)); bool dentro = false;
        for (int i = 0; i < ${c.movil ? 120 : 170}; i++) { float r = length(x); if (r < 1.02) { dentro = true; break; } float ab = abs(x.y) / r, dt = r * mix(0.045, 0.16, ss(0.10, 0.6, ab)) * ss(0.5, 3.0, r) + 0.004; if (i == 0) dt *= ru; vec3 vn = normalize(v - 1.5 * h2 * x / pow(r, 5.0) * dt), xn = x + vn * dt; vec4 g = gas(mix(x, xn, ru), vn); if (g.a > 0.0) { float a = 1.0 - exp(-g.a * dt); col += (1.0 - al) * g.rgb * dt; al += (1.0 - al) * a; } x = xn; v = vn; if (al > 0.985 || (dot(x, v) > 0.0 && r > 60.0 && ((abs(x.y) > 0.4 * r && x.y * v.y >= 0.0) || r > 9000.0))) break; }
        if (!dentro) col += (1.0 - al) * cieloE(v) * uEsq; else al = 1.0;
        return vec4(col * uDi, al * uDi); }`, uQ);
    mh = medio(c.e, c.movil ? 2.2 : 1.9, [hoyo.mesh]);
    // Inside the jet.
    tubo = telon(`${VOL}${RUTA} vec4 cielo(vec3 d, vec2 uv) { float ru = h1(dot(uv, vec2(91.7, 37.3)) + fract(uT * 3.0)), s = 0.0, al = 0.0; vec3 col = vec3(0.0); for (int i = 0; i < 46; i++) { float dt = uJy * 0.012 * pow(1.125, float(i)); vec3 x = uCam + d * (s + dt * ru); s += dt; if (x.y < 2.0) { if (d.y < 0.0) break; continue; } float u = log(x.y), W = ancho(x.y), r = length(x.xz) / W; if (r > 2.2) continue; float S = fila(x.y), a = atan(x.z, x.x) - 0.42 * S + uT * 0.12; vec3 c = vec3(cos(a), sin(a), 0.0) * 0.30 + vec3(0.0, 0.0, 0.17 * (S - 0.86 * fila(uJy))) + r * 0.07; float n = hebra(c), m = vo(c * 0.5 + 0.2).r, b = exp(-pow((r - 0.95 - 0.5 * (m - 0.5)) / 0.26, 2.0)), nu = pow(0.5 + 0.5 * sin(0.9 * (S - 0.8 * fila(uJy))), 4.0), fin = ss(11.2, 9.6, u);
        vec3 e = (mix(vec3(0.10, 0.20, 0.95), vec3(0.62, 0.40, 1.0), ss(0.25, 0.7, n)) * (0.02 + 1.5 * n * n * n) + vec3(0.55, 0.75, 1.0) * nu * n * n * n * 1.0) * b + vec3(0.20, 0.32, 1.0) * exp(-r * r * 5.0) * 0.012; float q = dt / W; col += (1.0 - al) * e * q * fin; al += (1.0 - al) * (1.0 - exp(-b * (0.15 + n) * q * 0.9 * fin)); } return vec4(col * uJv, al * uJv * 0.6); }`, uQ);
    mt = medio(c.e, c.movil ? 2.4 : 2, [tubo.mesh]);
    // Its galaxy: young, in clumps.
    gal = puntos(Math.floor(60000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 2301), g = h4(id + 92301), k = h4((id % 31) * 7 + 5); bool gr = g.w < 0.45; float r = gr ? 900.0 + 5200.0 * pow(k.x, 0.8) : 5200.0 * pow(h.x, 0.62), an = gr ? k.y * 6.2832 : h.y * 6.2832; an += log(r) * 1.9 - uTq * 0.03; p = vec3(cos(an) * r, 0.0, sin(an) * r) + (gr ? (h4(id * 3 + 8).xyz + h4(id * 3 + 9).xyz - 1.0) * vec3(1.0, 0.45, 1.0) * 1250.0 * (0.3 + k.z) * (0.25 + h.z) : (h4(id * 3 + 8).xyz - 0.5) * vec3(260.0, 420.0, 260.0)); c = gr ? (g.x < 0.4 ? vec3(1.0, 0.30, 0.46) : vec3(0.55, 0.74, 1.0)) : mix(vec3(1.0, 0.80, 0.56), vec3(0.70, 0.82, 1.0), h.x); s = 9.0 + 34.0 * pow(g.y, 9.0); a = uGal * (0.22 + 0.8 * g.z) * (gr ? 0.55 : 0.6); }`, uQ, 9);
    // What feeds it, at every size.
    remo = puntos(Math.floor(70000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 3301), g = h4(id + 93301); float u = fract(h.x + uTq * 0.010 * (0.7 + 0.6 * g.x)), lr = mix(8.3, 1.5, u), r = exp(lr), br = floor(h.y * 3.0) * 2.0944 + (g.y - 0.5) * (g.z < 0.6 ? 0.8 : 5.0), an = br + 1.9 * lr - 0.15 * uTq; p = vec3(cos(an) * r, (h.z - 0.5) * r * 0.16, sin(an) * r); float ca = ss(4.5, 1.8, lr); c = mix(vec3(1.0, 0.36, 0.14), vec3(1.0, 0.82, 0.60), ca); s = r * 0.0042 * (0.5 + g.w); a = (0.20 + 0.25 * ca) * ss(0.0, 0.08, u) * ss(1.0, 0.9, u) * uLejos; }`, uQ, 5);
    punto = puntos(4, `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = vec3(0.0); float z = length(uCam); s = z * (id == 0 ? 0.012 : id == 1 ? 0.04 : id == 2 ? 0.14 : 0.42); c = id == 0 ? vec3(1.0) : mix(vec3(1.0, 0.90, 0.74), vec3(1.0, 0.66, 0.38), float(id) * 0.33); a = uMeta * (id == 0 ? 6.0 : id == 1 ? 1.6 : id == 2 ? 0.32 : 0.10); }`, uQ, 420);
    // They fall. Each one slower, shorter, redder; and none is seen to arrive.
    cae = hilos(Math.floor(620 * Math.max(c.q, 0.6)), 34, `${RUTA} vec3 cayo(int id, float t, out float r) { vec4 h = h4(id + 4301), g = h4(id + 94301); float s = max(t, 0.0), r0 = 6.0 + 8.0 * h.x; r = 1.0 + (r0 - 1.0) * exp(-0.030 * s * s * (0.6 + 0.8 * g.x)); float lat = (g.y - 0.5) * 1.5, an = -(h.y * 6.2832 + 2.6 * log(r0 / r)); float R = r + 1.62 * exp(-(r - 1.0) * 0.6); vec3 n = normalize(vec3(sin(h.z * 6.28) * lat, 1.0, cos(h.z * 6.28) * lat)), e1 = normalize(cross(n, vec3(0.0, 0.1, 1.0))), e2 = cross(n, e1); return (e1 * cos(an) + e2 * sin(an)) * R; }
      void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 g = h4(id + 194301), h = h4(id + 4301); float P = 24.0, fa = uTq / P + g.x, t = fract(fa) * P, r; p = cayo(id, t - 1.5 * k, r); float co = sqrt(max(1.0 - 1.0 / r, 0.0)); c = mix(vec3(1.0, 0.13, 0.03), mix(vec3(1.0, 0.72, 0.42), vec3(0.75, 0.86, 1.0), g.y), ss(0.25, 0.85, co)); s = 0.013; vec3 o = p - uCam; float L = length(o); o /= L; float b = dot(uCam, o), hh = b * b - dot(uCam, uCam) + 6.5; if (hh > 0.0 && L > -b - sqrt(hh) + 0.12) c *= 0.0; a = uCai * ss(1.5, 6.5, L) * (0.14 + 0.6 * pow(g.z, 4.0)) * mix(0.55, 1.0, co) * pow(1.0 - k, 1.2) * ss(0.0, 0.1, t / P) * ss(1.0, 0.92, t / P) * (1.0 + 1.6 * exp(-k * 14.0)); }`, uQ);
    // The jet: gas in a braid.
    trenza = hilos(Math.floor(380 * Math.max(c.q, 0.6)), 60, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 5301), g = h4(id + 95301); float v = fract(h.x + uTq * 0.085 * (0.8 + 0.4 * g.y)), u = mix(0.6, 10.6, v) - k * (0.35 + 0.8 * h.z), y = exp(u); float si = (id % 5) == 0 && uJv < 0.5 ? -1.0 : 1.0, W = ancho(y) * (0.50 + 0.62 * g.x) * (1.0 + 0.16 * sin(u * 5.0 + g.z * 6.3)), an = h.y * 6.2832 + 0.42 * fila(y) * (0.8 + 0.5 * h.w) - uTq * 0.25 + 0.5 * sin(fila(y) * 0.6 + g.w * 6.3); p = vec3(cos(an) * W, y * si, sin(an) * W); c = mix(vec3(0.22, 0.36, 1.0), vec3(0.72, 0.62, 1.0), g.z); c = mix(c, vec3(0.90, 0.95, 1.0), pow(g.w, 6.0)); s = y * 0.0016 + 0.004; a = uJet * (0.12 + 0.75 * pow(g.y, 3.0)) * sin(3.1416 * k) * ss(0.0, 0.06, v) * ss(1.0, 0.88, v); }`, uQ);
    chispa = puntos(Math.floor(26000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 6301), g = h4(id + 96301); float v = fract(h.x + uTq * 0.085 * (0.8 + 0.4 * g.y)), u = mix(0.6, 10.6, v), y = exp(u), W = ancho(y) * sqrt(h.z) * 1.25, an = h.y * 6.2832 + 2.1 * u - uTq * 0.25; p = vec3(cos(an) * W, y, sin(an) * W); c = mix(vec3(0.34, 0.48, 1.0), vec3(0.86, 0.90, 1.0), g.x); s = y * 0.0012 * (0.6 + 2.0 * pow(g.w, 6.0)); a = uJet * (0.12 + 0.5 * g.z) * ss(0.0, 0.05, v) * ss(1.0, 0.9, v); }`, uQ, 6);
    // Ahead, a quiet one: yours.
    meta = puntos(Math.floor(15000 * c.q), `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 7301), g = h4(id + 97301); bool sa = id % 6 == 0; vec4 k = h4((id / 6) % 7 + 77); float r = pow(h.x, 0.8), an = h.y * 6.2832; an = floor(h.y * 2.0) * 3.1416 + 2.4 * log(r + 0.12) + (g.x - 0.5) * 3.0 * (0.4 + r); vec3 x = vec3(cos(an) * r, (g.y - 0.5) * 0.10 * (1.5 - r), sin(an) * r); if (sa) { float R = 1.5 + 2.6 * k.x, b = k.y * 6.2832; x = vec3(cos(b) * R, (k.z - 0.5) * 2.4, sin(b) * R) + (g.xyz + h.zwx - 1.0) * 0.20; } x = giro(x, normalize(vec3(1.0, 0.1, 0.35)), 0.30); p = vec3(5.6e4, 1.0e5, 3.5e4) + x * 7000.0; c = mix(vec3(1.0, 0.82, 0.60), vec3(0.58, 0.74, 1.0), ss(0.1, 0.5, r)); s = 60.0 + 160.0 * pow(g.z, 8.0); a = uGal * 0.0 + ss(43.0, 53.0, uTq) * (0.35 + 0.8 * g.w) * mix(1.7, 0.30, sqrt(r)) * (sa ? 1.0 - ss(53.0, 55.7, uTq) : 1.0); }`, uQ, 6);
    azul = crearAzul(RUTA, H, uQ, 420, 6, 1.4);
    return (todas = [{ mesh: mh.mesh, antes: mh.antes, soltar: mh.soltar, mirar: (k) => hoyo.mirar(k) }, gal, remo, punto, meta, { mesh: mt.mesh, antes: mt.antes, soltar: mt.soltar, mirar: (k) => tubo.mirar(k) }, chispa, trenza, cae, azul]);
  },
  cuadro(t, amb, c) {
    Q.uTq.value = t; ruta(t, h); Q.uCab.value.copy(h);
    Q.uGal.value = ss(0, 5, t) * (1 - ss(12, 16, t)); Q.uLejos.value = ss(1, 6, t) * (1 - ss(22, 28, t)); Q.uMeta.value = 1 - ss(8, 15.5, t); Q.uDi.value = ss(3, 11, t) * (1 - ss(43.5, 47, t)); Q.uEsq.value = ss(14, 22, t); Q.uCai.value = ss(20, 26, t) * (1 - ss(39, 42, t));
    Q.uJet.value = 0.12 * ss(8, 20, t) + 0.55 * ss(37, 43, t); Q.uJet.value *= 1 - ss(52.5, 55.6, t); Q.uJv.value = ss(39, 43.5, t) * (1 - ss(51.5, 55.2, t));
    const k = VIA(t), D = Math.exp(k[0]); p.set(Math.cos(k[2]) * Math.cos(k[1]) * D, Math.sin(k[1]) * D, Math.sin(k[2]) * Math.cos(k[1]) * D); q.set(0, 0, 0); arr.set(0, 1, 0); let fov = k[3];
    const s = ss(37.5, 45, t);
    if (s > 0) {
      // Up, with the gas: from looking at it to looking where it goes.
      const y = 1.6 + Math.exp(0.58 * Math.max(t - SALE - 0.6, 0)) * 1.4, W = 0.62 * y ** 0.74, f = 2.9 + 0.05 * (t - 40);
      w.set(Math.cos(f) * W * 0.72, y, Math.sin(f) * W * 0.72); const m = ss(37.5, 43, t); p.lerp(w, m);
      const g = ss(38.5, 44.5, t), fx = -Math.cos(k[2]), fz = -Math.sin(k[2]);
      // (The head goes up; it never turns over.)
      const e0 = mix(-k[1], 0.80, g); w.set(fx * Math.cos(e0), Math.sin(e0), fz * Math.cos(e0)); q.copy(p).addScaledVector(w, 10); arr.set(-fx * Math.sin(e0), Math.cos(e0), -fz * Math.sin(e0));
      const z = ss(49, 55, t); if (z > 0) { w.set(5.6e4, 1e5, 3.5e4).sub(p).normalize().multiplyScalar(10).add(p); q.lerp(w, z); }
      fov = mix(fov, 62, ss(40, 45, t)); fov = mix(fov, 44, ss(49, 56, t)); Q.uJy.value = y;
    }
    c.camara(p, q, fov, 0.04 * Math.sin(t * 0.2), arr);
    const d = p.distanceTo(h);
    H.uHiT.value = t; H.uHiL.value = mix(7, 4.5, ss(36, 44, t)); H.uHiR.value = d * 0.10; H.uHiV.value = 5; H.uHiG.value = d * mix(0.16, 0.07, ss(42, 50, t)); H.uHiF.value = 0; H.uHiQ.value = 0.14; const fu = 1 - ss(53, 55.6, t); H.uHiA.value = 0.6 * ss(9, 15, t) * fu;
    c.azul(h, 0.9 * ss(9, 15, t) * fu, 0.7);
    ver(todas, [Q.uDi.value > 0.002 && todas[0], Q.uGal.value > 0.003 && gal, Q.uLejos.value > 0.003 && remo, Q.uMeta.value > 0.002 && punto, t > 43 && meta, Q.uJv.value > 0.002 && todas[5], Q.uJet.value > 0.003 && chispa, Q.uJet.value > 0.003 && trenza, Q.uCai.value > 0.003 && cae, H.uHiA.value > 0.003 && azul]);
    return { expo: 1.12, bloom: 0.42, radio: 0.7, umbral: 0.16, vineta: 0.42, sombra: 0.35 * ss(12, 18, t) };
  },
};
