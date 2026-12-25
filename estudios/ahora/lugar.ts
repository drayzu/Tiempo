import * as THREE from 'three';

/** Where you probably are and what the sky is doing there, as in the piece (src/eras/ahora.ts). */
const RAD = Math.PI / 180;
export function dondeEstas(): { lat: number; lon: number; lugar: string } {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  const known: Record<string, [number, number]> = {
    'America/Santiago': [-33.45, -70.67], 'America/Argentina/Buenos_Aires': [-34.6, -58.38], 'America/Buenos_Aires': [-34.6, -58.38], 'America/Lima': [-12.05, -77.04], 'America/Bogota': [4.71, -74.07], 'America/Mexico_City': [19.43, -99.13], 'America/Caracas': [10.48, -66.9], 'America/Montevideo': [-34.9, -56.16], 'America/Sao_Paulo': [-23.55, -46.63], 'America/New_York': [40.71, -74.0], 'America/Chicago': [41.88, -87.63], 'America/Denver': [39.74, -104.99], 'America/Los_Angeles': [34.05, -118.24], 'Europe/Madrid': [40.42, -3.7], 'Europe/London': [51.51, -0.13], 'Europe/Paris': [48.86, 2.35], 'Europe/Berlin': [52.52, 13.4], 'Asia/Tokyo': [35.68, 139.69], 'Australia/Sydney': [-33.87, 151.21],
  };
  const k = known[tz];
  if (k) return { lat: k[0], lon: k[1], lugar: tz.split('/').pop()!.replace(/_/g, ' ') };
  return { lat: tz.startsWith('America') ? 0 : tz.startsWith('Australia') ? -30 : 40, lon: (-new Date().getTimezoneOffset() / 60) * 15, lugar: '' };
}

/** The Sun and the Moon at an instant: declination and the longitude where they are overhead (radians). */
export function cieloEn(ms: number) {
  const d = new Date(ms), doy = (ms - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000;
  const decl = 23.44 * RAD * Math.sin(((2 * Math.PI) / 365.25) * (doy - 80));
  const lon = -15 * (d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600 - 12) * RAD;
  const lam = ((2 * Math.PI) / 365.25) * (doy - 80), eps = 23.44 * RAD;
  const fase = ((((ms - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588) % 1) + 1) % 1, lm = lam + fase * 2 * Math.PI;
  const ra = (l: number) => Math.atan2(Math.cos(eps) * Math.sin(l), Math.cos(l));
  return { sol: { decl, lon }, luna: { decl: Math.asin(Math.sin(eps) * Math.sin(lm)), lon: lon + ra(lm) - ra(lam) } };
}

/** On the globe, turning with it: longitudes grow to the east, the north is up. */
export const dir = (la: number, lo: number, o = new THREE.Vector3()) => o.set(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));

/** The ice ages, roughly (a sketch, as in the piece): they grow slowly and melt fast. */
export function hielo(L: number) {
  if (L < 11700 || L > 1.2e6) return 0;
  const P = 100000, x = (L - 11700) % P, r = P * 0.13, k = x < r ? x / r : x < P * 0.94 ? 1 - (x - r) / (P * 0.94 - r) : 0;
  return k * k * (3 - 2 * k);
}

export const HITOS: [number, string][] = [
  [3.0e5, 'Homo sapiens'], [2.1e4, 'el último máximo glacial'], [1.17e4, 'termina la glaciación; nace la agricultura'], [5.2e3, 'la escritura'],
  [483, 'Copérnico: la Tierra gira alrededor del Sol'], [97.6, 'Hubble: el universo se expande'], [57.4, 'llegamos a la Luna'], [11.2, 'se oyen ondas gravitacionales'], [1, 'hace un año, hoy'], [1 / 365.25, 'ayer a esta hora'], [1 / 365.25 / 24, 'hace una hora'],
];
