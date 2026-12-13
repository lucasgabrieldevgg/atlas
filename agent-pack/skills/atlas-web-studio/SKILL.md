> Generated mirror. The canonical file is `agent-pack/.agents/skills/atlas-web-studio/SKILL.md`.
> This copy exists because static hosts often skip dot-directories.
> Do not edit here: run `python3 scripts/sync_skill_mirror.py`.

---
name: atlas-web-studio
description: "Plan, design, implement and verify a professional website with the ATLAS Web Studio modules, loading only the relevant ones. Use when creating or substantially revising a website, landing page, portfolio or web app — criar site, landing page, portfólio, revisar página. Do not use for non-web deliverables, tiny copy tweaks, or backend-only work — não use fora da web."
license: CC-BY-4.0
metadata:
  author: ATLAS
  version: "0.5.0"
compatibility: Requires access to the ATLAS agent-pack files; browser/shell tools optional and must not be assumed.
---

# ATLAS Web Studio

A practical router for building professional websites. It is original ATLAS guidance informed by the credited references in `knowledge/web-studio/README.md`; it is not a bundled copy of third-party Skills. Follow the project’s existing constraints and verify current framework/security details from primary documentation.

## Workflow

1. **Understand the brief.** Identify audience, site purpose, primary user task/action, content, brand constraints, platform, existing code, accessibility needs, and definition of done. Ask only questions that materially change the result; state safe assumptions for the rest.
2. **Inspect the project selectively.** Start with the README/manifest, entry points, routes, existing design tokens/components, and tests. Search for targeted files before opening large files. Avoid reading dependencies/build output. Preserve established product contracts unless redesign is requested.
3. **Plan the design.** Write a short design contract: user/task, one deliberate visual direction, content hierarchy, responsive behavior, interaction states, and what patterns to avoid. Use real subject-specific content. Avoid generic template defaults; never trade legibility or accessibility for novelty.
4. **Choose the smallest suitable implementation.** Prefer native HTML and the project’s current stack. Add a library only for a concrete need. Keep data, state, presentation, and side effects appropriately separated. Do not invent metrics, quotes, reviews, or product capabilities.
5. **Implement in vertical slices.** Keep semantics, keyboard access, visible focus, validation, error/loading/empty states, reduced-motion handling, and mobile reflow in the first implementation—not as polish deferred to the end.
6. **Verify what can be verified.** Run existing tests/typecheck/lint/build commands. Render the site if a browser is available; check representative narrow and wide viewports, a keyboard-only path, primary interactions, console/runtime errors, and relevant accessibility/performance checks. Report exact checks and gaps; do not call a screenshot proof of behavior or compliance.
7. **Review, credit, and hand off.** Compare the rendered result with the design contract, remove unnecessary complexity, document meaningful assumptions, and state the files changed and verification evidence.

## Route to modules

- Product, audience, page goals, requirements → `knowledge/web-studio/01-product-and-content.md`
- Visual direction, hierarchy, layout, typography, tokens → `knowledge/web-studio/02-visual-design.md`
- Navigation, interactions, forms, responsive UX → `knowledge/web-studio/03-ux-and-accessibility.md`
- Semantic HTML, components, state, framework choices → `knowledge/web-studio/04-frontend-engineering.md`
- Performance and Core Web Vitals → `knowledge/web-studio/05-performance.md`
- Search discoverability and content quality → `knowledge/web-studio/06-search-and-content.md`
- Threat modeling, browser security, dependencies, credentials → `knowledge/web-studio/07-security.md`
- Test strategy, rendered QA, release gate → `knowledge/web-studio/08-testing-and-release.md`
- Remote PC operation via Ponte Local → consult its upstream instructions only when the user explicitly asks to operate their own PC; it is a separate third-party tool, not required to build a website.

## Non-negotiable boundaries

- A design or implementation skill does not grant shell, filesystem, browser, deployment, or remote-PC permissions. Use only capabilities the host actually provides and the user authorized.
- Do not run `npx ponte-local start` in an agent VM/cloud environment. If the user asks to connect their PC, first explain that it enables remote operations and review the current upstream docs/source, actions, tokens, hosting, safety modes, and data flow. Have the user perform the installation on their own machine. Require specific approval for consequential operations; never enable an unrestricted mode by default.
- Do not copy a third-party Skill wholesale into ATLAS unless its explicit license permits that redistribution and all license/notice conditions are met. Prefer original synthesis, attribution, and links to the source.
- No claim of WCAG conformance, improved conversion, search ranking, or performance without appropriate evidence. Distinguish automated checks from manual and real-user evaluation.
