/**
 * Generates public/og-image.jpg (1200x630) directly from the built 3D Studio
 * (with real scene pins visible, no WebP-46 poster compression) + bottom brand bar
 * using headless Chrome CDP (zero npm deps).
 *
 * Usage:
 *   npm run build
 *   node scripts/generate-og/generate.mjs
 *
 * Re-run after any change to the Studio interior, pins, lighting, or brand mark.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const dist = path.join(root, 'dist');
const outFile = path.join(root, 'public/og-image.jpg');

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/ not found: run `npm run build` in the repo root first.');
  process.exit(1);
}

const CHROME =
  process.env.CHROME_PATH ||
  [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((p) => fs.existsSync(p));

if (!CHROME) {
  console.error('Chrome not found: set CHROME_PATH.');
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname);
  let file = path.join(dist, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(dist, 'index.html');
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--remote-debugging-port=0',
    '--window-size=1200,630',
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);

try {
  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Chrome CDP timeout:\n${stderr}`)), 15000);
    chrome.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    chrome.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}):\n${stderr}`));
    });
  });

  const debugBase = wsUrl.replace(/^ws:\/\//, 'http://').replace(/\/devtools\/.*$/, '');
  const targets = await (await fetch(`${debugBase}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  if (!page) throw new Error('No Chrome page target found');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data.toString());
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Emulation.setDeviceMetricsOverride', {
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Page.enable');
  // ?poster-capture loads directly into the overview with About Me closed and stops after first frame.
  await send('Page.navigate', { url: `${base}?poster-capture` });

  // Wait for first 3D frame, pins, fonts, and images, then hide HUD chrome and add the OG bottom bar.
  const evalRes = await send('Runtime.evaluate', {
    awaitPromise: true,
    expression: `(async () => {
      const deadline = Date.now() + 90000;
      while (!document.documentElement?.dataset?.firstFrame || !document.querySelector('[data-pin="me"]')) {
        if (Date.now() > deadline) throw new Error('Timed out waiting for first 3D frame and pins');
        await new Promise((r) => setTimeout(r, 150));
      }
      await document.fonts.ready;
      await new Promise((r) => setTimeout(r, 450));

      const style = document.createElement('style');
      style.textContent = [
        '#boot-loader, .hud-header, .hud-dock, .view-controls, .touch-hint, .action-toast, .cursor-tip, [data-pin]:not([data-pin="me"]) { display: none !important; }',
        '[data-pin="me"] { --pin-max: 560px; display: flex !important; flex-direction: column !important; align-items: stretch !important; padding: 14px 24px 16px !important; border-radius: 22px !important; background: rgba(252, 249, 242, 0.97) !important; border: 1.5px solid rgba(42, 34, 28, 0.14) !important; box-shadow: 0 12px 30px rgba(24, 19, 15, 0.28) !important; width: 536px !important; max-width: 536px !important; white-space: normal !important; transform: translateY(-44px); }',
        '[data-pin="me"] .scene-pin__row { display: flex !important; align-items: center !important; gap: 14px !important; width: 100% !important; }',
        '[data-pin="me"] .scene-pin__icon--photo { width: 48px !important; height: 48px !important; flex: none !important; }',
        '[data-pin="me"] .scene-pin__text { font-size: 24px !important; font-weight: 700 !important; line-height: 1.1 !important; color: #241c16 !important; }',
        '[data-pin="me"] .scene-pin__more { display: block !important; width: 100% !important; opacity: 1 !important; margin-top: 6px !important; padding: 0 !important; white-space: normal !important; }',
        '[data-pin="me"] .scene-pin__more-inner { display: block !important; width: 100% !important; overflow: visible !important; padding: 0 0 0 62px !important; margin: 0 !important; box-sizing: border-box !important; white-space: normal !important; }',
        '[data-pin="me"] .scene-pin__desc { display: block !important; width: 100% !important; padding: 0 !important; margin: 0 !important; font-size: 20px !important; line-height: 1.28 !important; color: #3a3027 !important; max-width: none !important; white-space: pre-line !important; text-wrap: pretty; }',
        '[data-pin="me"] .scene-pin__open { display: none !important; }',
        '.og-bar { position: fixed; left: 0; right: 0; bottom: 0; height: 168px; padding: 0 42px 22px; display: flex; align-items: flex-end; justify-content: space-between; z-index: 9999; pointer-events: none; background: linear-gradient(to top, rgba(24, 19, 15, 0.90) 0%, rgba(24, 19, 15, 0.56) 60%, rgba(24, 19, 15, 0) 100%); }',
        '.og-brand { display: flex; align-items: center; gap: 20px; }',
        '.og-mark { width: 82px; height: 82px; border-radius: 16px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.38); flex: none; }',
        '.og-text { display: flex; flex-direction: column; gap: 4px; }',
        '.og-name { font-family: "Aladin", Georgia, serif; font-size: 50px; line-height: 0.96; letter-spacing: 0.015em; color: #faf6ef; text-shadow: 0 2px 12px rgba(0, 0, 0, 0.55); }',
        '.og-role { font-family: "Alegreya", Georgia, serif; font-weight: 600; font-size: 29px; line-height: 1.12; letter-spacing: 0.01em; color: #f6f0e6; text-shadow: 0 1px 10px rgba(0, 0, 0, 0.65); }',
        '.og-domain { font-family: "DM Mono", ui-monospace, monospace; font-weight: 500; font-size: 25px; letter-spacing: 0.03em; color: #faf6ef; background: rgba(24, 19, 15, 0.64); border: 1.5px solid rgba(250, 246, 239, 0.36); padding: 10px 22px; border-radius: 999px; backdrop-filter: blur(6px); box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28); margin-bottom: 10px; }',
      ].join('\\n');
      document.head.appendChild(style);

      const mePin = document.querySelector('[data-pin="me"]');
      if (mePin) mePin.classList.add('scene-pin--expanded');

      const bar = document.createElement('div');
      bar.className = 'og-bar';
      bar.innerHTML = '<div class="og-brand"><img class="og-mark" src="/favicon.svg" alt="" /><div class="og-text"><div class="og-name">Menno van Ginkel</div><div class="og-role">AI-Native Product Builder | QA &amp; UX Reviewer</div></div></div><div class="og-domain">menno.vg</div>';
      document.body.appendChild(bar);

      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    })()`,
  });
  if (evalRes.exceptionDetails) {
    throw new Error('OG page script failed: ' + JSON.stringify(evalRes.exceptionDetails));
  }

  const { data } = await send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 94,
  });
  const buf = Buffer.from(data, 'base64');
  fs.writeFileSync(outFile, buf);
  ws.close();
  console.log(`Wrote ${path.relative(root, outFile)} (${(buf.length / 1024).toFixed(1)} KB, 1200x630)`);
} finally {
  chrome.kill('SIGTERM');
  server.close();
}
