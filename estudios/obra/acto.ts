import * as THREE from 'three';
import type { Escenario } from '../cruce/escenario';
import type { Certeza } from '../../src/engine/eras';
import type { Medio } from './luz';

/** What a stretch of the journey is made of: anything the workshop (`luz.ts`) makes. */
export interface Pieza { pts?: THREE.Points; mesh?: THREE.Mesh; n?: number; u?: Record<string, THREE.IUniform>; mirar?(c: THREE.PerspectiveCamera): void; antes?(): void; soltar?(): void; /** Its count stays, however slow the machine. */ fija?: boolean }
export const objeto = (p: Pieza) => (p.pts ?? p.mesh)!;

/** [from, to, its name, its sentence]: seconds of the act. */
export type Voz = [number, number, string, string];
/** What the clocks read: since the beginning (0, log10 s), back from now (1, log10 years), now (2), ahead (3, log10 years), before time (4), since you arrived (5). */
export type Hora = [0 | 1 | 2 | 3 | 4 | 5, number];

/** How the film is developed at this instant. */
export interface Luz {
  expo?: number; bloom?: number; radio?: number; umbral?: number; vineta?: number;
  /** The plate's ink: 1 is dark, over a white sky. */
  tinta?: number;
  /** A shade behind the words, where the film is bright. */
  sombra?: number;
}

export interface Ctx {
  e: Escenario;
  movil: boolean;
  /** How many of each (a phone, fewer). */
  q: number;
  asp: number;
  /** You: the choice at the fork, and what has been seen. */
  est: Viaje;
  /** From here, looking there. `giro`: roll. */
  camara(p: THREE.Vector3, mira: THREE.Vector3, fov: number, giro?: number, arriba?: THREE.Vector3, ancho?: number): void;
  /** Your proton, and you: the same two lights in the whole piece (0: unseen; `tam` 1: the usual). */
  azul(p: THREE.Vector3, a: number, tam?: number): void;
  verde(p: THREE.Vector3, a: number, tam?: number): void;
  /** Light over the whole frame. */
  velo(r: number, g: number, b: number): void;
}
/** The fork, in its act's own seconds: when it is open, and when the path is taken. */
export const CRUCE = 67, ELIGE = 88;
/** Where each end is on the screen (-1..1), for the hand; where its name goes (px), how much of it is seen, how big. */
export const PUNTAS = [0, 1, 2, 3].map(() => ({ x: 9, y: 9, bx: 0, by: 0, a: 0, k: 1 }));
export interface Viaje { t: number; b: number; va: number[]; visto: number[]; vuelve: boolean; marcha: boolean }

export interface Acto {
  id: string;
  dura: number;
  voces: Voz[];
  /** Its eras on the cone: [second, label, act, how sure]. */
  eras: [number, string, string, Certeza][];
  hora(t: number): Hora;
  /** Where the clock alone does not say it: the temperature (log10 K). The size follows it. */
  temple?(t: number): number;
  /** It ends inside dust or clouds, and the next one begins in them: their colour, seconds to close, seconds to open. */
  polvo?: [r: number, g: number, b: number, cierra: number, abre: number];
  /** The moment, in the sound's score. */
  escena(t: number): string;
  crear(c: Ctx): Pieza[] | Promise<Pieza[]>;
  cuadro(t: number, amb: number, c: Ctx): Luz;
  /** Words of its own over the picture (the milestones, you). */
  placa?(g: CanvasRenderingContext2D, u: number, t: number, c: Ctx, tinta: number): void;
}
/** Only these are seen now. */
export function ver(todas: Pieza[], estas: (Pieza | false | undefined)[]) { for (const p of todas) objeto(p).visible = estas.includes(p); }
export type { Medio };
