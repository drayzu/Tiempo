/**
 * The collision, computed: two galaxies as two heavy haloes that fall on each other, and tens of
 * thousands of stars that feel both (Toomre and Toomre, 1972: the stars weigh nothing). The tidal
 * tails, the bridge and the final swarm are not drawn by anyone: they come out of this.
 *
 * Lengths in thousands of light years-ish (the disc's edge is at 15); one unit of time is one turn
 * of the Sun around the galaxy.
 */
export interface Pedido { n: number; cuadros: number; tmax: number }
export interface Simulacion { n: number; ancho: number; filas: number; cuadros: number; tmax: number; pos: Uint16Array; dat: Float32Array; cen: Float32Array }

const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
function half(v: number) {
  f32[0] = v;
  const x = u32[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 0xff) - 112, m = x & 0x7fffff;
  if (e <= 0) return s;
  if (e >= 31) return s | 0x7bff;
  return (s | (e << 10) | (m >>> 13)) + ((m >>> 12) & 1);
}
let sem = 20261224;
const azar = () => { sem = (sem + 0x6d2b79f5) | 0; let t = Math.imul(sem ^ (sem >>> 15), 1 | sem); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - azar())) * Math.cos(6.2831853 * azar());

const V0 = [50, 56], RC = [2.6, 3.0], RT = 46;
/** Pull towards a halo, divided by the distance: a = -k(r) * d. */
const tira = (g: number, r2: number) => {
  const v2 = V0[g] * V0[g];
  if (r2 < RT * RT) return v2 / (r2 + RC[g] * RC[g]);
  const r = Math.sqrt(r2);
  return (v2 * RT * RT * RT) / (RT * RT + RC[g] * RC[g]) / (r2 * r);
};

type V3 = [number, number, number];
/** The plane each disc turns in: two axes. */
const base = (incl: number, nodo: number): [V3, V3, V3] => {
  const ci = Math.cos(incl), si = Math.sin(incl), cn = Math.cos(nodo), sn = Math.sin(nodo);
  return [[cn, 0, sn], [-sn * ci, si, cn * ci], [sn * si, ci, -cn * si]];
};
const PLANO = [base(0.10, 0.3), base(-1.02, 0.75)];

self.onmessage = (ev: MessageEvent<Pedido>) => {
  const { n, cuadros, tmax } = ev.data;
  const ancho = 2048, filas = Math.ceil(n / ancho);
  const SUB = 6, dt = tmax / (cuadros - 1) / SUB;
  // ---- the two centres
  const cen = new Float32Array(cuadros * 2 * 4), fino = new Float32Array(((cuadros - 1) * SUB + 1) * 6);
  const w = [0.44, 0.56];
  let d: V3 = [58, 9, -46], v: V3 = [-69, -7, 77];
  const acel = (p: V3, q: V3): V3 => {
    const r2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2], k = tira(0, r2) + tira(1, r2);
    const roce = 2 * Math.exp(-r2 / 300);
    return [-k * p[0] - roce * q[0], -k * p[1] - roce * q[1], -k * p[2] - roce * q[2]];
  };
  let a = acel(d, v);
  for (let k = 0; k <= (cuadros - 1) * SUB; k++) {
    for (let c = 0; c < 3; c++) { fino[k * 6 + c] = -d[c] * w[1]; fino[k * 6 + 3 + c] = d[c] * w[0]; }
    if (k % SUB === 0) for (let c = 0; c < 3; c++) { cen[(k / SUB) * 8 + c] = -d[c] * w[1]; cen[(k / SUB) * 8 + 4 + c] = d[c] * w[0]; }
    for (let c = 0; c < 3; c++) { v[c] += a[c] * dt * 0.5; d[c] += v[c] * dt; }
    a = acel(d, v);
    for (let c = 0; c < 3; c++) v[c] += a[c] * dt * 0.5;
  }
  // ---- the stars
  const pos = new Uint16Array(ancho * filas * cuadros * 4), dat = new Float32Array(ancho * filas * 4);
  const vc = [0, 1].map((g) => [0, 1, 2].map((c) => (fino[6 + g * 3 + c] - fino[g * 3 + c]) / dt));
  for (let i = 0; i < n; i++) {
    const g = i % 2, [ex, ey, ez] = PLANO[g];
    const bulbo = azar() < 0.17;
    let p: V3, q: V3, tipo = 0, r: number;
    if (bulbo) {
      r = 0.25 + 2.3 * Math.pow(azar(), 1.6) / (1 - 0.55 * azar());
      const cz = 2 * azar() - 1, f = 6.2831853 * azar(), s = Math.sqrt(1 - cz * cz);
      const u: V3 = [s * Math.cos(f), cz * 0.75, s * Math.sin(f)];
      p = [u[0] * r, u[1] * r, u[2] * r];
      const t: V3 = [gauss(), gauss(), gauss()], k = t[0] * u[0] + t[1] * u[1] + t[2] * u[2];
      const h: V3 = [t[0] - k * u[0], t[1] - k * u[1], t[2] - k * u[2]], m = Math.hypot(...h) || 1, vel = Math.sqrt(tira(g, r * r)) * r * 0.92;
      q = [(h[0] / m) * vel, (h[1] / m) * vel, (h[2] / m) * vel];
    } else {
      do r = -3.9 * Math.log((1 - azar()) * (1 - azar() * 0.35)); while (r > 16.5 || r < 0.8);
      const om = Math.sqrt(tira(g, r * r)), brazo = azar() < 0.7;
      // (Wound back, so that the arms are open when the two of them meet.)
      let f = brazo ? -Math.log(r) / 0.31 + (azar() < 0.5 ? 0 : Math.PI) + gauss() * (0.2 + 0.9 / r) : 6.2831853 * azar();
      f -= om * 0.42;
      const alto = gauss() * (0.09 + 0.012 * r), c = Math.cos(f), s = Math.sin(f), vel = om * r;
      const sv = 1.4, ruido: V3 = [gauss() * sv, gauss() * sv * 0.5, gauss() * sv];
      p = [0, 1, 2].map((k) => ex[k] * c * r + ey[k] * s * r + ez[k] * alto) as V3;
      q = [0, 1, 2].map((k) => (-ex[k] * s + ey[k] * c) * vel + ruido[k]) as V3;
      tipo = brazo ? (azar() < 0.1 ? 2 : 1) : 0.5;
    }
    dat.set([tipo, r, Math.pow(azar(), 6), azar()], i * 4);
    let brote = 0;
    // (relative to its own centre: small numbers, so that half floats are enough)
    let X = p[0] + fino[g * 3], Y = p[1] + fino[g * 3 + 1], Z = p[2] + fino[g * 3 + 2];
    let vx = q[0] + vc[g][0], vy = q[1] + vc[g][1], vz = q[2] + vc[g][2];
    let ax = 0, ay = 0, az = 0;
    const fuerza = (k: number) => {
      const o = k * 6;
      const x0 = X - fino[o], y0 = Y - fino[o + 1], z0 = Z - fino[o + 2], x1 = X - fino[o + 3], y1 = Y - fino[o + 4], z1 = Z - fino[o + 5];
      const k0 = tira(0, x0 * x0 + y0 * y0 + z0 * z0), k1 = tira(1, x1 * x1 + y1 * y1 + z1 * z1);
      ax = -k0 * x0 - k1 * x1; ay = -k0 * y0 - k1 * y1; az = -k0 * z0 - k1 * z1;
      return g === 0 ? k1 : k0;
    };
    fuerza(0);
    const col = i % ancho, fil = Math.floor(i / ancho);
    for (let k = 0; k <= (cuadros - 1) * SUB; k++) {
      if (k % SUB === 0) {
        const o = (((k / SUB) * filas + fil) * ancho + col) * 4, c = k * 6 + g * 3;
        pos[o] = half(X - fino[c]); pos[o + 1] = half(Y - fino[c + 1]); pos[o + 2] = half(Z - fino[c + 2]); pos[o + 3] = half(brote);
      }
      if (k === (cuadros - 1) * SUB) break;
      vx += ax * dt * 0.5; vy += ay * dt * 0.5; vz += az * dt * 0.5;
      X += vx * dt; Y += vy * dt; Z += vz * dt;
      const otro = fuerza(k + 1);
      vx += ax * dt * 0.5; vy += ay * dt * 0.5; vz += az * dt * 0.5;
      // Gas squeezed by the other galaxy lights new stars for a while.
      brote += (Math.min(1, otro / 22) - brote) * (otro / 22 > brote ? 0.12 : 0.006);
    }
  }
  const sal: Simulacion = { n, ancho, filas, cuadros, tmax, pos, dat, cen };
  (self as unknown as Worker).postMessage(sal, [pos.buffer, dat.buffer, cen.buffer] as Transferable[]);
};
