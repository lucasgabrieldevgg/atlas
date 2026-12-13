# ATLAS Compatibility Matrix

Dated claims only. A host leaves `DEMO` when a reproducible test is recorded
here: host version, OS, date, entry surface used, and what was observed.
Until then, "should work" is a hypothesis, not support.

Last updated: **2026-12-12** · Pack: **0.5.0**

| Host | Entry surface | Skills | Local MCP (stdio) | Status |
|---|---|---|---|---|
| Claude Code | `CLAUDE.md` → `@AGENTS.md` | copy folder to project skills dir | via `mcp-config` output | DEMO — not tested |
| Codex | `AGENTS.md` native | `.agents/skills/` convention | via `mcp-config` output | DEMO — not tested |
| Gemini CLI | `GEMINI.md` pointer | copy folder | via `mcp-config` output | DEMO — not tested |
| Cursor | `AGENTS.md` | copy folder | `mcpServers` JSON | DEMO — not tested |
| Copilot | `.github/muse-instructions.md` pointer + `AGENTS.md` | varies by surface | varies | DEMO — not tested |
| Custom harness | `AGENTS.md` + JSON data files / CLI `--json` | read `SKILL.md` files | optional | DEMO — contract documented in `BOOTSTRAP.md`, not tested |
| Web agent (no shell) | copy-paste phrase / `llms.txt` fetch | fetched `SKILL.md` text | cannot reach local stdio | DEMO — entry designed for it, not tested |
| Chat-only / weak model | pasted minimal block (`BOOTSTRAP.md`) | pasted skill text | no | DEMO — not tested |

## Recording a test (how a row stops being DEMO)

Append a row below; do not edit history.

| Date | Host + version | OS | Pack | Surface | Observed |
|---|---|---|---|---|---|
| — | — | — | — | — | no tests recorded yet |

## Notes

- Entry-file conventions (which file each host loads) change between host
  versions; re-check the host's own docs at point of use.
- The MCP server is local stdio, read-only, core methods only. No remote
  endpoint exists; web agents cannot reach your machine through it.
