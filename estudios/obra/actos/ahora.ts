import * as THREE from 'three';
import { azar, cargar } from '../../../src/horizontes/mapas';
import { luces } from '../../ahora/ciudades';
import { cieloEn, dir, dondeEstas, hielo } from '../../ahora/lugar';
import { crearCielo, crearLuces, crearProton, crearSatelites, crearTierra, crearTu, G, V } from '../../ahora/tierra';
import { clamp, mix, pista, ss } from '../luz';
import { RAIZ } from '../raiz';
import { hitos, rotulo } from '../hitos';
import { ver, type Acto, type Pieza } from '../acto';

/**
 * Now (GUION 48–50), as in its test (estudios/ahora): time slows down until it stops, on you; for once
 * nothing leaves a trail. Then it goes on, towards ground nobody has seen.
 */
const RAD = Math.PI / 180, PARA = 25, SIGUE = 48, lg = Math.log;
const antes = pista([[0, 9.04], [1.5, 8.94], [3, 8.81], [4.5, 8.62], [6, 8.29], [7.2, 7.64], [8.7, 6.6], [11.5, 5.6], [14.5, 4.62], [17.5, 1.6], [PARA, 0]]);
const luego = pista([[SIGUE, 0], [51, 0.6], [54, 2.8], [56, 8.6], [58, 10.4], [62, 11.95]]);
/** Days from now (positive: ago). */
const dias = (t: number) => (t < PARA ? 0.15 * (10 ** antes(t)[0] - 1) : t > SIGUE ? -0.15 * (10 ** luego(t)[0] - 1) : 0);
const pq = new URLSearchParams(location.search), HOY = pq.has('hora') ? Date.parse(pq.get('hora')!) : Date.now();
const aqui = dondeEstas(), cielo = cieloEn(HOY), tu = dir(aqui.lat * RAD, aqui.lon * RAD);
const Y = aqui.lat, X = aqui.lon, sur = Y < 0, H1 = sur ? 184 : 6;
const ojo = pista([
  [0, 27, X - 26, lg(0.95), 24, 25, 56, 0], [6, 25, X - 12, lg(0.7), 12, 32, 58, 0], [13.5, sur ? 14 : Math.max(6, Y - 24), X - 3, lg(0.5), 8, 41, 58, 0],
  [20.5, sur ? Y * 0.42 : Math.max(8, Y - 20), X - 1, lg(0.42), H1 - (sur ? 8 : 0), 48, 60, 0], [26, Y + (sur ? 15 : -15), X + 2, lg(0.37), H1, 52, 60, 0], [31, Y + (sur ? 13 : -13), X + 2, lg(0.31), H1, 53, 57, 0],
  [38, Y + (sur ? 6.4 : -6.4), X + 0.9, lg(0.115), H1, 57, 46, 0], [44, Y + (sur ? 5.4 : -5.4), X + 0.6, lg(0.088), H1, 57, 42, 0], [SIGUE, Y + (sur ? 5.2 : -5.2), X + 0.5, lg(0.085), H1, 57, 42, 0],
  [52.5, Y + (sur ? 12 : -12), X + 3, lg(0.36), H1, 42, 52, 0], [57, Y * 0.6, X + 12, lg(1.25), H1 + 4, 8, 54, 0], [62, Y * 0.25, X + 30, lg(1.9), H1 + 8, 0, 50, 0],
]);
const va = pista([[0, 30], [10, 17], [18, 6], [PARA, 1.5], [33, 0.62], [40, 0], [SIGUE, 0], [52, -0.5], [62, -9]]), cola = pista([[0, 9], [17.5, 7], [21, 2.2], [PARA + 0.5, 0], [SIGUE, 0], [52, 0.5], [62, 9]]);
const a = new THREE.Vector3(), p = new THREE.Vector3(), d = new THREE.Vector3(), nn = new THREE.Vector3(), ee = new THREE.Vector3(), hh = new THREE.Vector3(), up = new THREE.Vector3(), q = new THREE.Vector3();
let todas: Pieza[] = [], tierra: ReturnType<typeof crearTierra>, yo: Pieza, etiqueta = 0;
export const ahoraMismo = (t: number) => t >= PARA - 0.8 && t <= SIGUE + 0.6;

export const ahora: Acto = {
  id: 'ahora', dura: 62,
  voces: [[PARA + 1, PARA + 12, 'Este protón está en ti', 'Tú llegaste hace un momento. Él viene viajando desde el principio.'], [SIGUE + 1, SIGUE + 11.5, 'Y el tiempo sigue', 'Pero el tiempo no se detiene en ti.']],
  eras: [[0, 'Hacia ahora', 'IV', 'O'], [PARA, 'Este protón está en ti', 'IV', 'O'], [SIGUE, 'Y el tiempo sigue', 'V', 'T']],
  hora: (t) => { const D = dias(t) / 365.25; return ahoraMismo(t) ? [2, 0] : D > 0 ? [1, Math.log10(Math.max(D, 1e-9))] : [3, Math.log10(Math.max(-D, 1e-9))]; },
  escena: (t) => (t < 3 ? 'Un solo continente' : t < PARA - 1 ? 'Las últimas luces' : t < SIGUE ? 'Este protón está en ti' : 'Y el tiempo sigue'),
  async crear(c) {
    const b = `${RAIZ}texturas/`, [dia, nubes] = await Promise.all([cargar(`${b}2k_earth_daymap.jpg`, true), cargar(`${b}2k_earth_clouds.jpg`, false)]);
    // Where there is ground, so that nothing shines in the sea.
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
    const g = cv.getContext('2d', { willReadFrequently: true })!; g.drawImage(dia.image as HTMLImageElement, 0, 0, 1024, 512);
    const px = g.getImageData(0, 0, 1024, 512).data, suelo = (la: number, lo: number) => { const x = Math.floor((((lo + 180) / 360 + 1) % 1) * 1024), y = clamp(Math.floor((0.5 - la / 180) * 512), 0, 511), i = (y * 1024 + x) * 4; return !(px[i + 2] > px[i] + 14 && px[i] < 70); };
    const L = luces(Math.floor(96000 * c.q), suelo, azar(7), aqui.lugar ? [aqui.lat, aqui.lon] : undefined);
    tierra = crearTierra(dia, nubes); const ce = crearCielo(Math.floor(2600 * c.q), c.movil ? 24 : 32), sa = crearSatelites(Math.floor(130 * c.q)), lu = crearLuces(L.d, L.n), pr = crearProton(); yo = crearTu().punto;
    return (todas = [ce.arcos, ce.fijas, { mesh: tierra.mesh, mirar: (k) => tierra.mirar(k), soltar() { dia.dispose(); nubes.dispose(); } }, lu, sa, pr.hilo, pr.rayo, { ...pr.punto, fija: true }, { ...yo, fija: true }]);
  },
  cuadro(t, amb, c) {
    const D = dias(t), v = Math.abs(dias(t + 0.01) - dias(t - 0.01)) / 0.02, L = Math.abs(D) / 365.25, lL = Math.log10(Math.max(L, 1e-9)), futuro = t > SIGUE;
    // The exposure: about half a second of film, whatever fits in it.
    G.uW.value = 1 - Math.exp(-v * 0.5); G.uAnual.value = ss(25, 500, v);
    // (So fast that a turn is less than a frame: then the sky only drifts.)
    const giro = (((v > 60 ? amb * 0.03 : D) % 1) + 1) % 1;
    G.uGiro.value = giro * 2 * Math.PI;
    G.uSol.value.set(cielo.sol.lon + giro * 2 * Math.PI, cielo.sol.decl); dir(cielo.sol.decl, G.uSol.value.x, G.uSolD.value);
    G.uLuna.value.set(cielo.luna.lon + (((D / 1.03505) % 1) + 1) * 2 * Math.PI, cielo.luna.decl);
    G.uHielo.value = futuro ? 0 : hielo(L); G.uDeriva.value = futuro ? ss(6.4, 8.4, lL) : 0;
    G.uL.value = futuro ? 0 : L; G.uCiud.value = futuro ? 1 - ss(2.4, 4.6, lL) : 1;
    G.uSat.value = -((D * 15) % 1) * 2 * Math.PI; G.uSatA.value = futuro ? 1 - ss(0.5, 2.5, lL) : ss(62, 25, L);
    const [la, lo, r, he, ti, fov] = ojo(t);
    dir(la * RAD, lo * RAD, nn); ee.set(0, 1, 0).cross(nn).normalize(); hh.copy(nn).cross(ee);
    hh.multiplyScalar(Math.cos(he * RAD)).addScaledVector(ee, Math.sin(he * RAD));
    p.copy(nn).multiplyScalar(1 + Math.exp(r)); const quieto = 1 - ss(PARA - 3, PARA + 1, t) * (1 - ss(SIGUE, SIGUE + 3, t));
    d.copy(nn).multiplyScalar(-Math.cos(ti * RAD)).addScaledVector(hh, Math.sin(ti * RAD)); up.copy(hh).multiplyScalar(Math.cos(ti * RAD)).addScaledVector(nn, Math.sin(ti * RAD));
    d.addScaledVector(up, 0.006 * Math.sin(amb * 0.23) * quieto).normalize();
    c.camara(p, a.copy(p).add(d), fov, 0, up, 1.35);
    // Near you, the world lowers its voice.
    const cerca = ss(33, 41, t) * (1 - ss(SIGUE - 0.5, 53, t));
    G.uTA.value = mix(1, 0.62, cerca); G.uCA.value = mix(1, 0.8, cerca); G.uTu.value.copy(tu);
    G.uVa.value = va(t)[0]; G.uCola.value = cola(t)[0]; G.uAzul.value = 1 - ss(58.5, 61.6, t);
    G.uRayo.value = clamp((t - 33.6) / 3.4); G.uRayoA.value = ss(33.6, 34, t) * (1 - ss(37, 37.8, t)); G.uCerca.value = ss(29, 36, t) * (1 - ss(50, 54, t));
    const llega = 1.2 * Math.exp(-(((t - 40.2) / 1.1) ** 2)) + 0.5 * Math.exp(-(((t - 37.1) / 0.7) ** 2));
    V.uVerde.value.set(tu.x * 1.002, tu.y * 1.002, tu.z * 1.002, ss(PARA - 0.5, PARA + 3, t) * (1 - ss(52, 58, t)) * (1 + llega)); V.uTam.value = mix(0.8, 1.25, cerca) * (1 + 0.5 * llega);
    etiqueta = ss(29, 31, t) * (1 - ss(36, 38, t));
    ver(todas, [...todas.slice(0, 8), V.uVerde.value.w > 0.003 && todas[8]]);
    return { expo: 1.1, bloom: 0.36, radio: 0.7, umbral: 0.2, vineta: 0.36, sombra: 0.25 };
  },
  placa(g, u, t, c, tinta) {
    const W = g.canvas.width, H = g.canvas.height;
    if (t < PARA - 1.5) hitos(g, u, Math.abs(dias(t)) / 365.25, 0.85, tinta);
    const k = ahoraMismo(t) ? ss(PARA - 0.8, PARA + 0.6, t) * (1 - ss(SIGUE - 0.6, SIGUE + 0.6, t)) : 0;
    if (k > 0) { const f = pq.has('hora') ? new Date(HOY) : new Date(); rotulo(g, u, W / 2, H * 0.1, `${f.toLocaleTimeString('es-CL', { hour12: false })}${aqui.lugar ? ' · ' + aqui.lugar : ''}`, 13, tinta, 0.8 * k, false); }
    if (etiqueta > 0.01) { q.copy(tu).project(c.e.camera); g.save(); rotulo(g, u, (q.x * 0.5 + 0.5) * W + 96 * u, (0.5 - q.y * 0.5) * H - 36 * u, `tú, ahora${aqui.lugar ? ' · ' + aqui.lugar : ''}`, 11.5, tinta, etiqueta * 0.9, false); g.restore(); }
  },
};
