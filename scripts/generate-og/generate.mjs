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
    deviceScaleFactor: 2,
    mobile: false,
  });
  await send('Page.enable');
  // ?poster-capture loads directly into the overview with About Me closed and stops after first frame.
  await send('Page.navigate', { url: `${base}?poster-capture` });

  // Wait for first 3D frame, pins, fonts, and images, then hide HUD chrome and add the top-left card + bottom bar.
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

      // Read avatar, title, and description from the live DOM pin (single source of truth from stations.ts).
      const mePin = document.querySelector('[data-pin="me"]');
      const avatarSrc = mePin?.querySelector('.scene-pin__icon img')?.getAttribute('src') || '';
      const pinTitle = mePin?.querySelector('.scene-pin__text')?.textContent?.trim() || 'Talk to Menno';
      const pinDesc = mePin?.querySelector('.scene-pin__desc')?.textContent?.trim() || '';

      const style = document.createElement('style');
      style.textContent = [
        '#boot-loader, .hud-header, .hud-dock, .view-controls, .touch-hint, .action-toast, .cursor-tip, [data-pin] { display: none !important; }',
        '.og-vignette { position: fixed; inset: 0; z-index: 9997; pointer-events: none; background: radial-gradient(ellipse 74% 74% at 58% 52%, rgba(20, 16, 12, 0) 40%, rgba(20, 16, 12, 0.34) 100%); }',
        '.og-card { position: fixed; top: 22px; left: 32px; z-index: 9998; width: 660px; box-sizing: border-box; padding: 15px 24px 16px; border-radius: 22px; background: rgba(252, 249, 242, 0.96); border: 1.5px solid rgba(42, 34, 28, 0.14); box-shadow: 0 14px 36px rgba(20, 16, 12, 0.28); backdrop-filter: blur(8px); font-family: "Alegreya", Georgia, serif; }',
        '.og-card__head { display: flex; align-items: center; gap: 14px; }',
        '.og-card__avatar { width: 54px; height: 54px; border-radius: 999px; object-fit: cover; border: 2px solid rgba(42, 34, 28, 0.12); flex: none; }',
        '.og-card__title { font-size: 33px; font-weight: 700; line-height: 1.05; color: #241c16; }',
        '.og-card__desc { margin-top: 8px; padding-left: 0; font-size: 28px; font-weight: 500; line-height: 1.22; color: #2f261f; white-space: pre-line; text-wrap: pretty; }',
        '.og-bar { position: fixed; left: 0; right: 0; bottom: 0; height: 176px; padding: 0 42px 24px; display: flex; align-items: flex-end; justify-content: space-between; z-index: 9999; pointer-events: none; background: linear-gradient(to top, rgba(20, 16, 12, 0.92) 0%, rgba(20, 16, 12, 0.56) 56%, rgba(20, 16, 12, 0) 100%); }',
        '.og-brand { display: flex; align-items: center; gap: 20px; }',
        '.og-mark { width: 82px; height: 82px; border-radius: 16px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.38); flex: none; }',
        '.og-text { display: flex; flex-direction: column; gap: 4px; }',
        '.og-name { font-family: "Aladin", Georgia, serif; font-size: 50px; line-height: 0.96; letter-spacing: 0.015em; color: #faf6ef; text-shadow: 0 2px 12px rgba(0, 0, 0, 0.55); }',
        '.og-role { font-family: "Alegreya", Georgia, serif; font-weight: 600; font-size: 29px; line-height: 1.12; letter-spacing: 0.01em; color: #f6f0e6; text-shadow: 0 1px 10px rgba(0, 0, 0, 0.65); }',
      ].join('\\n');
      document.head.appendChild(style);

      const vignette = document.createElement('div');
      vignette.className = 'og-vignette';
      document.body.appendChild(vignette);

      const card = document.createElement('div');
      card.className = 'og-card';
      const head = document.createElement('div');
      head.className = 'og-card__head';
      if (avatarSrc) {
        const img = document.createElement('img');
        img.className = 'og-card__avatar';
        img.src = avatarSrc;
        img.alt = '';
        head.appendChild(img);
      }
      const titleEl = document.createElement('div');
      titleEl.className = 'og-card__title';
      titleEl.textContent = pinTitle;
      head.appendChild(titleEl);
      card.appendChild(head);

      const descEl = document.createElement('div');
      descEl.className = 'og-card__desc';
      descEl.textContent = pinDesc;
      card.appendChild(descEl);
      document.body.appendChild(card);

      const bar = document.createElement('div');
      bar.className = 'og-bar';
      bar.innerHTML = '<div class="og-brand"><img class="og-mark" src="/favicon.svg" alt="" /><div class="og-text"><div class="og-name">Menno van Ginkel</div><div class="og-role">Agentic workflows. Human judgement.</div></div></div>';
      document.body.appendChild(bar);

      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    })()`,
  });
  if (evalRes.exceptionDetails) {
    throw new Error('OG page script failed: ' + JSON.stringify(evalRes.exceptionDetails));
  }

  // Capture 2x Retina (2400x1260) lossless PNG, then downscale cleanly to exact 1200x630 JPEG (q=0.92)
  // so 3D edges and typography have 2x supersampled sharpness while matching the standard 1200x630 OG spec.
  const { data: png2x } = await send('Page.captureScreenshot', { format: 'png' });
  const resizeRes = await send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const img = new Image();
      img.src = 'data:image/png;base64,${png2x}';
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, 1200, 630);
      return canvas.toDataURL('image/jpeg', 0.92).split(',')[1];
    })()`,
  });
  if (resizeRes.exceptionDetails) {
    throw new Error('OG downscale failed: ' + JSON.stringify(resizeRes.exceptionDetails));
  }
  const buf = Buffer.from(resizeRes.result.value, 'base64');
  fs.writeFileSync(outFile, buf);
  ws.close();
  console.log(`Wrote ${path.relative(root, outFile)} (${(buf.length / 1024).toFixed(1)} KB, 1200x630)`);
} finally {
  chrome.kill('SIGTERM');
  server.close();
}
