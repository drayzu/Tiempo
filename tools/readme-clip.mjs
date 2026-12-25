// The README's frames, from the journey itself: node tools/readme-clip.mjs [name ...]
// -> capturas/readme/<name>/0000.jpg … (1840 px; then tools/readme_media.py). 360 frames of each:
// 18 go to the crossfade, so every clip lasts 11.4 s. PRUEBA=1 takes only six frames, to look at.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { abrir } from './cromo.mjs';
const quiero = process.argv.slice(2), N = 360, salto = process.env.PRUEBA ? 71 : 1;
const clips = JSON.parse(readFileSync(new URL('./readme.json', import.meta.url))).filter((c) => !quiero.length || quiero.includes(c.nombre));
const c = await abrir({ port: 9600 + (process.pid % 300) });
await c.ir('index.html?debug&cap=1840x1035&final=frio', 300);
for (const { nombre, acto, de, a } of clips) {
  const dir = new URL(`../capturas/readme/${nombre}/`, import.meta.url); mkdirSync(dir, { recursive: true });
  for (let k = 0; k < N; k += 12 * salto) {
    const l = Array.from({ length: 12 }, (_, i) => k + i * salto).filter((i) => i < N);
    const F = await c.evaluar(`(async () => { await prueba.foto('${acto}'); const d = prueba.viaje().find((x) => x[0] === '${acto}')[1]; return (${JSON.stringify(l)}).map((i) => { const q = i / ${N - 1}; prueba.pinta(d + ${de} + ${a - de} * (0.75 * q + 0.25 * q * q * (3 - 2 * q)), 20 + i / 30, 1e9); return document.querySelector('#scene').toDataURL('image/jpeg', 0.93); }); })()`);
    for (const [j, u] of F.entries()) writeFileSync(new URL(String(l[j]).padStart(4, '0') + '.jpg', dir), Buffer.from(u.split(',')[1], 'base64'));
  }
  console.log(nombre);
}
process.exit((await c.cerrar()) ? 1 : 0);
