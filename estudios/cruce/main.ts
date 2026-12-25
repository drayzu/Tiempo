import * as THREE from 'three';
import '@fontsource/instrument-serif';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { crearSonido } from '../../src/engine/sonido';
import { crearEscenario } from './escenario';
import { clamp, mix, pista, ss, telon, U } from './comun';
import { crearChoque, S, simular } from './choque';
import { centro, crearCuerda, LB, R } from './cuerda';
import { crearFinales, F } from './finales';

/**
 * A test on its own page: the two galaxies fall on each other, their stars become threads, the
 * threads one rope, and the rope opens in four. Leaning towards one is choosing it: there is no
 * panel and the page never reloads. The published journey does not use any of this.
 *
 * Everything is a function of `t` (seconds) and of the ending `b`, so it runs both ways.
 */
const params = new URLSearchParams(location.search);
const cap = /^(\d+)x(\d+)$/.exec(params.get('cap') ?? '');
const fijo = cap ? { w: +cap[1], h: +cap[2] } : null;
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const canvas = $<HTMLCanvasElement>('#scene');
const movil = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 500;
const e = crearEscenario(canvas, fijo, movil ? 1.25 : 1.5);
e.camera.near = 0.02; e.camera.far = 60000;
e.acabado.uniforms.uVignette.value = 0.42;
e.acabado.uniforms.uGrain.value = 0.022;

export const CRUCE = 60, ELIGE = 74, ENTRA = 83;
/** When each ending is over. */
const fin = (b: number) => ENTRA + [31, 31, 31.5, 25.5][Math.max(0, b)];
const RAD = Math.PI / 180;

// ---- The journey.
/** t → turns of the Sun, and how long the trails are. */
const simT = pista([[0, 0.2, 0.012], [7, 0.33, 0.03], [13, 0.46, 0.055], [18, 0.6, 0.07], [22, 0.82, 0.09], [27, 1.35, 0.13], [32, 1.9, 0.13], [36, 2.35, 0.14], [41, 3.0, 0.22], [47, 3.95, 0.5]]);
/** How much it goes with our galaxy, where from there, what it looks at (0: Andromeda, 1: the middle), lens and roll. */
const ojo = pista([
  [0, 1, -12.5, 1.5, 10.5, 0, 46, -0.10], [7, 1, -12.5, 2.4, 11.5, 0, 50, -0.05], [13, 1, -15, 6, 14.5, 0.15, 58, 0.04],
  [18, 0.6, -21, 13, 21, 0.7, 60, 0.08], [22, 0.15, -20, 15, 27, 1, 60, 0.05], [27, 0, -4, 20, 45, 1, 58, 0], [32, 0, 12, 13, 38, 1, 56, -0.06], [36, 0, 9, 8, 25, 1, 58, -0.04], [41, 0, 2, 5, 19, 1, 62, 0], [47, 0, 0, 0.6, 5, 1, 70, 0.1],
]);
/** Where along the rope, the lens, how it turns, how high over it and how far ahead it looks. */
const riel = pista([[43, -205, 76, 0.0, 0.3, 26], [50, -138, 70, 0.6, 0.4, 26], [55, -92, 64, 1.0, 4, 34], [60, -50, 60, 1.0, 10, 62], [66, -33, 60, 1.0, 12, 80], [ELIGE, -22, 62, 1.0, 10, 74], [77.5, 6, 68, 1.0, 4, 34], [80.5, 50, 76, 1.0, 0.5, 26], [84, 108, 84, 1.0, 0.3, 26]]);
/** Each ending has its own way of looking. */
const OJOS = [
  pista([[0, 9, 13, 46], [9, 6, 8, 34], [17, 2.5, 3, 18], [23, 0.4, 0.5, 5.5], [27, 0.05, 0.1, 2.6], [31, 0, 0, 2.35]]),
  pista([[0, 12, 13, 46], [6, 8, 7, 30], [11, 3, 3, 15], [17, 0, 0.4, 7], [22, 0, 0, 4.4], [31, 0, 0, 3.8]]),
  pista([[0, 8, 12, 48], [9, 4, 7, 38], [18, 0, 3, 27], [27, 0, 0, 13], [31, 0, 0, 10]]),
  pista([[0, -7, 8, 50], [14, -4, 7, 45], [31, -1, 5, 41]]),
];
const BURB = new THREE.Vector3(-92, 46, -330);
const radio = (T: number) => (T < 3.5 ? 0 : 0.6 + 15.6 * (T - 3.5) + 0.45 * (T - 3.5) ** 2);

type Voz = [number, number, string, string, string?];
const VOZ: Voz[] = [
  [1.5, 11.5, 'Andrómeda se acerca', 'Andrómeda crece en el cielo hasta llenarlo.', 'dentro de 10^9 años'],
  [14, 26, 'El choque', 'Las estrellas casi nunca chocan: están demasiado lejos. Las galaxias, sí.', 'dentro de 10^9 años'],
  [33, 43, 'Una sola galaxia', 'Si chocan, las dos se vuelven una.', 'dentro de 10^10 años'],
  [55.5, 73, '¿Cómo termina?', 'Desde aquí, nadie está seguro.', 't = ?'],
];
const VOCES: Voz[][] = [
  [[1, 9, 'Un cielo con una sola galaxia', 'Las demás galaxias se alejan hasta perderse. Quien viva aquí no sabrá que hubo un Big Bang.', 'frio'], [18, 27.6, 'La última estrella', 'Se apaga la última estrella. Nadie volverá a ver un amanecer.', 'frio']],
  [[0.8, 6, 'El Gran Desgarro', 'Si la energía oscura crece sin freno, la expansión lo rompe todo, de lo grande a lo pequeño.'], [6.6, 12, 'Faltan 60 millones de años', 'La galaxia se deshace.'], [21.5, 28, 'Faltan 10⁻¹⁹ segundos', 'Se rompen los átomos, y tu protón con ellos. Después, el espacio.']],
  [[0.8, 7, 'El Gran Colapso', 'Si la energía oscura se debilita, todo vuelve a caer, y a calentarse.'], [8.5, 15.5, 'Todo vuelve a caer', 'Las galaxias regresan y el cielo empieza a brillar.'], [18, 26, 'De vuelta a la niebla', 'Todo vuelve a ser fuego, como al principio. ¿Un final, o un comienzo?']],
  [[0.8, 9, 'El vacío que decae', 'Si nuestro vacío no es el más estable, una burbuja de otro vacío podría nacer en cualquier parte.'], [14, 22.5, 'Sin aviso', 'Viaja casi a la velocidad de la luz: nadie la vería venir.']],
];
/** The moment's sound, in the score of the piece. */
const SONIDO = [['Un cielo con una sola galaxia', 'La última estrella'], ['Faltan 60 millones de años', 'Faltan 10⁻¹⁹ segundos'], ['Todo vuelve a caer', 'De vuelta a la niebla'], ['vacio', 'Sin aviso']];

const est = { t: Number(params.get('t') ?? 0), b: Number(params.get('b') ?? -1), va: [0, 0, 0, 0], visto: [0, 0, 0, 0], marcha: false, vuelve: false };
let ch: ReturnType<typeof crearChoque>, cu: ReturnType<typeof crearCuerda>, fi: ReturnType<typeof crearFinales>;
const velo = telon('uniform vec3 uVelo; vec4 cielo(vec3 d, vec2 uv) { return vec4(uVelo, 0.0); }', { uVelo: { value: new THREE.Vector3() } });
/** What was always behind: a very old, very faint light. */
const lejos = telon('uniform float uLejos; vec4 cielo(vec3 d, vec2 uv) { vec3 q = d * 70.0, i = floor(q), f = fract(q) - 0.5; float n = fract(sin(dot(i, vec3(127.1, 311.7, 74.7))) * 43758.5453), m = fract(n * 731.3); vec3 o = (vec3(fract(n * 13.7), fract(n * 91.3), fract(n * 57.1)) - 0.5) * 0.6; float s = step(0.90, n) * exp(-dot(f - o, f - o) * 120.0) * (0.25 + m * m); return vec4(mix(vec3(1.0, 0.7, 0.45), vec3(0.6, 0.75, 1.0), m) * s * 0.5 * uLejos, 0.0); }', { uLejos: { value: 0.4 } });
const gasRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
const gasE = new THREE.Scene();
const capa = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: gasRT.texture } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main() { gl_FragColor = vec4(max(texture2D(t, v).rgb, 0.0), 1.0); }', depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
capa.frustumCulled = false;

const a = new THREE.Vector3(), m0 = new THREE.Vector3(), m1 = new THREE.Vector3(), mira = new THREE.Vector3();
const bot = [...document.querySelectorAll<HTMLButtonElement>('#cruce button')];
const ui = { voz: $('#voz'), h: $('#voz h2'), p: $('#voz p'), r: $('#reloj'), volver: $('#volver'), pista: $('#pista') };
/** Where each end is on the screen (-1..1), for the hand. */
const enPantalla = [0, 1, 2, 3].map(() => ({ x: 0, y: 0 }));

function camara(p: THREE.Vector3, q: THREE.Vector3, fov: number, giro: number) {
  const c = e.camera, asp = c.aspect;
  c.position.copy(p); c.up.set(0, 1, 0); c.lookAt(q); c.rotateZ(giro);
  c.fov = asp < 1.2 ? Math.min(96, (2 * Math.atan(Math.tan((fov * RAD) / 2) * Math.min(1.45, 1.2 / asp))) / RAD) : fov;
  c.updateProjectionMatrix(); c.updateMatrixWorld();
  U.uH.value = e.H; U.uRes.value.set(e.W, e.H); U.uFocal.value = e.H / 2 / Math.tan((c.fov * RAD) / 2); U.uCam.value.copy(p);
}
const pot = (s: string) => s.replace(/10\^(\d+)/, '10<sup>$1</sup>').replace(/^(dentro de|t =)/, '<em>$1</em>');

function cuadro(t: number, amb: number) {
  const b = est.b < 0 ? 0 : est.b, enChoque = t < 44.2, enCuerda = t > 43 && t < ENTRA - 0.4, enFin = t >= ENTRA - 0.4, T = Math.max(0, t - ENTRA);
  U.uT.value = amb;
  for (const o of [ch.estrellas.pts, ch.estelas.mesh, capa]) o.visible = enChoque;
  for (const o of [cu.hebras.mesh, cu.cuentas.pts]) o.visible = enCuerda;
  cu.bocas.pts.visible = enCuerda && t > 50;
  let blanco = 0;
  const v = velo.u.uVelo.value;
  v.set(0, 0, 0);
  lejos.u.uLejos.value = mix(0.4, 0.7, ss(47, 52, t)) * (1 - ss(ENTRA - 2, ENTRA - 0.5, t)) * (1 - ss(42, 44, t) * (1 - ss(47, 50, t)));
  const asp = e.camera.aspect;
  R.uAbre.value.set(asp < 1 ? 0.62 : 1, asp < 1 ? 1.7 : 1);

  if (enChoque) {
    const [st, estela] = simT(t), q = ojo(t);
    S.uSimT.value = st; S.uEstela.value = estela;
    const luz = ss(0, 2.5, Math.max(t, amb)), fuera = 1 - ss(42.2, 45, t);
    S.uSimA.value = luz * fuera * (1 - 0.6 * ss(35, 41, t)); S.uHiloA.value = luz * fuera * (1 - 0.35 * ss(35, 41, t)); S.uGasA.value = luz * fuera * (1 - 0.85 * ss(34, 41, t));
    S.uTubo.value = 26 * ss(38, 47, t) ** 2;
    ch.centro(0, st, m0); ch.centro(1, st, m1);
    a.copy(m0).multiplyScalar(q[0]).add(mira.set(q[1], q[2], q[3]));
    mira.copy(m1).multiplyScalar(1 - q[4]);
    if (asp < 1) a.multiplyScalar(1 + 0.25 * ss(12, 20, t) * (1 - ss(38, 44, t)));
    camara(a, mira, q[5], q[6] + 0.01 * Math.sin(amb * 0.2));
    
  }
  R.uA.value = ss(43, 46.2, t) * (1 - ss(ENTRA - 1.7, ENTRA - 0.4, t)) * mix(1, 0.62, ss(53, 60, t) * (1 - ss(ELIGE + 2, ELIGE + 6, t)));
  if (t > 44.2 && t < ENTRA - 0.4) {
    const [s, fov, g, alto, lejosV] = riel(t), k = ss(ELIGE - 1, ELIGE + 5, t);
    R.uS.value = s;
    centro(b, s, a).lerp(m0.set(0, 0, -s), 1 - k);
    centro(b, s + lejosV, mira).lerp(m1.set(0, 0, -s - lejosV), 1 - k);
    // Leaning: the frame goes a little towards what you are looking at.
    const L = ss(CRUCE - 3, CRUCE + 1, t) * (1 - k);
    for (let i = 0; i < 4; i++) { centro(i, LB, m0); mira.x += m0.x * est.va[i] * 0.12 * L; mira.y += m0.y * est.va[i] * 0.12 * L; a.x += m0.x * est.va[i] * 0.05 * L; }
    a.x += 0.22 * Math.sin(amb * 0.31); a.y += 0.18 * Math.sin(amb * 0.23) + alto;
    mira.y += 0.22 * alto;
    camara(a, mira, fov, (g - 1) * 0.9 + (b < 2 ? 1 : -1) * 0.5 * ss(ELIGE, ELIGE + 3, t) * (1 - ss(ELIGE + 4, ELIGE + 8, t)));
  }
  R.uVa.value.set(est.va[0], est.va[1], est.va[2], est.va[3]);
  R.uSolo.value = ss(ELIGE, ELIGE + 3, t);
  if (t > ELIGE) { const o = [0, 0, 0, 0]; o[b] = 1; R.uVa.value.set(o[0], o[1], o[2], o[3]); }

  // ---- the ending
  const vis = (o: THREE.Object3D, s: boolean) => { o.visible = enFin && s; };
  F.uFin.value = b; F.uTau.value = T;
  F.uFA.value = ss(ENTRA - 0.4, ENTRA + 2, t);
  U.uEsf.value.set(BURB.x, BURB.y, BURB.z, enFin && b === 3 ? radio(T) : 0);
  vis(fi.estrellas.pts, true); vis(fi.estelas.mesh, true); vis(fi.campo, true);
  vis(fi.ultima.mesh, b === 0 && T > 15); vis(fi.red.mesh, b === 1 && T > 7.5 && T < 27); vis(fi.quarks.pts, b === 1 && T > 18); vis(fi.lazos.mesh, b === 1 && T > 18); vis(fi.fuego.mesh, b === 2 && T > 2); vis(fi.burbuja.mesh, b === 3 && T > 3.5);
  fi.fuego.u.uFocoF.value.w = fi.red.u.uFocoR.value.w = 0; fi.ultima.u.uTapa.value = 1;
  let expo = 1.12;
  if (enCuerda && t > 50) { presagios(t, amb, b); expo *= 1 - 0.35 * est.va[0] * ss(CRUCE - 3, CRUCE, t) * (1 - ss(ELIGE + 4, ELIGE + 7, t)); }
  if (enFin) {
    const [x, y, z] = OJOS[b](T);
    a.set(x, y, z);
    if (asp < 1 && b !== 1) a.multiplyScalar(mix(1.2, 1, ss(12, 24, T)));
    let fov = 52, gi = 0.02 * Math.sin(amb * 0.17);
    mira.set(0, 0, 0);
    F.uEst.value = 0.35;
    if (b === 0) {
      // They go out one by one; the last one is very near when it does.
      const vida = 1 - ss(26.6, 29.4, T);
      fi.ultima.u.uSol.value.set(0, 0, 0, 0.62); fi.ultima.u.uTapa.value = ss(17, 20, T);
      fi.ultima.u.uVida.value = ss(15, 19, T) * vida * (1 - 0.10 * Math.sin(amb * 9) * ss(25.4, 27.5, T));
      F.uEst.value = 0.5 * (1 - ss(8, 16, T));
    }
    if (b === 1) {
      F.uEst.value = 0.16 + 0.55 * ss(3, 10, T);
      fov = mix(52, 74, ss(3, 11, T) * (1 - ss(16, 21, T)));
      gi += 0.35 * ss(5, 16, T);
      const n = fi.red.u;
      F.uFA.value *= 1 - ss(9.5, 12.5, T); n.uRedA.value = 0.95 * ss(7.5, 12.5, T) * (1 - ss(21.5, 24.5, T)); n.uRoto.value = 0.92 * ss(12.5, 22.5, T); n.uVuela.value = 0.012 * T + 0.0030 * T * T;
      fi.pro.uProA.value = ss(18.5, 21.5, T) * (1 - ss(28.6, 30, T)); fi.pro.uJala.value = 0.05 * Math.sin(amb * 3) * ss(22, 26, T) + 3.6 * ss(25.2, 29.2, T) ** 2;
    }
    if (b === 2) {
      const c = fi.fuego.u;
      c.uCalor.value = clamp(ss(1, 30, T) * 1.05); c.uCae.value = 0.10 * T + 0.004 * T * T; F.uFA.value *= 1 - 0.97 * ss(15, 22, T);
      F.uEst.value = 0.3 + 0.5 * ss(8, 18, T);
      fov = mix(52, 80, ss(10, 28, T));
      blanco = 1.6 * ss(26.5, 29.6, T) ** 2; expo *= 1 - ss(29.6, 30.8, T);
      gi += 0.5 * ss(12, 30, T) ** 2;
    }
    if (b === 3) {
      const d = BURB.distanceTo(a), r = radio(T);
      mira.set(-26 * ss(4, 11, T), 11 * ss(4, 11, T), -40).multiplyScalar(ss(0, 6, T));
      const x = (r - d) / 16;
      if (x > -3) { const f = Math.exp(-Math.abs(x) * (x < 0 ? 2.2 : 0.8)); v.set(0.95 * f, 0.75 * f, 1.5 * f).multiplyScalar(1.7); }
      if (r >= d) { for (const o of [fi.estrellas.pts, fi.estelas.mesh, fi.campo, fi.burbuja.mesh]) o.visible = false; }
    }
    camara(a, mira, fov, gi);
  }
  blanco += 0.5 * Math.exp(-(((t - 44.2) / 0.36) ** 2));
  // Through the mouth: a breath of its colour, and you are on the other side.
  const paso = Math.exp(-(((t - ENTRA + 0.4) / 0.8) ** 2)) * [0.30, 0.4, 0.34, 0.45][b], tono = [[1, 0.12, 0.02], [0.35, 1, 0.9], [1, 0.62, 0.3], [0.6, 0.3, 1]][b];
  v.x += paso * tono[0]; v.y += paso * tono[1]; v.z += paso * tono[2];
  v.addScalar(blanco);
  velo.mesh.visible = v.x > 0.002;
  // (A white sky has no dark corners.)
  e.acabado.uniforms.uVignette.value = 0.42 * (1 - clamp(Math.max(v.x * 1.6, enFin && b === 2 ? ss(16, 24, T) * 0.9 : 0)));
  e.renderer.toneMappingExposure = expo;
  e.bloom.strength = mix(0.34, 0.5, ss(44, 48, t)); e.bloom.radius = 0.72; e.bloom.threshold = 0.16;
  for (const q of [velo, lejos, fi.ultima, fi.red, fi.fuego, fi.burbuja]) q.mirar(e.camera);
  if (capa.visible) {
    const w = Math.ceil(e.W / 3), h = Math.ceil(e.H / 3);
    if (gasRT.width !== w || gasRT.height !== h) gasRT.setSize(w, h);
    e.renderer.setRenderTarget(gasRT); e.renderer.clear(); e.renderer.render(gasE, e.camera); e.renderer.setRenderTarget(null);
  }
  palabras(t, T, b);
}

/**
 * At the fork each path already ends in its universe, small and far; lean towards one, and it is the
 * whole sky that starts to change.
 */
const i3 = (b: number) => b === 3;
function presagios(t: number, amb: number, b: number) {
  const nace = ss(51, 60, t), va = est.va.map((x, i) => (t > ELIGE ? mix(x, i === b ? 1 : 0, ss(ELIGE, ELIGE + 1, t)) : x)), solo = ss(ELIGE, ELIGE + 3, t), se = ss(ENTRA - 1.7, ENTRA - 0.4, t);
  const q = (i: number) => nace * (i === b ? 1 : 1 - solo) * mix(1 - 0.55 * Math.max(...va), 1, va[i]) * (1 - se);
  const rumbo = (i: number) => centro(i, LB, m0).sub(e.camera.position).normalize();
  // The cold: the last star, and everything else a little darker.
  fi.ultima.mesh.visible = q(0) > 0.01; fi.ultima.u.uTapa.value = nace * (b === 0 ? 1 : 1 - solo);
  centro(0, LB + 4, m0); fi.ultima.u.uSol.value.set(m0.x, m0.y, m0.z, 11 + 3 * va[0]); fi.ultima.u.uVida.value = nace * (b === 0 ? 1 : 1 - solo) * mix(1 - 0.55 * Math.max(...va), 1, va[0]) * (0.86 + 0.14 * Math.sin(amb * 1.3));
  // The rip: the net of space, giving way around it.
  fi.red.mesh.visible = q(1) > 0.01; rumbo(1);
  fi.red.u.uFocoR.value.set(m0.x, m0.y, m0.z, 0.25 + 0.7 * va[1]); fi.red.u.uRedA.value = 0.8 * q(1) * mix(1, 0.75, va[1]); fi.red.u.uRoto.value = 0.42 + 0.06 * Math.sin(amb * 0.5); fi.red.u.uVuela.value = amb * 0.02;
  // The crunch: fire at the end of the road, and then in the whole sky.
  fi.fuego.mesh.visible = q(2) > 0.01; rumbo(2);
  fi.fuego.u.uFocoF.value.set(m0.x, m0.y, m0.z, 0.23 + 0.75 * va[2]); fi.fuego.u.uCalor.value = q(2) * (0.80 - 0.06 * va[2]); fi.fuego.u.uCae.value = amb * 0.12;
  // The vacuum: the bubble itself, and what it touches is not there any more.
  fi.burbuja.mesh.visible = q(3) > 0.01; centro(3, LB + 3, m0);
  U.uEsf.value.set(m0.x, m0.y, m0.z, q(3) > 0.01 ? mix(14 + 9 * va[3], 12, solo) * ss(0, 0.3, nace * (i3(b) ? 1 : 1 - solo)) : 0);
}

function palabras(t: number, T: number, b: number) {
  const q = t < ENTRA ? VOZ.find((x) => t >= x[0] && t <= x[1]) : VOCES[b].find((x) => T >= x[0] && T <= x[1]), k = t < ENTRA ? t : T;
  ui.voz.style.opacity = q ? String(ss(q[0], q[0] + 1.3, k) * (1 - ss(q[1] - 1.1, q[1], k))) : '0';
  if (q) {
    if (ui.h.textContent !== q[2]) { ui.h.textContent = q[2]; ui.p.textContent = q[3]; }
    const r = q[4] === 'frio' ? `dentro de 10^${Math.round(mix(10, 14, ss(0, 24, T)))} años` : q[4] ?? '';
    if (ui.r.dataset.r !== r) { ui.r.dataset.r = r; ui.r.innerHTML = pot(r); }
  }
  const ve = ss(CRUCE - 5, CRUCE, t) * (1 - ss(ELIGE - 0.5, ELIGE + 1.5, t));
  bot.forEach((o, i) => {
    centro(i, LB, m0); m0.y += i === 1 || i === 2 ? 13 : i === 0 ? -20 - 3 * est.va[0] : -23 - 9 * est.va[3]; m0.project(e.camera);
    centro(i, LB, m1).project(e.camera);
    enPantalla[i].x = m1.x; enPantalla[i].y = m1.y;
    const otro = Math.max(...est.va);
    o.style.opacity = String(ve * mix(1 - 0.55 * otro, 1, est.va[i]));
    o.style.pointerEvents = ve > 0.5 ? 'auto' : 'none';
    o.tabIndex = ve > 0.5 ? 0 : -1;
    const w = e.size.x, h = e.size.y, x = clamp((m0.x * 0.5 + 0.5) * w, 70, w - 70), y = clamp((0.5 - m0.y * 0.5) * h, 40, h - 50);
    o.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${(1 + 0.12 * est.va[i]).toFixed(3)})`;
    o.classList.toggle('visto', est.visto[i] > 0);
  });
  const vo = t < ENTRA ? 0 : ss(fin(b) - 1.4, fin(b) - 0.2, t);
  ui.volver.style.opacity = est.vuelve ? '0' : String(vo);
  ui.volver.style.pointerEvents = vo > 0.6 && !est.vuelve ? 'auto' : 'none';
  ui.volver.tabIndex = vo > 0.6 ? 0 : -1;
}
function pinta(t: number, amb: number) { cuadro(t, amb); e.render(amb); }

/** A slower machine: fewer lights, each a little brighter; then fewer pixels. */
let nivel = 0;
function calidad(n: number) {
  nivel = n;
  const q = [1, 0.62, 0.4, 0.26][n];
  for (const c of [ch.estrellas, cu.cuentas, cu.bocas, fi.estrellas]) { c.pts.geometry.setDrawRange(0, Math.floor(c.n * q)); c.u.uGana.value = 1 / q ** 0.75; }
  for (const c of [ch.estelas, cu.hebras, fi.estelas]) { (c.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.floor(c.n * q); c.u.uGana.value = 1 / q ** 0.75; }
  if (n) e.dpr = Math.min(e.dpr, [1.5, 1, 0.85, 0.7][n]);
}

const sonido = crearSonido();
function escenaEn(t: number, b: number) {
  if (t < 13) return 'Andrómeda se acerca';
  if (t < 32) return 'El choque';
  if (t < 50) return 'Una sola galaxia';
  if (t < ENTRA) return 'La expansión acelera';
  return t < ENTRA + [15, 17, 16, 13][b] ? SONIDO[b][0] : t > fin(b) - 2.5 ? 'oscuridad' : SONIDO[b][1];
}

async function empezar() {
  const s = await simular({ n: movil ? 16384 : 40960, cuadros: 160, tmax: 4 });
  const q = movil ? 0.4 : 1;
  ch = crearChoque(s, 4, Math.floor(30000 * q), movil ? 7 : 9, Math.floor(7000 * q));
  cu = crearCuerda(Math.floor(3600 * q), movil ? 60 : 90, Math.floor(26000 * q));
  fi = crearFinales(Math.floor(90000 * q), Math.floor(22000 * q), Math.floor(1500 * q), movil);
  gasE.add(ch.gas);
  [lejos.mesh, capa, fi.fuego.mesh, fi.red.mesh, fi.campo, ch.estrellas.pts, ch.estelas.mesh, cu.hebras.mesh, cu.cuentas.pts, cu.bocas.pts, fi.estrellas.pts, fi.estelas.mesh, fi.burbuja.mesh, fi.ultima.mesh, fi.lazos.mesh, fi.quarks.pts, velo.mesh].forEach((o, i) => { o.renderOrder = i; e.scene.add(o); });
  await document.fonts.ready;
  $('#carga').remove();
  Object.assign(window, { prueba: { e, est, S, R, F, pinta, hoja, medir, calidad, fin, CRUCE, ELIGE, ENTRA, nivel: () => nivel, enPantalla } });
  if (fijo) { document.body.classList.add('is-cap'); if (est.b >= 0) est.va[est.b] = 1; pinta(est.t, 20 + est.t); return; }

  let meta = est.t, eligio = -1, vueltaDe = 0, vueltaT = 0;
  const tocar = () => { ui.pista.style.opacity = '0'; };
  const elegir = (i: number, ir = false) => { eligio = i; if (ir && est.t > CRUCE - 6 && est.t < ELIGE) meta = Math.max(meta, ELIGE + 0.6); };
  const volver = () => { if (est.vuelve) return; est.visto[Math.max(0, est.b)] = 1; R.uVisto.value.set(est.visto[0], est.visto[1], est.visto[2], est.visto[3]); est.vuelve = true; vueltaDe = est.t; vueltaT = 0; };
  const mover = (d: number) => { if (est.vuelve) return; tocar(); if (d > 0 && est.t > fin(est.b) - 0.4) { volver(); return; } meta = clamp(meta + d, 0, fin(est.b)); };
  const auto = (v: boolean) => { est.marcha = v; $('[data-k=a]').classList.toggle('si', v); if (v) tocar(); };
  const tecla = (k: string) => {
    if (k === 'a' || k === ' ') auto(!est.marcha);
    if (k === 's') void sonido.toggle().then((on) => $('[data-k=s]').classList.toggle('si', on));
    if (k === 'c') { meta = est.t = CRUCE - 2; est.b = -1; tocar(); }
    if (k === 'r') { meta = est.t = 0; est.b = -1; }
    const enC = est.t > CRUCE - 4 && est.t < ELIGE;
    if (k === 'arrowdown') mover(1.2);
    if (k === 'arrowup') mover(-1.2);
    if (k === 'arrowright') { if (enC) elegir(eligio < 0 ? 2 : Math.min(3, eligio + 1)); else mover(1.2); }
    if (k === 'arrowleft') { if (enC) elegir(eligio < 0 ? 1 : Math.max(0, eligio - 1)); else mover(-1.2); }
    if (/^[1-4]$/.test(k) && enC) elegir(+k - 1, true);
  };
  addEventListener('keydown', (ev) => { if (ev.ctrlKey || ev.metaKey) return; const k = ev.key.toLowerCase(); if (k === ' ' && ev.target instanceof HTMLButtonElement) return; if (k === ' ' || k.startsWith('arrow')) ev.preventDefault(); tecla(k); });
  document.querySelectorAll<HTMLButtonElement>('#teclas button').forEach((o) => o.addEventListener('click', () => { tecla(o.dataset.k!); o.blur(); }));
  bot.forEach((o, i) => { o.addEventListener('click', () => elegir(i, true)); o.addEventListener('focus', () => elegir(i)); });
  ui.volver.addEventListener('click', volver);
  addEventListener('wheel', (ev) => mover(clamp(ev.deltaY * (ev.deltaMode ? 30 : 1), -140, 140) * 0.0085), { passive: true });
  // The hand leans towards an end; a finger swipes from one to the next, or touches its name.
  let dedo: { x: number; y: number; x0: number; lado: number } | null = null;
  addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'mouse') {
      const x = (ev.clientX / innerWidth) * 2 - 1, y = 1 - (ev.clientY / innerHeight) * 2;
      let k = -1, d0 = 9;
      enPantalla.forEach((o, i) => { const d = Math.hypot((o.x - x) * 1.3, o.y - y); if (d < d0) { d0 = d; k = i; } });
      if (est.t > CRUCE - 5 && est.t < ELIGE) eligio = Math.hypot(x, y) < 0.16 ? -1 : k;
      return;
    }
    if (!dedo) return;
    mover((dedo.y - ev.clientY) * 0.022);
    dedo.y = ev.clientY;
    if (Math.abs(ev.clientX - dedo.x0) > 46 && est.t > CRUCE - 5 && est.t < ELIGE) { const s = Math.sign(ev.clientX - dedo.x0); elegir(clamp(eligio < 0 ? (s > 0 ? 2 : 1) : eligio + s, 0, 3)); dedo.x0 = ev.clientX; }
  });
  addEventListener('pointerdown', (ev) => { if (ev.pointerType !== 'mouse') dedo = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, lado: 0 }; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { dedo = null; });

  let antes = performance.now(), lento = 0, vistos = 0;
  const nacio = antes;
  const paso = (ahora: number) => {
    const crudo = ahora - antes, dt = Math.min(0.05, crudo / 1000);
    antes = ahora;
    lento += crudo;
    if (++vistos === 50) { if (lento / 50 > 25 && lento / 50 < 250 && nivel < 3) calidad(nivel + 1); lento = vistos = 0; }
    const t0 = est.t;
    if (est.vuelve) {
      // Time runs back along your own thread to where it was not decided.
      vueltaT += dt / 7;
      const k = clamp(vueltaT), s = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      est.t = meta = mix(vueltaDe, CRUCE + 3, s);
      if (k >= 1) { est.vuelve = false; est.b = -1; eligio = -1; }
    } else {
      if (est.marcha) { const freno = est.t > CRUCE && est.t < ELIGE - 0.5 && eligio < 0 ? 0.45 : 1; meta = Math.min(fin(est.b), meta + dt * freno); }
      est.t += (meta - est.t) * (1 - Math.exp(-dt * 5.5));
    }
    if (est.t < ELIGE && !est.vuelve) est.b = -1;
    if (est.t >= ELIGE && est.b < 0) est.b = eligio < 0 ? 0 : eligio;
    const cerca = est.t > CRUCE - 5 && est.t < ELIGE ? eligio : est.b;
    for (let i = 0; i < 4; i++) est.va[i] += ((i === cerca ? 1 : 0) - est.va[i]) * (1 - Math.exp(-dt * 4));
    pinta(est.t, (ahora - nacio) / 1000 + 20);
    if (sonido.on) {
      const b = Math.max(0, est.b), T = est.t - ENTRA;
      sonido.update({ escena: escenaEn(est.t, b), ritmo: clamp((est.t - t0) / Math.max(dt, 1e-3), -3, 3), salto: false, tiempo: ahora / 1000, desde: 0, logT: b === 2 && T > 0 ? mix(0, 14, ss(8, 30, T)) : 0, velocidad: clamp((est.t - t0) / Math.max(dt, 1e-3), -3, 3) * 0.6, plasma: b === 2 ? ss(17, 24, T) * (1 - ss(29, 30.5, T)) : 0, onda: ahora / 1000, vacio: 0 });
    }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
/** Tests: a contact sheet of these instants [t, b], saved in the project (needs ?cap=WxH). */
async function hoja(ruta: string, lista: [number, number][], cols = 4, tw = 600) {
  const th = Math.round((tw * e.H) / e.W), o = document.createElement('canvas'), g = o.getContext('2d')!;
  o.width = cols * tw; o.height = Math.ceil(lista.length / cols) * th;
  for (const [i, [t, b]] of lista.entries()) {
    est.b = b; est.va = [0, 0, 0, 0]; if (b >= 0) est.va[b] = 1;
    pinta(t, 20 + t);
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    g.drawImage(canvas, x, y, tw, th);
    g.fillStyle = '#ece7db'; g.font = '14px monospace';
    g.fillText(t.toFixed(1) + (t > ENTRA ? ` τ${(t - ENTRA).toFixed(1)}` : ''), x + 8, y + 18);
  }
  const f = await new Promise<Blob>((r) => o.toBlob((x) => r(x!), 'image/jpeg', 0.92));
  await fetch(`/__guardar?f=${ruta}`, { method: 'POST', body: f });
  return [o.width, o.height];
}
/** Tests: what a frame costs at each instant (ms), waiting for the GPU. */
function medir(lista: [number, number][], n = 10) {
  const gl = e.renderer.getContext(), px = new Uint8Array(4), lee = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return lista.map(([t, b]) => { est.b = b; pinta(t, t); lee(); const x = performance.now(); for (let i = 0; i < n; i++) { pinta(t + i / 60, t + i / 60); lee(); } return [t, b, +((performance.now() - x) / n).toFixed(1)]; });
}
void empezar();
