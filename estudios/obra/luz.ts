import * as THREE from 'three';
import { GLSL, hilos, ss, U } from '../cruce/comun';
import type { Escenario } from '../cruce/escenario';

/** The matter of the piece: points, threads and sheets of light (the crossing's), and what the whole journey shares. */
export * from '../cruce/comun';
export type Uni = Record<string, THREE.IUniform>;
export const u1 = (v = 0) => ({ value: v });
export const u3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
export const u4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) });

/** The shaders' hash, here (the same numbers). */
export function h4(i: number): [number, number, number, number] {
  const f = (x: number) => (Math.imul(x >>> 0, 1664525) + 1013904223) >>> 0, v = [f(i), f(Math.imul(i, 7) + 13), f(Math.imul(i, 31) + 101), f(Math.imul(i, 127) + 977)];
  const m = (a: number, b: number, c: number) => { v[a] = (v[a] + Math.imul(v[b], v[c])) >>> 0; };
  m(0, 1, 3); m(1, 2, 0); m(2, 0, 1); m(3, 1, 2);
  for (let k = 0; k < 4; k++) v[k] = (v[k] ^ (v[k] >>> 16)) >>> 0;
  m(0, 1, 3); m(1, 2, 0); m(2, 0, 1); m(3, 1, 2);
  return v.map((x) => (x & 0xffffff) / 16777215) as [number, number, number, number];
}

/**
 * The seeds. The wrinkles inflation leaves are the waves of the fog, then the web of gas, then where
 * the galaxies are: always this drawing. One node in each cell of a plane (they repeat every 16);
 * the middle one is ours.
 */
export const LADO = 16;
const celda = (x: number) => ((x % LADO) + LADO) % LADO;
export function nodo(i: number, j: number): [number, number, number] {
  if (celda(i) === 0 && celda(j) === 0) return [i, j, 1];
  const h = h4(celda(i) * 157 + celda(j) * 2713 + 90001);
  return [i + (h[0] - 0.5) * 0.84, j + (h[1] - 0.5) * 0.84, 0.3 + 0.7 * h[2] * h[2]];
}
export const NODOS = /* glsl */ `
  int celda(int x) { return ((x % 16) + 16) % 16; }
  /** Where the node of this cell is, and how big. */
  vec3 nodo(ivec2 c) { int i = celda(c.x), j = celda(c.y); if (i == 0 && j == 0) return vec3(vec2(c), 1.0); vec4 h = h4(i * 157 + j * 2713 + 90001); return vec3(vec2(c) + (h.xy - 0.5) * 0.84, 0.3 + 0.7 * h.z * h.z); }
`;
const semRT = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
/** That drawing, as a height: r the hills, g the strands between them, b a finer sand; a, all of it worn soft. */
export const SEM = { uSem: { value: semRT.texture } };
export const SEMILLA = /* glsl */ `uniform sampler2D uSem; vec4 semilla(vec2 p) { return textureLod(uSem, p / 16.0, 0.0); }`;
export function hornear(r: THREE.WebGLRenderer) {
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...U },
    vertexShader: 'out vec2 v; void main() { v = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `${GLSL}${NODOS} in vec2 v; out vec4 sal;
      float r2(ivec2 c) { return h4(celda(c.x) + celda(c.y) * 977 + 5000).x; }
      float v2(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); ivec2 n = ivec2(i), P = ivec2(int(per)); 
        #define H2(o) h4(((n.x + o.x) % P.x) + ((n.y + o.y) % P.y) * 4096 + 7).x
        return mix(mix(H2(ivec2(0, 0)), H2(ivec2(1, 0)), f.x), mix(H2(ivec2(0, 1)), H2(ivec2(1, 1)), f.x), f.y); }
      void main() { vec2 p = v * 16.0; float fi = 0.0, a = 0.5, per = 32.0; for (int i = 0; i < 5; i++) { fi += a * v2(v * per, per); per *= 2.0; a *= 0.5; }
        vec2 q = p + (vec2(v2(v * 32.0, 32.0), v2(v * 32.0 + 11.0, 32.0)) - 0.5) * 0.22; ivec2 c = ivec2(floor(q + 0.5)); float h = 0.0, hebra = 0.0, blando = 0.0, hs = 0.0;
        for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { ivec2 k = c + ivec2(i, j); vec3 n = nodo(k); float d = distance(q, n.xy); h += n.z * exp(-d * d / (0.035 + 0.075 * n.z)); blando += n.z * exp(-d * d / (0.10 + 0.10 * n.z));
          for (int e = 0; e < 3; e++) { vec3 m = nodo(k + (e == 0 ? ivec2(1, 0) : e == 1 ? ivec2(0, 1) : ivec2(1, 1))); if (e == 2 && h4(celda(k.x) * 31 + celda(k.y) * 577).w > 0.4) continue; vec2 ab = m.xy - n.xy; float t = clamp(dot(q - n.xy, ab) / dot(ab, ab), 0.0, 1.0); d = distance(q, n.xy + ab * t); hebra = max(hebra, exp(-d * d / 0.006) * (0.25 + 0.5 * min(n.z, m.z) + 0.25 * pow(abs(2.0 * t - 1.0), 2.0))); hs += exp(-d * d / 0.026) * (0.5 + 0.5 * min(n.z, m.z)); } }
        sal = vec4(h, hebra, fi, blando * 0.75 + 0.55 * (1.0 - exp(-hs * 0.9))); }`,
  });
  const e = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), antes = r.getRenderTarget();
  q.frustumCulled = false; e.add(q);
  r.setRenderTarget(semRT); r.render(e, new THREE.Camera()); r.setRenderTarget(antes);
  m.dispose(); q.geometry.dispose();
}

/** A slower machine paints the heavy sheets with fewer pixels. */
export const CAL = { div: 1 };
/**
 * Heavy sheets (fog, rock, foam) at a fraction of the frame's pixels: they are painted first, apart,
 * and laid over what is behind them as one sheet.
 */
export function medio(e: Escenario, div: number, dentro: THREE.Object3D[]) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }), esc = new THREE.Scene(), negro = new THREE.Color(0, 0, 0), color = new THREE.Color();
  dentro.forEach((o, i) => { o.renderOrder = i; esc.add(o); });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { t: { value: rt.texture }, uPx: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    // (A soft tent: the few pixels never show as squares.)
    fragmentShader: 'uniform sampler2D t; uniform vec2 uPx; varying vec2 v; void main() { vec4 c = texture2D(t, v) * 0.4 + 0.15 * (texture2D(t, v + uPx * vec2(0.7, 0.3)) + texture2D(t, v + uPx * vec2(-0.3, 0.7)) + texture2D(t, v + uPx * vec2(-0.7, -0.3)) + texture2D(t, v + uPx * vec2(0.3, -0.7))); gl_FragColor = vec4(max(c.rgb, 0.0), clamp(c.a, 0.0, 1.0)); }',
    depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  }));
  mesh.frustumCulled = false;
  return {
    mesh, dentro,
    /** Before the frame, if it is seen. */
    antes() {
      if (!mesh.visible) return;
      const w = Math.ceil(e.W / div / CAL.div), h = Math.ceil(e.H / div / CAL.div), r = e.renderer;
      if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); (mesh.material as THREE.ShaderMaterial).uniforms.uPx.value.set(1 / w, 1 / h); }
      r.getClearColor(color);
      const al = r.getClearAlpha();
      r.setClearColor(negro, 0); r.setRenderTarget(rt); r.clear(); r.render(esc, e.camera); r.setRenderTarget(null); r.setClearColor(color, al);
    },
    soltar() { rt.dispose(); },
  };
}
export type Medio = ReturnType<typeof medio>;

/** Your proton's thread: three that never come loose. */
export const hiloAzul = () => ({ uHiA: u1(), uHiT: u1(), uHiL: u1(10), uHiR: u1(1), uHiV: u1(6), uHiG: u1(1), uHiC: u1(1), uHiQ: u1(0.12), uHiF: u1(0.004) });
export type HiloAzul = ReturnType<typeof hiloAzul>;
/**
 * Drawn along the way it has come: the body gives `vec3 ruta(float q)`, where it was at time q, and
 * `float suelto(float q)`, how far apart the three were. uHiT: now; uHiL: how much of it is seen; uHiR,
 * uHiV: the braid's width and its turns; uHiG: thickness; uHiC: 1 blue, 0 its three colours.
 */
export function crearAzul(cuerpo: string, u: HiloAzul, otros: Uni, tramos: number, ancho = 14, potencia = 1.7, tinta = false) {
  const h = hilos(9, tramos, `uniform float uHiA, uHiT, uHiL, uHiR, uHiV, uHiG, uHiC, uHiQ, uHiF; ${cuerpo}
    void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      int t = id % 3, m = id / 3; float q = uHiT - uHiL * pow(k, ${potencia.toFixed(2)}); vec3 o = ruta(q), v = ruta(q + 0.01) - ruta(q - 0.01); v = length(v) > 1e-7 ? normalize(v) : vec3(1.0, 0.0, 0.0); vec3 e1 = normalize(cross(v, vec3(0.13, 0.96, 0.24))), e2 = cross(v, e1);
      float qv = q * uHiV, f = float(t) * 2.0944 + qv + 0.55 * sin(qv * 0.23 + 1.0) + 0.30 * sin(qv * 0.41 + float(t)), r = uHiR * suelto(q) * (1.0 + 0.16 * sin(qv * 0.37 + float(t) * 1.7) + 0.08 * sin(qv * 0.83)); p = o + (e1 * cos(f) + e2 * sin(f)) * r; float d = distance(uCam, p);
      vec3 rgb = t == 0 ? vec3(1.0, 0.16, 0.10) : t == 1 ? vec3(0.14, 0.95, 0.32) : vec3(0.20, 0.38, 1.0), az = m == 0 ? vec3(0.42, 0.68, 1.0) : vec3(0.13, 0.38, 1.0); c = mix(rgb, az, uHiC); ${tinta ? 'c = 1.02 - c; ' : ''}
      float on = pow(0.5 + 0.5 * sin(q * uHiV * 0.31 - uT * 1.7), 5.0); s = uHiG * (m == 0 ? 0.0055 : m == 1 ? 0.018 : 0.070 + d * uHiF); a = uHiA * (m == 0 ? 0.75 : m == 1 ? 0.26 : 0.030) * (0.65 + 0.9 * on) * ss(1.0, 1.0 - uHiQ * 6.0, k) * ss(0.0, 0.002, k); }`, { ...(u as unknown as Uni), ...otros }, ancho);
  // (Over white, light is not seen: this one takes it away.)
  if (tinta) (h.mesh.material as THREE.ShaderMaterial).blendEquation = THREE.ReverseSubtractEquation;
  return h;
}
