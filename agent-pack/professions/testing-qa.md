---
title: "Testing & QA"
category: testing-qa
version: 0.6.0
updated: 2026-12-13
keywords: [testing, qa, unit tests, integration tests, e2e, tdd, regression, verification, flaky tests, testes, qualidade, testes unitários, integração, regressão, verificação]
---

# Testing & QA

> **Resumo pt-BR:** Guia profissional para testar software com evidência: pirâmide de testes como
> heurística (não cota), TDD quando comportamento muda, testes que nomeiam a quebra que pegam,
> E2E isolado e sem sleeps, e regressão provada com red→green. Cobertura é sinal, não meta;
> teste que nunca falha não prova nada. Síntese original do ATLAS a partir das fontes creditadas
> no fim — nenhum texto de terceiros é copiado aqui.

## When to load

- Writing or fixing tests at any level: unit, integration, contract, E2E, visual, accessibility.
- Implementing a feature or bug fix test-first (TDD), or adding a regression test.
- Designing a test strategy for a project/feature, or auditing an existing suite.
- Triaging flaky, slow, or brittle tests; deciding what to delete, quarantine, or push down a level.
- Verifying a deliverable before claiming done/fixed/passing (with `code-engineering`).

## When NOT to load

- Pure code design/refactor decisions with no test question: load `code-engineering`.
- Load/stress/soak testing as the main task (capacity engineering), penetration testing
  (security), or usability research — this file only flags where they plug in.
- One-off manual exploration with no intention to keep evidence: still write down what you
  checked, but you don't need the full ceremony.

## Principles

1. **A test exists to catch a specific break.** Before writing the body, name the production
   change that should make it fail. If you can't name one, redesign around observable behavior.
2. **Watch it fail.** A test never seen red proves nothing — it may assert nothing, test a mock,
   or pass for the wrong reason. Red first, for the right reason, then green.
3. **Test behavior, not implementation.** Assert what consumers/users observe (outputs, side
   effects, rendered UI), not private structure, exact wording, or source text.
4. **Lowest level that can catch the bug.** Push tests down the pyramid; duplicate coverage at a
   higher level only for what the lower level cannot see (wiring, real I/O, real browser).
5. **Deterministic or it doesn't gate.** Same code + same test = same result, any order, any
   worker, any machine. Flakiness is a bug in the test or the product — never "just re-run CI".
6. **Evidence before claims.** "Passing" means the command ran fresh in this session and the
   output was read. Screenshots, old runs, and agent reports are not test evidence.
7. **Coverage is a signal, not a goal.** 100% lines with mirror assertions catches nothing;
   uncovered critical paths matter more than the percentage. Use coverage to find blind spots.
8. **Tests are code.** Same review, naming, and refactoring standards as production code.
   A brittle suite that everyone ignores is worse than a smaller suite everyone trusts.
9. **Only test what you control.** Third-party services, live websites, and the framework itself
   are their maintainers' tests. Stub at your boundary; contract-test the seam you depend on.
10. **Proportionality.** Risk decides depth: money, auth, data loss, and public APIs get the
    full treatment; a throwaway prototype gets a smoke check and an honest label.
11. **The owner's complaint is a reproduction step, not an opinion to rebut.** When the
    owner reports "it doesn't work / it stopped / it's wrong", first turn their exact
    words into reproduction steps and run them on the real thing (their data, their
    device state if reachable) *before* explaining, theorizing or answering from code
    reading. If you cannot reproduce it, report what you ran, what differed from their
    setup, and ask for the one missing detail — never close with "works here".

## Standards & patterns

### The pyramid (heuristic, not quota)

- Many small fast **unit** tests (milliseconds, no network/disk/clock), some **integration**
  tests (real DB/API/filesystem at one seam at a time, ~100ms–seconds), very few **E2E** tests
  (whole system as a user, seconds+). Shape follows cost: higher = slower, brittler, pricier.
- Two rules of thumb: (1) if a high-level test catches a bug no low-level test caught, add the
  low-level test; (2) push every test as far down as it can go without losing its meaning.
- Anti-shape: the ice-cream cone (mostly E2E, few unit) — slow feedback, cascading failures,
  bugs localized to "somewhere in the app".
- Legitimate deviations: thin orchestration over SaaS APIs (integration-heavy), UI-heavy apps
  with little logic (component/integration-heavy), fast reliable E2E infra. Justify the shape;
  don't worship it. Ratios like 70/20/10 are conversation starters, never targets.

### TDD cycle (features and bug fixes)

1. **RED** — write one minimal test for the next behavior; run it; confirm it fails *because the
   behavior is missing*, not because of a typo, import error, or wrong fixture.
2. **GREEN** — write the smallest production change that passes. No speculative extras.
3. **REFACTOR** — clean up under green; re-run after each step. Then repeat with the next behavior.
- Code written before its test: don't "adapt" it into compliance — the test must be able to
  fail against real code. Exceptions need the human's explicit call: throwaway prototypes,
  generated code, pure config.
- Bug fix = regression test first: reproduce the bug as a failing test, fix, watch it pass,
  and verify red again by reverting the fix locally (red→green proof) before claiming done.

### Writing a good test

- Name = behavior + condition + expectation: `retries failed fetch 3 times then surfaces error`,
  not `testRetry2`. A failing name should tell the debugger what broke.
- Structure: Arrange / Act / Assert, one behavior per test, assertions about that behavior.
  Table-driven cases with literal expected values for boundary families.
- Expectations derived independently: literals and hand-checked fixtures. Never compute the
  expected value with the code under test or its helpers (mirror assertion — always true).
- No change detectors: asserting a constant's value, exact message text, or private layout
  fires on redesign and sleeps through bugs. Assert the behavior that depends on the decision.
- Cover the edges that break in production: empty, null/missing, zero, negative, max/boundary,
  duplicate, out-of-order, concurrent, malformed input, timeout, partial failure.
- Fast and isolated: unit tests target <100ms each and a full unit suite that developers will
  actually run (aim: under ~1–2 min locally; shard/parallelize before tolerating slow). No
  shared mutable state, no order dependence, no leftover files/rows.
- Determinism kit: inject clock, randomness (seeded), IDs, and network. Freeze time instead of
  sleeping; never assert on wall-clock durations in gating tests.

### Test doubles (mock / stub / fake / spy)

- Prefer real collaborators when they are fast and side-effect-free (sociable unit tests);
  double only what is slow, external, nondeterministic, or dangerous (payments, email, third APIs).
- Mock at the right level: the slow/external operation, not the component whose behavior you are
  asserting. Asserting the mock was called/rendered proves the mock exists, nothing more.
- Doubles must be specific and complete: assert arguments/count/order when they are the contract;
  mirror the real data structure fully (all documented fields), with a distinct fixture per
  branch (success / error / malformed) so the wrong branch can't satisfy the test.
- Fakes (in-memory DB, fake HTTP server in-process) beat deep mock chains: they keep behavior
  real while staying fast. If mocking needs >2–3 collaborators, the design seam is wrong —
  fix the design, not the test.
- Verify doubles against reality periodically: contract tests or one integration test per seam
  so a drifting stub can't hide a breaking API change.

### Integration and contract tests

- One seam at a time: your code + real database, or handler + real serialization, or client +
  fake provider. Everything else doubled. This localizes failures to the seam.
- Test what unit tests cannot: SQL/migrations actually apply, queries return the right shape,
  serialization round-trips, auth middleware really rejects, file/queue formats match.
- Ephemeral real dependencies (testcontainers-style) over shared staging: each run gets a clean
  instance; migrations run from zero in CI so "works on my migrated DB" can't hide breakage.
- Consumer-driven contracts when two teams/services evolve independently: the consumer's
  expectations run against the provider in the provider's CI. Breaking change = red build
  before deploy, not a 3 a.m. page.

### E2E and browser tests

- Few, precious, user-shaped: critical journeys only (signup, checkout, core task). Everything
  else belongs lower. Test user-visible behavior, not CSS classes or component state.
- Locate like a user: role + accessible name first, then label, text, placeholder; `data-testid`
  only when no stable user-facing handle exists. Avoid XPath and long CSS chains.
- Web-first assertions that auto-wait/retry (`expect(locator).toBeVisible()`), never fixed
  sleeps (`waitForTimeout`) and never one-shot checks (`isVisible()` then assert). Lint for
  missing `await` (floating promises) — a top flake source.
- Isolation: fresh context/storage/cookies per test, data each test owns (seed via API, not UI;
  clean up or use unique tenants), login once via saved storage state instead of UI login per test.
- Mock what you don't control (third-party widgets, analytics, payment sandboxes that flake);
  never gate on live external sites.
- Evidence on failure: trace/screenshot/video/console captured in CI (trace on first retry is a
  good default), HTML report uploaded as artifact, global timeout set so a hang still reports.
- Run the matrix that matters (Chromium/Firefox/WebKit, key viewports) on the critical set;
  shard for speed instead of deleting coverage. `forbidOnly` in CI so a stray `.only` can't
  silently shrink the suite.

### Snapshots, property, and other techniques

- Snapshots: only for stable, reviewable output (serialized config, small DOM/ARIA trees).
  A snapshot nobody reads is a change detector. Review every snapshot diff; never bulk-update
  (`-u`) to make CI green without reading what changed.
- Property-based tests for pure logic with invariants (parsers, money math, sorting, codecs):
  state the invariant, let the framework hunt counterexamples, shrink failures into regression cases.
- Fuzz/robustness at input boundaries: parsers and decoders must never crash on hostile bytes.
- Mutation testing (optional, periodic): if mutants survive everywhere, assertions are weak —
  a better quality signal than line coverage for critical modules.
- Accessibility checks: automated scans catch a subset (labels, contrast, roles); keyboard path
  and screen-reader sanity still need human/agent traversal. Report scope honestly.
- Performance tests are separate from correctness gates: budgets + repeated runs + p50/p95,
  on representative data; a single timing assertion in unit CI is a flake factory.

### Flaky tests: policy

- A flake is a defect with an owner and a deadline, not weather. Quarantine = removed from the
  gate + tracked issue + expiry date (e.g. fix or delete within 2 weeks); silent retries that
  hide flakes are forbidden unless the retry itself is reported and counted.
- Usual causes, in order: fixed sleeps/races, shared state/order dependence, wall-clock/timezone,
  network/third parties, animation timing, resource contention in CI. Fix the cause; raising
  timeouts is the last resort, with evidence.
- Track flake rate per test in CI. A suite people re-run until green trains everyone to ignore red.

### QA beyond automation

- Exploratory testing with a charter (mission, areas, timebox ~30–60 min) finds what scripted
  tests can't imagine. Record findings as bugs or new automated tests, not as vibes.
- Long-loop apps (poller, watcher, reminder, sync): walk one complete real cycle with
  the real data source before claiming done — fixtures only prove the author's model
  (protocol: `protocols/verification-and-evals.md`, "Walk one real cycle").
- Bug report that gets fixed fast: title = symptom + context; steps to reproduce (minimal);
  expected vs. actual; environment/version; evidence (log, trace, screenshot, failing test);
  severity/impact; regression? (when did it last work — bisect if known).
- Regression pass before release: critical journeys + areas touched by the change + previously
  fixed bugs in those areas. Automate the repeatable part; keep the checklist short and current.
- Test data: fictional, minimal, no real personal data or secrets in fixtures, ever. Factories/
  builders over giant shared fixtures; each test states only the fields it cares about.

### CI gates (minimum professional set)

- On every change: typecheck/lint, unit + integration suite, build. On merge/nightly: E2E
  critical set, broader matrix, slower checks. Fail fast: cheapest disproving check first.
- Deterministic installs (lockfile, `npm ci`-style), pinned tool/browser versions, artifacts
  (reports/traces) retained on failure, global timeouts, no `.only`, no skipped-without-issue.
- A red gate blocks merge; overriding requires a named human decision recorded in the PR —
  never an agent quietly weakening a test to get green. Deleting/weakening a test needs the
  same justification as deleting production code.

## Anti-patterns

- **Mirror assertions / change detectors:** expected value computed by the code under test;
  asserting constants, exact strings, or source text.
- **Mock theater:** asserting mocks were called/rendered while real behavior goes untested;
  mocking the thing under test.
- **Ice-cream cone:** hundreds of E2E, handful of unit; every failure is a mystery novel.
- **Sleep-based synchronization:** `sleep(2000)` instead of waiting for a condition.
- **Shared-state suites:** tests that pass only in order, only together, or only on one machine.
- **Coverage chasing:** trivial tests for getters/constants to raise a percentage.
- **Snapshot rubber-stamp:** bulk-updating snapshots unread to force green.
- **Retry-until-green CI:** flakes hidden by re-runs; red loses meaning.
- **Testing the framework/third party:** asserting the router routes, the live site is up.
- **Weakening tests to pass:** loosening assertions, deleting cases, or adding `.skip` as the fix.
- **Happy-path-only:** no error, empty, boundary, or malformed cases where production will find them.

## Workflow

1. **Frame the risk.** What behavior, for whom, what breaks if it's wrong? Pick the lowest test
   level(s) that can catch those breaks; state what will deliberately not be tested and why.
2. **Reproduce / specify.** Bug: failing regression test first. Feature: first failing test for
   the smallest slice of behavior. Confirm red for the right reason.
3. **Implement to green** with the smallest change (see `code-engineering` for the code side).
4. **Refactor under green**, tests included — rename, extract builders, delete duplication that
   hides intent. Re-run after each step.
5. **Broaden deliberately:** edge cases, error paths, one integration test per new seam, E2E only
   if a critical journey changed. Push anything duplicated at a high level back down.
6. **Run the full relevant suite fresh** (not only new tests), plus typecheck/lint/build.
   Check order-independence for new tests (run alone, run shuffled/reversed if supported).
7. **Review tests as code:** each names its break, expectations independent, doubles specific,
   no sleeps/shared state, failure message would help a stranger.
8. **Report with evidence:** command, counts (pass/fail/skip), duration, what was not run and
   why, known flakes/quarantines with owners and expiry.

## Verification checklist

| Claim | Evidence required | Does NOT count |
|---|---|---|
| "Tests pass" | Fresh run in this session; command + output + exit code + counts read | Old run, "should pass", subagent/CI badge alone |
| "Regression test works" | Red without the fix, green with it (both observed) | Test passes once, after the fix only |
| "Bug is fixed" | Original reproduction now passes + regression test in suite + siblings checked | Symptom not re-run; fix by inspection |
| "Owner's complaint addressed" | Owner's exact steps reproduced first, then re-run after fix on real data/state | Explanation from code reading; "works on my fixture" |
| "Loop app works" | One full real cycle observed end to end with the real data source | Unit tests + author fixture only |
| "Coverage is good" | Report inspected; critical paths/branches covered; blind spots named | A percentage with no look at what is uncovered |
| "E2E proves the flow" | Real browser run, user-visible assertions, trace/report available on failure | Screenshot alone; DOM/class assertions; mocked-away core |
| "Not flaky" | Repeated runs (e.g. 10×) and/or CI history with flake rate; isolated data/state | Passed twice; retries hiding failures |
| "Suite is fast enough" | Timed full run, per-level breakdown, slowest tests named | One file's runtime; developer-machine-only timing |
| "Nothing else broke" | Full relevant suite + typecheck/lint/build green in this session | Only the new test ran |
| "Accessible" | Automated scan scope stated + keyboard path traversed | Scan presented as full compliance |

If evidence cannot be produced (no shell/browser/access), say "unverified because …" and name
the exact check the human or a later run must perform. Never upgrade silently.

## Sources & credits

Original ATLAS synthesis in our own words, informed by the sources below. Checked 2026-12-12.
Inclusion is not endorsement; verify license and current text at the source before reusing.

| Source | URL | License | What was adapted |
|---|---|---|---|
| Superpowers (obra / Jesse Vincent) — test-driven-development (+ writing-good-tests), verification-before-completion | https://github.com/obra/superpowers | MIT | Red→green→refactor discipline, name-the-break, exercise-the-real-thing, evidence gate |
| Agent Skills (Addy Osmani) — code-review-and-quality | https://github.com/addyosmani/agent-skills | MIT | Reviewing tests as code; five-axis review applied to suites |
| Anthropic Skills — webapp-testing | https://github.com/anthropics/skills/tree/main/skills/webapp-testing | Apache-2.0 (per-skill LICENSE.txt; repo licensing is mixed — check the folder) | Drive a real browser, inspect rendered state/console before asserting |
| Ham Vocke — The Practical Test Pyramid (martinfowler.com) | https://www.martinfowler.com/articles/practical-test-pyramid.html | unknown | Pyramid shape, push-tests-down and add-lower-level rules, narrow integration tests |
| Martin Fowler — Test Pyramid (bliki) | https://www.martinfowler.com/bliki/TestPyramid.html | unknown | Broad-stack tests as second line of defense; cost/brittleness rationale |
| Playwright docs — Continuous Integration | https://playwright.dev/docs/ci | unknown (docs) | CI workers/timeouts, artifacts, sharding, fail-fast with --only-changed |
| Google Engineering Practices — Small CLs | https://google.github.io/eng-practices/review/developer/small-cls.html | CC BY 3.0 | Tests travel in the same change as the logic |
| Lucas's local pack `harness-skills-garantidas/` (test-driven-development, verification-before-completion) | local: `~/workspace/harness-skills-garantidas/` (upstream via https://github.com/beginwithu/agent-skills) | MIT (LICENSE files in each skill folder) | The exact TDD/verification skills Lucas already trusts |
| ATLAS protocol — verification-and-evals; catalog | local: `agent-pack/protocols/verification-and-evals.md`, `agent-pack/catalog/skills.json` | CC BY 4.0 (ATLAS original) | Claim→evidence table shape; verification-gate and theskill catalog entries |

Classic references (xUnit Test Patterns, Growing Object-Oriented Software Guided by Tests,
Working Effectively with Legacy Code) informed the heuristics generally; no text, examples,
or structure were copied from them.
