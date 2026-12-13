> **ARCHIVE — historical document, not current rules.** The canonical entry is `AGENTS.md`; version history is `CHANGELOG.md`. Kept for provenance.

# Purpose audit — does the site deliver what it promises?

Run on 2026-12-06 against the redesigned site. Every claim below was checked
against the code or a real browser session, not against the copy.

Method: read every promise the page makes, then try to falsify it. Where a
claim could not be tested here, it is marked **UNVERIFIED** rather than
assumed.

---

## The page's central promises

| # | Promise (as written on the page) | Test | Result |
|---|---|---|---|
| 1 | "The search is real" — runs the pack's ranked search | Typed `skill discovery` in WebKit (local) and `security consent` (production) | **PASS** — 6 and 3 results respectively, same ordering as `atlas.py`, both local and on the live domain |
| 2 | "Searching 33 indexed notes" | Compared to `knowledge-index.json` | **PASS** — count now generated from the pack; a build with 20 entries printed 20 |
| 3 | "works offline, sends nothing anywhere" | Loaded from `file://` with no server; inspected the script | **PASS** — index is embedded, no `fetch`, no `XMLHttpRequest` |
| 4 | "no account, no API key, no telemetry" | Grep for network calls and analytics | **PASS** — zero outbound requests in the page |
| 5 | "33 knowledge notes · 10 catalog entries · 29 sources" | Read the pack | **PASS** — matches `knowledge-index.json` and `catalog/skills.json` |
| 6 | "the pack runs where the agent runs" | Extracted the zip to a temp dir and ran the CLI | **PASS** — `verify` PASS, `search` works, even with no index |
| 7 | "Every command accepts `--json`" | Ran all 8 commands with `--json` | **PASS** — covered by `scripts/test_runtime.py` |
| 8 | "unverified license is labelled as such" | Rendered the `motion` card | **PASS** — amber warning border and "License not verified" text |
| 9 | "no accuracy percentage because no study supports one" | Grepped for percentage claims | **PASS** — the claims check in `check_site.py` enforces this |
| 10 | "DEMO until tested end-to-end" | Read the platform section | **PASS** — every entry carries DEMO |

---

## Where the site previously failed its own purpose

This is the substance of the redesign, not cosmetic.

### 10.1 The value was described but never demonstrated

The old page said ATLAS "helps the agent find knowledge and verify work", then
offered a static block of terminal text. A visitor had to download a zip and
install Python before seeing anything work.

**Now:** the hero is followed by a live search box that runs the pack's real
ranking over the embedded index. The value is checkable in ten seconds, before
any download.

### 10.2 The site claimed "read-only" but never showed it

The claim was a sentence. Now the spec panel lists `network calls: 0` and
`writes to disk: none`, and the search demo is the proof: it works from
`file://` with the network disconnected.

### 10.3 Numbers were typed by hand

`33`, `10`, `29` appeared in the hero, stats, spec panel and demo subtitle.
Any pack edit would silently make the page lie.

**Now:** `scripts/build_site.py` fills `{{COUNT_*}}` tokens from the pack. A
deliberate test with a 20-entry index printed `20` on the page.

### 10.4 The page was a dark-only design

`color-scheme` was absent, so native scrollbars and form controls stayed light
on a dark page, and there was no light theme at all despite a "paper" aesthetic
being the natural fit.

**Now:** light and dark are both first-class, driven by `prefers-color-scheme`,
with `<meta name="color-scheme">` to prevent the flash before CSS loads.

---

## What is still honestly unverified

These are limits of this environment, and the page does not claim otherwise.

- **No Chromium or Firefox.** Every rendering check ran in WebKitGTK. Layout
  differences in other engines are untested.
- **No screen reader.** NVDA, VoiceOver and Orca were not run. The DOM is
  marked up correctly as far as static checks and WebKit can determine, which
  is not the same as an assistive-technology test.
- **No real MCP client.** The stdio server was exercised over pipes, not from
  Cursor, Claude Desktop or Codex.
- **No evaluation of agent behaviour.** `agent-pack/evals/manager-cases.json`
  is a specification. `scripts/run_evals.py` validates a recording of it and
  never calls a model, so nothing here measures whether ATLAS improves an
  agent's output.

---

## Note on the verification itself

The production check initially reported zero results. That was a false
negative in my harness: it read the DOM while the page was still settling, so
the debounced handler had not run yet. Re-run with a settled page, production
returns the same 3 hits for `security consent` as the local file.

Worth recording because the opposite mistake — reporting a pass from a test
that never exercised the feature — is the failure mode this whole audit
exists to prevent.

---

## Verdict

The page now does what it says: the search is live, the numbers are generated,
the read-only claim is demonstrable, and the limits are stated where a reader
will actually see them. The remaining gaps are environmental (other browsers,
assistive tech), and they are named in the copy and in this file rather than
quietly omitted.
