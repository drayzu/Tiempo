import type { Acto } from './acto';
import { apertura } from './actos/apertura';
import { antes } from './actos/antes';
import { inflacion } from './actos/inflacion';
import { plasma } from './actos/plasma';
import { niebla } from './actos/niebla';
import { amanecer } from './actos/amanecer';
import { cuasar } from './actos/cuasar';
import { vialactea } from './actos/vialactea';
import { nube } from './actos/nube';
import { rocas } from './actos/rocas';
import { tea } from './actos/tea';
import { lluvia } from './actos/lluvia';
import { ahora } from './actos/ahora';
import { solmuere } from './actos/solmuere';
import { cruce } from './actos/cruce';

/** The whole piece, in order. After the crossing, the path you leaned towards; and the end is the same. */
export const COMUNES: Acto[] = [apertura, antes, inflacion, plasma, niebla, amanecer, cuasar, vialactea, nube, rocas, tea, lluvia, ahora, solmuere, cruce];
export const FINALES: Acto[][] = [[], [], [], []];
export const CIERRE: Acto[] = [];
