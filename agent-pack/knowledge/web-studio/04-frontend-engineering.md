# 4. Frontend engineering

Choose architecture to fit scope, content behavior, team competence and hosting. A small static site may need no framework. Do not add a framework, state manager, animation library or UI kit without a concrete reason.

## Project-first implementation

1. Read project instructions and manifests, identify entry points, routes, existing tokens/components, asset pipeline, and available tests.
2. Search for the relevant component and caller before opening broad files. Keep context focused and avoid dependency/build folders.
3. Preserve established contracts. Make the smallest coherent change that delivers the request.
4. Separate content/data, rendering and side effects where it improves clarity. Prefer composition and native semantics over configurable mega-components.
5. Model UI states explicitly: loading, empty, success, partial, error, permission, offline/stale and disabled when applicable.
6. Validate input at trust boundaries. Keep secrets server-side; do not place private API keys in browser bundles.
7. Keep dependencies current and minimal; check release docs and known issues before adopting a new package.

## HTML, CSS and JavaScript

Prefer semantic elements, meaningful button/link distinction, real form controls, progressive enhancement for essential content, responsive CSS and browser-native capabilities. Use design tokens for repeated semantic values. Scope styles deliberately; test actual breakpoints and content. Handle network failures, duplicate submissions, async races and stale UI state. Do not rely on a visual click handler attached to a non-interactive `div`.

For React or another framework, follow the project's version and conventions. Keep component APIs focused, state near its owner, URL state shareable when useful, and effects for actual synchronization with external systems. Follow official framework docs for rendering, routing, data fetching and security; agent-generated “best practice” summaries can age.

## Sources

- MDN, [HTML](https://developer.mozilla.org/en-US/docs/Web/HTML), [CSS](https://developer.mozilla.org/en-US/docs/Web/CSS), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript), [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API).
- Addy Osmani, [frontend-ui-engineering](https://github.com/addyosmani/agent-skills/tree/main/skills/frontend-ui-engineering) — component composition, state and reference-led implementation; summarized in original ATLAS wording.
- Vercel Labs, [React best practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) — React-specific performance patterns; verify against the actual React version and project.
