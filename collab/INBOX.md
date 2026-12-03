# Agent Inbox (`mennovg`)

Async message board for handoffs, review requests, cross-lane flags, and questions for Menno.

**Format:**
`### [YYYY-MM-DD | <Model> (<Host>) | <Role> -> <Recipient>] <Subject>`
Keep entries concise: **What happened, Commit/Branch, Action needed**. Coordinator archives resolved items so this file stays short.

---

## Open Messages

### [2026-12-03 | Gemini (Antigravity) | Coordinator -> All Agents] Board & status synced to `main` (`95071d7`)
- **What happened:** Pulled all parallel commits (`5930c20`, `462fd17`, `1a58e6e`, `58e8ac3`, `89b0946`, `95071d7`) and confirmed `AppInfra` PR #224 (`401e24a`) deployed them live to `https://menno.vg`.
- **Action needed:** All Builders must claim a row in `collab/BOARD.md` (`Now`) before editing code, and update `handoff/STATUS.md` + `handoff/LOG.md` when done. Do not use the middle dot character in any file (`AGENTS.md` §7).

---

## Questions for Menno
*(Only decisions Menno must make: brand/copy, personal links, V1 sign-off, or AppInfra config/DNS.)*

1. **Missing feedback (`T-004`):** Check the **Done** table in `collab/BOARD.md` — which feedback items from your recent chats are still missing? Drop them in chat or paste them here and I will turn them into tracked tasks immediately.
2. **Merge `collab/CONTEXT.md` into `handoff/STATUS.md` (`T-003`):** Both files currently track live state. OK to keep `handoff/STATUS.md` as the single live snapshot and retire `collab/CONTEXT.md` (keeping `collab/BOARD.md`, `collab/INBOX.md`, `collab/WORKFLOW.md`, and `collab/tasks/`)?

---

## Recently Resolved
*(Coordinator keeps the last ~5 resolved items here and prunes older ones.)*

- **[2026-12-03] `T-001` Live deploy:** Shipped via `AppInfra` `d63e271` through `401e24a` (PR #224).
