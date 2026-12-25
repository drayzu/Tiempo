// Runs JavaScript in the study, in a headless Chrome with the GPU, and prints what it returns.
// PAGINA=index.html opens another page of the project (the piece itself, with ?debug). FOTO=out.jpg saves the page as it is afterwards; GPU=baja asks for the weak graphics card.
//   node tools/cruce.mjs "<query>" "<js>" [width height [mobile]]      (the dev server must be on 5191)
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
const [query, js, ancho = '1600', alto = '900', movil] = process.argv.slice(2);
const port = 9300 + (process.pid % 600);
const chrome = spawn(process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${join(tmpdir(), `tiempo-cruce-${process.pid}`)}`, '--window-size=1600,900', '--ignore-gpu-blocklist', process.env.GPU === 'baja' ? '--force_low_power_gpu' : '--force_high_performance_gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let target;
for (let i = 0; i < 60 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0, errores = 0;
const pend = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') { errores++; console.error('[page]', m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); }
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) { errores++; console.error(`[${m.params.type}]`, m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 1800)); }
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +ancho, height: +alto, deviceScaleFactor: movil ? 2 : 1, mobile: !!movil });
if (movil) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.navigate', { url: `http://localhost:5191/${process.env.PAGINA ?? 'estudios/cruce/index.html'}?${query}` });
for (let i = 0; i < 150; i++) { await sleep(200); const r = await send('Runtime.evaluate', { expression: '!!(window.prueba || window.tiempo)' }); if (r.result?.result?.value) break; }
const r = await send('Runtime.evaluate', { expression: `(async () => { ${js} })()`, awaitPromise: true, returnByValue: true });
console.log(JSON.stringify(r.result?.exceptionDetails?.exception?.description ?? r.result?.result?.value));
if (process.env.FOTO) { const f = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); mkdirSync(dirname(process.env.FOTO), { recursive: true }); writeFileSync(process.env.FOTO, Buffer.from(f.result.data, 'base64')); }
await send('Browser.close');
chrome.kill();
await sleep(400);
try { rmSync(join(tmpdir(), `tiempo-cruce-${process.pid}`), { recursive: true, force: true, maxRetries: 3 }); } catch {}
process.exit(errores ? 1 : 0);
