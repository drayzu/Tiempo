import * as THREE from 'three';
import { h4, NODOS, nodo } from '../luz';

/** The web of gas: the drawing of the seeds, now in space (a cell is 9 units; the middle node is ours). */
export const PASO = 9;
export const nudo = (i: number, j: number, o = new THREE.Vector3()) => { const [x, y, m] = nodo(i, j), c = (v: number) => ((v % 16) + 16) % 16; o.set(x * PASO, i === 0 && j === 0 ? 0 : (h4(c(i) * 41 + c(j) * 1019 + 777)[0] - 0.5) * 7, y * PASO); return { p: o, m }; };
export const RED = /* glsl */ `${NODOS}
  vec3 esferaR(vec4 h) { float cz = 2.0 * h.x - 1.0, f = h.y * 6.2832; return vec3(sqrt(max(1.0 - cz * cz, 0.0)) * vec2(cos(f), sin(f)), cz); }
  vec4 nudo(ivec2 c) { vec3 n = nodo(c); float y = c == ivec2(0) ? 0.0 : (h4(celda(c.x) * 41 + celda(c.y) * 1019 + 777).x - 0.5) * 7.0; return vec4(n.x * 9.0, y, n.y * 9.0, n.z); }
  /** A place in the web: which node (cual), how near a node it is (junto). */
  vec3 enRed(int id, int lado, out float junto, out ivec2 cual) {
    vec4 h = h4(id * 3 + 1301), g = h4(id * 3 + 91302), w = h4(id * 3 + 191303); ivec2 c = ivec2(floor((h.xy - 0.5) * float(2 * lado + 1) + 0.5)); cual = c; vec4 A = nudo(c); vec3 n = esferaR(g);
    if (h.z < 0.34) { float r = pow(g.z, 2.4) * 3.1 * (0.5 + 0.7 * A.w); junto = 1.0 - r / 3.7; return A.xyz + n * r * vec3(1.0, 0.75, 1.0); }
    int e = int(h.w * 2.6); if (e == 2 && h4(celda(c.x) * 31 + celda(c.y) * 577).w > 0.4) e = 0; ivec2 c2 = c + (e == 0 ? ivec2(1, 0) : e == 1 ? ivec2(0, 1) : ivec2(1, 1)); vec4 B = nudo(c2); float t = g.w, z = min(t, 1.0 - t); vec3 v = normalize(B.xyz - A.xyz), e1 = normalize(cross(v, vec3(0.1, 0.98, 0.15))), e2 = cross(v, e1); vec4 k = h4(celda(c.x) * 7 + celda(c.y) * 331 + e * 5003 + 17);
    float an = pow(w.x, 1.6) * (0.55 + 0.9 * z) * 1.15, f = w.y * 6.2832; junto = ss(0.28, 0.0, z) * 0.6; if (t > 0.5) cual = c2;
    return mix(A.xyz, B.xyz, t) + (e1 * (k.x - 0.5) + e2 * (k.y - 0.5)) * 5.0 * sin(3.1416 * t) + (e1 * sin(t * 9.0 + k.z * 6.0) + e2 * cos(t * 7.0 + k.w * 6.0)) * 0.35 * sin(3.1416 * t) + (e1 * cos(f) + e2 * sin(f)) * an;
  }
`;
/** The same nodes, painted once (for the sheets, that ask for them many times). */
export const nudosT = (() => { const d = new Float32Array(16 * 16 * 4), v = new THREE.Vector3(); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const n = nudo(i, j, v); d.set([v.x - i * PASO, v.y, v.z - j * PASO, n.m], (j * 16 + i) * 4); } const t = new THREE.DataTexture(d, 16, 16, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; })();
export const NUDOST = /* glsl */ `uniform sampler2D uNudos; vec4 nudoT(ivec2 c) { vec4 n = texelFetch(uNudos, ivec2((c.x + 64) % 16, (c.y + 64) % 16), 0); return vec4(n.xyz + vec3(float(c.x), 0.0, float(c.y)) * 9.0, n.w); }`;
