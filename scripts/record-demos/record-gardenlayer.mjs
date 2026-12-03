/**
 * Record a ~11 s looping desktop (1280x800) demo of GardenLayer from the local
 * dev server (127.0.0.1:4173/example — built-in made-up example garden "Les Trois Chênes",
 * no real accounts, third-party tiles/analytics blocked).
 *
 * Flow: Full Map view (waits off-camera until map vectors paint) ->
 * Plants tab -> Harvest Calendar tab -> Pruning Calendar tab -> back to Map ->
 * exact starting state for a seamless loop.
 *
 * Output: /tmp/clips/gardenlayer/frames.json + JPEG frames.
 */
import {
  createContext,
  installTapIndicator,
  launchBrowser,
  showTapDot,
  startScreencast,
} from './lib.mjs';

const BASE = process.env.GL_BASE || 'http://127.0.0.1:4173';

async function tapNavLink(page, href, waitMs = 2000) {
  const link = page.locator(`a[href="${href}"]:visible`).first();
  const box = await link.boundingBox();
  if (box) {
    await showTapDot(page, box.x + box.width / 2, box.y + box.height / 2);
    await new Promise((r) => setTimeout(r, 180));
  }
  await link.evaluate((el) => el.click());
  await page.waitForURL(`**${href}`, { timeout: 10000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, waitMs));
}

async function main() {
  const browser = await launchBrowser('desktop');
  try {
    const context = await createContext(browser, {
      preset: 'desktop',
      colorScheme: 'light',
    });
    const page = await context.newPage();
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    await page.goto(`${BASE}/example`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('html[data-hydrated]').waitFor({ state: 'attached', timeout: 30000 }).catch(() => {});

    // Wait off-camera until MapLibre + SwiftShader has painted the full Les Trois Chênes garden
    await wait(12000);
    await installTapIndicator(page);
    await wait(300);

    const rec = await startScreencast(context, page, 'gardenlayer', 'desktop');

    await wait(350);
    rec.mark('start');
    await wait(1600);

    await tapNavLink(page, '/example/plants', 2000);
    await tapNavLink(page, '/example/harvest', 2000);
    await tapNavLink(page, '/example/pruning', 2000);
    await tapNavLink(page, '/example', 2800);

    rec.mark('end');
    await wait(350);
    await rec.stop();
    await context.close();
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
