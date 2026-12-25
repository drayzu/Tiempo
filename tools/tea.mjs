// The giant impact, worked out once: two bodies of rock made of particles that push each other away
// when squeezed (SPH, one fixed kernel) and pull on each other always. Writes estudios/obra/datos/tea.bin:
// header [n, frames], then for each frame x, y, z (int16, /3000) and heat (uint8).
//   node tools/tea.mjs [n] [frames]
import { mkdirSync, writeFileSync } from 'node:fs';
const NT = +(process.argv[2] ?? 4500), CUADROS = +(process.argv[3] ?? 56), T = 18, MT = 0.13, G = 1;
const RT = MT ** (1 / 3);
let semilla = 7; const az = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
function bola(n, R) { // a face-centred lattice, cut round
  let a = R * (4.1888 / n * 4) ** (1 / 3), v = [];
  for (let paso = 0; paso < 40; paso++) { v = []; const k = Math.ceil(R / a) + 1; for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) for (let l = -k; l <= k; l++) for (const [x, y, z] of [[0, 0, 0], [.5, .5, 0], [.5, 0, .5], [0, .5, .5]]) { const p = [(i + x + .13) * a, (j + y + .07) * a, (l + z + .21) * a]; if (Math.hypot(...p) < R) v.push(p); } if (Math.abs(v.length - n) < n * 0.004) break; a *= (v.length / n) ** (1 / 3); }
  return v;
}
const nT = Math.round(NT * MT / (1 + MT)), A = bola(NT - nT, 1), B = bola(nT, RT), N = A.length + B.length, m = (1 + MT) / N;
const x = new Float64Array(N * 3), v = new Float64Array(N * 3), a = new Float64Array(N * 3), g = new Float64Array(N * 3), rho = new Float64Array(N), P = new Float64Array(N), u = new Float64Array(N);
A.forEach((p, i) => x.set(p, i * 3)); B.forEach((p, i) => x.set(p, (A.length + i) * 3));
const esp = (4.1888 / A.length) ** (1 / 3), h = 1.25 * esp, h2 = 4 * h * h, sig = 1 / (Math.PI * h ** 3), rho0 = 1 / 4.1888, C2 = 5.2, K = rho0 * C2 / 3;
const W = (q) => q < 1 ? sig * (1 - 1.5 * q * q + .75 * q * q * q) : q < 2 ? sig * .25 * (2 - q) ** 3 : 0, dW = (q) => q < 1 ? sig / h * (-3 * q + 2.25 * q * q) : q < 2 ? -sig / h * .75 * (2 - q) ** 2 : 0;
let grupo = true; // (Before they meet, each one settles alone.)
function vecinos(f) {
  const c = 2 * h, mapa = new Map(), sig2 = new Int32Array(N).fill(-1), cx = new Int32Array(N), cy = new Int32Array(N), cz = new Int32Array(N), cl = (i, j, k) => (i + 512) * 1048576 + (j + 512) * 1024 + (k + 512);
  for (let i = 0; i < N; i++) { cx[i] = Math.max(-500, Math.min(500, Math.floor(x[i * 3] / c))); cy[i] = Math.max(-500, Math.min(500, Math.floor(x[i * 3 + 1] / c))); cz[i] = Math.max(-500, Math.min(500, Math.floor(x[i * 3 + 2] / c))); const k = cl(cx[i], cy[i], cz[i]); sig2[i] = mapa.has(k) ? mapa.get(k) : -1; mapa.set(k, i); }
  for (let i = 0; i < N; i++) for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) { let j = mapa.get(cl(cx[i] + p, cy[i] + q, cz[i] + r)); if (j === undefined) continue; for (; j >= 0; j = sig2[j]) { if (j <= i || (grupo && (i < A.length) !== (j < A.length))) continue; const dx = x[i * 3] - x[j * 3], dy = x[i * 3 + 1] - x[j * 3 + 1], dz = x[i * 3 + 2] - x[j * 3 + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < h2) f(i, j, dx, dy, dz, Math.sqrt(d2)); } }
}
function gravedad() {
  g.fill(0); const e2 = (0.6 * esp) ** 2;
  for (let i = 0; i < N; i++) { const xi = x[i * 3], yi = x[i * 3 + 1], zi = x[i * 3 + 2]; let ax = 0, ay = 0, zz = 0; const fin = grupo && i < A.length ? A.length : N; for (let j = i + 1; j < fin; j++) { const dx = x[j * 3] - xi, dy = x[j * 3 + 1] - yi, dz = x[j * 3 + 2] - zi, d2 = dx * dx + dy * dy + dz * dz + e2, f = G * m / (d2 * Math.sqrt(d2)); ax += f * dx; ay += f * dy; zz += f * dz; g[j * 3] -= f * dx; g[j * 3 + 1] -= f * dy; g[j * 3 + 2] -= f * dz; } g[i * 3] += ax; g[i * 3 + 1] += ay; g[i * 3 + 2] += zz; }
}
let rN = 1;
function fuerzas(calor) {
  rho.fill(m * W(0)); vecinos((i, j, dx, dy, dz, d) => { const w = m * W(d / h); rho[i] += w; rho[j] += w; });
  if (rN === 1) { const s = [...rho].sort((p, q) => q - p); rN = s[Math.floor(N * .25)] / rho0; }
  for (let i = 0; i < N; i++) { const s = rho[i] / (rho0 * rN); P[i] = Math.max(0, K * (s ** 3 - 1)); }
  a.set(g);
  vecinos((i, j, dx, dy, dz, d) => { if (d < 1e-9) return; const vx = v[i * 3] - v[j * 3], vy = v[i * 3 + 1] - v[j * 3 + 1], vz = v[i * 3 + 2] - v[j * 3 + 2], vr = vx * dx + vy * dy + vz * dz; let pi = 0; if (vr < 0) { const mu = h * vr / (d * d + .01 * h * h), rm = .5 * (rho[i] + rho[j]); pi = (-1.0 * Math.sqrt(C2) * mu + 2 * mu * mu) / rm; } const f = m * (P[i] / rho[i] ** 2 + P[j] / rho[j] ** 2 + pi) * dW(d / h) / d; a[i * 3] -= f * dx; a[i * 3 + 1] -= f * dy; a[i * 3 + 2] -= f * dz; a[j * 3] += f * dx; a[j * 3 + 1] += f * dy; a[j * 3 + 2] += f * dz; if (calor) { const q = .5 * m * pi * dW(d / h) / d * vr * dt; if (q > 0) { u[i] += q; u[j] += q; } } });
}
let dt = .22 * h / Math.sqrt(C2 * 1.4);
function andar(pasos, freno, calor, cada) { for (let s = 0; s < pasos; s++) { if (s % 3 === 0) gravedad(); fuerzas(calor); for (let i = 0; i < N * 3; i++) { v[i] = (v[i] + a[i] * dt) * freno; x[i] += v[i] * dt; } cada?.(s); } }
console.time('reposo'); andar(260, .96, false); console.timeEnd('reposo');
// They come together: grazing, a little faster than they would fall.
const d0 = 1.95, v0 = Math.sqrt(2 * 1.13 / d0 + .12), sen = .75 * 1.5 * Math.sqrt(2 * 1.13 / 1.5 + .12) / (d0 * v0), cos = Math.sqrt(1 - sen * sen), fT = 1 / 1.13, fE = MT / 1.13;
for (let i = 0; i < N; i++) { const T1 = i >= A.length, k = T1 ? fT : -fE; x[i * 3] += k * d0; v[i * 3] = -k * v0 * cos; v[i * 3 + 1] = 0; v[i * 3 + 2] = -k * v0 * sen; }
grupo = false; u.fill(0);
const pasos = Math.ceil(T / dt), guarda = [], cadaN = pasos / (CUADROS - 1), t0 = Date.now(); let prox = 0;
const foto = () => guarda.push([Float32Array.from(x), Float32Array.from(u)]);
foto(); prox = cadaN;
andar(pasos, 1, true, (s) => { if (s + 1 >= prox - 1e-6 && guarda.length < CUADROS) { foto(); prox += cadaN; } });
while (guarda.length < CUADROS) foto();
const us = [...u].sort((p, q) => p - q), uM = us[Math.floor(N * .97)], bin = Buffer.alloc(4 + N * CUADROS * 7);
bin.writeUInt16LE(N, 0); bin.writeUInt16LE(CUADROS, 2); let o = 4;
for (const [X, U] of guarda) { for (let i = 0; i < N * 3; i++) { bin.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(X[i] * 3000))), o); o += 2; } for (let i = 0; i < N; i++) bin[o++] = Math.min(255, Math.round(255 * Math.sqrt(U[i] / uM))); }
mkdirSync('estudios/obra/datos', { recursive: true }); writeFileSync('estudios/obra/datos/tea.bin', bin);
const lej = [1.5, 2, 3, 5, 10].map((r) => { let k = 0; for (let i = 0; i < N; i++) if (Math.hypot(x[i * 3], x[i * 3 + 1], x[i * 3 + 2]) > r) k++; return `>${r}: ${k}`; });
console.log({ N, dt, pasos, s: (Date.now() - t0) / 1000, uM, kB: bin.length / 1024, rN, lejos: lej.join('  ') });
