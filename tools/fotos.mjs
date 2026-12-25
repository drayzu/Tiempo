// The page as a reader sees it: node tools/fotos.mjs <prefix> <WxH> <act:second ...>   (capturas/, server on 5191)
import fs from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
const [pre, tam, ...l] = process.argv.slice(2), [w, h] = tam.split('x').map(Number), port = 9900 + (process.pid % 90);
const cr = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${tmpdir()}/tiempo-${port}`, `--window-size=${w},${h}`, '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 50 && !t; i++) { await sleep(200); try { t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0, malos = 0; const p = new Map(), send = (m, a = {}) => new Promise((r) => { p.set(++id, r); ws.send(JSON.stringify({ id, method: m, params: a })); });
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (p.has(m.id)) { p.get(m.id)(m); p.delete(m.id); } if (m.method === 'Runtime.exceptionThrown' || (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type))) { malos++; console.log('[página]', JSON.stringify(m.params).slice(0, 300)); } });
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
for (const x of l) {
  const [en, s] = x.split(':');
  await send('Page.navigate', { url: `http://localhost:5191/?en=${en}&t=${s}` });
  await sleep(1500);
  for (let i = 0; i < 60; i++) { const r = await send('Runtime.evaluate', { expression: `window.prueba && prueba.hechos.get('${en}')?.listo`, returnByValue: true }); if (r.result?.result?.value) break; await sleep(250); }
  await sleep(2500);
  fs.mkdirSync('capturas', { recursive: true });
  fs.writeFileSync(`capturas/${pre}-${en}-${s}.jpg`, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).result.data, 'base64'));
}
await send('Browser.close'); cr.kill(); console.log(pre, 'errores', malos); process.exit(0);
