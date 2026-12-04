# Run with the Vite dev server up: npx vite --port 5179, then python3 THIS http://localhost:5179/ ...
"""Fast orphan check: open one real tooltip (1440) and one real phone sheet (390), then pour every
DT/GL/EV tip from decks.ts into it and measure the last line. Prints offenders as JSON lines."""
import json, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1]
JS = """async () => {
  const { DECKS } = await import('/src/data/decks.ts?t=' + Date.now());
  const el = document.querySelector('.deck__tip-text');
  const out = [];
  for (const [sid, deck] of Object.entries(DECKS)) {
    if (!deck) continue;
    for (const [si, slide] of deck.slides.entries()) {
      for (const spot of slide.hotspots) {
        el.textContent = spot.tip;
        const node = el.firstChild, text = spot.tip, words = [];
        const re = /\\S+/g; let m;
        while ((m = re.exec(text))) {
          const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
          words.push({ w: m[0], top: Math.round(r.getClientRects()[0].top) });
        }
        const tops = [...new Set(words.map(x => x.top))].sort((a, b) => a - b);
        const last = words.filter(x => Math.abs(x.top - tops[tops.length - 1]) <= 2).map(x => x.w);
        const rows = tops.map(t => words.filter(x => Math.abs(x.top - t) <= 2).map(x => x.w).join(' '));
        out.push({ deck: deck.prefix, slide: si + 1, label: spot.label, tip: spot.tip, lines: tops.length, last: last.join(' '), rows });
      }
    }
  }
  return { width: el.getBoundingClientRect().width, out };
}"""

res = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w, h, mobile in [(1440, 900, False), (390, 844, True)]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=mobile, has_touch=mobile)
        pg = ctx.new_page()
        pg.goto(f'{BASE}collab/tasks/T-033/tools/harness.html?s=dnd'); pg.wait_for_selector('button.deck__spot'); pg.wait_for_timeout(1500)
        bb = pg.locator('button.deck__spot').first.bounding_box()
        if mobile:
            pg.touchscreen.tap(bb['x'] + 10, bb['y'] + 10)
        else:
            pg.mouse.move(bb['x'] + 10, bb['y'] + 10, steps=3)
        pg.wait_for_timeout(400)
        pg.evaluate("() => document.fonts.ready")
        r = pg.evaluate(JS)
        res[w] = r
        ctx.close()
    b.close()

bad = {}
seen_tips = set()
for w, r in res.items():
    for x in r['out']:
        if x['lines'] > 1 and len(x['last'].split()) < 3 and not (x['label'] == 'Who does what' and x['slide'] > 1):
            bad.setdefault((x['deck'], x['slide'], x['label']), {'tip': x['tip'], 'w': []})['w'].append(f"{w}: " + ' / '.join(x['rows']))
print('text widths', {w: round(r['width']) for w, r in res.items()}, 'tips', len(res[1440]['out']), 'offenders', len(bad))
for k, v in bad.items():
    print(f"{k[0]} {k[1]} {k[2]}\n   " + "\n   ".join(v['w']))
