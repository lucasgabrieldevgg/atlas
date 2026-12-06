# 2. Visual design and art direction

Visual polish comes from choices that fit this product and its content, then consistent execution. No style recipe guarantees quality. Treat references as evidence to analyze, not templates to reproduce.

## Make a small design contract first

- State one visual thesis in plain language (for example: “field guide for local gardeners,” not “premium modern”).
- Define the page's visual hierarchy: what is noticed first, second and next; connect each level to user intent.
- Choose a coherent type system, palette, spacing rhythm, content width, image treatment, shape language and motion rule.
- Name patterns to avoid for this brief. Don't use a trendy palette, giant hero, gradient, excessive cards or animation just because an agent commonly reaches for them.
- Preserve an established brand and component system unless the request includes changing it.

## Typography, color, layout

- Use a clear type scale and restrained number of families/weights. Check actual copy at narrow widths and 200% zoom.
- Use semantic color roles, not one-off values scattered through styles. Verify text and important non-text contrast; never communicate status by color alone.
- Set measure and line-height for reading, not just visual symmetry. Break grids only when it improves hierarchy or subject fit.
- Use images that add meaning. Confirm ownership/license, dimensions, crop, focal point, alt text, loading behavior and mobile fallback. Use realistic local placeholders only when clearly labeled.
- Give every card, border, label, icon and animation a job. Remove decoration that competes with content.

## Motion and visual review

Use motion to communicate state or guide attention. Keep it brief, interruptible when appropriate, and respectful of `prefers-reduced-motion`. Avoid motion that delays access to content or makes interaction harder. Compare the actual rendered output with the design contract at multiple widths; screenshots cannot confirm keyboard or screen-reader behavior.

## Sources

- Anthropic, [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) — distinctive, subject-fit design and critique against brief. Source skill is linked, not reproduced.
- Addy Osmani, [frontend-ui-engineering](https://github.com/addyosmani/agent-skills/tree/main/skills/frontend-ui-engineering) — reference-led work, tokens, accessibility, anti-pattern review.
- W3C, [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — accessibility requirements relevant to perceivable visual UI.
