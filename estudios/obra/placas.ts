import * as THREE from 'three';
import { dir } from '../ahora/lugar';
import { respiro, ss, u1 } from './luz';

/**
 * The plates. Today's map is cut into seven pieces and each one turns whole over the globe. The
 * Atlantic closes with Bullard's rotations (1965); the south is fitted by hand. Before that, nobody
 * is sure: they are only apart.
 */
const RAD = Math.PI / 180, V = (la: number, lo: number) => dir(la * RAD, lo * RAD), Q = () => new THREE.Quaternion();
const rot = (la: number, lo: number, g: number) => Q().setFromAxisAngle(V(la, lo), g * RAD);
/** Takes a place to another, and then turns about it. */
const lleva = (p: [number, number], q: [number, number], g: number) => rot(q[0], q[1], g).multiply(Q().setFromUnitVectors(V(...p), V(...q)));
const por = (...q: THREE.Quaternion[]) => q.reduce((a, b) => a.clone().multiply(b)), YO = Q();
const SEMS: [number, number][][] = [
  [[55, -100], [40, -90], [65, -150], [30, -102], [20, -100], [50, -70], [60, -75], [70, -95], [62, -120], [15, -88], [62, -168], [75, -40], [65, -42], [80, -60], [45, -115], [52, -57], [28, -81], [8.5, -81], [80, -26], [75, -24], [70, -27], [82, -40]],
  [[0, -60], [-20, -55], [-45, -70], [-10, -75], [5, -73], [-5, -42], [10, -68], [-54, -68], [-30, -60]],
  [[0, 20], [20, 0], [20, 25], [-25, 25], [10, 10], [10, 40], [-20, 47], [30, 10], [32, -6], [22, 45], [15, 48], [15, -12], [26, 54], [36, 9], [28, -14]],
  [[50, 10], [60, 40], [60, 100], [40, 100], [50, 80], [30, 110], [65, 170], [15, 103], [41, -4], [60, -5], [65, -18], [0, 110], [0, 101], [36, 62], [38, 35], [36, 138], [10, 123], [28, 58], [75, 60], [78, 20], [40, 22], [38, 15], [68, -178], [22, 95], [38, 75], [3, 103], [30, 68]],
  [[20, 78], [12, 77], [25, 82], [24, 72], [7, 81], [27, 88]],
  [[-90, 0], [-65, -60], ...Array.from({ length: 9 }, (_, k): [number, number] => [-72, k * 40 - 180])],
  [[-25, 135], [-5, 140], [-42, 172], [-32, 120], [-20, 145], [-7, 150], [-15, 125], [-38, 146], [-8, 127]],
];
const NA = rot(67.6, -14, 75), SA = rot(44, -30.6, 57), EU = por(NA, rot(88.5, 27.7, -38)), AN = lleva([-70, 18], [-32, 46], -38), AUR = lleva([-34, 128], [-65, 122], 0), IN = lleva([12, 78], [-28, 53], -38), T = por(rot(0, 90, 22), rot(90, 0, -8));
const JUNTOS = [por(T, NA), por(T, SA), T, por(T, EU), por(T, IN), por(T, AN), por(T, AN, AUR)], GO = lleva([-15, 20], [-52, 60], 70);
const SUELTOS = JUNTOS.map((q, i) => (i === 0 ? lleva([50, -100], [2, -70], 75) : i === 3 ? lleva([58, 60], [40, 8], -70) : por(GO, q)));

export const PL = { uPl: { value: Array.from({ length: 7 }, () => new THREE.Matrix3()) }, uIds: { value: null as THREE.Texture | null }, uTie: { value: null as THREE.Texture | null }, uYa: u1() };
const m4 = new THREE.Matrix4(), q0 = Q(), qa = Q(), qr = Q();
export const plaza = Array.from({ length: 7 }, () => Q());
/** junta: 0 apart, 1 one continent; abre: from then to today. */
export function moverPlacas(junta: number, abre: number) {
  const K = (a: number, b: number) => ss(a, b, abre);
  qa.copy(T).slerp(YO, K(0.1, 0.95));
  for (let i = 0; i < 7; i++) {
    const p = plaza[i];
    if (junta < 1) p.copy(SUELTOS[i]).slerp(JUNTOS[i], ss(0.03 * i, 0.80 + 0.03 * i, junta));
    else if (i === 0) p.copy(NA).slerp(YO, K(0.02, 0.92)).premultiply(qa);
    else if (i === 1) p.copy(SA).slerp(YO, K(0.22, 0.95)).premultiply(qa);
    else if (i === 2) p.copy(qa);
    else if (i === 3) p.copy(EU).slerp(YO, K(0.10, 0.96)).premultiply(qa);
    else if (i === 4) p.copy(IN).slerp(YO, K(0.30, 0.86)).premultiply(qa);
    else p.copy(AN).slerp(YO, K(0.16, 0.80)).premultiply(qa);
    if (i === 6 && junta >= 1) p.multiply(qr.copy(AUR).slerp(YO, K(0.45, 1)));
    PL.uPl.value[i].setFromMatrix4(m4.makeRotationFromQuaternion(q0.copy(p).invert()));
  }
  PL.uYa.value = junta < 1 ? 0 : ss(0.985, 1, abre);
}
/** Which plate is each place of today's map, and where there is ground (r), and near it (g). */
/** (A little in each frame: it is a second of sums.) */
export async function cortar(mapa: THREE.Texture) {
  let hr = performance.now(); const pausa = async () => { if (performance.now() - hr > 7) { await respiro(); hr = performance.now(); } };
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true })!; g.drawImage(mapa.image as HTMLImageElement, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data, ids = new Uint8Array(W * H * 4), l = new Float32Array(W * H), S = SEMS.flatMap((s, i) => s.map((p) => [V(...p), i] as const)), v = new THREE.Vector3();
  const li = (x: number) => (x / 255) ** 2.2, w = 1 / 2;
  for (let y = 0; y < H; y++, await pausa()) for (let x = 0; x < W; x++) {
    const i = y * W + x, r = li(px[i * 4]), b = li(px[i * 4 + 2]), la = 90 - ((y + 0.5) / H) * 180; l[i] = la > 83.6 ? 0 : 1 - ss(0.004, 0.05, b - r) * ss(0.22, 0.10, r);
    if (x % 2 === 0 && y % 2 === 0) { dir(la * RAD, (((x + 0.5) / W) * 360 - 180) * RAD, v); let m = -9, k = 0; for (const [s, j] of S) { const d = s.x * v.x + s.y * v.y + s.z * v.z; if (d > m) { m = d; k = j; } } for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ids[((y + c) * W + x + a) * 4] = k * 30; }
  }
  // Worn soft: the shelf around the ground.
  let a = l; for (let p = 0; p < 6; p++, await pausa()) { const b = new Float32Array(W * H), s = p % 2 ? W : 1; for (let i = 0; i < W * H; i++) { let t = 0; for (let k = -4; k <= 4; k++) t += a[(i + k * s + W * H) % (W * H)]; b[i] = t / 9; } a = b; }
  const d = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) { d[i * 4] = l[i] * 255; d[i * 4 + 1] = a[i] * 255; d[i * 4 + 3] = 255; ids[i * 4 + 3] = 255; }
  const t = (x: Uint8Array, f: THREE.MagnificationTextureFilter) => { const o = new THREE.DataTexture(x, W, H, THREE.RGBAFormat); o.wrapS = THREE.RepeatWrapping; o.minFilter = o.magFilter = f; o.flipY = false; o.needsUpdate = true; return o; };
  void w; PL.uIds.value = t(ids, THREE.NearestFilter); PL.uTie.value = t(d, THREE.LinearFilter);
}
export const PLACAS = /* glsl */ `
  uniform mat3 uPl[7]; uniform sampler2D uIds, uTie; uniform float uYa;
  /** The ground here, whatever plate brought it: where it is in today's map. a: how much ground; b: how near it is. */
  vec4 placa(vec3 n) { vec4 s = vec4(0.5, 0.5, 0.0, 0.0); for (int i = 0; i < 7; i++) { vec3 q = uPl[i] * n; vec2 v = vec2(atan(-q.z, q.x) / 6.2831853 + 0.5, 0.5 + asin(clamp(q.y, -1.0, 1.0)) / 3.14159265), w = vec2(v.x, 1.0 - v.y); if (abs(textureLod(uIds, w, 0.0).r * 8.5 - float(i)) > 0.5) continue; vec2 t = textureLod(uTie, w, 0.0).rg; if (t.r > s.z) { s.xy = v; s.z = t.r; } s.w = max(s.w, t.g); } return s; }
`;
