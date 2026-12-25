// The tests of the piece, without a window: headless Chrome (with the GPU) against the dev server (5191).
//   node tools/pruebas.mjs barrido:1/6   (1: every act and every ending, forwards and back: console, shaders, black, still, and the same frame both ways)
//   node tools/pruebas.mjs costuras:1/2  (2: from one act to the next nothing jumps)
//   node tools/pruebas.mjs scroll        (3: the scroll, ?p, the fork, the way back)
//   node tools/pruebas.mjs ritmo:1/2     (4: what a frame costs; with nothing else running, or the times mean nothing)
// Exit code 1 if any fails.
import { setTimeout as sleep } from 'node:timers/promises';
import { abrir } from './cromo.mjs';
const [parte, trozo = '1/1'] = (process.argv[2] ?? '').split(':'), [n, de] = trozo.split('/').map(Number);
const fallos = [], falla = (s) => { fallos.push(s); console.log('  FALLA ·', s); };
const c = await abrir({ port: 11600 + { barrido: 0, costuras: 20, scroll: 21, ritmo: 30 }[parte] + n });
const FIN = ['frio', 'desgarro', 'colapso', 'vacio'];
/** In the page: the frame at second t, small. */
const MIRA = `window.mira = (t, amb = 20) => { prueba.pinta(t, amb, 1e9); const k = (window.k ??= Object.assign(document.createElement('canvas'), { width: 96, height: 54 }).getContext('2d', { willReadFrequently: true })); k.drawImage(document.querySelector('#scene'), 0, 0, 96, 54); const d = k.getImageData(0, 0, 96, 54).data, o = []; for (let i = 0; i < d.length; i += 4) o.push(d[i], d[i + 1], d[i + 2]); return o; }; window.dif = (a, b, ve = 0) => { let d = 0, s = 0; for (let i = 0; i < a.length; i++) { const x = Math.abs(a[i] - b[i]); d += x > ve ? x : 0; s += Math.max(a[i], b[i]); } return d / (s + 400); }; 0`;
const abre = async (f) => { await c.ir(`index.html?debug&cap=1600x900&final=${f}`, 300); await c.evaluar(MIRA); return c.evaluar('prueba.viaje()'); };

// (Going and coming back, up to 6 levels of 255 do not count: a busy Chrome makes the small picture in another way, and the grain of the dark ones moves.)
if (parte === 'barrido') {
  // The whole of one ending, and of the others only what is their own.
  const todo = [], comun = new Set();
  for (const f of FIN) { const v = await abre(f); for (const [id, d, l] of v) if (!comun.has(id)) { todo.push([f, id, d, l]); comun.add(id); } }
  let ya = ''; const mios = todo.filter((_, i) => i % de === n - 1); let cuadros = 0, peor = [0, ''];
  for (const [f, id, d, l] of mios) {
    if (ya !== f) { await abre(f); ya = f; }
    const r = await c.evaluar(`(async () => { const v = prueba.viaje(), de = v.findIndex((x) => x[0] === '${id}'); for (const k of [de - 1, de + 1, de]) if (v[k]) await prueba.foto(v[k][0]); const t = [], ida = []; for (let s = 0.25; s < ${l} - 0.1; s += 1) t.push(s); for (const s of t) ida.push(mira(${d} + s)); let p = 0, ps = 0; for (let i = t.length - 1; i >= 0; i--) { const x = dif(ida[i], mira(${d} + t[i]), 6); if (x > p) { p = x; ps = t[i]; } } const negros = t.filter((_, i) => Math.max(...ida[i]) < 26), quietos = t.filter((_, i) => i && dif(ida[i], ida[i - 1]) < 0.0015); return { n: t.length, p, ps, negros, quietos, err: prueba.errores() }; })()`);
    if (!r) { falla(`${id}: no se pudo dibujar`); continue; }
    cuadros += r.n * 2; if (r.p > peor[0]) peor = [r.p, `${id} ${r.ps}`];
    if (r.err.length) falla(`${id}: sombreadores que no compilan`);
    if (r.p > 0.02) falla(`${id} ${r.ps} s: volver no da el mismo cuadro (${(r.p * 100).toFixed(1)} %)`);
    if (r.negros.length) console.log(`  ${id}: negro en ${r.negros.join(', ')}`);
    if (r.quietos.length > 2) console.log(`  ${id}: casi quieto en ${r.quietos.join(', ')}`);
  }
  console.log(`1 · ${mios.length} actos (${mios.map((x) => x[1]).join(', ')}): ${cuadros} cuadros, ida y vuelta difieren ${(peor[0] * 100).toFixed(2)} % (${peor[1]})`);
}
if (parte === 'costuras') {
  let k = 0, peor = [0, ''];
  for (const [q, f] of FIN.entries()) {
    if (q % de !== n - 1) continue;
    const v = await abre(f), i0 = f === 'frio' ? 1 : v.findIndex((x) => x[0] === 'cruce') + 1;
    for (let i = i0; i < v.length; i++) {
      const [id, d] = v[i], r = await c.evaluar(`(async () => { await prueba.foto('${v[i - 1][0]}'); await prueba.foto('${id}'); const a = mira(${d} - 0.04), b = mira(${d} + 0.04), a0 = mira(${d} - 0.12), b1 = mira(${d} + 0.12); return [dif(a, b), Math.max(dif(a0, a), dif(b, b1))]; })()`);
      k++; if (r[0] > peor[0]) peor = [r[0], `${v[i - 1][0]} → ${id}`];
      if (r[0] > 0.10 && r[0] > r[1] * 4) falla(`${f}: ${v[i - 1][0]} → ${id} salta (${(r[0] * 100).toFixed(0)} %, y a su lado ${(r[1] * 100).toFixed(0)} %)`);
    }
  }
  console.log(`2 · ${k} costuras, la mayor diferencia ${(peor[0] * 100).toFixed(1)} % (${peor[1]})`);
}
if (parte === 'scroll') {
  await c.ir('index.html?debug', 1500);
  const llega = async (t) => { let x; for (let i = 0; i < 60; i++) { await sleep(300); x = await c.evaluar('prueba.est.t'); if (Math.abs(x - t) < 0.15) break; } return x; };
  for (const t of [80, 300, 40]) { await c.evaluar(`prueba.ir(${t}, false)`); const x = await llega(t); if (Math.abs(x - t) > 0.15) falla(`el scroll a ${t} dejó el viaje en ${x}`); }
  // The fork by hand, and the way back from the end.
  await c.ir('index.html?debug&en=cruce&t=66', 1500); await sleep(1500);
  await c.send('Input.dispatchKeyEvent', { type: 'keyDown', key: '3', code: 'Digit3', text: '3' }); await sleep(9000);
  const e = await c.evaluar('({ b: prueba.est.b, ids: prueba.viaje().map((x) => x[0]) })'); if (e.b !== 2 || !e.ids.includes('colapso')) falla(`elegir el tercero dio ${e.b}: ${e.ids}`);
  await c.evaluar('prueba.ir(prueba.total())'); await sleep(5000);
  const fin = await c.evaluar("({ op: getComputedStyle(document.querySelector('.marco-fin')).opacity, sig: document.querySelector('.marco-fin').textContent.replace(/\\s+/g, ' ') })"); if (Number(fin.op) < 0.9 || !fin.sig.includes('Destino')) falla(`el final no lleva a Destino: ${JSON.stringify(fin)}`);
  await c.evaluar("document.querySelector('.marco-fin .marco-otros button').click()"); await sleep(12500);
  const v = await c.evaluar('({ b: prueba.est.b, vuelve: prueba.est.vuelve, t: prueba.est.t, id: prueba.viaje().filter((x) => x[1] <= prueba.est.t).at(-1)[0] })'); if (v.vuelve || v.id !== 'cruce') falla(`volver al cruce dejó el viaje en ${JSON.stringify(v)}`);
  console.log('3 · scroll, cruce, final y vuelta: hecho');
}
if (parte === 'ritmo') {
  const todo = []; const comun = new Set(); let ya = '';
  for (const f of FIN) for (const [id, , l] of await abre(f)) if (!comun.has(id)) { todo.push([f, id, l]); comun.add(id); }
  const ms = [];
  for (const [f, id, l] of todo.filter((_, i) => i % de === n - 1)) { if (ya !== f) { await abre(f); ya = f; } const t = Array.from({ length: 5 }, (_, i) => +((l * (i + 0.5)) / 5).toFixed(1)); for (const [s, m] of (await c.evaluar(`prueba.medir('${id}', ${JSON.stringify(t)}, 5)`)) ?? []) ms.push([m, `${id} ${s}`]); }
  ms.sort((a, b) => b[0] - a[0]); console.log(`4 · ritmo: media ${(ms.reduce((a, x) => a + x[0], 0) / ms.length).toFixed(1)} ms; los más caros ${ms.slice(0, 5).map(([m, s]) => `${s} (${m})`).join(', ')}`);
  // What the page does when a frame costs too much: a film less sharp, and fewer lights (cruce/fluidez.ts). It fails if not even so.
  const caros = ms.filter((x) => x[0] > 16.6), malos = []; if (caros.length) console.log(`    a calidad completa pasan de 16,6 ms: ${caros.map((x) => `${x[1]} (${x[0]})`).join(', ')}`);
  for (const [, s] of caros) { const [id, t] = s.split(' '), f = todo.find((x) => x[1] === id)[0]; if (ya !== f) { await abre(f); ya = f; } const [[, m]] = await c.evaluar(`prueba.medir('${id}', [${t}], 5, true)`); if (m > 16.6) malos.push(`${s} (${m})`); }
  if (malos.length) falla(`ni aligerado llega a 60 por segundo en: ${malos.join(', ')}`);
}
const err = await c.cerrar(); if (err) falla(`${err} errores en la consola`);
console.log(fallos.length ? `${fallos.length} FALLAS` : 'Todo bien.'); process.exit(fallos.length ? 1 : 0);
