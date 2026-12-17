# Provenance and Attribution

> Resumo pt-BR: como registrar que você consultou o Atlas (versão, hash,
> licença), separar o que é princípio Atlas / decisão do dono /
> implementação própria / proposta futura, avaliar com rubrica registrada
> antes, e provar acessibilidade com números. Atlas é orientação, nunca
> certificação.

Born from a real use report (Pesquisador Profissional de Produtos,
2026-12-16): Atlas helped as a work map, but provenance was only
partially recorded and the gain was qualitative, not measured. This
protocol closes that gap.

## Consultation manifest (copy into your project)

```md
## Atlas consultation manifest
- Pack version / snapshot: (from agent-pack/version.json)
- Consulted on: YYYY-MM-DD
- Formations/protocols used:
  - name, version, updated date
  - canonical URL (pinned commit URL preferred over main)
  - commit SHA or content hash
  - license / provenance verified: yes/no, where
- How it was used: reference only / adapted synthesis / code dependency
- Re-check before release: external pages change; main is mutable.
```

Pinning rule: cite a commit-pinned URL or record the hash. A bare `main`
URL proves what exists today, not what you read.

## Honest attribution labels

Label every claim in plans, reports and landing pages:

| Label | Meaning |
|---|---|
| Atlas principle | Guidance taken from a formation/protocol |
| Owner decision | Product requirement the human explicitly set |
| Own implementation | Code/design the project itself built |
| Future proposal | Planned, not delivered — never marketed as done |

Never claim Atlas certified, guaranteed or proved a product. Test counts
are the project's tests, not "Atlas tests". A collected source, even
validated and confirmed by the user, is not automatically trustworthy,
current or correct.

## Evaluation rubric (register before evaluating)

1. Dimensions: hierarchy, comprehension, accessibility, trust, security,
   verification — pick the ones the task actually claims.
2. Pass/fail examples per dimension, written before scoring.
3. Comparison: equivalent revisions with/without the criteria, same task,
   comparable evaluators; report sample, method, limitations.
4. Public claims regression: every landing-page claim points to a test,
   document or stated limitation; remove or qualify the rest.

Without this, the honest sentence is: "useful as guidance
(qualitative); gain not measured."

## Measured accessibility

Contrast numbers (light/dark), keyboard path, visible focus, screen
reader names/states, zoom/reflow, target sizes, all UI states in the real
surface. Scope stated; automated check alone is not compliance.

## December 2026 skills research (credited synthesis)

Reviewed 2026-12-17; adopt habits, never copy text; read SKILL.md and any
scripts before installing — skills run with your permissions.

- obra/superpowers (MIT): spec -> plan -> subagent build, red-green TDD.
- addyosmani/agent-skills (MIT): 26 production engineering skills,
  define/plan/build/verify/review/ship lifecycle.
- pbakaus/impeccable (Apache-2.0): design critique + generic-layout audit.
- OthmanAdi/planning-with-files (MIT): file-based plans surviving context
  resets — pairs with Atlas handoff rules.
- anthropics/skills (license per skill): official document/skill-creator/
  mcp-builder skills; check each folder's license.
- trailofbits/skills (CC-BY-SA-4.0): security audit workflows;
  share-alike — credit and license derivatives accordingly.

## Skill intake rubric (lote D, 2026-12-17)

Before a third-party skill informs a formation or enters the catalog, record:
pinned commit + date, LICENSE file actually read at that commit (NOASSERTION /
missing = reference only, never assume MIT), script inventory (count + what
they execute; reading is not running), trigger description length/spec fit,
evals shipped (cases + trigger evals), stale-claim sweep (edition years,
package versions, "paid plugin" claims), and what was synthesized vs rejected.
Re-verify on the catalog `reverify_due` date or when upstream HEAD moves past
the pin. Update drift is a named risk (OWASP Agentic Skills AST07, secondary
coverage S55): a skill reviewed once is not reviewed forever.
