/**
 * T-038: checks the poster -> first frame crossfade has no jump. For each viewport it renders the
 * BUILT site with `?poster-capture` (canvas only, frozen on frame 1), fits the matching poster to
 * the screen height and centres it exactly like index.html, and reports the mean pixel difference
 * plus the best horizontal/vertical offset (0, 0 = no jump).
 *   node scripts/mobile-audit/poster-match.mjs <distDir> <outDir>
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../capture-poster/package.json'));
const { chromium } = require('playwright-core');
const [distArg, outArg] = process.argv.slice(2);
const dist = path.resolve(distArg || 'dist');
const outDir = path.resolve(outArg || 'collab/tasks/T-038');
fs.mkdirSync(outDir, { recursive: true });

const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844, mobile: true },
  { name: '360x780', width: 360, height: 780, mobile: true },
  { name: '430x932', width: 430, height: 932, mobile: true },
  { name: '844x390', width: 844, height: 390, mobile: true },
  { name: '1440x900', width: 1440, height: 900, mobile: false },
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let file = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dist, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const out = {};
try {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile });
    const page = await ctx.newPage();
    await page.goto(`${base}?poster-capture`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.firstFrame, null, { timeout: 240000 });
    await page.addStyleTag({ content: '* { visibility: hidden !important; } canvas { visibility: visible !important; }' });
    await page.waitForTimeout(200);
    const frame = (await page.screenshot()).toString('base64');
    const poster = vp.width <= vp.height ? 'studio-light-tall.webp' : 'studio-light-wide.webp';
    // Compare in the page: draw the poster the way index.html does (height-fitted, centred).
    const result = await page.evaluate(
      async ({ frame, poster }) => {
        const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
        const [f, p] = await Promise.all([load('data:image/png;base64,' + frame), load('/poster/' + poster)]);
        const W = innerWidth, H = innerHeight;
        const draw = (img, dx, dy, fit) => {
          const c = document.createElement('canvas'); c.width = W; c.height = H;
          const g = c.getContext('2d');
          if (fit) { const w = (img.width * H) / img.height; g.drawImage(img, (W - w) / 2 + dx, dy, w, H); } else g.drawImage(img, 0, 0, W, H);
          return g.getImageData(0, 0, W, H).data;
        };
        const fd = draw(f, 0, 0, false);
        const diff = (dx, dy) => {
          const pd = draw(p, dx, dy, true); let s = 0, n = 0;
          for (let i = 0; i < fd.length; i += 4 * 7) { s += Math.abs(fd[i] - pd[i]) + Math.abs(fd[i + 1] - pd[i + 1]) + Math.abs(fd[i + 2] - pd[i + 2]); n += 3; }
          return s / n;
        };
        let best = { dx: 0, dy: 0, d: diff(0, 0) };
        const atZero = best.d;
        for (const dx of [-6, -3, 3, 6]) for (const dy of [-6, -3, 0, 3, 6]) { const d = diff(dx, dy); if (d < best.d) best = { dx, dy, d }; }
        return { meanDiffAtZero: +atZero.toFixed(2), best: { ...best, d: +best.d.toFixed(2) } };
      },
      { frame, poster },
    );
    out[vp.name] = { poster, ...result };
    fs.writeFileSync(path.join(outDir, `poster-match-${vp.name}-frame.png`), Buffer.from(frame, 'base64'));
    console.log(vp.name, JSON.stringify(out[vp.name]));
    await ctx.close();
  }
} finally {
  fs.writeFileSync(path.join(outDir, 'poster-match.json'), JSON.stringify(out, null, 2));
  await browser.close();
  server.close();
}
