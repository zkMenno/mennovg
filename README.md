# mennovg - Agentic Builder Studio

Menno's personal website and Agentic Builder Studio: a Studio Ghibli style paper-cutout scene built with **React**, **TypeScript**, **Three.js**, and **React Three Fiber**.

The scene opens inside the Studio with four interactive stations (three project slide decks and an About Me popup), plus an outdoor Solarpunk property with a geodesic greenhouse dome, raised permaculture beds, pond, barrel sauna, beehive, solar carport, and charging EV:

1. **About Me** - Menno's desk corner, opening the About Me popup (bio, focus areas, experience, socials, and resume)
2. **GardenLayer** - Farmhouse kitchen island with an unrolled permaculture site blueprint, opening the GardenLayer slide deck
3. **Dungeon Tracker** - Walnut dining table with a DM behind a screen and 4 players on a battlemat, opening the Dungeon Tracker slide deck
4. **EV Shortlist** - Prototyping whiteboard corner, opening the EV Shortlist slide deck

## Quick start

```bash
npm install
npm run dev
npm run build
npm test        # = npm run smoke: headless Chrome checks of dist/ (first time: cd scripts/smoke && npm install)
```

## Updating personal details & project cards

Edit [`src/data/stations.ts`](src/data/stations.ts) for station details, links and camera angles, [`src/data/decks.ts`](src/data/decks.ts) for the project slide decks, and [`src/data/contact.ts`](src/data/contact.ts) for contact links. To self-host the resume, drop the PDF into `public/resume.pdf` and point the Resume link in `src/data/contact.ts` to `/resume.pdf`.

## Production build & deploy

```bash
npm run build         # Outputs static files to dist/ (plus dist/version.json with the commit)
npm test              # Smoke + accessibility checks on dist/
```

The site is 100% static HTML/JS/CSS, served directly by Caddy on `menno.vg` via `zkMenno/AppInfra` (`caddy/mennovg/`). See [AGENTS.md](AGENTS.md) for standing project and deploy rules.

The `/admin` inline CMS (TOTP login, content overrides, uploads) and its Node server were removed on 9 Dec 2026 because they were never deployed. They are in git history before that date if they are ever needed again.
