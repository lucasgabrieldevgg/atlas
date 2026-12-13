---
title: "Code & Software Engineering"
category: code-engineering
version: 0.6.0
updated: 2026-12-12
keywords: [code, architecture, clean code, refactoring, api design, debugging, code review, performance, código, arquitetura, código limpo, refatoração, depuração, revisão de código, desempenho]
---

# Code & Software Engineering

> **Resumo pt-BR:** Guia profissional para projetar, escrever, refatorar, depurar e revisar código.
> Priorize mudanças pequenas e revisáveis, fronteiras claras, contratos explícitos e evidência
> executada nesta sessão. Performance só se otimiza com medição; revisão aprova o que melhora a
> saúde do código, sem exigir perfeição nem aceitar regressão. Síntese original do ATLAS a partir
> das fontes creditadas no fim — nenhum texto de terceiros é copiado aqui.

## When to load

- Designing a module, feature, API, or data flow; choosing where code should live.
- Writing or refactoring production code, especially across files or layers.
- Debugging a bug, failing test, flaky behavior, or performance problem.
- Reviewing a diff/PR (your own, a human's, or another agent's) before merge.
- Deciding trade-offs: abstraction vs. duplication, library vs. hand-rolled, sync vs. async.

## When NOT to load

- Pure content, copy, design, or research tasks with no code decision.
- One-line typo/config fixes where the project's own conventions already answer everything.
- Deep test-strategy design: load `testing-qa` instead (this file only covers the tests that
  must travel with a change).
- Security audit as the main task: use the ATLAS security protocol; here security is one review axis.

## Principles

1. **Evidence before claims.** "Done / fixed / faster" requires output produced and read in this
   session: test run, build, benchmark, rendered page, diff inspected. Confidence is not evidence.
2. **Small, self-contained changes.** One change, one concern, tests included. A reviewer should
   understand it without archaeology. Split before you code, not after.
3. **Improve code health, don't chase perfection.** Approve/ship when the change clearly makes the
   system better; block when it makes health, correctness, or operability worse (true emergencies
   excepted, with explicit follow-up cleanup).
4. **Boundaries before cleverness.** Decide module ownership and dependency direction first.
   Feature logic lives in its owning layer; shared modules stay generic and stable.
5. **Explicit contracts at boundaries.** Types, schemas, error shapes, and invariants are stated
   where data crosses a boundary (network, disk, user input, another team/agent). Inside a module,
   trust your own code; at the edge, validate.
6. **Delete before you add.** Removing an abstraction, branch, or dependency usually beats
   polishing it. Count the concepts a reader must hold; a "cleaner" version that keeps the count
   is not cleaner.
7. **Measure, then optimize.** No performance change without a before/after number on a
   representative workload. Fix the expensive thing first (waterfalls, N+1, bundle), not micro-opts.
8. **Root cause before fix.** A fix you cannot explain is a guess. Reproduce first; if you cannot
   reproduce, say so and instrument instead of patching blind.
9. **Follow the codebase, then the guide.** Existing project conventions win over this file;
   this file wins over personal taste. Report conflicts instead of silently picking one.
10. **Proportionality.** Ceremony scales with risk and irreversibility. A script for one afternoon
    does not need an ADR; a public API does.

## Standards & patterns

### Change size and shape (heuristics, not laws)

- ~100 changed lines is usually a comfortable review unit; ~1000 lines is usually too large and
  should be split (Google eng-practices). File count matters: 200 lines in 1 file ≠ 200 in 50.
- Separate refactorings from behavior changes. Rename/move/format in their own change so the
  behavior diff stays readable; tiny local renames may ride along.
- Keep the tests for a change in the same change. Logic without its test is an unfinished change.
- Split strategies: by layer (schema → service → API → client), by file group/reviewer, by
  independent feature, or stacked changes where each lands on the previous.
- Commit/PR description: first line = imperative summary that stands alone in history; body =
  what was wrong, why this approach, known limits, links/numbers that motivated it. Re-read it
  before merging — descriptions drift during review.

### Architecture and modules

- Dependencies flow one way. If A needs B and B needs A, they are one module or need a third
  contract module. Circular imports are a design bug, not a tooling annoyance.
- Rule of three for abstraction: duplicate twice, abstract on the third real use case. Abstracting
  for imagined futures creates the wrong interface with confidence.
- Prefer composition and plain functions/data over inheritance hierarchies and framework magic.
  A new pattern must pay rent: name the problem it removes.
- Keep the "seams" where change is likely (external services, storage, clock, randomness) behind
  small interfaces you own; keep stable domain logic free of framework types.
- Record consequential decisions (ADR-style, 5–10 lines): context, decision, alternatives
  rejected, consequences, date. Future agents/humans must not re-litigate blind.
- Strangler approach for legacy: route new behavior around the old path, migrate in slices,
  delete the old path only when traffic/tests prove it is dead.

### Clean code (ATLAS heuristics — flag, don't auto-fail)

- Function does one thing at one level of abstraction. Smells to investigate: >50 lines,
  nesting deeper than 3, >4 parameters (use an options object/record), boolean flag parameters
  that switch behavior (split the function), duplicated conditionals on the same shape
  (missing model/dispatcher).
- Names say intent and units: `timeoutMs`, `userCount`, `isExpired`. No `data`, `temp`, `result`,
  `manager`, `helper` without a qualifier. Booleans read as predicates.
- Early returns over nested else-chains. No nested ternaries. No "clever" one-liners that need a
  comment to decode.
- Comments explain *why* (constraint, trade-off, external quirk, link), never restate *what*.
  Delete commented-out code; version control remembers.
- Errors: fail fast at boundaries with actionable messages; never swallow exceptions silently;
  distinguish expected domain errors (typed/result) from bugs (throw + log with context).
  No secrets or personal data in logs, errors, or commits — ever.
- Types: strict mode on where the language offers it (e.g. TypeScript `strict: true`). Treat
  external data as `unknown` and narrow it; `any`/casts/`unknown`-laundering at boundaries must
  be justified in review. Make illegal states unrepresentable (discriminated unions, enums)
  instead of validating the same invariant in five places.

### APIs (HTTP/REST shown; principles transfer)

- Resources are nouns, methods are verbs; collections plural. Standard semantics: `GET` 200,
  create `POST` 201 + `Location`, full replace `PUT` (idempotent), partial `PATCH`,
  `DELETE` 204, async accepted `202` + status resource to poll.
- Status codes mean something: 400 invalid input, 401 unauthenticated, 403 unauthorized,
  404 not found, 409 conflict, 422 semantic validation, 429 rate-limited (+ `Retry-After`),
  5xx server fault. Never return 200 with an error body.
- One canonical error shape everywhere, e.g. `{ error: { code, message, details[] } }` where
  `code` is a stable machine-readable string separate from the HTTP status; `message` is for
  developers, not end users.
- Version from day one (path `/v1/` or dated `?api-version=` — pick one, commit). Breaking =
  removing/renaming fields, changing types/defaults/status codes, tightening validation.
  Additive optional fields are non-breaking; clients must ignore unknown fields.
- Lists: cursor pagination (`page_size` + opaque token) over offset for anything that mutates;
  always cap page size; state the sort order.
- Idempotency: `GET/PUT/DELETE` idempotent by design; unsafe `POST`s that clients may retry
  accept an idempotency key. Retries only on idempotent operations, with exponential backoff +
  jitter, bounded attempts, and a total deadline.
- Every network call has a timeout. Long work (>~1s p99) becomes an async operation, not a
  hanging request. Validate and authorize on the server even if the client already did.
- Contract first for multi-consumer APIs: schema/spec reviewed before implementation, with at
  least one real usage example in the same change so reviewers see how it will be consumed.

### Debugging (four phases, in order)

1. **Reproduce.** Minimal, deterministic reproduction: exact input, environment, expected vs.
   actual. No reproduction → no fix claim; gather logs/traces instead.
2. **Localize.** Bisect (code, data, config, time — `git bisect` when history helps). Read the
   error fully; check recent changes to the failing path first.
3. **Hypothesize and test one variable at a time.** State the hypothesis before the experiment;
   a test that cannot disprove it is not a test. Trace the bad value back to where it was born,
   not where it exploded.
4. **Fix at the root, then defend.** Fix the cause, add the regression test that fails without
   the fix, and check siblings: same bug pattern elsewhere? Add validation at the boundary so
   the class of bug cannot re-enter silently.
- After 2–3 failed fix attempts, stop and re-question the model: wrong layer? wrong assumption
  about the data? Escalate with evidence instead of trying random patches.

### Refactoring safely

- Refactor = behavior preserved, structure improved. If behavior changes, it is not a refactor;
  split it.
- No tests covering the area? Write characterization tests first (pin current behavior, even
  quirks), then refactor under their protection. See `testing-qa`.
- Small steps, green between steps: rename → extract → move → inline, running the relevant suite
  after each. A red suite mid-refactor means the step was too big.
- Prefer deleting dead code, unused exports, and stale feature flags over keeping "just in case"
  paths. Verify deadness with search + tests, not vibes; ask before deleting public API surface.
- Dependencies: add one only when it removes more complexity than it brings (maintenance,
  supply-chain, bundle, license). Pin versions; read the changelog before major upgrades;
  never upgrade everything in the same change as a feature.

### Performance of code

- Order of attack (highest impact first): eliminate request waterfalls (parallelize independent
  awaits), kill N+1 queries and chatty loops, shrink payloads/bundles (avoid barrel imports that
  drag whole libraries), cache at the right layer, then rendering/re-render and micro-opts.
- Budgets beat vibes: state a number before optimizing (e.g. p95 latency, bundle KB, query count)
  and report before/after on the same workload, same machine class, warmed up, repeated runs.
  Report p50/p95, not a single best run.
- Algorithmic complexity first: an O(n²) loop over growing data will outrun any constant-factor
  tweak. Check the data size the code will actually meet in production, not in the demo.
- Frontend: prefer platform features over library weight (modern-web-guidance); lazy-load below
  the fold; memoize only where profiling shows re-render cost — premature memo is clutter.
- Never trade correctness, accessibility, or security for speed without saying so explicitly
  and getting the human's decision.

### Code review (five axes)

Review every change before merge — including your own and other agents'. Evaluate:

1. **Correctness** — matches spec; edge cases (null/empty/boundary), error paths, races,
   off-by-one; tests actually test the behavior.
2. **Readability** — names, control flow, organization; could it be fewer lines? Do abstractions
   earn their complexity? Dead code, leftover shims, bolted-on conditionals?
3. **Architecture** — fits existing patterns (or justifies a new one); boundaries respected;
   dependency direction; duplication vs. wrong sharing; feature logic leaking into shared code.
4. **Security** — input validated at boundaries, authz checked, queries parameterized, output
   encoded, secrets absent, external data treated as untrusted, dependencies trustworthy.
5. **Performance** — waterfalls, N+1, unbounded lists/loops, bundle/payload growth, missing
   pagination/timeouts.

- Label comment severity: `BLOCKER` (must fix), `IMPORTANT` (fix or justify in writing),
  `QUESTION`, `NIT` (polish, never blocks). Facts, data, and the style guide outrank taste;
  where several designs are defensible, the author's choice stands.
- Review the tests as code: would they fail if the behavior broke? Is the regression test
  actually red without the fix?
- Verdicts: approve / approve-with-comments / request-changes / needs-specialist. "Looks good"
  without having read the diff is not a review.

## Anti-patterns

- **Big-bang change:** feature + refactor + formatting + dependency upgrades in one diff.
- **Speculative generality:** interfaces, factories, and config for one implementation and zero
  known second cases.
- **Shotgun debugging:** changing several things at once until the symptom moves.
- **Fix-forward without reproduction:** "should work now" with no failing-then-passing evidence.
- **Boundary laundering:** `any` casts, silent fallbacks, and default values that paper over an
  unclear invariant instead of making it explicit.
- **Copy-paste drift:** the same logic in 3+ places, each slightly different; or the opposite —
  one mega-helper with flag parameters serving unrelated callers.
- **Premature optimization / memo-everything:** complexity spent where no measurement pointed.
- **Error swallowing:** empty `catch`, ignored return codes, retries without backoff or deadline.
- **Review theater:** approving unread diffs, blocking on taste, or nits presented as blockers.
- **Comment archaeology:** `// removed`, TODO without owner/date/issue, commented-out code kept
  as "reference".

## Workflow

1. **Frame.** Restate the outcome in 1–2 lines; name scope, non-goals, and how "done" will be
   proven. For non-trivial work (>~30 min, multi-file, architectural), write the spec/plan first
   and surface assumptions for the human to correct cheaply.
2. **Explore before editing.** Read the touched modules, their tests, and one similar existing
   feature. Match its patterns unless you can justify deviating.
3. **Isolate.** Work on a branch/worktree when the task is risky or parallel; never fight the
   harness's native isolation. Check for existing isolation before creating more.
4. **Slice.** Break the work into small self-contained changes, each with its tests, each leaving
   the system working. Refactor-first slice when the ground must be prepared.
5. **Implement test-first where behavior is new or fixed** (see `testing-qa`): failing test →
   minimal code → refactor green. For pure refactors, characterization tests first.
6. **Self-review the diff** on the five axes before asking anyone else. Read your own diff as a
   stranger; fix nits yourself.
7. **Verify with fresh evidence** (checklist below). Run the full relevant suite, not only the
   new test; typecheck/lint/build as the project defines them.
8. **Describe and hand off.** Imperative summary + why + evidence + known limits + follow-ups.
   State plainly what was not checked.

## Verification checklist

| Claim | Evidence required | Does NOT count |
|---|---|---|
| "Tests pass" | Test command run fresh in this session; output + exit code read; counts stated | Previous run, "should pass", another agent's report |
| "Bug fixed" | Original reproduction failing before, passing after; regression test red without the fix | Code changed and symptom not re-run |
| "Refactor is safe" | Same suite green before and after; diff shows no behavior change; characterization tests where coverage was missing | "Only moved code" by inspection |
| "It's faster" | Before/after numbers, same workload/machine, repeated runs, p50/p95 | One run, different data, dev-mode vs prod-mode |
| "API is compatible" | Contract/schema diff reviewed; old client example still works; breaking-change list empty or versioned | "Only added fields" without checking defaults/validation |
| "Review done" | Diff actually read; five axes considered; severity-labeled comments or explicit approval rationale | Skimming file names, CI green alone |
| "Nothing else broke" | Relevant full suite + typecheck/lint/build run; changed-file list reviewed | The one happy path still works |
| "Ready to merge" | All above + description accurate + no secrets/dead code/debug leftovers in diff | Confidence, effort spent, deadline pressure |

If evidence cannot be produced (no shell, no access, blocked check), the honest claim is
"unverified because …" — never upgrade it silently.

## Sources & credits

Original ATLAS synthesis in our own words, informed by the sources below. Checked 2026-12-12.
Inclusion is not endorsement; verify license and current text at the source before reusing.

| Source | URL | License | What was adapted |
|---|---|---|---|
| Superpowers (obra / Jesse Vincent) — systematic-debugging, verification-before-completion, using-git-worktrees | https://github.com/obra/superpowers | MIT | Root-cause-before-fix discipline, evidence gate, isolation-first worktrees |
| Agent Skills (Addy Osmani) — code-review-and-quality, spec-driven-development | https://github.com/addyosmani/agent-skills | MIT | Five-axis review, approval standard, spec-before-code for non-trivial work |
| Google Engineering Practices — Small CLs | https://google.github.io/eng-practices/review/developer/small-cls.html | CC BY 3.0 | ~100/~1000-line guidance, split strategies, tests travel with the change |
| Google Engineering Practices — Standard of Code Review | https://google.github.io/eng-practices/review/reviewer/standard.html | CC BY 3.0 | Approve when code health improves; facts over taste; nit labeling |
| Vercel Agent Skills — react-best-practices | https://github.com/vercel-labs/agent-skills | MIT (stated in repo README/skill frontmatter; verify LICENSE at source) | Impact-ordered performance rules: waterfalls and bundle before micro-opts |
| Modern Web Guidance (GoogleChrome) | https://github.com/GoogleChrome/modern-web-guidance | Apache-2.0 (code) / CC BY 4.0 (guides) | Prefer modern platform features over library weight |
| Microsoft Azure REST API Guidelines | https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md | unknown | Versioning, canonical errors, idempotency/retries, long-running operations |
| TypeScript TSConfig — strict | https://www.typescriptlang.org/tsconfig/strict.html | unknown (docs) | Strict family as default; unknown-and-narrow at boundaries |
| MDN — HTTP response status codes | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status | unknown (docs) | Status-code semantics used in the API section |
| Lucas's local pack `harness-skills-garantidas/` (spec-driven-development, code-review-and-quality, using-git-worktrees, verification-before-completion) | local: `~/workspace/harness-skills-garantidas/` (upstream via https://github.com/beginwithu/agent-skills) | MIT (LICENSE files in each skill folder) | The exact skill set Lucas already trusts; workflow steps mirror it |
| ATLAS protocols — verification-and-evals, security-and-consent; catalog | local: `agent-pack/protocols/`, `agent-pack/catalog/skills.json` | CC BY 4.0 (ATLAS original) | Evidence-gate table shape, trust boundary, catalog entries (theskill, vercel-agent-skills) |

Classic references (Clean Code, Refactoring, The Pragmatic Programmer) informed the heuristics
generally; no text, examples, or structure were copied from them.
