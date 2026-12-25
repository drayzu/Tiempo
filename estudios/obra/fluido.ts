import * as THREE from 'three';
import { GLSL, U, type Uni } from './luz';
import type { Escenario } from '../cruce/escenario';

/**
 * Matter that flows, seen as a body: thousands of drops are painted as little spheres into a sheet of
 * distances, that sheet is worn smooth, and what reads it (`uFluZ`: distance, heat, drop, is there any)
 * can light it as one surface. The body gives `void gota(int id, out vec3 p, out float r, out float T)`.
 * `rugoso`: 0 a liquid; 1 loose stones, each with its own shape.
 */
export function crearFluido(e: Escenario, div: number, n: number, gota: string, uniforms: Uni, rugoso = 0, suave = 0.11) {
  const op = { type: e.renderer.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter } as const;
  const A = new THREE.WebGLRenderTarget(4, 4, { ...op, depthBuffer: true }), B = new THREE.WebGLRenderTarget(4, 4, { ...op, depthBuffer: false }), C = new THREE.WebGLRenderTarget(4, 4, { ...op, depthBuffer: false });
  const g = new THREE.BufferGeometry(), esc = new THREE.Scene(), pan = new THREE.Scene(), cam = new THREE.Camera(), negro = new THREE.Color(0, 0, 0), color = new THREE.Color();
  g.setAttribute('position', new THREE.BufferAttribute(new Uint8Array(n * 3), 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  const uE = { value: 1 }, uDir = { value: new THREE.Vector2() }, uTex = { value: null as THREE.Texture | null }, uPx = { value: new THREE.Vector2() };
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { ...U, ...uniforms, uE }, blending: THREE.NoBlending, depthTest: true, depthWrite: true,
    vertexShader: `${GLSL} uniform float uE; out vec3 vA; flat out vec4 vH; ${gota} void main() { vec3 p; float r, T; gota(gl_VertexID, p, r, T); vec4 q = viewMatrix * vec4(p, 1.0); float z = -q.z; gl_Position = projectionMatrix * q; gl_PointSize = 2.0 * r * uFocal * uE / max(z, 1e-3); vA = vec3(z, r, T); vH = h4(gl_VertexID + 777); if (z < r * 1.05 || r < 1e-4) gl_Position = vec4(3.0, 3.0, 3.0, 1.0); }`,
    fragmentShader: `${GLSL} in vec3 vA; flat in vec4 vH; out vec4 sal; void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; float an = atan(c.y, c.x), L = ${rugoso.toFixed(1)} * (0.13 * sin(an * 2.0 + vH.x * 6.3) + 0.09 * sin(an * 3.0 + vH.y * 6.3) + 0.05 * sin(an * 7.0 + vH.z * 6.3)); c /= 1.0 - 0.24 * ${rugoso.toFixed(1)} + L; float d = dot(c, c); if (d > 1.0) discard; float nz = sqrt(1.0 - d); nz += ${rugoso.toFixed(1)} * 0.12 * sin(c.x * 6.0 + vH.x * 9.0) * sin(c.y * 7.0 + vH.w * 9.0) * nz; float z = vA.x - vA.y * nz; sal = vec4(z, vA.z, vH.y, 1.0); gl_FragDepth = z / (z + 4.0); }`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; esc.add(pts);
  const lim = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { uTex, uDir, uE, uPx, uFocal: U.uFocal }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: 'out vec2 v; void main() { v = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; in vec2 v; out vec4 sal; uniform sampler2D uTex; uniform vec2 uDir, uPx; uniform float uE, uFocal; void main() { vec4 c = textureLod(uTex, v, 0.0); if (c.a < 0.5) { sal = vec4(0.0); return; } float R = clamp(${suave.toFixed(3)} * uFocal * uE / c.x, 0.0, 22.0), W = 1.0; vec2 s = c.xy; for (int i = 1; i <= 7; i++) for (int k = -1; k <= 1; k += 2) { vec4 q = textureLod(uTex, v + uDir * uPx * (R * float(i) / 7.0) * float(k), 0.0); float dz = (q.x - c.x) / ${(suave * 1.7).toFixed(3)}, w = q.a * exp(-float(i * i) * 0.05 - dz * dz); s += q.xy * w; W += w; } sal = vec4(s / W, c.zw); }`,
  });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lim); pl.frustumCulled = false; pan.add(pl);
  const uFluZ = { value: B.texture as THREE.Texture };
  return {
    uFluZ, uFluP: uPx,
    antes() {
      const w = Math.ceil(e.W / div), h = Math.ceil(e.H / div), r = e.renderer;
      if (A.width !== w || A.height !== h) { A.setSize(w, h); B.setSize(w, h); C.setSize(w, h); uPx.value.set(1 / w, 1 / h); }
      uE.value = h / e.H; r.getClearColor(color); const al = r.getClearAlpha(); r.setClearColor(negro, 0);
      r.setRenderTarget(A); r.clear(true, true, false); r.render(esc, e.camera);
      let de = A;
      if (rugoso < 0.7) for (let k = 0; k < 6; k++) { const a = k % 2 ? B : C; uTex.value = de.texture; uDir.value.set(k % 2 ? 0 : 1, k % 2 ? 1 : 0); r.setRenderTarget(a); r.render(pan, cam); de = a; }
      uFluZ.value = de.texture; r.setRenderTarget(null); r.setClearColor(color, al);
    },
    soltar() { A.dispose(); B.dispose(); C.dispose(); m.dispose(); lim.dispose(); g.dispose(); },
  };
}
/** Reads that sheet: where the surface is (in the world) and which way it faces. Goes inside a `telon`. */
export const LEEFLU = /* glsl */ `
  uniform sampler2D uFluZ; uniform vec2 uFluP; uniform mat4 uInv, uOjo;
  vec3 enFlu(vec2 v, float z) { vec4 q = uInv * vec4(v * 2.0 - 1.0, 0.5, 1.0); vec3 d = q.xyz / q.w; return d * (z / -d.z); }
  bool leeFlu(vec2 uv, out vec3 x, out vec3 n, out vec4 q) { vec2 v = uv * 0.5 + 0.5; q = textureLod(uFluZ, v, 0.0); if (q.a < 0.5) return false; vec3 p = enFlu(v, q.x); vec2 e = uFluP; vec4 a = textureLod(uFluZ, v + vec2(e.x, 0.0), 0.0), b = textureLod(uFluZ, v - vec2(e.x, 0.0), 0.0), c = textureLod(uFluZ, v + vec2(0.0, e.y), 0.0), d = textureLod(uFluZ, v - vec2(0.0, e.y), 0.0);
    vec3 h1 = enFlu(v + vec2(e.x, 0.0), a.x) - p, h2 = p - enFlu(v - vec2(e.x, 0.0), b.x), v1 = enFlu(v + vec2(0.0, e.y), c.x) - p, v2 = p - enFlu(v - vec2(0.0, e.y), d.x); vec3 H = (a.a < 0.5 || (b.a > 0.5 && abs(h2.z) < abs(h1.z))) ? h2 : h1, V = (c.a < 0.5 || (d.a > 0.5 && abs(v2.z) < abs(v1.z))) ? v2 : v1; n = normalize(cross(H, V)); if (n.z < 0.0) n = -n; x = (uOjo * vec4(p, 1.0)).xyz; n = mat3(uOjo) * n; float M = 0.0; for (int i = 0; i < 12; i++) { float an = float(i) * 2.4, ra = 1.2 + 0.42 * float(i); M += textureLod(uFluZ, v + e * ra * vec2(cos(an), sin(an)), 0.0).a; } q.a = ss(0.42, 0.98, M / 12.0); return true; }
`;
