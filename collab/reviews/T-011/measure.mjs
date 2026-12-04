/**
 * T-011 profiling harness. Serves a BUILT site, opens it in headless Chrome (SwiftShader) with
 * `?perf-probe`, pins the lighting to Light (fixed afternoon) and records renderer.info plus a
 * scene census at the Studio load view and the exterior view, with a screenshot of each.
 *
 *   npm run build && cp -r dist /tmp/dist-x
 *   (cd scripts/capture-poster && npm install)   # provides playwright-core
 *   node collab/reviews/T-011/measure.mjs /tmp/dist-x collab/reviews/T-011 before [dpr]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../../scripts/capture-poster/package.json'));
const { chromium } = require('playwright-core');

const [distArg, outArg, label = 'run', dprArg = '1'] = process.argv.slice(2);
const dist = path.resolve(distArg || 'dist');
const outDir = path.resolve(outArg || here);
const dpr = Number(dprArg);
fs.mkdirSync(outDir, { recursive: true });

const CHROME =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.json': 'application/json' };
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr });
// Desktop profile: the container may report few cores, which would start the Studio on `medium`.
await page.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.goto(`${base}?perf-probe&cam-probe`);
await page.waitForFunction(() => document.documentElement.dataset.firstFrame, null, { timeout: 180000 });
// Light = fixed afternoon (theme order: Day cycle -> Light), so both runs share one sun position.
await page.keyboard.press('n');
await page.waitForFunction(() => window.__mennovgPerf, null, { timeout: 60000 });
// Builds with SceneWarmup mark the end of the idle warm-up; older builds just time out here.
const warmup = await page
  .waitForFunction(() => document.documentElement.dataset.warmup, null, { timeout: 45000 })
  .then(() => true, () => false);

async function capture(view) {
  await wait(Number(process.env.SETTLE_MS || 12000));
  await page.evaluate(() => window.__mennovgPerf.clear());
  await wait(Number(process.env.SAMPLE_MS || 8000));
  const info = await page.evaluate(() => window.__mennovgPerf.report());
  const cam = await page.evaluate(() => window.__mennovgProbe?.state?.() ?? null);
  await page.screenshot({ path: path.join(outDir, `${label}-${view}.png`) });
  return { ...info, camera: cam };
}

const gpu = () => page.evaluate(() => {
  const r = window.__mennovgPerf.report();
  return { programs: r.programs, textures: r.textures, geometries: r.geometries };
});
const results = { label, dpr, warmup, studio: await capture('studio') };
// GPU objects created by the roof-lift: everything new here was compiled/uploaded mid-glide.
const beforeLift = await gpu();
await page.keyboard.press('f');
results.exterior = await capture('exterior');
const afterLift = await gpu();
results.roofLiftNewGpuObjects = Object.fromEntries(Object.keys(afterLift).map((k) => [k, afterLift[k] - beforeLift[k]]));
results.errors = errors;
fs.writeFileSync(path.join(outDir, `${label}-metrics.json`), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
await browser.close();
server.close();
