/**
 * Generates public/og-image.jpg (1200x630) from the built Studio poster,
 * brand mark, and self-hosted fonts using headless Chrome CDP (zero npm deps).
 *
 * Usage:
 *   node scripts/generate-og/generate.mjs
 *
 * Re-run after any change to public/poster/studio-light-wide.webp or brand mark.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const outFile = path.join(root, 'public/og-image.jpg');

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

const posterPath = path.join(root, 'public/poster/studio-light-wide.webp');
const markPath = path.join(root, 'public/favicon.svg');
const aladinPath = path.join(root, 'src/assets/fonts/aladin.woff2');
const alegreyaPath = path.join(root, 'src/assets/fonts/alegreya-latin-wght.woff2');
const dmMonoPath = path.join(root, 'src/assets/fonts/dm-mono-500-latin.woff2');

for (const p of [posterPath, markPath, aladinPath, alegreyaPath, dmMonoPath]) {
  if (!fs.existsSync(p)) {
    console.error(`Missing asset: ${p}`);
    process.exit(1);
  }
}

const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Aladin';
    src: url('/aladin.woff2') format('woff2');
    font-weight: 400;
  }
  @font-face {
    font-family: 'Alegreya';
    src: url('/alegreya.woff2') format('woff2');
    font-weight: 400 900;
  }
  @font-face {
    font-family: 'DM Mono';
    src: url('/dm-mono.woff2') format('woff2');
    font-weight: 500;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #c9d3a6;
    font-family: 'Alegreya', Georgia, serif;
  }
  .card {
    position: relative;
    width: 1200px;
    height: 630px;
    overflow: hidden;
  }
  .bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 42%;
  }
  .bar {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 176px;
    padding: 0 44px 28px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    background: linear-gradient(
      to top,
      rgba(26, 21, 17, 0.84) 0%,
      rgba(26, 21, 17, 0.48) 58%,
      rgba(26, 21, 17, 0) 100%
    );
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .mark {
    width: 62px;
    height: 62px;
    border-radius: 12px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.34);
    flex: none;
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .name {
    font-family: 'Aladin', Georgia, serif;
    font-size: 42px;
    line-height: 1;
    letter-spacing: 0.015em;
    color: #faf6ef;
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.48);
  }
  .role {
    font-family: 'Alegreya', Georgia, serif;
    font-weight: 500;
    font-size: 22px;
    line-height: 1.15;
    letter-spacing: 0.01em;
    color: rgba(250, 246, 239, 0.90);
    text-shadow: 0 1px 8px rgba(0, 0, 0, 0.55);
  }
  .domain {
    font-family: 'DM Mono', ui-monospace, monospace;
    font-weight: 500;
    font-size: 22px;
    letter-spacing: 0.03em;
    color: #faf6ef;
    background: rgba(26, 21, 17, 0.54);
    border: 1px solid rgba(250, 246, 239, 0.28);
    padding: 9px 18px;
    border-radius: 999px;
    backdrop-filter: blur(6px);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
    margin-bottom: 6px;
  }
</style>
</head>
<body>
  <div class="card">
    <img class="bg" src="/poster.webp" alt="" />
    <div class="bar">
      <div class="brand">
        <img class="mark" src="/mark.svg" alt="" />
        <div class="text">
          <div class="name">Menno van Ginkel</div>
          <div class="role">AI-Native Product Builder | QA &amp; UX Reviewer</div>
        </div>
      </div>
      <div class="domain">menno.vg</div>
    </div>
  </div>
</body>
</html>`;

const FILES = {
  '/': { type: 'text/html; charset=utf-8', body: Buffer.from(HTML, 'utf8') },
  '/poster.webp': { type: 'image/webp', body: fs.readFileSync(posterPath) },
  '/mark.svg': { type: 'image/svg+xml', body: fs.readFileSync(markPath) },
  '/aladin.woff2': { type: 'font/woff2', body: fs.readFileSync(aladinPath) },
  '/alegreya.woff2': { type: 'font/woff2', body: fs.readFileSync(alegreyaPath) },
  '/dm-mono.woff2': { type: 'font/woff2', body: fs.readFileSync(dmMonoPath) },
};

const server = http.createServer((req, res) => {
  const item = FILES[req.url] || FILES['/'];
  res.writeHead(200, { 'Content-Type': item.type });
  res.end(item.body);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/`;

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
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
    const timer = setTimeout(() => reject(new Error(`Chrome CDP timeout:\n${stderr}`)), 10000);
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
  await send('Page.navigate', { url });

  // Wait for fonts and images to be fully decoded.
  await send('Runtime.evaluate', {
    awaitPromise: true,
    expression: `(async () => {
      await new Promise((r) => {
        if (document.readyState === 'complete') r();
        else window.addEventListener('load', r, { once: true });
      });
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    })()`,
  });

  const { data } = await send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 90,
  });
  const buf = Buffer.from(data, 'base64');
  fs.writeFileSync(outFile, buf);
  ws.close();
  console.log(`Wrote ${path.relative(root, outFile)} (${(buf.length / 1024).toFixed(1)} KB, 1200x630)`);
} finally {
  chrome.kill('SIGTERM');
  server.close();
}
