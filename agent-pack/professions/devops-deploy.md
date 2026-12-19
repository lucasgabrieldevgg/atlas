---
title: "DevOps & Deploy"
category: devops-deploy
version: 0.6.0
updated: 2026-12-12
keywords:
  en: [devops, deploy, ci-cd, hosting, domains, dns, rollback, environments, observability, cost, vercel, github-actions]
  pt-BR: [devops, deploy, publicação, ci-cd, hospedagem, domínios, dns, rollback, ambientes, observabilidade, custo]
---

# DevOps & Deploy

> **Resumo pt-BR:** Publicar não é apertar um botão: é entregar um artefato
> imutável, testado em preview, com rollback conhecido antes do deploy,
> segredos fora do código e prova na URL viva. Este guia cobre CI/CD,
> hospedagem, domínios, ambientes, observabilidade e custo — com foco em
> projetos pequenos (Vercel/GitHub) sem fingir que são infraestrutura de
> empresa grande. Regra de ouro: se você não sabe voltar, ainda não sabe ir.

## When to load

- Publishing or republishing a site/app (first deploy, new version, hotfix).
- Choosing hosting, a domain, DNS records, or a CI/CD pipeline.
- A deploy failed, production looks wrong, or a rollback is being considered.
- Environment variables, secrets, preview vs production confusion.
- Cost questions: free-tier limits, bandwidth, build minutes, function time.
- Adding health checks, logs, uptime monitoring, or error tracking.

## When NOT to load

- Pure feature/UI work with no release, hosting, or environment change.
- Deep cloud architecture (Kubernetes, multi-region, IaC at scale): this file
  is a professional baseline for small/medium projects, not a platform manual.
- Buying a domain or paying for a plan without explicit human approval —
  load this file to prepare the decision, never to spend silently.

## Principles

1. **Immutable artifacts.** A deployment is a frozen snapshot with its own
   URL/id. Production is a pointer to one snapshot; rollback moves the
   pointer, it does not rebuild. Prefer hosts that work this way.
2. **Rollback before release.** Before shipping, name: the last known-good
   deployment, the exact rollback action, and who may trigger it. If any of
   the three is unknown, the release is not ready.
3. **Preview is the rehearsal, production is the show.** Every change gets a
   preview URL built the same way as production. Review the preview, not a
   screenshot of localhost.
4. **Promote what you tested.** Where the platform allows, promote the tested
   artifact instead of rebuilding from source; a rebuild is a new, untested
   artifact (different dependency resolution, timestamps, env values).
5. **Environments are data boundaries, not just names.** Preview must not
   silently share production database, payment keys, email sender, or
   webhooks. Separate variables per environment; audit "all environments"
   values one by one.
6. **Secrets never live in code, chat, or logs.** Environment variables /
   secret stores only; `.env` files out of git; rotate anything that was
   ever pasted publicly — deleting it from current code does not erase
   history.
7. **One deploy at a time per target.** Serialize production deploys with a
   concurrency group so an older run cannot finish last and overwrite a
   newer release. Cancel-in-progress is for build/test jobs, not deploys.
8. **Gates proportional to risk.** A static portfolio needs a green build and
   a live-URL check. Payments, auth, or user data need required reviewers,
   branch restrictions, and a staged/canary step.
9. **Observe or it did not happen.** Logs, an error signal, and an uptime
   check on the real domain are part of the deploy, not a later phase.
10. **Cost is a design constraint.** Know the plan's limits (bandwidth, build
    minutes, function duration, seats) before traffic or a runaway loop
    discovers them for you. Set spend alerts where available.
11. **DNS is slow, plan it.** Record changes propagate over minutes to hours
    depending on TTL. Lower TTL (e.g. to 300s) a day before a planned
    migration; verify with a resolver query, not by refreshing the browser.
12. **Evidence before claims (ATLAS law).** "Deployed" means the live URL was
    fetched and the new version marker/content was seen — not "push
    succeeded" or "deploy started".

## Standards & patterns

### Environments (minimum viable set)

| Environment | Purpose | Data | Who can trigger |
|---|---|---|---|
| Local | development | fictional/seed | developer |
| Preview | per-branch/PR rehearsal, shareable URL | test/sandbox only | any push to non-production branch |
| Production | real users, real domain | real | merge to production branch, promotion, or approved manual run |

Add `staging` only when preview cannot represent production (long-lived
integration, third-party sandbox callbacks, migration rehearsal). Each extra
environment is config that can drift; justify it.

### CI pipeline shape

```text
push/PR ─▶ install (locked deps) ─▶ lint/typecheck ─▶ tests ─▶ build
        ─▶ preview deploy ─▶ smoke check on preview URL ─▶ human review
merge to main ─▶ production deploy (serialized) ─▶ smoke check on domain
        ─▶ watch logs/errors ─▶ announce or roll back
```

- Pin/lock dependencies (`package-lock.json`, `pnpm-lock.yaml`, etc.) and
  install from the lockfile in CI (`npm ci`, `pnpm install --frozen-lockfile`).
- Cache dependencies keyed by the lockfile hash; never cache build output
  across different env values.
- Fail fast: cheapest checks first (lint/typecheck), expensive suites after.
- Keep CI under ~10 minutes for small projects; a slow pipeline trains
  people to bypass it. Split or parallelize before adding ceremony.
- Pin third-party actions/images by version (tag at minimum, digest for
  high-risk). A floating `@main` action is unreviewed code with your secrets.

### GitHub Actions deployment controls

- **Environments** (`environment: production`) carry protection rules,
  environment secrets, and deployment history. A job referencing an
  environment waits until its rules pass and only then can read its secrets.
- **Protection rules:** required reviewers, wait timer, allowed
  branches/tags, custom rules via GitHub Apps. Availability depends on repo
  visibility and plan — verify on the actual account before promising them.
- **Concurrency:** `concurrency: { group: deploy-production,
  cancel-in-progress: false }` serializes deploys to the same target.
- **OIDC over long-lived cloud keys:** where the cloud supports it, exchange
  a short-lived GitHub OIDC token instead of storing a permanent access key.
- **Least privilege:** default `permissions: contents: read` at workflow
  level; grant write scopes per job, only where needed.

### Vercel-style hosting pattern

- Push to a non-production branch or open a PR → preview deployment with a
  unique URL; merge to the production branch (usually `main`) → production.
- The first deployment of a new project is production even from another
  branch/CLI without `--prod` — expect this instead of being surprised.
- Environment variables are scoped (Development/Preview/Production) and are
  captured at build/deploy time: changing a variable does nothing until the
  next deployment. Redeploy after changing one, then verify.
- Instant Rollback repoints production domains to a previous production
  deployment without rebuilding. After a rollback, automatic assignment of
  new pushes to production may pause until you promote/undo — check the
  dashboard state before assuming the next push will ship.
- Preview URLs are not secret by obscurity: enable deployment protection if
  previews contain anything non-public, and remember previews share whatever
  backend their variables point at.
- Plan limits (function duration, bandwidth, build time, rollback depth)
  differ by plan and change over time: read the live pricing/limits page at
  decision time; never quote limits from memory.

### Domains & DNS

- Apex (`example.com`) and `www` are separate records; decide the canonical
  host and redirect the other with a permanent (308/301) redirect.
- Typical records: `A`/`AAAA` or provider alias for apex, `CNAME` for
  subdomains, `TXT` for ownership verification and email auth (SPF/DKIM/DMARC).
- HTTPS is mandatory; let the host provision/renew certificates (ACME) and
  verify the certificate covers apex + www + any custom subdomain in use.
- After changing DNS, verify from outside: `dig +short example.com`,
  `curl -I https://example.com`, and a fetch of the real page content.
- Domain registration is an asset: registrar account protected with MFA,
  auto-renew on, expiry date recorded where the owner will see it.

### Database & migration safety

- Migrations must be backward-compatible with the previous release
  (expand → migrate → contract): add nullable columns/new tables first,
  remove old ones in a later release. This is what makes instant rollback
  safe; a destructive migration makes rollback a data-loss event.
- Never edit a migration that already ran; write a new forward migration.
- Preview/staging must never run production migrations. Gate migration steps
  to the production environment explicitly.
- Backups are only real if a restore was tested. Record: backup schedule,
  retention, and the date of the last restore test.

### Observability minimum

| Signal | Minimum | Why |
|---|---|---|
| Build/deploy logs | retained, linked from the release note | first place to look when a deploy breaks |
| Runtime logs | searchable, no secrets/PII | diagnose 5xx and slow functions |
| Error tracking | one tool, alert on new errors | users should not be your monitoring |
| Uptime check | external ping of the real domain, 1–5 min interval | catches DNS/cert/host failures CI cannot |
| Version marker | commit SHA or version visible (footer, `/health`, header) | proves which artifact is live |
| Health endpoint | cheap, no auth, checks critical deps shallowly | smoke tests and uptime tools need a target |

Alert on symptoms users feel (error rate, latency, downtime), not on every
internal metric. Every alert needs an owner and a first action; an alert
nobody acts on gets muted and then missed.

### Cost control

- List the metered resources before launch: bandwidth, build minutes,
  function invocations/duration, image optimization, log retention, seats.
- Set budget/spend alerts at 50%/80%/100% of the acceptable monthly amount.
- Static-first architecture is the cheapest scaling strategy: prerender what
  does not need a server; cache versioned assets aggressively.
- Beware cost traps: unoptimized images, polling loops, preview deployments
  triggering paid third-party calls, log verbosity in production.
- Free tiers are for validation, not a business plan: know the exact limit
  that will force an upgrade and what the next tier costs (checked live).

### Release note (one per production deploy)

```text
Version/commit: <sha>  Deployed: <date/time + timezone>  By: <who/agent>
What changed: <1-3 lines>  Preview tested: <url>
Rollback target: <previous deployment id/url>  Rollback action: <exact step>
Migrations: none | <name, backward-compatible? yes/no>
Verified live: <url fetched, marker seen, smoke result>
Watch: <dashboard/log link> for <duration>
```

## Anti-patterns

- **Deploy without rollback.** "We will fix forward" is not a plan when the
  fix is unknown and users are down. Name the rollback target first.
- **Editing production directly** (FTP, dashboard file edits, hot-patching a
  server): the next deploy silently overwrites it and nobody knows what is
  live. All changes go through git → CI → deploy.
- **Preview pointing at production data.** One test form submission or seed
  script can corrupt real records or send real email/charges.
- **Secrets in the repo, in `NEXT_PUBLIC_*`/client-exposed variables, or in
  screenshots/logs.** Client-exposed means public; treat it that way.
- **Rebuilding instead of promoting**, then discovering the production build
  resolved different dependencies than the tested preview.
- **Two production deploys racing** (no concurrency control): the older,
  slower run finishes last and production silently goes backwards.
- **"Deploy started" reported as "deployed".** No live-URL fetch, no version
  marker, no claim.
- **Destructive migration in the same release as the code that needs it**,
  making rollback impossible exactly when it is needed.
- **DNS changes on launch day with a 24h TTL** and no verification plan.
- **Monitoring that only exists in the host dashboard** nobody opens; no
  alert reaches a human.
- **Free-tier surprise:** launch shared widely, bandwidth/function limits hit,
  site down or bill unexpected. Know limits before announcing.
- **Deleting the old deployment/project immediately after migrating** —
  keep the previous known-good artifact until the new one survives real use.

## Workflow

1. **Inventory.** Repo, host, production branch, domain, environments,
   variables (names only, never values in chat), last known-good deployment.
   Unknown = absent; verify, do not assume.
2. **State the release.** What changes, risk level, migration yes/no,
   rollback target and action, who approves. Get explicit approval for
   publishing, spending, DNS, or deleting anything.
3. **Branch and push.** Change on a branch; CI runs lint/typecheck/tests/build
   from the lockfile. Fix red CI on the branch, never by weakening checks.
4. **Preview.** Open the preview URL; run the smoke path (home, key flow,
   form, auth if any) on a real phone viewport; check console errors.
5. **Review.** Human reviews preview + diff. Confirm preview variables point
   at test data, not production.
6. **Merge/promote.** Merge to the production branch or promote the tested
   artifact. Production deploys are serialized; wait for completion.
7. **Verify live.** Fetch the production domain; confirm status 200, new
   version marker/content, HTTPS valid, canonical redirect correct.
8. **Watch.** Check logs/error tracker/uptime for an agreed window
   (15–60 min for risky changes). Any regression → rollback first, debug
   after, on preview.
9. **Record.** Write the release note (template above); update runbook if
   anything surprised you.
10. **Clean up deliberately.** Old previews/branches may be pruned; keep the
    previous production deployment available for rollback.

### Incident / rollback workflow

1. Confirm the symptom on the real domain (fetch it; check uptime/error tool).
2. Roll back to the named known-good deployment. Verify the domain serves it.
3. Announce: what happened, current state, next step. No speculation as fact.
4. Reproduce on preview, fix, re-run the full workflow. Never debug by
   pushing hopeful commits straight to production.
5. Post-incident note: cause, detection time, rollback time, prevention.

## Verification checklist

Claim → evidence. No evidence produced in this session = "unverified".

| Claim | Evidence required | Does NOT count |
|---|---|---|
| "CI passes" | workflow run id/URL, green jobs read | local test run only |
| "Preview works" | preview URL fetched, key flow exercised, console checked | build succeeded |
| "Deployed to production" | production domain fetched, new marker/content seen | push succeeded, deploy started |
| "Rollback works" | rollback target id + action named; ideally rehearsed on preview/staging | "the host has a rollback button" |
| "Env vars are correct" | variable names + scopes listed; app behavior confirms values | values pasted in chat (never) |
| "Domain/DNS is correct" | `dig` output + `curl -I` + page fetch from outside | dashboard shows green |
| "HTTPS is fine" | certificate valid for apex+www, no mixed content | padlock on one subdomain |
| "It is monitored" | uptime check + error alert test received by a human | tool installed, never tested |
| "Cost is under control" | current usage vs plan limits read live, alerts set | "we are on the free plan" |
| "Migration is safe" | backward-compatibility stated, backup + restore test dated | migration ran without error once |

## Sources & credits

Original synthesis in the author's words; no source text copied. Verify
platform limits/pricing live before acting — they change.

| Source | URL | License | What was adapted |
|---|---|---|---|
| GitHub Docs — Deploying with GitHub Actions | https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments | unknown (docs; no license verified) | environments, protection rules, concurrency groups |
| Vercel Docs — Environments (via search extract) | https://vercel.com/academy/vercel-foundations/vercel-account-setup | unknown (docs; no license verified) | preview vs production model, env scoping; verify exact docs page live |
| ATLAS protocols — agent-awareness, verification-and-evals | `protocols/agent-awareness.md`, `protocols/verification-and-evals.md` (in pack) | CC BY 4.0 (ATLAS original) | inventory, stop/escalate, claim→evidence gate |
| ATLAS knowledge — web-studio 08 testing & release (routing) | `knowledge/web-studio/` (in pack) | CC BY 4.0 (ATLAS original) | release QA framing |
| ATLAS catalog | `catalog/skills.json` (in pack) | CC BY 4.0 (ATLAS original) | check catalog before acting; provenance discipline |

Honest limits: Vercel/GitHub specifics were confirmed via official-docs
search extracts on 2026-12-12, not by operating a live account in this
session; plan limits, pricing, and feature availability must be re-checked
on the live docs/account. Rollback depth and protection-rule availability
vary by plan.

- Putting a site online (technical + proportional legal checklist): `protocols/site-launch.md`.
- Professional standard (site launch, desktop release, legacies): `protocols/professional-standard.md`; full guide: https://github.com/lucsdevgg/professional-standard
