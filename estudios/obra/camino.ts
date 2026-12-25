import * as THREE from 'three';

/**
 * A way through space, by its keys [t, x, y, z], the same here and in the shaders: `en(t)` and, in
 * the body of `crearAzul`, `vec3 ruta(float q)`. (Give `u` to whatever uses `glsl`.)
 */
export function camino(ks: number[][], suelto = 1, n = 512) {
  const m = ks.map((k, i) => { const a = ks[Math.max(0, i - 1)], b = ks[Math.min(ks.length - 1, i + 1)], h = b[0] - a[0]; return [1, 2, 3].map((c) => (b[c] - a[c]) / h); });
  const t0 = ks[0][0], t1 = ks[ks.length - 1][0];
  const en = (t: number, o = new THREE.Vector3()) => {
    if (t <= t0) return o.set(ks[0][1], ks[0][2], ks[0][3]);
    if (t >= t1) return o.set(ks[ks.length - 1][1], ks[ks.length - 1][2], ks[ks.length - 1][3]);
    let i = 0; while (t > ks[i + 1][0]) i++;
    const h = ks[i + 1][0] - ks[i][0], x = (t - ks[i][0]) / h, x2 = x * x, x3 = x2 * x, f = (c: number) => (2 * x3 - 3 * x2 + 1) * ks[i][c + 1] + (x3 - 2 * x2 + x) * h * m[i][c] + (3 * x2 - 2 * x3) * ks[i + 1][c + 1] + (x3 - x2) * h * m[i + 1][c];
    return o.set(f(0), f(1), f(2));
  };
  const d = new Float32Array(n * 4), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { en(t0 + ((t1 - t0) * i) / (n - 1), v); d.set([v.x, v.y, v.z, 0], i * 4); }
  const tex = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  return {
    en, u: { uVia: { value: tex } },
    glsl: `uniform sampler2D uVia; vec3 ruta(float q) { float x = clamp((q - ${t0.toFixed(3)}) / ${(t1 - t0).toFixed(3)}, 0.0, 1.0) * ${(n - 1).toFixed(1)}; int i = min(int(x), ${n - 2}); float f = x - float(i); vec3 a = texelFetch(uVia, ivec2(max(i - 1, 0), 0), 0).xyz, b = texelFetch(uVia, ivec2(i, 0), 0).xyz, c = texelFetch(uVia, ivec2(i + 1, 0), 0).xyz, d = texelFetch(uVia, ivec2(min(i + 2, ${n - 1}), 0), 0).xyz; return b + 0.5 * f * (c - a + f * (2.0 * a - 5.0 * b + 4.0 * c - d + f * (3.0 * (b - c) + d - a))); } float suelto(float q) { return ${suelto.toFixed(3)}; }`,
    soltar() { tex.dispose(); },
  };
}
