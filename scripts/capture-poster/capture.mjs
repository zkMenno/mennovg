/**
 * T-036 poster-first loader: renders the Studio load view from the BUILT site and saves the
 * posters the boot loader shows until the first 3D frame is up.
 *
 *   npm run build                         # in the repo root
 *   cd scripts/capture-poster && npm install && node capture.mjs
 *   npm run build                         # again, so dist/ picks up the new public/poster/*.webp
 *
 * Re-run after any change to the Studio interior, lighting or the overview camera.
 * Output: public/poster/studio-{light,dark}-{wide,tall}.webp
 *   wide = 2.4:1 (every landscape screen), tall = 1:1 (portrait phones and tablets).
 * The camera has a fixed vertical FOV, so a poster fitted to the screen height and centred
 * frames exactly like the canvas for any screen narrower than the poster.
 * Light = the default first frame (theme Light, 15:00). Dark = stored theme "Dark" (21:30).
 * `?poster-capture` makes the app stop rendering right after its first frame.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const dist = path.join(root, 'dist');
const outDir = path.join(root, 'public/poster');
const CHROME =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));

const SHOTS = [
  { name: 'wide', width: 1920, height: 800, quality: 46 },
  { name: 'tall', width: 720, height: 720, quality: 58 },
];
const THEMES = [
  { name: 'light', stored: null },
  { name: 'dark', stored: 'evening' },
];

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/ not found: run `npm run build` in the repo root first.');
  process.exit(1);
}
if (!CHROME) {
  console.error('Chrome not found: set CHROME_PATH.');
  process.exit(1);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let file = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dist, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
fs.mkdirSync(outDir, { recursive: true });
try {
  for (const theme of THEMES) {
    for (const shot of SHOTS) {
      const context = await browser.newContext({ viewport: { width: shot.width, height: shot.height }, deviceScaleFactor: 1 });
      if (theme.stored) {
        await context.addInitScript((v) => localStorage.setItem('mennovg:theme', v), theme.stored);
      }
      const page = await context.newPage();
      await page.goto(`${base}?poster-capture`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.documentElement.dataset.firstFrame, null, { timeout: 120000 });
      // Canvas only: hide the boot loader, HUD, pins and hints.
      await page.addStyleTag({ content: '* { visibility: hidden !important; } canvas { visibility: visible !important; }' });
      await page.waitForTimeout(150);
      const cdp = await context.newCDPSession(page);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: Number(process.env.POSTER_QUALITY) || shot.quality });
      const file = path.join(outDir, `studio-${theme.name}-${shot.name}.webp`);
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
      console.log(`${path.relative(root, file)}  ${shot.width}x${shot.height}  ${(fs.statSync(file).size / 1024).toFixed(1)} KB`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}
