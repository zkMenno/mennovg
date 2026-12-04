/**
 * T-038 mobile UX audit: drives a BUILT site in headless Chrome with touch emulation at the four
 * audit viewports and writes screenshots + a metrics JSON.
 *
 *   npm run build
 *   cd scripts/capture-poster && npm install      # provides playwright-core
 *   node scripts/mobile-audit/audit.mjs <distDir> <outDir> [prefix]
 *
 * Uses the `?cam-probe` hook (CameraRig.tsx) when the build has it: Menno's projected screen
 * position, the camera state, and gesture checks. Older builds (before) just skip those.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../capture-poster/package.json'));
const { chromium } = require('playwright-core');

const [distArg, outArg, prefix = 'shot'] = process.argv.slice(2);
const dist = path.resolve(distArg || 'dist');
const outDir = path.resolve(outArg || 'collab/tasks/T-038');
fs.mkdirSync(outDir, { recursive: true });

const CHROME =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));

const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844 },
  { name: '360x780', width: 360, height: 780 },
  { name: '430x932', width: 430, height: 932 },
  { name: '844x390', width: 844, height: 390 },
  ...(process.env.DESKTOP ? [{ name: '1440x900', width: 1440, height: 900, desktop: true }] : []),
].filter((v) => !process.env.ONLY || process.env.ONLY.split(',').includes(v.name));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.json': 'application/json', '.txt': 'text/plain' };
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
const results = {};

/** Collects every visible HUD element / pin rect and flags overlaps and small tap targets. */
async function layout(page) {
  return page.evaluate(() => {
    const vis = (el) => {
      const cs = getComputedStyle(el);
      const anchor = el.closest('.scene-pin-anchor');
      if (anchor && (getComputedStyle(anchor).opacity === '0' || getComputedStyle(anchor).visibility === 'hidden')) return false;
      const r = el.getBoundingClientRect();
      return cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 0 && r.height > 0;
    };
    const rect = (el, name) => {
      const r = el.getBoundingClientRect();
      return { name, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
    };
    const items = [];
    document.querySelectorAll('.scene-pin').forEach((el) => {
      if (vis(el)) items.push({ ...rect(el, 'pin: ' + (el.querySelector('.scene-pin__text')?.textContent ?? '?')), kind: 'pin' });
    });
    const hud = [
      ['.hud-header button', 'hud'],
      ['.contact-menu--fab button', 'fab'],
      ['.hud-hint', 'hint'],
      ['.view-controls button', 'ctrl'],
      ['.touch-hint', 'touch-hint'],
    ];
    for (const [sel, kind] of hud) {
      document.querySelectorAll(sel).forEach((el) => {
        if (vis(el)) items.push({ ...rect(el, kind + ': ' + (el.getAttribute('aria-label') || el.textContent.trim()).slice(0, 40)), kind });
      });
    }
    const overlaps = [];
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox > 2 && oy > 2) overlaps.push(`${a.name} x ${b.name} (${ox}x${oy})`);
      }
    }
    const offscreen = items
      .filter((a) => a.x < 0 || a.y < 0 || a.x + a.w > innerWidth || a.y + a.h > innerHeight)
      .map((a) => a.name);
    const small = items.filter((a) => a.kind !== 'hint' && a.kind !== 'touch-hint' && (a.w < 44 || a.h < 44)).map((a) => `${a.name} ${a.w}x${a.h}`);
    const stage = document.querySelector('.canvas-stage');
    const canvas = document.querySelector('canvas');
    return {
      items,
      overlaps,
      offscreen,
      small,
      touchAction: {
        stage: stage ? getComputedStyle(stage).touchAction : null,
        canvas: canvas ? getComputedStyle(canvas).touchAction : null,
        body: getComputedStyle(document.body).touchAction,
      },
      overscroll: getComputedStyle(document.body).overscrollBehavior,
      heights: { inner: innerHeight, html: document.documentElement.clientHeight, shell: document.querySelector('.app-shell')?.getBoundingClientRect().height },
      hint: document.querySelector('.hud-hint')?.textContent ?? null,
      fonts: (() => {
        const fs = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const cs = getComputedStyle(el);
          return { size: cs.fontSize, lineHeight: cs.lineHeight };
        };
        const pin = document.querySelector('.scene-pin');
        return {
          pinTitle: fs('.scene-pin__text'),
          pinHeight: pin ? Math.round(pin.getBoundingClientRect().height) : null,
          // Badges visible on pins that have one (compact phone pins show them only when expanded).
          badgesShown: Array.from(document.querySelectorAll('.scene-pin__badge')).map(
            (b) => `${b.closest('.scene-pin').querySelector('.scene-pin__text').textContent}: ${getComputedStyle(b).display !== 'none'}`,
          ),
          pinHeights: Array.from(document.querySelectorAll('.scene-pin')).map((p) => Math.round(p.getBoundingClientRect().height)),
          toastText: fs('.action-toast__text'),
          toastIcon: (() => {
            const i = document.querySelector('.action-toast__icon svg, .action-toast__icon .scene-icon');
            return i ? Math.round(i.getBoundingClientRect().width) : null;
          })(),
          toastClose: (() => {
            const c = document.querySelector('.action-toast__close');
            if (!c) return null;
            const b = c.getBoundingClientRect();
            return `${Math.round(b.width)}x${Math.round(b.height)}`;
          })(),
        };
      })(),
    };
  });
}

async function probe(page) {
  return page.evaluate(() => (window.__mennovgProbe ? window.__mennovgProbe.state() : null));
}

async function touch(cdp, type, points) {
  await cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: points.map(([x, y], id) => ({ x, y, id, radiusX: 4, radiusY: 4, force: 1 })),
  });
}

async function drag(cdp, from, to, steps = 12) {
  await touch(cdp, 'touchStart', [from]);
  for (let i = 1; i <= steps; i++) {
    await touch(cdp, 'touchMove', [[from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]]);
    await wait(16);
  }
  await touch(cdp, 'touchEnd', []);
}

async function twoFinger(cdp, c, r0, r1, a0, a1, steps = 14) {
  const pts = (r, a) => [
    [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r],
    [c[0] - Math.cos(a) * r, c[1] - Math.sin(a) * r],
  ];
  await touch(cdp, 'touchStart', pts(r0, a0));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    await touch(cdp, 'touchMove', pts(r0 + (r1 - r0) * t, a0 + (a1 - a0) * t));
    await wait(16);
  }
  await touch(cdp, 'touchEnd', []);
}

async function tapEl(page, selector) {
  const el = page.locator(selector).first();
  if (!(await el.count())) return false;
  try {
    await el.tap({ timeout: 4000 });
  } catch {
    try {
      await el.click({ timeout: 4000, force: true });
    } catch {
      return false;
    }
  }
  return true;
}

try {
  for (const vp of VIEWPORTS) {
    const r = (results[vp.name] = { notes: [] });
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
      isMobile: !vp.desktop,
      hasTouch: !vp.desktop,
    });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    const shot = (n) => page.screenshot({ path: path.join(outDir, `${prefix}-${vp.name}-${n}.png`) });

    await page.goto(`${base}?cam-probe`, { waitUntil: 'domcontentloaded' });
    await wait(600);
    await shot('01-poster');
    await page.waitForFunction(() => document.documentElement.dataset.firstFrame, null, { timeout: 240000 });
    await wait(2500);
    await shot('02-first-view');
    r.firstView = await layout(page);
    r.probeFirst = await probe(page);

    const cdp = await context.newCDPSession(page);
    if (!vp.desktop && r.probeFirst) {
      const cx = vp.width / 2;
      const cy = vp.height / 2;
      const s0 = await probe(page);
      // First touch shows the hint; check it, then the gestures.
      await drag(cdp, [cx, cy], [cx + vp.width * 0.25, cy + 20]);
      await wait(900);
      const s1 = await probe(page);
      await shot('03-after-drag');
      await twoFinger(cdp, [cx, cy], 40, 120, 0, 0);
      await wait(900);
      const s2 = await probe(page);
      await twoFinger(cdp, [cx, cy], 90, 90, 0, 0.7);
      await wait(900);
      const s3 = await probe(page);
      await tapEl(page, '.view-controls [data-action="zoom-in"]');
      await wait(700);
      const s4 = await probe(page);
      await tapEl(page, '.view-controls [data-action="zoom-out"]');
      await wait(700);
      const s5 = await probe(page);
      // Double-tap an empty floor spot (front-right of the Studio), from the reset view.
      await tapEl(page, '.view-controls [data-action="reset"]');
      // SwiftShader renders a few fps, so glides take longer in wall time than on a phone.
      await wait(3500);
      const spot = await page.evaluate(() => window.__mennovgProbe.project(3.6, 0, 3.4));
      r.doubleTapSpot = spot;
      const s5b = await probe(page);
      // Under SwiftShader a frame takes ~0.5 s, so CDP touches arrive with long-press timing. Two
      // synthetic touch taps created in one task carry real tap timing (80 ms apart).
      await page.evaluate(({ x, y }) => {
        const el = document.querySelector('canvas').parentElement;
        const ev = (type, id) =>
          new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true });
        const t0 = performance.now();
        el.dispatchEvent(ev('pointerdown', 11));
        window.dispatchEvent(ev('pointerup', 11));
        while (performance.now() - t0 < 80) { /* 80 ms gap */ }
        el.dispatchEvent(ev('pointerdown', 12));
        window.dispatchEvent(ev('pointerup', 12));
      }, spot);
      await wait(3500);
      const s6 = await probe(page);
      await tapEl(page, '.view-controls [data-action="reset"]');
      await wait(3500);
      const s7 = await probe(page);
      r.gestures = {
        drag: { before: s0, after: s1 },
        pinch: { before: s1, after: s2 },
        twist: { before: s2, after: s3 },
        plus: { before: s3, after: s4 },
        minus: { before: s4, after: s5 },
        doubleTap: { before: s5b, after: s6 },
        reset: { before: s6, after: s7 },
      };
      r.touchHintSeen = await page.evaluate(() => {
        try {
          return localStorage.getItem('mennovg:touch-hint');
        } catch {
          return 'error';
        }
      });
    } else if (!vp.desktop) {
      // Older build: one-finger drag and a pinch, judged by screenshot only.
      await drag(cdp, [vp.width / 2, vp.height / 2], [vp.width * 0.75, vp.height / 2 + 20]);
      await wait(900);
      await shot('03-after-drag');
      await twoFinger(cdp, [vp.width / 2, vp.height / 2], 40, 120, 0, 0);
      await wait(900);
      await shot('03b-after-pinch');
      await page.keyboard.press('r');
      await wait(1200);
    }

    if (vp.desktop) {
      // Desktop: first view + framing only (SwiftShader at 1440x900 is too slow for clicks).
      r.errors = errors;
      await context.close();
      console.log(vp.name, 'done');
      continue;
    }

    // Toast: tap the dog (projected through the probe, when present).
    let dogNow = r.probeFirst ? (await probe(page)).dog : null;
    if (dogNow && !vp.desktop) {
      // From the far load view the dog is a few px tall (and may sit under a pin): double-tap to
      // focus near it first, like a visitor would.
      await page.evaluate(({ x, y }) => {
        const el = document.querySelector('canvas').parentElement;
        const ev = (type, id) => new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true });
        el.dispatchEvent(ev('pointerdown', 21));
        window.dispatchEvent(ev('pointerup', 21));
        el.dispatchEvent(ev('pointerdown', 22));
        window.dispatchEvent(ev('pointerup', 22));
      }, { x: dogNow.x, y: dogNow.y - 30 });
      await wait(3500);
      await page.evaluate(() => document.querySelector('.scene-pin--expanded') && document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
      dogNow = (await probe(page)).dog;
    }
    if (dogNow) {
      const { x, y } = dogNow;
      if (x > 0 && y > 0 && x < vp.width && y < vp.height) {
        r.toastTap = { x, y };
        await page.touchscreen.tap(x, y);
        await wait(2500);
        await shot('04-toast');
        r.toast = await page.evaluate(() => {
          const t = document.querySelector('.action-toast');
          if (!t) return null;
          const b = t.getBoundingClientRect();
          return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) };
        });
        r.toastLayout = await layout(page);
        await tapEl(page, '.action-toast__close');
        await wait(400);
      }
    }

    // Settings, then Get in touch.
    if (await tapEl(page, '.hud-btn--icon:visible')) {
      await wait(500);
      await shot('05-settings');
      r.settings = await page.evaluate(() => {
        const p = document.querySelector('.settings-panel');
        if (!p) return null;
        const b = p.getBoundingClientRect();
        return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), scrollH: p.scrollHeight };
      });
      await tapEl(page, '.settings-panel__close');
      await wait(400);
    }
    if (await tapEl(page, '.hud-btn--cta:visible')) {
      await wait(500);
      await shot('06-contact');
      r.contact = await page.evaluate(() => {
        const p = document.querySelector('.settings-panel');
        if (!p) return null;
        const b = p.getBoundingClientRect();
        return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), scrollH: p.scrollHeight };
      });
      await tapEl(page, '.settings-panel__close');
      await wait(400);
    }

    // Open a project (DungeonTracker), close it; then About Me.
    const openPin = async (needle, n) => {
      const pin = page.locator('.scene-pin', { hasText: needle }).first();
      if (!(await pin.count())) {
        r.notes.push(`pin "${needle}" not found`);
        return;
      }
      // #100: on phones the first tap expands a compact pin, the second opens it.
      const tapPin = async () => {
        try {
          await pin.tap({ timeout: 4000 });
        } catch {
          await pin.click({ force: true, timeout: 4000 });
        }
      };
      await tapPin();
      await wait(500);
      if (!vp.desktop && (await page.locator('.scene-pin--expanded').count())) {
        await shot(`${n}-expanded`);
        r[`${n}-expanded`] = await layout(page);
        await tapPin();
      }
      await wait(2200);
      await shot(`${n}-open`);
      const close = page.locator('button[aria-label="Close tablet"]:visible').first();
      if (await close.count()) {
        try {
          await close.tap({ timeout: 3000 });
        } catch {
          await page.keyboard.press('Escape');
        }
      } else {
        await page.keyboard.press('Escape');
      }
      await wait(1500);
      await shot(`${n}-closed`);
    };
    for (const [needle, n] of [['Join the Campaign', '07-project'], ['Talk to Menno', '08-about']]) {
      try {
        await openPin(needle, n);
      } catch (e) {
        r.notes.push(`${needle}: ${String(e).split('\n')[0]}`);
        await page.keyboard.press('Escape');
        await wait(800);
      }
    }

    r.errors = errors;
    await context.close();
    console.log(vp.name, 'done', errors.length ? `${errors.length} console errors` : '');
  }
} finally {
  fs.writeFileSync(path.join(outDir, `${prefix}-metrics.json`), JSON.stringify(results, null, 2));
  await browser.close();
  server.close();
}
