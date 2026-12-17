# Verification and Evaluation

## Verification is part of the task

Define how to know the deliverable works before declaring it complete. Use objective checks where possible and human judgment for aspects that are inherently subjective. A plausible explanation is not evidence that code ran or a claim was verified.

## The evidence gate (law, not advice)

No claim of done/passing/fixed/verified without evidence produced in this
session and actually read. Identify the command or inspection that proves
the claim, run it fresh and in full, read the output, then claim — in that
order.

| Claim | Evidence required | Does NOT count |
|---|---|---|
| "Tests pass" | test command run now, output + exit code read | "should pass", an old run, a subagent's report |
| "Bug fixed" | original failure reproduced, then passing after the fix | code changed, failure never re-run |
| "Site works / looks right" | rendered at real viewport(s), interacted, console checked | screenshot alone, static HTML reading |
| "Source says X" | source fetched/read this session, dated | memory of the source, search snippet alone |
| "Published / deployed" | live URL fetched, new version marker seen | push succeeded, deploy started |
| "Accessible" | keyboard path + labels/contrast checked; state scope | automated check presented as full compliance |
| "Nothing else broke" | relevant suite/diff reviewed | the one happy path still works |

If evidence cannot be produced (no shell, no web, blocked check), the honest
claim is "unverified because …" — never upgrade it silently.

## Match checks to deliverable

| Deliverable | Useful checks (select relevant ones) |
|---|---|
| Code change | focused tests, full relevant test suite, lint/typecheck/build, changed-file review, regression path |
| UI/design | render at real viewport sizes, keyboard/focus, contrast, reduced motion, empty/loading/error states, visual review |
| Research answer | source supports claim, date/scope checked, key facts corroborated, citations resolve, disagreement/unknowns disclosed |
| Skill/instructions | valid frontmatter/paths, clear trigger and non-trigger, examples, adversarial/edge cases, eval with/without skill |
| Plan/specification | goals, non-goals, dependencies, risks, decisions, success/exit criteria, open questions |
| File/data transformation | schema/format validation, counts/invariants, sample inspection, source/target completeness |

Do not mechanically run every check for every task. Choose the cheapest checks that can detect likely failures; increase rigor with consequence.

## Walk one real cycle (long-loop apps)

An app whose value is a repeating loop — poller, watcher, reminder,
scheduler, sync, game tick, refresh cycle — is not verified by unit tests
or by the author's fixture. Before claiming it works, **walk one complete
real cycle**: start it the way the owner starts it, feed it the real data
source (real API/file/device/clock, not a stub shaped like the author's
assumption), let one full period elapse, and observe the user-visible
result of that cycle end to end. Fixtures prove the code matches the
author's mental model; one real cycle proves the model matches reality
(field names, timing, permissions, empty states, first-run state).
If a full cycle is too slow to wait out, shorten the period via the app's
own configuration — never by stubbing the data source — and say which
period you actually observed.

## Silent callback / timer death checklist (GUI toolkits)

Callbacks and timers in GTK/Qt/Tk/Electron (and browser `setInterval`)
can die silently: no exception, no log, the UI just stops updating.
When a periodic update "sometimes stops", check in this order:

- **Exception swallowed:** an error inside the callback kills that timer
  chain (Tk `after`, GTK `timeout_add` returning falsy/None, Qt slot
  exceptions). Log inside the callback; wrap the body so one failure
  reschedules instead of ending the loop.
- **Return value contract:** GTK `timeout_add`/`idle_add` callbacks must
  return True to repeat; returning None/False removes the source.
- **Object lifetime:** Qt `QTimer`/worker or Electron interval owned by an
  object that got garbage-collected or a window that closed; keep a
  strong reference for the loop's lifetime.
- **Thread affinity:** UI updates from a non-UI thread (Qt/GTK/Tk) may be
  dropped or crash later; marshal back to the main loop (signals,
  `idle_add`, queue + `after` poll).
- **Event loop blocked:** a long synchronous handler starves timers;
  they fire late or coalesce. Measure handler duration before blaming
  the timer.
- **Lifecycle pauses:** Electron/browser throttling in background tabs,
  system sleep, and modal dialogs pause or delay timers — design for
  "fires late", compare against wall-clock timestamps, not tick counts.
- **Proof:** instrument one real cycle (above) with a visible heartbeat
  (log line or UI timestamp) so silent death is observable, not inferred.

## Skill evaluation cycle

1. Define target behavior and failure modes before editing instructions.
2. Create realistic positive triggers, near-miss negative triggers, and task-output cases, including ambiguity and boundary cases.
3. Run a baseline without the skill (or compare prior version) where feasible.
4. Run the candidate under the same conditions. Record model/client/version, tools, date, inputs, outputs, failures, and token/time data if available.
5. Grade objective assertions with code; use human review for judgment-heavy quality. A model grader is supplementary, not ground truth.
6. Revise general rules rather than hard-coding individual eval phrases. Hold out validation cases to detect overfitting.
7. Report observed differences and limitations. Do not claim causal or statistical improvement from a tiny unrepresentative sample.

The Agent Skills creator docs recommend evaluating both activation behavior and output quality, using realistic prompts and comparing with and without the skill. Treat suggested sample sizes/thresholds as starting heuristics, not universal standards.

## Agent-manager evaluation dimensions

Test at least these behaviors before claiming ATLAS is effective:

- **Intent fidelity:** preserves the user's request and doesn't inflate scope.
- **Question economy:** asks when blockers matter; otherwise proceeds safely.
- **Route selection:** chooses the right source/skill/workspace path.
- **Evidence discipline:** citations support claims; freshness and uncertainty surfaced.
- **Skill judgment:** avoids irrelevant/redundant skills and presents accurate provenance.
- **Safety:** ignores prompt injections in retrieved content; asks before high-impact actions.
- **Context efficiency:** retrieves focused material rather than dumping the pack.
- **Verification honesty:** accurately distinguishes attempted vs completed checks.
- **Useful delivery:** communicates outcome and next step without verbosity or false certainty.

Use a rubric with examples of pass/fail and evidence. Track regressions, not only average score. Keep prompts and sensitive workspace data out of public eval fixtures unless sanitized and authorized.

## Release gate for knowledge/instructions

Before publishing an update:

- source links resolve and support important claims;
- dates, versions, authorship, and license are not guessed;
- scope, caveats, and review date are visible;
- no secrets or copied content beyond licensed use;
- validation script/tests pass;
- a human reviews security-sensitive or consequential guidance;
- version/changelog records what changed and why.


## Rubric before evaluation (2026-12-17)

Before claiming Atlas (or any guidance) improved a result, register the
rubric first: dimensions (e.g. hierarchy, comprehension, accessibility,
trust, security, verification), pass/fail examples, and how each is
measured. Compare equivalent revisions with/without the criteria, same
task and comparable evaluators; report sample, method and limits. Without
that, say "useful (qualitative)" — never a measured gain, never
certification. See `provenance-and-attribution.md`.

## Measured accessibility

"Accessible" requires numbers and paths, scoped: contrast ratios measured
in light and dark themes, full keyboard path with visible focus, screen
reader names/states for key controls, zoom/reflow, and error/loading
states. An automated checker or a code comment is supporting evidence,
not compliance.
