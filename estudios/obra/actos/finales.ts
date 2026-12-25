import * as THREE from 'three';
import { crearFinales, F } from '../../cruce/finales';
import { camino } from '../camino';
import { rotulo } from '../hitos';
import { clamp, crearAzul, hiloAzul, mix, pista, puntos, SEM, SEMILLA, ss, telon, u1, u4, U, VOL, VOLU, type Uni, medio, type Medio } from '../luz';
import type { Acto, Hora, Pieza, Voz } from '../acto';
import { boca } from './cruce';

/**
 * The four endings, as in the crossing's test (GUION 59–60, 68–69, 72–77), in the piece: each has its
 * own seconds (`T`: the test's), and your thread is in all of them.
 */
interface Plan { id: string; b: number; dura: number; T: number[][]; voces: Voz[]; eras: Acto['eras']; hora(t: number): Hora; escena(t: number): string; temple?(t: number): number; via: number[][]; nota?: [number, number, string, number?]; /** It comes from the fork. */ boca?: boolean; /** Without the galaxy. */ solo?: boolean }

const OJOS = [
  pista([[0, 9, 13, 46], [9, 6, 8, 34], [17, 2.5, 3, 18], [23, 0.4, 0.5, 5.5], [27, 0.05, 0.1, 2.6], [31, 0, 0, 2.35]]),
  pista([[0, 12, 13, 46], [6, 8, 7, 30], [11, 3, 3, 15], [17, 0, 0.4, 7], [22, 0, 0, 4.4], [31, 0, 0, 3.8]]),
  pista([[0, 8, 12, 48], [9, 4, 7, 38], [18, 0, 3, 27], [27, 0, 0, 13], [31, 0, 0, 10]]),
  pista([[0, -7, 8, 50], [14, -4, 7, 45], [31, -1, 5, 41]]),
];
const BURB = new THREE.Vector3(-92, 46, -330);
const radio = (T: number) => (T < 3.5 ? 0 : 0.6 + 15.6 * (T - 3.5) + 0.45 * (T - 3.5) ** 2);
const a = new THREE.Vector3(), mira = new THREE.Vector3(), p = new THREE.Vector3();

function final(P: Plan): Acto {
  const T_ = pista(P.T), { b } = P, H = hiloAzul(), HT = hiloAzul(), X = { uQuA: u1(), uSemA: u1(), uCie: u4() };
  let fi: ReturnType<typeof crearFinales>, via: ReturnType<typeof camino>, azul: Pieza, tinta: Pieza, queda: Pieza, sem: ReturnType<typeof telon>, mFue: Medio, mRed: Medio, todas: Pieza[] = [];
  return {
    id: P.id, dura: P.dura, voces: P.voces, eras: P.eras, hora: P.hora, temple: P.temple, escena: P.escena,
    crear(c) {
      const q = c.movil ? 0.4 : 1, n = P.solo ? 0 : 1;
      fi = crearFinales(Math.max(4, Math.floor(90000 * q * n)), Math.max(1, Math.floor(22000 * q * n)), Math.max(1, Math.floor(1500 * q * n)), c.movil);
      via = camino(P.via);
      azul = crearAzul(via.glsl, H, via.u as unknown as Uni, 300, 10, 1.4); tinta = crearAzul(via.glsl, HT, via.u as unknown as Uni, 260, 12, 1.4, true);
      // The first drawing, for the last time.
      sem = telon(`${VOL}${SEMILLA} uniform float uSemA; vec4 cielo(vec3 d, vec2 uv) { vec2 g = d.xy / max(-d.z, 0.22) * 2.9 * (1.0 + 0.05 * sin(uT * 0.2)); vec4 r = vo(vec3(g * 0.10, uT * 0.004)); g += (r.rb - 0.5) * 0.5; vec4 s = semilla(g), z = semilla(g * 2.3 + 5.0); float k = 0.85 * s.a + 0.22 * s.r + 0.22 * s.g + 0.10 * z.a; return vec4(mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.90, 0.72), ss(0.25, 1.0, k)) * k * k * uSemA, 0.0); }`, { ...X, ...SEM, ...VOLU } as unknown as Uni);
      // Of the whole galaxy, one is left.
      queda = { ...puntos(4, 'uniform float uQuA; void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { p = vec3(0.0); float z = length(uCam); c = id == 0 ? vec3(1.0, 0.95, 0.88) : vec3(1.0, 0.70, 0.40); s = z * (id == 0 ? 0.006 : id == 1 ? 0.020 : id == 2 ? 0.07 : 0.20); a = uQuA * (id == 0 ? 6.0 : id == 1 ? 1.0 : id == 2 ? 0.12 : 0.02); }', X as unknown as Uni, 260), fija: true };
      const tel = (x: { mesh: THREE.Mesh; mirar(k: THREE.PerspectiveCamera): void }): Pieza => ({ mesh: x.mesh, mirar: (y) => x.mirar(y) });
      // (The fire and the net are dear: they are drawn with fewer pixels.)
      mFue = medio(c.e, c.movil ? 2.2 : 1.8, [fi.fuego.mesh, sem.mesh]); mRed = medio(c.e, c.movil ? 1.7 : 1.45, [fi.red.mesh]);
      todas = [{ mesh: mFue.mesh, antes: mFue.antes, soltar: mFue.soltar, mirar: (y) => { fi.fuego.mirar(y); sem.mirar(y); } }, { mesh: mRed.mesh, antes: mRed.antes, soltar: mRed.soltar, mirar: (y) => fi.red.mirar(y) }, { mesh: fi.campo, soltar: via.soltar }, fi.estrellas, fi.estelas, tel(fi.burbuja), tel(fi.ultima), fi.lazos, { ...fi.quarks, fija: true }, azul, tinta, queda];
      return todas;
    },
    cuadro(sg, amb, c) {
      const t = T_(sg)[0], T = Math.max(0, t), asp = c.asp, vis = (o: THREE.Object3D, s: boolean) => { o.visible = s; };
      F.uFin.value = b; F.uTau.value = T; F.uFA.value = P.boca ? ss(-0.4, 2, t) : 1;
      U.uEsf.value.set(BURB.x, BURB.y, BURB.z, b === 3 ? radio(T) : 0);
      for (const o of [fi.estrellas.pts, fi.estelas.mesh, fi.campo]) vis(o, !P.solo);
      vis(fi.ultima.mesh, b === 0 && T > 15); vis(mRed.mesh, b === 1 && T > 7.5 && T < 27); vis(fi.quarks.pts, b === 1 && T > 18); vis(fi.lazos.mesh, b === 1 && T > 18); vis(mFue.mesh, b === 2 && T > 2); vis(fi.burbuja.mesh, b === 3 && T > 3.5); vis(sem.mesh, false);
      fi.fuego.u.uFocoF.value.w = fi.red.u.uFocoR.value.w = 0; fi.ultima.u.uTapa.value = 1;
      let expo = 1.12, fov = 52, gi = 0.02 * Math.sin(amb * 0.17) * (1 - ss(P.dura - 4, P.dura - 0.5, sg)), blanco = 0, az = P.solo ? 0 : 1, largo = 6;
      const [x, y, z] = OJOS[b](T); a.set(x, y, z); if (asp < 1 && b !== 1) a.multiplyScalar(mix(1.2, 1, ss(12, 24, T)));
      const m = P.boca ? boca(t + 0.4, b) : [0, 0, 0], v = p.set(m[0], m[1], m[2]);
      mira.set(0, 0, 0); F.uEst.value = 0.35;
      if (b === 0) {
        // They go out one by one; the last one is very near when it does, and what is left of it is very small.
        const vida = 1 - ss(26.6, 29.4, T);
        fi.ultima.u.uSol.value.set(0, 0, 0, mix(0.62, 0.10, ss(28.6, 31.4, T))); fi.ultima.u.uTapa.value = ss(17, 20, T);
        fi.ultima.u.uVida.value = ss(15, 19, T) * vida * (1 - 0.10 * Math.sin(amb * 9) * ss(25.4, 27.5, T));
        F.uEst.value = 0.5 * (1 - ss(8, 16, T)); F.uFA.value *= 1 - ss(28, 30.4, T);
      }
      if (b === 1) {
        F.uEst.value = 0.16 + 0.55 * ss(3, 10, T); fov = mix(52, 74, ss(3, 11, T) * (1 - ss(16, 21, T))); gi += 0.35 * ss(5, 16, T);
        const n = fi.red.u;
        F.uFA.value *= 1 - ss(9.5, 12.5, T); n.uRedA.value = 0.95 * ss(7.5, 12.5, T) * (1 - ss(21.5, 24.5, T)) * (P.solo ? ss(0, 2.6, sg) : 0.7 * (1 - ss(P.dura - 3, P.dura - 0.2, sg))); n.uRoto.value = 0.92 * ss(12.5, 22.5, T); n.uVuela.value = 0.012 * T + 0.0030 * T * T;
        fi.pro.uProA.value = ss(18.5, 21.5, T) * (1 - ss(28.6, 30, T)); fi.pro.uJala.value = 0.05 * Math.sin(amb * 3) * ss(22, 26, T) + 3.6 * ss(25.2, 29.2, T) ** 2;
      }
      if (b === 2) {
        const f = fi.fuego.u;
        f.uCalor.value = clamp(ss(1, 30, T) * 1.05); f.uCae.value = 0.10 * T + 0.004 * T * T; F.uFA.value *= 1 - 0.97 * ss(15, 22, T); F.uEst.value = 0.3 + 0.5 * ss(8, 18, T);
        fov = mix(52, 80, ss(10, 28, T)); blanco = 1.6 * ss(26.5, 29.6, T) ** 2; expo *= 1 - ss(29.6, 30.8, T); gi += 0.5 * ss(12, 30, T) ** 2;
        X.uSemA.value = 0.8 * ss(18.5, 24, T) * (1 - ss(27.5, 29.5, T)); vis(sem.mesh, X.uSemA.value > 0.002);
      }
      if (b === 3) {
        const d = BURB.distanceTo(a), r = radio(T); mira.set(-26 * ss(4, 11, T), 11 * ss(4, 11, T), -40).multiplyScalar(ss(0, 6, T));
        const k = (r - d) / 16;
        if (k > -3) { const f = Math.exp(-Math.abs(k) * (k < 0 ? 2.2 : 0.8)); v.set(0.95 * f, 0.75 * f, 1.5 * f).multiplyScalar(1.7); }
        if (r >= d) { az = 0; for (const o of [fi.estrellas.pts, fi.estelas.mesh, fi.campo, fi.burbuja.mesh]) o.visible = false; }
      }
      c.camara(a, mira, fov, gi);
      c.velo(v.x + blanco, v.y + blanco, v.z + blanco); const claro = v.x + blanco;
      X.uQuA.value = b === 1 && !P.solo ? ss(P.dura - 5, P.dura - 1, sg) : 0; vis(queda.pts!, X.uQuA.value > 0.002);
      // Your thread.
      via.en(sg, p); const de = p.distanceTo(a), cl = b === 2 ? ss(15.5, 18.5, T) : 0;
      az *= P.boca ? ss(1.2, 4, sg) : 1;
      largo = Math.min(9, 0.5 + sg);
      for (const [h, k] of [[H, 1 - cl], [HT, cl * (1 - ss(28.4, 29.8, T))]] as const) {
        h.uHiT.value = sg; h.uHiL.value = largo; h.uHiR.value = Math.min(de, 40) * (0.0045 + (b === 2 ? 0.16 * ss(22, 29, T) ** 2 : 0)); h.uHiV.value = b === 2 ? mix(2.6, 1.6, ss(21, 26, T)) : 2.6; h.uHiG.value = Math.min(de, 40) * (h === HT ? 0.55 : 0.12); h.uHiF.value = 0; h.uHiC.value = b === 2 ? 1 - ss(21, 24, T) : 1; h.uHiA.value = 0.62 * az * k * (b === 0 ? 1 - ss(30, 35, sg) : 1) * (h === HT ? 2.6 : 1);
      }
      if (b === 1 && !P.solo) { const f = 1 - ss(P.dura - 3, P.dura - 0.6, sg); az *= f; H.uHiA.value *= f; }
      // (What was left of the Earth, last: from it, the three.)
      if (P.solo) { p.set(0, 0, 0); az = 1 - ss(0.8, 3.4, sg); }
      c.azul(p, az * (1 - cl), 0.8); vis(azul.mesh!, H.uHiA.value > 0.003); vis(tinta.mesh!, HT.uHiA.value > 0.003);
      // (A white sky has no dark corners.)
      return { expo, bloom: 0.5, radio: 0.72, umbral: 0.16, vineta: 0.42 * (1 - clamp(Math.max(claro * 1.6, b === 2 ? ss(16, 24, T) * 0.9 : 0))), sombra: b === 2 ? ss(6, 12, T) * (1 - ss(21.4, 22.6, T)) : 0.2, tinta: b === 2 ? ss(21.6, 22.6, T) * (1 - ss(29.8, 30.4, T)) : 0 };
    },
    placa(g, u, t, c, ti) { if (P.nota) { const k = ss(P.nota[0], P.nota[0] + 1.5, t) * (1 - ss(P.nota[1] - 1.5, P.nota[1], t)); if (k > 0.01) rotulo(g, u, g.canvas.width / 2, g.canvas.height * (P.nota[3] ?? 0.1), P.nota[2], P.nota[3] ? 13 : 9.5, ti, 0.8 * k, false); } },
  };
}

export const frio = final({
  id: 'frio', b: 0, dura: 36, boca: true, T: [[-6, -7.4], [0, -0.4], [16, 14.4], [29, 26.2], [33, 29.4], [36, 31.5], [40, 34.5]],
  voces: [[1.6, 13.5, 'Un cielo con una sola galaxia', 'Las demás galaxias se alejan hasta perderse. Quien viva aquí no sabrá que hubo un Big Bang.'], [20, 32.5, 'La última estrella', 'Se apaga la última estrella. Nadie volverá a ver un amanecer.']],
  eras: [[0, 'Una sola galaxia', 'VI', 'T'], [16, 'La última estrella', 'VI', 'T']],
  hora: (t) => [3, pista([[0, 10.2], [5, 11], [13, 12.05], [20, 13.2], [30, 14.05], [36, 14.2]])(t)[0]],
  escena: (t) => (t < 17 ? 'Un cielo con una sola galaxia' : 'La última estrella'),
  via: [[-9, -16, -3, 8], [0, -12, 1.4, 17], [6, -3, 2.0, 21], [12, 8, 1.2, 16], [18, 9, 2.2, 7], [24, 3.6, 1.2, 4.0], [30, 1.5, 0.52, 0.9], [36, 1.05, 0.42, 0.0], [40, 0.95, 0.40, -0.2]],
});
export const desgarro = final({
  id: 'desgarro', b: 1, dura: 24, boca: true, T: [[-6, -5], [0, -0.4], [12, 6.2], [24, 12.6], [28, 14.7]],
  voces: [[1.4, 10.6, 'El Gran Desgarro', 'Si la energía oscura crece sin freno, la expansión lo rompe todo, de lo grande a lo pequeño.'], [12.4, 22, 'Faltan 60 millones de años', 'La galaxia se deshace.']],
  eras: [[0, 'Gran Desgarro', 'VI', 'E'], [12, 'Faltan 60 millones de años', 'VI', 'E']],
  hora: (t) => [3, pista([[0, 10.2], [6, 10.3], [24, 10.342]])(t)[0]], escena: () => 'Faltan 60 millones de años',
  via: [[-9, 4, -2, 6], [0, -6, 1, 14], [6, 2, 3, 15], [12, 5.5, 3.4, 9], [18, 3.4, 2.2, 4], [24, 1.2, 1.2, 0], [28, 0.4, 0.9, -1]],
});
export const atomo = final({
  id: 'atomo', b: 1, dura: 20, solo: true, T: [[-4, 14.0], [0, 17], [5, 21.5], [14, 27.8], [18, 31], [22, 34]],
  voces: [[5, 15.5, 'Faltan 10⁻¹⁹ segundos', 'Se rompen los átomos, y tu protón con ellos. Después, el espacio.']],
  eras: [[0, 'Faltan 10⁻¹⁹ segundos', 'VI', 'E']], hora: () => [3, 10.342], nota: [15.6, 20.4, 'el tiempo se acaba', 0.45], escena: (t) => (t < 16.5 ? 'Faltan 10⁻¹⁹ segundos' : 'oscuridad'), via: [[0, 0, 0, 0], [20, 0, 0, 0.1]],
});
export const colapso = final({
  id: 'colapso', b: 2, dura: 56, boca: true, T: [[-6, -4.6], [0, -0.4], [14, 8.2], [32, 17.4], [51, 29.4], [54.5, 31.2], [58, 33]],
  voces: [[1.4, 12.5, 'El Gran Colapso', 'Si la energía oscura se debilita, todo vuelve a caer, y a calentarse.'], [15.5, 29, 'Todo vuelve a caer', 'Las galaxias regresan y el cielo empieza a brillar.'], [34, 48.5, 'De vuelta a la niebla', 'Todo vuelve a ser fuego, como al principio. ¿Un final, o un comienzo?']],
  eras: [[0, 'Gran Colapso', 'VI', 'E'], [14, 'Todo vuelve a caer', 'VI', 'E'], [32, 'De vuelta a la niebla', 'VI', 'E']],
  hora: (t) => [3, pista([[0, 10.2], [14, 10.24], [32, 10.27], [56, 10.29]])(t)[0]],
  // (It cools until it stops growing; and then back, up to the heat of the beginning.)
  temple: (t) => pista([[0, 0.08], [9, 0], [16, 0.25], [24, 1.3], [32, 3.0], [37, 3.55], [43, 4.4], [48, 10], [53, 32]])(t)[0], escena: (t) => (t < 32 ? 'Todo vuelve a caer' : t < 53 ? 'De vuelta a la niebla' : 'oscuridad'),
  via: [[-9, -14, 2, 10], [0, -9, 2.6, 22], [8, 3, 2.0, 24], [16, 9.5, 2.2, 15], [24, 6, 1.4, 6], [32, -1, 0.6, 5], [40, -3.0, 0.9, 1.5], [48, -0.6, 0.3, 1.0], [58, 0.3, 0.0, 0.0]],
});
export const vacio = final({
  id: 'vacio', b: 3, dura: 46, boca: true, T: [[-6, -4], [0, -0.4], [24, 11.6], [38, 19.4], [46, 24.5], [50, 27]],
  voces: [[1.4, 14, 'El vacío que decae', 'Si nuestro vacío no es el más estable, una burbuja de otro vacío podría nacer en cualquier parte.'], [25.5, 37, 'Sin aviso', 'Viaja casi a la velocidad de la luz: nadie la vería venir.']],
  eras: [[0, 'El vacío que decae', 'VI', 'E'], [24, 'Sin aviso', 'VI', 'E']], nota: [15, 25, 'la pared de la burbuja, dibujada: viaja a la velocidad de la luz y nadie la vería venir'],
  hora: (t) => [3, pista([[0, 10.2], [46, 10.25]])(t)[0]], escena: (t) => (t < 24 ? 'vacio' : t < 39 ? 'Sin aviso' : 'oscuridad'),
  via: [[-9, -17, 1, 14], [0, -13, 3, 24], [10, -4, 3.6, 28], [20, 3, 3.4, 26], [30, 5, 4.0, 21], [40, 1, 4.4, 18], [50, -5, 4.0, 17]],
});
