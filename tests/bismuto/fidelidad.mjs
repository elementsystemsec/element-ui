// Compara, píxel por píxel, el componente Bismuto con el avatar de la app Bismuto (su index.html), con el mismo
// reloj, las mismas entradas de audio y el mismo azar. Necesita Playwright y el index.html de la app:
//
//   node tests/bismuto/fidelidad.mjs /ruta/a/bismuto/index.html
//
// Si no hay diferencias, el motor es el mismo.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = process.argv[2];
if (!app) { console.error('Uso: node test/fidelidad.mjs /ruta/a/bismuto/index.html'); process.exit(2); }
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const raizLib = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), raizApp = dirname(resolve(app));
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const servidor = http.createServer(async (q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const archivo = u.startsWith('/app/') ? join(raizApp, u.slice(5)) : join(raizLib, u);
  try { r.writeHead(200, { 'content-type': tipos[extname(archivo)] || 'application/octet-stream' }); r.end(await readFile(archivo)); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const base = 'http://127.0.0.1:' + servidor.address().port;

// Reloj, azar y mouse controlados: los dos lados ven exactamente lo mismo.
const RELOJ = `(() => { let t = 1000; const cbs = []; window.requestAnimationFrame = (cb) => { cbs.push(cb); return cbs.length; };
  window.cancelAnimationFrame = () => {}; performance.now = () => t;
  window.__avanzar = (n, cada) => { for (let k = 0; k < n; k++) { t += 16.666; if (cada) cada(k); cbs.splice(0).forEach(cb => { try { cb(t); } catch (e) { console.error(e); } }); } };
  ['mousemove','pointermove','touchstart','touchmove','mouseover'].forEach(x => window.addEventListener(x, e => e.stopImmediatePropagation(), true));
  Math.random = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); })();`;
const entrada = (k) => ({ levels: Array.from({ length: 24 }, (_, i) => Math.max(0, 0.35 + 0.25 * Math.sin(k / 9 + i * 0.7) * Math.cos(k / 23 + i * 0.3))), bajo: 0.3 + 0.3 * Math.sin(k / 7), golpe: k % 31 === 0 ? 0.9 : 0 });

async function cuadro(navegador, esApp, caso) {
  const pg = await navegador.newPage({ viewport: { width: 312, height: 312 }, deviceScaleFactor: 1 });
  await pg.addInitScript(RELOJ);
  await pg.goto(base + (esApp ? '/app/' + app.split(/[\\/]/).pop() : '/tests/bismuto/avatar.html'), { waitUntil: 'load' });
  return pg.evaluate(({ esApp, caso, entradaSrc }) => {
    const entrada = eval(entradaSrc); window.__avanzar(5);
    const [estado, variante] = caso.split('-'), claro = variante === 'claro', sinAudio = variante === 'sinaudio';
    if (esApp) { document.body.classList.toggle('light-mode', claro); window.ElementAvatar.setState(estado); }
    else { window.av.update({ theme: claro ? 'light' : 'dark' }); window.av.setState(estado); }
    window.__avanzar(240, (k) => { if (sinAudio) return; const p = entrada(k); if (esApp) window.ElementAvatar.setPistas(p); else window.av.setSignal(p); });
    const c = esApp ? document.getElementById('tesseract-canvas') : window.av.cv;
    return Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data);
  }, { esApp, caso, entradaSrc: entrada.toString() }).finally(() => pg.close());
}

const navegador = await chromium.launch();
let fallas = 0;
for (const caso of ['off', 'listening', 'conversing', 'thinking', 'speaking', 'equalizer', 'equalizer-claro', 'thinking-claro', 'speaking-sinaudio']) {
  const [a, b] = [await cuadro(navegador, true, caso), await cuadro(navegador, false, caso)];
  let distintos = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.max(...[0, 1, 2, 3].map((c) => Math.abs(a[i + c] - b[i + c]))) > 8) distintos++;
  console.log(`${distintos ? '✗' : '✓'} ${caso.padEnd(18)} ${distintos} píxeles distintos`);
  if (distintos) fallas++;
}
await navegador.close(); servidor.close();
process.exit(fallas ? 1 : 0);
