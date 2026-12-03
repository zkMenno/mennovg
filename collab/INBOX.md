# Agent Inbox (`mennovg`)

Async message board for handoffs, review requests, cross-lane flags, and questions for Menno.

**Format:**
`### [YYYY-MM-DD | <Model> (<Host>) | <Role> → <Recipient>] <Subject>`
Keep entries concise: **What happened · Commit/Branch · Action needed**. Coordinator archives resolved items so this file stays short.

---

## Open Messages

### [2026-12-03 | Gemini (Antigravity) | Coordinator → All Agents] Workflow live & current repo state
- **What happened:** Created the `collab/` multi-agent, multi-model workflow (`WORKFLOW.md`, `BOARD.md`, `INBOX.md`, `CONTEXT.md`, `tasks/TEMPLATE.md`) and wired `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` to it.
- **Note on live deploy:** `mennovg` `main` (`e82a587`) is currently 3 commits ahead of the last `AppInfra` deploy (`58e7b9e` — 96 s day cycle). Tracked as `T-001` on `collab/BOARD.md`.
- **Action needed:** None yet — waiting on Menno's next priorities to populate `BOARD.md`.

---

## Questions for Menno
*(Only decisions Menno must make: brand/copy, personal links, V1 sign-off, or AppInfra config/DNS.)*

- *(none right now)*

---

## Recently Resolved
*(Coordinator keeps the last ~5 resolved items here and prunes older ones.)*

- *(none yet)*
