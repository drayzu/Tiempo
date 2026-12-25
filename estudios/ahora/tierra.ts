import * as THREE from 'three';
import { hilos, puntos, RUIDO, telon } from '../cruce/comun';

/**
 * The Earth while time runs, seen by someone who turns with it: the ground is still and it is the
 * sky that leaves trails, as in a long exposure. The faster time goes, the longer they are; when it
 * stops, every one of them is a point. (Radius 1; longitudes to the east, north up.)
 */
export const G = {
  /** Where the Sun and the Moon are overhead (longitude, declination, radians). */
  uSol: { value: new THREE.Vector2(0, 0) },
  uLuna: { value: new THREE.Vector2(0, 0) },
  uSolD: { value: new THREE.Vector3(1, 0, 0) },
  /** The exposure: how much of a turn it lasts (0..1), and if it is longer than a year (0..1). */
  uW: { value: 0 },
  uAnual: { value: 0 },
  /** How much the sky has turned (radians). */
  uGiro: { value: 0 },
  uHielo: { value: 0 },
  /** The continents of a future nobody has seen. */
  uDeriva: { value: 0 },
  /** Years to now, and how much the cities shine. */
  uL: { value: 1 },
  uCiud: { value: 1 },
  /** The Earth's light, and the sky's. */
  uTA: { value: 1 },
  uCA: { value: 1 },
  uTu: { value: new THREE.Vector3(1, 0, 0) },
  /** Your proton along its way (0: you), and how much of its way is seen. */
  uVa: { value: 0 },
  uCola: { value: 0 },
  uAzul: { value: 0 },
  /** The light that left an early galaxy: how far along it is. */
  uRayo: { value: 0 },
  uRayoA: { value: 0 },
  /** Near you, the lights around you give way to yours. */
  uCerca: { value: 0 },
  /** What we have put in orbit: where, and how much it is seen. */
  uSat: { value: 0 },
  uSatA: { value: 0 },
};
type U3 = Record<string, THREE.IUniform>;

export const COMUN = /* glsl */ `
  uniform vec2 uSol, uLuna; uniform vec3 uSolD, uTu; uniform float uW, uAnual, uGiro, uHielo, uDeriva, uL, uCiud, uTA, uCA, uVa, uCola, uAzul, uRayo, uRayoA, uSat, uSatA, uCerca;
  vec3 dirLL(float la, float lo) { return vec3(cos(la) * cos(lo), sin(la), -cos(la) * sin(lo)); }
  /** 0 if the planet is in front of it. */
  float libre(vec3 p) { vec3 d = p - uCam; float L = length(d); d /= L; float b = dot(uCam, d), c = dot(uCam, uCam) - 0.998, h = b * b - c; if (h <= 0.0) return 1.0; float t = -b - sqrt(h); return t > 0.0 && t < L ? ss(0.004, 0.0, h) : 1.0; }
  /** The daylight on this ground, over the whole exposure. */
  float dia(vec3 n) { if (uW < 0.002) return ss(-0.10, 0.42, dot(n, uSolD)); float s = 0.0; for (int i = 0; i < 9; i++) { float k = (float(i) + 0.5) / 9.0, de = uSol.y + uAnual * 0.40 * sin(k * 25.13 + 0.7); s += ss(-0.10, 0.42, dot(n, dirLL(de, uSol.x + uW * 6.2832 * k))); } return s / 9.0; }
`;

/** The Sun and the Moon over the whole exposure: a point, an arc, a band. */
export const ASTROS = /* glsl */ `
    /** How far (radians) from a body's trail, and how much of it is left there. */
    float traza(vec3 d, vec2 q, float ancho, out float resto) {
      float lo = atan(-d.z, d.x), la = asin(clamp(d.y, -1.0, 1.0)), w = uW * 6.2832, x = mod(lo - q.x, 6.2832);
      float y = max(0.0, abs(la - q.y) - ancho), D0 = acos(clamp(dot(d, dirLL(clamp(la, q.y - ancho, q.y + ancho), q.x)), -1.0, 1.0)), D1 = acos(clamp(dot(d, dirLL(clamp(la, q.y - ancho, q.y + ancho), q.x + w)), -1.0, 1.0));
      // (Outside the arc, whichever end is nearer, without a seam between them.)
      float r1 = mix(1.0 - ss(0.0, 0.05, uW), 1.0, 1.0 / (1.0 + exp(clamp((D0 - D1) * 9.0, -20.0, 20.0)))), r0 = mix(pow(max(1.0 - x / max(w, 1e-4), 0.0), 0.8), 1.0, ss(0.8, 1.0, uW));
      bool en = x < w; resto = en ? mix(r0, r1, ss(0.0, 1.0, y / max(w, 1e-4)) * (1.0 - uAnual)) : r1; return en ? y : min(D0, D1);
    }
    vec3 astros(vec3 d) {
      float r, k, e = 1.0 / (1.0 + uW * 26.0); vec3 c = vec3(0.0);
      float D = traza(d, uSol, uAnual * 0.30, r), w = ss(0.0, 0.12, uW), nu = mix(60.0 * exp(-pow(D / 0.0085, 2.0)), 26.0 * exp(-pow(D / (0.011 + 0.13 * uAnual), 2.0)), w); e *= 1.0 - 0.965 * uAnual;
      c += r * e * (mix(vec3(1.0, 0.93, 0.82), vec3(1.0, 0.80, 0.52), w) * (nu + 1.1 * exp(-D * 70.0) + 0.16 * exp(-D * 16.0)) + vec3(1.0, 0.66, 0.36) * 0.045 * exp(-D * 4.0));
      vec3 cl = dirLL(uLuna.y, uLuna.x); D = traza(d, uLuna, uAnual * 0.40, r);
      vec3 q = (d - cl * dot(d, cl)) / 0.0135; float qq = dot(q, q), man = 0.62 + 0.55 * fb(q * 1.9 + 4.0), luz = qq < 1.0 ? ss(-0.02, 0.25, dot(normalize(q - cl * sqrt(1.0 - qq)), uSolD)) : 0.0;
      k = mix(ss(1.0, 0.86, qq) * man * (0.012 + luz), r * ss(0.014, 0.004, D), ss(0.0, 0.02, uW));
      return c + vec3(0.86, 0.90, 1.0) * k * 2.2 / (1.0 + uW * 20.0) * (1.0 - 0.93 * uAnual);
    }
`;

/** The sky's bodies and the planet, one sheet. */
export function crearTierra(mapa: THREE.Texture, nubes: THREE.Texture) {
  return telon(`${COMUN}${RUIDO}
    uniform sampler2D uMapa, uNubes;
    const float PI = 3.14159265;
    ${ASTROS}
    vec2 mapaUV(vec3 n, out float la, out float lo) {
      la = asin(clamp(n.y, -1.0, 1.0)); lo = atan(-n.z, n.x);
      // The Atlantic closes and the Americas go east; then all of it drifts a little (one of the versions).
      float g = degrees(lo), m = 50.0 * ss(-180.0, -80.0, g) * (1.0 - ss(-30.0, 25.0, g)); float a = lo - radians(m) * uDeriva, b = la;
      a += uDeriva * 0.16 * sin(la * 1.6 + lo + 1.3) * cos(lo * 2.0 - la * 1.1); b = clamp(b + uDeriva * 0.13 * cos(la * 1.3 - lo * 2.0 + 0.8) * cos(la), -1.55, 1.55);
      return vec2(a / (2.0 * PI) + 0.5, 0.5 + b / PI);
    }
    float hoja(float la, float lo, float cla, float clo, float r) { vec3 a = dirLL(la, lo), b = dirLL(radians(cla), radians(clo)); return radians(r) - acos(clamp(dot(a, b), -1.0, 1.0)); }
    vec4 cielo(vec3 d, vec2 uv) { float al = 0.0;
      vec3 col = astros(d) * uCA; float b = dot(uCam, d), c = dot(uCam, uCam) - 1.0, h = b * b - c, R = length(uCam);
      // The air, a thin blue line where it is day.
      if (b < 0.0) {
        float r = sqrt(max(1.0 - h, 0.0)), alt = r - 1.0; vec3 m = normalize(uCam - d * b); float l = dia(m), px = -b / uFocal;
        if (h < 0.0) col += (vec3(0.16, 0.42, 1.0) * exp(-alt / 0.017) * 0.95 + vec3(0.75, 0.88, 1.0) * exp(-alt / 0.004) * 0.35) * l * uTA + vec3(0.10, 0.55, 0.32) * 0.030 * exp(-pow((alt - 0.014) / 0.004, 2.0)) * (1.0 - l) * uTA;
        float borde = clamp(0.5 - alt / max(px * 1.5, 1e-6), 0.0, 1.0);
        if (borde > 0.0) {
          float t = h > 0.0 ? -b - sqrt(h) : -b; vec3 p = uCam + d * t, n = normalize(p); float la, lo; vec2 q = mapaUV(n, la, lo);
          float mu = max(dot(n, -d), 0.0), huella = t / uFocal / max(mu, 0.18), lod = max(0.0, log2(huella / (2.0 * PI / 2048.0)));
          float fino = ss(0.02, 0.003, huella), det = fb(n * 46.0), muy = ss(0.0016, 0.0004, huella), d2 = muy > 0.0 ? fb(n * 230.0) : 0.5; vec3 alb = textureLod(uMapa, q + muy * (vec2(d2, fb(n * 210.0 + 7.0)) - 0.5) * 0.0022, lod).rgb; float agua = ss(0.004, 0.05, alb.b - alb.r) * ss(0.22, 0.10, alb.r);
          alb *= mix(1.0, mix(0.55 + 0.9 * det, 0.94 + 0.12 * det, agua), fino); alb = mix(alb, vec3(0.010, 0.030, 0.085), 0.55 * agua); alb *= mix(1.0, 0.42 + 1.16 * ss(0.25, 0.75, d2), muy * (1.0 - agua) * 0.45);
          alb *= 1.0 - 0.35 * ss(0.45, 0.85, dot(alb, vec3(0.33)));
          // The ice: over Canada and Scandinavia, down from the Andes, out on the seas.
          float ru = (fb(n * 9.0) - 0.5) * 0.24 + (det - 0.5) * 0.05, f = -1.0;
          f = max(f, hoja(la, lo, 60.0, -88.0, 27.0)); f = max(f, hoja(la, lo, 57.0, -116.0, 13.0)); f = max(f, hoja(la, lo, 64.0, 22.0, 17.0)); f = max(f, hoja(la, lo, 57.0, -4.0, 7.0)); f = max(f, hoja(la, lo, 74.0, 78.0, 12.0)); f = max(f, hoja(la, lo, -49.0, -73.5, 5.0)); f = max(f, radians(1.0) * (abs(degrees(la)) - 66.0));
          float ic = ss(-0.012, 0.022, f + ru - (1.0 - uHielo) * 0.50) * ss(0.02, 0.25, uHielo); alb = mix(alb, vec3(0.50, 0.57, 0.66) * (0.72 + 0.55 * det), ic);
          // The clouds of today; in a long exposure, only where it is usually cloudy.
          float rap = ss(0.02, 0.6, uW), nu = textureLod(uNubes, vec2(q.x, q.y) + (fb(n * 7.0) - 0.5) * 0.010 * fino, max(lod, rap * 4.6)).r; nu = mix(ss(0.14, 0.86, nu * mix(1.0, 0.72 + 0.56 * mix(fb(n * 90.0), d2, 0.4 * muy), fino)), nu * 0.42, rap) * (1.0 - 0.75 * uDeriva);
          alb = mix(alb, vec3(0.60, 0.64, 0.70), nu * 0.86);
          // What nobody has seen yet is drawn in dots.
          if (uDeriva > 0.0) { vec2 g = vec2(lo * cos(floor(la * 60.0) / 60.0), la) * 60.0; vec2 cg = floor(g); vec4 hc = h4(int(cg.x + 4000.0) * 131 + int(cg.y + 4000.0) * 7919); float pt = ss(0.36, 0.16, length(fract(g) - 0.5 - (hc.xy - 0.5) * 0.42)) * (0.45 + 0.9 * hc.z); alb = mix(alb, mix(alb * 0.10, alb * 3.2, pt), uDeriva * (1.0 - agua)); }
          float l = dia(n); vec3 s = alb * (l * 0.92 + 0.0035) + alb * vec3(0.05, 0.08, 0.16) * 0.05;
          // Towards the evening, the light reddens; on the sea, the Sun's glitter.
          float tarde = l * (1.0 - l) * 4.0 * (1.0 - rap); s *= mix(vec3(1.0), vec3(1.35, 0.86, 0.62), 0.5 * tarde);
          s += vec3(1.0, 0.86, 0.66) * agua * (1.0 - nu) * (1.0 - ic) * pow(max(dot(reflect(d, n), uSolD), 0.0), 60.0) * 0.9 * (1.0 - ss(0.0, 0.3, uW));
          s = mix(s, vec3(0.22, 0.46, 1.0) * l * 0.62, 0.10 + 0.72 * pow(1.0 - mu, 3.2));
          col = mix(col, s * uTA, borde); al = borde;
        }
      }
      return vec4(col, al);
    }`, { uMapa: { value: mapa }, uNubes: { value: nubes }, ...(G as U3) });
}

/** The stars of the sky: arcs around the pole, or points. */
export function crearCielo(n: number, tramos: number) {
  const F = `${COMUN} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    vec4 h = h4(id + 3), g = h4(id + 5003); float y = 2.0 * h.x - 1.0; if (h.w > 0.72) { float v = (g.y - 0.5) * (g.z - 0.3) * 0.5; vec3 b = normalize(vec3(0.45, 0.46, 0.76)), e1 = normalize(cross(b, vec3(0.0, 1.0, 0.0))), e2 = cross(b, e1); float f = h.y * 6.2832; vec3 q = normalize(e1 * cos(f) + e2 * sin(f) + b * v); y = q.y; h.y = atan(-q.z, q.x) / 6.2832; }
    float w = uW * 6.2832 * (0.34 + 0.30 * g.x), lo = h.y * 6.2832 + uGiro + w * k; p = uCam + dirLL(asin(y), lo) * 400.0; float m = pow(g.w, 7.0);
    s = 0.42 + 0.85 * m; c = mix(vec3(1.0, 0.72, 0.50), vec3(0.62, 0.78, 1.0), ss(0.15, 0.75, g.z)); a = uCA * (0.055 + 2.6 * m) * pow(1.0 - k, 1.4) / (1.0 + uW * 1.3) * ss(0.0, 0.03, uW); }`;
  const arcos = hilos(n, tramos, F, G as U3);
  const fijas = puntos(n, `${COMUN} ${F.slice(F.indexOf('void hilo'))}
    void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { hilo(id, 0.0, p, c, s, a); vec4 g = h4(id + 5003); float m = pow(g.w, 7.0); s = 1.0 + 2.2 * m; a = uCA * (0.30 + 2.6 * m) * (1.0 - 0.55 * ss(0.0, 0.3, uW)); }`, G as U3, 8);
  return { arcos, fijas };
}

/** What we have put up there: they came last, and they are the last to stop. */
export function crearSatelites(n: number) {
  return hilos(n, 26, `${COMUN} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    vec4 h = h4(id + 71), g = h4(id + 871); float i = mix(0.5, 1.7, h.x), r = 1.055 + 0.05 * h.y, w = min(uW * 15.0, 1.0) * (1.6 + 1.6 * g.x), t = h.z * 6.2832 - uSat * (0.9 + 0.2 * g.y) + w * k;
    vec3 q = vec3(cos(t), sin(t) * sin(i), sin(t) * cos(i)); p = giro(q, vec3(0.0, 1.0, 0.0), h.w * 6.2832) * r; s = 0.0008; c = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.86, 0.66), g.z); a = uSatA * (0.035 + 1.1 * ss(0.03, 0.0, uW)) * pow(1.0 - k, 1.5) * libre(p); }`, G as U3);
}

/** The cities, each since it was lit. */
export function crearLuces(datos: Float32Array, n: number) {
  const W = 256, H = Math.ceil(n / W), d = new Float32Array(W * H * 4);
  d.set(datos.subarray(0, n * 4));
  const tx = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType);
  tx.needsUpdate = true;
  return puntos(n, `${COMUN} uniform sampler2D uLuces; void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
    vec4 q = texelFetch(uLuces, ivec2(id % 256, id / 256), 0), h = h4(id); vec3 n = dirLL(q.x, q.y); p = n * 1.0006; vec3 v = normalize(uCam - p); float mu = dot(n, v), l = dia(n);
    s = (0.0006 + 0.0013 * q.z * q.z) * (0.35 + 0.65 * ss(0.05, 0.5, distance(uCam, p))); c = mix(vec3(1.0, 0.50, 0.17), vec3(1.0, 0.84, 0.62), h.x * h.x); float on = ss(q.w * 1.15, q.w * 0.85, uL);
    a = uCiud * on * (0.35 + 2.6 * q.z) * (1.0 + 1.6 * exp(-pow((uL - q.w * 0.88) / (q.w * 0.09), 2.0))) * mix(1.0, 0.0, ss(0.02, 0.35, l) * (1.0 - 0.80 * ss(0.3, 1.0, uW))) * ss(0.02, 0.25, mu) * uTA * mix(1.0, 0.10 + 0.90 * ss(0.0005, 0.0075, distance(n, uTu)), uCerca); a *= 1.0 + 0.12 * sin(uT * (1.0 + 3.0 * h.y) + h.z * 40.0) * (1.0 - uW); }`, { uLuces: { value: tx }, ...(G as U3) }, 14);
}

/** Your proton: in the sea, in the clouds, in the rain; and where all that way ends. */
const RUTA = /* glsl */ `
  vec3 ruta(float u) {
    vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), uTu)), n = cross(uTu, e); float x = 1.05 * sin(u * 0.55) + 0.32 * sin(u * 1.7) + 0.05 * u, y = 0.62 * sin(u * 0.83) + 0.22 * (1.0 - cos(u * 1.35)) - 0.02 * u;
    vec3 p = giro(uTu, n, x); p = giro(p, e, y); float al = 0.002 + 0.040 * pow(abs(sin(u * 2.1)), 1.7) * ss(0.0, 0.5, abs(u)); return p * (1.0 + al); }
`;
export function crearProton() {
  const hilo = hilos(3, 260, `${COMUN}${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    float u = uVa + uCola * k; p = ruta(u); float f = u * 34.0 + float(id) * 2.0944, r = 0.0016 * ss(0.0, 0.15, uCola); vec3 n = normalize(p), e = normalize(cross(n, vec3(0.2, 1.0, 0.1))); p += (e * cos(f) + n * sin(f)) * r;
    s = 0.0007; c = mix(vec3(0.24, 0.50, 1.0), vec3(0.50, 0.74, 1.0), float(id) * 0.5); a = uAzul * 0.95 * pow(1.0 - k, 0.8) * libre(p) * ss(0.0, 0.02, uCola); }`, G as U3);
  const punto = puntos(2, `${COMUN}${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = ruta(uVa); float z = distance(uCam, p); c = vec3(0.34, 0.60, 1.0); s = z * (id == 0 ? 0.0062 : 0.050); a = uAzul * (id == 0 ? 5.0 : 0.30) * libre(p); if (id == 0) c = vec3(0.72, 0.86, 1.0); }`, G as U3, 90);
  // The light that set out from an early galaxy, before there was a Sun.
  const rayo = hilos(1, 60, `${COMUN} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
    vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), uTu)), n = cross(uTu, e), g = normalize(uTu * 0.36 + n * 0.80 * sign(uTu.y) + e * 0.42); float x = 1.5 * (1.0 - uRayo); p = uTu * 1.002 + g * (x + 0.26 * k); c = vec3(1.0, 0.64, 0.34); s = distance(uCam, p) * 0.0016 * (1.0 - 0.6 * k); a = uRayoA * 2.4 * pow(1.0 - k, 3.0); }`, G as U3);
  return { hilo, punto, rayo };
}

/** You. */
export const V = { uVerde: { value: new THREE.Vector4(0, 0, 0, 0) }, uTam: { value: 1 } };
export function crearTu() {
  const punto = puntos(3, `uniform vec4 uVerde; uniform float uTam; void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = uVerde.xyz; float z = distance(uCam, p), r = 0.5 + 0.5 * sin(uT * 1.25); c = id == 0 ? vec3(0.78, 1.0, 0.92) : vec3(0.16, 0.92, 0.68); s = z * uTam * (id == 0 ? 0.0060 : id == 1 ? 0.020 + 0.004 * r : 0.085 + 0.014 * r); a = uVerde.w * (id == 0 ? 3.4 : id == 1 ? 1.0 : 0.10 + 0.05 * r); }`, V as unknown as U3, 260);
  return { punto };
}
