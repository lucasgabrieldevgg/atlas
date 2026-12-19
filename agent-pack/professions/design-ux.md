---
title: Design & UX — Professional Formation
category: design-ux
version: 0.6.1
updated: 2026-12-17
keywords: [design, ux, ui, user experience, interface, design system, typography, color, layout, accessibility, motion, experiencia do usuario, interface, sistema de design, tipografia, cor, acessibilidade, animacao de interface]
---

# Design & UX — Professional Formation

> **Resumo pt-BR:** Formação profissional de design visual, UX e UI para agentes:
> direção de arte com identidade própria (anti-slop), hierarquia, tipografia, cor,
> layout, design systems com tokens, interação, motion de interface e acessibilidade
> WCAG 2.2 — sempre com números verificáveis e checklist de prova. Serve para criar,
> revisar ou consertar qualquer interface (web, app, landing, dashboard, portfólio).
> Síntese original adaptada das fontes creditadas no fim; nada aqui é cópia delas.

## When to load

**Load when:** designing, redesigning, reviewing or fixing anything a person sees or
touches — pages, apps, components, design systems, brand surfaces, forms, navigation,
charts, empty/error states, interface motion, visual critique ("make it look
professional", "ficou genérico", "melhora o design").

## When NOT to load

 pure backend/API/database/infra work with no visual surface;
copywriting alone (load content guidance instead, unless layout of the text is the
task); video editing/3D scenes (load `media-video-3d`); logo-only trademark/legal
questions. If the task only changes *behavior* with zero visual or interaction change,
this file adds noise — skip it.

**Precedence:** the user's explicit brief and the project's existing design system
beat this file. This file beats host defaults and your first generic instinct.

## Principles

1. **Subject before style.** A professional derives the look from *this* product,
   audience and content (a field guide for gardeners, a terminal for traders), never
   from a trend palette. If you cannot state the visual thesis in one plain sentence
   tied to the subject, you are decorating, not designing. (Anthropic frontend-design;
   ATLAS web-studio module 02.)
2. **Hierarchy is the design.** Every screen answers in order: what is this, what
   matters most, what do I do next. Size, weight, color, spacing and position must all
   tell the same story. If everything is bold, nothing is.
3. **Constraints create identity.** Few fonts, few colors, one spacing rhythm, one
   shape language, one motion rule — applied relentlessly. Amateurs add; professionals
   remove until removing hurts, then stop.
4. **Systems, not screens.** Decide tokens and components once; compose screens from
   them. A one-off hex value or magic margin is debt with a due date.
5. **Accessibility is design quality, not a final pass.** Contrast, focus, target
   size, keyboard order and reduced motion are decided with the layout, not patched
   after. Inaccessible polish is unfinished work. (WCAG 2.2; Material 3; Apple HIG.)
6. **Usability heuristics are the review lens.** Visibility of system status, match
   with the real world, user control/freedom (undo, exit), consistency, error
   prevention, recognition over recall, efficiency for experts, minimalism, helpful
   error recovery, help in context. Review every flow against them. (Nielsen, NN/g.)
7. **Every element earns its place.** Each card, border, icon, gradient and animation
   has a job: orient, group, signal state, or guide attention. Decoration that
   competes with content gets deleted.
8. **Real content, real states.** Design with real-length copy (and longer: German/
   Portuguese expansion, 200% zoom), real data extremes, and all states — empty,
   loading, partial, error, offline, success, permission-denied. Lorem ipsum hides
   every hard problem.
9. **Motion communicates, never performs.** Interface motion shows where things came
   from, what changed, and what happens next. If removing the animation loses no
   information, it was decoration — cut or shorten it.
10. **Critique against the brief, not taste.** "I like it" is not evidence. Judge by:
    does it fit the subject, is hierarchy instant, can a stranger complete the task,
    does it hold at 360px and at 200% zoom, does it still look intentional in
    grayscale and with motion off?

## Standards & patterns

### Accessibility floor — WCAG 2.2 AA (non-negotiable)

| Rule | Number | Notes |
|---|---|---|
| Normal text contrast | **≥ 4.5:1** | No rounding: 4.49:1 fails |
| Large text contrast | **≥ 3:1** | Large = ≥ 24px regular or ≥ ~18.5px bold |
| UI components / icons / focus indicator | **≥ 3:1** | Borders, states, meaningful graphics |
| Target size (AA minimum) | **≥ 24×24 CSS px** | Or spacing exception; design to 44–48 anyway |
| Target size (professional default) | **44×44 pt iOS / 48×48 dp Android** | Apple HIG default; Material touch minimum, ≥ 8dp between targets |
| Text resize / reflow | **200% zoom, 320px width** | No loss of content or function, no 2D scroll for reading |
| Focus | Always visible, logical order | Never `outline: none` without a stronger replacement |
| Color alone | Never the only signal | Pair with icon, label, pattern or position |
| Motion | Honor `prefers-reduced-motion` | Provide a non-animated equivalent path |

Keyboard: everything operable, no traps, dialogs trap focus while open and return it
to the opener on close. Native HTML first (`button`, `a`, `input`, `dialog`,
`details`); ARIA only where native semantics cannot express the widget, following the
WAI-ARIA Authoring Practices pattern for that widget — a copied ARIA snippet is not
proof it works.

### Typography

- **Base size 16px** for body on web (never below 12px for real content; iOS default
  body 17pt, minimum 11pt; Material Body Large 16sp). Small gray text is where
  amateur designs hide.
- **Line-height 1.4–1.6** for body, 1.05–1.25 for large display headings.
- **Measure 45–75 characters** per line for reading text; wider hurts, narrower
  fragments. Left-align multi-line text (centered paragraphs are an anti-pattern).
- **One scale, real ratios:** pick a modular ratio (1.2 minor third, 1.25 major
  third, 1.333 perfect fourth) and derive sizes; do not hand-pick 64/32/18/14 by
  habit. Fluid display sizes with `clamp()` are fine — verify the smallest rendered
  size still meets contrast class.
- **≤ 2 families** (display + text, or one family with real weight contrast). Choose
  type with character that fits the subject; a default-looking sans everywhere reads
  as "no decision was made". Tune letter-spacing: slightly negative on large
  headings, slightly positive on small caps/labels.
- Hierarchy by **size + weight + spacing together**, not size alone. Labels, captions
  and metadata get a deliberate style, not just "smaller and grayer".

### Color

- **Semantic tokens, never raw hex in components:** `surface`, `surface-raised`,
  `text-primary`, `text-muted`, `accent`, `accent-on`, `border`, `success/warning/
  danger/info` (+ their on-colors). Dark mode = remap tokens, not invert and pray;
  re-check every contrast pair in both themes.
- **60-30-10 discipline:** dominant neutral, secondary support, ~10% accent. Accent
  everywhere = accent nowhere.
- Derive palettes in a perceptual space (OKLCH) so steps look evenly spaced; verify
  with the WCAG ratio formula, not by eye. Test in grayscale and with color-vision
  simulation (deuteranopia/protanopia/tritanopia) for charts and status colors.
- One accent hue family per product unless the subject demands more; status colors
  stay reserved for status (don't brand with your error red).

### Layout & spacing

- **8pt grid** (4pt for small/dense adjustments): margins, padding, gaps and
  component heights are multiples of 8 (4 allowed). Random 13px/27px values are the
  fingerprint of eyeballing.
- **Proximity = grouping:** space *between* groups ≥ 2× space *within* a group.
  Alignment edges are sacred: shared left edges, consistent gutters, optical
  alignment for icons next to text.
- Content max-width for reading ~65–75ch; app shells may go wider but keep line
  length controlled inside. Breakpoints follow content breaking, not device names;
  Material window classes are a sane reference (compact <600, medium 600–839,
  expanded ≥840dp). No horizontal scroll at 360px, ever.
- Whitespace is a material, not leftover: generous, consistent, and larger around
  more important things. Cramped = cheap, regardless of colors.

### Components & design systems

- Every component ships **all states**: default, hover, focus-visible, active,
  disabled, loading, error, selected — plus dark mode and reduced motion.
- Tokens in three layers: primitive (raw values) → semantic (roles) → component
  (button-bg). Change primitives rarely, semantics deliberately, components freely.
- One primary action per view/section; secondary actions visually quieter; destructive
  actions distinct and confirmed or undoable. Button labels are verbs with objects
  ("Save draft"), never "OK/Submit/Click here".
- Forms: persistent visible labels (placeholder is not a label), required/optional
  marked, errors inline next to the field in plain language with the fix, input
  preserved on error, correct `autocomplete`/`inputmode`, validation timing that
  never scolds before the user has typed.
- Navigation: predictable back behavior, current location always indicated, bottom
  nav ≤ 5 items on mobile, deep-linkable states, no hover-only essential actions.
- Charts: direct labels over legends when possible, accessible palette, never color
  alone, data table or text alternative for screen readers, honest axes (bar charts
  start at zero).

### Interface motion

- **Durations:** micro-feedback 100–200ms; small transitions (fade, toggle) 150–250ms;
  medium (panel, page element) 250–400ms; large/complex ≤ 500ms. Nothing that blocks
  input waits for an animation to finish.
- **Easing:** ease-out for entrances (fast start, gentle land), ease-in for exits,
  ease-in-out for moves between states; linear only for continuous/mechanical motion
  (spinners, progress). Springs for playful/physical products — tuned, not bouncy by
  default.
- Animate `transform` and `opacity` (compositor-friendly); animating width/height/
  top/left causes layout thrash and jank. Stagger groups by 30–80ms per item.
- Scroll-driven storytelling (parallax, sticky scenes, progress) is a narrative tool
  for editorial/product pages — with a reduced-motion fallback, no scroll-jacking,
  and performance budget respected. (scroll-experience skill, local copy.)
- Feedback timing: <100ms feels instant; 100ms–1s show state change; >1s show
  progress; >10s show progress + estimate + cancel. (NN/g response-time guidance,
  via heuristics tradition.)

### Performance as design (web)

Core Web Vitals targets at p75: **LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1** (web.dev).
Design decisions that protect them: reserve space for images/embeds (width/height or
aspect-ratio), AVIF/WebP with responsive sizes, lazy-load below the fold, font
strategy that avoids invisible/reflowing text, no late-injected banners above content.
A beautiful page that shifts and stutters is not professional.

### Modern platform first

Prefer platform capabilities over libraries: container queries, `:has()`, view
transitions, popover/dialog, scroll-driven animations, OKLCH/`color-mix`, native
form validation styling (`:user-invalid`). Check current browser support and provide
a lightweight fallback instead of a heavy polyfill. (GoogleChrome
modern-web-guidance.)

## Anti-patterns

**Lucas's anti-slop list (hard rules for his projects):**

- No generic **purple/blue gradient** (the single biggest AI-design cliché), and no
  indigo/violet primary with no subject reason.
- No **default, characterless font** as the whole identity; no one-family-everything
  with default spacing/line-height.
- No **generic centered hero** (centered headline + subtext + two buttons) as the
  automatic opening move; earn the composition from the subject.
- No **emoji as icons**. Use a real icon set (SVG), consistent stroke/fill, sized and
  aligned optically, with accessible names when icon-only.
- No **rows of identical cards** (hero → 3-column feature grid → testimonials → CTA →
  footer) as the default page skeleton. Vary rhythm, scale and layout by content.

**General professional anti-patterns:**

- Gradients/glass/neon/shadows applied as decoration with no hierarchy job; dark mode
  that is just "black background + neon accent".
- Gray-on-gray text, text under 12px, placeholder-only labels, errors only in a toast
  or only at the top of the form.
- Removing focus rings; hover-only menus/actions; targets under 24px; disabling zoom.
- Modal for everything; confirmation dialogs for reversible actions (use undo);
  destructive action styled as the primary button.
- Carousel as a content landfill; autoplay motion/sound with no control; infinite
  scroll where pagination/search is the task.
- Mixing visual languages randomly (flat + skeuomorphic + brutalist in one product);
  copying a reference's identity instead of learning its mechanism.
- Designing only the happy path and the desktop width; shipping states you never saw.
- Claiming "accessible" from an automated scan alone, or "premium" from a screenshot
  at one viewport.

## Workflow

1. **Brief & contract.** Restate: audience, job-to-be-done, subject, constraints,
   existing brand/system, definition of done. Write the one-sentence visual thesis
   and the anti-patterns to avoid *for this brief*. Bundle open questions; state
   reversible assumptions instead of stalling.
2. **References as evidence.** Collect 3–6 references; for each, name the *mechanism*
   worth learning (hierarchy trick, type pairing, motion rule) — never copy identity,
   layout wholesale, or assets. Note licenses of anything you might reuse.
3. **System before screens.** Tokens (color roles, type scale, spacing, radius,
   elevation, motion durations/easings), then core components with all states. If a
   system exists, extend it; do not fork it silently.
4. **Structure first, style second.** Wireframe the hierarchy with real copy lengths:
   what is first/second/next, primary action, navigation model, empty/error states.
   Test the skeleton in grayscale — if hierarchy dies without color, fix structure.
5. **Build the smallest real slice.** One complete flow end-to-end (including error
   and empty states) at mobile width first, then expand. Real content, real data
   extremes (long names, zero items, 10,000 items).
6. **Motion pass.** Add motion only where it explains state/space; set durations and
   easings from tokens; implement reduced-motion path in the same pass.
7. **Accessibility pass (built-in, verified now).** Keyboard walk, focus order and
   visibility, contrast measurements, target sizes, labels/names, zoom/reflow,
   screen-reader sampling of the main flow.
8. **Critique loop.** Screenshot at 360 / 768 / 1280px (+ dark mode), compare against
   the thesis and heuristics, list defects by severity, fix, re-shoot. On the user's
   real device when perception matters (animation, touch) — emulation is not proof.
9. **Handoff/report.** State what was decided and why, tokens/components added,
   checks actually run with results, known limits. Evidence, not adjectives.

Weak-model shortcut: if you can only do five things, do these — (1) write the thesis
sentence, (2) 8pt spacing + one type scale, (3) semantic color tokens with measured
contrast, (4) all states for the main flow, (5) screenshot at 360px and fix what
breaks. That alone beats most generated UI.

## Verification checklist

| Claim | Evidence required |
|---|---|
| "Hierarchy is clear" | Grayscale screenshot; a stranger names purpose + primary action in ≤5s |
| "Contrast passes" | Measured ratios per text/UI pair (tool output), both themes |
| "Accessible" | Keyboard-only completion of main flow + visible focus + labels/names checked + 200% zoom/reflow screenshot; scan alone insufficient |
| "Responsive" | Rendered screenshots at 360/768/1280px, no horizontal scroll, targets ≥44px on touch layouts |
| "Consistent system" | Token/component list; grep shows no raw hex/magic spacing outside tokens |
| "Motion is professional" | Durations/easings from tokens; reduced-motion path demonstrated; no input blocked |
| "Fast enough" | LCP/INP/CLS numbers (lab or field, say which) vs 2.5s/200ms/0.1 |
| "Not generic / anti-slop" | Thesis sentence + explicit check: no purple-blue gradient, no emoji icons, no identical-card rows, type has character, composition fits subject |
| "States handled" | Screenshots/recordings of empty, loading, error, success for the main flow |
| "Works on the real device" | User-device confirmation or device-browser check when animation/touch perception is the claim |

Never report "done/polished/accessible" without the matching evidence produced in
this session. Name what you did not check.

## Sources & credits

Original synthesis in ATLAS's own words. Sources informed principles, numbers and
checklists; no source text is reproduced beyond short standard terms. Verify license
and current version at point of use before copying or installing anything.

| Source | URL | License | What was adapted |
|---|---|---|---|
| Anthropic — frontend-design skill | https://github.com/anthropics/skills/tree/main/skills/frontend-design | Apache-2.0 (folder LICENSE.txt) | Subject-fit art direction, anti-template critique, restraint |
| Next Level Builder — ui-ux-pro-max skill (+ Lucas's local copy `~/workspace/skills-externas/ui-ux-pro-max/`) | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | MIT | Priority order of rule categories, numeric checks (contrast, targets, CLS), searchable style/palette/type data idea |
| GoogleChrome — modern-web-guidance | https://developer.chrome.com/docs/modern-web-guidance | Apache-2.0 (per skill listings; verify in repo) | Modern platform APIs first, responsible fallbacks, token-efficient guidance |
| W3C — WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | W3C Document License (reference) | Contrast ratios, target size, reflow, focus criteria |
| W3C — ARIA Authoring Practices Guide | https://www.w3.org/WAI/ARIA/apg/ | W3C Document License (reference) | Widget patterns; native HTML first |
| Google — Material Design 3 | https://m3.material.io/foundations/overview/principles | unknown (proprietary guidelines, reference only) | 48dp targets, 8dp grid, color roles, window size classes, accessibility-by-default |
| Apple — Human Interface Guidelines | https://developer.apple.com/design/human-interface-guidelines/accessibility | unknown (proprietary guidelines, reference only) | 44pt default controls, type defaults/minimums, design principles |
| Nielsen Norman Group — 10 Usability Heuristics | https://www.nngroup.com/articles/ten-usability-heuristics/ | unknown (copyrighted articles, reference only) | Heuristic review lens, feedback timing tradition |
| web.dev — Web Vitals | https://web.dev/articles/vitals | unknown (reference; code samples Apache-2.0 per site terms — verify) | LCP/INP/CLS thresholds as design constraints |
| MDN Web Docs — Accessibility | https://developer.mozilla.org/en-US/docs/Web/Accessibility | CC-BY-SA 2.5 (content) | Implementation references for semantics/ARIA |
| Lucas Gabriel — design skill | https://github.com/lucsdevgg/design | MIT (verified in ATLAS catalog 2026-11-28) | Visual-craft critique/creation/restyle workflow alignment |
| Lucas Gabriel — motion skill | https://github.com/lucsdevgg/motion | unknown — NOT VERIFIED in catalog; do not assume redistribution rights | Code-driven micro-interactions with accessibility gates (concept only) |
| Local skill — premium-web-design (`~/workspace/skills-externas/premium-web-design/SKILL.md`) | local file, upstream not recorded | unknown | Anti-slop blacklist (type/color/layout sins), premium bar |
| Local skill — scroll-experience (`~/workspace/skills-externas/scroll-experience/SKILL.md`) | local file; metadata says vibeship-spawner-skills | Apache-2.0 (per file metadata; upstream URL not recorded) | Scroll as narrative, parallax/sticky patterns, performance balance |
| ATLAS web-studio modules 02–03 | `knowledge/web-studio/02-visual-design.md`, `03-ux-and-accessibility.md` | CC BY 4.0 (ATLAS original) | Design contract, interaction contract, accessibility baseline |

Honest limits: Material/Apple/NN/g guidance is proprietary reference material —
summarized here, never reproduced; check the live pages for current values (both
systems changed visually in 2025). The premium-web-design upstream and the motion
skill license could not be confirmed from local files/catalog, so both are credited
as unknown and only their concepts were adapted.


## Measured accessibility proof (2026-12-17)

From a real Atlas use report: documented principles are not proof.
Before claiming an interface is accessible, record: numeric contrast
(light + dark), keyboard-only completion of the main task, visible focus
order, screen-reader names/states, 200% zoom/reflow, target sizes, and
empty/loading/partial/error/cancelled/success states checked in the real
app and exported output — not only the prototype. State the tested scope.

December 2026 sources reviewed (synthesis, credited): pbakaus/impeccable
(Apache-2.0) — design vocabulary, critique/audit, generic-layout detector;
nextlevelbuilder/ui-ux-pro-max-skill (MIT) — product-type design rules.
Adopt the critique habit, not the text: name what looks generic and why,
with a measurable fix.

## Own design: identity is the owner's, Atlas is the quality bar (2026-12-17)

Atlas sets professional standards — hierarchy, tokens, measured
accessibility, verification. It does **not** set the look. The theme,
identity and visual thesis belong to the person and the subject being
built. An Atlas-guided site that looks like every other Atlas-guided site
has failed: professional, yes; copy, never.

- Derive the design from *this* subject (its world, materials, audience,
  story) before reaching for any palette, font or layout habit.
- Two projects following this formation should look different from each
  other and each look like itself. Sameness across projects is the tell of
  template thinking.
- When presenting direction, offer the owner real alternatives with proof
  (mock/screenshot), and let their taste decide — see
  `protocols/intake-optimized-question.md`.

### Award-level references: study the mechanism, never copy the identity

Galleries of award-winning sites are study material for *mechanisms* —
composition, type scale, motion rule, scroll narrative, interaction idea:

- Awwwards (awwwards.com), CSS Design Awards (cssdesignawards.com),
  The FWA (thefwa.com), SiteInspire (siteinspire.com) — reference only;
  sites, screenshots and assets there belong to their creators.
- For each reference, write down the mechanism worth learning in one line
  ("oversized type as the hero image", "cursor as navigation hint") and
  how it would change for this subject. If you cannot state the mechanism
  without naming their brand/layout, you are copying, not learning.
- Never reuse their logo, copy, imagery, exact layout or distinctive
  combination. Mechanism is learnable; identity is not transferable.

### Animation-in-code libraries (license-checked 2026-12-17, verify at use)

Prefer native CSS/WAAPI/View Transitions first; reach for a library when
the motion needs timelines, scroll choreography or physics:

| Library | Use for | License |
|---|---|---|
| GSAP + ScrollTrigger/SplitText/Flip (gsap.com) | timelines, scroll storytelling, text/SVG animation | Free incl. former Club plugins since 3.13 (2025), Webflow standard "no charge" license, commercial use allowed; not open source; cannot power a competing no-code animation builder |
| Motion, ex-Framer Motion (motion.dev) | React/Vue/vanilla UI motion, springs, layout, gestures | MIT core (Motion+ is paid, separate) |
| Anime.js (animejs.com) | lightweight framework-free timelines, stagger, SVG | MIT |
| Lenis (lenis.darkroom.engineering) | smooth scroll foundation under scroll-driven motion | MIT |
| Lottie / Rive runtimes | designer-made vector animation playback | MIT runtimes; animation assets keep their own license — check per file |

Rules: credit the library, keep its license notice, check the current
license/version at point of use (licenses change — GSAP's did), respect
`prefers-reduced-motion`, and never let animation block input or content.
Copy-paste example code from galleries/tutorials keeps its author's
license; when unknown, rewrite the mechanism in your own code.

## House i18n pattern — Lucas (2026-12-17)

For Lucas's user-facing products, unless he says otherwise: **English is the
original/default language**; on **first open** show a language selector;
persist the choice in **`localStorage`** and apply it consistently on every
page/session (no page silently reverting); keep the selector reachable later
to change language; update `<html lang>` with the choice; avoid a flash of
the wrong language on load (apply stored choice before first paint where
feasible). Strings live in one dictionary per language — no hard-coded UI
text scattered in components. Verify: first visit (selector appears), reload
(choice kept, no selector), change language (all surfaces switch), new page
(same language). Gap noted 2026-12-17: lucsdevgg/design skill does not yet
carry this pattern; lucsdevgg/projects still defaults to PT-BR UI text.

- Creative direction without the generic first pick: `skills/anti-algorithm/SKILL.md`; micro-transitions catalog: `protocols/site-launch.md`.
- Professional standard (responsive, motion, proof): `protocols/professional-standard.md`; full guide: https://github.com/lucsdevgg/professional-standard
