import * as THREE from 'three';
import { COMUN as GAL, crearChoque, S, simular } from '../../cruce/choque';
import { centro, crearCuerda, DIR, LB, R } from '../../cruce/cuerda';
import { crearFinales } from '../../cruce/finales';
import { crearAzul, hiloAzul, hilos, mix, pista, puntos, ss, telon, u1, u3, U, VOL, VOLU, type Uni } from '../luz';
import { CRUCE, ELIGE, PUNTAS, type Acto, type Ctx, type Pieza } from '../acto';
import { rotulo } from '../hitos';
import { CIELO, ultimaVista } from './solmuere';

/**
 * The two galaxies fall on each other, their stars become threads, the threads one rope, and the
 * rope opens in four (GUION 55–58): the crossing's test, with your proton in it. What divides in
 * four is its thread.
 */
/** The act's seconds → the test's. (Its beginning is new, and the fork stays open longer.) */
const tt = pista([[-8, -14], [0, -5], [16, 13], [35, 32], [62, 55.5], [CRUCE, 60], [ELIGE, 74], [98, 82.6], [108, 92.6]]);
const CR = 60, EL = 74, ENTRA = 83;
export const ENTRADA = 98;

const simT = pista([[-5, 0.07, 0.012], [0, 0.2, 0.012], [7, 0.33, 0.03], [13, 0.46, 0.055], [18, 0.6, 0.07], [22, 0.82, 0.09], [27, 1.35, 0.13], [32, 1.9, 0.13], [36, 2.35, 0.14], [41, 3.0, 0.22], [47, 3.95, 0.5]]);
/** How much it goes with our galaxy, where from there, what it looks at (0: Andromeda, 1: the middle), lens and roll. */
const ojo = pista([
  [-5, 1, -14.5, 3.4, 13, 0, 58, -0.14], [0, 1, -12.8, 2.0, 11.0, 0, 50, -0.10], [7, 1, -12.5, 2.4, 11.5, 0, 50, -0.05], [13, 1, -15, 6, 14.5, 0.15, 58, 0.04],
  [18, 0.6, -21, 13, 21, 0.7, 60, 0.08], [22, 0.15, -20, 15, 27, 1, 60, 0.05], [27, 0, -4, 20, 45, 1, 58, 0], [32, 0, 12, 13, 38, 1, 56, -0.06], [36, 0, 9, 8, 25, 1, 58, -0.04], [41, 0, 2, 5, 19, 1, 62, 0], [47, 0, 0, 0.6, 5, 1, 70, 0.1],
]);
/** Where along the rope, the lens, how it turns, how high over it and how far ahead it looks. */
const riel = pista([[43, -205, 76, 0.0, 0.3, 26], [50, -138, 70, 0.6, 0.4, 26], [55, -92, 64, 1.0, 4, 34], [60, -50, 60, 1.0, 10, 62], [66, -33, 60, 1.0, 12, 80], [EL, -22, 62, 1.0, 10, 74], [77.5, 6, 68, 1.0, 4, 34], [80.5, 50, 76, 1.0, 0.5, 26], [84, 108, 84, 1.0, 0.3, 26]]);

const X = { uDe: u1(8), uCieA: u1(), uBase: { value: new THREE.Matrix3() }, uM0: u3(), uNube: u1(), uPaso: u1(), uAzA: u1() };
const H = hiloAzul();
let ch: ReturnType<typeof crearChoque>, cu: ReturnType<typeof crearCuerda>, fi: ReturnType<typeof crearFinales>;
let P: Record<'cielo' | 'nube' | 'lejos' | 'capa' | 'azul' | 'cuatro', Pieza & { u?: Uni }>, todas: Pieza[] = [], sigue: (t: number, o: THREE.Vector3) => THREE.Vector3;
const a = new THREE.Vector3(), m0 = new THREE.Vector3(), m1 = new THREE.Vector3(), mira = new THREE.Vector3(), pr = new THREE.Vector3(), v = new THREE.Vector3(), qv = new THREE.Quaternion(), vista = ultimaVista(), base0 = new THREE.Quaternion();

/** The star your proton is in: one of ours that ends deep in the galaxy the two become, and is never lost of sight. */
function elegida(s: Awaited<ReturnType<typeof simular>>) {
  const hf = THREE.DataUtils.fromHalfFloat, F = s.cuadros - 1;
  const en = (i: number, t: number, o: THREE.Vector3) => {
    const f = Math.min(1, Math.max(0, t / s.tmax)) * F, k = Math.min(Math.floor(f), F - 1), x = f - k, y = [Math.max(k - 1, 0), k, k + 1, Math.min(k + 2, F)], w = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      const h = y.map((g) => hf(s.pos[(g * s.filas * s.ancho + i) * 4 + c]) + s.cen[g * 8 + (i & 1) * 4 + c]);
      w[c] = h[1] + 0.5 * x * (h[2] - h[0] + x * (2 * h[0] - 5 * h[1] + 4 * h[2] - h[3] + x * (3 * (h[1] - h[2]) + h[3] - h[0])));
    }
    return o.set(w[0], w[1], w[2]);
  };
  let mejor = 1e9, yo = 0;
  for (let i = 0; i < Math.min(s.n, 9000); i += 2) {
    if (s.dat[i * 4] < 0.4 || s.dat[i * 4 + 1] < 5 || s.dat[i * 4 + 1] > 11) continue;
    let mal = 0;
    for (const t of [0.1, 0.3, 0.5, 0.75, 1.1, 1.6, 2.2, 2.7, 3.2]) {
      en(i, t, a);
      if (t < 0.6) { ch.centro(0, t, m0); v.copy(a).sub(m0); mal += Math.max(0, v.dot(m1.set(-0.77, 0, 0.64)) - 2) * 2; mal += Math.max(0, 6 - v.length()); } else mal += Math.max(0, a.length() - (t > 2.5 ? 4 : 13)) * (t > 2.5 ? 5 : 2);
      if (mal > mejor) break;
    }
    if (mal < mejor) { mejor = mal; yo = i; }
  }
  return { yo, sigue: (t: number, o: THREE.Vector3) => en(yo, t, o) };
}

function ojoEn(t: number, asp: number, amb: number): [number, number] {
  const [st] = simT(t), q = ojo(t);
  ch.centro(0, st, m0); ch.centro(1, st, m1);
  a.copy(m0).multiplyScalar(q[0]).add(mira.set(q[1], q[2], q[3]));
  mira.copy(m1).multiplyScalar(1 - q[4]);
  if (asp < 1) a.multiplyScalar(1 + 0.25 * ss(12, 20, t) * (1 - ss(38, 44, t)));
  return [q[5], q[6] + 0.01 * Math.sin(amb * 0.2)];
}

export const cruce: Acto = {
  id: 'cruce', dura: ENTRADA,
  voces: [[1, 7, 'Andrómeda se acerca', 'Andrómeda viene hacia nosotros. Quizá choquemos.'], [7.4, 15, 'Andrómeda se acerca', 'Andrómeda crece en el cielo hasta llenarlo.'], [17, 29, 'El choque', 'Las estrellas casi nunca chocan: están demasiado lejos. Las galaxias, sí.'], [36.5, 48, 'Una sola galaxia', 'Si chocan, las dos se vuelven una.'], [62.5, 87, '¿Cómo termina?', 'Desde aquí, nadie está seguro.']],
  eras: [[0, 'Andrómeda se acerca', 'V', 'T'], [16, 'El choque', 'V', 'T'], [35, 'Una sola galaxia', 'V', 'T'], [62, '¿Cómo termina?', 'VI', 'E']],
  placa(g, u, t, _c, ti) { const k = ss(8, 9.5, t) * (1 - ss(14, 15.5, t)); if (k > 0.01) rotulo(g, u, g.canvas.width / 2, g.canvas.height * 0.1, 'probabilidad de fusión ≈ 50 % en 10 000 millones de años (Sawala et al., 2025)', 9.5, ti, 0.8 * k, false); },
  hora: (t) => [3, pista([[0, 9.892], [16, 9.95], [35, 9.99], [50, 10.03], [98, 10.2]])(t)[0]],
  escena: (t) => (t < 16 ? 'Andrómeda se acerca' : t < 35 ? 'El choque' : t < 56 ? 'Una sola galaxia' : 'La expansión acelera'),
  async crear(c) {
    const q = c.movil ? 0.4 : 1, s = await simular({ n: c.movil ? 16384 : 40960, cuadros: 160, tmax: 4 });
    ch = crearChoque(s, 4, Math.floor(30000 * q), c.movil ? 7 : 9, Math.floor(7000 * q));
    cu = crearCuerda(Math.floor(3600 * q), c.movil ? 60 : 90, Math.floor(26000 * q));
    fi = crearFinales(4, 1, 1, c.movil);
    const el = elegida(s); sigue = el.sigue;
    const gasRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }), gasE = new THREE.Scene();
    gasE.add(ch.gas);
    const capa = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: gasRT.texture } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main() { gl_FragColor = vec4(max(texture2D(t, v).rgb, 0.0), 1.0); }', depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
    capa.frustumCulled = false;
    const uX = X as unknown as Uni, le = telon('uniform float uLejos; vec4 cielo(vec3 d, vec2 uv) { vec3 q = d * 70.0, i = floor(q), f = fract(q) - 0.5; float n = fract(sin(dot(i, vec3(127.1, 311.7, 74.7))) * 43758.5453), m = fract(n * 731.3); vec3 o = (vec3(fract(n * 13.7), fract(n * 91.3), fract(n * 57.1)) - 0.5) * 0.6; float s = step(0.90, n) * exp(-dot(f - o, f - o) * 120.0) * (0.25 + m * m); return vec4(mix(vec3(1.0, 0.7, 0.45), vec3(0.6, 0.75, 1.0), m) * s * 0.5 * uLejos, 0.0); }', { uLejos: { value: 0.4 } });
    P = {
      // The sky of a moment ago, until ours covers it.
      cielo: puntos(Math.floor(5200 * c.q), `uniform mat3 uBase; uniform float uCieA; ${CIELO} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec3 n; cielo0(id, n, c, s, a); p = uCam + uBase * n * 5000.0; a *= uCieA; }`, uX, 8),
      // The Large Magellanic Cloud fell first: what is left of it is a ribbon across the sky.
      nube: puntos(Math.floor(34000 * q), `${VOL} uniform vec3 uM0; uniform float uNube, uPaso;
        void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { vec4 h = h4(id + 70001), g = h4(id + 170001); bool nudo = h.w < 0.16; bool otra = !nudo && g.z < 0.34; float l = nudo ? 0.07 * (h.x + h.y - 1.0) : pow(h.x, 0.85) * 0.98; float f = 2.62 - 2.75 * l + uPaso, r = 16.5 + 6.0 * l + 3.4 * sin(f * 1.3) + 0.7 * sin(l * 7.0 + 0.7) + (otra ? 5.0 * l * l : 0.0), w = nudo ? 1.25 : 0.95 + 2.0 * l * l;
          const vec3 A = vec3(0.60, 0.10, 0.79), B = vec3(0.46, 0.60, -0.36); vec3 N = normalize(cross(A, B)); vec2 d = sqrt(-2.0 * log(1.0 - 0.995 * h.yz)) * cos(6.2832 * g.xy) * w * 0.62; p = uM0 + (A * cos(f) + B * sin(f)) * (r + d.x) + N * (d.y + 2.0 * sin(l * 4.2) + (otra ? 4.0 * l : 0.0)); vec3 no = vo(p * 0.045).rba - 0.45; p += no * 2.4; float grumo = ss(0.36, 0.66, vo(p * 0.032 + 0.3).r);
          bool rosa = g.z > 0.985; c = rosa ? vec3(1.0, 0.30, 0.46) : mix(vec3(0.42, 0.62, 1.0), vec3(0.95, 0.90, 0.84), g.w * g.w * g.w); s = rosa ? 0.13 : 0.030 + 0.06 * pow(g.w, 12.0); a = uNube * (rosa ? 0.7 : 0.62 + 1.6 * pow(g.w, 12.0)) * (nudo ? 1.1 : (1.0 - 0.66 * l) * (0.30 + 1.1 * grumo)); }`, { ...uX, ...(VOLU as unknown as Uni) }, 10),
      lejos: { mesh: le.mesh, u: le.u as unknown as Uni, mirar: (k) => le.mirar(k) },
      capa: { mesh: capa, antes() { const e = c.e, w = Math.ceil(e.W / 3), h = Math.ceil(e.H / 3); if (gasRT.width !== w || gasRT.height !== h) gasRT.setSize(w, h); e.renderer.setRenderTarget(gasRT); e.renderer.clear(); e.renderer.render(gasE, e.camera); e.renderer.setRenderTarget(null); }, soltar() { gasRT.dispose(); ch.gas.geometry.dispose(); (ch.gas.material as THREE.Material).dispose(); for (const x of [S.tSim, S.tDat, S.tCen]) { x.value?.dispose(); x.value = null; } } },
      azul: crearAzul(`${GAL} vec3 ruta(float q) { return donde(${el.yo}, max(q, 0.0)).xyz; } float suelto(float q) { return 1.0; }`, H, S as unknown as Uni, 260, 9, 1.4),
      // Yours, along the middle of the rope; and where the rope opens, there are four of it.
      cuatro: { ...hilos(36, c.movil ? 180 : 300, `uniform float uS, uAzA, uSolo, uDe; uniform vec2 uAbre; uniform vec4 uVa, uVisto; const vec2 DIR[4] = vec2[4](${DIR.map((d) => `vec2(${d[0].toFixed(2)}, ${d[1].toFixed(2)})`).join(', ')}); const vec3 COL[4] = vec3[4](vec3(0.34, 0.58, 1.0), vec3(0.28, 0.84, 1.0), vec3(0.62, 0.62, 1.0), vec3(0.56, 0.44, 1.0));
        void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int b = id & 3, r = id >> 2, t = r % 3, m = r / 3; float z0 = uS + 0.7, z = z0 + max(min(190.0, ${LB}.0 - z0), 0.0) * pow(k, 1.9), o = 24.0 * (sqrt(1.0 + pow(max(z, 0.0) / 34.0, 2.0)) - 1.0), u = clamp(z / ${LB}.0, 0.0, 1.0);
          vec2 ce = (DIR[b] * o + 5.5 * ss(4.0, 46.0, z) * (1.0 - ss(70.0, ${LB}.0, z)) * vec2(sin(z * 0.062 + float(b) * 2.1), cos(z * 0.055 + float(b) * 1.7))) * uAbre; float f = float(t) * 2.0944 + z * 0.42 + 0.6 * sin(z * 0.11 + float(b)); p = vec3(ce + vec2(cos(f), sin(f)) * (0.17 + 0.16 * u), -z);
          float so = ss(-2.0, 14.0, z), on = pow(0.5 + 0.5 * sin(z * 0.16 - uT * 2.1 + float(b) * 1.3 * so), 4.0), al = min(1.0, uVa.x + uVa.y + uVa.z + uVa.w); c = mix(m == 0 ? vec3(0.62, 0.80, 1.0) : vec3(0.16, 0.42, 1.0), COL[b], 0.55 * so); s = m == 0 ? 0.045 : m == 1 ? 0.16 : 0.75;
          a = uAzA * (m == 0 ? 0.95 : m == 1 ? 0.30 : 0.030) * (0.55 + 0.75 * on) * mix(0.25, 1.0, so) * ss(uDe * 0.35, uDe * 1.3, z - uS) * (1.0 - ss(0.93, 1.0, u)) * mix(1.0, mix(0.30, 2.1, uVa[b]), so * al) * (1.0 + 0.55 * uVisto[b] * so); if (uSolo > 0.0) a *= mix(1.0, step(0.5, uVa[b]), uSolo * so); }`, { ...(R as unknown as Uni), ...uX }, 9), fija: true },
    };
    // How the sky of the last act was turned.
    const k = new THREE.PerspectiveCamera(), [, gi] = ojoEn(-5, 1.8, 0);
    k.position.copy(a); k.lookAt(mira); k.rotateZ(gi); base0.copy(k.quaternion);
    X.uBase.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(qv.copy(base0).multiply(vista.giro.clone().invert())));
    const tel = (x: { mesh: THREE.Mesh; mirar(k: THREE.PerspectiveCamera): void }): Pieza => ({ mesh: x.mesh, mirar: (y) => x.mirar(y) });
    todas = [P.lejos, P.cielo, P.capa, tel(fi.fuego), tel(fi.red), P.nube, ch.estrellas, ch.estelas, cu.hebras, cu.cuentas, cu.bocas, tel(fi.burbuja), tel(fi.ultima), P.azul, P.cuatro];
    // (What the four ends do not use here.)
    for (const o of [fi.estrellas.pts, fi.estelas.mesh, fi.campo, fi.quarks.pts, fi.lazos.mesh]) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
    return todas;
  },
  cuadro(sg, amb, c) {
    const t = tt(sg)[0], est = c.est, b = est.b < 0 ? 0 : est.b, enChoque = t < 44.2, enCuerda = t > 43, asp = c.asp, elegido = t > EL;
    const ver = (x: Pieza, s: boolean) => { (x.pts ?? x.mesh)!.visible = s; };
    ver(ch.estrellas, enChoque); ver(ch.estelas, enChoque); ver(P.capa, enChoque); ver(cu.hebras, enCuerda); ver(cu.cuentas, enCuerda); ver(cu.bocas, enCuerda && t > 50); ver(P.lejos, true);
    X.uCieA.value = 1 - ss(0.5, 6.5, sg); ver(P.cielo, X.uCieA.value > 0.002);
    const nace = ss(0.4, 5, sg);
    P.lejos.u!.uLejos.value = mix(0.4, 0.7, ss(47, 52, t)) * (1 - ss(ENTRA - 2, ENTRA - 0.5, t)) * (1 - ss(42, 44, t) * (1 - ss(47, 50, t))) * nace;
    R.uCerca.value = 5 * ss(EL - 2, EL + 4, t) + 0.001; R.uAbre.value.set(asp < 1 ? 0.62 : 1, asp < 1 ? 1.7 : 1);
    R.uVisto.value.set(est.visto[0], est.visto[1], est.visto[2], est.visto[3]);
    let azul = 0; H.uHiA.value = 0; X.uAzA.value = 0; X.uNube.value = 0;
    if (enChoque) {
      const [st, estela] = simT(t), fuera = 1 - ss(42.2, 45, t);
      S.uSimT.value = st; S.uEstela.value = estela;
      S.uSimA.value = nace * fuera * (1 - 0.6 * ss(35, 41, t)); S.uHiloA.value = nace * fuera * (1 - 0.35 * ss(35, 41, t)); S.uGasA.value = nace * fuera * (1 - 0.85 * ss(34, 41, t));
      S.uTubo.value = 26 * ss(38, 47, t) ** 2;
      const [fov, giro] = ojoEn(t, asp, amb * ss(0, 4, sg));
      X.uM0.value.copy(m0); X.uNube.value = 0.62 * ss(0.6, 4, sg) * (1 - ss(10, 19, sg)); X.uPaso.value = 0.028 * sg;
      c.camara(a, mira, mix(vista.fov, fov, ss(0, 5.5, sg)), giro);
      // It was in what the Sun let go; now it is somewhere in ours.
      sigue(st, pr); pr.multiplyScalar(1 - ss(39.5, 43.4, t)); const k = ss(0.3, 6, sg);
      if (k < 1) { v.copy(vista.azul).applyQuaternion(c.e.camera.quaternion).multiplyScalar(14).add(a); v.lerp(pr, k); pr.copy(v); }
      const de = Math.min(pr.distanceTo(a), 40); H.uHiT.value = st; H.uHiL.value = Math.min(st - 0.01, mix(0.16, 0.5, ss(13, 30, t))); H.uHiR.value = de * 0.006; H.uHiV.value = 46; H.uHiG.value = de * 0.085; H.uHiF.value = 0;
      H.uHiA.value = 0.75 * ss(5, 8, sg) * (1 - ss(38, 40.5, t)); azul = 1 - ss(42, 43.8, t);
    }
    R.uA.value = ss(43, 46.2, t) * (1 - ss(ENTRA - 1.7, ENTRA - 0.4, t)) * mix(1, 0.62, ss(53, 60, t) * (1 - ss(EL + 2, EL + 6, t)));
    if (t > 44.2) {
      const [s, fov, g, alto, lejosV] = riel(t), k = ss(EL - 1, EL + 5, t);
      R.uS.value = s;
      centro(b, s, a).lerp(m0.set(0, 0, -s), 1 - k);
      centro(b, s + lejosV, mira).lerp(m1.set(0, 0, -s - lejosV), 1 - k);
      // Leaning: the frame goes a little towards what you are looking at.
      const L = ss(CR - 3, CR + 1, t) * (1 - k);
      for (let i = 0; i < 4; i++) { centro(i, LB, m0); mira.x += m0.x * est.va[i] * 0.12 * L; mira.y += m0.y * est.va[i] * 0.12 * L; a.x += m0.x * est.va[i] * 0.05 * L; }
      a.x += 0.22 * Math.sin(amb * 0.31); a.y += 0.18 * Math.sin(amb * 0.23) + alto;
      mira.y += 0.22 * alto;
      c.camara(a, mira, fov, (g - 1) * 0.9 + (b < 2 ? 1 : -1) * 0.5 * ss(EL, EL + 3, t) * (1 - ss(EL + 4, EL + 8, t)));
      X.uDe.value = mix(16, 15, ss(50, 58, t)) + 8 * ss(EL + 2, EL + 6, t); const va = s + X.uDe.value;
      centro(b, va, pr).lerp(m0.set(0, 0, -va), 1 - k); azul = ss(44.6, 47, t) * (1 - ss(ENTRA - 1.8, ENTRA - 0.5, t)); X.uAzA.value = azul * mix(0.75, 1, ss(52, 58, t));
    }
    R.uVa.value.set(est.va[0], est.va[1], est.va[2], est.va[3]);
    R.uSolo.value = ss(EL, EL + 3, t);
    if (elegido) { const o = [0, 0, 0, 0]; o[b] = 1; R.uVa.value.set(o[0], o[1], o[2], o[3]); }
    let expo = 1.12;
    for (const x of [fi.fuego, fi.red, fi.burbuja, fi.ultima]) x.mesh.visible = false;
    if (t > 50) { presagios(t, amb, b, c); expo *= 1 - 0.35 * est.va[0] * ss(CR - 3, CR, t) * (1 - ss(EL + 4, EL + 7, t)); }
    c.azul(pr, 0.95 * azul, mix(1, 0.8, ss(4, 10, sg)));
    ver(P.nube, X.uNube.value > 0.002); ver(P.azul, H.uHiA.value > 0.003); ver(P.cuatro, X.uAzA.value > 0.003);
    // The two bulges meet: a breath of light. And at the mouth, one of its colour.
    const bl = 0.5 * Math.exp(-(((t - 44.2) / 0.36) ** 2)), x = boca(t - ENTRA + 0.4, b);
    c.velo(bl + x[0], bl + x[1], bl + x[2]);
    puntas(t, c);
    return { expo, bloom: mix(0.34, 0.5, ss(44, 48, t)), radio: 0.72, umbral: 0.16, vineta: 0.42 * (1 - Math.min(1, (bl + x[0]) * 1.6)), sombra: 0.2 };
  },
};
/** Through the mouth: a breath of its colour, and you are on the other side (`d`: seconds from it). */
export function boca(d: number, b: number): [number, number, number] {
  const k = Math.exp(-((d / 0.8) ** 2)) * [0.30, 0.4, 0.34, 0.45][b], c = [[1, 0.12, 0.02], [0.35, 1, 0.9], [1, 0.62, 0.3], [0.6, 0.3, 1]][b];
  return [c[0] * k, c[1] * k, c[2] * k];
}

/**
 * At the fork each path already ends in its universe, small and far; lean towards one, and it is the
 * whole sky that starts to change.
 */
function presagios(t: number, amb: number, b: number, c: Ctx) {
  const est = c.est, nace = ss(51, 60, t), va = est.va.map((x, i) => (t > EL ? mix(x, i === b ? 1 : 0, ss(EL, EL + 1, t)) : x)), solo = ss(EL, EL + 3, t), se = ss(ENTRA - 1.7, ENTRA - 0.4, t);
  const q = (i: number) => nace * (i === b ? 1 : 1 - solo) * mix(1 - 0.55 * Math.max(...va), 1, va[i]) * (1 - se);
  const rumbo = (i: number) => centro(i, LB, m0).sub(c.e.camera.position).normalize();
  // The cold: the last star, and everything else a little darker.
  fi.ultima.mesh.visible = q(0) > 0.01; fi.ultima.u.uTapa.value = nace * (b === 0 ? 1 : 1 - ss(EL - 0.4, EL + 0.5, t));
  centro(0, LB + 4, m0); fi.ultima.u.uSol.value.set(m0.x, m0.y, m0.z, 11 + 3 * va[0]); fi.ultima.u.uVida.value = nace * (b === 0 ? 1 : 1 - solo) * mix(1 - 0.55 * Math.max(...va), 1, va[0]) * (0.86 + 0.14 * Math.sin(amb * 1.3));
  // The rip: the net of space, giving way around it.
  fi.red.mesh.visible = q(1) > 0.01; rumbo(1);
  fi.red.u.uFocoR.value.set(m0.x, m0.y, m0.z, 0.25 + 0.7 * va[1]); fi.red.u.uRedA.value = 0.8 * q(1) * mix(1, 0.75, va[1]); fi.red.u.uRoto.value = 0.42 + 0.06 * Math.sin(amb * 0.5); fi.red.u.uVuela.value = amb * 0.02;
  // The crunch: fire at the end of the road, and then in the whole sky.
  fi.fuego.mesh.visible = q(2) > 0.01; rumbo(2);
  fi.fuego.u.uFocoF.value.set(m0.x, m0.y, m0.z, 0.23 + 0.75 * va[2]); fi.fuego.u.uCalor.value = q(2) * (0.80 - 0.06 * va[2]); fi.fuego.u.uCae.value = amb * 0.12;
  // The vacuum: the bubble itself, and what it touches is not there any more.
  fi.burbuja.mesh.visible = q(3) > 0.01; centro(3, LB + 3, m0);
  U.uEsf.value.set(m0.x, m0.y, m0.z, q(3) > 0.01 ? mix(14 + 9 * va[3], 12, solo) * ss(0, 0.3, nace * (b === 3 ? 1 : 1 - solo)) : 0);
}
/** Where the four names go. */
function puntas(t: number, c: Ctx) {
  const ve = ss(CR - 5, CR, t) * (1 - ss(EL - 0.5, EL + 1.5, t)), va = c.est.va, otro = Math.max(...va), cam = c.e.camera, w = c.e.size.x, h = c.e.size.y;
  PUNTAS.forEach((o, i) => {
    centro(i, LB, m0); m0.y += i === 1 || i === 2 ? 13 : i === 0 ? -20 - 3 * va[0] : -23 - 9 * va[3]; m0.project(cam);
    centro(i, LB, m1).project(cam);
    o.x = m1.x; o.y = m1.y; o.a = ve * mix(1 - 0.55 * otro, 1, va[i]); o.k = 1 + 0.12 * va[i];
    o.bx = Math.min(w - 70, Math.max(70, (m0.x * 0.5 + 0.5) * w)); o.by = Math.min(h - 50, Math.max(40, (0.5 - m0.y * 0.5) * h));
  });
}
