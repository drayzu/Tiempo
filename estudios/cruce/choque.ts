import * as THREE from 'three';
import { GLSL, hilos, puntos, U } from './comun';
import type { Pedido, Simulacion } from './sim.worker';

/** The two galaxies, moved by the simulation: stars, their trails, and the gas between them. */
export const S = {
  tSim: { value: null as THREE.Texture | null },
  tDat: { value: null as THREE.Texture | null },
  tCen: { value: null as THREE.Texture | null },
  /** Width, rows per frame, frames, last instant. */
  uSim: { value: new THREE.Vector4() },
  uSimT: { value: 0 },
  /** How far back each star's trail goes (turns of the Sun). */
  uEstela: { value: 0.03 },
  uSimA: { value: 1 },
  uHiloA: { value: 1 },
  uGasA: { value: 1 },
  /** Time laid out as space: how far each instant is pulled towards you. */
  uTubo: { value: 0 },
};

export const COMUN = /* glsl */ `
  uniform sampler2D tSim, tDat, tCen; uniform vec4 uSim; uniform float uSimT, uEstela, uSimA, uHiloA, uGasA, uTubo;
  vec4 cr(vec4 a, vec4 b, vec4 c, vec4 d, float x) { return b + 0.5 * x * (c - a + x * (2.0 * a - 5.0 * b + 4.0 * c - d + x * (3.0 * (b - c) + d - a))); }
  vec4 donde(int i, float t) {
    float f = clamp(t / uSim.w, 0.0, 1.0) * (uSim.z - 1.0); int F = int(uSim.z) - 1, k = min(int(f), F - 1), w = int(uSim.x), r = int(uSim.y), x = i % w, y = i / w, g = i & 1; float q = f - float(k);
    int a = max(k - 1, 0), d = min(k + 2, F);
    vec4 p = cr(texelFetch(tSim, ivec2(x, y + a * r), 0), texelFetch(tSim, ivec2(x, y + k * r), 0), texelFetch(tSim, ivec2(x, y + (k + 1) * r), 0), texelFetch(tSim, ivec2(x, y + d * r), 0), q);
    vec4 c = cr(texelFetch(tCen, ivec2(g, a), 0), texelFetch(tCen, ivec2(g, k), 0), texelFetch(tCen, ivec2(g, k + 1), 0), texelFetch(tCen, ivec2(g, d), 0), q);
    return vec4(p.xyz + c.xyz, p.w);
  }
  vec4 dato(int i) { return texelFetch(tDat, ivec2(i % int(uSim.x), i / int(uSim.x)), 0); }
  /** Ours is blue and theirs is gold, so that you can tell them apart until nobody can. */
  vec3 tinte(int i, vec4 d, float brote) {
    float nuestra = float(1 - (i & 1)), dentro = exp(-d.y * d.y / 9.0);
    vec3 c = mix(mix(vec3(1.0, 0.62, 0.30), vec3(1.0, 0.44, 0.20), ss(4.0, 14.0, d.y)), mix(vec3(0.42, 0.66, 1.0), vec3(0.20, 0.42, 1.0), ss(4.0, 14.0, d.y)), nuestra);
    c = mix(c, vec3(1.0, 0.84, 0.62), 0.85 * dentro); if (d.x < 0.1) c = vec3(1.0, 0.80, 0.55);
    float hii = step(1.5, d.x); c = mix(c, vec3(1.0, 0.24, 0.42), hii); return mix(c, vec3(1.0, 0.34, 0.62), step(0.75, d.w) * step(0.3, d.x) * ss(0.25, 0.9, brote) * 0.85);
  }
`;

export async function simular(p: Pedido) {
  const w = new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });
  const s = await new Promise<Simulacion>((ok, mal) => { w.onmessage = (e) => ok(e.data); w.onerror = (e) => mal(new Error(e.message)); w.postMessage(p); });
  w.terminate();
  return s;
}

export function crearChoque(s: Simulacion, copias: number, nHilos: number, tramos: number, nGas: number) {
  const tex = (d: Uint16Array<ArrayBuffer> | Float32Array<ArrayBuffer>, w: number, h: number, tipo: THREE.TextureDataType) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, tipo); t.needsUpdate = true; return t; };
  S.tSim.value = tex(s.pos as Uint16Array<ArrayBuffer>, s.ancho, s.filas * s.cuadros, THREE.HalfFloatType);
  S.tDat.value = tex(s.dat as Float32Array<ArrayBuffer>, s.ancho, s.filas, THREE.FloatType);
  S.tCen.value = tex(s.cen as Float32Array<ArrayBuffer>, 2, s.cuadros, THREE.FloatType);
  S.uSim.value.set(s.ancho, s.filas, s.cuadros, s.tmax);

  const estrellas = puntos(s.n * copias, `${COMUN}
    void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
      int i = id / ${copias}, k = id % ${copias}; vec4 d = dato(i), q = donde(i, uSimT), h = h4(id);
      p = q.xyz; if (k > 0) p += (h.xyz - 0.5) * (0.35 + 0.075 * d.y) * vec3(1.0, 0.6, 1.0) * 2.0;
      c = tinte(i, d, q.w); float gorda = k == 0 ? d.z : 0.0; bool rosa = d.x > 1.5 && k == 0;
      s = 0.030 + 0.10 * gorda + (rosa ? 0.07 : 0.0); a = uSimA * 0.55 * (0.20 + 2.0 * gorda + (rosa ? 0.5 : 0.0)) * (1.0 + 1.6 * q.w * step(0.75, d.w)) * mix(1.0, 0.06, exp(-d.y * d.y / 12.0));
    }`, S, 14);
  const estelas = hilos(nHilos, tramos, `${COMUN}
    void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) {
      vec4 d = dato(id); float dt = uEstela * (0.7 + 0.6 * d.w), t = uSimT - k * dt; vec4 q = donde(id, t); p = q.xyz;
      p.z += uTubo * k; c = tinte(id, d, q.w); s = 0.022 + 0.03 * d.z; float vel = d.y * 1.0; a = uHiloA * 0.13 * (0.5 + 1.3 * d.z + 0.8 * q.w * step(0.75, d.w)) * pow(1.0 - k, 1.4) * mix(1.0, 0.12, exp(-d.y * d.y / 10.0)) * min(1.0, 0.10 / (0.02 + uEstela * 0.6));
    }`, S);

  // ---- the gas: few and wide, on a small target of its own. Some of it is dust, and takes light away.
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 1, 3, 2]);
  g.instanceCount = nGas;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  const mg = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { ...U, ...S },
    vertexShader: `${GLSL}${COMUN} out vec2 vUv; out vec3 vC; out float vR;
      void main() { int i = (gl_InstanceID * ${Math.max(2, Math.floor(s.n / nGas))} & ~1) | (gl_InstanceID & 1); vec4 d = dato(i), q = donde(i, uSimT), h = h4(i + 71); vec4 v = viewMatrix * vec4(q.xyz, 1.0); float z = -v.z, w; bool polvo = h.x < 0.30 && d.x > 0.4;
        float r = polvo ? 0.5 + 0.7 * h.y : (1.1 + 1.5 * h.y) * (0.55 + 0.05 * d.y); float al = h.z * 6.283; vec2 e = mat2(cos(al), sin(al), -sin(al), cos(al)) * position.xy; v.xy += e * r; gl_Position = projectionMatrix * v; vUv = position.xy; vR = h.w * 40.0;
        vec3 c = tinte(i, d, q.w); float borde = ss(17.0, 4.0, d.y), a = (0.016 - 0.007 * exp(-d.y * d.y / 9.0)) * (0.4 + 0.6 * borde) * (1.0 + 1.2 * q.w); if (polvo) { c = -vec3(0.42, 0.62, 0.85); a = 0.040 * ss(1.0, 3.0, d.y) * ss(15.0, 7.0, d.y); }
        vC = c * a * uGasA * 0.26 * vivo(q.xyz, w) * ss(r * 0.4, r * 2.6, z); if (z < 0.1) gl_Position = vec4(3.0, 3.0, 3.0, 1.0); }`,
    fragmentShader: `${GLSL} in vec2 vUv; in vec3 vC; in float vR; out vec4 sal; float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(dot(i, vec2(1.0, 57.0))), h1(dot(i + vec2(1.0, 0.0), vec2(1.0, 57.0))), f.x), mix(h1(dot(i + vec2(0.0, 1.0), vec2(1.0, 57.0))), h1(dot(i + 1.0, vec2(1.0, 57.0))), f.x), f.y); }
      void main() { float d = length(vUv); if (d > 1.0) discard; float n = n2(vUv * 2.2 + vR) * 0.6 + n2(vUv * 5.0 - vR) * 0.4; float k = (1.0 - d * d); sal = vec4(vC * k * k * (0.25 + 1.5 * n * n * 1.6), 1.0); }`,
  });
  const gas = new THREE.Mesh(g, mg);
  gas.frustumCulled = false;
  const centro = (g: number, t: number, o = new THREE.Vector3()) => {
    const f = Math.min(1, Math.max(0, t / s.tmax)) * (s.cuadros - 1), k = Math.min(Math.floor(f), s.cuadros - 2), q = f - k, a = k * 8 + g * 4, b = a + 8;
    return o.set(s.cen[a] + (s.cen[b] - s.cen[a]) * q, s.cen[a + 1] + (s.cen[b + 1] - s.cen[a + 1]) * q, s.cen[a + 2] + (s.cen[b + 2] - s.cen[a + 2]) * q);
  };
  return { estrellas, estelas, gas, centro };
}
