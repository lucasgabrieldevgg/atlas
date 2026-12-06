# Legacy catalog implementation (Códex)

These files are the **earlier** PT-BR skill catalog. They are kept for
provenance only and are **not** part of the published site.

- `index.html` (the ATLAS site) does not reference any of them: it is a
  self-contained page with its own inline styles and scripts.
- `app.js` + `data.js` + `styles.css` + `biblioteca/` form a separate
  single-page app. `app.js` routes to `#/biblioteca`, which is why those
  two Markdown files live here.
- The current, English-language catalog is `agent-pack/catalog/skills.json`,
  rendered on the site by `scripts/sync_site_catalog.py`.

Do not link to this folder from the site. If the old catalog ever needs to
be removed entirely, delete this directory — nothing else depends on it.
