import { ink, nota, rotulo } from '../../src/engine/placa';
import { ss } from './luz';
import { HITOS as CERCA } from '../ahora/lugar';

/** The milestones of always, each when it passes (years ago). */
const HITOS: [number, string][] = [
  [2.4e9, 'el aire se llena de oxígeno'], [1.0e9, 'las primeras algas multicelulares'], [5.39e8, 'la explosión del Cámbrico'], [3.75e8, 'los primeros animales salen del agua'], [2.3e8, 'los primeros dinosaurios'],
  [6.6e7, 'el asteroide: fin de los dinosaurios'], [7e6, 'los primeros homínidos'], [3.3e6, 'las primeras herramientas de piedra'], ...CERCA,
];
export function hitos(g: CanvasRenderingContext2D, u: number, L: number, a: number, tinta = 0, ancho = L > 1 ? 0.10 : 0.6) {
  let m = 9, s = ''; const l = Math.log10(Math.max(L, 1e-9));
  for (const [A, t] of HITOS) { const x = Math.abs(Math.log10(A) - l); if (x < m) { m = x; s = t; } }
  if (s) rotulo(g, u, g.canvas.width / 2, g.canvas.height * 0.1, s, 13, tinta, a * (1 - ss(ancho * 0.5, ancho, m)), false);
}
export { ink, nota, rotulo };
