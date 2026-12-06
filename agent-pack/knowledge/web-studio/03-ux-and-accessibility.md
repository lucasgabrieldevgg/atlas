# 3. UX, interaction and accessibility

Usability is whether people can understand and complete their tasks. Accessibility is part of that design, not a final color-contrast pass. Use semantic HTML first; add ARIA only where native elements cannot express the interaction.

## Interaction contract

For each interactive flow, define entry, expected result, validation, pending state, success, failure, retry/cancel, and recovery. Keep names and labels stable throughout. Forms need persistent labels, clear required/optional status, useful inline errors, preserved user input, and a sensible focus/announcement strategy. Avoid surprise navigation or destructive actions without confirmation/recovery.

## Practical accessibility baseline

- Correct page language, landmarks, one descriptive primary heading, ordered heading hierarchy, meaningful link names, and logical reading order.
- All actions operable with keyboard; visible focus; no keyboard traps; dialogs return focus to their opener and manage focus while open.
- Inputs have programmatic labels and instructions; errors identify the field and explain correction; status changes are announced when needed.
- Images have appropriate alternatives: useful alt for informative images, empty alt for decorative images.
- Contrast meets applicable WCAG criteria; color is not the sole signal; text resizes/reflows without loss.
- Support reduced motion and touch/pointer/keyboard inputs where the interface needs them.
- Test complex widgets against the WAI-ARIA APG pattern and actual assistive technology; a copied ARIA snippet is not proof.

Treat WCAG conformance as a claim requiring evaluation, not an assumption from passing an automated scan. Automated tools catch only a subset; combine automated checks, keyboard review, screen-reader sampling, zoom/reflow and human review with disabled users where appropriate.

## Responsive UX

Adapt to available space and content, not device stereotypes alone. Check narrow phone, tablet-ish and wide layouts, enlarged text, long content, localization expansion, slow/offline conditions and touch targets. Preserve task priority and full functionality when layouts reflow. Never hide essential actions merely to make a small screenshot look tidy.

## Sources

- W3C, [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Understanding WCAG](https://www.w3.org/WAI/WCAG22/Understanding/) — normative standard and explanatory guidance.
- W3C, [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) — interaction patterns for custom widgets.
- MDN, [Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility) — implementation references.
- Vercel Labs, [Web Interface Guidelines skill](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) — review prompt source; pin its version before applying exact checks.
