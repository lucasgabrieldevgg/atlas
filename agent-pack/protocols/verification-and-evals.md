# Verification and Evaluation

## Verification is part of the task

Define how to know the deliverable works before declaring it complete. Use objective checks where possible and human judgment for aspects that are inherently subjective. A plausible explanation is not evidence that code ran or a claim was verified.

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
