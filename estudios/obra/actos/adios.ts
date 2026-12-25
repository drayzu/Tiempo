import * as THREE from 'three';
import { hilos, mix, puntos, ss, u1, u3, type Uni } from '../luz';
import { rotulo } from '../hitos';
import { ver, type Acto, type Pieza } from '../acto';
import { LADO, MIRA, SALE, VA } from './restos';

/**
 * Do protons die? (GUION 64–65). The blue thread, near, for the first time since it was born: the
 * three are still there. Then they come apart, and go out, one by one.
 */
const A = { uQt: u1(), uQl: u1(7), uR: u1(), uG: u1(), uA: u1(), uC: u1(1), uX: u3(2, 2, 2) }, uA = A as unknown as Uni, v3 = (v: THREE.Vector3) => `vec3(${v.toArray().map((x) => x.toFixed(4)).join(', ')})`;
const RUTA = `vec3 ruta(float q) { return ${v3(SALE)} + ${v3(VA)} * q + vec3(0.0, 0.16 * sin(q * 0.55), 0.22 * sin(q * 0.4 + 1.0) - 0.22 * sin(1.0)) * ss(0.0, 6.0, q); }
  uniform float uQt, uQl, uR, uG, uA, uC; uniform vec3 uX;
  /** The same braid as always; and how it comes apart. */
  vec3 tres(int t, float q) { vec3 o = ruta(q), v = normalize(ruta(q + 0.01) - ruta(q - 0.01)), e1 = normalize(cross(v, vec3(0.13, 0.96, 0.24))), e2 = cross(v, e1); float xw = clamp((q - 14.5) / 8.0, 0.0, 1.0), qv = q < 14.5 ? q * 6.0 : 6.0 * (14.5 + 8.0 * (xw - xw * xw * xw + 0.5 * xw * xw * xw * xw)), T = float(t), f = T * 2.0944 + 0.75 * xw * xw * (3.0 - 2.0 * xw) + qv + 0.55 * sin(qv * 0.23 + 1.0) + 0.30 * sin(qv * 0.41 + T), r = uR * (1.0 + 0.16 * sin(qv * 0.37 + T * 1.7) + 0.08 * sin(qv * 0.83)); float y = max(q - 15.5, 0.0); f += 0.10 * y * sin(T * 2.4 + 0.6); r *= 1.0 + 0.030 * pow(y, 1.75) * (1.0 + 0.25 * sin(T * 2.7 + 1.0)); return o + (e1 * cos(f) + e2 * sin(f)) * r; }
  vec3 suyo(int t) { return mix(t == 0 ? vec3(1.0, 0.16, 0.10) : t == 1 ? vec3(0.14, 0.95, 0.32) : vec3(0.20, 0.42, 1.0), vec3(0.24, 0.50, 1.0), uC); }`;
const ruta = (q: number, o: THREE.Vector3) => { const k = ss(0, 6, q); return o.copy(SALE).addScaledVector(VA, q).add(new THREE.Vector3(0, 0.16 * Math.sin(q * 0.55) * k, (0.22 * Math.sin(q * 0.4 + 1) - 0.22 * Math.sin(1)) * k)); };
/** When each goes out: with its note. */
const SE_VAN = [21.4, 24.3, 27.2];
let azul: Pieza, puntas: Pieza, todas: Pieza[] = [];
const h = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3(), CERCA = new THREE.Vector3(0.10, 0.16, 0.86), VE = new THREE.Vector3(-0.78, 0.02, -0.62);

export const adios: Acto = {
  id: 'adios', dura: 36,
  voces: [[1.6, 13, '¿Mueren los protones?', 'Nadie ha visto morir uno. Si mueren, el tuyo también.'], [19.4, 32, 'Adiós', 'Fue hidrógeno, luz, agua, parte de ti. Adiós.']],
  eras: [[0, '¿Mueren los protones?', 'VI', 'E'], [19, 'Adiós', 'VI', 'E']],
  hora: (t) => [3, 27.1 + 6.9 * ss(-4, 19, t) + 6 * ss(19, 38, t)],
  escena: (t) => (t < 19.9 ? 'protones' : 'Adiós'),
  crear() {
    azul = hilos(9, 900, `${RUTA} void hilo(int id, float k, out vec3 p, out vec3 c, out float s, out float a) { int t = id % 3, m = id / 3; float q = uQt - uQl * pow(k, 1.9); p = tres(t, q); float d = distance(uCam, p), on = pow(0.5 + 0.5 * sin(q * 1.86 - uT * 1.7), 5.0);
      c = mix(suyo(t), vec3(0.42, 0.68, 1.0), m == 0 ? 0.25 + 0.5 * uC : 0.0); s = uG * (m == 0 ? 0.0055 : m == 1 ? 0.018 : 0.075); a = uA * (m == 0 ? 0.80 : m == 1 ? 0.26 : 0.032) * (0.65 + 0.9 * on) * ss(1.0, 0.3, k) * ss(0.0, 0.002, k);
      // From here on nobody knows: dots.
      if (q > 8.0) { float g = fract(q * 24.0); a *= mix(1.0, 1.7 * ss(0.04, 0.24, g) * ss(0.66, 0.44, g), ss(8.0, 9.0, q)); } float qu = uX[t]; a *= ss(qu, qu - 0.22, k); }`, uA, 22);
    puntas = { ...puntos(9, `${RUTA} void forma(int id, out vec3 p, out vec3 c, out float s, out float a) { int t = id % 3, m = id / 3; p = tres(t, uQt); float z = distance(p, uCam); c = m == 0 ? mix(suyo(t), vec3(1.0), 0.55) : suyo(t); s = z * (m == 0 ? 0.0060 : m == 1 ? 0.020 : 0.085); a = uA * (1.0 - uC) * (m == 0 ? 3.0 : m == 1 ? 0.9 : 0.09) * ss(-0.02, 0.16, uX[t]); }`, uA, 300), fija: true };
    return (todas = [azul, puntas]);
  },
  cuadro(t, amb, c) {
    ruta(t, h);
    const k = ss(0, 11, t), u = ss(17, 27, t), lj = ss(28, 36, t);
    // Beside it, and then before it, looking back along all it has been.
    p.copy(LADO).lerp(CERCA, 1 - (1 - k) ** 1.6); p.x += 0.10 * Math.sin(t * 0.21) * k; p.y += 0.04 * Math.sin(t * 0.33) * k; p.addScaledVector(CERCA, 0.55 * u + 0.3 * lj); q.copy(MIRA).lerp(VE, k);
    c.camara(p.add(h), q.add(h), mix(50, 46, k), 0.10 * Math.sin(t * 0.13) * k, undefined, 2.1);
    A.uQt.value = t; A.uQl.value = mix(7, 11, k); A.uR.value = mix(0.0525, 0.115, k); A.uG.value = mix(0.84, 0.62, k); A.uA.value = mix(0.62, 0.8, k);
    A.uC.value = 1 - 0.94 * ss(3, 9.5, t);
    SE_VAN.forEach((x, i) => { const y = 1.25 - 1.27 * ss(x - 0.2, x + 3.0, t) ** 0.8; A.uX.value.setComponent(i, y); });
    c.azul(h, ss(1, 0, ss(5.5, 11, t)) * (1 + 0.06 * Math.sin(amb * 2)), mix(1, 0.5, k));
    ver(todas, [t < SE_VAN[2] + 3.2 && azul, t > 2.5 && t < SE_VAN[2] + 3.2 && puntas]);
    return { expo: 1.15, bloom: 0.44, radio: 0.7, umbral: 0.14, vineta: 0.42, sombra: 0.25 };
  },
  placa(g, u, t, _c, ti) { const k = ss(7.5, 9, t) * (1 - ss(17, 18.5, t)); if (k > 0.01) rotulo(g, u, g.canvas.width / 2, g.canvas.height * 0.1, 'si los protones no decaen, el nuestro sigue aquí, para siempre', 9.5, ti, 0.8 * k, false); },
};
