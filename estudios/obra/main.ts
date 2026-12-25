import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '../../src/style.css';
import './style.css';
import * as THREE from 'three';
import { AGE, R_OBS, YEAR, logScaleFactor, logTemperature, transparency } from '../../src/lib/cosmo';
import { bbColor, bbVisible } from '../../src/lib/cuerpo-negro';
import { cono, ficha, hud, llegaste, type Cono, type Lectura } from '../../src/engine/placa';
import { crearSonido } from '../../src/engine/sonido';
import { crearMarco } from '../../src/marco/marco';
import { crearNumero } from '../../src/numero';
import { lang, tx } from '../../src/i18n';
import { crearEscenario } from '../cruce/escenario';
import { crearFluidez } from '../cruce/fluidez';
import { CAL, FRIAS, respiro, clamp, hornear, mix, puntos, ss, telon, U, VOL, VOLU, type Uni } from './luz';
import { CRUCE, ELIGE, objeto, PUNTAS, type Acto, type Ctx, type Hora, type Luz, type Pieza, type Viaje } from './acto';
import { COMUNES, FINALES, CIERRE } from './recorrido';
import { FICHAS } from './textos';

/**
 * Tiempo, remade: one flight through a chain of acts, each a function of its own seconds, so it all
 * runs both ways. The page's scroll is time; at the fork the path that is chosen becomes the rest
 * of the page (nothing reloads).
 */
const params = new URLSearchParams(location.search);
const cap = /^(\d+)x(\d+)$/.exec(params.get('cap') ?? '');
const fijo = cap ? { w: +cap[1], h: +cap[2] } : null;
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const canvas = $<HTMLCanvasElement>('#scene');
const movil = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 500;
const e = crearEscenario(canvas, fijo, movil ? 1.25 : 1.5);
e.acabado.uniforms.uGrain.value = 0.022;
hornear(e.renderer);
// (What glows starts to glow little by little: a hard threshold drew an edge around every light.)
(e.bloom.highPassUniforms as Record<string, THREE.IUniform>).smoothWidth.value = 0.35;
const RAD = Math.PI / 180;

/** Seconds of film per pixel of page: what the published piece had. */
const PX = 253;
const est: Viaje = { t: 0, b: -1, va: [0, 0, 0, 0], visto: [0, 0, 0, 0], vuelve: false, marcha: false };
const NOMBRES = ['frio', 'desgarro', 'colapso', 'vacio'];
{ const f = NOMBRES.indexOf(params.get('final') ?? params.get('va') ?? ''); if (f >= 0) est.b = f; }

// ---- The journey.
interface Tramo { acto: Acto; desde: number }
let viaje: Tramo[] = [], total = 0;
function trazar() {
  viaje = []; total = 0;
  for (const acto of [...COMUNES, ...FINALES[Math.max(0, est.b)], ...CIERRE]) { viaje.push({ acto, desde: total }); total += acto.dura; }
}
trazar();
const donde = (t: number) => { let i = viaje.length - 1; while (i > 0 && t < viaje[i].desde) i--; return i; };
const inicioDe = (id: string) => viaje.find((x) => x.acto.id === id)?.desde ?? 0;

// ---- The two lights that are the same in the whole piece.
const L2 = { uAzul: { value: new THREE.Vector4() }, uVerde: { value: new THREE.Vector4() }, uTamL: { value: new THREE.Vector2(1, 1) } };
const luces = puntos(6, `uniform vec4 uAzul, uVerde; uniform vec2 uTamL; void forma(int id, out vec3 p, out vec3 c, out float s, out float a) {
  bool az = id < 3; int i = id % 3; vec4 q = az ? uAzul : uVerde; p = q.xyz; float z = distance(uCam, p), r = 0.5 + 0.5 * sin(uT * 1.25), k = az ? uTamL.x : uTamL.y;
  c = az ? (i == 0 ? vec3(0.72, 0.86, 1.0) : vec3(0.30, 0.56, 1.0)) : (i == 0 ? vec3(0.78, 1.0, 0.92) : vec3(0.16, 0.92, 0.68)); s = z * k * (i == 0 ? 0.0060 : i == 1 ? 0.017 + (az ? 0.0 : 0.004 * r) : 0.070 + (az ? 0.0 : 0.012 * r)); a = q.w * (i == 0 ? 3.0 : i == 1 ? 0.8 : 0.07 + (az ? 0.0 : 0.03 * r)); }`, L2 as unknown as Uni, 260);
const velo = telon(`${VOL} uniform vec3 uVelo, uPolvo; uniform float uTapa; vec4 cielo(vec3 d, vec2 uv) { vec3 x = vec3(uv * vec2(0.42, 0.24), uT * 0.05); float n = 0.5, k = 0.0; if (uTapa >= 0.002) { n = vo(x).r * 0.65 + vo(x * 2.3 + 0.4).r * 0.35; k = clamp(uTapa * (1.0 + 1.4 * (n - 0.5) * (1.0 - uTapa)), 0.0, 1.0); } return vec4(uVelo * (1.0 - k) + uPolvo * (0.45 + 1.1 * n) * k, k); }`, { uVelo: { value: new THREE.Vector3() }, uPolvo: { value: new THREE.Vector3() }, uTapa: { value: 0 }, ...VOLU });
luces.pts.renderOrder = 900; velo.mesh.renderOrder = 901;
e.scene.add(luces.pts, velo.mesh);

const a0 = new THREE.Vector3();
const c: Ctx = {
  e, movil, q: movil ? 0.45 : 1, asp: 16 / 9, est,
  camara(p, mira, fov, giro = 0, arriba, ancho = 1.45) {
    const cam = e.camera, asp = cam.aspect;
    cam.position.copy(p); if (arriba) cam.up.copy(arriba); else cam.up.set(0, 1, 0); cam.lookAt(mira); cam.rotateZ(giro);
    cam.fov = asp < 1.2 ? Math.min(100, (2 * Math.atan(Math.tan((fov * RAD) / 2) * Math.min(ancho, 1.2 / asp))) / RAD) : fov;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.uH.value = e.H; U.uRes.value.set(e.W, e.H); U.uFocal.value = e.H / 2 / Math.tan((cam.fov * RAD) / 2); U.uCam.value.copy(p);
  },
  azul(p, a, tam = 1) { L2.uAzul.value.set(p.x, p.y, p.z, a); L2.uTamL.value.x = tam; },
  verde(p, a, tam = 1) { L2.uVerde.value.set(p.x, p.y, p.z, a); L2.uTamL.value.y = tam; },
  velo(r, g, b) { velo.u.uVelo.value.set(r, g, b); },
};

// ---- Each act is built a little before it is needed, and let go once it is far.
interface Hecho { piezas: Pieza[]; listo: boolean; va: Promise<void> }
const hechos = new Map<string, Hecho>();
/** How much of its lights there is (a slower machine: fewer, each a little brighter). */
let cuota = 1;
function ajustar(p: Pieza) {
  if (p.fija || !p.n) return;
  const q = cuota, n = Math.max(1, Math.floor(p.n * q));
  if (p.pts) p.pts.geometry.setDrawRange(0, n); else if (p.mesh) (p.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = n;
  if (p.u?.uGana) p.u.uGana.value = 1 / q ** 0.72;
}
/** Ready when it resolves, also if somebody else had already asked for it. */
function preparar(acto: Acto): Promise<void> {
  const ya = hechos.get(acto.id); if (ya) return ya.va;
  const h: Hecho = { piezas: [], listo: false, va: Promise.resolve() };
  hechos.set(acto.id, h);
  return (h.va = armar(acto, h));
}
async function armar(acto: Acto, h: Hecho) {
  c.asp = e.camera.aspect;
  const piezas = await acto.crear(c);
  if (!hechos.has(acto.id)) { piezas.forEach(soltar); return; }
  piezas.forEach((p, i) => { const o = objeto(p); o.renderOrder = i; o.visible = false; ajustar(p); });
  const g = new THREE.Scene();
  piezas.forEach((p) => g.add(objeto(p)));
  const frias = FRIAS.splice(0);
  if (!fijo) { piezas.forEach((p) => (objeto(p).visible = true)); try { await Promise.all([g, ...frias].map((s) => e.renderer.compileAsync(s, e.camera))); await calentar([g, ...frias], () => viaje[donde(est.t)].acto.id === acto.id); } catch { /* it will compile when seen */ } }
  piezas.forEach((p) => { objeto(p).visible = false; e.scene.add(objeto(p)); });
  h.piezas = piezas; h.listo = true;
}
/** Its textures go up, and each thing is drawn once where nobody sees it, a little in each frame: so nothing stumbles when its time comes. */
const brasero = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false });
async function calentar(escenas: THREE.Scene[], urge: () => boolean) {
  const vistas = new Set<THREE.Texture>();
  for (const s of escenas) for (const o of [...s.children] as THREE.Mesh[]) {
    for (const x of Object.values((o.material as THREE.ShaderMaterial).uniforms ?? {})) {
      const t = x.value as THREE.Texture | null;
      if (!t?.isTexture || t.isRenderTargetTexture || !t.image || vistas.has(t)) continue;
      vistas.add(t); if (urge()) return; e.renderer.initTexture(t); await respiro();
    }
  }
  for (const s of escenas) for (const o of [...s.children]) {
    if (urge()) return;
    const antes = s.children.map((x) => x.visible);
    s.children.forEach((x) => (x.visible = x === o));
    e.renderer.setRenderTarget(brasero); e.renderer.render(s, e.camera); e.renderer.setRenderTarget(null);
    s.children.forEach((x, i) => (x.visible = antes[i]));
    await respiro();
  }
}
function soltar(p: Pieza) {
  const o = objeto(p);
  e.scene.remove(o); o.geometry.dispose(); (o.material as THREE.Material).dispose(); p.soltar?.();
}
function cuidar(i: number) {
  const cerca = new Set([i - 1, i, i + 1].filter((k) => viaje[k]).map((k) => viaje[k].acto.id));
  for (const id of cerca) { const x = viaje.find((q) => q.acto.id === id)!; const h = hechos.get(id); if (!h) { void preparar(x.acto); if (id !== viaje[i].acto.id) break; } else if (!h.listo) break; }
  const lejos = new Set([i - 2, i + 2].filter((k) => viaje[k]).map((k) => viaje[k].acto.id));
  for (const [id, h] of hechos) if (h.listo && !cerca.has(id) && !lejos.has(id)) { h.piezas.forEach(soltar); hechos.delete(id); }
}

// ---- The plate.
const plate = $<HTMLCanvasElement>('#placa'), g = plate.getContext('2d')!;
const intro = $('#intro'), leer = $('#leer'), spacer = $('#spacer');
const bot = [...document.querySelectorAll<HTMLButtonElement>('#cruce button')];
function lecturaDe([r, v]: Hora, temple?: number): Lectura {
  let lt = v, logYears = 0, logT: number, logSize: number;
  if (r === 1 || r === 3) {
    logYears = v;
    const years = 10 ** Math.min(v, 300), t = r === 1 ? AGE - Math.min(years, AGE / YEAR - 1e-9) * YEAR : AGE + years * YEAR;
    lt = Math.log10(Math.max(t, 1));
    if (v > 300) { const lA = logScaleFactor(AGE + 1e300 * YEAR) * 10 ** (v - 300); logT = Math.log10(2.7255) - lA; logSize = Math.log10(2 * R_OBS) + lA; }
    else { logT = logTemperature(Math.max(t, 1)); logSize = Math.log10(2 * R_OBS) + logScaleFactor(Math.max(t, 1)); }
  } else {
    if (r !== 0) lt = Math.log10(AGE);
    logT = logTemperature(10 ** lt); logSize = Math.log10(2 * R_OBS) + logScaleFactor(10 ** lt);
  }
  if (temple !== undefined) { logT = temple; logSize = Math.max(-35, 26.9 - (temple - 0.43)); }
  return { reloj: r, lt, logYears, years: 10 ** Math.min(logYears, 300), logT, logSize };
}
let conoD: Cono, INICIO = 0, eraDe: string[] = [];
function trazarCono() {
  INICIO = viaje.find((x) => x.acto.id === 'antes')?.desde ?? 0;
  const ticks = viaje.flatMap(({ acto, desde }) => acto.eras.map(([s, l, a, k]) => ({ beat: desde + s, label: tx(l), acto: a, certeza: k })));
  eraDe = viaje.flatMap(({ acto }) => acto.eras.map((x) => (FICHAS[`${acto.id}:${x[1]}`] ? `${acto.id}:${x[1]}` : x[1])));
  const bb = { r: 0, g: 0, b: 0 }, colors: string[] = [];
  for (let k = 0; k <= 160; k++) {
    const t = INICIO + (k / 160) * (total - INICIO), x = viaje[donde(t)], l = lecturaDe(x.acto.hora(t - x.desde)), T = 10 ** Math.min(Number.isFinite(l.logT) ? l.logT : -5, 30), v = l.reloj === 0 && l.lt > -32 ? bbVisible(T) : 0;
    bbColor(T, bb);
    const kk = 0.12 + 0.75 * v, gam = (y: number) => Math.round(255 * Math.min(1, y * kk) ** (1 / 2.2));
    colors.push(v > 0.002 ? `rgba(${gam(bb.r)},${gam(bb.g)},${gam(bb.b)},${0.25 + 0.6 * v})` : 'rgba(143,180,255,0.05)');
  }
  const cr = viaje.find((x) => x.acto.id === 'cruce');
  conoD = { length: total, ticks, colors, fork: cr ? (cr.desde + CRUCE - INICIO) / (total - INICIO) : undefined, start: INICIO };
  const ruler = $('#ruler');
  ruler.replaceChildren(...ticks.map((q, i) => {
    const b = document.createElement('button');
    b.style.top = `${((q.beat - INICIO) / (total - INICIO)) * 100}%`;
    b.setAttribute('aria-label', q.label);
    b.addEventListener('click', () => ir(q.beat + 0.5));
    for (const [ev, v] of [['pointerenter', i], ['pointerleave', null], ['focus', i], ['blur', null]] as const) b.addEventListener(ev, () => (sobre = v));
    return b;
  }));
}
let sobre: number | null = null, conPlaca = params.has('lamina'), hablar = 0;
let marco: ReturnType<typeof crearMarco> | null = null;

function placa(i: number, t: number, luz: Luz, ahora: number) {
  const W = e.papelW, H = e.papelH, u = H / 860, { acto } = viaje[i], T = t - viaje[i].desde, inkT = luz.tinta ?? 0;
  if (plate.width !== W || plate.height !== H) { plate.width = W; plate.height = H; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  // The title comes in the white light of the opening, and the frame of the page after it.
  const tit = acto.id === 'apertura' ? [ss(42.5, 45, T), ss(50.5, 53, T)] : [1, 1], cromo = acto.id === 'apertura' ? ss(51.5, 53.5, T) : acto.id === 'cierre' ? 1 - ss(acto.dura - 16, acto.dura - 12, T) : 1;
  intro.style.opacity = String(tit[0] * (1 - tit[1])); intro.style.transform = `translateY(${tit[0] < 1 ? (1 - tit[0]) * 16 : -tit[1] * 24}px)`; intro.classList.toggle('is-dark', inkT > 0.5);
  acto.placa?.(g, u, T, c, inkT);
  const q = acto.voces.find((v) => T >= v[0] && T <= v[1]), k = marco ? (1 - marco.reposo) * (1 - marco.final) : 1;
  const l = lecturaDe(acto.hora(T), acto.temple?.(T)), named = q ? { name: tx(q[2]), fact: tx(q[3]) } : null;
  let aqui = 0;
  conoD.ticks.forEach((x, j) => { if (x.beat <= t + 1e-6) aqui = j; });
  cono(g, u, W, H, conoD, t, inkT, sobre, aqui, cromo * k);
  if (conPlaca && cromo > 0.1) ficha(g, u, conoD.ticks[aqui].certeza, (FICHAS[eraDe[aqui]] ?? [eraDe[aqui]]).map(tx), inkT, cromo);
  // (On a phone the words make room for the last card.)
  if (tit[0] < 0.02 || tit[1] > 0.98) if (hud(g, u, H, l, named, inkT, ahora, W < H ? 1 - (marco?.final ?? 0) : 1, luz.sombra ?? 0)) { clearTimeout(hablar); hablar = window.setTimeout(() => (leer.textContent = named ? `${named.name}. ${named.fact}` : ''), 400); }
  ruler.style.pointerEvents = cromo * k > 0.5 ? '' : 'none';
  marco?.update({ p: t / total, playing: est.marcha, cromo, inicio: 1 - ss(0.2, 1.6, t), fin: acto.id === 'cierre' && !est.vuelve && T > acto.dura - 2.2 ? 1 : 0 });
  // The four names, at the fork.
  bot.forEach((o, j) => {
    const x = PUNTAS[j], a = acto.id === 'cruce' ? x.a : 0;
    o.style.opacity = String(a); o.style.pointerEvents = a > 0.4 ? 'auto' : 'none'; o.tabIndex = a > 0.4 ? 0 : -1;
    if (a > 0) o.style.transform = `translate(${x.bx.toFixed(1)}px, ${x.by.toFixed(1)}px) translate(-50%, -50%) scale(${x.k.toFixed(3)})`;
    o.classList.toggle('visto', est.visto[j] > 0);
  });
}
const ruler = $('#ruler');

/**
 * Where one act hands over to the next with the same thing in the same place (a galaxy, a planet) but
 * drawn by other hands, the last frame of the first melts into the second: nothing changes at once.
 */
const FUNDE = new Set(['vialactea', 'tea', 'solmuere', 'amanecer']), DFUNDE = 0.9;
const resto = { tex: null as THREE.FramebufferTexture | null, de: '' };
const sabana = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { uTex: { value: null as THREE.Texture | null }, uK: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D uTex; uniform float uK; varying vec2 v; void main() { gl_FragColor = vec4(texture2D(uTex, v).rgb, uK); }',
}));
sabana.frustumCulled = false;
const escSabana = new THREE.Scene().add(sabana), camSabana = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tamano = new THREE.Vector2();

/** The frame of act `i` at its second T. */
function dibuja(i: number, T: number, amb: number): Luz {
  const { acto } = viaje[i], h = hechos.get(acto.id);
  c.asp = e.camera.aspect;
  U.uT.value = amb; U.uEsf.value.set(0, 0, 0, 0);
  c.velo(0, 0, 0); L2.uAzul.value.w = 0; L2.uVerde.value.w = 0;
  for (const [id, x] of hechos) if (id !== acto.id) for (const p of x.piezas) objeto(p).visible = false;
  let luz: Luz = {};
  if (h?.listo) {
    luz = acto.cuadro(T, amb, c);
    for (const p of h.piezas) if (objeto(p).visible) { p.mirar?.(e.camera); p.antes?.(); }
    // (sheets inside a half-size sheet are turned by it)
  }
  velo.mirar(e.camera);
  luces.pts.visible = L2.uAzul.value.w > 0.002 || L2.uVerde.value.w > 0.002;
  const v = velo.u.uVelo.value;
  // (Into the dust with one act, out of it with the next.)
  const sale = acto.polvo, entra = viaje[i - 1]?.acto.polvo, kS = sale ? ss(acto.dura - sale[3], acto.dura - 0.05, T) : 0, kE = entra ? 1 - ss(0.05, entra[4], T) : 0, po = kE > 0 ? entra! : sale;
  velo.u.uTapa.value = Math.max(kS, kE); if (po) velo.u.uPolvo.value.set(po[0], po[1], po[2]);
  velo.mesh.visible = v.x + v.y + v.z + velo.u.uTapa.value > 0.002;
  e.renderer.toneMappingExposure = luz.expo ?? 1.1;
  e.bloom.strength = luz.bloom ?? 0.4; e.bloom.radius = luz.radio ?? 0.7; e.bloom.threshold = luz.umbral ?? 0.16;
  e.acabado.uniforms.uVignette.value = luz.vineta ?? 0.4;
  e.render(amb);
  return luz;
}

function pinta(t: number, amb: number, ahora = performance.now()) {
  const i = donde(t), { acto, desde } = viaje[i], T = t - desde, antes = viaje[i - 1]?.acto;
  const funde = !!antes && T < DFUNDE && FUNDE.has(acto.id) && !!hechos.get(antes.id)?.listo && !!hechos.get(acto.id)?.listo;
  if (funde) {
    e.renderer.getDrawingBufferSize(tamano);
    const de = `${antes.id} ${tamano.x}x${tamano.y}`;
    if (resto.de !== de) {
      dibuja(i - 1, antes.dura - 0.001, amb);
      resto.tex?.dispose(); resto.tex = new THREE.FramebufferTexture(tamano.x, tamano.y);
      e.renderer.copyFramebufferToTexture(resto.tex); resto.de = de;
    }
  } else if (resto.de && (T > DFUNDE * 2 || !FUNDE.has(acto.id))) { resto.tex?.dispose(); resto.tex = null; resto.de = ''; }
  const luz = dibuja(i, T, amb);
  if (funde) {
    sabana.material.uniforms.uTex.value = resto.tex; sabana.material.uniforms.uK.value = 1 - ss(0, DFUNDE, T);
    const limpia = e.renderer.autoClear; e.renderer.autoClear = false; e.renderer.render(escSabana, camSabana); e.renderer.autoClear = limpia;
  }
  revelado = luz;
  placa(i, t, luz, ahora);
}
let revelado: Luz = {};

/** A slower machine: the film less sharp, and then fewer lights; and back, when there is room. */
const fluidez = crearFluidez(e, (parte) => { cuota = parte; for (const h of hechos.values()) h.piezas.forEach(ajustar); });

const sonido = crearSonido();
let meta = 0, eligio = -1;
const alto = () => (spacer.style.height = `${total * PX + innerHeight}px`);
function ir(t: number, ya = true) { meta = clamp(t, 0, total); scrollTo(0, meta * PX); if (ya) est.t = meta; }
/** The fork's own seconds (in the crossing's act). */
const cruce = () => { const d = viaje.find((x) => x.acto.id === 'cruce')?.desde; return d === undefined ? null : est.t - d; };

async function empezar() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll<HTMLElement>('[data-i18n]')) el.textContent = tx(el.textContent!.trim());
  for (const el of document.querySelectorAll<HTMLElement>('[data-i18n-label]')) el.setAttribute('aria-label', tx(el.getAttribute('aria-label')!));
  const en = params.get('en'), t0 = en ? inicioDe(en) + Number(params.get('t') ?? 0) : params.has('p') ? Number(params.get('p')) / 0.55 : Number(params.get('t') ?? 0);
  est.t = meta = clamp(t0, 0, total);
  trazarCono();
  await preparar(viaje[donde(est.t)].acto);
  // (Asked for by name: a canvas does not wait for a letter it has never used.)
  await Promise.all(['40px "Instrument Serif"', 'italic 40px "Instrument Serif"', '500 16px "Geist Variable"', '500 11px "Geist Mono Variable"'].map((f) => document.fonts.load(f, 'aé¿·⁻¹²')));
  $('#carga').remove();
  Object.assign(window, { prueba: { e, est, pinta, hoja, medir, ir, total: () => total, viaje: () => viaje.map((x) => [x.acto.id, x.desde, x.acto.dura]), estado: () => fluidez.estado, hechos, errores, sonido, foto } });
  if (fijo) { document.body.classList.add('is-cap'); pinta(est.t, 20 + est.t); return; }

  marco = crearMarco({ obra: 'tiempo', lang, acciones: { play: () => (est.marcha = !est.marcha), lamina: () => (conPlaca = !conPlaca), sonido: () => sonido.toggle(), idioma: () => { const q = new URLSearchParams(location.search); for (const k of ['en', 'p', 'final']) q.delete(k); q.set('lang', lang === 'es' ? 'en' : 'es'); q.set('t', est.t.toFixed(1)); if (est.b >= 0) q.set('va', NOMBRES[est.b]); else q.delete('va'); location.search = q.toString(); } } });
  marco.lamina(conPlaca);
  // At the end, the series' card; and here time can also run back: to the fork, or to the beginning.
  const otros = $('.marco-fin .marco-otros'), alCruce = document.createElement('button');
  alCruce.type = 'button'; alCruce.textContent = `⑂ ${tx('Volver al cruce')}`;
  otros.prepend(alCruce);
  alCruce.addEventListener('click', () => volver(inicioDe('cruce') + CRUCE + 2));
  otros.querySelector('[data-ir="inicio"]')!.addEventListener('click', (ev) => { ev.stopPropagation(); volver(0); });
  history.scrollRestoration = 'manual';
  alto(); ir(est.t);
  requestAnimationFrame(() => ir(est.t));
  addEventListener('load', () => ir(est.t), { once: true });
  addEventListener('resize', () => { alto(); scrollTo(0, meta * PX); });
  addEventListener('scroll', () => { if (!est.vuelve && Math.abs(scrollY / PX - meta) > 0.01) meta = clamp(scrollY / PX, 0, total); }, { passive: true });
  addEventListener('wheel', () => (est.marcha = false), { passive: true });
  addEventListener('touchstart', (ev) => { if (!(ev.target as Element | null)?.closest?.('.marco-barra, .marco-fin, .marco-mapa, #cruce')) est.marcha = false; }, { passive: true });

  // ---- The fork: leaning towards an end is choosing it.
  let vueltaDe = 0, vueltaT = 0, vueltaA = 0;
  const enCruce = () => { const k = cruce(); return k !== null && k > CRUCE - 5 && k < ELIGE; };
  const elegir = (i: number, entrar = false) => { eligio = i; if (entrar && enCruce()) { est.marcha = true; ir(Math.max(meta, est.t + (ELIGE + 0.6 - cruce()!)), false); } };
  const volver = (a: number) => { if (est.vuelve) return; est.visto[Math.max(0, est.b)] = 1; try { localStorage.setItem('tiempo.visto', JSON.stringify(est.visto)); } catch { /* it is only for this visit */ } est.vuelve = true; est.marcha = false; vueltaDe = est.t; vueltaT = 0; vueltaA = a; };
  try { const v = JSON.parse(localStorage.getItem('tiempo.visto') ?? 'null') as number[] | null; if (v?.length === 4) est.visto = v; } catch { /* nothing seen yet */ }
  bot.forEach((o, i) => { o.addEventListener('click', () => elegir(i, true)); o.addEventListener('focus', () => enCruce() && elegir(i)); });
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(ev.key)) est.marcha = false;
    if (!enCruce()) return;
    if (ev.key === 'ArrowRight') elegir(eligio < 0 ? 2 : Math.min(3, eligio + 1));
    if (ev.key === 'ArrowLeft') elegir(eligio < 0 ? 1 : Math.max(0, eligio - 1));
    if (/^[1-4]$/.test(ev.key)) elegir(+ev.key - 1, true);
  });
  addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse' || !enCruce()) return;
    const x = (ev.clientX / innerWidth) * 2 - 1, y = 1 - (ev.clientY / innerHeight) * 2;
    let k = -1, d0 = 9;
    PUNTAS.forEach((o, i) => { const d = Math.hypot((o.x - x) * 1.3, o.y - y); if (d < d0) { d0 = d; k = i; } });
    eligio = Math.hypot(x, y) < 0.16 ? -1 : k;
  });
  let x0 = 0;
  addEventListener('touchstart', (ev) => (x0 = ev.touches[0].clientX), { passive: true });
  addEventListener('touchmove', (ev) => { const x = ev.touches[0].clientX; if (enCruce() && Math.abs(x - x0) > 46) { const s = Math.sign(x - x0); elegir(clamp(eligio < 0 ? (s > 0 ? 2 : 1) : eligio + s, 0, 3)); x0 = x; } }, { passive: true });

  let antes = performance.now(), ritmo = 0;
  const nacio = antes, numero = crearNumero();
  const paso = (ahora: number) => {
    const crudo = ahora - antes, dt = clamp(crudo / 1000, 0, 0.05);
    antes = ahora;
    fluidez.sigue(crudo / 1000);
    const de = est.t;
    if (est.vuelve) {
      // Time runs back along your own thread.
      vueltaT += Math.min(crudo / 1000, 0.6) / (vueltaA === 0 ? 10 : 7);
      const k = clamp(vueltaT), s = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      est.t = mix(vueltaDe, vueltaA, s);
      if (k >= 1) { est.vuelve = false; est.b = -1; eligio = -1; trazar(); trazarCono(); alto(); ir(vueltaA); }
    } else {
      if (est.marcha) { const k = cruce(), freno = k !== null && k > CRUCE && k < ELIGE - 0.5 && eligio < 0 ? 0.7 : 1; meta = Math.min(total, meta + dt * freno); scrollTo(0, meta * PX); if (meta >= total) est.marcha = false; }
      const d = meta - est.t;
      // (Far away, it goes there fast but it goes: time is never cut.)
      est.t += d * (1 - Math.exp(-dt * 5));
    }
    const k = cruce();
    if (k !== null && !est.vuelve) {
      if (k < ELIGE && est.b >= 0 && !params.has('final')) { est.b = -1; }
      if (k >= ELIGE && est.b < 0) { est.b = eligio < 0 ? 0 : eligio; trazar(); trazarCono(); alto(); meta = Math.min(meta, total); }
      const cerca = k > CRUCE - 5 && k < ELIGE ? eligio : est.b;
      for (let i = 0; i < 4; i++) est.va[i] += ((i === cerca ? 1 : 0) - est.va[i]) * (1 - Math.exp(-dt * 4));
    }
    const i = donde(est.t);
    cuidar(i);
    fluidez.antes(); pinta(est.t, (ahora - nacio) / 1000 + 20, ahora); fluidez.despues(); numero(est.t, est.b >= 0 ? NOMBRES[est.b] : '');
    if (sonido.on) {
      const { acto, desde } = viaje[i], T = est.t - desde, l = lecturaDe(acto.hora(T));
      const v = clamp((est.t - de) / Math.max(dt, 1e-3), -40, 40);
      ritmo += (v - ritmo) * (1 - Math.exp(-dt * 7));
      // (At the fork, each path's own music comes near as one leans towards it.)
      const hacia = est.va.findIndex((x) => x > 0.55), escena = acto.id === 'cruce' && T > CRUCE && hacia >= 0 ? ECOS[hacia] : acto.escena(T);
      // As the universe falls back it rings again, rising; and the far future empties.
      const cae = acto.id === 'colapso' ? ss(24, 42, T) * (1 - ss(50, 53, T)) : 0, lejos = l.reloj === 3 ? 0.5 * ss(14.2, 40, l.logYears) + 0.5 * ss(40, 104, l.logYears) : 0;
      if (escena !== sonando) { sonando = escena; sonandoDesde = est.t; }
      sonido.update({ escena, ritmo: clamp(ritmo, -3, 3), salto: Math.abs(v) > 12, tiempo: ahora / 1000, desde: Math.max(0, est.t - sonandoDesde) * 0.55, logT: cae > 0 ? mix(3.2, 9, ss(24, 50, T)) : Number.isFinite(l.logT) ? l.logT : -2, velocidad: ritmo * 0.6, plasma: l.reloj === 0 && l.lt > -1 ? (1 - transparency(10 ** l.lt)) * ss(-1, 2, l.lt) : cae, onda: ahora / 1000, vacio: lejos });
    }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
let sonando = '', sonandoDesde = 0;
const ECOS = ['Un cielo con una sola galaxia', 'Faltan 60 millones de años', 'Todo vuelve a caer', 'vacio'];

/** Shaders that did not compile. */
const errores = () => (e.renderer.info.programs ?? []).filter((x) => (x as unknown as { diagnostics?: { runnable: boolean } }).diagnostics?.runnable === false).map((x) => JSON.stringify((x as unknown as { diagnostics: { vertexShader: { log: string }; fragmentShader: { log: string } } }).diagnostics).slice(0, 900));
/** Tests: a contact sheet of these seconds of an act, saved in the project (needs ?cap=WxH). */
async function hoja(ruta: string, id: string, lista: number[], cols = 4, tw = 600) {
  const th = Math.round((tw * e.H) / e.W), o = document.createElement('canvas'), k = o.getContext('2d')!;
  o.width = cols * tw; o.height = Math.ceil(lista.length / cols) * th;
  await preparar(viaje.find((x) => x.acto.id === id)!.acto);
  for (const [i, t] of lista.entries()) {
    pinta(inicioDe(id) + t, 24 + t, 1e9 + i * 5000);
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    k.drawImage(canvas, x, y, tw, th);
    if (params.has('hud')) { placa(donde(inicioDe(id) + t), inicioDe(id) + t, revelado, 1e9 + i * 5000 + 3000); k.drawImage(plate, x, y, tw, th); }
    k.fillStyle = '#ece7db'; k.font = '14px monospace';
    k.fillText(t.toFixed(1), x + 8, y + 18);
  }
  const f = await new Promise<Blob>((r) => o.toBlob((x) => r(x!), 'image/jpeg', 0.92));
  await fetch(`/__guardar?f=${ruta}`, { method: 'POST', body: f });
  return [o.width, o.height, errores()];
}
const foto = async (id: string) => { await preparar(viaje.find((x) => x.acto.id === id)!.acto); };
/** Tests: what a frame costs at each second of an act (ms), waiting for the GPU. */
/** What a frame costs; `alivio`, as the page draws it on a machine that cannot keep up. */
async function medir(id: string, lista: number[], n = 8, alivio = false) {
  if (alivio) { e.nitidez = 0.48; cuota = 0.4; for (const h of hechos.values()) h.piezas.forEach(ajustar); try { return await medir(id, lista, n); } finally { e.nitidez = 1; cuota = 1; for (const h of hechos.values()) h.piezas.forEach(ajustar); } }
  await preparar(viaje.find((x) => x.acto.id === id)!.acto);
  const gl = e.renderer.getContext(), px = new Uint8Array(4), lee = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), d = inicioDe(id);
  return lista.map((t) => { pinta(d + t, t); lee(); const x = performance.now(); for (let i = 0; i < n; i++) { pinta(d + t + i / 60, t + i / 60); lee(); } return [t, +((performance.now() - x) / n).toFixed(1)]; });
}
void llegaste;
void empezar();
