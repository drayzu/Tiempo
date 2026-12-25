import * as THREE from 'three';

/** What every shader of the study shares. */
export const U = {
  uT: { value: 0 },
  uH: { value: 900 },
  uRes: { value: new THREE.Vector2(1600, 900) },
  uFocal: { value: 1000 },
  uCam: { value: new THREE.Vector3() },
  /** The bubble of another vacuum: centre and radius (0: none). */
  uEsf: { value: new THREE.Vector4(0, 0, 0, 0) },
};
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Keys [t, ...values], joined without corners (cubic, tangents that never overshoot). */
export function pista(ks: number[][]) {
  const n = ks.length, d = ks[0].length - 1;
  const m = ks.map((_, i) => Array.from({ length: d }, (_, c) => {
    if (i === 0 || i === n - 1) return 0;
    const h0 = ks[i][0] - ks[i - 1][0], h1 = ks[i + 1][0] - ks[i][0];
    const s0 = (ks[i][c + 1] - ks[i - 1][c + 1]) / h0, s1 = (ks[i + 1][c + 1] - ks[i][c + 1]) / h1;
    return s0 * s1 <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / s0 + (h1 + 2 * h0) / s1);
  }));
  return (t: number) => {
    if (t <= ks[0][0]) return ks[0].slice(1);
    if (t >= ks[n - 1][0]) return ks[n - 1].slice(1);
    let i = 0;
    while (t > ks[i + 1][0]) i++;
    const h = ks[i + 1][0] - ks[i][0], x = (t - ks[i][0]) / h, x2 = x * x, x3 = x2 * x;
    return m[i].map((_, c) => (2 * x3 - 3 * x2 + 1) * ks[i][c + 1] + (x3 - 2 * x2 + x) * h * m[i][c] + (3 * x2 - 2 * x3) * ks[i + 1][c + 1] + (x3 - x2) * h * m[i + 1][c]);
  };
}

export const GLSL = /* glsl */ `
  precision highp float; precision highp int; precision highp sampler2D;
  uniform float uT, uH, uFocal; uniform vec2 uRes; uniform vec3 uCam; uniform vec4 uEsf;
  float ss(float a, float b, float x) { return smoothstep(a, b, x); }
  float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
  vec4 h4(int i) { uvec4 v = uvec4(i, i * 7 + 13, i * 31 + 101, i * 127 + 977) * 1664525u + 1013904223u; v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z; v ^= v >> 16u; v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z; return vec4(v & 0xffffffu) / 16777215.0; }
  vec3 giro(vec3 v, vec3 k, float a) { float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }
  /** The colour of a body at this temperature (thousands of kelvin). */
  vec3 brasa(float k) { k = max(k, 0.4); vec3 c = vec3(1.0, clamp(0.39 * log(k * 10.0) - 0.63, 0.0, 1.0), k < 1.9 ? 0.0 : clamp(0.543 * log(k * 10.0 - 10.0) - 1.196, 0.0, 1.0)); if (k > 6.6) c = vec3(clamp(1.293 * pow(k * 10.0 - 60.0, -0.133), 0.0, 1.0), clamp(1.13 * pow(k * 10.0 - 60.0, -0.0755), 0.0, 1.0), 1.0); return c * c; }
  /** Behind the bubble, or inside it, there is nothing of this universe left to see; at its wall, a flash. */
  float vivo(vec3 p, out float pared) {
    pared = 0.0; if (uEsf.w <= 0.0) return 1.0;
    vec3 o = uCam - uEsf.xyz, d = p - uCam; float L = length(d); d /= max(L, 1e-5); float b = dot(o, d), c = dot(o, o) - uEsf.w * uEsf.w, h = b * b - c;
    float r = distance(p, uEsf.xyz); pared = exp(-max(0.0, r - uEsf.w) / (0.05 * uEsf.w + 0.35));
    if (r < uEsf.w) return 0.0; if (h > 0.0) { float t = -b - sqrt(h); if (t > 0.0 && t < L) return 0.0; } return 1.0;
  }
`;

const mat = (vs: string, fs: string, uniforms: Record<string, THREE.IUniform>, extra: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: GLSL + vs, fragmentShader: GLSL + 'out vec4 sal;' + fs, uniforms: { ...U, ...uniforms }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, ...extra });
const caja = new THREE.Sphere(new THREE.Vector3(), 1e9);

/**
 * Points of light. The body gives `void forma(int id, out vec3 p, out vec3 c, out float s, out float a)`:
 * where, what colour, its size (world units) and how bright.
 */
export function puntos(n: number, forma: string, uniforms: Record<string, THREE.IUniform>, max = 60) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Uint8Array(n * 3), 3));
  g.boundingSphere = caja;
  const u = { uGana: { value: 1 }, ...uniforms };
  const m = mat(`uniform float uGana; out vec3 vC; ${forma}
    void main() { vec3 p, c; float s, a, w; forma(gl_VertexID, p, c, s, a); vec4 q = viewMatrix * vec4(p, 1.0); float z = -q.z; gl_Position = projectionMatrix * q;
      float px = s * uFocal / max(z, 1e-3), v = vivo(p, w); a *= uGana * v; c = mix(c, vec3(0.78, 0.6, 1.0), 0.8 * w); a *= 1.0 + 5.0 * w; px *= 1.0 + w;
      float mi = 1.7 * uH / 900.0, t = clamp(px, mi, ${max.toFixed(1)} * uH / 900.0); a *= min(1.0, (px * px) / (t * t)) * ss(0.02, 0.4, z); gl_PointSize = t * 2.0; vC = c * a; if (a < 0.0012 || z < 0.02) gl_Position = vec4(3.0, 3.0, 3.0, 1.0); }`,
    `in vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float k = 1.0 - d; sal = vec4(vC * (k * k * k * 0.9 + 0.75 * exp(-d * d * 14.0)), 1.0); }`, u);
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  return { pts, u, n };
}

/**
 * The same light, seen while time runs: a thread through everywhere it has been. The body gives
 * `void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a)`, with k from 0
 * (where it is) to 1 (the end of its trail).
 */
export function hilos(n: number, tramos: number, forma: string, uniforms: Record<string, THREE.IUniform>, ancho = 7) {
  const g = new THREE.InstancedBufferGeometry(), v = new Float32Array((tramos + 1) * 6), ix: number[] = [];
  for (let i = 0; i <= tramos; i++) { v.set([i / tramos, -1, 0, i / tramos, 1, 0], i * 6); if (i < tramos) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(v, 3));
  g.setIndex(ix);
  g.instanceCount = n;
  g.boundingSphere = caja;
  const u = { uGana: { value: 1 }, ...uniforms };
  const m = mat(`uniform float uGana; out vec3 vC; out float vL; ${forma}
    void main() { vec3 p, c, p2, c2; float s, a, s2, a2, w; float k = position.x, e = ${(0.35 / tramos).toFixed(5)}; float ka = k < 0.5 ? k : k - e; hilo(gl_InstanceID, k, p, c, s, a); hilo(gl_InstanceID, k < 0.5 ? k + e : k - e, p2, c2, s2, a2);
      vec4 A = projectionMatrix * viewMatrix * vec4(p, 1.0), B = projectionMatrix * viewMatrix * vec4(p2, 1.0); if (k >= 0.5) { vec4 t = A; A = B; B = t; }
      vec4 P = k >= 0.5 ? B : A; float z = P.w; vec2 d = B.xy / max(B.w, 0.02) - A.xy / max(A.w, 0.02); d *= vec2(uRes.x, uRes.y); float L = length(d); vec2 t = L > 1e-6 ? d / L : vec2(1.0, 0.0);
      float px = s * uFocal / max(z, 1e-3), v = vivo(p, w), mi = 1.15 * uH / 900.0, r = clamp(px, mi, ${ancho.toFixed(1)} * uH / 900.0); a *= uGana * v * min(1.0, px / r) * ss(0.05, 0.6, z); c = mix(c, vec3(0.78, 0.6, 1.0), 0.8 * w); a *= 1.0 + 3.0 * w;
      P.xy += vec2(-t.y, t.x) * position.y * r * 2.0 / uRes * max(P.w, 0.02); gl_Position = P; vL = position.y; vC = c * a; if (z < 0.05) { gl_Position.w = 0.05; vC = vec3(0.0); } }`,
    `in vec3 vC; in float vL; void main() { float k = 1.0 - abs(vL); sal = vec4(vC * k * k * (3.0 - 2.0 * k), 1.0); }`, u, { side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return { mesh, u, n };
}

/** A sheet over the whole frame: the body gives `vec4 cielo(vec3 dir, vec2 uv)` (light, and how much it covers). */
export function telon<T extends Record<string, THREE.IUniform>>(cuerpo: string, uniforms: T) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  g.boundingSphere = caja;
  const u = { uInv: { value: new THREE.Matrix4() }, uOjo: { value: new THREE.Matrix4() }, ...uniforms };
  const m = mat('uniform mat4 uInv, uOjo; out vec3 vD; out vec2 vUv; void main() { gl_Position = vec4(position.xy, 0.0, 1.0); vUv = position.xy; vec4 q = uInv * vec4(position.xy, 0.5, 1.0); vD = (uOjo * vec4(q.xyz / q.w, 0.0)).xyz; }',
    `in vec3 vD; in vec2 vUv; ${cuerpo} void main() { vec4 q = cielo(normalize(vD), vUv); sal = vec4(q.rgb, q.a); }`, u, { blendDst: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return { mesh, u, mirar(c: THREE.PerspectiveCamera) { u.uInv.value.copy(c.projectionMatrixInverse); u.uOjo.value.copy(c.matrixWorld); } };
}

export const RUIDO = /* glsl */ `
  float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
    #define H(o) fract(sin(dot(i + o, vec3(127.1, 311.7, 74.7))) * 43758.5453)
    return mix(mix(mix(H(e.xxx), H(e.yxx), f.x), mix(H(e.xyx), H(e.yyx), f.x), f.y), mix(mix(H(e.xxy), H(e.yxy), f.x), mix(H(e.xyy), H(e.yyy), f.x), f.y), f.z); }
  float fb(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return v; }
`;
