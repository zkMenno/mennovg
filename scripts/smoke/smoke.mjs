#!/usr/bin/env node
/**
 * Smoke + accessibility check for a BUILT menno.vg, in headless Chrome (SwiftShader WebGL).
 * Guards what keeps breaking: page errors, sound playing before the visitor opts in, the phone
 * sheet layout (no device frame, one-row socials, one-row deck footer), the HUD menu position,
 * WebGL context-loss recovery (the 9 Dec white screen), and axe serious/critical violations.
 *
 *   npm run build
 *   cd scripts/smoke && npm install
 *   node scripts/smoke/smoke.mjs [distDir] [--shots outDir]
 *
 * Exit 1 on any failure. Needs Chrome (CHROME_PATH or /usr/bin/google-chrome).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, 'package.json'));
const { chromium } = require('playwright-core');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const args = process.argv.slice(2);
const shotsIdx = args.indexOf('--shots');
const shotsDir = shotsIdx >= 0 ? path.resolve(args[shotsIdx + 1]) : null;
const dist = path.resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--shots') || 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error(`No build at ${dist}. Run npm run build first.`);
  process.exit(2);
}
if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });

const CHROME =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
if (!CHROME) {
  console.error('Chrome not found: set CHROME_PATH.');
  process.exit(2);
}

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.json': 'application/json', '.glb': 'model/gltf-binary', '.txt': 'text/plain', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4',
};
const server = http
  .createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    let file = path.join(dist, p);
    if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dist, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures.push(label);
};

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function axe(page, label, include) {
  await page.addScriptTag({ content: AXE });
  const result = await page.evaluate(async (inc) => {
    // eslint-disable-next-line no-undef
    const r = await axe.run(inc ? { include: [inc] } : document, {
      resultTypes: ['violations'],
      rules: { 'color-contrast': { enabled: true } },
    });
    return r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
      count: v.nodes.length,
    }));
  }, include);
  const blocking = result.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  for (const v of result) console.log(`     axe ${v.impact} ${v.id} x${v.count}: ${v.help} -> ${v.nodes.join(' | ')}`);
  check(blocking.length === 0, `axe ${label}: no serious/critical violations`, `${result.length} total`);
}

async function run(vp) {
  const { name, width, height, mobile } = vp;
  console.log(`\n== ${name} (${width}x${height}) ==`);
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  // Count audio before any visitor input: sound must stay off by default.
  await page.addInitScript(() => {
    window.__audioCtx = 0;
    for (const k of ['AudioContext', 'webkitAudioContext']) {
      const C = window[k];
      if (!C) continue;
      window[k] = class extends C {
        constructor(...a) {
          super(...a);
          window.__audioCtx += 1;
        }
      };
    }
    window.__audioPlay = 0;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...a) {
      window.__audioPlay += 1;
      return play.apply(this, a);
    };
  });
  const shot = async (n) => shotsDir && page.screenshot({ path: path.join(shotsDir, `${name}-${n}.png`) });

  await page.goto(base, { waitUntil: 'load' });
  await page.waitForSelector('.tablet-modal--open .about', { timeout: 20000 });
  await page.waitForTimeout(2500);
  await shot('1-about');

  const audio = await page.evaluate(() => ({ ctx: window.__audioCtx, play: window.__audioPlay }));
  check(audio.ctx === 0 && audio.play === 0, 'no audio before the visitor opts in', `AudioContext ${audio.ctx}, play() ${audio.play}`);

  const about = await page.evaluate(() => {
    const modal = document.querySelector('.tablet-modal');
    const r = modal.getBoundingClientRect();
    const scroller = document.querySelector('.about__scroller') || document.querySelector('.about');
    return {
      modalW: Math.round(r.width),
      radius: getComputedStyle(modal).borderTopLeftRadius,
      nav: getComputedStyle(document.querySelector('.about__nav')).display,
      socialsH: Math.round(document.querySelector('.about__links-row')?.getBoundingClientRect().height ?? 0),
      actions: [...document.querySelectorAll('.about__work-actions')].map((e) => Math.round(e.getBoundingClientRect().height)),
      overflowX: scroller ? scroller.scrollWidth - scroller.clientWidth : 0,
      resumeUnderPhoto: !!document.querySelector('.about__portrait-card .about__chip--resume'),
      closeVisible: (() => {
        const b = document.querySelector('.drawer__close');
        const br = b?.getBoundingClientRect();
        return !!br && br.width > 0 && br.top >= 0 && br.right <= window.innerWidth;
      })(),
    };
  });
  check(about.overflowX <= 1, 'About: no sideways scroll', `${about.overflowX}px`);
  check(about.resumeUnderPhoto, 'About: Resume under the portrait');
  check(about.closeVisible, 'About: close button on screen');
  if (mobile) {
    check(about.modalW === width && about.radius === '0px', 'phone sheet: full width, no frame', `${about.modalW}px, radius ${about.radius}`);
    check(about.nav === 'none', 'phone: no section nav');
    check(about.socialsH > 0 && about.socialsH <= 52, 'phone: socials on one row', `${about.socialsH}px`);
    check(about.actions.every((h) => h <= 60), 'phone: deck button + link on one row', about.actions.join('/'));
  } else {
    check(about.modalW < width, 'desktop: tablet frame kept', `${about.modalW}px`);
    check(about.nav !== 'none', 'desktop: section nav shown');
  }
  await axe(page, `${name} About`);

  if (!mobile) {
    // Keyboard: Tab stays inside the dialog and the focused control shows a focus ring.
    const focus = [];
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('Tab');
      focus.push(
        await page.evaluate(() => {
          const a = document.activeElement;
          const cs = a ? getComputedStyle(a) : null;
          return {
            inDialog: !!a?.closest('.tablet-modal'),
            ring: !!cs && (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 || cs.boxShadow !== 'none'),
            what: a ? `${a.tagName.toLowerCase()}.${String(a.className).split(' ')[0]}` : 'none',
          };
        }),
      );
    }
    check(focus.every((f) => f.inDialog), 'keyboard: Tab stays inside the About dialog', focus.map((f) => f.what).join(' > '));
    check(focus.every((f) => f.ring), 'keyboard: focused controls show a focus ring', focus.filter((f) => !f.ring).map((f) => f.what).join(', '));
  }

  if (mobile) {
    // Dungeon Tracker phone deck: one-row footer that hides on scroll-down.
    await page.evaluate(() =>
      [...document.querySelectorAll('.about__work-btn')].find((b) => b.closest('.about__work')?.textContent.includes('Dungeon'))?.click(),
    );
    await page.waitForSelector('.pd-cta', { timeout: 10000 });
    await page.waitForTimeout(1500);
    await shot('2-deck');
    const foot = await page.evaluate(() => {
      const p = document.querySelector('.pd-cta__primary')?.getBoundingClientRect();
      const s = document.querySelector('.pd-cta__secondary')?.getBoundingClientRect();
      const label = document.querySelector('.pd-cta__label');
      return {
        h: Math.round(document.querySelector('.pd-cta').getBoundingClientRect().height),
        sameRow: !!p && !!s && Math.abs(p.top + p.height / 2 - (s.top + s.height / 2)) < 4,
        truncated: label ? label.scrollWidth > label.clientWidth + 1 : false,
      };
    });
    check(foot.h <= 80 && foot.sameRow, 'deck: footer is one row', `${foot.h}px`);
    check(!foot.truncated, 'deck: CTA label not cut off');
    await axe(page, `${name} deck`, '.tablet-modal');
    await page.evaluate(() => {
      const sl = [...document.querySelectorAll('.pd-slide')].find((e) => e.getAttribute('aria-hidden') !== 'true');
      sl.scrollTop = 200;
    });
    await page.waitForTimeout(120);
    await page.evaluate(() => {
      const sl = [...document.querySelectorAll('.pd-slide')].find((e) => e.getAttribute('aria-hidden') !== 'true');
      sl.scrollTop = 600;
    });
    await page.waitForTimeout(500);
    const hidden = await page.evaluate(() => document.querySelector('.pd-cta').classList.contains('pd-cta--hidden'));
    check(hidden, 'deck: footer hides while scrolling down');
  }

  // Back to the Studio.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  if (await page.$('.tablet-modal--open')) {
    await page.click('.drawer__close');
    await page.waitForTimeout(600);
  }
  await page.waitForSelector('canvas', { timeout: 20000 });
  await page.waitForTimeout(3000);
  await shot('3-studio');
  const hud = await page.evaluate(() => {
    const burger = document.querySelector('.hud-actions .hud-btn--icon');
    const r = burger?.getBoundingClientRect();
    return {
      burgerTop: r ? Math.round(r.top) : -1,
      burgerRight: r ? Math.round(window.innerWidth - r.right) : -1,
      dockHasMenu: !!document.querySelector('.hud-dock .hud-btn--icon'),
      modalOpen: !!document.querySelector('.tablet-modal--open'),
    };
  });
  check(!hud.modalOpen, 'Escape / close returns to the Studio');
  if (mobile) {
    check(hud.burgerTop >= 0 && hud.burgerTop < 80 && hud.burgerRight < 40 && !hud.dockHasMenu, 'phone: menu top-right', `top ${hud.burgerTop}, right gap ${hud.burgerRight}`);
  }
  await axe(page, `${name} Studio`);

  if (vp.contextLoss) {
    const lost = await page.evaluate(() => {
      const c = document.querySelector('canvas');
      const gl = c?.getContext('webgl2') || c?.getContext('webgl');
      const ext = gl?.getExtension('WEBGL_lose_context');
      if (!ext) return false;
      window.__lose = ext;
      ext.loseContext();
      return true;
    });
    check(lost, 'context loss: WEBGL_lose_context available');
    if (lost) {
      const poster = await page.waitForSelector('.world-fallback', { timeout: 3000 }).then(() => true, () => false);
      check(poster, 'context loss: poster shows instead of a white screen');
      await page.evaluate(() => window.__lose.restoreContext());
      const back = await page
        .waitForFunction(() => !document.querySelector('.world-fallback') && document.querySelector('canvas'), null, { timeout: 12000 })
        .then(() => true, () => false);
      await page.waitForTimeout(1500);
      await shot('4-after-context-loss');
      check(back, 'context loss: scene comes back');
    }
  }

  const real = errors.filter((e) => !/\[world\]|favicon/.test(e));
  check(real.length === 0, 'no page or console errors', real.slice(0, 3).join(' | '));
  await ctx.close();
}

try {
  for (const vp of [
    { name: 'phone-320', width: 320, height: 640, mobile: true },
    { name: 'phone-360', width: 360, height: 740, mobile: true },
    { name: 'phone-390', width: 390, height: 844, mobile: true, contextLoss: true },
    { name: 'desktop-1280', width: 1280, height: 800, mobile: false, contextLoss: true },
  ]) {
    await run(vp);
  }
} catch (e) {
  failures.push(`crashed: ${e.message}`);
  console.error(e);
} finally {
  await browser.close();
  server.close();
}

console.log(failures.length ? `\n${failures.length} failure(s):\n- ${failures.join('\n- ')}` : '\nAll smoke checks passed.');
process.exit(failures.length ? 1 : 0);
