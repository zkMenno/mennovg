/**
 * Shared Playwright + CDP screencast recorder for mennovg project demo clips.
 *
 * Uses Chrome DevTools Protocol `Page.startScreencast` (JPEG quality 95,
 * everyNthFrame: 1) and saves frames + timestamps to `/tmp/clips/<name>/`
 * for `encode.py` to assemble into a <= 300 KB looping MP4 + WebP poster.
 * Never uses Playwright's built-in `recordVideo`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

export const CHROME_PATH =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) =>
    fs.existsSync(p),
  );

export const PRESETS = {
  phone: {
    width: 390,
    height: 654,
    deviceScaleFactor: 1.395, // 390 * 1.395 = 544 px output width
    outWidth: 544,
    outHeight: 912,
    isMobile: true,
    hasTouch: true,
  },
  desktop: {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    outWidth: 1280,
    outHeight: 800,
    isMobile: false,
    hasTouch: false,
  },
};

const TAP_DOT_CSS = `
.mennovg-tapdot {
  position: fixed;
  z-index: 2147483647;
  width: 44px;
  height: 44px;
  margin: -22px 0 0 -22px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.38);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.65), 0 2px 10px rgba(0, 0, 0, 0.25);
  pointer-events: none;
  animation: mennovg-tapdot 0.52s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
@keyframes mennovg-tapdot {
  0% { transform: scale(0.55); opacity: 1; }
  100% { transform: scale(1.3); opacity: 0; }
}
`;

/**
 * Deterministic Mulberry32 PRNG injected as Math.random before page scripts run,
 * so animations, dice physics, or particle effects are repeatable across takes.
 */
const DETERMINISTIC_RANDOM_SCRIPT = `
(() => {
  let s = 0x51a7f3c9;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.__origRandom = Math.random;
  window.__seededRandom = next;
  Math.random = next;
  try { localStorage.setItem('umami.disabled', '1'); } catch (_) {}
})();
`;

export async function launchBrowser(presetName = 'phone') {
  const preset = PRESETS[presetName];
  if (!preset) throw new Error(`Unknown preset: ${presetName}`);
  const args = [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    `--force-device-scale-factor=${preset.deviceScaleFactor}`,
  ];
  return chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args,
  });
}

/**
 * Create a context configured for the given preset, blocking all third-party
 * network requests and analytics so recordings only touch local fixture servers.
 */
export async function createContext(
  browser,
  { preset = 'phone', colorScheme = 'light', storageState, allowHostPatterns = [] } = {},
) {
  const p = PRESETS[preset];
  const opts = {
    viewport: { width: p.width, height: p.height },
    deviceScaleFactor: p.deviceScaleFactor,
    isMobile: p.isMobile,
    hasTouch: p.hasTouch,
    colorScheme,
  };
  if (storageState && fs.existsSync(storageState)) {
    opts.storageState = storageState;
  }
  const context = await browser.newContext(opts);
  await context.addInitScript(DETERMINISTIC_RANDOM_SCRIPT);

  // Block third-party hosts and analytics. Only allow loopback, data/blob, or explicitly allowed mocks.
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (
      url.startsWith('http://127.0.0.1') ||
      url.startsWith('http://localhost') ||
      url.startsWith('data:') ||
      url.startsWith('blob:')
    ) {
      // Block local analytics beacons (not Vite source modules like /src/lib/analytics.ts)
      if (/\/api\/(send|analytics|event)|umami\.js|plausible\.js/i.test(url)) {
        return route.abort();
      }
      return route.continue();
    }
    if (allowHostPatterns.some((re) => re.test(url))) {
      return route.continue();
    }
    return route.abort();
  });

  return context;
}

export async function installTapIndicator(page) {
  await page.addStyleTag({ content: TAP_DOT_CSS });
}

/** Show the 44 px soft white tap dot at (x, y) CSS pixels. */
export async function showTapDot(page, x, y) {
  await page.evaluate(
    ([cx, cy]) => {
      const dot = document.createElement('div');
      dot.className = 'mennovg-tapdot';
      dot.style.left = `${cx}px`;
      dot.style.top = `${cy}px`;
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 650);
    },
    [x, y],
  );
}

/** Show tap dot on a Playwright locator, wait 120 ms, then click it without stability stalls. */
export async function tapLocator(page, locator, { delayBeforeClick = 120, domClick = false } = {}) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('tapLocator: element has no bounding box');
  await showTapDot(page, box.x + box.width / 2, box.y + box.height / 2);
  await new Promise((r) => setTimeout(r, delayBeforeClick));
  if (domClick) {
    await locator.evaluate((el) => el.click());
  } else {
    await locator.click({ force: true });
  }
}

/** Show tap dot at viewport coordinates (x, y), wait 120 ms, then click. */
export async function tapPoint(page, x, y, { delayBeforeClick = 120 } = {}) {
  await showTapDot(page, x, y);
  await new Promise((r) => setTimeout(r, delayBeforeClick));
  await page.mouse.click(x, y);
}

/**
 * Start a CDP screencast session capturing every frame to `/tmp/clips/<name>/`.
 * Returns `{ mark, stop }` helpers.
 */
export async function startScreencast(context, page, name, presetName = 'phone') {
  const preset = PRESETS[presetName];
  const dir = path.join('/tmp/clips', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const cdp = await context.newCDPSession(page);
  const frames = [];
  const marks = {};
  let index = 0;
  let stopped = false;

  cdp.on('Page.screencastFrame', async (ev) => {
    if (!stopped) {
      const filename = `${String(index++).padStart(5, '0')}.jpg`;
      fs.writeFileSync(path.join(dir, filename), Buffer.from(ev.data, 'base64'));
      frames.push([filename, ev.metadata.timestamp]);
    }
    try {
      await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId });
    } catch (_) {
      // Session already closed
    }
  });

  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 95,
    everyNthFrame: 1,
    maxWidth: preset.outWidth,
    maxHeight: preset.outHeight + 8,
  });

  const mark = (label) => {
    marks[label] = Date.now() / 1000;
  };

  const stop = async () => {
    stopped = true;
    await cdp.send('Page.stopScreencast').catch(() => {});
    const meta = {
      name,
      preset: presetName,
      width: preset.outWidth,
      height: preset.outHeight,
      frames,
      marks,
    };
    fs.writeFileSync(path.join(dir, 'frames.json'), JSON.stringify(meta, null, 2));
    const dur = marks.end && marks.start ? (marks.end - marks.start).toFixed(1) : '?';
    console.log(`[${name}] captured ${frames.length} frames (${dur}s) -> ${dir}`);
    return dir;
  };

  return { dir, mark, stop };
}
