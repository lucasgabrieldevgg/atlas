---
title: "Accessibility & Performance"
category: accessibility-performance
version: 0.6.0
updated: 2026-12-12
keywords:
  en: [accessibility, a11y, wcag, aria, keyboard, screen-reader, core-web-vitals, lcp, inp, cls, performance-budget, reduced-motion]
  pt-BR: [acessibilidade, wcag, aria, teclado, leitor-de-tela, core-web-vitals, performance, orçamento-de-performance, movimento-reduzido, dispositivos-fracos]
---

# Accessibility & Performance

> **Resumo pt-BR:** Acessibilidade não é enfeite de fim de projeto nem
> selo de scanner: é teclado funcionando, foco visível, contraste medido,
> leitor de tela entendendo a página e movimento respeitando quem pediu
> menos. Performance é a mesma ética pelo outro lado: medir no aparelho
> fraco e na rede real, com orçamento explícito (LCP, INP, CLS), antes de
> otimizar no escuro. Quem usa aparelho simples também é usuário.

## When to load

- Building or reviewing any user interface: pages, forms, dialogs, menus,
  animations, dashboards, landing pages.
- Accessibility audit, WCAG conformance question, keyboard/screen-reader bug.
- Slow page, jank, layout shift, heavy images/JS, weak-device complaints.
- Setting a performance budget or checking Core Web Vitals before release.
- Choosing between a native element and a custom ARIA widget.

## When NOT to load

- Backend-only work with no user-facing surface or payload-size impact.
- Claiming legal conformance: this file guides engineering practice; a
  formal conformance claim needs a scoped evaluation by qualified people.
- Visual redesign debates with no accessibility/performance dimension —
  load design guidance instead, then return here for the checks.

## Principles

1. **Accessibility is usability, designed in.** Semantic HTML first; ARIA
   only where native elements cannot express the interaction. A final
   contrast pass cannot fix a keyboard trap.
2. **Native before custom.** `<button>`, `<a>`, `<input>`, `<details>`,
   `<dialog>`, `<select>` bring keyboard, focus, and semantics for free.
   Every custom widget re-owes that contract — usually at a loss.
3. **Measure on the real device.** Lab scores diagnose; field data and the
   actual weak phone/notebook decide. Emulation is not the user's device:
   reduced-motion signals, touch, CPU, and network differ there.
4. **Budgets, not vibes.** Numeric targets for LCP/INP/CLS, contrast, target
   size, and asset weight — checked in CI or release QA, with regressions
   treated as bugs.
5. **Motion is opt-in respect.** Honor `prefers-reduced-motion`: remove
   parallax/large scaling/autoplay, replace explanatory movement with fade
   or instant change, keep small informational cues. Reduced ≠ dead page.
6. **Color is never the only signal.** State also via text, icon shape,
   underline, or pattern. Contrast checked in every state and theme.
7. **Focus is a feature.** Visible, logical order, never obscured by sticky
   UI, trapped only inside modal dialogs, returned to the opener on close.
8. **Performance is inclusion.** Every 100 KB and every long task taxes
   weak devices, metered data, and battery first. Static-first, right-sized
   media, and less JS are accessibility decisions too.
9. **Automated checks are a floor.** Scanners catch a subset (missing alt,
   some contrast). Keyboard path, screen-reader sampling, zoom/reflow, and
   human review complete the picture.
10. **No silent regressions.** An animation or optimization that breaks
    keyboard, contrast, or reduced-motion is not done, however pretty/fast.

## Standards & patterns

### WCAG 2.2 AA — numbers that decide daily work

Target level AA (all A + AA criteria) unless a stricter requirement applies.

| Check | Standard | Criterion |
|---|---|---|
| Normal text contrast | ≥ 4.5:1 | 1.4.3 Contrast (Minimum) |
| Large text (≥24px, or ≥18.66px bold) | ≥ 3:1 | 1.4.3 |
| UI components / meaningful graphics / focus indicator | ≥ 3:1 vs adjacent | 1.4.11 Non-text Contrast |
| Pointer target size | ≥ 24×24 CSS px (or spacing exception); aim 44×44 on touch-heavy UI | 2.5.8 Target Size (Minimum); 2.5.5 AAA |
| Reflow | usable at 320 CSS px width, no 2D scrolling for content | 1.4.10 Reflow |
| Text resize | 200% zoom without loss of content/function | 1.4.4 Resize Text |
| Focus visible | always visible keyboard focus indicator | 2.4.7 Focus Visible |
| Focus not obscured | focused element not entirely hidden by sticky headers/banners | 2.4.11 (new in 2.2) |
| Keyboard | everything operable by keyboard, no traps (except modal) | 2.1.1, 2.1.2 |
| Flashing | nothing flashes >3 times/second above thresholds | 2.3.1 |
| Auto-moving content | pause/stop/hide if >5s alongside other content | 2.2.2 |
| Language | correct `lang` on page (and parts that change language) | 3.1.1, 3.1.2 |
| Headings/labels | descriptive, hierarchical; persistent form labels | 2.4.6, 3.3.2 |
| Errors | identified in text, field named, correction suggested, input preserved | 3.3.1, 3.3.3 |
| Status messages | announced via live region without stealing focus | 4.1.3 |
| Name/role/value | every control exposes name, role, state to AT | 4.1.2 |

AAA where cheap: 7:1 body contrast (1.4.6), 44×44 targets (2.5.5),
animation-from-interactions can be disabled (2.3.3 — the criterion behind
honoring reduced motion). Do not claim AAA wholesale; adopt per criterion.

### Semantic structure baseline

- One descriptive `<h1>`; headings in order, never skipped for font size.
- Landmarks: `header`, `nav`, `main`, `footer`; skip link to main content.
- Link text describes destination ("WCAG 2.2 spec", not "click here").
- Images: informative → useful `alt`; decorative → `alt=""`; complex →
  adjacent text description. Icon-only buttons get an accessible name.
- Forms: programmatic `<label>` per input, required/optional stated in text,
  instructions before the field, errors linked with `aria-describedby`,
  autocomplete attributes for personal data (1.3.5).
- Tables: real `<table>` with `<th>` scope for data; never layout tables.
- Reading/DOM order matches visual order; CSS reordering must not scramble
  keyboard or screen-reader sequence.

### ARIA & APG patterns (only when native is not enough)

First rule of ARIA: if a native element provides the semantics/behavior,
use it instead of repurposing a `<div>`. When custom is justified, follow
the WAI-ARIA Authoring Practices Guide pattern completely — roles, states,
**and** keyboard contract:

| Pattern | Roles/states | Keyboard contract |
|---|---|---|
| Disclosure | `button` + `aria-expanded`, `aria-controls` | Enter/Space toggles |
| Modal dialog | `dialog`/`role=dialog`, `aria-modal`, `aria-labelledby` | focus in on open, Tab trapped, Esc closes, focus returns to opener |
| Tabs | `tablist`/`tab`/`tabpanel`, `aria-selected`, `aria-controls` | arrows move, Home/End, one Tab stop for the list |
| Menu | `menu`/`menuitem`, `aria-haspopup`, `aria-expanded` | arrows navigate, Esc closes, type-ahead |
| Combobox | `combobox`, `listbox`, `option`, `aria-expanded` | arrows + Enter, Esc, announced selection |
| Live region | `aria-live=polite` (status) / `assertive` (urgent only) | no focus theft |

Prefer native `<dialog>` + `showModal()` and `inert` for background content
over hand-rolled focus traps. Copied ARIA snippets without the keyboard
contract are worse than no ARIA: they promise AT a behavior that is absent.
Check real AT/browser support before adopting heavy patterns (menu/menubar).

### Motion

```css
/* Resting state first; motion only when user has no reduce preference */
.drawer { transform: none; opacity: 1; }
@media (prefers-reduced-motion: no-preference) {
  .drawer { transition: transform .25s ease, opacity .25s ease; }
}
```

- Under `reduce`: remove parallax, scroll-linked zoom/pan of large areas,
  autoplaying background video/GIF (serve a still/poster); replace slides/
  scales with fade or instant cut; disable smooth scrolling.
- JavaScript animation libraries must read
  `matchMedia('(prefers-reduced-motion: reduce)')` and branch — CSS alone
  does not stop JS-driven motion, canvas, or WebGL.
- Test by enabling the real OS setting and by DevTools emulation; also
  verify the page is fully usable with animations entirely absent.
- Beware the inverse bug: content hidden until an animation runs, leaving
  reduced-motion (or no-JS) users with a blank/static page. Resting state
  must be the complete, visible state.

### Core Web Vitals — field targets (75th percentile)

| Metric | Good | Needs improvement | Poor | Measures |
|---|---|---|---|---|
| LCP (Largest Contentful Paint) | ≤ 2.5 s | 2.5–4.0 s | > 4.0 s | main content visible |
| INP (Interaction to Next Paint) | ≤ 200 ms | 200–500 ms | > 500 ms | tap/click/key response |
| CLS (Cumulative Layout Shift) | ≤ 0.1 | 0.1–0.25 | > 0.25 | unexpected layout movement |

- Judged at p75 of real visits, mobile and desktop separately: three of
  four visits must be good. A fast dev laptop proves nothing about p75.
- Field data (CrUX/RUM, 28-day window) vs lab data (Lighthouse): lab
  diagnoses and reproduces; it cannot establish field INP. Report which
  kind every number is, with device/network/route.
- Thresholds are experience guidance, not promises of ranking/conversion.

### Performance budget (starting point, tune per project)

| Budget | Small site/app starting cap |
|---|---|
| HTML (compressed) | ≤ 50 KB per route |
| CSS (compressed) | ≤ 50 KB total |
| JS (compressed, initial route) | ≤ 150 KB; justify every dependency |
| Hero/LCP image | ≤ 200 KB, right-sized, modern format |
| Fonts | ≤ 2 families, subset, `font-display: swap`, self-host if possible |
| Third-party scripts | each one named, owned, and removable; none render-blocking by default |
| Long tasks | none > 50 ms on the interaction path; break up heavy work |

Budgets fail the build/release check when exceeded, or the exception is
written down with a reason and an expiry. A budget nobody enforces is a wish.

### Optimization patterns that usually matter most

- **LCP:** prioritize the actual LCP resource (preload/fetchpriority where
  appropriate), never lazy-load it, avoid oversized hero media and
  render-blocking CSS/JS, fast server response (TTFB), cache HTML/assets.
- **INP:** less JS on the main thread, split code by route, yield during
  long tasks (`scheduler.yield` where supported), debounce expensive
  handlers, avoid layout thrash, keep DOM size sane.
- **CLS:** width/height or aspect-ratio on images/video/embeds, reserve
  space for banners/ads/dynamic content, font fallback metrics matched,
  never inject content above existing content after load.
- **Images:** responsive `srcset`/`sizes`, AVIF/WebP with fallback,
  lazy-load below the fold, compress to displayed size (not camera size).
- **Caching:** hashed static assets with long immutable cache; HTML short
  cache or revalidation; compression (Brotli/gzip) on text assets.
- **Weak devices:** test CPU-throttled (4–6×) and on a real low-end
  phone/notebook when the audience has one; watch memory, battery-heavy
  animation, and data cost — not only milliseconds.
- Prefer platform features over libraries (native dialog/popover, CSS
  animations, view transitions with reduced-motion guard): less JS is
  faster and usually more accessible. Modern-web-guidance style: check
  current platform support before polyfilling heavily.

## Anti-patterns

- **Accessibility as decoration:** ARIA sprinkled on divs, `role=button`
  without keyboard support, alt text written for SEO, "accessible" claimed
  from a scanner score alone.
- **Animation ignoring `prefers-reduced-motion`** — parallax, autoplay,
  scroll-jacking forced on users who explicitly asked the OS for less.
- **`outline: none`** with no replacement; focus invisible or hidden under
  sticky headers/chat widgets (fails 2.4.7 / 2.4.11).
- **Placeholder as label;** errors shown only in red; form that clears input
  on failure; status changes never announced.
- **Tiny targets** (<24×24 CSS px) packed together; hover-only actions with
  no keyboard/touch equivalent; drag-only interactions with no alternative.
- **Optimizing the lab score** while field p75 stays poor; testing only on
  flagship hardware and office Wi-Fi; lazy-loading the LCP image.
- **Layout shift by design:** late banners, webfont swap without fallback
  metrics, images without dimensions.
- **JS bloat by default:** framework + libraries for a static page,
  third-party scripts nobody owns, animation library for a fade.
- **Hiding essential actions on small screens** to make the screenshot tidy;
  reflow must preserve full functionality at 320px and 200% zoom.
- **Sound/motion inside the app without control:** autoplay audio, looping
  animation with no pause — irritating at best, harmful at worst.
- **Performance work that breaks a11y** (removing labels/focus styles to
  save bytes) or a11y work that tanks performance (heavy overlay widgets
  sold as "accessibility" — overlays do not fix semantics/keyboard).

## Workflow

1. **Define the surface.** Key pages/journeys, audience devices/networks,
   target WCAG level (AA default), performance budget. Write them down.
2. **Baseline.** Field data if available; lab run (Lighthouse) + keyboard
   walk + screen-reader sample on the current version. Record conditions.
3. **Build semantic-first.** Native elements, landmarks, labels, focus
   style, reduced-motion guard, dimensioned media — from the first commit,
   not the polish phase.
4. **Custom widgets via APG.** Only where native fails; implement the full
   pattern (roles, states, keyboard) and test with keyboard + one screen
   reader (NVDA/JAWS/VoiceOver/TalkBack as audience dictates).
5. **Measure performance.** Identify the LCP element, longest tasks, shift
   sources. One targeted change at a time; retest equivalent conditions.
6. **Real-device check.** Weakest realistic device, real viewport, touch,
   reduced-motion on, 200% zoom, slow network. Confirm animation state
   matches the device signal instead of assuming.
7. **Automate the floor.** axe/Lighthouse (or equivalent) in CI for
   regressions; budget checks on asset sizes; fail or record exception.
8. **Release gate.** Checklist below evidenced; known issues listed with
   severity and owner — never silently shipped.
9. **Monitor field data.** p75 LCP/INP/CLS after release; regressions open
   bugs with the same priority as functional ones.

## Verification checklist

| Claim | Evidence required | Does NOT count |
|---|---|---|
| "Keyboard accessible" | full task completed keyboard-only, focus visible throughout, no trap | Tab reaches some buttons |
| "Screen-reader friendly" | named SR+browser, key flow announced correctly (name/role/state) | ARIA attributes present in code |
| "Contrast passes AA" | measured ratios per text/UI/state/theme vs 4.5:1 / 3:1 | palette "looks readable" |
| "Targets are big enough" | measured ≥24×24 CSS px (44 aim touch), spacing checked | buttons look tappable |
| "Reduced motion honored" | OS setting/emulation on: parallax/autoplay off, content complete, JS motion branched | CSS media query exists somewhere |
| "Reflows / zooms" | 320px width + 200% zoom screenshots/interaction, no loss | responsive meta tag present |
| "WCAG 2.2 AA" | scoped evaluation: automated + keyboard + SR + zoom + human review, exceptions listed | scanner score 100 |
| "Fast (LCP/INP/CLS good)" | field p75 values + period + device split, or lab values labeled lab with conditions | one Lighthouse run on a fast laptop |
| "Works on weak devices" | named device/throttling, key journey timed, memory/data noted | desktop emulation only |
| "No layout shift" | CLS measured, shift sources inspected, media dimensioned | page "looks stable" after load |
| "Budget respected" | asset sizes vs budget table from the actual build | dependency list looks short |

## Sources & credits

Original synthesis in the author's words; no source text copied. Verify
thresholds/support against current docs before publishing claims.

| Source | URL | License | What was adapted |
|---|---|---|---|
| W3C WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | unknown (W3C document; verify) | AA criteria numbers: contrast, target size, focus, reflow |
| W3C ARIA Authoring Practices Guide | https://www.w3.org/WAI/ARIA/apg/ | unknown (W3C document; verify) | native-first rule, widget patterns + keyboard contracts |
| web.dev — Web Vitals | https://web.dev/articles/vitals | unknown (docs; verify) | LCP/INP/CLS thresholds at p75, field vs lab |
| MDN — prefers-reduced-motion | https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion | unknown (docs; verify) | reduced-motion semantics and OS settings |
| GoogleChrome/modern-web-guidance | https://github.com/GoogleChrome/modern-web-guidance | Apache-2.0 (code); guides CC BY 4.0 per repo | platform-first APIs, token-efficient expert guidance for agents |
| ATLAS knowledge — web-studio 03 + 05 | `knowledge/web-studio/03-ux-and-accessibility.md`, `knowledge/web-studio/05-performance.md` (in pack) | CC BY 4.0 (ATLAS original) | interaction contract, measurement loop, honest-claim framing |
| ATLAS protocols — verification-and-evals | `protocols/verification-and-evals.md` (in pack) | CC BY 4.0 (ATLAS original) | claim→evidence gate, accessible-claim scope |

Honest limits: no live site was audited and no screen reader was operated
in this session; numbers were confirmed via official-source search
extracts and pack notes on 2026-12-12. Conformance and field performance
can only be claimed from a scoped evaluation and real-user data.
