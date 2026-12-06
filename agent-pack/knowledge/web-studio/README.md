# Web Studio — modular knowledge for professional websites

This area is the durable knowledge base behind the optional `atlas-web-studio` Skill. It organizes the work by problem domain rather than shipping a pile of overlapping Skills. The agent loads only relevant pages, then verifies important, changing details against primary sources.

## Modules

1. [Product, audience & content](01-product-and-content.md)
2. [Visual design & art direction](02-visual-design.md)
3. [UX, interaction & accessibility](03-ux-and-accessibility.md)
4. [Frontend engineering](04-frontend-engineering.md)
5. [Performance](05-performance.md)
6. [Search & content quality](06-search-and-content.md)
7. [Security](07-security.md)
8. [Testing & release](08-testing-and-release.md)

## Curation, scope and source-use policy

These modules are an original, concise synthesis and operational adaptation; they do not reproduce complete upstream Skills. Selected skill references informed the workflow: Anthropic `frontend-design`, Addy Osmani's `frontend-ui-engineering`, and Vercel `web-design-guidelines` / React skills. Standards and platform facts are checked against W3C, MDN, web.dev, Google Search Central, and OWASP. Ponte Local is a separate optional remote-PC control project and is not a website-building skill or part of the ATLAS runtime.

Before expanding a module, target a concrete user/project decision, read the narrowest relevant primary sources, note exact URLs and review date, reconcile disagreements, and record limits. Pin volatile standards and implementation facts to the official docs and re-check them when used. For upstream Skills, inspect the exact repository license and any nested license before redistribution; absent or ambiguous license means link and summarize, not copy. Attribution does not replace permission.

## Reference ledger (checked 2026-11-28)

### Curated agent skills / methods
- Anthropic, [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) — subject-fit art direction, intentional visual choices, review against brief, restraint. Source: Apache-2.0 repository family; verify the exact folder's license before copying. ATLAS uses original summaries, not the skill text.
- Addy Osmani, [agent-skills / frontend-ui-engineering](https://github.com/addyosmani/agent-skills/tree/main/skills/frontend-ui-engineering) — component boundaries, state, design-system adherence, accessible UI and verification. Check repository license before redistribution; this project does not copy the full source.
- Vercel Labs, [agent-skills](https://github.com/vercel-labs/agent-skills) and [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) — React engineering and interface review reference. Review license and pin exact guidance at point of use; mutable `main` is not a durable citation.
- MicaelSanPedro / micsxnn, [ponte-local](https://github.com/micsxnn/ponte-local) — optional remote access to a user's own Windows/Linux PC through a local agent and relay. Not incorporated as code or content; use only upon explicit request, review current skill/source and operational risk first. Upstream identifies MIT; verify the actual current repository LICENSE and release before adoption.

### Primary standards and platform guidance
- W3C, [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Understanding WCAG](https://www.w3.org/WAI/WCAG22/Understanding/) — accessibility requirements and explanatory material.
- W3C, [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) — patterns for complex widgets; prefer native HTML where sufficient.
- MDN, [HTML](https://developer.mozilla.org/en-US/docs/Web/HTML) and [Web accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility) — implementation references.
- web.dev, [Web Vitals](https://web.dev/articles/vitals) — LCP, INP, CLS definitions and current good thresholds; use field data for real-user experience.
- Google Search Central, [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) — editorial self-assessment, not a ranking guarantee.
- OWASP, [Top 10](https://owasp.org/www-project-top-ten/) and [Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/) — risk awareness and deeper security verification; Top 10 is not a complete security checklist.

### Provenance caveats

A source listed here informs only the stated topic; inclusion is not endorsement. Different versions, plans, browsers, assistive technologies, and frameworks behave differently. Verify current primary docs and actual product behavior before treating any recommendation as a guarantee. Reviewed 2026-11-28; re-review when the source or relevant standards change.
