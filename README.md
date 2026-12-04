# mennovg — Interactive 3D Solarpunk Living Room

Menno's personal website: a cel-shaded Solarpunk homestead & cozy farmhouse-modern-boho living room built with **React**, **TypeScript**, **Three.js**, and **React Three Fiber**.

On load, the camera frames the sunlit Solarpunk property (living green roof with solar panels, geodesic greenhouse dome, raised permaculture beds, fruit trees, pond, beehive, and charging EV) before gliding inside to four interactive stations:

1. **About Me** — Menno figurine with coffee mug, bio, socials, and resume
2. **GardenLayer** — Farmhouse kitchen island with an unrolled permaculture site blueprint
3. **DungeonTracker** — Walnut dining table with 1 DM behind a screen and 4 players on a dungeon battlemat
4. **EV Shortlist** — Office corner with an ultrawide PC monitor displaying EV Shortlist progress

## Quick start

```bash
npm install
npm run dev
```

## Updating personal details & project cards

Edit [`src/data/stations.ts`](src/data/stations.ts) to update your bio, social links, resume URL, project stats, highlights, or camera angles. Drop your resume PDF into `public/resume.pdf` and point the `Resume (PDF)` link to `/resume.pdf`.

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
