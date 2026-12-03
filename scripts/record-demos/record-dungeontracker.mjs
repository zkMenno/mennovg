/**
 * Record a ~11 s looping phone demo of DungeonTracker from the local fixture server
 * (127.0.0.1:8090, DDB_FIXTURES enabled, invented character Corwin Tidewell 900000001).
 *
 * Flow: Combat tab -> Spells tab -> Stats tab -> Combat tab -> Hit Points modal ->
 * -5 HP -> +5 HP -> Aye -> ends in the exact starting state (45/48 HP, Combat tab).
 *
 * Output: /tmp/clips/dungeontracker/frames.json + JPEG frames.
 */
import fs from 'node:fs';
import {
  createContext,
  installTapIndicator,
  launchBrowser,
  startScreencast,
  tapLocator,
} from './lib.mjs';

const BASE = process.env.DT_BASE || 'http://127.0.0.1:8090';
const STATE_PATH = '/tmp/clips/dungeontracker-state.json';
const URLS_PATH = '/tmp/clips/dungeontracker-urls.json';

async function ensureFixtureCharacter(browser) {
  fs.mkdirSync('/tmp/clips', { recursive: true });
  if (fs.existsSync(STATE_PATH) && fs.existsSync(URLS_PATH)) {
    return JSON.parse(fs.readFileSync(URLS_PATH, 'utf8'));
  }

  const context = await createContext(browser, { preset: 'phone', colorScheme: 'dark' });
  const page = await context.newPage();

  await page.goto(`${BASE}/#signin`, { waitUntil: 'networkidle' });
  await page.fill('input[name=email]', `demo-${Date.now()}@example.test`);
  await page.evaluate(() => {
    const box = document.querySelector('.pwbox');
    if (box) box.open = true;
  });
  await page.fill('input[name=password]', 'Passw0rd-demo123');
  await page.evaluate(async () => {
    const f = document.querySelector('#login');
    const J = { 'content-type': 'application/json' };
    const su = (
      await (
        await fetch('/api/collections/_superusers/auth-with-password', {
          method: 'POST',
          headers: J,
          body: JSON.stringify({ identity: 'admin@example.test', password: 'TestPass-12345' }),
        })
      ).json()
    ).token;
    await fetch('/api/collections/users/records', {
      method: 'POST',
      headers: { Authorization: su, ...J },
      body: JSON.stringify({
        email: f.email.value.trim(),
        password: f.password.value,
        passwordConfirm: f.password.value,
      }),
    });
  });
  await page.click('#pwgo');
  await page.waitForSelector('#add', { timeout: 20000 });

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#add', { timeout: 15000 });
  await page.fill('#add input[name=url]', 'https://www.dndbeyond.com/characters/900000001/x');
  await page.click('#add button');

  await page.waitForFunction(
    () => document.querySelector('#ustep') || /^\/[a-z0-9-]+\/\d+$/.test(location.pathname),
    null,
    { timeout: 30000 },
  );
  if (await page.$('#ustep')) {
    await page.click('#ustep button[value=go]');
  }
  await page.waitForSelector('#vitals', { timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1200));

  const urls = { corwin: new URL(page.url()).pathname };
  await context.storageState({ path: STATE_PATH });
  fs.writeFileSync(URLS_PATH, JSON.stringify(urls, null, 2));
  await context.close();
  return urls;
}

async function main() {
  const browser = await launchBrowser('phone');
  try {
    const urls = await ensureFixtureCharacter(browser);
    const context = await createContext(browser, {
      preset: 'phone',
      colorScheme: 'dark',
      storageState: STATE_PATH,
    });
    await context.addInitScript(() => {
      try {
        localStorage.setItem('dt-tips', '123');
      } catch (_) {}
    });

    const page = await context.newPage();
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    await page.goto(`${BASE}${urls.corwin}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#vitals', { timeout: 30000 });
    await wait(1000);

    // Dismiss any first-run prompts off-camera before recording
    await page.evaluate(() => {
      if (typeof window.ui !== 'undefined') {
        window.ui.dicePrompted = true;
        if (typeof window.saveUi === 'function') window.saveUi();
      }
    });
    const laterBtn = page.getByRole('button', { name: 'Later', exact: true });
    if (await laterBtn.count()) {
      await laterBtn.first().click();
      await wait(400);
    }

    // Start cleanly on Combat tab
    await page.click('#tabs [data-tab=combat]');
    await installTapIndicator(page);
    await wait(1000);

    const rec = await startScreencast(context, page, 'dungeontracker', 'phone');

    await wait(350);
    rec.mark('start');
    await wait(1300);

    // Browse Spells tab
    await tapLocator(page, page.locator('#tabs [data-tab=spells]'));
    await wait(1500);

    // Browse Stats tab
    await tapLocator(page, page.locator('#tabs [data-tab=stats]'));
    await wait(1500);

    // Return to Combat tab
    await tapLocator(page, page.locator('#tabs [data-tab=combat]'));
    await wait(1100);

    // Open Hit Points adjuster, take -5 damage, heal +5 back to exact starting HP, confirm
    await tapLocator(page, page.locator('.hptile'));
    await wait(1100);
    await tapLocator(page, page.locator('[data-act=hpadj][data-n="-5"]'));
    await wait(1000);
    await tapLocator(page, page.locator('[data-act=hpadj][data-n="5"]'));
    await wait(1000);
    await tapLocator(page, page.getByRole('button', { name: /Aye/ }).first());
    await wait(1300);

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
