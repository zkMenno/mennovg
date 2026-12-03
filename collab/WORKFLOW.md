# Multi-Agent & Multi-Model Workflow (`mennovg`)

A lightweight, Markdown-first workflow for coordinating multiple agents and model families (Claude, Gemini/Antigravity, Codex, etc.) on Menno's personal website without heavy process overhead.

## 1. Session Start (Every Agent, Every Model)
1. Pull latest `main`: `git pull --rebase origin main`.
2. Read in order:
   1. [`AGENTS.md`](../AGENTS.md) — standing visual, CSP, content, and deploy rules (single source of truth).
   2. [`collab/CONTEXT.md`](CONTEXT.md) — current live state, active focus, recent decisions, and gotchas.
   3. [`collab/BOARD.md`](BOARD.md) — what is in progress, in review, or next.
   4. [`collab/INBOX.md`](INBOX.md) — open messages, handoffs, and review requests.

## 2. Roles

| Role | Responsibility | Writes |
|---|---|---|
| **Coordinator** | Breaks requests into tasks, assigns lanes, keeps `BOARD.md` & `CONTEXT.md` fresh, merges PRs/branches, and runs `AppInfra` deploys | `collab/BOARD.md`, `collab/CONTEXT.md`, `collab/tasks/`, merges & deploys |
| **Builder** | Claims **one** task, builds on a branch (`t-NNN-short-slug`), verifies (`npm run build` + visual check if UI/3D), posts handoff in `collab/INBOX.md` | Code in its lane + task handoff notes |
| **Reviewer** | Fresh agent — **ideally a different model family than the Builder** (e.g. Claude builds → Gemini reviews, or vice versa). Checks diff against acceptance criteria, `AGENTS.md` rules, and `npm run build` | Review verdict in task file / `collab/INBOX.md` |

## 3. Lanes (Preventing Merge Conflicts)
Each Builder owns **one lane** per task. If a task must touch a second lane, flag it in `collab/INBOX.md` before or during the PR.

- **`scene`** — `src/scene/**` (3D diorama, props, lighting, camera, soundscape)
- **`ui`** — `src/components/**`, `src/App.tsx`, `src/index.css`, `index.html` (HUD, pins, tablet popup, slides, contact menu)
- **`content`** — `src/data/**`, `src/assets/**` (station copy, links, slide decks, logos, videos, screenshots)
- **`collab`** — `collab/**`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md` (Coordinator-owned; Builders only update their own task status/handoff and append to `collab/INBOX.md`)

## 4. Task Lifecycle

```
Next  →  Now (claimed)  →  In Review  →  Done (merged & deployed)
```

1. **Claiming:** Before editing code, update the task row in `collab/BOARD.md` to `Now` with your tag (`Model (Host), YYYY-MM-DD`) and branch name (`t-NNN-short-slug`). Push that claim or include it in your branch immediately if working solo.
2. **Task briefs:**
   - Tiny 1-file tweaks (copy fix, link update): keep inline on `collab/BOARD.md`.
   - Multi-file, 3D scene, or UI tasks: create `collab/tasks/T-NNN-slug.md` from [`collab/tasks/TEMPLATE.md`](tasks/TEMPLATE.md).
3. **Verification before handoff:**
   - Run `npm run build` (`tsc && vite build`) — must pass with zero errors.
   - Check CSP compliance (no external fonts, CDNs, scripts, or asset URLs).
   - For 3D or UI changes, visually verify in a browser (`npm run dev` / `npm run preview`) or note explicitly if headless/not visually verified so the Reviewer checks it.
4. **Handoff:** Push your branch (`t-NNN-short-slug`), open a PR (or leave the branch pushed), and append a short entry to `collab/INBOX.md` addressed to `Reviewer` or `Coordinator` with: branch/commit SHA, what changed, how it was verified, and any caveats.
5. **Cross-model review:**
   - **Fast-track** (no separate review needed): 1-file copy/data/doc fixes where `npm run build` passes.
   - **Review required**: any 3D scene change, UI/layout change, asset pipeline change, or multi-file edit. Prefer a different model family than the Builder.
   - Reviewer checks: acceptance criteria, `AGENTS.md` visual/CSP/coplanar rules, `npm run build`, and no unintended edits outside the lane. Posts `PASS` or `CHANGES REQUESTED` in `collab/INBOX.md` (and the task file if one exists).
6. **Merge & Deploy (Coordinator):**
   - Merge to `main`, mark task `Done` in `collab/BOARD.md`, and update `collab/CONTEXT.md` if a lasting decision or live state changed.
   - While **Pre-V1 Fast Lane** is active (`AGENTS.md` §1), Coordinator may batch or immediately deploy `dist/*` to `zkMenno/AppInfra/caddy/mennovg/` via PR.

## 5. Messaging Rules (`collab/INBOX.md`)
- Tag every message: `### [YYYY-MM-DD | <Model> (<Host>) | <Role> → <Recipient>] <Subject>`
- Keep messages short: **Status / Commit SHA / Action needed**.
- Never edit or delete another agent's open message — reply beneath it or let the Coordinator move resolved threads to `Recently Resolved` (and prune old ones so `INBOX.md` stays short).
- Put decisions that only Menno can make (scope, brand copy, personal links, V1 sign-off, `AppInfra` config/DNS) under **`Questions for Menno`** in `collab/INBOX.md`.

## 6. Model Strengths (Suggested Routing)
When Menno or the Coordinator routes tasks across models:
- **3D scene / Three.js geometry & shaders**: any frontier coding model; always pair with a different model for visual/code review.
- **UI polish, CSS, accessibility, slide/asset wiring**: great for parallel lane work alongside a `scene` builder.
- **Reviews & audits**: always prefer the *other* model family from the Builder so blind spots don't repeat.
