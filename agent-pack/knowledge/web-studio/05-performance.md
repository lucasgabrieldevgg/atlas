# 5. Performance

Performance is experienced in real conditions. A passing lab score is useful evidence about a test run, not proof every visitor has a fast site. Measure before optimizing and prefer the largest user-visible bottleneck.

## A sensible loop

1. Define key pages and user journeys, likely devices/networks, and a baseline.
2. Use field data when available for how real users experience the site; use lab tools to reproduce and diagnose.
3. Identify the costly asset, request, render path, long task or layout shift.
4. Make one targeted change, retest equivalent conditions, and check that usability/accessibility did not regress.
5. Record device, network, browser, route, test method and whether the data was field or lab.

## Core Web Vitals

As of the referenced web.dev guide, “good” thresholds at the 75th percentile are: LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1. Verify thresholds against current documentation before publishing a claim. Field metrics need actual user visits; a Lighthouse lab run cannot directly establish field INP.

## Common improvements to investigate

- Prioritize the actual LCP resource; avoid shipping oversized hero imagery or blocking critical rendering.
- Set image dimensions/aspect ratios; serve right-sized formats, lazy-load below-the-fold images, and do not lazy-load the likely LCP image.
- Reduce unused JavaScript, third-party scripts and main-thread work; split only where it improves delivery and interaction.
- Cache versioned static assets safely; compress and serve appropriate font subsets/formats when fonts are necessary.
- Reserve space for ads/embeds/dynamic content to prevent layout movement.
- Make interactions respond promptly; break up expensive work and avoid long synchronous tasks.

Do not promise SEO gains, conversions, or user satisfaction from a single metric. Consider accessibility, network costs, privacy, visual quality and maintainability together.

## Sources

- web.dev, [Web Vitals](https://web.dev/articles/vitals) — metric definitions and good thresholds.
- web.dev, [Lab and field data differences](https://web.dev/articles/lab-and-field-data-differences) — why synthetic and real-user results differ.
- Vercel Labs, [React best practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) — React implementation reference; source is versioned independently from this summary.
