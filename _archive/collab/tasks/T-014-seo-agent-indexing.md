# T-014 — Bot & AI-Agent Indexing (llms.txt, JSON-LD, SEO, Semantic Fallback)

- **Status:** `next`
- **Lane:** `content` / `ui`
- **Owner:** *(unclaimed)*
- **Branch:** `t-014-seo-agent-indexing`
- **Files expected to change:** `index.html`, `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`, `src/index.css` (only if `.sr-only` helper needed)

## Goal
Make the `menno.vg` one-pager cleanly indexable by both search engines (Google, social link previews) and AI agents / LLMs, even when they do not execute JavaScript or WebGL.

## Acceptance Criteria
- [ ] **`public/llms.txt`:** Clear, structured Markdown profile of Menno van Ginkel (role, second-brain & agentic KB consulting, MCP workflows, tech stack, contact/socials, and all 3 projects: `GardenLayer`, `DungeonTracker`, `EV Shortlist` with descriptions, status, and live/repo URLs).
- [ ] **`public/robots.txt` & `public/sitemap.xml`:** Allow crawling, reference `https://menno.vg/sitemap.xml`, and include `https://menno.vg/` and `https://menno.vg/llms.txt`.
- [ ] **JSON-LD structured data in `index.html`:** Valid `<script type="application/ld+json">` graph containing `Person` (Menno van Ginkel + `sameAs` links), `WebSite`, and `SoftwareApplication` entries for `GardenLayer`, `DungeonTracker`, and `EV Shortlist`. (Check CSP: `script-src 'self'` — note `application/ld+json` is non-executable data, so browsers/bots accept it without `unsafe-inline`, and confirm zero CSP console warnings.)
- [ ] **Full OG / Twitter / SEO meta tags in `index.html`:** `description`, `canonical`, `og:type`, `og:url`, `og:title`, `og:description`, `og:image`, `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`, and clean favicon links.
- [ ] **Semantic HTML fallback in `index.html`:** Clean `<noscript>` block (and/or visually-hidden `.sr-only` semantic summary inside `#root` that React replaces on mount) containing Menno's bio, project summaries, and links so raw HTML scrapers and bots index real content immediately.
- [ ] Zero external URLs for assets/scripts/fonts (strict CSP compliance); zero middle dot characters (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly and `dist/` includes `llms.txt`, `robots.txt`, and `sitemap.xml`.

## Context & Constraints
- Source of truth for copy and URLs: `src/data/stations.ts` and `src/data/contact.ts`.
- Keep HTML meta tags cleanly structured (e.g. with `<!-- SEO_HEAD_START -->` / `<!-- SEO_HEAD_END -->` comments) so `T-015` (`mennovg-admin` server) can inject live saved OG/favicon/SEO overrides effortlessly later!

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
