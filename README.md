# mennovg - Interactive 3D Solarpunk Studio

Menno's personal website: a Studio Ghibli / Solarpunk paper-cutout 3D Studio built with **React**, **TypeScript**, **Three.js**, and **React Three Fiber**.

The scene opens inside the Studio with four interactive stations (three project slide decks and an About Me popup), plus an outdoor Solarpunk property with a geodesic greenhouse dome, raised permaculture beds, pond, barrel sauna, beehive, solar carport, and charging EV:

1. **About Me** - Menno's desk corner, opening the About Me popup (bio, focus areas, experience, socials, and resume)
2. **GardenLayer** - Farmhouse kitchen island with an unrolled permaculture site blueprint, opening the GardenLayer slide deck
3. **DungeonTracker** - Walnut dining table with a DM behind a screen and 4 players on a battlemat, opening the DungeonTracker slide deck
4. **EV Shortlist** - Prototyping whiteboard corner, opening the EV Shortlist slide deck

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

## Admin server (optional, not live)

`server/index.mjs` (`npm start`) serves `dist/` plus the `/api/*` admin endpoints (TOTP login, content overrides, PNG uploads). It is not running on `menno.vg` today; Caddy serves the static build and `/api/*` answers 503.

Environment variables:

| Variable | Purpose |
| --- | --- |
| `ADMIN_TOTP_SECRET` | Base32 TOTP secret (`npm run admin:totp-init` creates one). |
| `ADMIN_SESSION_SECRET` | HMAC key for the session cookie. |
| `PORT` | Listen port (default 3000). |
| `TRUST_PROXY` | Set to `1` only when the server sits behind a reverse proxy (Caddy) that sets `X-Forwarded-For`. The login rate limit then keys on the first `X-Forwarded-For` value. Leave it unset when the server is reachable directly: the header is client-controlled and would let anyone dodge the rate limit. |

Tests (no extra dependencies, `node:test`): `npm test`.
