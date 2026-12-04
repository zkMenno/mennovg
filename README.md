# mennovg: Solarpunk Maker Studio

Menno's personal website at [menno.vg](https://menno.vg). It is a Solarpunk maker Studio drawn as a paper-cutout scene, built with **React**, **TypeScript**, **Three.js** and **React Three Fiber**.

On load, the camera shows the sunlit property outside the Studio (solar roof, geodesic greenhouse dome, raised beds, orchard, pond, beehive and a charging EV). Then it glides inside to four stations:

1. **About Me**: Menno at his desk, with bio, timeline, socials and resume
2. **GardenLayer**: kitchen island with an unrolled permaculture site plan; opens the GardenLayer slide deck
3. **DungeonTracker**: dining table with a DM and four players on a battlemat; opens the DungeonTracker slide deck
4. **EV Shortlist**: prototyping whiteboard corner; opens the EV Shortlist slide deck

Each project deck has four slides (Overview, Build process, Design, Tech stack) exported from Figma.

## Quick start

```bash
npm install
npm run dev
```

## Updating personal details & project cards

Edit [`src/data/stations.ts`](src/data/stations.ts) for station details, links and camera angles, [`src/data/decks.ts`](src/data/decks.ts) for the project slide decks, and [`src/data/contact.ts`](src/data/contact.ts) for contact links. To self-host the resume, drop the PDF into `public/resume.pdf` and point the Resume link in `src/data/contact.ts` to `/resume.pdf`.

## Production build & VPS deploy

```bash
npm run build         # Outputs static files to dist/
docker build -t mennovg .
docker run -p 8080:80 mennovg
```

Because the site is 100% static HTML/JS/CSS, it is served directly by Caddy on `menno.vg` via `zkMenno/AppInfra` (`caddy/mennovg/`). See [AGENTS.md](AGENTS.md) for standing project and deploy rules.
