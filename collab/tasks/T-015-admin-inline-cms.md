# T-015 — Self-Hosted /admin (TOTP Login, In-Place Text Editing, Favicon / OG Image Resizing & SEO)

- **Status:** `next`
- **Lane:** `admin` (`server/` + `src/admin/` + `AppInfra` PR)
- **Owner:** *(unclaimed)*
- **Branch:** `t-015-admin-inline-cms` (and a separate Tier 1 PR in `zkMenno/AppInfra`)
- **Files expected to change:** `server/*`, `Dockerfile`, `src/admin/*`, `src/data/contentStore.ts`, `src/App.tsx`, `src/components/DetailDrawer.tsx`, `src/components/Hud.tsx`, plus a separate `zkMenno/AppInfra` PR (`compose.yml`, `caddy/sites/mennovg.caddy`, `.env.example`, `README.md`)

## Goal
Add a simple, passwordless `/admin` login using a 6-digit authenticator-app one-time code (TOTP — zero Scaleway/DNS setup) that unlocks in-place edit buttons for all site texts plus a compact SEO / Favicon / OG image manager (with built-in resizing) backed by a tiny self-hosted Node container in `AppInfra`.

## Acceptance Criteria
- [ ] **TOTP Auth (RFC 6238, zero external services):**
  - Visiting `/admin` shows a clean 6-digit one-time code login form (works with 1Password, Apple Passwords, Google Authenticator).
  - Server verifies TOTP against `ADMIN_TOTP_SECRET` env var (±1 time step window), rate-limits failed attempts (e.g. 5 tries / 15 min per IP), and issues an `HttpOnly; Secure; SameSite=Strict` signed session cookie.
  - Includes a 1-command CLI script (`npm run admin:totp-init` / `node server/totp-setup.mjs`) to generate a new Base32 secret and print the `otpauth://` URI for Menno to add to his authenticator app.
- [ ] **In-place text editing when logged in:**
  - When authenticated, an unobtrusive top Admin Bar appears with **Edit Mode** toggle, **SEO & Meta** drawer button, **Save** status, and **Log out**.
  - In Edit Mode, clickable edit buttons appear directly next to editable texts (About Me title, subtitle, status, bio, highlights, AI timeline, focus & stack chips; station pin verbs & descriptions; HUD title/subtitle).
  - Edits save via `PUT /api/admin/content` to `/data/content.json` and immediately reflect live for all visitors (`GET /api/content` merged over default `stations.ts` copy).
- [ ] **Favicon, OG metadata & image resizing:**
  - SEO drawer lets Menno edit `<title>`, meta description, OG title/description, Twitter handle/card, and extra `llms.txt` notes.
  - Upload OG image with interactive crop/fit preview -> server resizes to `1200x630` WebP/PNG (served at `/uploads/og-image.png`).
  - Upload Favicon image -> server generates `32x32` PNG + `180x180` Apple touch icon (served at `/uploads/favicon-32.png`, `/uploads/apple-touch-icon.png`).
- [ ] **Server-injected HTML & live `/llms.txt`:**
  - Node server serves static `dist/` assets AND injects saved SEO/OG/favicon/JSON-LD tags into `index.html` on request (so crawlers and social link previews always get the live values).
  - `/llms.txt` dynamically incorporates saved text overrides.
- [ ] **Security & `AppInfra` Tier 1 guardrails:**
  - Strict CSP preserved (no external CDNs/scripts; `connect-src 'self'`, `img-src 'self' data: blob:`).
  - `AppInfra` changes (`compose.yml` isolated `edge_mennovg` network, non-root container, persistent volume, `caddy/sites/mennovg.caddy` reverse proxy) go in a separate `AppInfra` PR reviewed with `.claude/agents/reviewer.md` and wait for Menno's explicit merge approval (and `.env` secret setup on VPS).
- [ ] Zero middle dot characters (`AGENTS.md` §7); `npm run build` passes cleanly.

## Context & Constraints
- Menno approved both **TOTP (authenticator-app 6-digit code)** and **adding the tiny `mennovg-admin` container to `AppInfra`** on 2026-12-03.
- Build on top of `T-014`'s `<!-- SEO_HEAD_START -->` / `<!-- SEO_HEAD_END -->` markers in `index.html`.
- Keep the server minimal and boring (Node 22 built-in `http`/`crypto` + `sharp` or minimal deps, no heavy CMS framework or database needed — a single JSON file + `/data/uploads/` on a Docker volume is plenty for a personal one-pager).

## Handoff Notes (Builder)
- **Commit SHA:** ``
- **What changed:**
- **Verified how:**
- **Caveats / follow-ups:**

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
