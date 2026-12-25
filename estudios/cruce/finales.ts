import * as THREE from 'three';
import { hilos, puntos, RUIDO, telon, U } from './comun';

/** The four endings. All of them happen to the same galaxy, the one the two became. */
export const F = {
  uFin: { value: 0 },
  uTau: { value: 0 },
  uFA: { value: 1 },
  uEst: { value: 0.3 },
};
const COMUN = /* glsl */ `
  uniform int uFin; uniform float uTau, uFA, uEst;
  float suelta(float r, vec4 h) { return 9.5 - 6.5 * clamp(r / 34.0, 0.0, 1.0) + 1.2 * h.w; }
  /** A star of the big round galaxy, at this instant of this ending. */
  vec3 estrella(int id, vec4 h, vec4 g, float tau, out float r) {
    r = 0.5 + 3.6 * pow(h.x, 0.75) / (1.04 - h.x); r = min(r, 46.0 + 10.0 * h.w); float cz = 2.0 * h.y - 1.0, f = 6.2832 * h.z; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz).xzy * vec3(1.0, 0.72, 0.9);
    vec3 eje = normalize(vec3(g.x - 0.5, 0.85, g.y - 0.5)); vec3 p = giro(n * r, eje, tau * 0.9 / (1.5 + r * 0.55));
    if (uFin == 1) { float u = max(0.0, tau - suelta(r, h)); p *= exp(0.95 * u) - 0.95 * u * 0.4; }
    if (uFin == 2) { float k = ss(9.0, 25.0, tau); p *= mix(1.0, 0.10, k * k); p = giro(p, vec3(0.0, 1.0, 0.0), 2.5 * k * k); }
    return p;
  }
  vec3 color(vec4 h, vec4 g, float r, float tau, out float a) {
    float k = mix(2.6, 6.2, pow(g.z, 2.0)); a = 1.0;
    if (uFin == 0) { float muere = 4.5 + 18.0 * pow(g.w, 1.25); k = mix(k, 1.05, ss(muere - 9.0, muere - 1.0, tau)); float x = (tau - muere) * 3.0; a = mix(1.0, 0.5, ss(muere - 9.0, muere, tau)) * (1.0 - ss(muere, muere + 0.7, tau)) + 1.8 * exp(-x * x); }
    if (uFin == 1) { float u = max(0.0, tau - suelta(r, h)); k = mix(k, 11.0, ss(0.0, 2.0, u)); a *= 1.0 + 1.5 * ss(0.0, 1.5, u); }
    if (uFin == 2) { k = mix(k, 9.0, ss(8.0, 20.0, tau)); a *= 1.0 + 1.4 * ss(10.0, 20.0, tau); }
    return brasa(k);
  }
`;

export function crearFinales(nEst: number, nHil: number, nCampo: number, lento: boolean) {
  const estrellas = puntos(nEst, `${COMUN}
    void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id), g = h4(id + 200003); float r, k; p = estrella(id, h, g, uTau, r); c = color(h, g, r, uTau, k); float gorda = pow(g.x * g.y, 5.0) * 3.0;
      s = 0.045 + 0.10 * gorda; a = uFA * k * (0.30 + 1.6 * gorda) * mix(1.0, uFin == 2 ? 0.10 : 0.15, exp(-r * r / 20.0)); if (uFin == 0) { s *= 1.0 + 0.9 * ss(6.0, 16.0, uTau); a *= 1.0 + 0.5 * ss(8.0, 18.0, uTau); }
    }`, F, 16);
  const estelas = hilos(nHil, 7, `${COMUN}
    void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 h = h4(id), g = h4(id + 200003); float r, q; p = estrella(id, h, g, uTau - k * uEst * (0.6 + 0.8 * g.y), r); c = color(h, g, r, uTau, q); s = 0.03; a = uFA * q * (uFin == 1 ? 0.085 : 0.15) * pow(1.0 - k, 1.5) * mix(1.0, 0.1, exp(-r * r / 14.0));
    }`, F);
  // ---- the other galaxies
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 1, 3, 2]);
  g.instanceCount = nCampo;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  const base = puntos(1, 'void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = vec3(0.0); c = p; s = a = 0.0; }', F).pts.material as THREE.ShaderMaterial;
  const cab = base.vertexShader.slice(0, base.vertexShader.indexOf('uniform float uGana;'));
  const mc = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { ...U, ...F },
    vertexShader: `${cab}${COMUN} out vec2 vUv; out vec3 vC; out vec4 vG;
      void main() { int i = gl_InstanceID; vec4 h = h4(i + 4001), g = h4(i + 90011); float cz = 2.0 * h.x - 1.0, f = 6.2832 * h.y; vec3 n = vec3(sqrt(1.0 - cz * cz) * vec2(cos(f), sin(f)), cz); float R = 95.0 + 620.0 * pow(h.z, 0.8), T = uTau, a = 1.0, z1 = 0.0, w;
        if (uFin == 0) { float u = max(0.0, T - 1.0); R *= exp(0.017 * u * u * (0.5 + 0.0022 * R)); z1 = ss(0.0, 1.0, (R - 420.0) / 1400.0); a = 1.0 - ss(900.0, 2300.0, R); }
        if (uFin == 1) { float u = max(0.0, T - 1.0 - 2.0 * h.w); R *= exp(0.45 * u); z1 = ss(500.0, 3000.0, R) * 0.7; a = 1.0 - ss(3000.0, 9000.0, R); }
        if (uFin == 2) { float k = ss(3.0, 21.0, T); R = mix(R * 1.5, 26.0 + 0.10 * R, k * (0.5 + 0.5 * k)); z1 = mix(0.55, -1.0, ss(1.0, 11.0, T)); a = mix(0.5, 1.4, k); }
        vec3 p = n * R; float r = (3.2 + 6.5 * g.x * g.x) * (uFin == 2 ? mix(1.0, 0.8, ss(3.0, 20.0, T)) : 1.0); vec4 v = viewMatrix * vec4(p, 1.0); float z = -v.z, px = r * uFocal / max(z, 1e-3), mi = 2.4 * uH / 900.0, e = max(1.0, mi / px); a *= vivo(p, w) / (e * e);
        v.xy += position.xy * r * e; gl_Position = projectionMatrix * v; vUv = position.xy; vG = g; vec3 c = mix(vec3(0.62, 0.74, 1.0), vec3(1.0, 0.78, 0.52), g.y); c = z1 > 0.0 ? mix(c, vec3(1.0, 0.10, 0.03), z1) : mix(c, vec3(0.45, 0.66, 1.0), -z1);
        c = mix(c, vec3(0.8, 0.6, 1.0), w); vC = c * a * uFA * (1.0 + 9.0 * w) * ss(6.0, 40.0, z); if (z < 1.0) gl_Position = vec4(3.0, 3.0, 3.0, 1.0); }`,
    fragmentShader: `${cab} in vec2 vUv; in vec3 vC; in vec4 vG; out vec4 sal;
      void main() { float an = vG.z * 3.1416; vec2 q = mat2(cos(an), sin(an), -sin(an), cos(an)) * vUv; q.y /= 0.18 + 0.82 * vG.w; float r = length(q); if (r > 1.0) discard; float f = atan(q.y, q.x), br = 0.5 + 0.5 * cos(2.0 * (f + (vG.x > 0.5 ? 1.0 : -1.0) * 3.2 * log(r + 0.03)));
        float L = 1.9 * exp(-r * 19.0) + 0.55 * exp(-r * 4.6) * (0.25 + 0.95 * br * br); sal = vec4(vC * L * ss(1.0, 0.6, r), 1.0); }`,
  });
  const campo = new THREE.Mesh(g, mc);
  campo.frustumCulled = false;

  // ---- the cold: the last star
  const ultima = telon(`${RUIDO} uniform vec4 uSol; uniform float uVida, uTapa;
    vec4 cielo(vec3 d, vec2 uv) { vec3 o = uCam - uSol.xyz; float b = dot(o, d), c = dot(o, o) - uSol.w * uSol.w, h = b * b - c, L = length(o), sep = sqrt(max(0.0, dot(o, o) - b * b)) / uSol.w; if (b > 0.0) return vec4(0.0);
      float cor = exp(-(sep - 1.0) * 3.2) * 0.30 + 0.030 / (0.4 + sep * sep); vec3 col = vec3(1.0, 0.15, 0.04) * min(cor, 0.36) * ss(0.955, 1.0, sep) * uVida;
      if (h > 0.0) { vec3 n = normalize(o + d * (-b - sqrt(h))); float mu = dot(n, -d), g = fb(n * 5.0 + vec3(0.0, uT * 0.05, 0.0) + fb(n * 11.0 - uT * 0.03) * 1.3), v = pow(1.0 - abs(2.0 * g - 1.0), 5.0); float calor = mix(0.10, 1.0, uVida); float fino = fb(n * 26.0 + vec3(uT * 0.10)); vec3 k = mix(vec3(0.75, 0.055, 0.010), vec3(1.0, 0.26, 0.045), ss(0.30, 0.70, g * 0.6 + fino * 0.4)); k += vec3(1.0, 0.45, 0.14) * v * 0.35; k *= 0.50 + 0.62 * mu; float man = ss(0.52, 0.80, fb(n * 2.3 + 7.0)); k *= (1.0 - 0.62 * man) * 0.62; k += vec3(1.0, 0.16, 0.03) * 0.25 * pow(1.0 - mu, 3.0); k = mix(vec3(0.25, 0.010, 0.002) * ss(0.45, 0.8, g) * mu, k, calor) * (0.25 + 0.75 * uVida) * uVida; float ap = ss(1.0, 0.985, sep); return vec4(k * ap + col, ap * uTapa); }
      return vec4(col, 0.0); }`, { uSol: { value: new THREE.Vector4(0, 0, 0, 1) }, uVida: { value: 1 }, uTapa: { value: 1 } });

  // ---- the rip: space is a net, and it gives way
  const red = telon(`${RUIDO} uniform float uRoto, uVuela, uRedA; uniform vec4 uFocoR;
    vec2 az(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
    vec3 hilos(vec2 x) { vec2 n = floor(x), f = fract(x), mg, mr; float md = 8.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + 0.12 + 0.76 * az(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
      float a = 8.0, b2 = 8.0; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(i, j), r = g + 0.12 + 0.76 * az(n + g) - f; if (dot(mr - r, mr - r) > 1e-5) { float q = dot(0.5 * (mr + r), normalize(r - mr)); if (q < a) { b2 = a; a = q; } else b2 = min(b2, q); } } return vec3(a, b2, az(n + mg).x); }
    vec4 cielo(vec3 d, vec2 uv) { vec2 p = uv * vec2(uRes.x / uRes.y, 1.0); vec3 col = vec3(0.0); const int N = ${lento ? 3 : 5};
      for (int i = 0; i < N; i++) { float z = fract(float(i) / float(N) + uVuela), e = mix(5.2, 0.35, z), prof = ss(0.0, 0.25, z) * ss(1.0, 0.72, z); vec2 q = p * e + float(i) * vec2(17.3, 9.1); q += (vec2(n3(vec3(q * 1.6, float(i))), n3(vec3(q * 1.6 + 31.0, float(i)))) - 0.5) * 0.42; vec3 h = hilos(q);
        float corte = n3(vec3(q * 2.4, float(i) * 7.0)), sano = ss(uRoto - 0.05, uRoto + 0.03, corte * 0.95 + 0.06), borde = exp(-pow((corte * 0.95 + 0.06 - uRoto) * 26.0, 2.0)) * ss(0.02, 0.12, uRoto); float fino = mix(0.013, 0.007, uRoto) * (0.8 + e * 0.12), l = fino / (h.x + fino * 0.55), nudo = exp(-h.y * 13.0);
        l = l * l; vec3 c = mix(vec3(0.24, 0.30, 0.95), vec3(0.20, 0.95, 0.85), n3(vec3(q * 0.35, 3.0))); c = mix(c, vec3(1.0, 0.92, 0.85), 0.7 * nudo); float gr = 0.55 + 0.9 * n3(vec3(q * 26.0, 1.0)); col += prof * l * (sano * c * (0.16 + 1.1 * nudo) * gr + borde * vec3(1.0, 0.55, 0.32) * 1.5); }
      float m = uFocoR.w > 0.0 ? exp(-pow(acos(clamp(dot(d, uFocoR.xyz), -1.0, 1.0)) / uFocoR.w, 2.0)) : 1.0; return vec4(col * uRedA * m, 0.0); }`, { uFocoR: { value: new THREE.Vector4() }, uRoto: { value: 0 }, uVuela: { value: 0 }, uRedA: { value: 0 } });
  /** Your proton: three points, tied by what never let them go. */
  const PRO = `uniform float uJala, uProA; vec3 quark(int i) { float f = float(i) * 2.0944 + 0.5; vec2 q = vec2(cos(f), sin(f)) * (0.55 + uJala); return vec3(q, 0.0) + 0.05 * vec3(sin(uT * 2.1 + f * 3.0), cos(uT * 1.7 + f * 5.0), 0.0); } const vec3 QC[3] = vec3[3](vec3(1.0, 0.16, 0.13), vec3(0.18, 1.0, 0.34), vec3(0.22, 0.42, 1.0));`;
  const uPro = { uJala: { value: 0 }, uProA: { value: 0 } };
  const quarks = puntos(3, `${PRO} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = quark(id); c = QC[id]; s = 0.15; a = 1.5 * uProA; }`, uPro, 400);
  const lazos = hilos(3 * 40, 44, `${PRO} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int q = id % 3; vec4 h = h4(id); vec3 e = quark(q); float w = sin(k * 3.1416); p = e * (1.0 - k); vec2 n = normalize(vec2(-e.y, e.x)); p.xy += n * (h.x - 0.5) * 0.15 * w * (0.6 + 0.4 * sin(k * 5.0 + h.y * 6.3)) / (1.0 + uJala * 1.2) + n * 0.045 * sin(k * 9.0 - uT * 4.0 + h.y * 6.3) * w; p.z += (h.y - 0.5) * 0.3 * w; c = mix(QC[q], vec3(1.0, 0.94, 0.82), ss(0.0, 0.5, k)); float roto = ss(0.9, 1.5, uJala - h.z * 0.9); s = 0.011; a = uProA * 0.22 * (1.0 - roto * ss(0.0, 0.3, k)); }`, uPro);

  // ---- the crunch: the sky lights up
  const fuego = telon(`${RUIDO} uniform float uCalor, uCae; uniform vec4 uFocoF;
    vec4 cielo(vec3 d, vec2 uv) { float k = uCalor; if (k <= 0.001) return vec4(0.0); vec3 q = d * 2.1; float n = fb(q + vec3(0.0, 0.0, uCae) + 1.7 * vec3(fb(q * 1.3 - uCae * 0.4), fb(q * 1.3 + 5.0), fb(q * 1.1 + uCae * 0.3))); float v = pow(1.0 - abs(2.0 * n - 1.0), 3.5), temp = mix(0.9, 6.0, k * k * k) * (0.10 + 1.75 * n * n + 0.35 * v); vec3 c = mix(vec3(0.85, 0.035, 0.008), vec3(1.0, 0.24, 0.025), ss(0.6, 2.0, temp)); c = mix(c, vec3(1.0, 0.56, 0.16), ss(1.8, 3.9, temp)); c = mix(c, vec3(1.0, 0.93, 0.80), ss(3.8, 6.4, temp));
      float L = ss(0.0, 0.14, k) * (0.03 + 0.26 * k * k + 0.75 * k * k * k * k) * (0.16 + 5.2 * n * n * n * n + 1.3 * v * k); float m = uFocoF.w > 0.0 ? exp(-pow(acos(clamp(dot(d, uFocoF.xyz), -1.0, 1.0)) / uFocoF.w, 2.0)) : 1.0; return vec4(c * L * m, ss(0.42, 0.95, k) * m); }`, { uFocoF: { value: new THREE.Vector4() }, uCalor: { value: 0 }, uCae: { value: 0 } });

  // ---- the vacuum: a bubble of another one
  const burbuja = telon(`${RUIDO}
    vec4 cielo(vec3 d, vec2 uv) { if (uEsf.w <= 0.0) return vec4(0.0); vec3 o = uCam - uEsf.xyz; float b = dot(o, d), oo = dot(o, o), h = b * b - oo + uEsf.w * uEsf.w; if (oo < uEsf.w * uEsf.w || (b > 0.0)) return vec4(0.0); float sep = sqrt(max(0.0, oo - b * b)) / uEsf.w; float px = 2.0 * sqrt(oo) / (uFocal * uEsf.w);
      if (h > 0.0) { vec3 n = normalize(o + d * (-b - sqrt(h))); float mu = abs(dot(n, d)), fr = pow(1.0 - mu, 3.2), g = fb(n * 4.0 + fb(n * 7.0 + uT * 0.05) * 1.6 + uT * 0.04), v = pow(1.0 - abs(2.0 * g - 1.0), 7.0); vec3 ir = 0.5 + 0.5 * cos(6.2832 * (vec3(0.72, 0.45, 0.10) + 0.55 * g + 0.9 * mu)); vec3 c = mix(vec3(0.45, 0.16, 1.0), ir * vec3(0.75, 0.65, 1.0), 0.55); float ap = ss(1.0, 1.0 - px * 1.5, sep);
        return vec4((c * (1.25 * fr + 0.030) + c * v * (0.10 + 0.55 * fr) + vec3(0.9, 0.8, 1.0) * pow(1.0 - mu, 14.0) * 1.4) * ap, ap); }
      float hal = exp(-(sep - 1.0) * 16.0) * 0.45 + 0.05 * exp(-(sep - 1.0) * 2.5); return vec4(vec3(0.50, 0.24, 1.0) * hal, 0.0); }`, {});
  return { estrellas, estelas, campo, ultima, red, quarks, lazos, pro: uPro, fuego, burbuja };
}
