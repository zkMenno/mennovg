# Run with the Vite dev server up: npx vite --port 5179, then python3 THIS http://localhost:5179/ ...
"""T-033 checks: hover/tap every "?" badge on every DT, GL and EV slide at 1440 and 390 px,
confirm the tooltip shows, and measure the words on each tooltip's last line.
Usage: python3 t033_check.py BASE_URL OUT_DIR [--shots]
"""
import json, sys, time
from playwright.sync_api import sync_playwright

BASE, OUT = sys.argv[1], sys.argv[2]
SHOTS = '--shots' in sys.argv
DECKS = {'dt': 'dnd', 'gl': 'garden', 'ev': 'ev'}

LAST_LINE_JS = """(el) => {
  const node = [...el.childNodes].find(n => n.nodeType === 3) || el.firstChild;
  const text = el.textContent;
  const words = [];
  const re = /\\S+/g; let m;
  while ((m = re.exec(text))) {
    const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
    const rect = r.getClientRects()[0];
    words.push({ w: m[0], top: Math.round(rect.top) });
  }
  const tops = [...new Set(words.map(x => x.top))].sort((a, b) => a - b);
  const lastTop = tops[tops.length - 1];
  const last = words.filter(x => Math.abs(x.top - lastTop) <= 2).map(x => x.w);
  return { lines: tops.length, last };
}"""

def open_deck(page, sid):
    page.goto(f'{BASE}collab/tasks/T-033/tools/harness.html?s={sid}', wait_until='load')
    page.wait_for_selector('button.deck__spot', timeout=30000)
    page.wait_for_timeout(2200)  # entrance + reveal animation

def go_slide(page, i):
    tabs = page.locator('.tablet-tab:visible')
    if tabs.count():
        tabs.nth(i).click()
    else:
        page.locator('.deck__dot').nth(i).click()
    page.wait_for_timeout(700)

def run(width, height, mobile):
    results = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome',
                              args=[])
        ctx = b.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1,
                            is_mobile=mobile, has_touch=mobile)
        page = ctx.new_page()
        errors = []
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        for prefix, verb in DECKS.items():
            open_deck(page, verb)
            n_slides = page.locator('.tablet-tab:visible').count() or page.locator('.deck__dot').count()
            for si in range(n_slides):
                go_slide(page, si)
                spots = page.locator('button.deck__spot')
                n = -1
                while n != spots.count():
                    n = spots.count(); page.wait_for_timeout(500)
                for k in range(n):
                    if page.locator('button.deck__spot').count() != n:
                        print('DOM changed', prefix, si, k, page.evaluate("[document.querySelectorAll('button.deck__spot').length, document.querySelectorAll('span.deck__spot').length, document.querySelectorAll('.tablet-modal').length, location.href]"), flush=True)
                        page.screenshot(path=f'{OUT}/debug.png'); raise SystemExit(1)
                    spot = spots.nth(k)
                    label = spot.get_attribute('aria-label')
                    badge = spot.locator('.deck__spot-q')
                    bb = badge.bounding_box()
                    cx, cy = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
                    if not mobile:
                        page.mouse.move(5, 5)
                        page.wait_for_timeout(260)
                    # The badge must be the top element at its centre and belong to this hotspot.
                    hit = page.evaluate("""([x, y, label]) => { const e = document.elementFromPoint(x, y); if (!e) return null; const q = e.closest('.deck__spot-q'); if (!q) return 'covered by ' + e.className; const owner = q.closest('.deck__spot').getAttribute('aria-label'); return owner === label ? 'badge' : 'badge of ' + owner; }""", [cx, cy, label])
                    if mobile:
                        page.touchscreen.tap(cx, cy)
                        page.wait_for_timeout(250)
                        tip = page.locator('.deck__sheet')
                        text_el = page.locator('.deck__sheet .deck__tip-text')
                    else:
                        page.mouse.move(cx, cy)
                        page.wait_for_timeout(220)
                        tip = page.locator('.deck__tip[role=tooltip]')
                        text_el = page.locator('.deck__tip[role=tooltip] .deck__tip-text')
                    shown = tip.count() == 1 and tip.is_visible()
                    got = page.locator('.deck__sheet .deck__tip-label, .deck__tip[role=tooltip] .deck__tip-label').first.inner_text() if shown else None
                    ll = text_el.evaluate(LAST_LINE_JS) if shown else None
                    inside = None
                    if shown and not mobile:
                        inside = page.evaluate("""() => { const t = document.querySelector('.deck__tip[role=tooltip]'); const p = t.offsetParent.getBoundingClientRect(); const r = t.getBoundingClientRect(); return r.top >= p.top - 1 && r.bottom <= p.bottom + 1 && r.left >= p.left - 1 && r.right <= p.right + 1; }""")
                    stay = None
                    if shown and not mobile:
                        # Move from the badge onto the tooltip; it must stay open the whole way.
                        tb = tip.bounding_box()
                        tx, ty = tb['x'] + tb['width'] / 2, tb['y'] + min(20, tb['height'] / 2)
                        stay = True
                        pts = [(cx + (tx - cx) * s / 8, cy + (ty - cy) * s / 8) for s in range(1, 9)]
                        crosses = page.evaluate("""([pts, label]) => pts.some(([x, y]) => { const e = document.elementFromPoint(x, y); const s = e && e.closest('.deck__spot'); return s && s.getAttribute('aria-label') !== label; })""", [pts, label])
                        for (px, py) in pts:
                            page.mouse.move(px, py)
                            page.wait_for_timeout(30)
                            if page.locator('.deck__tip[role=tooltip]').count() != 1:
                                stay = False
                        page.wait_for_timeout(300)
                        if page.locator('.deck__tip[role=tooltip]').count() != 1:
                            stay = False
                        if crosses and not stay:
                            stay = 'crossed another card'
                    if shown and SHOTS and prefix == 'dt' and si == 1 and k == n - 1:
                        page.screenshot(path=f'{OUT}/dt-timeline-now-{width}.png')
                    results.append({'deck': prefix, 'slide': si + 1, 'label': label, 'width': width,
                                    'hit': hit, 'inside': inside, 'shown': shown and got == label, 'got': got, 'stays': stay,
                                    'lines': ll and ll['lines'], 'last': ll and ll['last']})
                    if mobile and shown:
                        page.locator('.deck__sheet-close').click()
                        page.wait_for_timeout(200)
                if SHOTS:
                    page.mouse.move(5, 5); page.wait_for_timeout(300)
                    page.screenshot(path=f'{OUT}/{prefix}-{width}-{si + 1}.png')
        b.close()
    return results, errors

all_res, all_err = [], []
for w, h, m in ([(390, 844, True)] if '--phone' in sys.argv else [(1440, 900, False), (390, 844, True)]):
    r, e = run(w, h, m)
    all_res += r; all_err += e
json.dump(all_res, open(f'{OUT}/results.json', 'w'), indent=1)
bad_show = [r for r in all_res if not r['shown'] or r['hit'] != 'badge']
bad_stay = [r for r in all_res if r['stays'] is False]
outside = [r for r in all_res if r['inside'] is False]
orphans = [r for r in all_res if r['last'] is not None and r['lines'] > 1 and len(r['last']) < 3]
print(f"checks: {len(all_res)}  not shown / badge covered: {len(bad_show)}  flicker: {len(bad_stay)}  orphans: {len(orphans)}  tooltip past slide edge: {len(outside)}  console errors: {len(all_err)}")
for r in bad_show: print('SHOW', r)
for r in bad_stay: print('STAY', r)
for r in outside: print('EDGE', r['width'], r['deck'], r['slide'], r['label'])
seen = set()
for r in orphans:
    print('ORPHAN', r['width'], r['deck'], r['slide'], r['label'], '| last:', ' '.join(r['last']))
for e in all_err[:5]: print('ERR', e)
