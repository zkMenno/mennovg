/**
 * Record a ~11 s looping desktop (1280x800) demo of EV Shortlist from the local
 * fixture server (127.0.0.1:3100, CATALOGUE_SOURCE=local CATALOGUE_RELEASE=1).
 *
 * Flow: /nl/en -> tap €20k -> tap 800V -> scroll smoothly to shortlisted cards ->
 * tap + Compare -> un-compare -> scroll back to top -> restore initial filter ->
 * ends in the exact starting state for a seamless loop.
 *
 * Output: /tmp/clips/evshortlist/frames.json + JPEG frames.
 */
import {
  createContext,
  installTapIndicator,
  launchBrowser,
  startScreencast,
  tapLocator,
} from './lib.mjs';

const BASE = process.env.EV_BASE || 'http://127.0.0.1:3100';

async function smoothScrollTo(page, y, steps = 14, stepMs = 35) {
  const startY = await page.evaluate(() => window.scrollY);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const nextY = Math.round(startY + (y - startY) * eased);
    await page.evaluate((pos) => window.scrollTo(0, pos), nextY);
    await page.waitForTimeout(stepMs);
  }
}

async function main() {
  const browser = await launchBrowser('desktop');
  try {
    const context = await createContext(browser, {
      preset: 'desktop',
      colorScheme: 'light',
    });
    const page = await context.newPage();

    await page.goto(`${BASE}/nl/en`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1', { timeout: 20000 });
    await page.waitForTimeout(1000);

    // Ensure clean starting state off-camera & hide Next.js dev indicator
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
    await page.evaluate(() => window.scrollTo(0, 0));
    await installTapIndicator(page);
    await page.waitForTimeout(800);

    const rec = await startScreencast(context, page, 'evshortlist', 'desktop');
    const wait = (ms) => page.waitForTimeout(ms);

    await wait(400);
    rec.mark('start');
    await wait(1400);

    // Pick €30k+ budget so 800V cars match cleanly
    const budget30 = page.getByRole('button', { name: '€30k+', exact: true }).first();
    if (await budget30.isVisible().catch(() => false)) {
      await tapLocator(page, budget30);
      await wait(1200);
    }

    // Filter by 800V fast-charging architecture
    const volt800 = page.getByRole('button', { name: '800V', exact: true }).first();
    if (await volt800.isVisible().catch(() => false)) {
      await tapLocator(page, volt800);
      await wait(1200);
    }

    // Scroll smoothly down to show the shortlisted cars
    await smoothScrollTo(page, 460);
    await wait(1200);

    // Add first car to the Compare tray
    const compareBtn = page.getByRole('button', { name: /\+ Compare/i }).first();
    if (await compareBtn.isVisible().catch(() => false)) {
      await tapLocator(page, compareBtn);
      await wait(1500);
      // Remove from Compare so loop returns to exact start state
      const removeBtn = page.getByRole('button', { name: /Comparing|Remove|Clear|In compare|✓/i }).first();
      if (await removeBtn.isVisible().catch(() => false)) {
        await tapLocator(page, removeBtn);
        await wait(800);
      }
    }

    // Scroll back to top and reset filters to match start state
    await smoothScrollTo(page, 0);
    await wait(550);

    const allBtn = page.getByRole('button', { name: 'All', exact: true }).first();
    if (await allBtn.isVisible().catch(() => false)) {
      await tapLocator(page, allBtn);
      await wait(700);
    }

    // Restore default budget (€25k) if €20k was clicked
    const budget25 = page.getByRole('button', { name: '€25k', exact: true }).first();
    if (await budget25.isVisible().catch(() => false)) {
      await tapLocator(page, budget25);
      await wait(1200);
    }

    rec.mark('end');
    await wait(400);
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
