# Multi-Agent & Multi-Model Workflow (`mennovg`)

A lightweight, Markdown-first workflow for coordinating multiple agents and model families (Claude, Gemini/Antigravity, Codex, etc.) on Menno's personal website without heavy process overhead.

## 1. Session Start (Every Agent, Every Model)
1. Pull latest `main`: `git pull --rebase origin main`.
2. Read in order:
   1. [`AGENTS.md`](../AGENTS.md) — standing visual, CSP, content, and deploy rules (single source of truth).
   2. [`handoff/STATUS.md`](../handoff/STATUS.md) - current live state, active focus, and open questions.
   3. [`collab/BOARD.md`](BOARD.md) - what is in progress, in review, or next.
   4. [`collab/INBOX.md`](INBOX.md) - open messages, handoffs, and review requests.

## 2. Roles

| Role | Responsibility | Writes |
|---|---|---|
| **Coordinator** | Breaks requests into tasks, assigns lanes, keeps `BOARD.md` & `handoff/STATUS.md` fresh, merges PRs/branches, and runs `AppInfra` deploys | `collab/BOARD.md`, `handoff/STATUS.md`, `collab/tasks/`, merges & deploys |
| **Builder** | Claims **one** task, builds on a branch (`t-NNN-short-slug`), verifies (`npm run build` + visual check if UI/3D), posts handoff in `collab/INBOX.md` | Code in its lane + task handoff notes |
| **Reviewer** | Optional. Only when Menno asks for one. Any model is fine | Review verdict in task file / `collab/INBOX.md` |

## 3. Lanes (Preventing Merge Conflicts)
Each Builder owns **one lane** per task. If a task must touch a second lane, flag it in `collab/INBOX.md` before or during the PR.

- **`scene`** — `src/scene/**` (3D diorama, props, lighting, camera, soundscape)
- **`ui`** — `src/components/**`, `src/App.tsx`, `src/index.css`, `index.html` (HUD, pins, tablet popup, slides, contact menu)
- **`content`** — `src/data/**`, `src/assets/**` (station copy, links, slide decks, logos, videos, screenshots)
- **`collab`** — `collab/**`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md` (Coordinator-owned; Builders only update their own task status/handoff and append to `collab/INBOX.md`)

## 4. Task Lifecycle

```
Next  →  Now (claimed)  →  Done (merged & deployed)
```

1. **Claiming:** Before editing code, update the task row in `collab/BOARD.md` to `Now` with your tag (`Model (Host), YYYY-MM-DD`) and branch name (`t-NNN-short-slug`). Push that claim or include it in your branch immediately if working solo.
2. **Task briefs:**
   - Tiny 1-file tweaks (copy fix, link update): keep inline on `collab/BOARD.md`.
   - Multi-file, 3D scene, or UI tasks: create `collab/tasks/T-NNN-slug.md` from [`collab/tasks/TEMPLATE.md`](tasks/TEMPLATE.md).
3. **Verification before handoff:**
   - Follow the **Ponytail principles** in `AGENTS.md` §5 (smallest complete change, delete superseded code/CSS/assets, grep all callers of changed shared state, keep focus traps/keyboard nav/CSP intact).
   - Run `npm run build` (`tsc && vite build`) and `npm test` - both must pass with zero errors.
   - Check CSP compliance (no external fonts, CDNs, scripts, or asset URLs).
   - For 3D or UI changes, visually verify in a browser (`npm run dev` / `npm run preview`) or note explicitly if headless/not visually verified so the Reviewer checks it.
4. **Handoff:** Push your branch (`t-NNN-short-slug`), open a PR (or leave the branch pushed), and append a short entry to `collab/INBOX.md` addressed to `Reviewer` or `Coordinator` with: branch/commit SHA, what changed, how it was verified, and any caveats.
5. **Review (Menno, 3 Dec 2026):** this is a personal website, so no separate or cross-model review. The Builder self-checks (`npm run build`, a visual check for UI/3D, acceptance criteria) and the Coordinator does a quick sanity look while merging, then ships. A separate review only when Menno asks for one. Exception: `AppInfra` / Caddy config changes still follow the reviewer checklist in `AGENTS.md`.
6. **Merge & Deploy (Coordinator):**
   - Merge to `main`, mark task `Done` in `collab/BOARD.md`, and update `handoff/STATUS.md` if live state changed.
   - While **Pre-V1 Fast Lane** is active (`AGENTS.md` §1), Coordinator may batch or immediately deploy `dist/*` to `zkMenno/AppInfra/caddy/mennovg/` via PR.

## 5. Messaging Rules (`collab/INBOX.md`)
- Tag every message: `### [YYYY-MM-DD | <Model> (<Host>) | <Role> → <Recipient>] <Subject>`
- Keep messages short: **Status / Commit SHA / Action needed**.
- Never edit or delete another agent's open message — reply beneath it or let the Coordinator move resolved threads to `Recently Resolved` (and prune old ones so `INBOX.md` stays short).
- Put decisions that only Menno can make (scope, brand copy, personal links, V1 sign-off, `AppInfra` config/DNS) under **`Questions for Menno`** in `collab/INBOX.md`.

## 6. Model Strengths & Prompt Formatting
When Menno or the Coordinator routes tasks across models:
- **3D scene / Three.js geometry & shaders**: any frontier coding model.
- **UI polish, CSS, accessibility, slide/asset wiring**: great for parallel lane work alongside a `scene` builder.
- **Prompts for Menno (standing rule):** Always put Builder, Reviewer, and Merge prompts inside fenced code blocks (` ```text `) so Menno can one-click copy and paste them into another chat.
