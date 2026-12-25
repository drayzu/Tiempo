import * as THREE from 'three';
import '@fontsource/instrument-serif';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { crearSonido } from '../../src/engine/sonido';
import { azar, cargar } from '../../src/horizontes/mapas';
import { crearEscenario } from '../cruce/escenario';
import { clamp, mix, pista, ss, U } from '../cruce/comun';
import { luces } from './ciudades';
import { cieloEn, dir, dondeEstas, hielo, HITOS } from './lugar';
import { crearCielo, crearLuces, crearProton, crearSatelites, crearTierra, crearTu, G, V } from './tierra';
import { crearVida, eje, TU, W } from './vida';

/**
 * A test on its own page: time slows down until it stops, on you; then it goes on. And at the end
 * of everything, the whole piece in one thread. The published journey does not use any of this.
 *
 * Everything is a function of `t` (seconds), so it runs both ways.
 */
const params = new URLSearchParams(location.search);
const cap = /^(\d+)x(\d+)$/.exec(params.get('cap') ?? '');
const fijo = cap ? { w: +cap[1], h: +cap[2] } : null;
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const canvas = $<HTMLCanvasElement>('#scene');
const movil = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 500;
const e = crearEscenario(canvas, fijo, movil ? 1.25 : 1.5);
e.camera.near = 0.005; e.camera.far = 60000;
e.acabado.uniforms.uGrain.value = 0.022;
const RAD = Math.PI / 180;

/** Time stops; it goes on; the piece is elsewhere; the whole thread; this instant; the end. */
export const PARA = 25, SIGUE = 48, PUENTE = 63, DESPUES = 67, INST = 94, FIN = 116;

// ---- Time.
/** t → how far now is, as log(1 + days / 0.15): in the end it is not a scale, it is a clock that stops. */
const antes = pista([[0, 9.04], [1.5, 8.94], [3, 8.81], [4.5, 8.62], [6, 8.29], [7.2, 7.64], [8.7, 6.6], [11.5, 5.6], [14.5, 4.62], [17.5, 1.6], [PARA, 0]]);
const luego = pista([[SIGUE, 0], [51, 0.6], [54, 2.8], [56, 8.6], [58, 10.4], [62, 11.95]]);
const dias = (t: number) => (t < PARA ? 0.15 * (10 ** antes(t)[0] - 1) : t > SIGUE ? -0.15 * (10 ** luego(t)[0] - 1) : 0);
const HOY = params.has('hora') ? Date.parse(params.get('hora')!) : Date.now(), LLEGO = performance.now();
const aqui = dondeEstas(), cielo = cieloEn(HOY);
const tu = dir(aqui.lat * RAD, aqui.lon * RAD);
G.uTu.value.copy(tu);

// ---- Where one looks from: latitude, longitude, height (log), heading, tilt from straight down, lens, how much it looks at you.
const Y = aqui.lat, X = aqui.lon, sur = Y < 0, H1 = sur ? 184 : 6, lg = Math.log;
const ojo = pista([
  [0, 27, X - 26, lg(0.95), 24, 25, 56, 0], [6, 25, X - 12, lg(0.7), 12, 32, 58, 0], [13.5, sur ? 14 : Math.max(6, Y - 24), X - 3, lg(0.5), 8, 41, 58, 0],
  [20.5, sur ? Y * 0.42 : Math.max(8, Y - 20), X - 1, lg(0.42), H1 - (sur ? 8 : 0), 48, 60, 0], [26, Y + (sur ? 15 : -15), X + 2, lg(0.37), H1, 52, 60, 0], [31, Y + (sur ? 13 : -13), X + 2, lg(0.31), H1, 53, 57, 0],
  [38, Y + (sur ? 6.4 : -6.4), X + 0.9, lg(0.115), H1, 57, 46, 0], [44, Y + (sur ? 5.4 : -5.4), X + 0.6, lg(0.088), H1, 57, 42, 0], [SIGUE, Y + (sur ? 5.2 : -5.2), X + 0.5, lg(0.085), H1, 57, 42, 0],
  [52.5, Y + (sur ? 12 : -12), X + 3, lg(0.36), H1, 42, 52, 0], [57, Y * 0.6, X + 12, lg(1.25), H1 + 4, 8, 54, 0], [62, Y * 0.25, X + 30, lg(1.9), H1 + 8, 0, 50, 0], [66, Y * 0.2, X + 36, lg(260), H1 + 8, 0, 48, 0],
]);
const va = pista([[0, 30], [10, 17], [18, 6], [PARA, 1.5], [33, 0.62], [40, 0], [SIGUE, 0], [52, -0.5], [62, -9]]), cola = pista([[0, 9], [17.5, 7], [21, 2.2], [PARA + 0.5, 0], [SIGUE, 0], [52, 0.5], [62, 9]]);

// ---- The whole thread: where on it, how far (log), from which side.
const viaje = pista([[0, 0.985, lg(2.2), 0.0, 0.05, 0], [2.6, 0.965, lg(19), 0.2, 0.10, 0], [5, 0.86, lg(32), 0.5, 0.20, 0], [8, 0.60, lg(21), 0.55, 0.24, 0], [10.5, 0.395, lg(27), 0.35, 0.80, 0], [13, 0.15, lg(26), 0.25, 0.22, 0], [18.5, 0.12, lg(92), -0.12, 0.06, 1], [27, 0.12, lg(92), 0.10, 0.10, 1]]);
const frente = pista([[0, 0.985], [1.4, 0.975], [4.6, 0.76], [8, 0.50], [10.5, 0.30], [13.6, -0.06]]);

type Voz = [number, number, string, string];
const VOZ: Voz[] = [
  [PARA + 1, PARA + 11, 'Este protón está en ti', 'Tú llegaste hace un momento. Él viene viajando desde el principio.'],
  [SIGUE + 1, SIGUE + 11, 'Y el tiempo sigue', 'Pero el tiempo no se detiene en ti.'],
  [DESPUES + 15.5, DESPUES + 26, 'Después del tiempo', 'Quizá, si se espera lo suficiente, todo vuelve a empezar.'],
  [INST + 7.5, FIN + 1, 'Este instante', 'De todo este tiempo, a ti te tocó un instante. Este.'],
];
const est = { t: Number(params.get('t') ?? 0), marcha: false, vuelve: false };
let ti: ReturnType<typeof crearTierra>, ce: ReturnType<typeof crearCielo>, sa: ReturnType<typeof crearSatelites>, lu: ReturnType<typeof crearLuces>, pr: ReturnType<typeof crearProton>, yo: ReturnType<typeof crearTu>, vi: ReturnType<typeof crearVida>;
let mundo: THREE.Object3D[] = [], hilo: THREE.Object3D[] = [];

const a = new THREE.Vector3(), m0 = new THREE.Vector3(), m1 = new THREE.Vector3(), nn = new THREE.Vector3(), ee = new THREE.Vector3(), hh = new THREE.Vector3(), up = new THREE.Vector3();
const ui = { voz: $('#voz'), h: $('#voz h2'), p: $('#voz p'), r: $('#reloj'), hora: $('#hora'), hito: $('#hito'), tu: $('#tu'), puente: $('#puente'), pista: $('#pista'), salidas: $('#salidas') };

function camara(p: THREE.Vector3, d: THREE.Vector3, u: THREE.Vector3, fov: number, ancho = 1.35) {
  const c = e.camera, asp = c.aspect;
  c.position.copy(p); c.up.copy(u); c.lookAt(a.copy(p).add(d));
  c.fov = asp < 1.2 ? Math.min(96, (2 * Math.atan(Math.tan((fov * RAD) / 2) * Math.min(ancho, 1.2 / asp))) / RAD) : fov;
  c.updateProjectionMatrix(); c.updateMatrixWorld();
  U.uH.value = e.H; U.uRes.value.set(e.W, e.H); U.uFocal.value = e.H / 2 / Math.tan((c.fov * RAD) / 2); U.uCam.value.copy(p);
}

function cuadro(t: number, amb: number) {
  U.uT.value = amb;
  const enMundo = t < 66;
  for (const o of mundo) o.visible = enMundo;
  for (const o of hilo) o.visible = !enMundo;
  let expo = 1.1;
  if (enMundo) {
    const D = dias(t), v = Math.abs(dias(t + 0.01) - dias(t - 0.01)) / 0.02, L = Math.abs(D) / 365.25, lL = Math.log10(Math.max(L, 1e-9)), futuro = t > SIGUE;
    // The exposure: about half a second of film, whatever fits in it.
    G.uW.value = 1 - Math.exp(-v * 0.5); G.uAnual.value = ss(25, 500, v);
    const giro = ((D % 1) + 1) % 1;
    G.uGiro.value = giro * 2 * Math.PI;
    G.uSol.value.set(cielo.sol.lon + giro * 2 * Math.PI, cielo.sol.decl); dir(cielo.sol.decl, G.uSol.value.x, G.uSolD.value);
    G.uLuna.value.set(cielo.luna.lon + (((D / 1.03505) % 1) + 1) * 2 * Math.PI, cielo.luna.decl);
    G.uHielo.value = futuro ? 0 : hielo(L); G.uDeriva.value = futuro ? ss(6.4, 8.4, lL) : 0;
    G.uL.value = futuro ? 0 : L; G.uCiud.value = futuro ? 1 - ss(2.4, 4.6, lL) : 1;
    G.uSat.value = -(D * 15 % 1) * 2 * Math.PI; G.uSatA.value = futuro ? 1 - ss(0.5, 2.5, lL) : ss(62, 25, L);
    const [la, lo, r, he, ti0, fov, k] = ojo(t);
    dir(la * RAD, lo * RAD, nn); ee.set(0, 1, 0).cross(nn).normalize(); hh.copy(nn).cross(ee); // east, north
    hh.multiplyScalar(Math.cos(he * RAD)).addScaledVector(ee, Math.sin(he * RAD));
    const p = m0.copy(nn).multiplyScalar(1 + Math.exp(r)), quieto = 1 - ss(PARA - 3, PARA + 1, t) * (1 - ss(SIGUE, SIGUE + 3, t));
    const d = m1.copy(nn).multiplyScalar(-Math.cos(ti0 * RAD)).addScaledVector(hh, Math.sin(ti0 * RAD)); up.copy(hh).multiplyScalar(Math.cos(ti0 * RAD)).addScaledVector(nn, Math.sin(ti0 * RAD));
    d.lerp(a.copy(tu).sub(p).normalize(), k).normalize();
    d.addScaledVector(up, 0.006 * Math.sin(amb * 0.23) * quieto).normalize();
    camara(p, d, up, fov);
    // Near you, the world lowers its voice.
    const cerca = ss(33, 41, t) * (1 - ss(SIGUE - 0.5, 53, t));
    G.uTA.value = mix(1, 0.62, cerca) * (1 - ss(62.5, 65, t)); G.uCA.value = mix(1, 0.8, cerca) * (1 - ss(62.5, 65, t)) * ss(-0.5, 1.6, Math.max(t, amb - 20));
    G.uVa.value = va(t)[0]; G.uCola.value = cola(t)[0]; G.uAzul.value = ss(1, 4, Math.max(t, amb - 20)) * (1 - ss(60, 63, t));
    G.uRayo.value = clamp((t - 33.6) / 3.4); G.uRayoA.value = ss(33.6, 34, t) * (1 - ss(37, 37.8, t)); G.uCerca.value = ss(29, 36, t) * (1 - ss(50, 54, t));
    const llega = 1.2 * Math.exp(-(((t - 40.2) / 1.1) ** 2)) + 0.5 * Math.exp(-(((t - 37.1) / 0.7) ** 2));
    V.uVerde.value.set(tu.x * 1.002, tu.y * 1.002, tu.z * 1.002, ss(PARA - 0.5, PARA + 3, t) * (1 - ss(52, 58, t)) * (1 + llega)); V.uTam.value = mix(0.8, 1.25, cerca) * (1 + 0.5 * llega);
    e.bloom.strength = 0.36; e.bloom.radius = 0.7; e.bloom.threshold = 0.2;
    ti.mirar(e.camera);
  } else {
    const T = t - DESPUES, I = t - INST, asp = e.camera.aspect, tan = Math.tan(25 * RAD);
    W.uPie.value = asp < 1 ? 1 : 0;
    const [s, ld, az, el, k] = viaje(T), lejos = asp < 1 ? Math.max(74 / tan, 34 / (tan * asp)) : Math.max(80 / (tan * asp), 42 / tan);
    const cae = ss(0.4, 13, I), q = eje(s, 0, m0).lerp(m1.set(0, asp < 1 ? 0 : -3, 0), k), g = eje(TU, 0, nn);
    q.lerp(g, ss(0, 0.62, cae));
    let dist = Math.exp(mix(ld, lg(lejos), k)); dist = Math.exp(mix(lg(dist), lg(0.8), cae));
    const A = az + 0.5 * cae * (1 - cae), E = el * (1 - cae);
    a.set(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)).multiplyScalar(dist).add(q);
    const p = ee.copy(a); camara(p, hh.copy(q).sub(p), up.set(0, 1, 0), 50, 1);
    W.uVe.value = frente(T)[0]; W.uVA.value = ss(0, 1.6, T) * (1 - ss(12.6, 15.4, I)); W.uResto.value = 1 - ss(9.5, 13, I); W.uFino.value = mix(1, 0.3, ss(0.35, 0.9, cae)); W.uLuz.value = mix(1, 0.5, k) * mix(1, 2, cae); W.uPunteado.value = -0.05 + 1.11 * ss(16, 22, T);
    V.uVerde.value.set(g.x, g.y, g.z, ss(13, 17, T)); V.uTam.value = mix(0.42, 1, ss(4, 14, I));
    G.uAzul.value = 0;
    e.bloom.strength = 0.46; e.bloom.radius = 0.7; e.bloom.threshold = 0.12; expo = 1.15;
  }
  yo.punto.pts.visible = V.uVerde.value.w > 0.003;
  e.acabado.uniforms.uVignette.value = 0.36;
  e.renderer.toneMappingExposure = expo;
  palabras(t);
}

const pot = (s: string) => s.replace(/10\^(-?\d+)/, '10<sup>$1</sup>').replace(/^(dentro de|hace|t =)/, '<em>$1</em>');
const cuanto = (L: number, q: string) => (L >= 1 ? `${q} 10^${Math.round(Math.log10(L))} años` : `${q} 10^${Math.max(0, Math.round(Math.log10(Math.max(L * 3.15576e7, 1))))} s`);
const llegaste = () => { const s = Math.floor((performance.now() - LLEGO) / 1000); return s < 60 ? `hace ${s} s` : `hace ${Math.floor(s / 60)} min`; };
const texto = (o: HTMLElement, s: string, html = false) => { if (o.dataset.r !== s) { o.dataset.r = s; if (html) o.innerHTML = pot(s); else o.textContent = s; } };
function palabras(t: number) {
  const q = VOZ.find((x) => t >= x[0] && t <= x[1]), k = q ? ss(q[0], q[0] + 1.3, t) * (1 - ss(q[1] - 1.1, q[1], t)) : 0;
  if (q) { texto(ui.h, q[2]); texto(ui.p, q[3]); }
  ui.h.style.opacity = String(k); ui.p.style.opacity = String(k * 0.88);
  const enM = t < PUENTE, L = Math.abs(dias(t)) / 365.25, para = t >= PARA - 0.8 && t <= SIGUE + 0.6;
  ui.voz.style.opacity = String(Math.max(k, enM ? ss(0.4, 1.6, t) * (1 - ss(61.5, PUENTE, t)) : 0, ss(INST + 6, INST + 8, t)));
  texto(ui.r, para ? 'Ahora' : enM ? cuanto(L, t < PARA ? 'hace' : 'dentro de') : t < INST + 5 ? 't = ?' : llegaste(), true);
  const d = params.has('hora') ? new Date(HOY) : new Date();
  texto(ui.hora, para ? `${d.toLocaleTimeString('es-CL', { hour12: false })}${aqui.lugar ? ' · ' + aqui.lugar : ''}` : t > INST + 5 ? 'llegaste a esta página' : '');
  // The milestones, as always.
  let mejor = 9, cual = '';
  if (t < PARA - 1.5) for (const [A, s] of HITOS) { const x = Math.abs(Math.log10(A) - Math.log10(Math.max(L, 1e-9))); if (x < mejor) { mejor = x; cual = s; } }
  const anc = L > 1 ? 0.24 : 0.7;
  if (cual) texto(ui.hito, cual);
  ui.hito.style.opacity = String(t < PARA - 1.5 ? 0.85 * (1 - ss(anc * 0.45, anc, mejor)) * ss(0.3, 1.5, t) : 0);
  const tv = ss(29, 31, t) * (1 - ss(36, 38, t));
  ui.tu.style.opacity = String(tv * 0.9);
  if (tv > 0) { m0.copy(tu).project(e.camera); texto(ui.tu, `tú, ahora${aqui.lugar ? ' · ' + aqui.lugar : ''}`); ui.tu.style.transform = `translate(${((m0.x * 0.5 + 0.5) * e.size.x + 48).toFixed(1)}px, ${((0.5 - m0.y * 0.5) * e.size.y - 44).toFixed(1)}px)`; }
  texto(ui.puente, 'aquí van el Sol, Andrómeda, el cruce y el final que elijas');
  ui.puente.style.opacity = String(0.6 * ss(PUENTE - 0.2, PUENTE + 0.8, t) * (1 - ss(DESPUES - 0.8, DESPUES + 0.3, t)));
  const sal = est.vuelve ? 0 : ss(FIN - 3.5, FIN - 1.5, t);
  ui.salidas.style.opacity = String(sal); ui.salidas.style.pointerEvents = sal > 0.6 ? 'auto' : 'none';
  ui.salidas.toggleAttribute('inert', sal < 0.6);
}
function pinta(t: number, amb: number) { cuadro(t, amb); e.render(amb); }

/** A slower machine: fewer lights, each a little brighter; then fewer pixels. */
let nivel = 0;
function calidad(n: number) {
  nivel = n;
  const q = [1, 0.62, 0.42, 0.28][n];
  for (const c of [lu, vi.luces]) { c.pts.geometry.setDrawRange(0, Math.floor(c.n * q)); c.u.uGana.value = 1 / q ** 0.7; }
  for (const c of [ce.arcos, sa, vi.resto]) { (c.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.floor(c.n * q); c.u.uGana.value = 1 / q ** 0.7; }
  ce.fijas.pts.geometry.setDrawRange(0, Math.floor(ce.fijas.n * q));
  if (n) e.dpr = Math.min(e.dpr, [1.5, 1, 0.8, 0.62][n]);
}

const sonido = crearSonido();
const escenaEn = (t: number) => (t < PARA - 1 ? 'Hacia ahora' : t < SIGUE ? 'Este protón está en ti' : t < PUENTE ? 'Y el tiempo sigue' : t < DESPUES + 3 ? 'oscuridad' : t < INST + 6 ? 'La expansión acelera' : 'Este instante');

async function empezar() {
  const [dia, nubes] = await Promise.all([cargar('/texturas/2k_earth_daymap.jpg', true), cargar('/texturas/2k_earth_clouds.jpg', false)]);
  // Where there is ground, so that nothing shines in the sea.
  const im = dia.image as HTMLImageElement, cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 512;
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(im, 0, 0, 1024, 512);
  const px = g.getImageData(0, 0, 1024, 512).data;
  const tierra = (la: number, lo: number) => { const x = Math.floor((((lo + 180) / 360 + 1) % 1) * 1024), y = clamp(Math.floor((0.5 - la / 180) * 512), 0, 511), i = (y * 1024 + x) * 4; return !(px[i + 2] > px[i] + 14 && px[i] < 70); };
  const q = movil ? 0.45 : 1, L = luces(Math.floor(96000 * q), tierra, azar(7), aqui.lugar ? [aqui.lat, aqui.lon] : undefined);
  ti = crearTierra(dia, nubes); ce = crearCielo(Math.floor(2600 * q), movil ? 24 : 32); sa = crearSatelites(Math.floor(130 * q)); lu = crearLuces(L.d, L.n); pr = crearProton(); yo = crearTu();
  vi = crearVida(Math.floor(8000 * q), Math.floor(46000 * q), movil ? 520 : 900);
  // (The sky, then the planet over it, then what shines on it.)
  mundo = [ce.arcos.mesh, ce.fijas.pts, ti.mesh, lu.pts, sa.mesh, pr.hilo.mesh, pr.rayo.mesh, pr.punto.pts];
  hilo = [vi.luces.pts, vi.rayos.mesh, vi.resto.mesh, vi.quiza.pts, vi.tuyo.mesh];
  [...mundo, ...hilo, yo.punto.pts].forEach((o, i) => { o.renderOrder = i; e.scene.add(o); });
  try { const x = JSON.parse(localStorage.getItem('tiempo.visto') ?? '[1,0,0,0]') as number[]; if (x.some((y) => y > 0)) W.uVisto.value.set(x[0], x[1], x[2], x[3]); } catch { /* nothing seen yet */ }
  await document.fonts.ready;
  $('#carga').remove();
  Object.assign(window, { prueba: { e, est, G, V, W, pinta, hoja, medir, calidad, nivel: () => nivel, errores: () => (e.renderer.info.programs ?? []).filter((x) => (x as unknown as { diagnostics?: { runnable: boolean } }).diagnostics?.runnable === false).length } });
  if (fijo) { document.body.classList.add('is-cap'); pinta(est.t, 20 + est.t); return; }

  let meta = est.t, vueltaDe = 0, vueltaT = 0;
  const tocar = () => { ui.pista.style.opacity = '0'; };
  const volver = () => { if (est.vuelve) return; est.vuelve = true; vueltaDe = est.t; vueltaT = 0; };
  const mover = (d: number) => { if (est.vuelve) return; tocar(); meta = clamp(meta + d, 0, FIN); };
  const auto = (v: boolean) => { est.marcha = v; $('[data-k=a]').classList.toggle('si', v); if (v) tocar(); };
  const tecla = (k: string) => {
    if (k === 'a' || k === ' ') auto(!est.marcha);
    if (k === 's') void sonido.toggle().then((on) => $('[data-k=s]').classList.toggle('si', on));
    if (k === 'c') { meta = est.t = DESPUES; tocar(); }
    if (k === 'r') volver();
    if (k === 'arrowdown' || k === 'arrowright') mover(1.2);
    if (k === 'arrowup' || k === 'arrowleft') mover(-1.2);
  };
  addEventListener('keydown', (ev) => { if (ev.ctrlKey || ev.metaKey) return; const k = ev.key.toLowerCase(); if (k === ' ' && ev.target instanceof HTMLButtonElement) return; if (k === ' ' || k.startsWith('arrow')) ev.preventDefault(); tecla(k); });
  document.querySelectorAll<HTMLButtonElement>('button[data-k]').forEach((o) => o.addEventListener('click', () => { tecla(o.dataset.k!); o.blur(); }));
  addEventListener('wheel', (ev) => mover(clamp(ev.deltaY * (ev.deltaMode ? 30 : 1), -140, 140) * 0.0085), { passive: true });
  let dedo: number | null = null;
  addEventListener('pointerdown', (ev) => { if (ev.pointerType !== 'mouse') dedo = ev.clientY; });
  addEventListener('pointermove', (ev) => { if (dedo === null || ev.pointerType === 'mouse') return; mover((dedo - ev.clientY) * 0.022); dedo = ev.clientY; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { dedo = null; });

  let previo = performance.now(), lento = 0, vistos = 0;
  const nacio = previo;
  const paso = (ahora: number) => {
    const crudo = ahora - previo, dt = Math.min(0.05, crudo / 1000);
    previo = ahora;
    lento += crudo;
    if (++vistos === 50) { if (lento / 50 > 25 && lento / 50 < 250 && nivel < 3) calidad(nivel + 1); lento = vistos = 0; }
    const t0 = est.t;
    if (est.vuelve) {
      vueltaT += dt / 9;
      const k = clamp(vueltaT), s = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      est.t = meta = mix(vueltaDe, 0, s);
      if (k >= 1) est.vuelve = false;
    } else {
      if (est.marcha) meta = Math.min(FIN, meta + dt);
      est.t += (meta - est.t) * (1 - Math.exp(-dt * 5.5));
    }
    pinta(est.t, (ahora - nacio) / 1000 + 20);
    if (sonido.on) { const v = clamp((est.t - t0) / Math.max(dt, 1e-3), -3, 3); sonido.update({ escena: escenaEn(est.t), ritmo: v, salto: false, tiempo: ahora / 1000, desde: 0, logT: 0, velocidad: v * 0.6, plasma: 0, onda: ahora / 1000, vacio: 0 }); }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
/** Tests: a contact sheet of these instants, saved in the project (needs ?cap=WxH). */
async function hoja(ruta: string, lista: number[], cols = 4, tw = 600) {
  const th = Math.round((tw * e.H) / e.W), o = document.createElement('canvas'), g = o.getContext('2d')!;
  o.width = cols * tw; o.height = Math.ceil(lista.length / cols) * th;
  for (const [i, t] of lista.entries()) {
    pinta(t, 24 + t);
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    g.drawImage(canvas, x, y, tw, th);
    g.fillStyle = '#ece7db'; g.font = '14px monospace';
    g.fillText(t.toFixed(1), x + 8, y + 18);
  }
  const f = await new Promise<Blob>((r) => o.toBlob((x) => r(x!), 'image/jpeg', 0.92));
  await fetch(`/__guardar?f=${ruta}`, { method: 'POST', body: f });
  return [o.width, o.height];
}
/** Tests: what a frame costs at each instant (ms), waiting for the GPU. */
function medir(lista: number[], n = 10) {
  const gl = e.renderer.getContext(), px = new Uint8Array(4), lee = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return lista.map((t) => { pinta(t, t); lee(); const x = performance.now(); for (let i = 0; i < n; i++) { pinta(t + i / 60, t + i / 60); lee(); } return [t, +((performance.now() - x) / n).toFixed(1)]; });
}
void empezar();
