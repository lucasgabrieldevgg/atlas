# 8. Testing, rendered QA and release

“Looks finished” is not a verification method. Tie checks to the acceptance contract and distinguish checks performed from assumptions or unavailable tools.

## Test layers

- **Static:** formatting/lint, type checks, dependency and build checks that the project already provides.
- **Unit/component:** business logic, validation, state transitions and key component behavior.
- **Integration:** forms, routing, API boundaries, authentication/permissions and error handling.
- **End-to-end:** priority visitor tasks in a real browser, including negative and recovery paths.
- **Visual/responsive:** inspect rendered pages at representative narrow and wide widths, zoom, long content and empty/error states.
- **Accessibility:** automated scan plus keyboard, focus order, zoom/reflow, contrast and targeted screen-reader review.
- **Security:** threat-model-driven tests; automated dependency scanners are signals, not proof of security.

## Release checklist

- Primary user path works; all visible links/buttons do what they say.
- Loading, empty, validation, error, success, offline/retry and permission states exist where relevant.
- No console errors, broken assets, accidental overflow or stale debug UI.
- Mobile and desktop content retain priority and functionality.
- Metadata, page titles, language, robots/canonical/sitemap and analytics/privacy settings are intentional.
- Build/deploy and rollback path are understood; secrets are not exposed.
- Record exact commands, browser/viewport, test results, failures and untested areas. Report only what was actually observed.

A checklist is a floor, not a certificate. WCAG compliance requires an appropriate evaluation scope and human judgment; production performance requires field data; search results cannot be promised by code review alone.

## Sources

- Anthropic, [webapp-testing skill](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) — browser testing ideas; check the exact source license and available tool integration.
- W3C, [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [APG](https://www.w3.org/WAI/ARIA/apg/) — standards and widget behavior.
- web.dev, [Web Vitals](https://web.dev/articles/vitals) — field and lab measurement tools/limits.
- OWASP, [ASVS](https://owasp.org/www-project-application-security-verification-standard/) — risk-based security verification.
